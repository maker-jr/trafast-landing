import { useRef, useState } from "react";
import { JoinSlot } from "../waitlist";
import { clamp01, useScrollFrame } from "../use-scroll";
import { NoSignal, Signal } from "./icons";

/**
 * The shop: one day of sales going past a running total. The network goes in
 * the afternoon, the page goes dark, the total keeps climbing. The sales that
 * would have been lost are the amber ones.
 */
type Row =
  | { name: string; amount: number; time: string; lost?: boolean }
  | { mark: string; time: string };

const DAY: Row[] = [
  { name: "Tunde Ade", amount: 4500, time: "10:05am" },
  { name: "Halima Bello", amount: 2000, time: "11:20am" },
  { name: "Chidi Nwosu", amount: 7500, time: "12:40pm" },
  { mark: "The network goes.", time: "1:10pm" },
  { name: "Ngozi Bala", amount: 3000, time: "1:25pm", lost: true },
  { name: "Musa Idris", amount: 6500, time: "1:50pm", lost: true },
  { name: "Amara Eze", amount: 4000, time: "2:15pm", lost: true },
  { name: "Ibrahim Yusuf", amount: 1500, time: "2:40pm", lost: true },
  { name: "Kemi Ojo", amount: 8500, time: "3:05pm", lost: true },
  { mark: "It’s back.", time: "3:20pm" },
  { name: "Zainab Musa", amount: 5000, time: "4:10pm" },
  { name: "Emeka Obi", amount: 3500, time: "5:30pm" },
];

const naira = (n: number) => n.toLocaleString("en-US");

export default function Shop() {
  const day = useRef<HTMLDivElement>(null);
  const [tot, setTot] = useState(0);
  const [off, setOff] = useState(false);

  // A sale counts up as it rises past the line, and back down if you scroll back.
  useScrollFrame(() => {
    const el = day.current;
    if (!el) return;
    const line = window.innerHeight * 0.74;
    const span = window.innerHeight * 0.12;
    let sum = 0;
    el.querySelectorAll<HTMLElement>("[data-sale]").forEach((s) => {
      const f = clamp01((line - s.getBoundingClientRect().top) / span);
      sum += Math.round((Number(s.dataset.sale) * f) / 100) * 100;
    });
    const m = el.querySelectorAll("[data-mark]");
    const y = (x: Element) => x.getBoundingClientRect().top + 40;
    setTot(sum);
    setOff(m.length > 1 && y(m[0]) < line - span && y(m[1]) > line - span);
  });

  return (
    <section className={off ? "tb off" : "tb"} id="business">
      <h2>
        Run a shop?
        <br />
        Never lose a sale.
      </h2>
      <div className="tb-day" ref={day}>
        <div className="tb-sum">
          <small>Mama Nkechi’s shop today</small>
          <div className="tb-tot">
            <i style={{ fontStyle: "normal", marginRight: "0.06em" }}>₦</i>
            {naira(tot)}
          </div>
          <div className="tb-net">
            {off ? (
              <>
                <NoSignal color="currentColor" faded={0.35} />
                No network, still selling
              </>
            ) : (
              <>
                <Signal />
                Network is fine
              </>
            )}
          </div>
        </div>
        <div className="tb-list">
          {DAY.map((r) =>
            "mark" in r ? (
              <div className="tb-mark" data-mark="1" key={r.time}>
                <small>{r.time}</small>
                {r.mark}
              </div>
            ) : (
              <div
                className={r.lost ? "tb-sale am" : "tb-sale"}
                data-sale={r.amount}
                key={r.time}
              >
                <span>
                  {r.name}
                  <b>
                    <i style={{ fontStyle: "normal", marginRight: "0.06em" }}>₦</i>
                    {naira(r.amount)}
                  </b>
                </span>
                <span>{r.time}</span>
              </div>
            )
          )}
        </div>
      </div>
      <div className="tb-end">
        <p>
          The network went
          <br />
          for two hours.
          <br />
          She still made ₦23,500.
        </p>
        <JoinSlot slot="till" label="Get it for your shop" />
      </div>
    </section>
  );
}
