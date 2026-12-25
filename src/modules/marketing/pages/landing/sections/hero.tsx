import { JoinSlot } from "../waitlist";
import { NoSignal, Tick } from "./icons";

/** What it is: two phones leaning in, and one note between them. */
export default function Hero() {
  return (
    <section className="th-hero">
      <nav className="th-nav" aria-label="Main">
        <span className="th-brand">Trafast</span>
        <a href="#business">Business</a>
        <a href="#how-it-works" data-wide="1">How it works</a>
        <a href="#security" data-wide="1">Security</a>
        <a href="#questions" data-wide="1">Questions</a>
      </nav>
      <div className="th-copy">
        <h1>
          The money app <br data-m="1" />
          that <br data-d="1" />
          works <br data-m="1" />
          without network
        </h1>
        <p>Pay the person in front of you in seconds, with no data on either phone.</p>
        <JoinSlot slot="hero" label="Get early access" />
      </div>
      <div
        className="th-stage"
        role="img"
        aria-label="Two phones with no network. 4,500 naira passes from one to the other."
      >
        <div className="th-ph th-l">
          <div className="th-sc">
            <div className="th-off">
              <NoSignal size={{ width: 22, height: 18 }} />
              No network
            </div>
            <div className="th-by">You’re paying</div>
            <div className="th-nm">Mama Nkechi</div>
          </div>
        </div>
        <div className="th-ph th-r">
          <div className="th-sc">
            <div className="th-off">
              <NoSignal size={{ width: 22, height: 18 }} />
              No network
            </div>
            <div className="th-by">You got paid by</div>
            <div className="th-nm">Tunde Ade</div>
          </div>
        </div>
        <div className="th-note">
          <span className="th-amt">
            <span style={{ marginRight: 5 }}>₦</span>4,500
          </span>
          <span className="th-knob">
            <Tick />
          </span>
        </div>
      </div>
    </section>
  );
}
