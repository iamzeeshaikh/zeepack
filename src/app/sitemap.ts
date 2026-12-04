import type { MetadataRoute } from "next";

import { blogPosts } from "@/data/blog-posts";
import lastmodData from "@/data/lastmod.json";
import { footerLegalLinks, siteConfig } from "@/data/site";
import { contentRoutes, type ContentRoute, type ContentType } from "@/lib/content/routes";

/**
 * One flat sitemap with every URL on the site. Nothing here is noindexed:
 * every product, style, industry, location and guide carries its own written
 * page, so every one of them is listed.
 *
 * lastModified is the date the page itself last changed: the later of its
 * content file (content/pages/<type>/<slug>.md) and its own route template
 * (src/app/.../page.tsx), from git via scripts/build-lastmod.mjs, which writes
 * src/data/lastmod.json. Shared header/footer/analytics commits do not move
 * it. Re-run that script and commit the JSON after changing pages.
 */
const FILE_DATES: Record<string, string> = lastmodData.files;

// The 2026-08-02 noindex on style and location pages (730bfaf) was lifted on
// 2026-09-12 (1007636). Every page that carried it changed that day.
const NOINDEX_LIFTED = "2026-09-12";

const TEMPLATE: Record<Exclude<ContentType, "page">, string> = {
  category: "src/app/products/[slug]/page.tsx",
  style: "src/app/products/styles/[slug]/page.tsx",
  industry: "src/app/industries/[slug]/page.tsx",
  location: "src/app/[slug]/page.tsx",
  blog: "src/app/blog/[slug]/page.tsx",
};

const appPage = (path: string) => (path === "/" ? "src/app/page.tsx" : `src/app${path}/page.tsx`);

function latest(...dates: Array<string | undefined>): Date {
  const known = dates.filter((d): d is string => Boolean(d)).sort();
  // A source git has never seen is new, so it changed today.
  return known.length ? new Date(`${known[known.length - 1]}T00:00:00.000Z`) : new Date();
}

function routeDate(route: ContentRoute, published?: string): Date {
  const content = FILE_DATES[`content/pages/${route.type}/${route.slug}.md`];
  const ownTemplate = FILE_DATES[appPage(route.path)];
  const template = route.type === "page" ? ownTemplate : (ownTemplate ?? FILE_DATES[TEMPLATE[route.type]]);
  if (!content) return new Date();
  const floor = route.type === "style" || route.type === "location" ? NOINDEX_LIFTED : undefined;
  return latest(content, template, floor, published);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const priority: Record<ContentType, number> = {
    page: 0.9,
    category: 0.85,
    industry: 0.8,
    style: 0.75,
    location: 0.75,
    blog: 0.7,
  };
  const published = new Map(blogPosts.map((post) => [post.slug, post.publishedAt.slice(0, 10)]));

  const written = contentRoutes().map((route) => ({
    url: `${siteConfig.siteUrl}${route.path}`,
    lastModified: routeDate(route, route.type === "blog" ? published.get(route.slug) : undefined),
    changeFrequency: (route.path === "/" ? "weekly" : "monthly") as "weekly" | "monthly",
    priority: route.path === "/" ? 1 : priority[route.type],
  }));

  const utility = ["/html-sitemap", ...footerLegalLinks.map((item) => item.href)].map(
    (path) => ({
      url: `${siteConfig.siteUrl}${path}`,
      lastModified: latest(
        FILE_DATES[appPage(path)],
        // The HTML sitemap lists every route, so it changes with the route list.
        path === "/html-sitemap" ? FILE_DATES["src/lib/content/routes.ts"] : undefined,
      ),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }),
  );

  return [...written, ...utility];
}
