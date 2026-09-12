import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { ContentBody } from "@/components/content/content-body";
import { EditorialHero } from "@/components/sections/editorial-page-sections";
import { CTASection } from "@/components/ui/cta-section";
import { Container } from "@/components/ui/container";
import { FAQAccordion } from "@/components/ui/faq-accordion";
import { ProductGallery } from "@/components/ui/product-gallery";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import type { PageContent } from "@/lib/content/parse";
import { buildFaqSchema } from "@/lib/seo";

/** The page's own FAQ — heading and questions both come from its content file. */
export function ContentFaq({ content }: { content: PageContent }) {
  if (!content.faq?.items.length) return null;

  return (
    <section className="section-space">
      <Container>
        <Reveal>
          <SectionHeading title={content.faq.heading} />
        </Reveal>
        <div className="mt-10 max-w-4xl">
          <FAQAccordion items={content.faq.items} />
        </div>
      </Container>
    </section>
  );
}

export function ContentFaqSchema({ content }: { content: PageContent }) {
  if (!content.faq?.items.length) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqSchema(content.faq.items)) }}
    />
  );
}

/** Product imagery with no heading of its own; the copy above already introduces it. */
export function ContentGallery({ images, name }: { images: string[]; name: string }) {
  return (
    <section className="section-space pt-0">
      <Container>
        <Reveal>
          <ProductGallery images={images} name={name} />
        </Reveal>
      </Container>
    </section>
  );
}

type RelatedItem = { name: string; href: string; image?: string };

/** Navigation to neighboring pages, under a heading the content file writes. */
export function RelatedCards({ title, items }: { title: string; items: RelatedItem[] }) {
  if (!items.length) return null;

  return (
    <section className="section-space bg-[linear-gradient(180deg,rgba(248,245,239,0.72),rgba(255,255,255,0.92))]">
      <Container>
        <Reveal>
          <SectionHeading title={title} />
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group surface-card flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(17,17,17,0.08)]"
            >
              {item.image ? (
                <span className="relative block h-16 w-20 shrink-0 overflow-hidden rounded-[14px] bg-[var(--color-shell)]">
                  <Image src={item.image} alt="" fill sizes="80px" className="object-cover" />
                </span>
              ) : null}
              <span className="font-semibold leading-snug text-[var(--color-primary)] transition-colors group-hover:text-[var(--color-cta)]">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

/** Compact variant for location pages, where the neighbors have no imagery. */
export function RelatedChips({ title, items }: { title: string; items: RelatedItem[] }) {
  if (!items.length) return null;

  return (
    <section className="section-space pt-0">
      <Container>
        <Reveal>
          <SectionHeading title={title} />
        </Reveal>
        <div className="mt-8 flex flex-wrap gap-3">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center rounded-full border border-[var(--color-shell)] bg-white px-5 py-2.5 text-sm font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-shell)]"
            >
              {item.name}
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}

/**
 * Layout for a hub or information page whose copy is written: hero, the
 * page's own body, any navigation it needs (children), its FAQ and closing band.
 */
export function WrittenPage({ content, image, children }: { content: PageContent; image: string; children?: ReactNode }) {
  const { meta } = content;
  return (
    <>
      <EditorialHero eyebrow={meta.eyebrow} title={meta.h1} description={meta.intro} image={{ src: image, alt: meta.h1 }} />
      <ContentBody content={content} />
      {children}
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
    </>
  );
}
