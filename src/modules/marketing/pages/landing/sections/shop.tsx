import { useRef, useState } from "react";
import { useScrollFrame } from "../use-scroll";
import { JoinSlot } from "../waitlist";

/** The way the customer wanders looking for network: a sine down the page, 0 to 1000. */
const PATH = Array.from({ length: 201 }, (_, n) => {
  const y = n * 5;
  return `${n ? "L" : "M"}${(50 + 50 * Math.sin((Math.PI * y) / 200)).toFixed(2)} ${y}`;
}).join(" ");

const STOPS: { side: "l" | "r"; top: string; b: string; say: string }[] = [
  { side: "l", top: "10%", b: "At the counter", say: "No network" },
  { side: "r", top: "30%", b: "By the door", say: "“I dey come.”" },
  { side: "l", top: "50%", b: "Outside", say: "One bar" },
  { side: "r", top: "70%", b: "Across the road", say: "Sending…" },
  { side: "l", top: "90%", b: "Under the mango tree", say: "Sent. At last." },
];
const REACHED = [0.04, 0.24, 0.44, 0.64, 0.84];
const BARS = [0, 0, 0, 1, 2, 4];

const SALES: [string, number, string][] = [
  ["Tunde Ade", 4500, "10:05am"],
  ["Halima Bello", 2000, "11:20am"],
  ["Chidi Nwosu", 7500, "1:25pm"],
  ["Ngozi Bala", 3000, "3:40pm"],
  ["Musa Idris", 6500, "5:30pm"],
];

function Naira({ n }: { n: string }) {
  return (
    <>
      <i style={{ fontStyle: "normal", marginRight: "0.06em" }}>₦</i>
      {n}
    </>
  );
}

/**
 * The walk every shopkeeper has watched. The customer cannot pay from the
 * counter, so they go looking for network, and you scroll as far as they walk.
 * The page is dark where there is no network and light where there is. Then
 * the till, where a sale counts up as it rises past the line, and counts back
 * down if you scroll back.
 */
export default function Shop() {
  const walk = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLHeadingElement>(null);
  const day = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({ tot: 0, off: true, stop: 0 });

  useScrollFrame(() => {
    const v = window.innerHeight;
    let tot = 0;
    if (day.current) {
      const line = v * 0.74;
      const span = v * 0.12;
      day.current.querySelectorAll<HTMLElement>("[data-sale]").forEach((el) => {
        const f = Math.max(0, Math.min(1, (line - el.getBoundingClientRect().top) / span));
        tot += Math.round((Number(el.dataset.sale) * f) / 100) * 100;
      });
    }
    // The customer's phone stays in the middle of the screen and the path goes by
    // under it. It swings with the path, because nobody walks straight looking for network.
    let far = 0;
    let off = true;
    const w = walk.current;
    const ph = w?.querySelector<HTMLElement>(".wk-ph");
    if (w && ph && back.current) {
      const b = w.getBoundingClientRect();
      const c = ph.getBoundingClientRect();
      far = Math.max(0, Math.min(1, (c.top + c.height / 2 - b.top) / b.height));
      const a = 5 * Math.PI * (far - 0.1);
      w.style.setProperty("--x", Math.cos(a).toFixed(3));
      w.style.setProperty("--f", far.toFixed(4));
      w.style.setProperty("--r", (Math.sin(a) * 9).toFixed(2) + "deg");
      w.style.setProperty("--b", (-9 * Math.abs(Math.sin(far * 46))).toFixed(1) + "px");
      off = !(far >= 0.44 && back.current.getBoundingClientRect().top > v * 0.72);
    }
    const stop = REACHED.filter((x) => far >= x).length;
    setState((s) => (s.tot === tot && s.off === off && s.stop === stop ? s : { tot, off, stop }));
  });

  return (
    <section className={"tb" + (state.off ? " off" : "")} id="business">
      {/* The answer waits until the walk is over. This only asks the question, and says who it is for. */}
      <div className="tb-head">
        <h2>
          Own a shop with
          <br />
          bad network?
        </h2>
        <p>This may be how your customers pay you now.</p>
      </div>
      <div className="wk" ref={walk}>
        <svg className="wk-path" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
          <path d={PATH} />
        </svg>
        <svg className="wk-path wk-done" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
          <path d={PATH} />
        </svg>
        {STOPS.map((s, i) => (
          <div
            key={s.b}
            className="wk-s"
            data-side={s.side}
            data-on={state.stop > i ? "1" : "0"}
            style={{ top: s.top }}
          >
            <b>{s.b}</b>
            <span>{s.say}</span>
          </div>
        ))}
        <div className="wk-ph" aria-hidden="true">
          <div>
            <svg className="wk-bars" data-n={String(BARS[state.stop])} viewBox="0 0 44 24">
              <rect x="0" y="15" width="8" height="9" rx="2.4" />
              <rect x="12" y="10" width="8" height="14" rx="2.4" />
              <rect x="24" y="5" width="8" height="19" rx="2.4" />
              <rect x="36" y="0" width="8" height="24" rx="2.4" />
            </svg>
            <img loading="lazy" src="/assets/start/phone-woven.webp" alt="" />
          </div>
        </div>
      </div>
      <p className="wk-end">
        Some customers find network.
        <br />
        Some just go home.
      </p>
      <h3 className="wk-back" ref={back}>
        With Trafast,
        <br />
        nobody leaves
        <br />
        the counter.
      </h3>
      <div className="tb-day" ref={day}>
        <div className="tb-sum">
          <small>Mama Nkechi’s shop today</small>
          <div className="tb-tot">
            <Naira n={state.tot.toLocaleString("en-US")} />
          </div>
          <div className="tb-net">
            <svg viewBox="0 0 22 18" fill="none" aria-hidden="true">
              <g fill="currentColor" opacity="0.35">
                <rect x="1" y="12" width="4" height="6" rx="1" />
                <rect x="6.5" y="8.5" width="4" height="9.5" rx="1" />
                <rect x="12" y="5" width="4" height="13" rx="1" />
                <rect x="17.5" y="1" width="4" height="17" rx="1" />
              </g>
              <path d="M2 2 20 17" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
            No network. Still selling.
          </div>
        </div>
        <div className="tb-list">
          {SALES.map(([who, amount, time]) => (
            <div key={who} className="tb-sale am" data-sale={amount}>
              <span>
                {who}
                <b>
                  <Naira n={amount.toLocaleString("en-US")} />
                </b>
              </span>
              <span>{time}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="tb-end">
        <p>
          No network all day.
          <br />
          She still made ₦23,500.
        </p>
        <JoinSlot slot="till" label="Get it for your shop" />
      </div>
    </section>
  );
}
