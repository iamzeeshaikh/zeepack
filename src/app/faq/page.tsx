import { FAQAccordion } from "@/components/ui/faq-accordion";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { ContentBody } from "@/components/content/content-body";
import { ContentFaq, ContentFaqSchema } from "@/components/content/content-sections";
import { CTASection } from "@/components/ui/cta-section";
import {
  aboutFaqs,
  contactFaqs,
  homeFaqs,
  quoteFaqs,
  sustainabilityFaqs,
} from "@/data/faqs";
import { getPageContent } from "@/lib/content/parse";
import { buildFaqSchema, createMetadata } from "@/lib/seo";

const faqItems = [
  ...homeFaqs.slice(0, 4),
  ...aboutFaqs.slice(0, 3),
  ...contactFaqs.slice(0, 3),
  ...quoteFaqs.slice(0, 3),
  ...sustainabilityFaqs.slice(0, 3),
];

const content = getPageContent("page", "faq");

export const metadata = createMetadata({
  title: content?.meta.title ?? "FAQ | ZEEPACK",
  description:
    content?.meta.description ??
    "Frequently asked questions about premium custom packaging, materials, finishes, quote requests, low minimums, and packaging support from ZEEPACK.",
  path: "/faq",
});

export default function FAQPage() {
  if (content) {
    return (
      <>
        <section className="section-space pb-0">
          <Container>
            <Reveal>
              <SectionHeading as="h1" eyebrow={content.meta.eyebrow} title={content.meta.h1} description={content.meta.intro} />
            </Reveal>
          </Container>
        </section>
        <ContentBody content={content} />
        <ContentFaq content={content} />
        <CTASection
          title={content.meta.ctaTitle}
          description={content.meta.ctaText}
          primaryLabel="Get a Quote"
          primaryHref="/quote"
          secondaryLabel="Contact Us"
          secondaryHref="/contact"
        />
        <ContentFaqSchema content={content} />
      </>
    );
  }

  const faqSchema = buildFaqSchema(faqItems);

  return (
    <>
      <section className="section-space">
        <Container>
          <Reveal>
            <SectionHeading
              as="h1"
              eyebrow="FAQ"
              title="Answers to common packaging, materials, and quote questions."
              description="This page combines the questions brands most often ask while evaluating premium packaging for launches, gifting, retail, and e-commerce."
            />
          </Reveal>
          <div className="surface-card mt-10 p-7 sm:p-9">
            <FAQAccordion items={faqItems} />
          </div>
        </Container>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
    </>
  );
}
