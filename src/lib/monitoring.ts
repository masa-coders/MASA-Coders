export const logInfo = (event: string, payload: Record<string, unknown> = {}) => {
  console.info(`[INFO] ${event}`, payload);
};

export const logWarn = (event: string, payload: Record<string, unknown> = {}) => {
  console.warn(`[WARN] ${event}`, payload);
};

export const logError = (
  event: string,
  error: unknown,
  payload: Record<string, unknown> = {}
) => {
  console.error(`[ERROR] ${event}`, { error, ...payload });
};

export const notifyOpsAlert = async (title: string, payload: Record<string, unknown>) => {
  const webhook = process.env.OPS_ALERT_WEBHOOK_URL;
  if (!webhook) return;

  try {
    await fetch(webhook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, payload, at: new Date().toISOString() }),
    });
  } catch {
    // Fail quietly to avoid breaking business flows.
  }
};
