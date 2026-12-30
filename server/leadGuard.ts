type Bucket = { count: number; resetAt: number };

const leadBuckets = new Map<string, Bucket>();
const placeBuckets = new Map<string, Bucket>();

const LEAD_LIMIT = 5;
const LEAD_WINDOW_MS = 15 * 60 * 1000;
const PLACE_LIMIT = 30;
const PLACE_WINDOW_MS = 10 * 60 * 1000;

export function clientIp(headers: Record<string, unknown> | Headers, fallback = "unknown"): string {
  const read = (name: string): string => {
    if (headers instanceof Headers) return headers.get(name) ?? "";
    const value = headers[name] ?? headers[name.toLowerCase()];
    return typeof value === "string" ? value : "";
  };
  const forwarded = read("x-forwarded-for").split(",")[0]?.trim();
  if (forwarded) return forwarded;
  const realIp = read("x-real-ip").trim();
  if (realIp) return realIp;
  return fallback;
}

function allow(map: Map<string, Bucket>, key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const current = map.get(key);
  if (!current || current.resetAt <= now) {
    map.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

export function allowLeadRequest(ip: string): boolean {
  return allow(leadBuckets, ip || "unknown", LEAD_LIMIT, LEAD_WINDOW_MS);
}

export function allowPlaceRequest(ip: string): boolean {
  return allow(placeBuckets, ip || "unknown", PLACE_LIMIT, PLACE_WINDOW_MS);
}

export function honeypotFilled(value: unknown): boolean {
  return typeof value === "string" && value.trim() !== "";
}

export function resetLeadGuardsForTests() {
  leadBuckets.clear();
  placeBuckets.clear();
}
