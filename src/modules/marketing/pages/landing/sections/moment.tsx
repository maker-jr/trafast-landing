import { clamp01, useRunProgress } from "../use-scroll";
import { Say, latest } from "./lines";

/**
 * The problem, told in the room it happens in: the buyer on one side, the
 * seller on the other, the transfer between them. The visitor's own scroll
 * pushes the ring round. It nearly closes, fails, and the money is gone anyway.
 */
export default function Moment() {
  const [run, p] = useRunProgress();
  const seg = (a: number, b: number) => clamp01((p - a) / (b - a));

  const failed = p >= 0.52;
  const debited = p >= 0.6;
  // It races to a third, crawls to nearly done, and never gets there.
  const full = failed ? 0.03 : 0.04 + 0.5 * seg(0, 0.14) + 0.42 * seg(0.14, 0.48);
  const secs = Math.round(4 + 176 * seg(0, 0.5));
  const clock = Math.floor(secs / 60) + ":" + String(secs % 60).padStart(2, "0");
  const you = latest(p, [
    [0.02, "I dey send am."],
    [0.33, "Kai! Which kind network be dis?"],
    [0.63, "E don debit me o!"],
  ]);
  const her = latest(p, [
    [0.17, "People dey wait."],
    [0.75, "Money never enter."],
  ]);
  const grow = seg(0.86, 0.94);
  const ended = p >= 0.915;

  return (
    <section className="tm" id="moment">
      <h2>
        You know
        <br />
        this moment.
      </h2>
      <div className="tm-run" ref={run}>
        <div className="tm-pin">
          <Say who="You" lines={you} className="tm-say tm-you" />
          <Say who="Mama Nkechi" lines={her} className="tm-say tm-her" />
          <div className="tm-ring">
            <svg className="tm-arc" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="48" stroke="rgba(251,248,242,0.12)" />
              <circle
                className="tm-go"
                cx="50"
                cy="50"
                r="48"
                stroke={failed ? "#D9764A" : "#FBF8F2"}
                strokeDasharray="301.6"
                strokeDashoffset={Math.round(301.6 * (1 - full) * 10) / 10}
              />
            </svg>
            <div className="tm-in">
              <div className="tm-to">Transfer to Mama Nkechi</div>
              <div className="tm-amt">
                <span style={{ marginRight: "0.07em" }}>₦</span>4,500
              </div>
              <div className="tm-st" style={{ color: failed ? "#F09A72" : "#CFC4B6" }}>
                {failed ? "Transaction failed" : "Processing… " + clock}
              </div>
            </div>
          </div>
          <div
            className="tm-debit"
            style={{
              opacity: debited ? 1 : 0,
              transform: `translate(-50%, ${debited ? "var(--deb, 118px)" : "-60vh"})`,
            }}
          >
            <span>
              <b>Debit alert</b>
              <i>Your bank, just now</i>
            </span>
            <strong>−₦4,500</strong>
          </div>
          <div
            className="tm-flood"
            style={{ transform: `scale(${Math.round(grow * grow * 1300) / 100})` }}
          />
          <div
            className="tm-end"
            style={{ opacity: ended ? 1 : 0, transform: ended ? "none" : "translateY(24px)" }}
          >
            We built Trafast
            <br /> for this.
          </div>
        </div>
      </div>
    </section>
  );
}
