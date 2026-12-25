/** Every answer is already open. The answer is the big thing, the question is the small one. */
const QUESTIONS: { q: string; a: React.ReactNode; more: React.ReactNode }[] = [
  {
    q: "What does it cost?",
    a: "₦10 a payment",
    more: "For any amount up to ₦50,000. Above that it’s ₦50. The person paying covers it, and sees it before they send. Business accounts pay 0.5% of what they receive.",
  },
  {
    q: "How much can I pay with no network?",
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
        It’s in your account, not on the phone. Sign in on another phone and the lost one
        stops. No other phone? Email <a href="mailto:hello@trafast.co">hello@trafast.co</a>{" "}
        from any device and we’ll freeze your payments.
      </>
    ),
  },
  {
    q: "Does the other person need Trafast?",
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
        Android 14+
        <br />
        iPhone XR+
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

export default function Questions() {
  return (
    <section className="tq" id="questions">
      <h2>Straight answers.</h2>
      <dl>
        {QUESTIONS.map((x) => (
          <div key={x.q}>
            <dt>{x.q}</dt>
            <dd>
              <b>{x.a}</b>
              <p>{x.more}</p>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
