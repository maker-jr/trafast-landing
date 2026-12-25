import { Tick } from "./icons";

/**
 * Is my money safe: the question the last section raises, asked out loud, then
 * three plain answers, each with one object. Calm after two moving scenes, so
 * nothing here is pinned. ₦2 million is NDIC's cover for each microfinance
 * bank depositor.
 */
export default function Safety() {
  return (
    <section className="ts" id="security">
      <h2>
        But is my
        <br />
        money safe?
      </h2>
      <div className="ts-row">
        <div className="ts-w">
          <h3>Your money stays in a bank.</h3>
          <p>
            It sits with BuyPower Microfinance Bank, licensed by the CBN and insured by NDIC
            up to ₦2 million.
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
          <div className="ts-in">
            <div className="ts-note">
              <span>
                <small>Your balance</small>
                <b>₦248,500</b>
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="ts-row">
        <div className="ts-w">
          <h3>No alert, so no fake alert.</h3>
          <p>
            The payment shows on both phones at the same moment. Nobody has to trust a
            screenshot.
          </p>
        </div>
        <div className="ts-o" aria-hidden="true">
          <div className="ts-sms">
            <b>Credit alert</b>
            Amt: NGN4,500.00 CR
            <br />
            Desc: TRF FROM TUNDE ADE
            <br />
            Bal: NGN61,220.00
            <em />
          </div>
          <div className="ts-note" style={{ left: 76, top: 236 }}>
            <span>
              <small>Received</small>
              <b>₦4,500</b>
            </span>
            <span>
              <Tick />
            </span>
          </div>
        </div>
      </div>
      <div className="ts-row" style={{ paddingBottom: 0 }}>
        <div className="ts-w">
          <h3>
            A thief gets the phone.
            <br />
            Not the money.
          </h3>
          <p>
            Every payment needs your PIN, your face or your fingerprint, with or without
            network.
          </p>
        </div>
        <div className="ts-o" aria-hidden="true">
          <div className="ts-ph">
            <div>
              Enter your PIN
              <div className="ts-dots">
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="ts-keys">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
