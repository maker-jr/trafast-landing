import LegalPage, { type LegalSection } from "./legal-page";

/**
 * Section 01 was added against the code: the app is not live, so what these
 * terms actually govern today is the waitlist. Everything after it came from
 * the design handoff and describes the app at launch.
 *
 * The specifics below — eligibility, the tier limits, retention periods,
 * notice periods, the CBN escalation route — are business and legal facts that
 * cannot be checked against this repository. They need a lawyer's sign-off
 * before launch.
 */
const SECTIONS: LegalSection[] = [
  {
    id: "now",
    title: "What this covers today",
    paras: [
      "The Trafast app has not launched. Today this site offers one thing: a waitlist. Giving us your email means you are asking to hear from us on launch day, and nothing more. You can leave the list from any email we send.",
      "The sections below are the agreement for the app itself. They take effect when it launches and you open an account, not before.",
    ],
  },
  {
    id: "who",
    title: "Who we are",
    paras: [
      "Trafast is operated by Trafast Technologies Ltd, registered in Abuja, Nigeria. We are a payment service, not a bank. Your balance is held at our licensed partner bank. You get an account number to receive money. The bank keeps Trafast customers’ money together, and our records show exactly how much of it is yours. The Deposit protection page explains this in full.",
      "Using the app means you accept these terms. If you do not accept them, do not use the app, and tell us why, because that is useful to us.",
    ],
  },
  {
    id: "account",
    title: "Your account",
    paras: [
      "You need to be 18 or older and resident in Nigeria, and you need to be who you say you are.",
    ],
    items: [
      "One account per person. Not one per phone, and not one per business you run.",
      "Your account is yours alone. Do not open one for someone else or let anyone else use yours.",
      "Your details must be true and current. If your phone number or ID changes, update it. We may have to freeze an account we cannot verify.",
      "We may ask for more identification as your limits rise. That is a legal requirement, not a preference.",
    ],
  },
  {
    id: "paying",
    title: "Paying and getting paid",
    paras: [
      "The rule that matters most: you cannot take back a payment once the other side has accepted it. The money is theirs. This is deliberate. It is what makes Trafast work like cash at a counter.",
      "So check the name and the amount before you approve. We show you both, every time, and once you approve, you cannot take it back. Three things can change that:",
      "You are responsible for what you pay for. If a seller does not deliver, that is a matter between you and the seller, the same as if you had paid in notes. We will give you the record of the payment to help.",
    ],
    items: [
      "We can hold a payment while we check it. The person paid sees it as Pending, and we tell them when we will decide.",
      "A payment made while neither phone had internet goes back to the payer if it has not reached us before its deadline. The Offline payment terms set out the deadlines.",
      "If a payment was fraud, for example the same money paid twice, we can recover the money from the person who sent it, from any balance they hold with us.",
    ],
  },
  {
    id: "limits",
    title: "Limits",
    paras: [
      "Limits exist to protect you, and they apply to everyone.",
      "These are the Tier 1 limits. Higher tiers have higher limits, and the app shows yours. You can raise them in the app by moving up a tier. We may lower a limit temporarily if something about an account looks wrong, and you will see it in the app when we do.",
      "An offline session is the in-person payments you make since our server last checked your payment PIN. When it is used up, you can still pay from the money set aside on your phone, and your next payment with internet starts a new session.",
    ],
    limits: [
      { label: "Each offline session", value: "₦20,000", accent: true },
      { label: "Each day, online and off", value: "₦50,000" },
    ],
  },
  {
    id: "offline",
    title: "Offline payments",
    paras: [
      "While you are online, the app gets your phone ready to pay without internet. Up to ₦20,000 of your balance is set aside on your phone for this. It is still your money, but you cannot spend it any other way while it is set aside. When you are online, we top it back up from your balance.",
      "When either phone has internet, the payment goes through our server on the spot, and the money is the receiver’s straight away.",
      "When neither phone has internet, the payment is paid from the money set aside on the payer’s phone. The receiver’s phone keeps it safe, and it joins their balance when the payment reaches us from either phone, which must be before the deadline the receiver’s app shows. If it has not reached us by then, the money goes back to the payer.",
      "When neither phone has internet, a receiver can accept at most ₦20,000 in one payment and ₦50,000 in total until their phone is next online.",
      "If a payer spends the same offline money twice, we pay the receiver who reached us first from the payer’s set-aside money. We also pay a later receiver who accepted inside these limits and went online in time, up to the amounts in our Offline payment terms. Some of these payments are checked by a person first, within one working day, and show as Pending until then. Nothing is added to a balance until that check is done.",
      "The Offline payment terms are part of this agreement and give the full rules, including what happens if a phone is lost or signed out.",
    ],
  },
  {
    id: "security",
    title: "Keeping it safe",
    paras: ["Security is shared. We do our part; these are yours."],
    items: [
      "Keep your PIN to yourself. Not your spouse, not your staff, not someone claiming to be from Trafast. We will never ask for it.",
      "Every payment needs your payment PIN. Your face or fingerprint can enter it for you, so use your own, and no one else’s, on the phone you pay with.",
      "Tell us immediately if your phone is lost or stolen, or if you see a payment you did not make. Tell us through support, and we will help you stop the account.",
      "A payment approved with your PIN or your biometric is treated as yours. If you shared them, we may not be able to recover the money.",
      "Five wrong payment PINs pause payments for 30 minutes. Ten within a day stop payments until you reset your payment PIN, which needs your sign-in PIN and a code we send by SMS.",
      "After you reset your payment PIN, paying without internet pauses for 12 hours. Payments with internet work straight away.",
    ],
  },
  {
    id: "fees",
    title: "Fees",
    paras: [
      "In-person Trafast payments are free, offline or online.",
      "Transfers to other banks carry a small Trafast fee, with VAT on that fee shown as its own line, and stamp duty where the law requires it. If any other payment carries a charge, the app shows it and the total before you pay. We show you the total before you send, never after, and if the fee changes before you confirm, we show you the new total instead of sending. If we ever introduce a new fee, you will see it in the app before it applies, never as a surprise on a statement.",
    ],
  },
  {
    id: "stop",
    title: "When we can stop an account",
    paras: ["We would rather not, and we will tell you why whenever we are allowed to."],
    items: [
      "If we are required to by a regulator, a court, or Nigerian law.",
      "If we have good reason to believe the account is being used for fraud or crime.",
      "If the account is not the person it claims to be, or the same person holds several.",
      "If we cannot verify your identity when the law requires us to.",
    ],
  },
  {
    id: "closing",
    title: "Closing your account",
    paras: [
      "You can close it at any time by asking us through support. Withdraw your balance first. If any remains, we will return it to a bank account in your name.",
      "Money set aside on a phone comes back to your balance when you sign that phone out. That can take two days.",
      "If we close the service down entirely, your money is unaffected. It is held at our partner bank and it remains yours; we will give you at least 30 days’ notice and a way to move it out.",
    ],
  },
  {
    id: "complaints",
    title: "If we get it wrong",
    paras: [
      "Write to us first. Most things are fixed the same day. If we cannot resolve it within 14 days, you can escalate to the Central Bank of Nigeria’s consumer protection department, and nothing in these terms takes that right away.",
      "Nigerian law governs this agreement, and Nigerian courts have jurisdiction.",
    ],
  },
  {
    id: "changes",
    title: "When these change",
    paras: [
      "If we change something that affects you, you will see it in the app before it takes effect, with at least 14 days’ notice for anything material. The date at the top of this page is always the version you are agreeing to.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      kind="Terms"
      effective="17 December 2026"
      headline={
        <>
          What you can
          <br />
          expect of us.
          <br />
          And us of you.
        </>
      }
      intro="The agreement between you and Trafast, written to be read. It is the whole agreement. There is no denser version behind it."
      sections={SECTIONS}
      contact={{
        heading: "Something unclear?",
        body: "Ask before you agree, not after. A real person answers, and if a line reads badly we rewrite it.",
        secondaryLabel: "Read the privacy policy",
        secondaryTo: "/privacy",
      }}
    />
  );
}
