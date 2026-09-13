import { notFound } from "next/navigation";

import { ContentBody } from "@/components/content/content-body";
import { ContentFaq, ContentFaqSchema, RelatedChips } from "@/components/content/content-sections";
import { EditorialHero } from "@/components/sections/editorial-page-sections";
import { CTASection } from "@/components/ui/cta-section";
import { getLocationBySlug, locationSlugs } from "@/data/locations";
import { getPageContent } from "@/lib/content/parse";
import { buildBreadcrumbSchema, buildServiceSchema, createMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return locationSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const location = getLocationBySlug(slug);
  const content = getPageContent("location", slug);
  if (!location || !content) return {};

  const name = location.name.toLowerCase();
  return createMetadata({
    title: content.meta.title,
    description: content.meta.description,
    path: `/${slug}`,
    keywords: [`custom packaging ${name}`, `custom boxes ${name}`, `${name} packaging`],
    image: location.heroImage,
    imageAlt: `Custom packaging in ${location.name} by ZEEPACK`,
  });
}

export default async function LocationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const location = getLocationBySlug(slug);
  const content = getPageContent("location", slug);
  if (!location || !content) notFound();

  const { meta } = content;
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    ...(location.type === "city"
      ? [
          { name: `${location.stateName} Packaging`, path: `/${location.stateSlug}` },
          { name: location.name, path: `/${slug}` },
        ]
      : [{ name: `${location.name} Packaging`, path: `/${slug}` }]),
  ]);
  const serviceSchema = buildServiceSchema({ name: meta.h1, description: meta.description, path: `/${slug}` });

  const nearby =
    location.type === "city"
      ? [
          { name: location.stateName, href: `/${location.stateSlug}` },
          ...location.topCities.filter((city) => city.slug !== slug).map((city) => ({ name: city.name, href: `/${city.slug}` })),
        ]
      : location.topCities.map((city) => ({ name: city.name, href: `/${city.slug}` }));

  return (
    <>
      <EditorialHero
        eyebrow={meta.eyebrow}
        title={meta.h1}
        description={meta.intro}
        image={{ src: location.heroImage, alt: meta.h1 }}
      />

      <ContentBody content={content} />

      <RelatedChips title={meta.relatedTitle} items={[...nearby, { name: "All US locations", href: "/custom-packaging-usa" }]} />

      <ContentFaq content={content} />

      <CTASection
        title={meta.ctaTitle}
        description={meta.ctaText}
        primaryLabel="Get a Quote"
        primaryHref="/quote"
        secondaryLabel="Customize Your Box"
        secondaryHref="/customize"
      />

      <ContentFaqSchema content={content} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </>
  );
}
