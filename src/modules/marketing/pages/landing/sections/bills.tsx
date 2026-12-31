import { useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { useScrollFrame } from "../use-scroll";

const ART = "/assets/start/";
const ROUTE = "M0 60 C0 -250 10 -420 230 -432";

/** The paper plane's way up to the slip, drawn as it goes. */
function Fly({ n }: { n: number }) {
  return (
    <div className="tw-fly" aria-hidden="true">
      <svg viewBox="-20 -460 300 460" preserveAspectRatio="none">
        <mask id={`twm${n}`} maskUnits="userSpaceOnUse" x="-20" y="-460" width="300" height="460">
          <path className="tw-m" pathLength={1} d={ROUTE} />
        </mask>
        <path className="tw-d" mask={`url(#twm${n})`} d={ROUTE} />
      </svg>
      <span className="tw-plane" />
    </div>
  );
}

function Column({
  n,
  cloth,
  title,
  big,
  note,
  children,
}: {
  n: number;
  cloth: string;
  title: string;
  big: ReactNode;
  note: string;
  children?: ReactNode;
}) {
  return (
    <div className="tw-c" style={{ "--n": n, "--cloth": `url('${ART}plane-${cloth}.webp')` } as CSSProperties}>
      {children}
      <div className="tw-sky">
        <div className="tw-slip">
          <h3>{title}</h3>
          <b data-t={n}>{big}</b>
          <p>{note}</p>
        </div>
        <Fly n={n} />
      </div>
      <img loading="lazy" src={`${ART}row-${cloth}-up.webp`} alt="" />
    </div>
  );
}

/**
 * A breather after the long scroll stories: no taps, nothing hidden. These need
 * network, so nothing here is a coin. A paper plane goes out, folded from the
 * phone's own cloth, and what you paid for comes back. The first thing it buys
 * is light, so the page, dark since the shop, lights up. It plays once, when
 * the phones are properly on the screen.
 */
export default function Bills() {
  const row = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);
  useScrollFrame(() => {
    if (lit || !row.current) return;
    const b = row.current.getBoundingClientRect();
    if (b.top < window.innerHeight * 0.42 || b.bottom < window.innerHeight * 1.05) setLit(true);
  });

  return (
    <section className="tw" id="bills" data-on={lit ? "1" : "0"}>
      <h2>
        It pays the
        <br />
        bills too.
      </h2>
      <p className="tw-sub">Light, airtime, TV or any bank account. For these ones, you need network.</p>
      <div className="tw-row" ref={row}>
        <Column
          n={0}
          cloth="scales"
          title="Light"
          big={
            <>
              <span>4821</span> <span>0937</span> <span>5512</span> <span>6640</span> <span>1298</span>
            </>
          }
          note="Your token, straight to your phone."
        >
          <div className="tw-up">
            <small>The whole street</small>
            <b>Up NEPA!</b>
          </div>
        </Column>
        <Column
          n={1}
          cloth="batik"
          title="Airtime, data"
          big={
            <>
              ₦1,000
              <br />
              for Mum
            </>
          }
          note="Pick her from your contacts."
        />
        <div className="tw-lip" aria-hidden="true" />
        <Column
          n={2}
          cloth="indigo"
          title="TV"
          big={
            <>
              DStv ends
              <br />
              in 2 days
            </>
          }
          note="We remind you before the match."
        />
        <Column
          n={3}
          cloth="cap"
          title="Any bank"
          big={
            <>
              Halima Bello,
              <br />
              GTBank
            </>
          }
          note="You see the name before you send."
        />
      </div>
    </section>
  );
}
