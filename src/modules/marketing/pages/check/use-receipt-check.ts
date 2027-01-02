import { useCallback, useEffect, useRef, useState } from "react";
import { checkPayment, type CheckedPayment, type CheckOutcome } from "./receipt-check.api";

type Failure = Extract<CheckOutcome, { kind: "error" }>["reason"];

export type Check =
  | { at: "ask"; none: boolean; failed: Failure | null }
  | { at: "wait" }
  | {
      at: "out";
      payment: CheckedPayment;
      /** The last time we asked again, we got no answer. */
      lost: boolean;
    };

const ASKING: Check = { at: "ask", none: false, failed: null };

/** Long enough for the slip to go into the pocket before the answer comes out. */
const LEAST_WAIT_MS = 600;

/**
 * How long to leave a pending payment before asking again. Most settle in
 * seconds; the rest would use up the tries an address is allowed in an hour.
 */
const AGAIN_AFTER_S = [5, 5, 10, 15, 30, 60, 60, 60];
const AGAIN_AT_LAST_S = 120;

const againAfter = (times: number) =>
  (AGAIN_AFTER_S[times] ?? AGAIN_AT_LAST_S) * 1000;

/**
 * One check at a time. While the payment is pending it is asked about again,
 * less and less often, and not at all while nobody is looking at the page.
 */
export function useReceiptCheck() {
  const [check, setCheck] = useState<Check>(ASKING);
  const [code, setCode] = useState<string | null>(null);
  const running = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    running.current?.abort();
    running.current = null;
  }, []);

  const look = useCallback(
    async (next: string) => {
      stop();
      const mine = new AbortController();
      running.current = mine;
      setCode(next);
      setCheck({ at: "wait" });
      const [outcome] = await Promise.all([
        checkPayment(next, mine.signal),
        new Promise((done) => setTimeout(done, LEAST_WAIT_MS)),
      ]);
      if (mine.signal.aborted) return;
      if (outcome.kind === "error") {
        setCheck({ at: "ask", none: false, failed: outcome.reason });
      } else if (outcome.kind === "unknown") {
        setCheck({ at: "ask", none: true, failed: null });
      } else {
        setCheck({ at: "out", payment: outcome, lost: false });
      }
    },
    [stop]
  );

  const clear = useCallback(() => {
    stop();
    setCode(null);
    setCheck(ASKING);
  }, [stop]);

  /** Back to asking as it is, when the reference is being typed again. */
  const forget = useCallback(() => {
    setCheck((was) => (was.at === "ask" && (was.none || was.failed) ? ASKING : was));
  }, []);

  useEffect(() => stop, [stop]);

  const pending = check.at === "out" && check.payment.kind === "pending";

  useEffect(() => {
    if (!pending || !code) return;
    const asking = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let times = 0;
    let busy = false;
    let dueAt = 0;

    const wait = () => {
      const ms = againAfter(times);
      dueAt = Date.now() + ms;
      if (document.visibilityState !== "hidden") timer = setTimeout(again, ms);
    };
    const again = async () => {
      clearTimeout(timer);
      if (busy) return;
      busy = true;
      times += 1;
      const outcome = await checkPayment(code, asking.signal);
      busy = false;
      if (asking.signal.aborted) return;
      if (outcome.kind === "unknown") {
        setCheck({ at: "ask", none: true, failed: null });
        return;
      }
      // What we were last told still stands when nobody answers.
      setCheck((was) =>
        was.at !== "out"
          ? was
          : outcome.kind === "error"
            ? { ...was, lost: true }
            : { at: "out", payment: outcome, lost: false }
      );
      wait();
    };
    const onLook = () => {
      clearTimeout(timer);
      if (document.visibilityState === "hidden" || busy) return;
      timer = setTimeout(again, Math.max(0, dueAt - Date.now()));
    };

    wait();
    document.addEventListener("visibilitychange", onLook);
    return () => {
      asking.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onLook);
    };
  }, [pending, code]);

  return { check, code, look, clear, forget };
}
