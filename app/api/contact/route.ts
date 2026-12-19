import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import { isHoneypotTripped, validateContact } from "@/lib/validation";

/**
 * Best-effort in-memory rate limiter. Serverless instances are ephemeral, so
 * this is a speed bump rather than a guarantee — pair it with Supabase's own
 * constraints and a platform firewall/WAF rule in production if needed.
 */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const hits = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  if (hits.size > 500) {
    for (const [entryKey, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(entryKey);
    }
  }
  const entry = hits.get(key);
  if (!entry || entry.resetAt <= now) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  entry.count += 1;
  return entry.count > MAX_REQUESTS;
}

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      {
        ok: false,
        code: "rate_limited",
        error: "Too many messages in a short time. Please wait a few minutes or email directly.",
      },
      { status: 429 },
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ ok: false, code: "bad_request", error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: silently accept so bots do not learn anything.
  if (isHoneypotTripped(raw)) {
    return NextResponse.json({ ok: true });
  }

  const result = validateContact(raw);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, code: "validation_error", error: "Please check the highlighted fields.", errors: result.errors },
      { status: 422 },
    );
  }

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      {
        ok: false,
        code: "unconfigured",
        error: "The contact form isn't connected yet — email me directly and I'll reply from there.",
      },
      { status: 503 },
    );
  }

  const { error } = await supabase.from("messages").insert({
    name: result.data.name,
    email: result.data.email,
    project_type: result.data.projectType,
    budget: result.data.budget,
    message: result.data.message,
  });

  if (error) {
    console.error("[contact] Supabase insert failed:", error.message);
    return NextResponse.json(
      {
        ok: false,
        code: "server_error",
        error: "Your message couldn't be saved just now — email me directly and I'll pick it up from there.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, message: "Message received." });
}

export function GET() {
  return NextResponse.json({ ok: false, code: "method_not_allowed", error: "Use POST." }, { status: 405 });
}
