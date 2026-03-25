type LoginState = {
  failedAttempts: number;
  lockUntil: number;
};

const attemptsMap = new Map<string, LoginState>();

const MAX_ATTEMPTS = 5;
const LOCK_WINDOW_MS = 10 * 60 * 1000;

export const getLoginKey = (ip: string, username: string) => `${ip}:${username.toLowerCase()}`;

export const isLoginLocked = (key: string) => {
  const state = attemptsMap.get(key);
  if (!state) {
    return { locked: false, retryAfterMs: 0 };
  }

  const now = Date.now();
  if (now >= state.lockUntil) {
    attemptsMap.delete(key);
    return { locked: false, retryAfterMs: 0 };
  }

  return { locked: true, retryAfterMs: state.lockUntil - now };
};

export const registerLoginFailure = (key: string) => {
  const now = Date.now();
  const state = attemptsMap.get(key);

  if (!state) {
    attemptsMap.set(key, { failedAttempts: 1, lockUntil: 0 });
    return;
  }

  const failedAttempts = state.failedAttempts + 1;
  if (failedAttempts >= MAX_ATTEMPTS) {
    attemptsMap.set(key, { failedAttempts, lockUntil: now + LOCK_WINDOW_MS });
    return;
  }

  attemptsMap.set(key, { failedAttempts, lockUntil: 0 });
};

export const clearLoginFailures = (key: string) => {
  attemptsMap.delete(key);
};
