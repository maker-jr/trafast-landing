import { useState } from "react";
import type { ReactNode } from "react";
import { track } from "../analytics/analytics";
import { Chevron } from "./icons";

/**
 * Everyday money: a wallet. One card is open at a time; each shows the thing
 * you end up with, not a feature.
 */
type Card = "bank" | "light" | "air" | "tv";

const CARDS: { id: Card; title: string; bg: string; ink: string; body: ReactNode }[] = [
  {
    id: "bank",
    title: "Send to any bank",
    bg: "#FBF8F2",
    ink: "#2A211B",
    body: (
      <>
        <div className="tw-from">0123 4567 84</div>
        <div className="tw-got">Halima Bello, GTBank</div>
        <p>Type the account number. We find the bank and show you the name before you send.</p>
      </>
    ),
  },
  {
    id: "light",
    title: "Pay for light",
    bg: "#1F6B4A",
    ink: "#FBF8F2",
    body: (
      <>
        <div className="tw-from">Your token</div>
        <div className="tw-got tk">
          {["4821", "0937", "5512", "6640", "1298"].map((g) => (
            <span key={g}>{g}</span>
          ))}
        </div>
        <p>It comes straight to your phone. Type it into the meter and your light is back.</p>
      </>
    ),
  },
  {
    id: "air",
    title: "Airtime and data",
    bg: "#2A211B",
    ink: "#FBF8F2",
    body: (
      <>
        <div className="tw-got">
          <span>₦1,000</span>
          <span>for Mum</span>
        </div>
        <p>Pick her from your contacts. No number to type, so no wrong number.</p>
      </>
    ),
  },
  {
    id: "tv",
    title: "Renew your TV",
    bg: "#FFE3A3",
    ink: "#2A211B",
    body: (
      <>
        <div className="tw-from">DStv, shop TV</div>
        <div className="tw-got">Ends in 2 days</div>
        <p>We tell you before it ends, so nobody misses the match.</p>
      </>
    ),
  },
];

export default function Bills() {
  const [open, setOpen] = useState<Card | null>("bank");

  // Pressing the open one closes it.
  const pull = (id: Card) => {
    if (open !== id) track("bill_card_opened", { card: id });
    setOpen(open === id ? null : id);
  };

  return (
    <section className="tw" id="bills">
      <h2>
        It pays the
        <br />
        bills too.
      </h2>
      <p className="tw-sub">These ones need network. Paying the person in front of you doesn’t.</p>
      <div className="tw-stack">
        {CARDS.map((c) => (
          <div
            className="tw-card"
            key={c.id}
            style={{ "--c": c.bg, "--i": c.ink } as React.CSSProperties}
          >
            <button
              type="button"
              className="tw-top"
              aria-expanded={open === c.id}
              aria-controls={`tw-${c.id}`}
              onClick={() => pull(c.id)}
            >
              {c.title}
              <Chevron />
            </button>
            <div className="tw-in" id={`tw-${c.id}`}>
              <div>
                <div className="tw-body">{c.body}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
