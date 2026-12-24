import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const softwareSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://sourceio.app/#organization",
        "name": "Source.io",
        "url": "https://sourceio.app",
        "logo": "https://sourceio.app/favicon.png",
        "description": "Study tools that work from your own documents."
      },
      {
        "@type": "WebSite",
        "@id": "https://sourceio.app/#website",
        "url": "https://sourceio.app",
        "name": "Source.io",
        "publisher": {
          "@id": "https://sourceio.app/#organization"
        }
      },
      {
        "@type": "WebApplication",
        "@id": "https://sourceio.app/#webapp",
        "name": "Source.io",
        "url": "https://sourceio.app",
        "description": "Turn PDFs, recordings and videos into study notes, flashcards, quizzes and podcasts, with chat answers that show the source passages they used.",
        "applicationCategory": "EducationalApplication",
        "operatingSystem": "All modern web browsers",
        "offers": [
          {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD",
            "name": "Free Forever Plan"
          },
          {
            "@type": "Offer",
            "price": "9",
            "priceCurrency": "USD",
            "name": "Scholar Pass"
          }
        ],
        "featureList": [
          "Study notes from PDFs, Word files, recordings, YouTube links and text",
          "Flashcards on a five-box review schedule, with Anki export",
          "Quizzes with an explanation for every answer",
          "Two-host podcast with script",
          "Chat that lists the source passages behind each answer",
          "Maths rendering with KaTeX",
          "Settings for students, researchers, teachers and self-learners"
        ]
      }
    ]
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />
      <LandingPage />
    </>
  );
}
