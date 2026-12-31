import { useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, RefObject } from "react";
import { Joined, PhoneForm, useWaitlist } from "../waitlist";
import { stillPlease } from "../use-scroll";

const ART = "/assets/start/";

/** The row of people: each column is two phones facing each other, a coin crossing between them. */
const COLUMNS = [
  { i: -2, d: "5.50s", to: "up", far: true, down: "woven", up: "cap" },
  { i: -1, d: "3.30s", to: "down", down: "batik", up: "indigo" },
  { i: 0, d: "1.10s", to: "up", mid: true, down: "indigo", up: "woven" },
  { i: 1, d: "4.40s", to: "down", down: "cap", up: "scales" },
  { i: 2, d: "2.20s", to: "up", far: true, down: "scales", up: "batik" },
];
const PLANES = ["indigo", "woven", "scales", "cap", "batik"];

/** The coins' own timetable, and where the two slots are. */
const SKY = { round: 5500, from: 0.03, to: 0.37, up: 124.6, down: -125 };

type Side = "up" | "down";
type Way = { P: [number, number][]; L: number[]; len: number };
type Flight = Way & {
  pic: HTMLImageElement;
  dur: number;
  s: number;
  cy: number;
  W: number;
  H: number;
  from: HTMLElement | null;
  to: HTMLElement | null;
  sa: Side;
  sb: Side;
};

/** Is a coin in this column's slots at that moment (seconds from now)? */
function taken(col: HTMLElement, a: number, b: number) {
  const c = col.querySelector<HTMLElement>(".hc-coin");
  const an = c?.getAnimations?.()[0];
  if (!an) return false;
  const d = parseFloat(getComputedStyle(col).getPropertyValue("--d")) * 1000 || 0;
  for (let t = a; t <= b; t += 0.1) {
    const x = Number(an.currentTime) + t * 1000 - d;
    if (x > 0) {
      const f = (x % SKY.round) / SKY.round;
      if (f > SKY.from && f < SKY.to) return true;
    }
  }
  return false;
}

/**
 * The way there, as points a unit or so apart. It leaves and arrives straight,
 * along the phone. A long trip gets one loop on the way.
 */
function route(xa: number, sa: Side, xb: number, sb: Side, s: number, loop: boolean): Way {
  const P: [number, number][] = [];
  const side = (v: Side) => (v === "up" ? 1 : -1);
  const slot = (v: Side) => (v === "up" ? SKY.up : SKY.down);
  type Pt = [number, number];
  const bez = (a: Pt, b: Pt, c: Pt, d: Pt) => {
    for (let i = 1; i <= 60; i++) {
      const t = i / 60;
      const u = 1 - t;
      const at = (n: 0 | 1) =>
        u * u * u * a[n] + 3 * u * u * t * b[n] + 3 * u * t * t * c[n] + t * t * t * d[n];
      P.push([at(0), at(1)]);
    }
  };
  const line = (a: Pt, b: Pt) => {
    for (let i = 0; i <= 24; i++)
      P.push([a[0] + ((b[0] - a[0]) * i) / 24, a[1] + ((b[1] - a[1]) * i) / 24]);
  };
  const ua = xa / s;
  const ub = xb / s;
  const A: Pt = [ua, 62 * side(sa)];
  const B: Pt = [ub, 62 * side(sb)];
  const dir = Math.sign(ub - ua);
  line([ua, slot(sa) + 78 * side(sa)], A);
  if (loop) {
    // Flying level, low, then once round over the top.
    const R = 45;
    const m: Pt = [(ua + ub) / 2, 40];
    bez(A, [ua, A[1] - 100 * side(sa)], [m[0] - dir * 130, m[1]], m);
    for (let i = 1; i <= 60; i++) {
      const t = (i / 60) * Math.PI * 2;
      P.push([m[0] + dir * R * Math.sin(t), m[1] - R + R * Math.cos(t)]);
    }
    bez(m, [m[0] + dir * 130, m[1]], [ub, B[1] - 100 * side(sb)], B);
  } else bez(A, [ua, A[1] - 150 * side(sa)], [ub, B[1] - 150 * side(sb)], B);
  line(B, [ub, slot(sb) + 78 * side(sb)]);
  const L = [0];
  for (let i = 1; i < P.length; i++)
    L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, L, len: L[L.length - 1] };
}

function spot(w: Way, at: number): [number, number] {
  const L = w.L;
  const d = Math.max(0, Math.min(w.len, at));
  let a = 0;
  let b = L.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (L[m] <= d) a = m;
    else b = m;
  }
  const k = L[b] > L[a] ? (d - L[a]) / (L[b] - L[a]) : 0;
  return [w.P[a][0] + (w.P[b][0] - w.P[a][0]) * k, w.P[a][1] + (w.P[b][1] - w.P[a][1]) * k];
}

