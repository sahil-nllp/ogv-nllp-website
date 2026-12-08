import { HomeCanonical } from "./lib/seo";
import Hero from "./components/Hero";
import OperationalNodes from "./components/OperationalNodes";
import LifecycleNumerals from "./components/lifecycle/LifecycleNumerals";
import CompanyJourney from "./components/CompanyJourney";
import ProjectsShowcaseVariant from "./components/ProjectsShowcaseVariant";
import GlobalImpactMap from "./components/GlobalImpactMap";
import GlobalImpactMapV2 from "./components/GlobalImpactMapV2";
// import TestimonialsMarquee from "./components/TestimonialsMarquee"; // Field Reports, hidden for now
import CtaRevealFooterVariant from "./components/CtaRevealFooterVariant";

export default function Home() {
  return (
    <main className="relative bg-[#0c0d0c]">
      <HomeCanonical />
      <Hero />
      <OperationalNodes />
      <LifecycleNumerals />
      <CompanyJourney  />
      <ProjectsShowcaseVariant />
      <GlobalImpactMap />
      {/* <GlobalImpactMapV2/> */}
      {/* <TestimonialsMarquee /> Field Reports, hidden for now */}
      <CtaRevealFooterVariant />
    </main>
  );
}
