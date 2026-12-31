import { Link } from "react-router-dom";
import type { CSSProperties } from "react";
import { Joined, PhoneForm, useWaitlist } from "../waitlist";

const CROWD = ["cap", "indigo", "woven", "scales", "batik"];

/**
 * The last word, and the first screen's people again. The network is gone, and
 * the coin is still going from phone to phone. Join, and they all jump.
 */
export default function Close() {
  const w = useWaitlist();
  return (
    <section className="tz" id="join" data-joined={w.joined ? "1" : "0"}>
      <h2>
        Bad network?
        <br />
        Pay anyway.
      </h2>
      {w.joined ? (
        <Joined />
      ) : (
        <>
          <p className="tz-sub">Leave your number. We’ll text you when Trafast is live.</p>
          <PhoneForm from="end" />
        </>
      )}
      <div className="th-say" role="status">
        {w.sayAt("end")}
      </div>
      <div
        className="tz-row"
        role="img"
        aria-label="Five phones in five Nigerian cloths, passing one gold coin between them"
      >
        {CROWD.map((c, o) => (
          <div
            key={c}
            className="tz-p"
            data-i={o - 2}
            style={{ "--i": o - 2, "--o": o } as CSSProperties}
          >
            <img loading="lazy" src={`/assets/start/row-${c}-up.webp`} alt="" />
          </div>
        ))}
        <div className="tz-sky">
          <span className="tz-x">
            <b />
          </span>
        </div>
      </div>
      <footer className="tz-foot">
        <span>Trafast is made by Paumate Labs Ltd, Abuja.</span>
        <a href="mailto:hello@trafast.co">hello@trafast.co</a>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
      </footer>
    </section>
  );
}
