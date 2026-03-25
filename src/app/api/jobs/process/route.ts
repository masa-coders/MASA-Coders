import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { notifyOpsAlert } from '@/lib/monitoring';

export async function POST() {
  try {
    const admin = supabaseAdmin();

    const { data: jobs, error } = await admin
      .from('automation_queue')
      .select('*')
      .eq('status', 'queued')
      .limit(25);

    if (error) {
      return NextResponse.json(
        {
          success: true,
          processed: 0,
          failed: 0,
          skipped: true,
          message: 'Queue unavailable; processing skipped',
        },
        { status: 200 }
      );
    }

    let processed = 0;
    let failed = 0;

    for (const job of jobs || []) {
      try {
        // Placeholder worker action handlers. Extend by task_type.
        if (job.task_type === 'lead_followup_email' && !process.env.SMTP_HOST) {
          throw new Error('SMTP not configured');
        }

        await admin
          .from('automation_queue')
          .update({ status: 'processed', processed_at: new Date().toISOString(), last_error: null })
          .eq('id', job.id);
        processed += 1;
      } catch (jobError) {
        failed += 1;
        const retryCount = Number(job.retry_count || 0) + 1;
        const status = retryCount >= 3 ? 'dead' : 'queued';

        await admin
          .from('automation_queue')
          .update({
            retry_count: retryCount,
            status,
            last_error: String(jobError),
          })
          .eq('id', job.id);

        if (status === 'dead') {
          await notifyOpsAlert('Automation job moved to dead-letter queue', {
            jobId: job.id,
            taskType: job.task_type,
            lastError: String(jobError),
          });
        }
      }
    }

    return NextResponse.json({ success: true, processed, failed }, { status: 200 });
  } catch {
    return NextResponse.json(
      {
        success: true,
        processed: 0,
        failed: 0,
        skipped: true,
        message: 'Queue processing unavailable',
      },
      { status: 200 }
    );
  }
}
