import { categories } from "@/data/categories";
import { industries, type Industry } from "@/data/industries";
import { industryGroups } from "@/data/site";

/**
 * Industry pages link out to the categories in their packagingFocus, but
 * nothing linked back: an industry outside the header menu was reachable only
 * from /industries and the HTML sitemap. Each category page now lists the
 * industries that order it, so every industry gets links from the category
 * pages that describe its packaging.
 */

const MAX_PER_CATEGORY = 12;

const normalize = (value: string) => value.toLowerCase().replace(/&/g, "and").replace(/[^a-z]/g, "");

/** packagingFocus phrasings that do not match a category name directly. */
const focusAliases: Record<string, string[]> = {
  rigidgiftingboxes: ["rigid-boxes"],
  rigidlaunchboxes: ["rigid-boxes"],
  rigidgiftboxes: ["rigid-boxes", "gift-boxes"],
  specialtygiftsets: ["gift-boxes"],
  customlabels: ["labels-and-stickers"],
  tissuepaper: ["custom-tissue-paper"],
  labelsandtissuepaper: ["labels-and-stickers", "custom-tissue-paper"],
  sleevesandlabels: ["sleeves", "labels-and-stickers"],
  labelsandsleeves: ["sleeves", "labels-and-stickers"],
};

function categorySlugsForFocus(focus: string): string[] {
  const key = normalize(focus);
  if (focusAliases[key]) return focusAliases[key];
  const match = categories.find((category) => normalize(category.name) === key || normalize(category.slug) === key);
  return match ? [match.slug] : [];
}

const menuIndustrySlugs = new Set(industryGroups.flatMap((group) => group.slugs));

function buildIndex() {
  const candidates: Record<string, Industry[]> = {};
  for (const industry of industries) {
    const slugs = new Set(industry.packagingFocus.flatMap(categorySlugsForFocus));
    for (const slug of slugs) (candidates[slug] ??= []).push(industry);
  }

  const chosen: Record<string, Industry[]> = {};
  const placed = new Set<string>();
  const order = Object.keys(candidates).sort((a, b) => candidates[a].length - candidates[b].length);

  // Industries outside the header menu go first, each onto the category with
  // the shortest list, so none is squeezed out by the cap.
  for (const slug of order) {
    chosen[slug] = [];
    for (const industry of candidates[slug]) {
      if (menuIndustrySlugs.has(industry.slug) || placed.has(industry.slug)) continue;
      if (chosen[slug].length >= MAX_PER_CATEGORY) break;
      chosen[slug].push(industry);
      placed.add(industry.slug);
    }
  }
  // Then fill the remaining slots, still putting non-menu industries first.
  for (const slug of order) {
    const rest = [...candidates[slug]].sort(
      (a, b) => Number(menuIndustrySlugs.has(a.slug)) - Number(menuIndustrySlugs.has(b.slug)),
    );
    for (const industry of rest) {
      if (chosen[slug].length >= MAX_PER_CATEGORY) break;
      if (!chosen[slug].includes(industry)) chosen[slug].push(industry);
    }
  }
  return chosen;
}

const index = buildIndex();

export function getIndustriesForCategory(categorySlug: string): Industry[] {
  return index[categorySlug] ?? [];
}
