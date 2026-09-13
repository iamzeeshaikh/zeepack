import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ContentBlocks } from "@/components/content/content-body";
import { Container } from "@/components/ui/container";
import { FAQAccordion } from "@/components/ui/faq-accordion";
import { blogPosts, getBlogPostBySlug } from "@/data/blog-posts";
import { siteConfig } from "@/data/site";
import { getPageContent } from "@/lib/content/parse";
import { buildBreadcrumbSchema, buildFaqSchema, createMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  const content = getPageContent("blog", slug);
  if (!post || !content) return createMetadata({ title: "Not found", description: "", path: `/blog/${slug}`, noindex: true });

  return createMetadata({
    title: content.meta.title,
    description: content.meta.description,
    path: `/blog/${post.slug}`,
    image: post.image,
    imageAlt: post.imageAlt,
  });
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "long",
  day: "numeric",
});

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  const content = getPageContent("blog", slug);
  if (!post || !content) notFound();

  const { meta } = content;
  const path = `/blog/${post.slug}`;
  const related = post.relatedSlugs
    .map((s) => getBlogPostBySlug(s))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const faqs = content.faq?.items ?? [];

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: meta.h1,
    description: meta.description,
    image: new URL(post.image, siteConfig.siteUrl).toString(),
    datePublished: post.publishedAt,
    dateModified: "2026-09-12",
    author: { "@type": "Organization", name: "ZEEPACK" },
    publisher: { "@type": "Organization", name: "ZEEPACK", url: siteConfig.siteUrl },
    mainEntityOfPage: new URL(path, siteConfig.siteUrl).toString(),
  };
  const breadcrumb = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: meta.h1, path },
  ]);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      {faqs.length ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(buildFaqSchema(faqs)) }} />
      ) : null}

      <Container>
        <article className="mx-auto max-w-3xl py-16">
          <nav className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-taupe)]">
            <Link href="/blog" className="hover:text-[var(--color-cta)]">Blog</Link>
            <span className="mx-2">/</span>
            <span className="text-[var(--color-cta)]">{post.category}</span>
          </nav>

          <h1 className="mt-4 text-3xl font-bold leading-tight text-[var(--color-primary)] sm:text-4xl">{meta.h1}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-[rgba(17,17,17,0.5)]">
            <time dateTime={post.publishedAt}>{dateFormatter.format(new Date(post.publishedAt))}</time>
            <span>&middot;</span>
            <span>{post.readTime}</span>
          </div>

          <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl">
            <Image src={post.image} alt={post.imageAlt} fill sizes="(max-width: 768px) 100vw, 768px" className="object-cover" priority />
          </div>

          <p className="mt-8 text-lg leading-8 text-[var(--color-primary)]">{meta.intro}</p>

          <div className="mt-10">
            <ContentBlocks content={content} />
          </div>

          {content.faq && faqs.length ? (
            <section className="mt-16">
              <h2 className="text-2xl font-bold text-[var(--color-primary)]">{content.faq.heading}</h2>
              <div className="mt-6">
                <FAQAccordion items={faqs} />
              </div>
            </section>
          ) : null}

          <div className="mt-14 rounded-2xl bg-[var(--color-shell)] p-8 text-center">
            <p className="text-lg font-semibold text-[var(--color-primary)]">{meta.ctaTitle}</p>
            <Link
              href="/quote"
              className="mt-5 inline-block rounded-full bg-[var(--color-cta)] px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_rgba(207,74,38,0.28)]"
            >
              Get a Free Quote
            </Link>
          </div>

          {related.length ? (
            <section className="mt-14">
              <h2 className="text-xl font-bold text-[var(--color-primary)]">{meta.relatedTitle}</h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/blog/${r.slug}`}
                    className="rounded-2xl border border-[rgba(17,17,17,0.08)] bg-white p-5 transition hover:border-[var(--color-cta)]"
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-cta)]">{r.category}</span>
                    <p className="mt-2 font-semibold text-[var(--color-primary)]">{getPageContent("blog", r.slug)?.meta.h1 ?? r.title}</p>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </article>
      </Container>
    </>
  );
}
