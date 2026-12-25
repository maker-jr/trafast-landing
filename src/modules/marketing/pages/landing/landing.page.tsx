import { useEffect } from "react";

import "./landing.css";
import Hero from "./sections/hero";
import Moment from "./sections/moment";
import Answer from "./sections/answer";
import Safety from "./sections/safety";
import Shop from "./sections/shop";
import Bills from "./sections/bills";
import Questions from "./sections/questions";
import Close from "./sections/close";
import { WaitlistProvider } from "./waitlist";
import { loadAnalytics } from "./analytics/analytics";
import { useEngagementTime, useSectionTracking } from "./analytics/use-analytics";

/**
 * The Trafast website, from the "Trafast Site" design. One sign-up, one number
 * typed once: the close has the form open, and every other button opens the
 * same form where it stands. Nothing sends people back up the page.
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
        <Safety />
        <Shop />
        <Bills />
        <Questions />
        <Close />
      </main>
    </WaitlistProvider>
  );
}
