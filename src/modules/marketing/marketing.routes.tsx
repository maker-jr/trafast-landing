import { Suspense, lazy } from "react";
import MarketingLayout from "./marketing.layout";
import LandingPage from "./pages/landing/landing.page";
import type { RouteType } from "@/router/router.types";

/**
 * The landing page is imported directly: it is what almost everyone comes for,
 * and splitting it cost a round trip before anything could render.
 *
 * Terms, Privacy and the receipt check are the opposite: few who come for the
 * landing page open them, so they are split out and fetched on demand. Their fallback is a plain cream screen rather than the
 * word "Loading", so a slow fetch reads as the page arriving, not as a fault.
 */
const TermsPage = lazy(() => import("./pages/legal/terms.page"));
const PrivacyPage = lazy(() => import("./pages/legal/privacy.page"));
const CheckPage = lazy(() => import("./pages/check/check.page"));

const onDemand = (element: React.ReactNode) => (
  <Suspense fallback={<div style={{ minHeight: "100vh", background: "#FBF8F2" }} />}>
    {element}
  </Suspense>
);

export const marketingPaths = ["/", "/terms", "/privacy", "/check/:code?"] as const;

export const marketingRoutes: RouteType[] = [
  {
    id: "marketing",
    element: <MarketingLayout />,
    children: [
      { path: "/", element: <LandingPage /> },
      { path: "/terms", element: onDemand(<TermsPage />) },
      { path: "/privacy", element: onDemand(<PrivacyPage />) },
      // One route for both, so an answer and "Check another" are the same page.
      { path: "/check/:code?", element: onDemand(<CheckPage />) },
    ],
  },
];
