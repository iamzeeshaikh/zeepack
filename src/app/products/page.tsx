import { categories } from "@/data/categories";
import { createMetadata } from "@/lib/seo";
import { getPageContent } from "@/lib/content/parse";
import { ContentBody } from "@/components/content/content-body";
import { ContentFaq, ContentFaqSchema } from "@/components/content/content-sections";
import { EditorialHero } from "@/components/sections/editorial-page-sections";
import { ProductsExplorer } from "@/components/sections/products-explorer";
import { CTASection } from "@/components/ui/cta-section";
import { PageLeadForm } from "@/components/forms/page-lead-form";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";

const content = getPageContent("page", "products");

export const metadata = createMetadata({
  title: content?.meta.title ?? "Packaging Products & Formats | ZEEPACK",
  description:
    content?.meta.description ??
    "Explore premium packaging formats from ZEEPACK including rigid boxes, mailers, cartons, cosmetic packaging, perfume boxes, jewelry boxes, tissue paper, sleeves, inserts, and paper bags.",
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
        eyebrow={content?.meta.eyebrow ?? "Product Collection"}
        title={content?.meta.h1 ?? "Every Format, From Rigid Boxes to Tissue Paper"}
        description={
          content?.meta.intro ??
          "Boxes, supporting layers, and sustainable stocks — each category lists its sizes, materials, finishes, and starting price, so you can compare formats before you ask for a quote."
        }
        image={{
          src: "/images/zee/product-rigid-box.jpg",
          alt: "Premium packaging collection by ZEEPACK.",
        }}
        highlights={content ? [] : ["Boxes", "Accessories", "Sustainable options", "Low minimums"]}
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

      {content ? <ContentBody content={content} className="pt-0" /> : null}

      <PageLeadForm
        title="Get a Custom Packaging Quote"
        description="Tell us your product, quantity, and finish direction — we'll respond within 24 hours with options and pricing."
      />

      {content ? <ContentFaq content={content} /> : null}

      <CTASection
        title={content?.meta.ctaTitle ?? "Need help choosing the right packaging format?"}
        description={
          content?.meta.ctaText ??
          "If you are deciding between rigid boxes, cartons, mailers, or supporting layers, we can help shape the most suitable route before production details are finalized."
        }
        primaryLabel="Get a Quote"
        primaryHref="/quote"
        secondaryLabel="Customize Your Box"
        secondaryHref="/customize"
      />

      {content ? <ContentFaqSchema content={content} /> : null}
    </>
  );
}
