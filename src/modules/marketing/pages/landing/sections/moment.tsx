import type { CSSProperties } from "react";
import { clamp01, useNudge, useRunProgress } from "../use-scroll";
import { Say, latest } from "./lines";

const ART = "/assets/start/";

/** People arrive while you wait: where they stand, their cloth, when they come, their sway. */
const QUEUE: [number, string, number, number][] = [
  [1, "scales", 0.17, 0.2],
  [-1, "cap", 0.24, 1.3],
  [2, "indigo", 0.31, 2.2],
  [-2, "batik", 0.38, 0.9],
];

/**
 * The problem, in the hero's own world: your phone below, Mama Nkechi's above,
 * and one coin that leaves and never lands. It turns in the air like the loader
 * everybody knows, the minutes count up either side of it, and the queue behind
 * you grows. Then it fails, the colour goes, the debit slip comes out of your
 * phone all the same, and the coin is with neither of you. The way out is the
 * coin itself: it turns over, and the other side is Trafast. Scroll drives it.
 */
export default function Moment() {
  const [run, p] = useRunProgress();
  const nudge = useNudge(run, p < 0.86);
  const seg = (a: number, b: number) => clamp01((p - a) / (b - a));

  const failed = p >= 0.52;
  const debited = p >= 0.6;
  const secs = Math.round(4 + 176 * seg(0, 0.5));
  const you = latest(p, [
    [0.085, "I dey send am."],
    [0.33, "Kai! Which kind network be dis?"],
    [0.63, "E don debit me o!"],
  ]);
  const her = latest(p, [
    [0.17, "People dey wait."],
    [0.71, "Money never enter."],
  ]);
  const grow = seg(0.875, 0.945);
  const ended = p >= 0.925;

  const clockStyle = { opacity: !failed && p > 0.05 ? 1 : 0, color: secs >= 120 ? "#F09A72" : "#FBF8F2" };
  const lineO = failed ? 0 : 1;

  return (
    <section className="tm" id="moment">
      <h2>
        You know
        <br />
        this moment.
      </h2>
      <div className="tm-run" ref={run}>
        <div
          className="tm-pin"
          data-fail={failed && p < 0.83 ? "1" : "0"}
          style={
            {
              "--c": String(Math.round((1 - Math.pow(1 - seg(0.015, 0.1), 3)) * 1000) / 1000),
              // It spins slower and slower, as they do.
              "--sp": (0.9 + 1.1 * seg(0.1, 0.5)).toFixed(1) + "s",
            } as CSSProperties
          }
        >
          <div className="tm-top" aria-hidden="true">
            <img loading="lazy" src={`${ART}row-batik-down.webp`} alt="" />
          </div>
          {QUEUE.map(([i, cloth, at, sway]) => (
            <div
              key={i}
              className="tm-q"
              data-line="1"
              aria-hidden="true"
              data-in={p >= at ? "1" : "0"}
              data-talk={i === 1 && nudge.talk ? "1" : "0"}
              style={{ "--i": String(i), "--w": sway + "s", "--up": nudge.up + "px" } as CSSProperties}
            >
              <img loading="lazy" src={`${ART}row-${cloth}-up.webp`} alt="" />
              {i === 1 && (
                <div className="tm-talk">
                  <p>
                    <span>{failed ? "Keep scrolling." : "Abeg,"}</span>{" "}
                    <span>{failed ? "E go better." : "keep scrolling."}</span>
                  </p>
                  <i>
                    <b />
                  </i>
                </div>
              )}
            </div>
          ))}
          <div className="tm-q" data-in="1" aria-hidden="true">
            <img loading="lazy" src={`${ART}row-woven-up.webp`} alt="" />
          </div>
          <div className="tm-t" data-m="1" aria-hidden="true" style={clockStyle}>
            {Math.floor(secs / 60)}
          </div>
          <div className="tm-t" data-s="1" aria-hidden="true" style={clockStyle}>
            {String(secs % 60).padStart(2, "0")}
          </div>
          <div className="tm-in" style={{ opacity: p >= 0.05 ? 1 : 0 }}>
            <span>
              <div className="tm-to">₦4,500 to Mama Nkechi</div>
              <div className="tm-st" style={{ color: failed ? "#F09A72" : "#CFC4B6" }}>
                {failed ? "Transaction failed" : "Processing…"}
              </div>
            </span>
          </div>
          <Say who="You" lines={you} className="tm-say tm-you" />
          <Say who="Mama Nkechi" lines={her} className="tm-say tm-her" />
          <div className="tm-gap" style={{ overflow: p >= 0.82 ? "visible" : "hidden" }}>
            <span className="tm-will" aria-hidden="true" style={{ opacity: lineO }} />
            <span className="tm-was" aria-hidden="true" style={{ opacity: lineO }} />
            <div className="tm-slip" data-in={debited && p < 0.82 ? "1" : "0"}>
              <b>Debit alert</b>
              <strong>−₦4,500</strong>
              <i>Your bank, just now</i>
            </div>
            {/* Then it lies dead. Then it turns over. */}
            <span
              className="tm-coin"
              aria-hidden="true"
              data-go={!failed ? "1" : "0"}
              data-dead={failed && p < 0.82 ? "1" : "0"}
              data-end={p >= 0.915 ? "1" : "0"}
              data-n={String(Math.round(18 * seg(0.82, 0.88)))}
            />
          </div>
          <div
            className="tm-flood"
            style={{ transform: `scale(${Math.round(grow * grow * 1300) / 100})` }}
          />
          <div
            className="tm-end"
            style={{ opacity: ended ? 1 : 0, transform: ended ? "none" : "translateY(24px)" }}
          >
            <span>
              That’s why
              <br /> we built Trafast.
              <small>
                <span>So you can pay someone near you,</span>{" "}
                <span>even where there’s no network.</span>
              </small>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
