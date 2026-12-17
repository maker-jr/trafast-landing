/** The receipt ids the backend issues; anything else was never a receipt. */
export const RECEIPT_CODE = /^[A-Za-z0-9_-]{1,64}$/;

export type CheckOutcome =
  | {
      kind: "valid";
      amountKobo: number;
      settledAt: string;
      payer: string;
      receiver: string;
    }
  | { kind: "unknown" }
  /** We could not get an answer. This says nothing about the receipt. */
  | { kind: "error"; reason: "network" | "busy" | "server" };

/**
 * Blank means the same origin, which is only right when something in front of
 * the site forwards `/api/receipts` to the backend. A Netlify build refuses a
 * blank one (vite.config.ts).
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

/**
 * Accepts what people actually paste: the bare code, or the whole link the
 * receipt's QR code holds (`https://trafast.co/check/<code>`).
 */
export function readReceiptCode(input: string): string {
  const text = input.trim();
  const fromLink = /\/check\/([^/?#\s]+)/.exec(text);
  if (!fromLink) return text;
  try {
    return decodeURIComponent(fromLink[1]);
  } catch {
    return fromLink[1];
  }
}

export async function checkReceipt(code: string): Promise<CheckOutcome> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/receipts/${encodeURIComponent(code)}/check`, {
      headers: { accept: "application/json" },
    });
  } catch {
    return { kind: "error", reason: "network" };
  }

  if (response.status === 429) return { kind: "error", reason: "busy" };
  if (!response.ok) return { kind: "error", reason: "server" };

  // The backend wraps every answer as { success: true, data }.
  const envelope = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  const body =
    envelope?.success === true && typeof envelope.data === "object" && envelope.data !== null
      ? (envelope.data as Record<string, unknown>)
      : null;
  if (body?.status === "unknown") return { kind: "unknown" };
  if (
    body?.status === "valid" &&
    typeof body.amountKobo === "number" &&
    Number.isInteger(body.amountKobo) &&
    typeof body.settledAt === "string" &&
    !Number.isNaN(Date.parse(body.settledAt)) &&
    typeof body.payer === "string" &&
    typeof body.receiver === "string"
  ) {
    return {
      kind: "valid",
      amountKobo: body.amountKobo,
      settledAt: body.settledAt,
      payer: body.payer,
      receiver: body.receiver,
    };
  }
  // An answer we cannot read is not the server saying it does not know the receipt.
  return { kind: "error", reason: "server" };
}

/** Exact naira, with kobo only when there are some: ₦5,000 or ₦5,000.50. */
export function formatNaira(kobo: number): string {
  const naira = Math.floor(kobo / 100).toLocaleString("en-NG");
  const rest = kobo % 100;
  return rest === 0 ? `₦${naira}` : `₦${naira}.${String(rest).padStart(2, "0")}`;
}

/** Full date and 24-hour time, in Nigerian time: "17 December 2026, 14:05". */
export function formatSettledAt(iso: string): string {
  const at = new Date(iso);
  const zone = { timeZone: "Africa/Lagos" } as const;
  const date = new Intl.DateTimeFormat("en-GB", {
    ...zone,
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(at);
  const time = new Intl.DateTimeFormat("en-GB", {
    ...zone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(at);
  return `${date}, ${time}`;
}
