import { ContentBody } from "@/components/content/content-body";
import { ContentFaq, ContentFaqSchema } from "@/components/content/content-sections";
import { PageLeadForm } from "@/components/forms/page-lead-form";
import { EditorialHero } from "@/components/sections/editorial-page-sections";
import { ProductsExplorer } from "@/components/sections/products-explorer";
import { Container } from "@/components/ui/container";
import { CTASection } from "@/components/ui/cta-section";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { categories } from "@/data/categories";
import { requirePageContent } from "@/lib/content/parse";
import { createMetadata } from "@/lib/seo";

const content = requirePageContent("page", "products");

export const metadata = createMetadata({
  title: content.meta.title,
  description: content.meta.description,
  path: "/products",
  keywords: [
    "premium packaging products",
    "rigid boxes",
    "mailer boxes",
    "cosmetic packaging",
    "paper bags packaging",
  ],
});

export default function ProductsPage() {
  return (
    <>
      <EditorialHero
        eyebrow={content.meta.eyebrow}
        title={content.meta.h1}
        description={content.meta.intro}
        image={{
          src: "/images/zee/product-rigid-box.jpg",
          alt: "Premium packaging collection by ZEEPACK.",
        }}
      />

      <section className="section-space">
        <Container>
          <Reveal>
            <SectionHeading
              eyebrow="Browse Collection"
              title="Find the packaging direction that matches your product and use case."
              description="Browse by structure, use case, or industry to narrow the collection toward the formats that make the most sense for your brand."
            />
          </Reveal>
          <div className="mt-10">
            <ProductsExplorer categories={categories} />
          </div>
        </Container>
      </section>

      <ContentBody content={content} className="pt-0" />

      <PageLeadForm
        title="Get a Custom Packaging Quote"
        description="Tell us your product, quantity, and finish direction — we'll respond within 24 hours with options and pricing."
      />

      <ContentFaq content={content} />

      <CTASection
        title={content.meta.ctaTitle}
        description={content.meta.ctaText}
        primaryLabel="Get a Quote"
        primaryHref="/quote"
        secondaryLabel="Customize Your Box"
        secondaryHref="/customize"
      />

      <ContentFaqSchema content={content} />
    </>
  );
}
