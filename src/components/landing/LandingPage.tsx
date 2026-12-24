import { ComparisonSection } from "./ComparisonSection";
import { FaqSection } from "./FaqSection";
import { LandingFooter } from "./LandingFooter";
import { LandingHeader } from "./LandingHeader";
import { PricingComparisonSection } from "./PricingComparisonSection";
import { AnySourceScene } from "./scenes/AnySourceScene";
import { ClosingScene } from "./scenes/ClosingScene";
import { HeroScene } from "./scenes/HeroScene";
import { RolesScene } from "./scenes/RolesScene";
import { TraceScene } from "./scenes/TraceScene";

// The landing is always light: it is scoped with the `.light` class instead of calling
// setTheme, so visiting it never overwrites the user's saved app theme.
export function LandingPage() {
  return (
    <div data-theme="light" className="light min-h-[100dvh] bg-background text-foreground overflow-x-clip">
      <LandingHeader />
      <main>
        <HeroScene />
        <AnySourceScene />
        <TraceScene />
        <RolesScene />
        <ComparisonSection />
        <PricingComparisonSection />
        <FaqSection />
        <ClosingScene />
      </main>
      <LandingFooter />
    </div>
  );
}
