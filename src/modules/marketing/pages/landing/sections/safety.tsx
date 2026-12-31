import { useRef } from "react";
import type { CSSProperties } from "react";
import { useScrollFrame } from "../use-scroll";

const ART = "/assets/start/";

function Tick() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

/**
 * Trust: by now they have seen all it does, so this is the question left, asked
 * out loud, then three answers, each played once with things they already know:
 * coins go into the bank and the balance shows; the alert is struck out and both
 * phones show the payment at the same time; the phone is snatched and the coin
 * does not move. The bank and the figure are named, because a name and a number
 * are believed where "bank-grade" is not. ₦2 million is NDIC's cover for each
 * microfinance bank depositor.
 */
export default function Safety() {
  const safe = useRef<HTMLElement>(null);
  useScrollFrame(() => {
    safe.current?.querySelectorAll(".ts-o:not([data-on])").forEach((o) => {
      const b = o.getBoundingClientRect();
      if (b.top + b.height * 0.6 < window.innerHeight) o.setAttribute("data-on", "1");
    });
  });

  return (
    <section className="ts" id="security" ref={safe}>
      <h2>
        But is my
        <br />
        money safe?
      </h2>
      <div className="ts-row">
        <div className="ts-w">
          <h3>Your money stays in a bank.</h3>
          <p>
            It sits with BuyPower Microfinance Bank, licensed by the CBN and insured by NDIC up to
            ₦2 million.
          </p>
        </div>
        <div className="ts-o" aria-hidden="true">
          <div className="ts-bank">
            <b>
              BuyPower
              <br />
              Microfinance Bank
            </b>
            <i>Insured by NDIC up to ₦2,000,000</i>
          </div>
          <div className="ts-into">
            {[0, 1, 2].map((n) => (
              <span key={n} className="ts-coin" style={{ "--n": n } as CSSProperties} />
            ))}
            <div className="ts-bal">
              <small>Your balance</small>
              <b>₦248,500</b>
            </div>
          </div>
        </div>
      </div>
      <div className="ts-row">
        <div className="ts-w">
          <h3>No alert, so no fake alert.</h3>
          <p>The payment shows on both phones at the same moment. Nobody has to trust a screenshot.</p>
        </div>
        <div className="ts-o" aria-hidden="true">
          <div className="ts-sms">
            <b>Credit alert</b>Amt: NGN4,500.00 CR
            <br />
            Desc: TRF FROM TUNDE ADE
            <em />
          </div>
          {(
            [
              ["118px", "Sent", "woven"],
              ["382px", "Received", "batik"],
            ] as const
          ).map(([x, word, cloth]) => (
            <div key={word} className="ts-two" style={{ "--x": x } as CSSProperties}>
              <div>
                <div className="ts-n">
                  <Tick />
                  <strong>₦4,500</strong>
                  <span>{word}</span>
                </div>
              </div>
              <img loading="lazy" src={`${ART}row-${cloth}-up.webp`} alt="" />
            </div>
          ))}
        </div>
      </div>
      <div className="ts-row">
        <div className="ts-w">
          <h3>
            A thief gets the phone.
            <br />
            Not the money.
          </h3>
          <p>Every payment needs your PIN, your face or your fingerprint, with or without network.</p>
        </div>
        <div className="ts-o" aria-hidden="true">
          <div className="ts-gone">
            <svg viewBox="0 0 270 384" fill="none">
              <rect x="13" y="8" width="244" height="368" rx="52" stroke="#FBF8F2" strokeOpacity="0.6" strokeWidth="3" strokeDasharray="10 9" />
            </svg>
            <span className="ts-stay" />
            <div className="ts-pin">
              Enter your PIN
              <div>
                <i />
                <i />
                <i />
                <i />
              </div>
            </div>
          </div>
          <img className="ts-snatch" loading="lazy" src={`${ART}phone-woven.webp`} alt="" />
        </div>
      </div>
    </section>
  );
}
