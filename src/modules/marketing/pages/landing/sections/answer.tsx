import { useRef, useState } from "react";
import type { CSSProperties } from "react";
import { clamp01, stillPlease, useNudge, useRunProgress, useScrollFrame } from "../use-scroll";
import { JoinSlot } from "../waitlist";
import { Say } from "./lines";
import type { Line } from "./lines";

const ART = "/assets/start/";

/** You swipe, you let go, it lands. Then three more people pay, one after the other. */
const GO: [number, number][] = [
  [0.25, 0.38],
  [0.58, 0.66],
  [0.73, 0.81],
  [0.88, 0.95],
];
/** The queue from the last scene: their cloth and their sway. */
const LINE: [string, string][] = [
  ["woven", "0s"],
  ["scales", "0.2s"],
  ["cap", "1.6s"],
  ["indigo", "0.9s"],
];
const AMOUNTS = ["4,500", "1,800", "3,200", "2,500"];

/**
 * One coin comes down the three lines, a hop each, and wherever it lands it
 * leaves a full stop. It stays as the last one. Once only.
 */
function putStops(p: HTMLElement) {
  const b = p.querySelector<HTMLElement>("b");
  if (stillPlease() || !b?.animate || !b.parentElement) return;
  const dots = [...p.querySelectorAll<HTMLElement>("i")];
  const at = b.getBoundingClientRect();
  const last = b.parentElement.getBoundingClientRect();
  const em = parseFloat(getComputedStyle(p).fontSize);
  type Pt = { x: number; y: number };
  // How far each full stop is from where the coin will end up.
  const to: Pt[] = [
    ...dots.map((d) => {
      const c = d.getBoundingClientRect();
      const l = (d.parentElement ?? d).getBoundingClientRect();
      return { x: c.left + c.width / 2 - at.left - at.width / 2 + em * 0.05, y: l.top - last.top };
    }),
    { x: 0, y: 0 },
  ];
  const legs: [Pt, Pt, number, number][] = [
    [{ x: to[0].x + em * 0.5, y: to[0].y - em * 1.5 }, to[0], 0, 420],
    [to[0], to[1], 0.42, 520],
    [to[1], to[2], 0.42, 520],
    [to[2], to[2], 0.16, 300],
  ];
  const all = legs.reduce((s, l) => s + l[3], 0);
  const K: Keyframe[] = [];
  const hit: number[] = [];
  let t = 0;
  legs.forEach(([a, z, up, ms], n) => {
    for (let i = 0; i <= 12; i++) {
      const f = i / 12;
      const drop = z.y - a.y;
      const h = up * em;
      // Straight down for the first, then a throw: up a little and over the edge of the line.
      const y = n === 0 ? a.y + drop * f * f : a.y + drop * f * f - 4 * h * f * (1 - f);
      K.push({
        offset: Math.min(1, (t + ms * f) / all),
        transform: `translate(${(a.x + (z.x - a.x) * f).toFixed(1)}px,${y.toFixed(1)}px)`,
        opacity: n === 0 && i === 0 ? 0 : 1,
      });
    }
    t += ms;
    hit.push(t);
  });
  b.animate(K, { duration: all, fill: "backwards" });
  // It turns as it falls, and the last thing it shows is the T.
  const F: Keyframe[] = [];
  for (let i = 0; i <= 36; i++) {
    const f = (18 + i * 2) % 36;
    F.push({
      offset: i / 36,
      backgroundPosition: `${((f % 8) / 7) * 100}% ${Math.floor(f / 8) * 25}%`,
      easing: "step-end",
    });
  }
  b.animate(F, { duration: hit[2], fill: "backwards" });
  dots.forEach((d, i) =>
    d.animate([{ opacity: 0 }, { opacity: 0, offset: 0.99 }, { opacity: 1 }], {
      duration: hit[i],
      fill: "backwards",
    }),
  );
  [...p.children].forEach((l, i) =>
    l.animate(
      [{ transform: "none" }, { transform: "translateY(0.035em)" }, { transform: "none" }],
      { duration: 260, delay: hit[i], easing: "ease-out" },
    ),
  );
}

/**
 * The answer, in the same room with the same people and the same money. The
 * scroll is the swipe: it pulls the note up out of your phone, you let go, and
 * it is a coin. It goes straight across and into hers, with the network off the
 * whole time. Then the queue that grew in the last part clears, one coin each.
 */
