import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PLANS } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { CONTAINER, HEADING, SECTION } from "./layout";

const FAQS = [
  {
    q: "What can I upload?",
    a: `PDFs, Word files (.docx), audio and video recordings, YouTube links and plain text. Files can be up to ${PLANS.free.uploadMb} MB on Free and ${PLANS.scholar.uploadMb} MB on Scholar Pass. Recordings can be up to 25 MB on any plan, and transcribing one uses an AI action.`,
  },
  {
    q: "How do the references work?",
    a: "When you ask a question in chat, Source.io finds the closest passages in your document and lists them under the answer, so you can read the original. Page references inside notes are written by the AI. When that page of your PDF covers the same point, the reference is highlighted and opens the passage. Check the plain ones yourself.",
  },
  {
    q: "Can I change how my notes are written?",
    a: "Yes. Choose a role such as undergraduate, researcher or teacher to set the depth and format, then adjust the sections, depth and reference style in Settings. You can switch at any time.",
  },
  {
    q: "Are my documents used to train AI models?",
    a: "Source.io does not sell your documents or train its own models on them. To create study material, text is sent to the AI providers named in the Privacy Policy. Long documents may be processed by Google Gemini, whose free tier may use inputs to improve Google's products.",
  },
  {
    q: "Can I export my work?",
    a: "Yes. Copy notes as Markdown, print them or save them as a PDF, and export flashcards to Anki. You can also download everything in your account as one file.",
  },
];

export function FaqSection() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <section id="faq" className={cn(CONTAINER, SECTION, "grid lg:grid-cols-[1fr_2fr] gap-x-12 gap-y-6 items-start")}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <h2 className={HEADING}>Questions</h2>
      <Accordion type="single" collapsible className="rounded-2xl border border-border bg-card px-5 sm:px-8 shadow-soft">
        {FAQS.map((f) => (
          <AccordionItem key={f.q} value={f.q} className="border-b border-border last:border-0">
            <AccordionTrigger className="py-5 text-left text-lg font-medium hover:no-underline">{f.q}</AccordionTrigger>
            <AccordionContent className="pb-6 text-base text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
