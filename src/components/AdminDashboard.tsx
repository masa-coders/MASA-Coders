'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Lead } from '@/lib/supabase';
import { formatDate, formatTimeAgo } from '@/lib/utils';
import { motion } from 'framer-motion';
import { LEAD_PRIORITIES, LEAD_STAGES } from '@/lib/constants';

type Stage = (typeof LEAD_STAGES)[number];

type DashboardResponse = {
  leads: Lead[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
  kpis: {
    totalLeads: number;
    newLeads: number;
    contactedLeads: number;
    wonDeals: number;
    slaBreaches: number;
    avgDealSize: number;
  };
};

type AuditEntry = {
  id: string;
  event_type: string;
  actor: string;
  payload: Record<string, unknown>;
  created_at: string;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [dashboardData, setDashboardData] = useState<DashboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [filter, setFilter] = useState<'all' | 'contacted' | 'new'>('all');
  const [stageFilter, setStageFilter] = useState<'all' | Stage>('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [canMutate, setCanMutate] = useState(true);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);

  useEffect(() => {
    void fetchLeads();
  }, [page, stageFilter, sourceFilter]);

  useEffect(() => {
    if (!selectedLead) {
      setAuditEntries([]);
      return;
    }

    const loadAudit = async () => {
      setAuditLoading(true);
      try {
        const response = await fetch(`/api/admin/leads/${selectedLead.id}/audit`, {
          method: 'GET',
        });

        if (response.ok) {
          const payload = await response.json();
          setAuditEntries(payload.data || []);
        }
      } catch (error) {
        console.error('Failed to load audit entries:', error);
      } finally {
        setAuditLoading(false);
      }
    };

    void loadAudit();
  }, [selectedLead]);

  const fetchLeads = async (keyword = query) => {
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: '20',
        stage: stageFilter,
        source: sourceFilter,
        q: keyword,
      });

      const response = await fetch(`/api/admin/leads?${params.toString()}`, {
        method: 'GET',
      });

      if (response.status === 401) {
        router.push('/admin/login');
        return;
      }

      if (response.status === 403) {
        setCanMutate(false);
      }

      if (response.ok) {
        const data = await response.json();
        setDashboardData(data.data || null);
        setLeads(data.data?.leads || []);
      }
    } catch (error) {
      console.error('Failed to fetch leads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMarkAsContacted = async (id: string) => {
    try {
      const response = await fetch(`/api/admin/leads/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ contacted: true, stage: 'qualified' }),
      });

      if (response.ok) {
        setLeads(prev =>
          prev.map(lead =>
            lead.id === id ? { ...lead, contacted: true } : lead
          )
        );
        if (selectedLead?.id === id) {
          setSelectedLead({ ...selectedLead, contacted: true });
        }
      }
    } catch (error) {
      console.error('Failed to update lead:', error);
    }
  };

  const updateLeadMeta = async (payload: Partial<Lead>) => {
    if (!selectedLead) return;

    try {
      const response = await fetch(`/api/admin/leads/${selectedLead.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contacted: selectedLead.contacted,
          stage: payload.stage ?? selectedLead.stage,
          priority: payload.priority ?? selectedLead.priority,
          notes: payload.notes ?? selectedLead.notes,
          estimated_value: payload.estimated_value ?? selectedLead.estimated_value,
        }),
      });

      if (response.ok) {
        const nextLead = { ...selectedLead, ...payload };
        setSelectedLead(nextLead);
        setLeads((prev) => prev.map((lead) => (lead.id === nextLead.id ? nextLead : lead)));
      }
    } catch (error) {
      console.error('Failed to update lead metadata:', error);
    }
  };

  const handleDeleteLead = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this lead?')) return;

    try {
      const response = await fetch(`/api/admin/leads/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setLeads(prev => prev.filter(lead => lead.id !== id));
        if (selectedLead?.id === id) {
          setSelectedLead(null);
        }
      }
    } catch (error) {
      console.error('Failed to delete lead:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
      router.push('/admin/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['Name', 'Email', 'Stage', 'Priority', 'Source', 'Contacted', 'Created At'],
      ...leads.map((lead) => [
        lead.name,
        lead.email,
        lead.stage || 'new',
        lead.priority || 'medium',
        lead.source || 'website',
        String(lead.contacted),
        lead.created_at,
      ]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', 'masa-leads.csv');
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleWebhookPush = async () => {
    if (!selectedLead) return;
    await fetch(`/api/admin/leads/${selectedLead.id}/push`, {
      method: 'POST',
    });
  };

  const filteredLeads = leads.filter(lead => {
    if (filter === 'contacted') return lead.contacted;
    if (filter === 'new') return !lead.contacted;
    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary to-secondary px-4 pb-10 pt-20 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-gray-400 mt-2">Manage all your leads and inquiries</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/admin/analytics')}
              className="rounded-full border border-secondary px-6 py-2 text-white transition-colors hover:bg-secondary"
            >
              Analytics
            </button>
            <button
              onClick={handleLogout}
              className="rounded-full bg-red-600 px-6 py-2 text-white transition-colors hover:bg-red-700"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="section-shell p-6"
          >
            <div className="text-3xl font-bold text-accent">{dashboardData?.kpis.totalLeads || leads.length}</div>
            <p className="text-gray-400">Total Leads</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="section-shell p-6"
          >
            <div className="text-3xl font-bold text-success">
              {dashboardData?.kpis.newLeads || leads.filter(l => !l.contacted).length}
            </div>
            <p className="text-gray-400">New Leads</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="section-shell p-6"
          >
            <div className="text-3xl font-bold text-cyan-400">
              {dashboardData?.kpis.contactedLeads || leads.filter(l => l.contacted).length}
            </div>
            <p className="text-gray-400">Contacted</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="section-shell p-6"
          >
            <div className="text-3xl font-bold text-emerald-400">{dashboardData?.kpis.wonDeals || 0}</div>
            <p className="text-gray-400">Won Deals</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="section-shell p-6"
          >
            <div className="text-2xl font-bold text-amber-300">Rs {(dashboardData?.kpis.avgDealSize || 0).toLocaleString()}</div>
            <p className="text-gray-400">Avg Deal Size</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="section-shell p-6"
          >
            <div className="text-3xl font-bold text-rose-300">{dashboardData?.kpis.slaBreaches || 0}</div>
            <p className="text-gray-400">SLA Breaches</p>
          </motion.div>
        </div>

        <div className="section-shell mb-8 p-5">
          <h2 className="mb-4 text-lg font-semibold text-white">Pipeline View</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {LEAD_STAGES.map((stage) => (
              <div key={stage} className="rounded border border-secondary bg-secondary/40 p-3 transition-colors hover:bg-secondary/60">
                <p className="mb-2 text-xs uppercase tracking-wider text-gray-400">{stage.replace('_', ' ')}</p>
                <p className="text-2xl font-bold text-white">{leads.filter((lead) => (lead.stage || 'new') === stage).length}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Filter */}
        <div className="mb-4 flex flex-wrap gap-2">
          {(['all', 'new', 'contacted'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded transition-colors capitalize ${
                filter === f
                  ? 'bg-accent text-white'
                  : 'bg-secondary text-gray-400 hover:text-white'
              }`}
            >
              {f === 'all' ? 'All Leads' : f === 'new' ? 'New' : 'Contacted'}
            </button>
          ))}
        </div>

        <div className="mb-6 grid gap-3 md:grid-cols-6">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or email"
            className="rounded border border-secondary bg-primary px-3 py-2 text-white md:col-span-2"
          />
          <button onClick={() => void fetchLeads(query)} className="rounded bg-accent px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600">
            Search
          </button>
          <select
            value={stageFilter}
            onChange={(e) => {
              setStageFilter(e.target.value as 'all' | Stage);
              setPage(1);
            }}
            className="rounded border border-secondary bg-primary px-3 py-2 text-white"
          >
            <option value="all">All Stages</option>
            {LEAD_STAGES.map((stage) => (
              <option key={stage} value={stage}>{stage.replace('_', ' ')}</option>
            ))}
          </select>
          <select
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value);
              setPage(1);
            }}
            className="rounded border border-secondary bg-primary px-3 py-2 text-white"
          >
            <option value="all">All Sources</option>
            <option value="website">Website</option>
            <option value="chatbot">Chatbot</option>
            <option value="referral">Referral</option>
            <option value="ads">Ads</option>
          </select>
          <button onClick={handleExportCsv} className="rounded border border-secondary bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary">
            Export CSV
          </button>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Leads List */}
          <div className="lg:col-span-2">
            <div className="section-shell overflow-hidden">
              {isLoading ? (
                <div className="p-8 text-center text-gray-400">Loading leads...</div>
              ) : filteredLeads.length === 0 ? (
                <div className="p-8 text-center text-gray-400">No leads found</div>
              ) : (
                <div className="divide-y divide-secondary">
                  {filteredLeads.map(lead => (
                    <motion.div
                      key={lead.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`p-4 cursor-pointer hover:bg-secondary/50 transition-colors ${
                        selectedLead?.id === lead.id ? 'bg-secondary' : ''
                      }`}
                      onClick={() => setSelectedLead(lead)}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-white">{lead.name}</h3>
                          <p className="text-sm text-gray-400">{lead.email}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {(lead.stage || 'new').replace('_', ' ')} · {lead.priority || 'medium'} · {lead.source || 'website'}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {formatTimeAgo(lead.created_at)}
                          </p>
                        </div>
                        <div
                          className={`px-3 py-1 rounded text-xs font-medium ${
                            lead.contacted
                              ? 'bg-success/20 text-success'
                              : 'bg-warning/20 text-warning'
                          }`}
                        >
                          {lead.contacted ? 'Contacted' : 'New'}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Lead Details */}
          <div>
            {selectedLead ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="section-shell sticky top-24 p-6"
              >
                <h2 className="text-xl font-bold text-white mb-4">Lead Details</h2>

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="text-xs uppercase text-gray-400 font-bold">Name</label>
                    <p className="text-white mt-1">{selectedLead.name}</p>
                  </div>
                  <div>
                    <label className="text-xs uppercase text-gray-400 font-bold">Email</label>
                    <a
                      href={`mailto:${selectedLead.email}`}
                      className="text-accent hover:text-blue-400 mt-1 block"
                    >
                      {selectedLead.email}
                    </a>
                  </div>
                  <div>
                    <label className="text-xs uppercase text-gray-400 font-bold">Date</label>
                    <p className="text-white mt-1">{formatDate(selectedLead.created_at)}</p>
                  </div>
                  <div>
                    <label className="text-xs uppercase text-gray-400 font-bold">Lead Score</label>
                    <p className="text-white mt-1">{selectedLead.lead_score || 0}</p>
                  </div>
                  <div>
                    <label className="text-xs uppercase text-gray-400 font-bold">Next Follow-Up</label>
                    <p className="text-white mt-1">
                      {selectedLead.next_follow_up_at ? formatDate(selectedLead.next_follow_up_at) : 'Not scheduled'}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs uppercase text-gray-400 font-bold">Message</label>
                    <p className="text-gray-300 mt-1 text-sm break-words">{selectedLead.message}</p>
                  </div>
                  <div>
                    <label className="text-xs uppercase text-gray-400 font-bold">Stage</label>
                    <select
                      value={selectedLead.stage || 'new'}
                      onChange={(e) => void updateLeadMeta({ stage: e.target.value as Stage })}
                      className="mt-1 w-full rounded border border-secondary bg-secondary px-3 py-2 text-sm text-white"
                      disabled={!canMutate}
                    >
                      {LEAD_STAGES.map((stage) => (
                        <option key={stage} value={stage}>{stage.replace('_', ' ')}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs uppercase text-gray-400 font-bold">Priority</label>
                    <select
                      value={selectedLead.priority || 'medium'}
                      onChange={(e) => void updateLeadMeta({ priority: e.target.value as Lead['priority'] })}
                      className="mt-1 w-full rounded border border-secondary bg-secondary px-3 py-2 text-sm text-white"
                      disabled={!canMutate}
                    >
                      {LEAD_PRIORITIES.map((priority) => (
                        <option key={priority} value={priority}>{priority}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs uppercase text-gray-400 font-bold">Internal Notes</label>
                    <textarea
                      value={selectedLead.notes || ''}
                      onChange={(e) => setSelectedLead({ ...selectedLead, notes: e.target.value })}
                      onBlur={() => void updateLeadMeta({ notes: selectedLead.notes || '' })}
                      className="mt-1 w-full rounded border border-secondary bg-secondary px-3 py-2 text-sm text-white"
                      rows={4}
                      placeholder="Add follow-up notes, objections, or action items..."
                      disabled={!canMutate}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-2">
                  {!selectedLead.contacted && (
                    <button
                      onClick={() => handleMarkAsContacted(selectedLead.id)}
                      className="w-full bg-success hover:bg-green-700 text-white py-2 rounded transition-colors text-sm font-medium"
                    >
                      Mark as Contacted
                    </button>
                  )}
                  <button
                    onClick={handleWebhookPush}
                    className="w-full border border-cyan-400 text-cyan-300 py-2 rounded transition-colors text-sm font-medium hover:bg-cyan-500/10"
                  >
                    Push to CRM Webhook
                  </button>
                  <button
                    onClick={() => handleDeleteLead(selectedLead.id)}
                    disabled={!canMutate}
                    className="w-full bg-danger hover:bg-red-700 text-white py-2 rounded transition-colors text-sm font-medium"
                  >
                    Delete Lead
                  </button>
                </div>

                <div className="mt-6">
                  <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-gray-300">Audit Timeline</h3>
                  <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                    {auditLoading && <p className="text-xs text-gray-500">Loading audit events...</p>}
                    {!auditLoading && auditEntries.length === 0 && <p className="text-xs text-gray-500">No audit events for this lead yet.</p>}
                    {auditEntries.map((entry) => (
                      <div key={entry.id} className="rounded border border-secondary/60 bg-secondary/20 p-2">
                        <p className="text-xs font-semibold text-cyan-300">{entry.event_type}</p>
                        <p className="text-[11px] text-gray-400">
                          {entry.actor} · {formatDate(entry.created_at)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="section-shell p-6 text-center text-gray-400">
                Select a lead to view details
              </div>
            )}
          </div>
        </div>

        <div className="section-shell mt-6 flex items-center justify-between px-4 py-3 text-sm text-gray-300">
          <p>
            Page {dashboardData?.pagination.page || page} of{' '}
            {Math.max(Math.ceil((dashboardData?.pagination.total || leads.length) / (dashboardData?.pagination.pageSize || 20)), 1)}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded border border-secondary px-3 py-1 hover:bg-secondary"
            >
              Prev
            </button>
            <button
              onClick={() => setPage((p) => p + 1)}
              className="rounded border border-secondary px-3 py-1 hover:bg-secondary"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
