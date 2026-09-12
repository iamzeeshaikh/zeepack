/**
 * Writes one JSON brief per content page to content/_briefs/<type>/<slug>.json:
 * the page's data, the Search Console queries it has been shown for, and the
 * internal pages most worth linking to. Writers read the brief, not the data
 * files. Briefs are generated, so they are gitignored.
 *
 *   GSC_JSON=/path/to/page_query.json npx tsx scripts/export-briefs.ts
 *
 * GSC_JSON is the output of `gsc.mjs query <site> <start> <end> page,query`.
 */
import fs from "node:fs";
import path from "node:path";

import { blogPosts } from "@/data/blog-posts";
import { categories, getCategoryBySlug } from "@/data/categories";
import { industries } from "@/data/industries";
import { industryPageContent } from "@/data/industry-page-content";
import { localContentBySlug } from "@/data/local-content";
import { allLocations } from "@/data/locations";
import { getUnitPrice } from "@/data/pricing";
import { getCategoryForStyle, getProductStylesByCategory, productStyles } from "@/data/product-styles";
import { contentRoutes, linkTargets } from "@/lib/content/routes";

const OUT = path.join(process.cwd(), "content", "_briefs");
const SITE = "https://zeepack.co";

type Query = { query: string; impressions: number; position: number };
const queriesByPath = new Map<string, Query[]>();
if (process.env.GSC_JSON && fs.existsSync(process.env.GSC_JSON)) {
  const rows = JSON.parse(fs.readFileSync(process.env.GSC_JSON, "utf8")) as Array<{
    keys: [string, string];
    impressions: number;
    position: number;
  }>;
  for (const row of rows) {
    const pagePath = row.keys[0].replace(SITE, "") || "/";
    const list = queriesByPath.get(pagePath) ?? [];
    list.push({ query: row.keys[1], impressions: row.impressions, position: Math.round(row.position) });
    queriesByPath.set(pagePath, list);
  }
}
const topQueries = (pagePath: string) =>
  (queriesByPath.get(pagePath) ?? []).sort((a, b) => b.impressions - a.impressions).slice(0, 20);

const industrySlugs = new Set(industries.map((industry) => industry.slug));
const categoryPath = (slug: string) => `/products/${slug}`;

function write(type: string, slug: string, brief: unknown) {
  const dir = path.join(OUT, type);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${slug}.json`), JSON.stringify(brief, null, 2));
}

const routes = contentRoutes();
const routeName = new Map(routes.map((route) => [route.path, route.name]));
const described = (paths: string[]) =>
  [...new Set(paths)].filter((p) => routeName.has(p)).map((p) => ({ path: p, name: routeName.get(p) }));

for (const style of productStyles) {
  const category = getCategoryForStyle(style)!;
  const siblings = getProductStylesByCategory(category.slug).filter((item) => item.slug !== style.slug);
  const pagePath = `/products/styles/${style.slug}`;
  write("style", style.slug, {
    path: pagePath,
    name: style.title,
    category: { name: category.name, path: categoryPath(category.slug), materials: category.materials, finishes: category.finishes },
    startingPricePerPiece: getUnitPrice({ slug: style.slug, title: style.title, materials: style.materialOptions }).toFixed(2),
    data: {
      description: style.description,
      badge: style.badge,
      useCases: style.useCases,
      materialOptions: style.materialOptions,
      finishOptions: style.finishOptions,
      keyHighlights: style.keyHighlights,
      oldOverview: style.overview,
      oldDimensionsCopy: style.dimensionsCopy,
    },
    siblingStyles: siblings.map((item) => ({ name: item.title, path: `/products/styles/${item.slug}` })),
    gscQueries: topQueries(pagePath),
    suggestedLinks: described([
      categoryPath(category.slug),
      ...siblings.slice(0, 6).map((item) => `/products/styles/${item.slug}`),
      ...style.relatedProducts.map(categoryPath),
      "/customize",
      "/quote",
    ]),
  });
}

for (const category of categories) {
  const styles = getProductStylesByCategory(category.slug);
  const pagePath = categoryPath(category.slug);
  write("category", category.slug, {
    path: pagePath,
    name: category.name,
    startingPricePerPiece: getUnitPrice(category).toFixed(2),
    data: {
      shortDescription: category.shortDescription,
      intro: category.intro,
      keyFeatures: category.keyFeatures,
      materials: category.materials,
      finishes: category.finishes,
      variants: category.variants,
      industries: category.industries,
    },
    styles: styles.map((style) => ({ name: style.title, path: `/products/styles/${style.slug}` })),
    gscQueries: topQueries(pagePath),
    suggestedLinks: described([
      ...styles.map((style) => `/products/styles/${style.slug}`),
      ...categories.filter((c) => c.slug !== category.slug).slice(0, 8).map((c) => categoryPath(c.slug)),
      "/customize",
      "/sustainability",
    ]),
  });
}

for (const industry of industries) {
  const pageContent = industryPageContent[industry.slug];
  const pagePath = `/industries/${industry.slug}`;
  write("industry", industry.slug, {
    path: pagePath,
    name: industry.name,
    data: {
      description: industry.description,
      highlights: industry.highlights,
      packagingFocus: industry.packagingFocus,
      audience: pageContent?.audience,
    },
    relatedCategories: described((pageContent?.relatedCategorySlugs ?? []).filter((slug) => getCategoryBySlug(slug)).map(categoryPath)),
    relatedIndustries: described((pageContent?.relatedIndustrySlugs ?? []).filter((slug) => industrySlugs.has(slug)).map((slug) => `/industries/${slug}`)),
    gscQueries: topQueries(pagePath),
  });
}

for (const location of allLocations) {
  const pagePath = `/${location.slug}`;
  const state = allLocations.find((item) => item.slug === location.stateSlug);
  write("location", location.slug, {
    path: pagePath,
    name: location.name,
    type: location.type,
    state: { name: location.stateName, abbr: location.stateAbbr, path: `/${location.stateSlug}` },
    data: { industries: location.industries, products: location.products, oldBlurb: location.blurb },
    citiesInState: (location.type === "state" ? location.topCities : state?.topCities ?? [])
      .filter((city) => city.slug !== location.slug)
      .map((city) => ({ name: city.name, path: `/${city.slug}` })),
    existingLocalNotes: localContentBySlug[location.slug] ?? null,
    gscQueries: topQueries(pagePath),
    suggestedLinks: described([
      ...location.products.map(categoryPath),
      location.type === "city" ? `/${location.stateSlug}` : "/custom-packaging-usa",
    ]),
  });
}

for (const post of blogPosts) {
  const pagePath = `/blog/${post.slug}`;
  write("blog", post.slug, { path: pagePath, name: post.title, existingPost: post, gscQueries: topQueries(pagePath) });
}

for (const route of routes.filter((r) => r.type === "page")) {
  write("page", route.slug, { path: route.path, name: route.name, gscQueries: topQueries(route.path) });
}

fs.writeFileSync(path.join(OUT, "_link-targets.txt"), [...linkTargets()].sort().join("\n") + "\n");
console.log(`Wrote ${routes.length} briefs to ${path.relative(process.cwd(), OUT)}`);
