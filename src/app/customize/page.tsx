import { Suspense } from "react";

import { ContentBody } from "@/components/content/content-body";
import { ContentFaq, ContentFaqSchema } from "@/components/content/content-sections";
import { CTASection } from "@/components/ui/cta-section";
import { PackagingConfigurator } from "@/components/ui/packaging-configurator";
import { requirePageContent } from "@/lib/content/parse";
import { buildBreadcrumbSchema, createMetadata } from "@/lib/seo";

const content = requirePageContent("page", "customize");

export const metadata = createMetadata({
  title: content.meta.title,
  description: content.meta.description,
  path: "/customize",
  keywords: [
    "custom packaging configurator",
    "packaging quote tool",
    "design your box",
    "custom box builder",
    "packaging options",
  ],
});

const breadcrumbSchema = buildBreadcrumbSchema([
  { name: "Home", path: "/" },
  { name: "Customize", path: "/customize" },
]);

export default function CustomizePage() {
  const { meta } = content;
  return (
    <>
      <div className="border-b border-[rgba(17,17,17,0.07)] bg-white py-10 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--color-taupe)]">
          {meta.eyebrow}
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[var(--color-primary)] sm:text-4xl">
          {meta.h1}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[var(--color-muted)]">{meta.intro}</p>
      </div>

      <Suspense>
        <PackagingConfigurator />
      </Suspense>

      {/* The guide sits below the tool so buyers who know what they want start clicking at once. */}
      <ContentBody content={content} className="border-t border-[rgba(17,17,17,0.07)]" />
      <ContentFaq content={content} />
      <CTASection
        title={meta.ctaTitle}
        description={meta.ctaText}
        primaryLabel="Get a Quote"
        primaryHref="/quote"
        secondaryLabel="Contact Us"
        secondaryHref="/contact"
      />

      <ContentFaqSchema content={content} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
    </>
  );
}
