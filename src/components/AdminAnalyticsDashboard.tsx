'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

type AnalyticsPayload = {
  totals: {
    pageViews: number;
    leads: number;
    conversionRate: number;
    events: number;
  };
  funnel: {
    visitors: number;
    leads: number;
    contacted: number;
    won: number;
  };
  range: {
    from: string;
    to: string;
  };
  webVitals: Array<{
    name: string;
    avg: number;
    samples: number;
  }>;
  sourceAttribution: Array<{
    source: string;
    leads: number;
  }>;
  topPages: Array<{
    pathname: string;
    views: number;
  }>;
  recentEvents: Array<{
    id: string;
    event_type: string;
    created_at: string;
    payload: Record<string, unknown>;
  }>;
};

export default function AdminAnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [days, setDays] = useState(30);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    const today = new Date();
    const from = new Date(today.getTime() - days * 24 * 60 * 60 * 1000);
    setFromDate(from.toISOString().slice(0, 10));
    setToDate(today.toISOString().slice(0, 10));
  }, [days]);

  useEffect(() => {
    if (!fromDate || !toDate) {
      return;
    }

    const load = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams({
          from: new Date(`${fromDate}T00:00:00.000Z`).toISOString(),
          to: new Date(`${toDate}T23:59:59.999Z`).toISOString(),
        });

        const response = await fetch(`/api/admin/analytics?${params.toString()}`, { method: 'GET' });
        if (response.ok) {
          const payload = await response.json();
          setData(payload.data);
        }
      } finally {
        setIsLoading(false);
      }
    };

    void load();
  }, [fromDate, toDate]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary to-secondary px-4 pb-10 pt-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white">Analytics Dashboard</h1>
            <p className="mt-2 text-gray-400">Track conversion performance, top pages, and web vitals.</p>
          </div>
          <Link href="/admin" className="rounded-full border border-secondary px-4 py-2 text-sm font-semibold text-white hover:bg-secondary">
            Back to Leads
          </Link>
        </div>

        <section className="section-shell mb-6 p-4">
          <div className="grid gap-3 md:grid-cols-5">
            <select
              value={String(days)}
              onChange={(event) => setDays(Number(event.target.value))}
              className="rounded border border-secondary bg-primary px-3 py-2 text-white"
            >
              <option value="7">Last 7 days</option>
              <option value="30">Last 30 days</option>
              <option value="90">Last 90 days</option>
            </select>
            <input
              type="date"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
              className="rounded border border-secondary bg-primary px-3 py-2 text-white"
            />
            <input
              type="date"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
              className="rounded border border-secondary bg-primary px-3 py-2 text-white"
            />
            <div className="rounded border border-secondary/70 bg-secondary/30 px-3 py-2 text-sm text-gray-300 md:col-span-2">
              Range: {data ? new Date(data.range.from).toLocaleDateString() : '-'} to{' '}
              {data ? new Date(data.range.to).toLocaleDateString() : '-'}
            </div>
          </div>
        </section>

        {isLoading && <p className="text-gray-300">Loading analytics...</p>}

        {!isLoading && data && (
          <>
            <section className="mb-8 grid gap-4 md:grid-cols-4">
              <div className="section-shell p-5">
                <p className="text-sm text-gray-400">Page Views</p>
                <p className="mt-2 text-3xl font-bold text-cyan-300">{data.totals.pageViews}</p>
              </div>
              <div className="section-shell p-5">
                <p className="text-sm text-gray-400">Leads</p>
                <p className="mt-2 text-3xl font-bold text-emerald-300">{data.totals.leads}</p>
              </div>
              <div className="section-shell p-5">
                <p className="text-sm text-gray-400">Conversion Rate</p>
                <p className="mt-2 text-3xl font-bold text-amber-300">{data.totals.conversionRate}%</p>
              </div>
              <div className="section-shell p-5">
                <p className="text-sm text-gray-400">Tracked Events</p>
                <p className="mt-2 text-3xl font-bold text-purple-300">{data.totals.events}</p>
              </div>
            </section>

            <section className="mb-8 grid gap-4 md:grid-cols-4">
              <div className="section-shell p-5">
                <p className="text-sm text-gray-400">Visitors</p>
                <p className="mt-2 text-3xl font-bold text-cyan-300">{data.funnel.visitors}</p>
              </div>
              <div className="section-shell p-5">
                <p className="text-sm text-gray-400">Leads Captured</p>
                <p className="mt-2 text-3xl font-bold text-emerald-300">{data.funnel.leads}</p>
              </div>
              <div className="section-shell p-5">
                <p className="text-sm text-gray-400">Contacted</p>
                <p className="mt-2 text-3xl font-bold text-amber-300">{data.funnel.contacted}</p>
              </div>
              <div className="section-shell p-5">
                <p className="text-sm text-gray-400">Won</p>
                <p className="mt-2 text-3xl font-bold text-purple-300">{data.funnel.won}</p>
              </div>
            </section>

            <section className="mb-8 grid gap-6 lg:grid-cols-2">
              <article className="section-shell p-6">
                <h2 className="mb-4 text-xl font-semibold text-white">Top Pages</h2>
                <ul className="space-y-3 text-sm text-gray-200">
                  {data.topPages.map((page) => (
                    <li key={page.pathname} className="flex items-center justify-between rounded border border-secondary/50 bg-secondary/30 px-3 py-2">
                      <span>{page.pathname}</span>
                      <span className="font-semibold text-cyan-300">{page.views}</span>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="section-shell p-6">
                <h2 className="mb-4 text-xl font-semibold text-white">Average Web Vitals</h2>
                <ul className="space-y-3 text-sm text-gray-200">
                  {data.webVitals.map((vital) => (
                    <li key={vital.name} className="flex items-center justify-between rounded border border-secondary/50 bg-secondary/30 px-3 py-2">
                      <span>{vital.name}</span>
                      <span className="font-semibold text-emerald-300">{vital.avg} ({vital.samples})</span>
                    </li>
                  ))}
                  {data.webVitals.length === 0 && <li className="text-gray-400">No vitals tracked yet.</li>}
                </ul>
              </article>
            </section>

            <section className="section-shell mb-8 p-6">
              <h2 className="mb-4 text-xl font-semibold text-white">Lead Source Attribution</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {data.sourceAttribution.map((source) => (
                  <div key={source.source} className="rounded border border-secondary/50 bg-secondary/30 px-3 py-2">
                    <p className="text-xs uppercase tracking-wide text-gray-400">{source.source}</p>
                    <p className="text-2xl font-bold text-cyan-300">{source.leads}</p>
                  </div>
                ))}
                {data.sourceAttribution.length === 0 && <p className="text-gray-400">No source data found.</p>}
              </div>
            </section>

            <section className="section-shell p-6">
              <h2 className="mb-4 text-xl font-semibold text-white">Recent Events</h2>
              <div className="max-h-[420px] space-y-3 overflow-y-auto pr-2">
                {data.recentEvents.map((event) => (
                  <div key={event.id} className="rounded border border-secondary/60 bg-secondary/30 p-3 text-sm">
                    <p className="font-semibold text-cyan-300">{event.event_type}</p>
                    <p className="text-xs text-gray-400">{new Date(event.created_at).toLocaleString()}</p>
                    <p className="mt-1 break-words text-gray-200">{JSON.stringify(event.payload)}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
