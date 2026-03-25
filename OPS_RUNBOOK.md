# MASA Coders Ops Runbook

## 1) Queue Processing

- Endpoint: `POST /api/jobs/process`
- Purpose: Processes queued automation tasks (follow-up emails and SLA reminders).
- Recommended schedule: every 1-5 minutes via cron.

Example cron target:

```bash
curl -X POST https://your-domain.com/api/jobs/process
```

## 2) Dead-Letter Alerts

When a queue job fails 3 times, it is marked as `dead` and an alert is sent if configured.

Required env var:

- `OPS_ALERT_WEBHOOK_URL`

Payload includes:

- `jobId`
- `taskType`
- `lastError`

## 3) Login Security

- Login lockout triggers after 5 failed attempts per IP+username key.
- Lock duration: 10 minutes.
- Optional admin OTP challenge:
  - `REQUIRE_ADMIN_2FA=true`
  - `ADMIN_2FA_CODE=...`

## 4) Backups and Data Governance

Recommended backup policy:

- Daily logical dump of PostgreSQL.
- Weekly restore drill in a staging project.
- Keep 30-day retention.

Minimal restore checklist:

1. Pause writes (maintenance mode).
2. Restore latest clean backup to staging.
3. Run smoke checks for leads, analytics, and admin login.
4. Promote restored DB if checks pass.

## 5) Monitoring Checklist

- Check admin analytics page daily for conversion drop and source changes.
- Check SLA breaches count in admin dashboard.
- Check dead-letter count in `automation_queue`.
- Confirm webhook receiver status for CRM and ops alerts.

## 6) Incident Severity

- SEV-1: Site down, auth outage, data loss risk.
- SEV-2: Lead capture broken, queue dead-letter spike.
- SEV-3: Analytics lag, non-critical UI regressions.

Escalate SEV-1 immediately and post timeline updates every 30 minutes until resolved.
