import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";

/**
 * Adds a phone number to the launch list, so we can text people when Trafast
 * is live. Numbers are kept in this site's own Netlify Blobs store, named
 * "waitlist", one entry per number, keyed by the number in international form
 * (2348030000000). Nothing else needs configuring.
 *
 * Deliberately independent of the main Trafast backend: the landing site ships
 * before it, and a mailing list has no business living next to the banking core.
 *
 * To export the list: `netlify blobs:list waitlist`, or getStore("waitlist").list().
 */

/** Bots fill hidden fields, and they submit faster than a human can type. */
const MIN_FILL_MS = 1500;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;

/**
 * Per-instance only: Netlify may run several, so this blunts naive floods
 * rather than stopping a determined one.
 */
const recentByIp = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (recentByIp.get(ip) ?? []).filter(
    (at) => now - at < RATE_LIMIT_WINDOW_MS
  );
  recent.push(now);
  recentByIp.set(ip, recent);

  // Keep the map from growing without bound on a long-lived instance.
  if (recentByIp.size > 5000) {
    for (const [key, times] of recentByIp) {
      if (times.every((at) => now - at >= RATE_LIMIT_WINDOW_MS)) {
        recentByIp.delete(key);
      }
    }
  }
  return recent.length > RATE_LIMIT_MAX;
}

/**
 * A Nigerian mobile number, however it was typed: 0803…, 803…, 234803…,
 * +234 803…. Returns the ten digits after +234, or null.
 */
function nationalNumber(input: string): string | null {
  const digits = input.replace(/\D/g, "").replace(/^234/, "").replace(/^0/, "");
  return /^[789]\d{9}$/.test(digits) ? digits : null;
}

const SOURCES = ["hero", "counter", "till", "check", "end"] as const;
type Source = (typeof SOURCES)[number];

const GENERIC_FAILURE =
  "We couldn’t save your number just now. Please try again shortly.";

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export default async (req: Request, context: Context): Promise<Response> => {
  if (req.method !== "POST") {
    return json({ message: "Method not allowed." }, 405);
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return json({ message: "Invalid request." }, 400);
  }

  const { phone, company, elapsedMs, from } = (payload ?? {}) as {
    phone?: unknown;
    company?: unknown;
    elapsedMs?: unknown;
    from?: unknown;
  };

  // Honeypot and timing failures get a success response: telling a bot why it
  // was rejected just helps it try again. The flag lets the page know not to
  // count it as a signup, without telling the caller anything useful.
  if (typeof company === "string" && company.trim() !== "") {
    return json({ ok: true, stored: false }, 200);
  }
  if (typeof elapsedMs === "number" && elapsedMs < MIN_FILL_MS) {
    return json({ ok: true, stored: false }, 200);
  }

  const national =
    typeof phone === "string" && phone.length <= 32 ? nationalNumber(phone) : null;
  if (!national) {
    return json({ message: "Enter your phone number, like 803 000 0000" }, 400);
  }

  const ip =
    context.ip || req.headers.get("x-nf-client-connection-ip") || "unknown";
  if (isRateLimited(ip)) {
    return json({ message: "Too many attempts. Try again in a minute." }, 429);
  }

  const source: Source = SOURCES.includes(from as Source) ? (from as Source) : "end";

  try {
    const store = getStore({ name: "waitlist", consistency: "strong" });
    // onlyIfNew: joining twice is a success, and keeps the first date.
    await store.setJSON(
      `234${national}`,
      { phone: `+234${national}`, joinedAt: new Date().toISOString(), from: source },
      { onlyIfNew: true }
    );
  } catch (cause) {
    console.error("waitlist: could not write to the blob store", cause);
    return json({ message: GENERIC_FAILURE }, 502);
  }

  return json({ ok: true, stored: true }, 200);
};

export const config: Config = { path: "/api/waitlist" };
