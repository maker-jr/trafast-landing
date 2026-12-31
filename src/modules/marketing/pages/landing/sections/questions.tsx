import { useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { useScrollFrame } from "../use-scroll";

const QUESTIONS: { q: string; a: ReactNode; more: ReactNode }[] = [
  {
    q: "What does it cost?",
    a: "₦10 a payment",
    more: "For any amount up to ₦50,000. Above that it’s ₦50. The person paying covers it, and sees it before they send. Business accounts pay 0.5% of what they receive.",
  },
  {
    q: "How much with no network?",
    a: "₦20,000 a day",
    more: "That’s when both phones are offline. If just one of you has network, only your account limit applies. There’s no offline cap on what you can receive.",
  },
  {
    q: "What if I pay the wrong person?",
    a: "It’s final, like cash",
    more: "So we make it hard to get wrong. You see who you’re paying the whole time, and nothing leaves until you swipe up and approve it with your PIN, face or fingerprint.",
  },
  {
    q: "What if I lose my phone?",
    a: "Your money is safe",
    more: (
      <>
        It’s in your account, not on the phone. Sign in on another phone and the lost one stops. No
        other phone? Email <a href="mailto:hello@trafast.co">hello@trafast.co</a> from any device and
        we’ll freeze your payments.
      </>
    ),
  },
  {
    q: "Do we both need Trafast?",
    a: "Yes, both of you",
    more: "To pay with no network, you each need the app. If they don’t have it, you can still send to their bank account when you have network.",
  },
  {
    q: "How do I put money in?",
    a: "Send it from any bank",
    more: "You get your own account number. Transfer to it from any bank app and it lands in your Trafast balance.",
  },
  {
    q: "Will it work on my phone?",
    a: (
      <>
        Android 14+, <span>iPhone XR+</span>
      </>
    ),
    more: "That includes iPhone XS, and SE from 2020. Your phone must still get security updates, because it guards your money when there’s no network. The app checks that for you.",
  },
  {
    q: "Who is behind it?",
    a: "Paumate Labs",
    more: "A registered Nigerian company in Abuja, RC\u00a09495883. We build the app. BuyPower Microfinance Bank keeps the money.",
  },
];

/**
 * A straight line from each question to its answer, so all eight can be read at
 * a glance. The rest of an answer is one tap away, and the coin rolls down the
 * line to open it. Each opens and closes on its own, so nothing above the one
 * you tap ever moves. The one about cost starts open, because fees should never
 * need a tap.
 */
export default function Questions() {
  const [open, setOpen] = useState<number[]>([0]);
  const section = useRef<HTMLElement>(null);
  useScrollFrame(() => {
    const qs = section.current;
    const list = qs?.lastElementChild;
    if (!qs || !list || qs.hasAttribute("data-on")) return;
    if (list.getBoundingClientRect().top < window.innerHeight * 0.8) qs.setAttribute("data-on", "1");
  });
  const toggle = (k: number) =>
    setOpen((o) => (o.includes(k) ? o.filter((x) => x !== k) : [...o, k]));

  return (
    <section className="tq" id="questions" ref={section}>
      <h2>Straight answers.</h2>
      <div className="tq-list">
        {QUESTIONS.map((item, k) => {
          const on = open.includes(k);
          return (
            <div key={k} className="tq-r" data-open={on ? "1" : "0"} style={{ "--n": k } as CSSProperties}>
              <h3>
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`answer-${k + 1}`}
                  onClick={() => toggle(k)}
                >
                  <span className="tq-q">{item.q}</span>
                  <span className="tq-l" aria-hidden="true">
                    <i />
                    <b />
                  </span>
                  <span className="tq-a">{item.a}</span>
                </button>
              </h3>
              <div className="tq-m" id={`answer-${k + 1}`}>
                <div>
                  <p>{item.more}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
