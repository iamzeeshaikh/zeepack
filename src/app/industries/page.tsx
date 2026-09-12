import { industries } from "@/data/industries";
import { createMetadata } from "@/lib/seo";
import { getPageContent } from "@/lib/content/parse";
import { ContentBody } from "@/components/content/content-body";
import { ContentFaq, ContentFaqSchema } from "@/components/content/content-sections";
import { EditorialHero } from "@/components/sections/editorial-page-sections";
import { CTASection } from "@/components/ui/cta-section";
import { PageLeadForm } from "@/components/forms/page-lead-form";
import { Container } from "@/components/ui/container";
import { IndustryCard } from "@/components/ui/industry-card";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

const content = getPageContent("page", "industries");

export const metadata = createMetadata({
  title: content?.meta.title ?? "Packaging by Industry | ZEEPACK",
  description:
    content?.meta.description ??
    "See how ZEEPACK approaches premium packaging for cosmetics, candles, fashion, jewelry, food, and e-commerce brands.",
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
        eyebrow={content?.meta.eyebrow ?? "Industries"}
        title={content?.meta.h1 ?? "Packaging That Fits How Your Category Sells"}
        description={
          content?.meta.intro ??
          "A candle jar ships differently than a serum bottle. Each industry page covers the formats, board choices, and finishes that hold up for that shelf, that courier journey, and that customer."
        }
        image={{
          src: "/images/zee/cosmetic-serum-box.jpg",
          alt: "Industry-focused premium packaging by ZEEPACK.",
        }}
        highlights={content ? [] : ["Cosmetics", "Candles", "Jewelry", "E-commerce"]}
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

      {content ? <ContentBody content={content} className="pt-0" /> : null}

      <PageLeadForm
        title="Get a Quote for Your Industry"
        description="Tell us your product category, quantity, and packaging goals — we'll respond within 24 hours."
      />

      {content ? <ContentFaq content={content} /> : null}

      <CTASection
        title={content?.meta.ctaTitle ?? "Need packaging designed around your exact industry context?"}
        description={
          content?.meta.ctaText ??
          "If the product category, launch channel, or retail environment is shaping the packaging decision, we can help narrow the right route."
        }
        primaryLabel="Start a Quote"
        primaryHref="/quote"
        secondaryLabel="Customize Your Box"
        secondaryHref="/customize"
      />

      {content ? <ContentFaqSchema content={content} /> : null}
    </>
  );
}
