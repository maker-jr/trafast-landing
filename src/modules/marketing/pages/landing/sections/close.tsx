import { Link } from "react-router-dom";
import { Joined, PhoneForm, useWaitlist } from "../waitlist";

/** The close: the same form as the hero, already open. */
export default function Close() {
  const w = useWaitlist();
  return (
    <section className="tz" id="join">
      <h2>
        The network
        <br />
        will go again.
        <br />
        Be ready.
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
      <footer className="tz-foot">
        <span>Trafast is made by Paumate Labs Ltd, Abuja.</span>
        <a href="mailto:hello@trafast.co">hello@trafast.co</a>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
      </footer>
    </section>
  );
}