function nudge(el: HTMLElement | null, y: number, back: number) {
  el?.animate?.(
    [
      { transform: "none" },
      { transform: `translateY(${y}px)`, offset: 0.3 },
      { transform: `translateY(${back}px)`, offset: 0.65 },
      { transform: "none" },
    ],
    { duration: 460, easing: "ease-out" },
  );
}

/**
 * Paper planes, folded from the phones' own cloth, fly between people further
 * apart than the coins go. Everything is measured from the row as it is drawn
 * now, so it works at any width. Returns whether the plane pictures are wanted.
 */
function usePlanes(
  rowRef: RefObject<HTMLDivElement | null>,
  skyRef: RefObject<HTMLCanvasElement | null>,
  bankRef: RefObject<HTMLSpanElement | null>,
) {
  const [planes, setPlanes] = useState(false);

  useEffect(() => {
    if (stillPlease()) return;
    let timer = 0;
    let frame = 0;
    let lastCloth = "";

    const again = (ms: number) => {
      clearTimeout(timer);
      timer = window.setTimeout(launch, ms);
    };

    const flight = (w: Flight) => {
      const cv = skyRef.current;
      const x = cv?.getContext("2d");
      if (!cv || !x) return again(1500);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const TAIL = 340;
      cv.width = Math.round(w.W * dpr);
      cv.height = Math.round(w.H * dpr);
      const t0 = performance.now();
      let landed = false;
      let left = false;
      bankRef.current?.classList.add("on");
      const step = (now: number) => {
        const t = (now - t0) / w.dur;
        const e = Math.min(1, t) - (Math.sin(Math.min(1, t) * Math.PI * 2) / (Math.PI * 2)) * 0.5;
        const d = e * w.len;
        const tail = t < 1 ? d - TAIL : w.len - TAIL * Math.max(0, 1 - (now - t0 - w.dur) / 420);
        if (!left && d > 70) {
          left = true;
          nudge(w.from, w.sa === "up" ? 8 : -8, w.sa === "up" ? -2 : 2);
        }
        if (!landed && t >= 0.97) {
          landed = true;
          nudge(w.to, w.sb === "up" ? 8 : -8, w.sb === "up" ? -2 : 2);
          bankRef.current?.classList.remove("on");
        }
        x.setTransform(dpr, 0, 0, dpr, 0, 0);
        x.clearRect(0, 0, w.W, w.H);
        if (t > 1 && now - t0 - w.dur > 420) return again(3200 + Math.random() * 2200);
        x.save();
        x.beginPath();
        x.rect(0, w.cy + SKY.down * w.s, w.W, (SKY.up - SKY.down) * w.s);
        x.clip();
        x.translate(0, w.cy);
        x.scale(w.s, w.s);
        // Where it has been: the row's own dashes, fading at the far end.
        x.lineWidth = 3;
        x.lineCap = "butt";
        for (let q = Math.ceil(Math.max(0, tail) / 19) * 19; q < d - 58; q += 19) {
          const a = spot(w, q);
          const b = spot(w, q + 10);
          x.strokeStyle = `rgba(42,33,27,${(0.42 * Math.min(1, (q - tail) / 120)).toFixed(3)})`;
          x.beginPath();
          x.moveTo(a[0], a[1]);
          x.lineTo(b[0], b[1]);
          x.stroke();
        }
        if (t < 1) {
          const p = spot(w, d);
          const dir = (at: number) => {
            const a = spot(w, at - 7);
            const b = spot(w, at + 7);
            return Math.atan2(b[1] - a[1], b[0] - a[0]);
          };
          const h = dir(Math.max(8, Math.min(w.len - 8, d)));
          let turn = dir(Math.min(w.len - 8, d + 34)) - dir(Math.max(8, d - 34));
          while (turn > Math.PI) turn -= 2 * Math.PI;
          while (turn < -Math.PI) turn += 2 * Math.PI;
          // It leans into a turn: nine pictures from one side to the other.
          const n = Math.max(0, Math.min(8, Math.round(4 + (turn / 1.5) * 4)));
          // Its shadow is the small second row of the same picture, and always falls straight down.
          for (const under of [1, 0]) {
            x.save();
            x.translate(p[0], p[1] + 15 * under);
            x.rotate(h + Math.PI / 2);
            x.drawImage(
              w.pic,
              n * (under ? 48 : 256),
              under ? 256 : 0,
              under ? 48 : 256,
              under ? 48 : 256,
              -80,
              -80,
              160,
              160,
            );
            x.restore();
          }
        }
        x.restore();
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    function launch() {
      const row = rowRef.current;
      if (!row || !skyRef.current) return;
      const box = row.getBoundingClientRect();
      if (document.hidden || box.bottom < 80 || box.top > window.innerHeight) return again(1500);
      const cols = [...row.querySelectorAll<HTMLElement>(".hc")]
        .filter((c) => c.offsetParent !== null)
        .map((el) => ({
          el,
          i: parseFloat(el.style.getPropertyValue("--i")),
          x: el.getBoundingClientRect().left - box.left,
        }));
      const s = parseFloat(getComputedStyle(row).getPropertyValue("--s")) || 1;
      // On a wide screen it always goes at least two places away; on a phone the next one will do.
      const near = cols.length < 4 ? 1 : 2;
      const tries: { a: (typeof cols)[0]; b: (typeof cols)[0]; sa: Side; sb: Side; k: number }[] =
        [];
      for (const a of cols)
        for (const b of cols)
          if (Math.abs(a.i - b.i) >= near)
            for (const sa of ["up", "down"] as const)
              for (const sb of ["up", "down"] as const)
                tries.push({ a, b, sa, sb, k: Math.random() });
      tries.sort((p, q) => p.k - q.k);
      const img = (col: HTMLElement, side: Side) =>
        col.querySelector<HTMLImageElement>(side === "up" ? ".hc-up img" : ".hc-dn img");
      for (const t of tries) {
        const im = img(t.a.el, t.sa);
        const cloth = (im?.getAttribute("src") ?? "").match(/row-(\w+)-/)?.[1];
        if (!cloth || cloth === lastCloth) continue;
        const pic = row.querySelector<HTMLImageElement>(`[data-plane="${cloth}"]`);
        if (!pic || !pic.complete || !pic.naturalWidth) continue;
        const w = route(t.a.x, t.sa, t.b.x, t.sb, s, Math.abs(t.a.i - t.b.i) >= near + 1);
        const dur = 0.75 + w.len / 430;
        if (taken(t.a.el, 0, 0.9) || taken(t.b.el, dur - 0.9, dur + 0.2)) continue;
        lastCloth = cloth;
        return flight({
          ...w,
          pic,
          dur: dur * 1000,
          s,
          cy: box.height / 2,
          W: box.width,
          H: box.height,
          from: im,
          to: img(t.b.el, t.sb),
          sa: t.sa,
          sb: t.sb,
        });
      }
      again(250);
    }

    timer = window.setTimeout(() => {
      setPlanes(true);
      timer = window.setTimeout(launch, 1800);
    }, 2200);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [rowRef, skyRef, bankRef]);

  return planes;
}

/** Straight to the moment, without a jump for those who asked for less motion. */
function goDown(e: MouseEvent<HTMLAnchorElement>) {
  const el = document.getElementById("moment");
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ behavior: stillPlease() ? "auto" : "smooth" });
}

/** What it is, and the form, open from the start. */
export default function Hero() {
  const w = useWaitlist();
  const row = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLCanvasElement>(null);
  const bank = useRef<HTMLSpanElement>(null);
  const planes = usePlanes(row, sky, bank);

  return (
    <section className="th-hero">
      <nav className="th-nav" aria-label="Main">
        <span className="th-brand">Trafast</span>
        <a href="#business">Business</a>
        <a href="#how-it-works" data-wide="1">
          How it works
        </a>
        <a href="#security" data-wide="1">
          Security
        </a>
        <a href="#questions" data-wide="1">
          Questions
        </a>
      </nav>
      <div
        className="hr"
        ref={row}
        role="img"
        aria-label="People paying each other. Gold coins cross to the phone opposite, and paper planes fly to phones further off. Each phone is in a different Nigerian cloth."
      >
        {COLUMNS.map((c) => {
          const lazy = c.far ? ("lazy" as const) : undefined;
          return (
            <div
              key={c.i}
              className="hc"
              data-to={c.to}
              data-far={c.far ? "1" : undefined}
              data-mid={c.mid ? "1" : undefined}
              style={{ "--i": c.i, "--d": c.d } as CSSProperties}
            >
              <div className="hc-dn">
                <img loading={lazy} src={`${ART}row-${c.down}-down.webp`} alt="" width="192" height="210" />
              </div>
              <div className="hc-up">
                <img loading={lazy} src={`${ART}row-${c.up}-up.webp`} alt="" width="192" height="210" />
              </div>
              <div className="hc-gap">
                <span className="hc-line" />
                <span className="hc-coin" />
              </div>
            </div>
          );
        })}
        <canvas className="hp" ref={sky} aria-hidden="true" />
        {planes &&
          PLANES.map((p) => (
            <img
              key={p}
              className="hp-src"
              data-plane={p}
              src={`${ART}plane-${p}.webp`}
              alt=""
              aria-hidden="true"
            />
          ))}
      </div>
      <div className="th-copy">
        <h1>
          Paying should <br data-m="1" />
          just work.
        </h1>
        <p>
          <span className="th-bank" ref={bank}>
            Send to any bank.
          </span>{" "}
          Or pay someone near you on Trafast, even with no network.
        </p>
        <div className="th-act">
          {w.joined ? <Joined /> : <PhoneForm from="hero" placeholder="Your phone number" />}
        </div>
        <div className="th-say" role="status">
          {w.sayAt("hero")}
        </div>
        <a className="th-cue" href="#moment" onClick={goDown}>
          <span>See how it works</span>
          <i aria-hidden="true">
            <b />
          </i>
        </a>
      </div>
    </section>
  );
}
