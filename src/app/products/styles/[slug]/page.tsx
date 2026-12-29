import { notFound } from "next/navigation";

import { AddToCart } from "@/components/cart/add-to-cart";
import { ContentBody } from "@/components/content/content-body";
import { ContentFaq, ContentFaqSchema, ContentGallery, RelatedCards } from "@/components/content/content-sections";
import { EditorialHero } from "@/components/sections/editorial-page-sections";
import { Container } from "@/components/ui/container";
import { LazyConfigurator } from "@/components/ui/lazy-configurator";
import { CTASection } from "@/components/ui/cta-section";
import { ProductTrustStrip } from "@/components/ui/product-trust-strip";
import { MIN_ORDER_QTY, formatPrice, getUnitPrice } from "@/data/pricing";
import {
  getCategoryForStyle,
  getProductStyleBySlug,
  getRelatedProductStyles,
  liveProductStyles,
} from "@/data/product-styles";
import { getPageContent } from "@/lib/content/parse";
import { buildBreadcrumbSchema, buildProductSchema, buildServiceSchema, createMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return liveProductStyles.map((style) => ({ slug: style.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const style = getProductStyleBySlug(slug);
  const content = getPageContent("style", slug);
  if (!style || !content) return {};

  return createMetadata({
    title: content.meta.title,
    description: content.meta.description,
    path: `/products/styles/${style.slug}`,
    keywords: [style.title.toLowerCase(), ...style.useCases.map((item) => item.toLowerCase())],
    image: style.image,
    imageAlt: `${style.title} by ZEEPACK`,
  });
}

export default async function ProductStylePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const style = getProductStyleBySlug(slug);
  const content = getPageContent("style", slug);
  if (!style || !content) notFound();

  const category = getCategoryForStyle(style);
  if (!category) notFound();

  const { meta } = content;
  const path = `/products/styles/${style.slug}`;
  const unitPrice = getUnitPrice({ slug: style.slug, title: style.title, materials: style.materialOptions });
  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: category.name, path: `/products/${category.slug}` },
    { name: style.title, path },
  ]);
  const serviceSchema = buildServiceSchema({ name: style.title, description: meta.description, path });
  const productSchema = buildProductSchema({
    name: style.title,
    description: meta.description,
    path,
    image: style.image,
    category: `${category.name} style`,
    offers: {
      // Must equal the feed's g:price — the minimum order total, not the unit rate.
      price: (unitPrice * MIN_ORDER_QTY).toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    additionalProperty: [
      { name: "Pricing Note", value: `From $${(unitPrice * MIN_ORDER_QTY).toFixed(2)} for the ${MIN_ORDER_QTY}-unit minimum run, i.e. $${unitPrice.toFixed(2)} per piece` },
      { name: "Use Cases", value: style.useCases.join(", ") },
      { name: "Materials", value: style.materialOptions.join(", ") },
      { name: "Finishes", value: style.finishOptions.join(", ") },
    ],
  });

  return (
    <>
      <EditorialHero
        eyebrow={meta.eyebrow}
        title={meta.h1}
        description={meta.intro}
        image={{ src: style.image, alt: meta.h1 }}
        primaryLabel="Customize Your Box"
        primaryHref={`/customize?type=${category.slug}`}
        secondaryLabel="Get a Quote"
        secondaryHref="/quote"
      />

      {/* Buyable price + cart — matches the Merchant Center feed price */}
      <div className="border-b border-[var(--color-border)] bg-[var(--color-shell)]">
        <Container>
          <div className="py-8">
            <AddToCart
              id={`style-${style.slug}`}
              name={style.title}
              slug={style.slug}
              href={path}
              image={style.image}
              price={unitPrice}
            />
          </div>
        </Container>
      </div>

      <ProductTrustStrip fromPrice={formatPrice(unitPrice)} />

      <ContentBody content={content} />

      <section className="section-space pt-0" id="configurator">
        <Container>
          <div className="mx-auto mb-2 max-w-3xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--color-taupe)]">Build your order</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--color-primary)] sm:text-4xl">
              Design Your Custom {style.title}
            </h2>
          </div>
          <LazyConfigurator initialType={style.categorySlug} />
        </Container>
      </section>

      <ContentGallery images={[style.image, style.fallbackImage, ...style.galleryImages]} name={style.title} />

      <RelatedCards
        title={meta.relatedTitle}
        items={getRelatedProductStyles(style).map((item) => ({
          name: item.title,
          href: `/products/styles/${item.slug}`,
          image: item.image,
        }))}
      />

      <ContentFaq content={content} />

      <CTASection
        title={meta.ctaTitle}
        description={meta.ctaText}
        primaryLabel="Get a Quote"
        primaryHref="/quote"
        secondaryLabel="Customize Your Box"
        secondaryHref={`/customize?type=${category.slug}`}
      />

      <ContentFaqSchema content={content} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
    </>
  );
}
