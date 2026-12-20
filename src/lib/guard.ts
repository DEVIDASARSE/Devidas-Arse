import { rateLimit } from "./rate";

type Guard = { name: string; max: number; windowMs: number; maxBytes: number };
type Result = { error: null; body: unknown } | { error: string; status: number; body?: undefined };

/** Shared API protection: same-origin check, JSON content-type, size cap and per-IP rate limit. */
export async function guardRequest(req: Request, g: Guard): Promise<Result> {
  const origin = req.headers.get("origin"), host = req.headers.get("host");
  if (origin) { try { if (new URL(origin).host !== host) return { error: "Forbidden.", status: 403 }; } catch { return { error: "Forbidden.", status: 403 }; } }
  if (!req.headers.get("content-type")?.includes("application/json")) return { error: "Unsupported content type.", status: 415 };
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`${g.name}:${ip}`, g.max, g.windowMs)) return { error: "Too many requests. Please try again later.", status: 429 };
  const raw = await req.text();
  if (raw.length > g.maxBytes) return { error: "Request too large.", status: 413 };
  try { return { error: null, body: JSON.parse(raw) }; } catch { return { error: "Invalid request.", status: 400 }; }
}
