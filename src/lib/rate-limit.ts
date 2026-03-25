type LimitState = {
  count: number;
  resetTime: number;
};

const inMemoryMap = new Map<string, LimitState>();

const getUpstashEndpoint = () => process.env.UPSTASH_REDIS_REST_URL;
const getUpstashToken = () => process.env.UPSTASH_REDIS_REST_TOKEN;

const checkMemoryRateLimit = (
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; remaining: number } => {
  const now = Date.now();
  const state = inMemoryMap.get(key);

  if (!state || now > state.resetTime) {
    inMemoryMap.set(key, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (state.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  state.count += 1;
  return { allowed: true, remaining: maxRequests - state.count };
};

const checkUpstashRateLimit = async (
  key: string,
  maxRequests: number,
  windowSec: number
): Promise<{ allowed: boolean; remaining: number } | null> => {
  const endpoint = getUpstashEndpoint();
  const token = getUpstashToken();

  if (!endpoint || !token) {
    return null;
  }

  try {
    const incrResponse = await fetch(`${endpoint}/incr/${encodeURIComponent(key)}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    });

    if (!incrResponse.ok) {
      return null;
    }

    const incrBody = await incrResponse.json();
    const current = Number(incrBody.result || 0);

    if (current === 1) {
      await fetch(`${endpoint}/expire/${encodeURIComponent(key)}/${windowSec}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      });
    }

    return {
      allowed: current <= maxRequests,
      remaining: Math.max(maxRequests - current, 0),
    };
  } catch {
    return null;
  }
};

export const checkRateLimit = async (
  key: string,
  maxRequests: number,
  windowMs: number
): Promise<{ allowed: boolean; remaining: number }> => {
  const upstashResult = await checkUpstashRateLimit(
    key,
    maxRequests,
    Math.ceil(windowMs / 1000)
  );

  if (upstashResult) {
    return upstashResult;
  }

  return checkMemoryRateLimit(key, maxRequests, windowMs);
};
