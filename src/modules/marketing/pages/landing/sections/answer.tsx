import type { CSSProperties } from "react";
import { JoinSlot } from "../waitlist";
import { clamp01, useRunProgress, useSlim } from "../use-scroll";
import { ArrowUp, NoSignal, Tick } from "./icons";
import { Say } from "./lines";

/**
 * The answer, in the same room with the same people and the same money.
 * Scrolling down carries the note up, so the visitor's own thumb makes the
 * payment. It is over in a breath, and ends on both phones holding it.
 */
export default function Answer() {
  const [run, q] = useRunProgress();
  const slim = useSlim();
  const qs = (a: number, b: number) => clamp01((q - a) / (b - a));

  const sent = q >= 0.44;
  const landed = q >= 0.54;
  const both = q >= 0.7;
  const up = 22 * qs(0.1, 0.42);
  const you = q >= 0.03 ? [{ k: "a", t: "Oya, take am." }] : [];
  const her = landed ? [{ k: "a", t: "E don enter!" }] : [];
  const sq = both && slim ? 0.74 : 1;
  const gap = both ? (slim ? 14.2 : 19.4) : 0;

  const pin = {
    "--out": `calc(${both ? 37.4 : 18} * var(--e))`,
    "--sq": String(sq),
  } as CSSProperties;

  const noteLabel = landed
    ? "Sent"
    : sent
      ? "On its way"
      : q >= 0.36
        ? "Release to pay"
        : "Swipe up to pay";

  return (
    <section className="ta" id="how-it-works">
      <h2>
        Same counter.
        <br />
        Still no network.
      </h2>
      <div className="ta-run" ref={run}>
        <div className="ta-pin" style={pin}>
          <Say who="You" lines={you} className="tm-say tm-you ta-l" />
          <Say who="Mama Nkechi" lines={her} className="tm-say tm-her ta-r" />

          {/* Mama Nkechi's phone, which slides in once the money has landed */}
          <div
            className="ta-ph"
            aria-hidden="true"
            style={{
              opacity: both ? 1 : 0,
              transform: `translateX(${both ? gap : 60}em) scale(${sq})`,
            }}
          >
            <div className="ta-sc" style={{ background: "#F5B32C" }}>
              <div className="ta-off">
                <NoSignal />
                No network
              </div>
              <div className="ta-by">You got paid by</div>
              <div className="ta-nm">Tunde Ade</div>
              <div className="ta-note" style={{ transform: "translateY(-25.6em)" }}>
                <span>
                  <span className="ta-lb">Received</span>
                  <span className="ta-am">
                    <span style={{ marginRight: "0.06em" }}>₦</span>4,500
                  </span>
                </span>
                <span className="ta-kn">
                  <Tick />
                </span>
              </div>
            </div>
          </div>

          {/* Your phone */}
          <div
            className="ta-ph"
            role="img"
            aria-label="Your phone, with no network. The note goes up, and 4,500 naira is sent to Mama Nkechi."
            style={{ transform: `translateX(${-gap}em) scale(${sq})` }}
          >
            <div className="ta-sc">
              <div
                className="ta-pool"
                style={{
                  height: landed ? "100%" : sent ? "37em" : `${13.4 + up}em`,
                  borderRadius: sent ? "0" : "4em 4em 0 0",
                  transition: sent
                    ? "height 0.6s cubic-bezier(0.4,0,0.2,1), border-radius 0.3s ease"
                    : "none",
                }}
              />
              <div className="ta-off">
                <NoSignal />
                No network
              </div>
              <div className="ta-by" style={{ color: landed ? "#2A211B" : "#6E6459" }}>
                {landed ? "You paid" : "You’re paying"}
              </div>
              <div className="ta-nm">Mama Nkechi</div>
              <div
                className="ta-note"
                style={{
                  transform: landed
                    ? "translateY(-25.6em)"
                    : sent
                      ? "translateY(-23.6em) scale(0.74)"
                      : `translateY(${-up}em)`,
                  transition: sent
                    ? "transform 0.65s cubic-bezier(0.3,1.25,0.5,1)"
                    : "transform 0.12s linear",
                }}
              >
                <span>
                  <span className="ta-lb">{noteLabel}</span>
                  <span className="ta-am">
                    <span style={{ marginRight: "0.06em" }}>₦</span>4,500
                  </span>
                </span>
                <span className="ta-kn">
                  {!sent && <ArrowUp />}
                  {sent && !landed && <i />}
                  {landed && <Tick />}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="ta-end">
        <p>
          No network.
          <br />
          No waiting.
          <br />
          No story.
        </p>
        <JoinSlot slot="counter" label="Get early access" />
      </div>
    </section>
  );
}
