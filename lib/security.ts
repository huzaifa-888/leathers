// Basic protection for public API routes: same-origin check, rate limit, size-limited JSON parsing.
import { supabase } from "./supabase";

const hits = new Map<string, number[]>();

/** In-memory sliding window. Fine for one server process; used as a fallback when Supabase isn't available. */
function memoryLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  return true;
}

/**
 * With Supabase the counter lives in Postgres (rate_limit_hit function), so limits hold across all serverless
 * instances. If the database call fails we fall back to the in-memory limiter instead of blocking customers.
 */
export async function rateLimit(key: string, limit: number, windowMs: number) {
  if (supabase) {
    try {
      const { data, error } = await supabase.rpc("rate_limit_hit", {
        p_key: key,
        p_limit: limit,
        p_window: Math.ceil(windowMs / 1000),
      });
      if (!error && typeof data === "boolean") return data;
      console.error("rate_limit_hit failed, using memory limiter", error?.message);
    } catch (e) {
      console.error("rate_limit_hit threw, using memory limiter", e);
    }
  }
  return memoryLimit(key, limit, windowMs);
}

export const clientIp = (req: Request) =>
  req.headers.get("cf-connecting-ip") ||
  req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";

export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Returns an error Response if the request must be blocked, otherwise null. */
export async function guard(
  req: Request,
  name: string,
  limit: number,
  windowMs: number,
): Promise<Response | null> {
  if (!sameOrigin(req)) return Response.json({ error: "Forbidden." }, { status: 403 });
  if (!(await rateLimit(`${name}:${clientIp(req)}`, limit, windowMs)))
    return Response.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
  return null;
}

export async function readJson(req: Request, maxBytes = 20_000): Promise<Record<string, unknown> | null> {
  if (!req.headers.get("content-type")?.includes("application/json")) return null;
  const text = await req.text();
  if (text.length > maxBytes) return null;
  try {
    const data = JSON.parse(text);
    return data && typeof data === "object" && !Array.isArray(data) ? data : null;
  } catch {
    return null;
  }
}
