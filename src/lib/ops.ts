import { supabaseAdmin } from '@/lib/supabase';

export const createAuditLog = async (
  action: string,
  actor: string,
  leadId: string | null,
  metadata: Record<string, unknown> = {}
) => {
  try {
    const admin = supabaseAdmin();
    await admin.from('audit_logs').insert({
      action,
      actor,
      lead_id: leadId,
      metadata,
      created_at: new Date().toISOString(),
    });
  } catch {
    // Keep API requests non-blocking if optional table is not created yet.
  }
};

export const enqueueAutomationTask = async (
  taskType:
    | 'lead_followup_email'
    | 'proposal_email'
    | 'crm_webhook'
    | 'lead_sla_reminder'
    | 'backup_health_check',
  payload: Record<string, unknown>
) => {
  try {
    const admin = supabaseAdmin();
    await admin.from('automation_queue').insert({
      task_type: taskType,
      payload,
      status: 'queued',
      created_at: new Date().toISOString(),
    });
  } catch {
    // Optional queue table; safe to ignore if not installed yet.
  }
};
