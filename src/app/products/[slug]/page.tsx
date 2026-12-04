import { notFound } from "next/navigation";

import { AddToCart } from "@/components/cart/add-to-cart";
import { ContentBody } from "@/components/content/content-body";
import { ContentFaq, ContentFaqSchema, ContentGallery, RelatedCards, RelatedChips } from "@/components/content/content-sections";
import { PageLeadForm } from "@/components/forms/page-lead-form";
import { EditorialHero } from "@/components/sections/editorial-page-sections";
import { Container } from "@/components/ui/container";
import { CTASection } from "@/components/ui/cta-section";
import { LazyConfigurator } from "@/components/ui/lazy-configurator";
import { ProductReviews } from "@/components/ui/product-reviews";
import { ProductTrustStrip } from "@/components/ui/product-trust-strip";
import { categories, getCategoryBySlug } from "@/data/categories";
import { getIndustriesForCategory } from "@/data/category-industries";
import { getCategoryGallery, getCategorySeoKeywords, getCategorySupportImage } from "@/data/category-page-content";
import { MIN_ORDER_QTY, formatPrice, getUnitPrice } from "@/data/pricing";
import { getProductStylesByCategory } from "@/data/product-styles";
import { getReviewsByProduct } from "@/data/reviews";
import { getPageContent } from "@/lib/content/parse";
import { buildBreadcrumbSchema, buildProductSchema, buildServiceSchema, createMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  const content = getPageContent("category", slug);
  if (!category || !content) return {};

  return createMetadata({
    title: content.meta.title,
    description: content.meta.description,
    path: `/products/${category.slug}`,
    keywords: getCategorySeoKeywords(category),
    image: category.image,
    imageAlt: `${category.name} premium packaging by ZEEPACK`,
  });
}

export default async function ProductCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  const content = getPageContent("category", slug);
  if (!category || !content) notFound();

  const { meta } = content;
  const path = `/products/${category.slug}`;
  const unitPrice = getUnitPrice(category);
  const reviews = getReviewsByProduct(category.slug);
  const styles = getProductStylesByCategory(category.slug);

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: category.name, path },
  ]);
  const serviceSchema = buildServiceSchema({ name: category.name, description: meta.description, path });
  const productSchema = buildProductSchema({
    name: category.name,
    description: meta.description,
    path,
    image: category.image,
    category: "Premium custom packaging",
    reviews: reviews.map((r) => ({ author: r.author, rating: r.rating, text: r.text, date: r.date })),
    offers: {
      // Must equal the feed's g:price — the minimum order total, not the unit rate.
      price: (unitPrice * MIN_ORDER_QTY).toFixed(2),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
    },
    additionalProperty: [
      { name: "Pricing Note", value: `From $${(unitPrice * MIN_ORDER_QTY).toFixed(2)} for the ${MIN_ORDER_QTY}-unit minimum run, i.e. $${unitPrice.toFixed(2)} per piece` },
      { name: "Material Options", value: category.materials.join(", ") },
      { name: "Finishing Options", value: category.finishes.join(", ") },
    ],
  });

  return (
    <>
      <EditorialHero
        eyebrow={meta.eyebrow}
        title={meta.h1}
        description={meta.intro}
        image={{ src: category.image, alt: meta.h1 }}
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
              id={category.slug}
              name={category.name}
              slug={category.slug}
              href={path}
              image={category.image}
              price={unitPrice}
            />
          </div>
        </Container>
      </div>

      <ProductTrustStrip fromPrice={formatPrice(unitPrice)} />

      <ProductReviews reviews={reviews} name={category.name} />

      <ContentBody content={content} />

      <section className="section-space pt-0" id="configurator">
        <Container>
          <div className="mx-auto mb-2 max-w-3xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--color-taupe)]">Build your order</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[var(--color-primary)] sm:text-4xl">
              Design Your Custom {category.name}
            </h2>
          </div>
          <LazyConfigurator initialType={category.slug} />
        </Container>
      </section>

      <ContentGallery
        images={[category.image, getCategorySupportImage(category), ...getCategoryGallery(category)]}
        name={category.name}
      />

      <RelatedCards
        title={meta.relatedTitle}
        items={styles.map((style) => ({ name: style.title, href: `/products/styles/${style.slug}`, image: style.image }))}
      />

      <RelatedChips
        title={`Industries that order ${category.name}`}
        items={getIndustriesForCategory(category.slug).map((industry) => ({
          name: industry.name,
          href: `/industries/${industry.slug}`,
        }))}
      />

      <PageLeadForm context={category.name} title={meta.formTitle} description={meta.formText || undefined} />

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }} />
    </>
  );
}
