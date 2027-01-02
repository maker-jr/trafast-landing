export interface CheckedParty {
  name: string;
  last4: string | null;
  bank: string | null;
}

export interface CheckedPayment {
  kind: "paid" | "pending" | "reversed";
  reference: string;
  amountKobo: number;
  madeAt: string;
  from: CheckedParty;
  to: CheckedParty;
  sessionId: string | null;
}

export type CheckOutcome =
  | CheckedPayment
  | { kind: "unknown" }
  /** We could not get an answer. This says nothing about the receipt. */
  | { kind: "error"; reason: "offline" | "unreachable" | "busy" | "server" };

/**
 * Blank means the same origin, which is only right when something in front of
 * the site forwards `/api/receipts` to the backend. A Netlify build refuses a
 * blank one (vite.config.ts).
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

const GIVE_UP_MS = 15_000;

/**
 * Four numbers then two letters, however it is typed or pasted. References
 * never use the letters O or I, so those are a 0 and a 1.
 */
export function tidyReference(typed: string): string {
  const all = typed
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .replace(/^TF/, "");
  const numbers = all
    .slice(0, 4)
    .replace(/O/g, "0")
    .replace(/[IL]/g, "1")
    .replace(/\D/g, "");
  const letters =
    numbers.length === 4
      ? all
          .slice(4)
          .replace(/[^A-Z]/g, "")
          .slice(0, 2)
      : "";
  return numbers + (letters ? `-${letters}` : "");
}

export const WHOLE_REFERENCE = /^\d{4}-[A-Z]{2}$/;

/**
 * The code in what somebody pasted, when it is a receipt's link or the long
 * code from one. Null for anything else, such as a reference.
 */
export function codeInPaste(text: string): string | null {
  const fromLink = /\/check\/([A-Za-z0-9_-]{1,64})/.exec(text);
  if (fromLink) return fromLink[1];
  const bare = /^(?:CHK-[A-Za-z0-9_-]{22}|RCP-[A-Za-z0-9_-]{26})$/.exec(text.trim());
  return bare ? bare[0] : null;
}

export async function checkPayment(
  code: string,
  signal?: AbortSignal
): Promise<CheckOutcome> {
  const gaveUp = new AbortController();
  const timer = setTimeout(() => gaveUp.abort(), GIVE_UP_MS);
  const stop = () => gaveUp.abort();
  signal?.addEventListener("abort", stop);
  try {
    const response = await fetch(
      `${API_BASE}/api/receipts/${encodeURIComponent(code)}/check`,
      {
        headers: { accept: "application/json" },
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: gaveUp.signal,
      }
    );
    if (response.status === 429) return { kind: "error", reason: "busy" };
    if (!response.ok) return { kind: "error", reason: "server" };
    return readAnswer(await response.json().catch(() => null));
  } catch {
    return {
      kind: "error",
      reason: navigator.onLine === false ? "offline" : "unreachable",
    };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", stop);
  }
}

/**
 * The backend wraps every answer as { success: true, data }. One we cannot
 * read is not the server saying it does not know the payment.
 */
function readAnswer(envelope: unknown): CheckOutcome {
  const unreadable = { kind: "error", reason: "server" } as const;
  const body =
    isRecord(envelope) && envelope.success === true && isRecord(envelope.data)
      ? envelope.data
      : null;
  if (!body) return unreadable;
  if (body.status === "unknown") return { kind: "unknown" };

  const { status, reference, amountKobo, madeAt, sessionId } = body;
  const from = readParty(body.from);
  const to = readParty(body.to);
  if (
    (status === "paid" || status === "pending" || status === "reversed") &&
    typeof reference === "string" &&
    typeof amountKobo === "number" &&
    Number.isSafeInteger(amountKobo) &&
    amountKobo >= 0 &&
    typeof madeAt === "string" &&
    !Number.isNaN(Date.parse(madeAt)) &&
    from &&
    to
  ) {
    return {
      kind: status,
      reference,
      amountKobo,
      madeAt,
      from,
      to,
      sessionId: text(sessionId),
    };
  }
  return unreadable;
}

function readParty(value: unknown): CheckedParty | null {
  if (!isRecord(value) || typeof value.name !== "string") return null;
  return { name: value.name, last4: text(value.last4), bank: text(value.bank) };
}

const text = (value: unknown): string | null =>
  typeof value === "string" && value !== "" ? value : null;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
