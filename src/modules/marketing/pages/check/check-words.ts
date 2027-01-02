import type { CheckedParty, CheckedPayment, CheckOutcome } from "./receipt-check.api";

/** "₦20,000" and ".00", which the page shows smaller. */
export function amountParts(kobo: number): [naira: string, kobo: string] {
  return [
    `₦${Math.floor(kobo / 100).toLocaleString("en-NG")}`,
    `.${String(kobo % 100).padStart(2, "0")}`,
  ];
}

/** "1 Jan 2027, 8:19 pm", in Nigerian time wherever it is read. */
export function whenMade(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hourCycle: "h12",
  }).formatToParts(new Date(iso));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  // Some browsers shorten it to "Sept".
  const month = part("month").slice(0, 3);
  return `${part("day")} ${month} ${part("year")}, ${part("hour")}:${part("minute")} ${part("dayPeriod").toLowerCase()}`;
}

/** "•••• 8214 · Access Bank", or as much of it as there is. */
export function accountLine(party: CheckedParty): string {
  return [party.last4 && `•••• ${party.last4}`, party.bank].filter(Boolean).join(" · ");
}

/** Thirty digits in fives, over two lines. */
export function sessionLines(id: string): string {
  const fives = id.match(/.{1,5}/g) ?? [];
  return [fives.slice(0, 3), fives.slice(3)].map((line) => line.join(" ")).join("\n");
}

/** Who has to deliver it: the bank, or for a bill the company it pays. */
function deliverer(to: CheckedParty): string {
  return to.bank ?? (to.last4 ? "The bank" : to.name);
}

export function saysOf(payment: CheckedPayment): { h: string; p: string } {
  switch (payment.kind) {
    case "paid":
      return {
        h: "Yes, if yours says this.",
        p: payment.to.bank
          ? "The amount, the names, the bank and the time should all match."
          : "The amount, the names and the time should all match.",
      };
    case "pending":
      return {
        h: "Not paid yet.",
        p: `${deliverer(payment.to)} hasn’t confirmed it. Don’t hand anything over until this says Paid.`,
      };
    case "reversed":
      return {
        h: "No. The money went back.",
        p: `${deliverer(payment.to)} couldn’t deliver it, so the sender has it again. Don’t hand anything over.`,
      };
  }
}

export const ASK = {
  h: "Is this receipt real?",
  p: "Type its reference and we’ll show you the original.",
  help: "If the receipt came with a link, tap that instead. There’s nothing to type.",
};

export const NONE = {
  h: "We have no such payment.",
  p: "Check the reference again. Until it shows here, don’t count it as paid.",
  help: "Does the receipt say “Paid offline”? It shows here once either phone is back online. If it was paid to you, it’s already in your Trafast app.",
};

export const DIFFERENT = {
  h: "Then don’t trust yours.",
  p: "If the reference is right, somebody edited it. Don’t hand anything over.",
};

export const NOT_WHOLE = "It has 4 numbers and 2 letters, like TF‑8120‑BU.";

/** None of these says anything about the receipt. */
export const COULD_NOT: Record<Extract<CheckOutcome, { kind: "error" }>["reason"], string> = {
  offline: "No internet, so we couldn’t check. Try again.",
  unreachable: "We couldn’t reach Trafast, so we couldn’t check. Try again.",
  busy: "Too many checks from this connection, so we couldn’t check. Try again later.",
  server: "Something went wrong on our side, so we couldn’t check. Try again.",
};
