import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ClipboardEvent, FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "./check.css";
import { Joined, PhoneForm, WaitlistProvider, useWaitlist } from "../landing/waitlist";
import {
  ASK,
  COULD_NOT,
  DIFFERENT,
  NONE,
  NOT_WHOLE,
  accountLine,
  amountParts,
  saysOf,
  sessionLines,
  whenMade,
} from "./check-words";
import {
  WHOLE_REFERENCE,
  codeInPaste,
  tidyReference,
  type CheckedPayment,
} from "./receipt-check.api";
import { useReceiptCheck } from "./use-receipt-check";

const HELP_EMAIL = "hello@trafast.co";

const AMBER = "#F5B32C";
const SAND = "#EBE1CF";
const CLAY = "#F0D3C3";

const LOOKS = {
  paid: { pill: "Paid", bg: "#EAF3ED", fg: "#1F6B4A", pocket: AMBER },
  pending: { pill: "Pending", bg: "#FAF2E1", fg: "#7C6634", pocket: SAND },
  reversed: { pill: "Reversed", bg: "#FAEFE8", fg: "#8A5233", pocket: CLAY },
} as const;

/**
 * trafast.co/check. A receipt sends people here to find out if it is real. It
 * works like a cloakroom: hand over the reference and the original comes out
 * of the pocket. It never just says "verified", because the usual trick is a
 * real receipt with the amount or the name changed: its reference is genuine,
 * and a green tick would help the thief. So it shows what was really paid, and
 * asks for a comparison.
 *
 * `/check/<code>` is what a receipt's link and QR code hold, and goes straight
 * to the answer. What is typed is not put in the address.
 *
 * The site's analytics are not loaded here, because they would be sent the
 * address. The links out are ordinary ones for the same reason: another page
 * loads them, and must not share this one's history.
 */
export default function CheckPage() {
  useHead();
  return (
    <WaitlistProvider>
      <div className="ck">
        <CheckDesk />
        <NeverAgain />
      </div>
    </WaitlistProvider>
  );
}

