import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import "../landing/landing.css";
import {
  RECEIPT_CODE,
  checkReceipt,
  formatNaira,
  formatSettledAt,
  readReceiptCode,
  type CheckOutcome,
} from "./receipt-check.api";

type State =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "invalid" }
  | ({ code: string } & CheckOutcome);

const ERROR_TEXT = {
  network:
    "We couldn’t reach Trafast to check this receipt. That says nothing about whether it is real. Check your internet and try again.",
  busy: "Too many checks from this connection just now. Wait a minute and try again.",
  server:
    "Our check isn’t answering properly just now. That says nothing about whether the receipt is real. Try again in a moment.",
} as const;

/**
 * `trafast.co/check/<code>` is what a receipt's QR code holds; `/check` alone
 * is for typing the code in. Either way the code ends up in the path, so a
 * checked receipt can be shared and reloaded.
 */
export default function CheckPage() {
  const { code: pathCode } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(pathCode ?? "");
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ kind: "idle" });

  useEffect(() => {
    document.title = "Trafast | Check a receipt";
  }, []);

  useEffect(() => {
    if (pathCode === undefined) {
      setState({ kind: "idle" });
      return;
    }
    setInput(pathCode);
    if (!RECEIPT_CODE.test(pathCode)) {
      setState({ kind: "invalid" });
      return;
    }
    let live = true;
    setState({ kind: "checking" });
    checkReceipt(pathCode).then((outcome) => {
      if (live) setState({ code: pathCode, ...outcome });
    });
    return () => {
      live = false;
    };
  }, [pathCode, attempt]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const code = readReceiptCode(input);
    if (!RECEIPT_CODE.test(code)) {
      setState({ kind: "invalid" });
      return;
    }
    if (code === pathCode) setAttempt((n) => n + 1);
    else navigate(`/check/${encodeURIComponent(code)}`);
  };

  return (
    <div
      className="tf-landing tf-legal-page"
      style={{ minHeight: "100vh", background: "#FBF8F2", color: "#2A211B" }}
    >
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
          padding: "20px 40px",
          borderBottom: "1px solid #EFE8DB",
        }}
      >
        <Link
          to="/"
          style={{ fontSize: 21, fontWeight: 900, letterSpacing: "-0.6px" }}
        >
          Trafast
        </Link>
        <span
          style={{
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: "1.4px",
            textTransform: "uppercase",
            color: "#8C8177",
          }}
        >
          Receipt check
        </span>
      </nav>

      <main style={{ maxWidth: 720, margin: "0 auto", padding: "72px 24px 96px" }}>
        <h1
          style={{
            margin: 0,
            fontSize: "clamp(40px, 6vw, 72px)",
            lineHeight: 0.95,
            letterSpacing: "-0.045em",
            fontWeight: 900,
          }}
        >
          Is this receipt real?
        </h1>
        <p style={{ margin: "22px 0 0", fontSize: 19, lineHeight: 1.5, fontWeight: 600, color: "#6E6459" }}>
          Receipts for in-person payments carry a QR code beside “Scan to check this receipt is real”. Scan it, or type
          the Check code printed there (or the Reference, if there is no Check code).
        </p>

        <form onSubmit={onSubmit} style={{ marginTop: 36, display: "flex", gap: 12, flexWrap: "wrap" }}>
          <label htmlFor="receipt-code" style={{ flexBasis: "100%", fontSize: 15, fontWeight: 800, color: "#6E6459" }}>
            Check code or Reference
          </label>
          <input
            id="receipt-code"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            style={{
              flex: "1 1 260px",
              height: 60,
              padding: "0 20px",
              borderRadius: 16,
              border: "1.5px solid #E2D9C8",
              background: "#FFFFFF",
              fontSize: 18,
              fontWeight: 600,
              fontFamily: "'IBM Plex Mono', ui-monospace, monospace",
              color: "#2A211B",
            }}
          />
          <button
            type="submit"
            disabled={state.kind === "checking"}
            className="tf-cta-amber"
            style={{
              height: 60,
              padding: "0 32px",
              borderRadius: 999,
              border: "none",
              background: "#F5B32C",
              color: "#2A211B",
              fontSize: 18,
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            {state.kind === "checking" ? "Checking…" : "Check"}
          </button>
        </form>

        <div role="status" aria-live="polite" style={{ marginTop: 36 }}>
          <Result state={state} onRetry={() => setAttempt((n) => n + 1)} />
        </div>
      </main>
    </div>
  );
}

function Result({ state, onRetry }: { state: State; onRetry: () => void }) {
  switch (state.kind) {
    case "idle":
    case "checking":
      return null;
    case "invalid":
      return (
        <Panel tone="clay" title="That isn’t a receipt code.">
          Receipt codes are letters, numbers, dashes and underscores, up to 64 characters. Check it
          against the receipt and try again.
        </Panel>
      );
    case "unknown":
      return (
        <Panel tone="clay" title="We don’t know this receipt.">
          No payment we have settled carries the code <Code>{state.code}</Code>. Check it matches the
          receipt exactly. Only receipts for in-person payments can be checked here. If it does, don’t
          accept this receipt as proof of payment.
        </Panel>
      );
    case "error":
      return (
        <Panel tone="plain" title="We couldn’t check it just now.">
          {ERROR_TEXT[state.reason]}
          <div style={{ marginTop: 18 }}>
            <button
              type="button"
              onClick={onRetry}
              className="tf-textlink"
              style={{ background: "none", border: "none", padding: 0, fontSize: 17, fontWeight: 800, cursor: "pointer", color: "#2A211B" }}
            >
              Try again
            </button>
          </div>
        </Panel>
      );
    case "valid":
      return (
        <Panel tone="green" title="This receipt is real.">
          <dl style={{ margin: "6px 0 0", display: "grid", gridTemplateColumns: "auto 1fr", gap: "12px 24px" }}>
            <Row label="Amount" value={formatNaira(state.amountKobo)} />
            <Row label="Paid" value={formatSettledAt(state.settledAt)} />
            <Row label="From" value={state.payer} />
            <Row label="To" value={state.receiver} />
            <Row label="Code" value={<Code>{state.code}</Code>} />
          </dl>
          <p style={{ margin: "20px 0 0" }}>
            Make sure the amount and names match the receipt you were shown. Names show a first name and
            the first letter of the last name.
          </p>
        </Panel>
      );
  }
}

function Panel({
  tone,
  title,
  children,
}: {
  tone: "green" | "clay" | "plain";
  title: string;
  children: React.ReactNode;
}) {
  const accent = { green: "#1F6B4A", clay: "#C0663C", plain: "#8C8177" }[tone];
  return (
    <section
      style={{
        borderRadius: 28,
        background: "#FFFFFF",
        border: "1.5px solid #EFE8DB",
        borderTop: `6px solid ${accent}`,
        padding: "28px 30px",
        fontSize: 17,
        lineHeight: 1.55,
        fontWeight: 600,
        color: "#4A4038",
      }}
    >
      <h2 style={{ margin: "0 0 12px", fontSize: 28, letterSpacing: "-0.03em", fontWeight: 900, color: "#2A211B" }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <>
      <dt style={{ color: "#8C8177", fontWeight: 700 }}>{label}</dt>
      <dd style={{ margin: 0, color: "#2A211B", fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{value}</dd>
    </>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ fontFamily: "'IBM Plex Mono', ui-monospace, monospace", wordBreak: "break-all" }}>
      {children}
    </span>
  );
}
