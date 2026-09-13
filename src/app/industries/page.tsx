import { ContentBody } from "@/components/content/content-body";
import { ContentFaq, ContentFaqSchema } from "@/components/content/content-sections";
import { PageLeadForm } from "@/components/forms/page-lead-form";
import { EditorialHero } from "@/components/sections/editorial-page-sections";
import { Container } from "@/components/ui/container";
import { CTASection } from "@/components/ui/cta-section";
import { IndustryCard } from "@/components/ui/industry-card";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { industries } from "@/data/industries";
import { requirePageContent } from "@/lib/content/parse";
import { createMetadata } from "@/lib/seo";

const content = requirePageContent("page", "industries");

export const metadata = createMetadata({
  title: content.meta.title,
  description: content.meta.description,
  path: "/industries",
  keywords: [
    "cosmetic packaging",
    "candle packaging",
    "jewelry packaging",
    "ecommerce packaging",
    "fashion packaging",
  ],
});

export default function IndustriesPage() {
  return (
    <>
      <EditorialHero
        eyebrow={content.meta.eyebrow}
        title={content.meta.h1}
        description={content.meta.intro}
        image={{
          src: "/images/zee/cosmetic-serum-box.jpg",
          alt: "Industry-focused premium packaging by ZEEPACK.",
        }}
      />

      <section className="section-space">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Industry Solutions"
              title="Explore packaging priorities by product category."
              description="Each industry page focuses on the packaging systems, materials, finishes, and support layers that most often matter for that category."
            />
          </Reveal>
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {industries.map((industry, index) => (
              <Reveal key={industry.slug} delay={index * 0.05}>
                <IndustryCard
                  name={industry.name}
                  description={industry.description}
                  image={industry.image}
                  href={`/industries/${industry.slug}`}
                />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <ContentBody content={content} className="pt-0" />

      <PageLeadForm
        title="Get a Quote for Your Industry"
        description="Tell us your product category, quantity, and packaging goals — we'll respond within 24 hours."
      />

      <ContentFaq content={content} />

      <CTASection
        title={content.meta.ctaTitle}
        description={content.meta.ctaText}
        primaryLabel="Start a Quote"
        primaryHref="/quote"
        secondaryLabel="Customize Your Box"
        secondaryHref="/customize"
      />

      <ContentFaqSchema content={content} />
    </>
  );
}