function CheckDesk() {
  const { code: linkCode } = useParams();
  const navigate = useNavigate();
  const { check, code, look, clear, forget } = useReceiptCheck();
  const [typed, setTyped] = useState("");
  const [notWhole, setNotWhole] = useState(false);
  const [differs, setDiffers] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const stub = useRef<HTMLFormElement>(null);
  const paper = useRef<HTMLDivElement>(null);
  const slot = useSlotHeight(check.at, stub, paper);

  const hadLink = useRef(false);
  useEffect(() => {
    if (!linkCode) {
      // Back from a link's answer to the page that asks.
      if (hadLink.current) {
        clear();
        setTyped("");
        setDiffers(false);
      }
      hadLink.current = false;
      return;
    }
    hadLink.current = true;
    setTyped(/^TF/i.test(linkCode) ? tidyReference(linkCode) : "");
    setNotWhole(false);
    setDiffers(false);
    look(linkCode);
  }, [linkCode, look, clear]);

  // Kept while the paper goes back into the pocket.
  const last = useRef<CheckedPayment | null>(null);
  if (check.at === "out") last.current = check.payment;
  const payment = last.current;

  const out = check.at === "out" ? check.payment : null;
  const none = check.at === "ask" && check.none;
  const error = notWhole
    ? NOT_WHOLE
    : check.at === "ask" && check.failed
      ? COULD_NOT[check.failed]
      : "";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // A link's code is not in the field, so "Try again" asks by it once more.
    const again = check.at === "ask" && check.failed && !typed ? code : null;
    if (!again && !WHOLE_REFERENCE.test(typed)) {
      setNotWhole(true);
      input.current?.focus({ preventScroll: true });
      return;
    }
    input.current?.blur();
    backToTop();
    setNotWhole(false);
    setDiffers(false);
    look(again ?? `TF-${typed}`);
  };

  const type = (value: string) => {
    setTyped(tidyReference(value));
    setNotWhole(false);
    forget();
  };

  const paste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = codeInPaste(e.clipboardData.getData("text"));
    if (!pasted) return;
    e.preventDefault();
    input.current?.blur();
    if (pasted === linkCode) look(pasted);
    else navigate(`/check/${pasted}`);
  };

  const another = () => {
    backToTop();
    clear();
    setTyped("");
    setNotWhole(false);
    setDiffers(false);
    if (linkCode) navigate("/check");
    focusNext.current = true;
  };
  const focusNext = useRef(false);
  useEffect(() => {
    if (!focusNext.current || check.at !== "ask") return;
    focusNext.current = false;
    input.current?.focus({ preventScroll: true });
  });

  const say = out ? (differs ? DIFFERENT : saysOf(out)) : none ? NONE : ASK;
  const pocket = out
    ? differs
      ? CLAY
      : LOOKS[out.kind].pocket
    : none
      ? SAND
      : AMBER;

  return (
    <main className="ck-top">
      <nav className="ck-nav" aria-label="Main">
        <a href="/">Trafast</a>
      </nav>
      <div className="ck-say" role="status">
        <div key={say.h}>
          <h1>{say.h}</h1>
          <p>{say.p}</p>
        </div>
      </div>

      <div className="ck-slot" style={{ height: slot }}>
        <form
          className="ck-stub"
          data-in={check.at === "ask" ? undefined : "1"}
          ref={stub}
          onSubmit={submit}
          noValidate
        >
          <div>
            <label htmlFor="ck-ref">Reference, beside the receipt’s code</label>
            <div className="ck-ref">
              <span aria-hidden="true">TF-</span>
              <input
                id="ck-ref"
                ref={input}
                value={typed}
                onChange={(e) => type(e.target.value)}
                onPaste={paste}
                placeholder="8120-BU"
                autoComplete="off"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                aria-invalid={notWhole || undefined}
                aria-describedby={error ? "ck-err" : undefined}
              />
            </div>
            {error && (
              <div className="ck-err" id="ck-err" role="alert">
                {error}
              </div>
            )}
            <button type="submit" className="ck-go">
              Check it
            </button>
          </div>
        </form>

        <div className="ck-paper" data-in={out ? undefined : "1"} ref={paper}>
          {payment && <Original payment={payment} />}
        </div>
      </div>

      <div className="ck-pocket" style={{ background: pocket }}>
        {check.at === "ask" && (
          <div className="ck-help" style={{ marginTop: 8 }}>
            {none ? NONE.help : ASK.help}
          </div>
        )}
        {check.at === "wait" && (
          <div className="ck-wait" role="status">
            <i aria-hidden="true" />
            Finding the original
          </div>
        )}
        {out && (
          <div>
            {out.kind === "paid" && !differs && <TraceHelp payment={out} />}
            {out.kind === "pending" && (
              <div className="ck-help">
                <span className="ck-live">
                  <i aria-hidden="true" />
                  {check.at === "out" && check.lost
                    ? "We can’t reach Trafast just now. We’ll keep trying"
                    : "This page changes by itself when it does"}
                </span>
              </div>
            )}
            <div className="ck-acts">
              {out.kind === "paid" && !differs && (
                <button
                  type="button"
                  className="ck-quiet"
                  onClick={() => {
                    backToTop();
                    setDiffers(true);
                  }}
                >
                  Mine is different
                </button>
              )}
              {differs && <a href={mailAbout(out.reference)}>Email us their copy</a>}
              <button
                type="button"
                className={differs ? "ck-quiet" : undefined}
                onClick={another}
              >
                Check another
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

/** The receipt as we have it. */
function Original({ payment }: { payment: CheckedPayment }) {
  const look = LOOKS[payment.kind];
  const back = payment.kind === "reversed";
  const [naira, kobo] = amountParts(payment.amountKobo);
  const Amount = back ? "s" : "span";
  return (
    <div>
      <div className="ck-head">
        Trafast
        <span className="ck-pill" style={{ background: look.bg, color: look.fg }}>
          <i />
          {look.pill}
        </span>
      </div>
      <div className="ck-amt" style={{ color: back ? "#6E6459" : "#2A211B" }}>
        <Amount style={back ? { textDecorationThickness: 3 } : undefined}>{naira}</Amount>
        <span className="kb">{kobo}</span>
      </div>
      <div className="ck-when">{whenMade(payment.madeAt)}</div>
      <Row name="From" value={payment.from.name} sub={accountLine(payment.from)} />
      <Row name="To" value={payment.to.name} sub={accountLine(payment.to)} />
      <Row name="Reference" value={payment.reference} />
      {payment.sessionId && (
        <Row name="Session ID" value={sessionLines(payment.sessionId)} />
      )}
    </div>
  );
}

function Row({ name, value, sub }: { name: string; value: string; sub?: string }) {
  return (
    <div className="ck-row">
      <span>{name}</span>
      <div>
        {value}
        {sub && <small>{sub}</small>}
      </div>
    </div>
  );
}

/** Only with a session ID, and a bank other than us to give it to. */
function TraceHelp({ payment }: { payment: CheckedPayment }) {
  const [copied, setCopied] = useState<"" | "yes" | "no">("");
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(""), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  const { sessionId, to } = payment;
  if (!sessionId || !to.bank || to.bank === "Trafast") return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(sessionId);
      setCopied("yes");
    } catch {
      setCopied("no");
    }
  };
  return (
    <div className="ck-help">
      Not in your account yet? Give {to.bank} the session ID to trace it.{" "}
      <button type="button" onClick={copy} aria-live="polite">
        {copied === "yes" ? "Copied" : copied === "no" ? "Couldn’t copy" : "Copy it"}
      </button>
    </div>
  );
}

/**
 * Whoever is checking a receipt has just been worried about a fake one. This is
 * the moment the app makes sense to them.
 */
function NeverAgain() {
  const w = useWaitlist();
  const open = w.isOpen("check");
  return (
    <section className="ck-next">
      <h2>Or never check again.</h2>
      <p>
        When you both have Trafast, the money lands on both phones at the same moment.
        There’s no screenshot to trust.
      </p>
      <div className="ck-join">
        {w.joined ? (
          <Joined className="ck-done" />
        ) : open ? (
          <PhoneForm from="check" inputRef={w.fields.check} className="ck-form" />
        ) : (
          <button type="button" className="ck-cta" onClick={() => w.open("check")}>
            Get early access
          </button>
        )}
      </div>
      <div className="ck-note" role="status">
        {w.sayAt("check")}
      </div>
      <footer className="ck-foot">
        <span>Trafast is made by Paumate Labs Ltd, Abuja.</span>
        <a href={`mailto:${HELP_EMAIL}`}>{HELP_EMAIL}</a>
        <a href="/privacy">Privacy</a>
        <a href="/terms">Terms</a>
      </footer>
    </section>
  );
}

/**
 * The slot is as tall as the paper that is out, so the pocket sits right at its
 * edge.
 */
function useSlotHeight(
  at: "ask" | "wait" | "out",
  stub: React.RefObject<HTMLElement | null>,
  paper: React.RefObject<HTMLElement | null>
): number | "auto" {
  const [height, setHeight] = useState<number | "auto">("auto");
  useLayoutEffect(() => {
    if (at === "wait") {
      setHeight(120);
      return;
    }
    const el = (at === "out" ? paper : stub).current;
    if (!el) return;
    const fit = () => {
      if (el.offsetHeight) setHeight(el.offsetHeight);
    };
    fit();
    // Grows with an error under the field, a new answer, and the fonts arriving.
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, [at, stub, paper]);
  return height;
}

/** The answer is always at the top, so a new one brings you back up to it. */
function backToTop() {
  if (window.scrollY <= 40) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
}

function mailAbout(reference: string): string {
  const subject = encodeURIComponent(`Edited receipt ${reference}`);
  const body = encodeURIComponent("Attach the receipt you were sent.");
  return `mailto:${HELP_EMAIL}?subject=${subject}&body=${body}`;
}

/** Netlify sends the same two as headers; these are for anywhere else. */
function useHead() {
  useEffect(() => {
    const before = document.title;
    document.title = "Check a Trafast receipt";
    const tags = [
      ["robots", "noindex"],
      ["referrer", "no-referrer"],
    ].map(([name, content]) => {
      const meta = document.createElement("meta");
      meta.name = name;
      meta.content = content;
      document.head.appendChild(meta);
      return meta;
    });
    return () => {
      document.title = before;
      tags.forEach((meta) => meta.remove());
    };
  }, []);
}