export default function Answer() {
  const [run, q] = useRunProgress();
  const nudge = useNudge(run, q < 0.83);
  const qs = (a: number, b: number) => clamp01((q - a) / (b - a));

  const stops = useRef<HTMLParagraphElement>(null);
  const [put, setPut] = useState(false);
  useScrollFrame(() => {
    const say = stops.current;
    if (!say || put) return;
    const b = say.getBoundingClientRect();
    if (b.top + b.height * 0.5 < window.innerHeight * 0.72) {
      setPut(true);
      putStops(say);
    }
  });

  const turn = q >= 0.83 ? 3 : q >= 0.68 ? 2 : q >= 0.53 ? 1 : 0;
  const fly = qs(GO[turn][0], GO[turn][1]);
  const here = fly >= 1;
  const landed = q >= GO[0][1];
  const you: Line[] = q >= 0.03 && turn === 0 ? [{ k: "a", t: "Oya, take am." }] : [];
  const her: Line[] =
    turn === 3 && here
      ? [{ k: "c", t: "Queue don clear!" }]
      : turn > 0
        ? [{ k: "b", t: "Next person!" }]
        : landed
          ? [{ k: "a", t: "E don enter!" }]
          : [];
  const face = Math.round(36 * fly);
  const low = landed ? "1" : "0";

  return (
    <section className="tm ta" id="how-it-works">
      <h2>
        Same counter.
        <br />
        Still no network.
      </h2>
      <div className="ta-run tm-run" ref={run}>
        <div
          className="tm-pin"
          style={
            {
              "--c": String(Math.round(fly * 1000) / 1000),
              "--u": String(Math.round(qs(0.05, 0.22) * 1000) / 1000),
              "--from": turn === 0 ? "calc(-72px * var(--k))" : "calc(var(--z) * 0.55)",
            } as CSSProperties
          }
        >
          <div className="tm-top" aria-hidden="true">
            <img loading="lazy" src={`${ART}row-batik-down.webp`} alt="" />
          </div>
          {/* Whoever is at 0 is paying. Those behind wait their turn, those who have paid go home. */}
          {LINE.map(([cloth, sway], i) => (
            <div
              key={cloth}
              className="tm-q"
              aria-hidden="true"
              data-wait={i < turn ? "2" : i > turn ? "1" : "0"}
              data-talk={i === turn + 1 && nudge.talk ? "1" : "0"}
              style={
                {
                  "--at": String(Math.max(-1, i - turn)),
                  "--w": sway,
                  "--up": nudge.up + "px",
                } as CSSProperties
              }
            >
              <img loading="lazy" src={`${ART}row-${cloth}-up.webp`} alt="" />
              {i === turn + 1 && (
                <div className="tm-talk">
                  <p>
                    <span>{landed ? "My turn." : "Abeg,"}</span>{" "}
                    <span>{landed ? "Keep scrolling." : "keep scrolling."}</span>
                  </p>
                  <i>
                    <b />
                  </i>
                </div>
              )}
            </div>
          ))}
          <div className="tm-gap">
            <span className="tm-will" aria-hidden="true" />
            <div className="ta-n ta-up" data-gone={q >= 0.245 ? "1" : "0"}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 20V4" />
                <path d="m5 11 7-7 7 7" />
              </svg>
              <strong>₦4,500</strong>
              <span>{q >= 0.2 ? "Release to pay" : "Swipe up to pay"}</span>
            </div>
            <span
              className="tm-coin"
              aria-hidden="true"
              data-on={q >= 0.245 ? "1" : "0"}
              style={{ backgroundPosition: `${((face % 8) / 7) * 100}% ${Math.floor(face / 8) * 25}%` }}
            />
            <div className="ta-n ta-dn" data-in={here ? "1" : "0"}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
              <strong>₦{AMOUNTS[here ? turn : Math.max(0, turn - 1)]}</strong>
              <span>Received</span>
            </div>
          </div>
          <div className="ta-paid">
            {landed && <span key={String(here ? turn : turn - 1)}>Paid.</span>}
          </div>
          <div className="ta-off" data-low={low} style={{ opacity: q >= 0.015 ? 1 : 0 }}>
            <span>
              <svg viewBox="0 0 22 18" fill="none" aria-hidden="true">
                <g fill="#2A211B" opacity="0.34">
                  <rect x="1" y="12" width="4" height="6" rx="1" />
                  <rect x="6.5" y="8.5" width="4" height="9.5" rx="1" />
                  <rect x="12" y="5" width="4" height="13" rx="1" />
                  <rect x="17.5" y="1" width="4" height="17" rx="1" />
                </g>
                <path d="M2 2 20 17" stroke="#2A211B" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              No network
            </span>
          </div>
          <div className="tm-say tm-you" data-off={low}>
            {you.length > 0 && <small>You</small>}
            {you.map((y) => (
              <span key={y.k}>{y.t}</span>
            ))}
          </div>
          <Say who="Mama Nkechi" lines={her} className="tm-say tm-her" />
        </div>
      </div>
      <div className="ta-end">
        <p ref={stops} data-put={put ? "1" : "0"} aria-label="No network. No waiting. No story.">
          <span aria-hidden="true">
            No network<i>.</i>
          </span>
          <span aria-hidden="true">
            No waiting<i>.</i>
          </span>
          <span aria-hidden="true">
            No story<b />
          </span>
        </p>
        <JoinSlot slot="counter" label="Get early access" />
      </div>
    </section>
  );
}
