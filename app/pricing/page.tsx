import type { Metadata } from "next";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { PricingComparisonSection } from "@/components/landing/PricingComparisonSection";
import { ComparisonSection } from "@/components/landing/ComparisonSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { LandingFooter } from "@/components/landing/LandingFooter";

export const metadata: Metadata = {
  title: "Pricing & Plans — Free Forever & Scholar Pass | Source.io",
  description:
    "Explore Source.io pricing plans: Free Forever with 25 daily AI actions, or Scholar Pass ($9/mo) with 200 daily actions, 100 documents and 50 podcast episodes a day. Or use your own AI key.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: "Pricing: Free Forever & Scholar Pass ($9/mo)",
    description:
      "25 AI actions a day for free, reset at 00:00 UTC. No card needed.",
  },
};

export default function PricingPage() {
  const pricingSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": "Source.io Pricing",
    "url": "https://sourceio.app/pricing",
    "applicationCategory": "EducationalApplication",
    "offers": [
      {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "name": "Free Forever Plan",
        "description": "25 AI actions per day, 3 documents of up to 25 pages, all study modes and role presets."
      },
      {
        "@type": "Offer",
        "price": "9",
        "priceCurrency": "USD",
        "name": "Scholar Pass",
        "description": "200 AI actions per day, 50 audio recaps per day, 100 documents of up to 50 pages."
      }
    ]
  };

  return (
    <div data-theme="light" className="light min-h-[100dvh] bg-background text-foreground antialiased font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingSchema) }}
      />

      <LandingHeader />
      <main className="px-4 sm:px-6 pt-16">
        <PricingComparisonSection as="h1" />
        <ComparisonSection />
        <FaqSection />
      </main>
      <LandingFooter />
    </div>
  );
}
