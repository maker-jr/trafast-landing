import { useEffect } from "react";

import "./landing.css";
import Hero from "./sections/hero";
import Moment from "./sections/moment";
import Answer from "./sections/answer";
import Shop from "./sections/shop";
import Bills from "./sections/bills";
import Safety from "./sections/safety";
import Questions from "./sections/questions";
import Close from "./sections/close";
import { WaitlistProvider } from "./waitlist";
import { loadAnalytics } from "./analytics/analytics";
import { useEngagementTime, useSectionTracking } from "./analytics/use-analytics";

/**
 * The Trafast website, from the "Trafast Site" design. One sign-up, one number
 * typed once: the hero and the close have the form open, and the buttons in
 * between open the same form where they stand. Nothing sends people back up
 * the page. Two signs run through it: a coin goes straight to someone near you
 * and needs no network; a paper plane goes to a bank or a biller and does.
 */
export default function LandingPage() {
  useEffect(() => {
    document.title = "Trafast | The money app that works without network";
  }, []);
  useEffect(loadAnalytics, []);
  useSectionTracking();
  useEngagementTime();

  return (
    <WaitlistProvider>
      <main className="th">
        <Hero />
        <Moment />
        <Answer />
        <Shop />
        <Bills />
        <Safety />
        <Questions />
        <Close />
      </main>
    </WaitlistProvider>
  );
}
