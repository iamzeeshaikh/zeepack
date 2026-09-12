import type { MetadataRoute } from "next";

import { blogPosts } from "@/data/blog-posts";
import { footerLegalLinks, siteConfig } from "@/data/site";
import { contentRoutes, type ContentType } from "@/lib/content/routes";

/**
 * One flat sitemap with every URL on the site. Nothing here is noindexed:
 * every product, style, industry, location and guide carries its own written
 * page, so every one of them is listed.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-09-12T00:00:00.000Z");
  const priority: Record<ContentType, number> = {
    page: 0.9,
    category: 0.85,
    industry: 0.8,
    style: 0.75,
    location: 0.75,
    blog: 0.7,
  };
  const published = new Map(blogPosts.map((post) => [post.slug, new Date(post.publishedAt)]));

  const written = contentRoutes().map((route) => ({
    url: `${siteConfig.siteUrl}${route.path}`,
    lastModified: route.type === "blog" ? (published.get(route.slug) ?? lastModified) : lastModified,
    changeFrequency: (route.path === "/" ? "weekly" : "monthly") as "weekly" | "monthly",
    priority: route.path === "/" ? 1 : priority[route.type],
  }));

  const utility = ["/contact", "/quote", "/customize", "/html-sitemap", ...footerLegalLinks.map((item) => item.href)].map(
    (path) => ({
      url: `${siteConfig.siteUrl}${path}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }),
  );

  return [...written, ...utility];
}
