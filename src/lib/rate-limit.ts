const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 10;
const DAILY_TOKEN_BUDGET = 3000;
const MAX_TOKENS_PER_REQUEST = 600;

interface ClientRecord {
  requests: number[];
  tokensUsedToday: number;
  dayKey: string;
}

const clients = new Map<string, ClientRecord>();

function getDayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function cleanup() {
  const now = Date.now();
  const today = getDayKey();
  for (const [ip, record] of clients) {
    record.requests = record.requests.filter(
      (t) => now - t < RATE_LIMIT_WINDOW_MS
    );
    if (record.dayKey !== today) {
      record.tokensUsedToday = 0;
      record.dayKey = today;
    }
    if (
      record.requests.length === 0 &&
      record.tokensUsedToday === 0
    ) {
      clients.delete(ip);
    }
  }
}

export function checkRateLimit(ip: string): {
  allowed: boolean;
  error?: string;
  retryAfterMs?: number;
} {
  cleanup();

  const now = Date.now();
  const today = getDayKey();

  let record = clients.get(ip);
  if (!record) {
    record = { requests: [], tokensUsedToday: 0, dayKey: today };
    clients.set(ip, record);
  }

  if (record.dayKey !== today) {
    record.tokensUsedToday = 0;
    record.dayKey = today;
  }

  // Sliding window request limit
  record.requests = record.requests.filter(
    (t) => now - t < RATE_LIMIT_WINDOW_MS
  );

  if (record.requests.length >= MAX_REQUESTS_PER_WINDOW) {
    const oldest = record.requests[0];
    const retryAfterMs = RATE_LIMIT_WINDOW_MS - (now - oldest);
    return {
      allowed: false,
      error: `Rate limit exceeded. Max ${MAX_REQUESTS_PER_WINDOW} requests per minute. Try again in ${Math.ceil(retryAfterMs / 1000)}s.`,
      retryAfterMs,
    };
  }

  // Daily token budget
  if (record.tokensUsedToday >= DAILY_TOKEN_BUDGET) {
    return {
      allowed: false,
      error: `Daily token limit reached (${DAILY_TOKEN_BUDGET.toLocaleString()} tokens). Resets tomorrow.`,
    };
  }

  record.requests.push(now);
  return { allowed: true };
}

export function recordTokenUsage(ip: string, tokens: number) {
  const record = clients.get(ip);
  if (record) {
    record.tokensUsedToday += tokens;
  }
}

export function getRemainingTokens(ip: string): number {
  const record = clients.get(ip);
  if (!record || record.dayKey !== getDayKey()) return DAILY_TOKEN_BUDGET;
  return Math.max(0, DAILY_TOKEN_BUDGET - record.tokensUsedToday);
}

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const real = req.headers.get("x-real-ip");
  if (real) return real;
  return "unknown";
}
