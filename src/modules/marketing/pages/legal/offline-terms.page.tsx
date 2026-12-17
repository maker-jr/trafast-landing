import LegalPage, { type LegalSection } from "./legal-page";

/**
 * The money rules for paying in person without internet, from the payments
 * design (`paumate-backend/docs/superpowers/specs/2026-11-30-airtight-payments-design.md`).
 * Every figure here is a server setting there; when one changes, this page
 * changes with it.
 *
 * Copied into the app by `paumate/tool/sync-legal.mjs`, which reads SECTIONS as
 * a data-only literal: no expressions or references inside it.
 */
const SECTIONS: LegalSection[] = [
  {
    id: "covers",
    title: "What these terms cover",
    paras: [
      "These terms explain how paying in person works when one phone, or both, has no internet. They are part of the Terms of service, and they take effect when the app launches and you open an account.",
      "The figures here are the ones we start with. We may change them to keep payments safe, and you will see a change in the app before it applies to you.",
    ],
  },
  {
    id: "routes",
    title: "How a payment goes",
    paras: [
      "Only one of the two phones needs internet for a payment to be settled on the spot. Which way it goes depends on who has internet.",
    ],
    items: [
      "You have internet: we move the money on the spot, and both phones get a receipt we have signed.",
      "You have none, but the person you pay has: their phone checks the payment with us on the spot, and it is settled there and then.",
      "Neither of you has internet: you pay from the money on your phone. Both phones show Paid offline until the payment reaches us.",
      "Neither of you has internet, and the amount is more than either phone allows: the app stops before anything is sent and tells you one of you needs internet.",
      "Paying a bank account always needs internet on your phone.",
    ],
  },
  {
    id: "on-this-phone",
    title: "Money on this phone",
    paras: [
      "While you are online, up to ₦20,000 of your balance is set aside on your phone, so you can pay when neither phone has internet. The app calls this the money on this phone.",
    ],
    items: [
      "It is never more than two-thirds of your balance, your offline session limit, or what is left of your daily limit.",
      "On a phone whose security hardware we cannot confirm, it is at most ₦5,000.",
      "It is still your money, and it never leaves the bank. Your phone carries the right to pay it, not the money itself. You cannot spend it any other way while it is set aside.",
      "Each part of it lasts a day. While you are online, we renew it, and top it back up from your balance after you spend it.",
      "If a transfer or a bill needs more than your free balance, we can release unspent money on this phone at once, but only when that phone has just checked in with us and shown the money is unspent. Otherwise it stays set aside until its deadline, at most two days after it was set aside, and the transfer goes ahead for what is free.",
      "After money is released early, nothing new is set aside on your phone until the released money has passed its deadline.",
    ],
  },
  {
    id: "deadlines",
    title: "Deadlines",
    paras: [
      "A payment made while neither phone had internet must reach us before its deadline. Either phone can bring it: whichever goes online first sends it.",
      "The deadline is 24 hours after the payer’s money on this phone was due to expire, so it falls between one and two days after the payment. The receiver’s app shows the exact time, for example “Go online by Wed 3:00 pm”.",
      "Until then, the money is safe on the receiver’s phone. When the payment reaches us, it joins their balance and shows as Paid on both statements.",
      "If it has not reached us by the deadline, the payment is reversed and the money goes back to the payer. The receiver sees it as Reversed.",
      "If our service is down, we may extend deadlines.",
    ],
  },
  {
    id: "receivers",
    title: "Limits for the person paid",
    paras: [
      "These protect people who take payments when neither phone has internet.",
    ],
    items: [
      "A phone can accept at most ₦20,000 in one payment, and at most ₦50,000 in total that has not yet reached us.",
      "Your phone gets these limits from us each time it is online. If it has not been online for 24 hours, it cannot accept a payment while neither phone has internet until it next goes online.",
      "We can switch off payments with no internet on either phone if we need to. Your phone learns this the next time it is online.",
    ],
  },
  {
    id: "payers",
    title: "Limits for the person paying",
    paras: [
      "Your daily limit counts all your payments, online and off. At Tier 1 it is ₦50,000.",
      "An offline session is the in-person payments you make since our server last checked your payment PIN. It is ₦20,000 at Tier 1, ₦50,000 at Tier 2 and ₦500,000 at Tier 3.",
    ],
    items: [
      "Your phone checks your payment PIN for every in-person payment.",
      "When a payment would take you past your session limit, our server checks your PIN too. With internet, the app sends it with the payment, so you are not asked twice. Without internet, you can pay only from the money on this phone until you are back online.",
      "Any check of your PIN by our server starts a new session: an in-person payment, a bank transfer, a bill, or a refill you ask for.",
    ],
  },
  {
    id: "twice",
    title: "If the same money is paid twice",
    paras: [
      "Money on this phone can be paid only once. If a phone pays the same money to two people, the first payment to reach us is paid from the payer’s set-aside money.",
      "We pay a later receiver from our own reserve when they accepted inside the limits above, their phone had been online in the 24 hours before they accepted, and we had not already warned their phone about the payer.",
    ],
    items: [
      "We pay these without a person’s check up to ₦100,000 for each receiver in 30 days, and ₦100,000 for each payer in total.",
      "Beyond those amounts, when our reserve is short, or when our checks flag a payment, a person reviews it within one working day. Until then it shows as Pending, and nothing is added to a balance until it is approved.",
      "The payer’s account is suspended, their money on the phone is cancelled, and we recover what we paid from any balance they hold.",
    ],
  },
  {
    id: "lost",
    title: "If a phone is lost, stolen or signed out",
    paras: [
      "Every payment needs your payment PIN, so someone holding your phone cannot pay without it. Tell us the moment you notice, through support, and we will help you stop the account.",
    ],
    items: [
      "Money set aside on a lost phone comes back to your balance by its deadline, at most two days after it was set aside.",
      "Payments already made from that phone still reach the people paid, if the payment reaches us before its deadline.",
      "When you sign a phone out, money set aside on it goes back to your balance. That can take two days.",
      "When you sign in on a new phone, the app shows how much was set aside on the old one.",
    ],
  },
  {
    id: "pin",
    title: "Your payment PIN",
    paras: [
      "Paying without internet on your phone resumes 12 hours after you reset your payment PIN. Payments with internet work straight away.",
      "Five wrong payment PINs pause payments for 30 minutes. Ten within 24 hours stop payments until you reset your payment PIN, which needs your sign-in PIN and a code we send by SMS. A right PIN clears the count.",
    ],
  },
  {
    id: "receipts",
    title: "Receipts",
    paras: [
      "If no receipt comes back to your phone, do not pay again. The payment will either reach the person you paid or stay in your wallet, and we will tell you which.",
      "A receipt for a payment we have settled carries a code. Anyone holding the receipt can check it at trafast.co/check.",
    ],
  },
  {
    id: "fees",
    title: "Fees",
    paras: [
      "In-person payments between Trafast users are free, with or without internet.",
    ],
  },
];

export default function OfflineTermsPage() {
  return (
    <LegalPage
      kind="Offline payment terms"
      effective="17 December 2026"
      headline={
        <>
          Paying with
          <br />
          no internet.
          <br />
          The rules.
        </>
      }
      intro="How Trafast pays in person when one phone, or both, has no internet: what is set aside, the deadlines, and what happens when something goes wrong."
      highlights={[
        {
          title: "₦20,000 on this phone.",
          body: "Set aside from your balance so you can pay when neither phone has internet. Still your money.",
        },
        {
          title: "One phone online is enough.",
          body: "If either phone has internet, the payment is settled on the spot.",
        },
        {
          title: "Go online by the deadline.",
          body: "Paid with no internet on either phone? It joins your balance once the payment reaches us. Go online before the deadline your app shows, which falls one to two days after the payment.",
        },
      ]}
      sections={SECTIONS}
      contact={{
        heading: "Something unclear?",
        body: "Ask before you rely on it. A real person answers, and if a line reads badly we rewrite it.",
        secondaryLabel: "Read the terms",
        secondaryTo: "/terms",
      }}
    />
  );
}
