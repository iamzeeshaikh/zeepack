import { blogPosts } from "@/data/blog-posts";
import { categories } from "@/data/categories";
import { industries } from "@/data/industries";
import { allLocations } from "@/data/locations";
import { getCategoryForStyle, liveProductStyles } from "@/data/product-styles";

/**
 * Every URL that carries written copy, derived from the data files so a new
 * product, industry or city cannot exist without the content checker asking
 * for its page. The folder under content/pages is the type.
 */
export type ContentType = "page" | "category" | "style" | "industry" | "location" | "blog";

export type ContentRoute = {
  type: ContentType;
  slug: string;
  path: string;
  /** Human name of what the page is about. */
  name: string;
  /**
   * Words that name the page's subject. The checker masks them when hunting
   * for templated headings, so "Why drawer boxes suit jewelry" and "Why
   * magnetic boxes suit jewelry" are caught as the same sentence.
   */
  subject: string[];
};

/** Hub and information pages that carry written content. */
export const hubPages: Array<{ slug: string; path: string; name: string }> = [
  { slug: "home", path: "/", name: "Custom packaging" },
  { slug: "about", path: "/about", name: "About ZEEPACK" },
  { slug: "faq", path: "/faq", name: "Packaging FAQ" },
  { slug: "sustainability", path: "/sustainability", name: "Sustainable packaging" },
  { slug: "custom-packaging-usa", path: "/custom-packaging-usa", name: "Custom packaging USA" },
  { slug: "products", path: "/products", name: "Packaging products" },
  { slug: "industries", path: "/industries", name: "Industries" },
  { slug: "blog", path: "/blog", name: "Packaging blog" },
  { slug: "customize", path: "/customize", name: "Design Your Custom Box" },
  { slug: "contact", path: "/contact", name: "Contact ZEEPACK" },
  { slug: "quote", path: "/quote", name: "Packaging quote" },
];

/** Routes that exist but carry legal text or navigation — valid link targets only. */
const utilityPaths = [
  "/shipping-policy",
  "/refund-returns-policy",
  "/privacy-policy",
  "/terms-conditions",
  "/html-sitemap",
];

const STOP = new Set(["and", "the", "for", "of", "with", "in", "to", "a", "an", "&", "or"]);

function words(...parts: string[]): string[] {
  const out = new Set<string>();
  for (const part of parts) {
    for (const word of part.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").split(/[\s-]+/)) {
      if (word && !STOP.has(word)) out.add(word);
    }
  }
  return [...out];
}

let cached: ContentRoute[] | null = null;

export function contentRoutes(): ContentRoute[] {
  if (cached) return cached;

  const routes: ContentRoute[] = [];

  for (const hub of hubPages) {
    routes.push({ type: "page", slug: hub.slug, path: hub.path, name: hub.name, subject: [] });
  }
  for (const category of categories) {
    routes.push({
      type: "category",
      slug: category.slug,
      path: `/products/${category.slug}`,
      name: category.name,
      subject: words(category.name, category.slug),
    });
  }
  for (const style of liveProductStyles) {
    const category = getCategoryForStyle(style);
    routes.push({
      type: "style",
      slug: style.slug,
      path: `/products/styles/${style.slug}`,
      name: style.title,
      subject: words(style.title, category?.name ?? "", style.slug),
    });
  }
  for (const industry of industries) {
    routes.push({
      type: "industry",
      slug: industry.slug,
      path: `/industries/${industry.slug}`,
      name: industry.name,
      subject: words(industry.name, industry.slug),
    });
  }
  for (const location of allLocations) {
    routes.push({
      type: "location",
      slug: location.slug,
      path: `/${location.slug}`,
      name: location.type === "city" ? `${location.name}, ${location.stateAbbr}` : location.name,
      subject: words(location.name, location.stateName),
    });
  }
  for (const post of blogPosts) {
    routes.push({ type: "blog", slug: post.slug, path: `/blog/${post.slug}`, name: post.title, subject: [] });
  }

  cached = routes;
  return routes;
}

/** Every internal path a content file may link to. */
export function linkTargets(): Set<string> {
  return new Set([...contentRoutes().map((route) => route.path), ...utilityPaths]);
}
