import LegalPage, { type LegalSection } from "./legal-page";

/**
 * Deposit insurance is an NDIC matter, and the CBN is particular about fintechs
 * implying it. Turn this on only once the partner bank has confirmed the cover
 * in writing, with the figure and wording in INSURANCE_CONFIRMED taken from
 * their letter. Re-run `paumate/tool/sync-legal.mjs` after, so the app says the
 * same.
 */
export const NDIC_COVER_CONFIRMED = false;

/**
 * Copied into the app by `paumate/tool/sync-legal.mjs`, which reads these as
 * data-only literals and appends the insurance section the switch picks.
 */
const SECTIONS: LegalSection[] = [
  {
    id: "where",
    title: "Where your money is",
    paras: [
      "Trafast is a payment service, not a bank. Your balance is held at our partner bank, a licensed bank in Nigeria.",
      "You get an account number in your own name for paying money in. Money you send to it lands at the partner bank.",
      "The bank keeps Trafast customers’ money together in one account. Our records show exactly how much of it is yours, to the kobo.",
    ],
  },
  {
    id: "checks",
    title: "How we check it is there",
    paras: ["We check that the money is there, rather than assume it."],
    items: [
      "Every 10 minutes, we compare what the bank holds with what our records say it should hold.",
      "If the bank holds less, we are alerted at once. If the gap is more than ₦50,000, we stop money leaving Trafast by transfer or bill until it is put right.",
      "No balance can go below zero, or below the money set aside from it. Our system refuses any payment that would break that rule.",
    ],
  },
  {
    id: "phone",
    title: "Money on your phone",
    paras: [
      "Money set aside on your phone for paying without internet never leaves the bank. Your phone carries the right to pay it, not the money itself.",
      "If the phone is lost or broken, the money is not lost with it. It comes back to your balance within two days.",
    ],
  },
  {
    id: "reserve",
    title: "Our own reserve",
    paras: [
      "We keep company money at the same bank, recorded apart from customers’ money, to pay people who accepted an offline payment in good faith from someone who cheated.",
      "Trafast pays it in. The only customer money that goes into it is what we recover from someone who cheated.",
    ],
  },
  {
    id: "stops",
    title: "If Trafast stops",
    paras: [
      "Your money stays at the bank and remains yours. We will give you at least 30 days’ notice and a way to move it out.",
      "You can move your balance to a bank account at any time before then.",
    ],
  },
];

const INSURANCE_UNCONFIRMED: LegalSection = {
  id: "insurance",
  title: "Deposit insurance",
  paras: [
    "We do not claim that your balance is covered by deposit insurance.",
    "We will say so here only once our partner bank has confirmed it to us in writing, and the app will show the same words.",
  ],
};

const INSURANCE_CONFIRMED: LegalSection = {
  id: "insurance",
  title: "Deposit insurance",
  paras: [
    "Your balance is insured by the Nigeria Deposit Insurance Corporation (NDIC) through our partner bank, up to ₦2,000,000 per depositor.",
    "Our partner bank has confirmed this to us in writing.",
  ],
};

export default function DepositProtectionPage({
  ndicConfirmed = NDIC_COVER_CONFIRMED,
}: {
  ndicConfirmed?: boolean;
}) {
  return (
    <LegalPage
      kind="Deposit protection"
      effective="17 December 2026"
      headline={
        <>
          Where your
          <br />
          money is.
        </>
      }
      intro="Who holds your balance, how we check it is all there, and what protects it. Nothing here claims more than we can show."
      sections={[...SECTIONS, ndicConfirmed ? INSURANCE_CONFIRMED : INSURANCE_UNCONFIRMED]}
      contact={{
        heading: "Want the detail?",
        body: "Ask us anything about where your money is held. A real person answers.",
        secondaryLabel: "Read the terms",
        secondaryTo: "/terms",
      }}
    />
  );
}
