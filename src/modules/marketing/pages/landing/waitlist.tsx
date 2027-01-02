import { createContext, useContext, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { track } from "./analytics/analytics";
import type { FormEvent, ReactNode, RefObject } from "react";

/**
 * One sign-up for the whole page, and one number typed once. The hero and the
 * close have the field open from the start; the buttons in between open the
 * same field where they stand. Whatever was typed carries over.
 */

/** The buttons that open a field in place. "check" is on the receipt check page. */
export type Slot = "counter" | "till" | "check";
/** Everywhere a number can be sent from. */
export type Source = "hero" | Slot | "end";

type Step = "closed" | "asking" | "pending" | "joined";

type Outcome =
  /** `stored` is false for submissions the server silently dropped, such as bots. */
  | { ok: true; stored: boolean }
  | { ok: false; message: string; reason: "network" | "validation" | "server" };

const ASK_FOR_NUMBER = "Enter your phone number, like 803 000 0000";
const GENERIC_FAILURE = "We couldn’t save your number just now. Please try again.";

/** Same rule as the server: a Nigerian mobile number, however it was typed. */
function isNigerianMobile(input: string): boolean {
  const d = input.replace(/\D/g, "").replace(/^234/, "").replace(/^0/, "");
  return /^[789]\d{9}$/.test(d);
}

/**
 * Posts to our own path rather than a vendor directly, so moving the waitlist
 * behind the Trafast backend later is a routing change, not a UI change.
 */
async function postWaitlist(input: {
  phone: string;
  company: string;
  elapsedMs: number;
  from: Source;
}): Promise<Outcome> {
  let response: Response;
  try {
    response = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    return {
      ok: false,
      message: "No connection. Check your network and try again.",
      reason: "network",
    };
  }

  const body = (await response.json().catch(() => null)) as
    | { message?: string; stored?: boolean }
    | null;

  if (response.ok) return { ok: true, stored: body?.stored === true };

  return {
    ok: false,
    message: body?.message ?? GENERIC_FAILURE,
    reason: response.status === 400 ? "validation" : "server",
  };
}

function useWaitlistState() {
  const [step, setStep] = useState<Step>("closed");
  const [at, setAt] = useState<Source | null>(null);
  const [phone, setPhone] = useState("");
  const [say, setSay] = useState<{ at: Source; text: string } | null>(null);
  const openedAt = useRef(Date.now());

  const fields: Record<Slot, RefObject<HTMLInputElement | null>> = {
    counter: useRef<HTMLInputElement>(null),
    till: useRef<HTMLInputElement>(null),
    check: useRef<HTMLInputElement>(null),
  };

  /**
   * Rendered and focused inside the tap itself: iPhones only bring the
   * keyboard up for a focus that happens during the user's gesture.
   */
  const open = (slot: Slot) => {
    flushSync(() => {
      setStep("asking");
      setAt(slot);
      setSay(null);
    });
    fields[slot].current?.focus({ preventScroll: true });
    track("waitlist_opened", { trigger: slot });
  };

  const type = (value: string) => {
    setPhone(value.replace(/[^0-9 +]/g, "").slice(0, 17));
    setSay(null);
  };

  const submit = async (e: FormEvent<HTMLFormElement>, from: Source) => {
    e.preventDefault();
    if (step === "pending" || step === "joined") return;

    if (!isNigerianMobile(phone)) {
      setSay({ at: from, text: ASK_FOR_NUMBER });
      return;
    }

    const company = String(new FormData(e.currentTarget).get("company") ?? "");
    const before = step;
    setStep("pending");
    setAt(from);
    setSay(null);

    const outcome = await postWaitlist({
      phone,
      company,
      elapsedMs: Date.now() - openedAt.current,
      from,
    });

    if (outcome.ok) {
      setStep("joined");
      // Only a submission the server actually stored counts as a signup.
      if (outcome.stored) track("waitlist_submitted", { from });
    } else {
      setStep(before === "closed" ? "closed" : "asking");
      setSay({ at: from, text: outcome.message });
      track("waitlist_failed", { reason: outcome.reason });
    }
  };

  const joined = step === "joined";
  const pending = step === "pending";

  return {
    phone,
    type,
    open,
    submit,
    fields,
    joined,
    pending,
    /** The field is showing at this slot. */
    isOpen: (slot: Slot) => (step === "asking" || step === "pending") && at === slot,
    sayAt: (where: Source) => (say?.at === where ? say.text : ""),
  };
}

type WaitlistValue = ReturnType<typeof useWaitlistState>;

const WaitlistContext = createContext<WaitlistValue | null>(null);

export function WaitlistProvider({ children }: { children: ReactNode }) {
  const value = useWaitlistState();
  return (
    <WaitlistContext.Provider value={value}>{children}</WaitlistContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useWaitlist(): WaitlistValue {
  const value = useContext(WaitlistContext);
  if (!value) throw new Error("useWaitlist must be used inside a WaitlistProvider");
  return value;
}

const JOINED = "You’re on the list. We’ll text you when it’s live.";

/** The field itself: +234, the number, Join. Shared by every slot and the close. */
export function PhoneForm({
  from,
  inputRef,
  placeholder = "803 000 0000",
  className = "th-form",
}: {
  from: Source;
  inputRef?: RefObject<HTMLInputElement | null>;
  placeholder?: string;
  className?: string;
}) {
  const w = useWaitlist();
  return (
    <form className={className} onSubmit={(e) => w.submit(e, from)} noValidate>
      <span>+234</span>
      <input
        ref={inputRef}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        aria-label="Your phone number"
        placeholder={placeholder}
        value={w.phone}
        onChange={(e) => w.type(e.target.value)}
      />
      {/* Bots fill every field they find; people never see this one. */}
      <input
        className="th-hp"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <button type="submit" disabled={w.pending} aria-busy={w.pending}>
        {w.pending ? "Joining…" : "Join"}
      </button>
    </form>
  );
}

export function Joined({ className = "th-done" }: { className?: string }) {
  return (
    <div className={className} role="status">
      {JOINED}
    </div>
  );
}

/** A button that becomes the field where it stands, then becomes the thank-you. */
export function JoinSlot({ slot, label }: { slot: Slot; label: string }) {
  const w = useWaitlist();
  return (
    <>
      <div className="th-act">
        {w.joined ? (
          <Joined />
        ) : w.isOpen(slot) ? (
          <PhoneForm from={slot} inputRef={w.fields[slot]} />
        ) : (
          <button type="button" className="th-cta" onClick={() => w.open(slot)}>
            {label}
          </button>
        )}
      </div>
      <div className="th-say" role="status">
        {w.sayAt(slot)}
      </div>
    </>
  );
}
