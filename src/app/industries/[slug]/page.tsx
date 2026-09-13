import { notFound } from "next/navigation";

import { ContentBody } from "@/components/content/content-body";
import { ContentFaq, ContentFaqSchema, RelatedCards } from "@/components/content/content-sections";
import { PageLeadForm } from "@/components/forms/page-lead-form";
import { EditorialHero } from "@/components/sections/editorial-page-sections";
import { CTASection } from "@/components/ui/cta-section";
import { getCategoryBySlug } from "@/data/categories";
import { getIndustryBySlug, industries } from "@/data/industries";
import { industryPageContent } from "@/data/industry-page-content";
import { getPageContent } from "@/lib/content/parse";
import { buildBreadcrumbSchema, buildServiceSchema, createMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return industries.map((industry) => ({ slug: industry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = getIndustryBySlug(slug);
  const content = getPageContent("industry", slug);
  if (!industry || !content) return {};

  return createMetadata({
    title: content.meta.title,
    description: content.meta.description,
    path: `/industries/${industry.slug}`,
    keywords: [industry.name.toLowerCase(), ...industry.packagingFocus.map((item) => item.toLowerCase())],
    image: industry.image,
    imageAlt: `${industry.name} packaging by ZEEPACK`,
  });
}

export default async function IndustryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const industry = getIndustryBySlug(slug);
  const content = getPageContent("industry", slug);
  if (!industry || !content) notFound();

  const { meta } = content;
  const path = `/industries/${industry.slug}`;
  const recommended = (industryPageContent[slug]?.relatedCategorySlugs ?? [])
    .map((categorySlug) => getCategoryBySlug(categorySlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Industries", path: "/industries" },
    { name: industry.name, path },
  ]);
  const serviceSchema = buildServiceSchema({ name: `${industry.name} Packaging`, description: meta.description, path });

  return (
    <>
      <EditorialHero
        eyebrow={meta.eyebrow}
        title={meta.h1}
        description={meta.intro}
        image={{ src: industry.image, alt: meta.h1 }}
      />

      <ContentBody content={content} />

      <PageLeadForm context={`${industry.name} Packaging`} title={meta.formTitle} description={meta.formText || undefined} />

      <RelatedCards
        title={meta.relatedTitle}
        items={recommended.map((category) => ({
          name: category.name,
          href: `/products/${category.slug}`,
          image: category.image,
        }))}
      />

      <ContentFaq content={content} />

      <CTASection
        title={meta.ctaTitle}
        description={meta.ctaText}
        primaryLabel="Get a Quote"
        primaryHref="/quote"
        secondaryLabel="View Products"
        secondaryHref="/products"
      />

      <ContentFaqSchema content={content} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </>
  );
}
