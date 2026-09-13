import { ContentBody } from "@/components/content/content-body";
import { ContentFaq, ContentFaqSchema } from "@/components/content/content-sections";
import { Container } from "@/components/ui/container";
import { CTASection } from "@/components/ui/cta-section";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { requirePageContent } from "@/lib/content/parse";
import { createMetadata } from "@/lib/seo";

const content = requirePageContent("page", "faq");

export const metadata = createMetadata({
  title: content.meta.title,
  description: content.meta.description,
  path: "/faq",
});

export default function FAQPage() {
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
