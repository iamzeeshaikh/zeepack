/**
 * Content gate for zeepack.co. Every page with a file in content/pages must
 * pass before the site builds (this runs as `prebuild`).
 *
 *   npx tsx scripts/check-content.ts                  every written page
 *   npx tsx scripts/check-content.ts style/some-slug  only report these pages
 *   npx tsx scripts/check-content.ts --strict         also fail on pages with no file
 *   npx tsx scripts/check-content.ts --missing        list pages still unwritten
 *
 * Cross-page checks — duplicate headings, templated heading patterns, shared
 * phrasing, identical outlines — always compare against every written page,
 * so a file that passes alone still fails once a sibling says the same thing.
 * See content/WRITING.md for the reasoning behind each rule.
 */
import fs from "node:fs";
import path from "node:path";

import { CONTENT_ROOT, parseContent, plainText, type Block, type PageContent } from "../src/lib/content/parse";
import { contentRoutes, linkTargets, type ContentRoute, type ContentType } from "../src/lib/content/routes";

const MIN_WORDS: Record<ContentType, number> = {
  style: 950,
  location: 950,
  industry: 1200,
  category: 1500,
  blog: 1400,
  page: 1100,
};
const MIN_H2 = 5;
const MAX_SENTENCE_WORDS = 26;
const MAX_AVG_SENTENCE_WORDS = 16;
const MAX_PARAGRAPH_SENTENCES = 3;
const MAX_PARAGRAPH_WORDS = 60;
const MAX_INTRO_WORDS = 55;
const FAQ_MIN = 10;
const FAQ_MAX = 12;
const MAX_FAQ_ANSWER_WORDS = 70;
const MIN_LINKS = 3;
const TITLE_MAX = 60;
const DESCRIPTION_MIN = 120;
const DESCRIPTION_MAX = 160;
const SHINGLE = 6;
/** Share of a page's 6-word phrases that also appear on two or more other pages. */
const REPEATED_SHARE_MAX = 0.08;
/** Share of a page's 6-word phrases found on any single other page. */
const PAIR_CONTAINMENT_MAX = 0.15;
/** A heading pattern (subject words masked) may appear on at most this many pages. */
const SKELETON_MAX_PAGES = 2;

const REQUIRED_META: Record<ContentType, string[]> = {
  style: ["title", "description", "h1", "eyebrow", "intro", "ctaTitle", "ctaText", "relatedTitle"],
  category: ["title", "description", "h1", "eyebrow", "intro", "ctaTitle", "ctaText", "relatedTitle", "formTitle"],
  industry: ["title", "description", "h1", "eyebrow", "intro", "ctaTitle", "ctaText", "relatedTitle", "formTitle"],
  location: ["title", "description", "h1", "eyebrow", "intro", "ctaTitle", "ctaText", "relatedTitle"],
  blog: ["title", "description", "h1", "intro", "ctaTitle", "relatedTitle"],
  page: ["title", "description", "h1", "eyebrow", "intro", "ctaTitle", "ctaText"],
};

const BANNED_ANCHORS = new Set([
  "click here", "learn more", "read more", "visit this page", "explore our products", "explore our services",
  "check this out", "see more", "view our collection", "discover our range", "our solutions", "related page",
  "here", "this page", "find out more", "shop now", "our products", "this guide",
]);

/** Filler that makes a page read as generated. */
const BANNED_PHRASES = [
  "in today's", "look no further", "elevate your", "next level", "game-changer", "game changer", "unlock",
  "delve", "tailored solutions", "second to none", "one-stop shop", "seamless", "cutting-edge",
  "state-of-the-art", "world-class", "best-in-class", "whether you're", "whether you are", "got you covered",
  "stand out from the crowd", "in the world of", "when it comes to", "it's no secret", "leverage", "synergy",
  "top-notch", "unparalleled", "industry-leading", "wide range of", "a variety of", "plays a crucial role",
  "plays a vital role", "look and feel", "packaging solutions that", "we pride ourselves", "rest assured",
  "without further ado", "needless to say", "at the end of the day", "eco-friendly",
];

/** Claims about ZEEPACK that are not in the facts sheet and cannot be verified. */
const FABRICATION_PATTERNS: Array<[RegExp, string]> = [
  [/\bFSC\b/i, "certification claim (FSC) is not verified"],
  [/\bISO\s?\d/i, "certification claim (ISO) is not verified"],
  [/\b100\s?%/, "absolute percentage claim"],
  [/\b\d[\d,]*\+?\s+(?:years?|clients?|customers?|brands|businesses|orders|projects|companies)\b/i, "invented company statistic"],
  [/\baward[- ]winning\b/i, "award claim"],
  [/\btrusted by\b/i, "endorsement claim"],
  [/\b(?:our|a) (?:clients?|customers?) (?:in|from|like|include)\b/i, "client claim"],
  [/\bcase stud(?:y|ies)\b/i, "case-study claim"],
  [/\btestimonial/i, "testimonial claim"],
  [/\bcarbon[- ]neutral\b/i, "carbon claim"],
  [/\b(?:compostable|biodegradable)\b/i, "compostability claim (regulated green claim)"],
  // The same claim in other words: a writer dodging the banned term still makes the claim.
  [/\bcompost[- ]ready\b|\bbreaks? down (?:through|by|via|in) compost/i, "compostability claim in other words (regulated green claim)"],
  [/\bour (?:factory|warehouse|facility|plant|team) in\b/i, "facility claim"],
];

const ALLOWED_DAY_PHRASES = new Set(["3 to 5 business days", "6 to 10 business days", "15 days", "15-day"]);
const ALLOWED_PRICES = new Set(["$0.75", "$1", "$1.00", "$5", "$5.00"]);

const BRITISH = new RegExp(
  "\\b(colour\\w*|favour\\w*|jewellery|centre[sd]?|fibre[s]?|mould\\w*|labour|catalogue[sd]?|programme[s]?|whilst|" +
    "organis\\w*|recognis\\w*|metre[s]?|millimetre[s]?|grey\\w*|labell\\w*|travell\\w*|fulfilment|kerbside|analys(?:e|ed|ing)|aluminium|" +
    // -ise verbs only: "specialist", "realistic" and "emphasis" are US spellings too.
    "licence|defence|behaviour\\w*|flavour\\w*|(?:optimi|customi|minimi|prioriti|finali|speciali|reali|utili|standardi|summari|visuali|emphasi)s(?:e|ed|es|ing|ation)|" +
    "tonne[s]?|storey|manoeuvre|artefact[s]?|enquir\\w*|cosy|sceptical|ageing)\\b",
  "i",
);

type PageRecord = {
  id: string;
  route: ContentRoute;
  content: PageContent;
  raw: string;
  errors: string[];
  shingles: Set<string>;
};

const argv = process.argv.slice(2);
const strict = argv.includes("--strict");
const listMissing = argv.includes("--missing");
const only = new Set(argv.filter((arg) => !arg.startsWith("--")).map((arg) => arg.replace(/\.md$/, "").replace(/^content\/pages\//, "")));

const routes = contentRoutes();
const targets = linkTargets();
const routeById = new Map(routes.map((route) => [`${route.type}/${route.slug}`, route]));

// ── helpers ──────────────────────────────────────────────────────────────────

const wordList = (text: string) => text.match(/[A-Za-z0-9][A-Za-z0-9'’.-]*/g) ?? [];
const countWords = (text: string) => wordList(text).length;

function sentences(text: string): string[] {
  return plainText(text)
    .split(/(?<=[.!?])\s+(?=["“(]?[A-Z0-9$])/)
    .map((s) => s.trim())
    .filter(Boolean);
}

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();

function skeleton(text: string, subject: Set<string>): string | null {
  let masked = false;
  const tokens = normalize(text)
    .split(" ")
    .map((token) => {
      const base = token.replace(/s$/, "");
      if (subject.has(token) || subject.has(base) || /^\d+$/.test(token)) {
        masked = true;
        return "*";
      }
      return token;
    });
  return masked ? tokens.join(" ").replace(/(\* )+\*/g, "*") : null;
}

function maskedTokens(text: string, subject: Set<string>): string[] {
  return normalize(plainText(text))
    .split(" ")
    .filter(Boolean)
    .map((token) => (subject.has(token) || subject.has(token.replace(/s$/, "")) ? "*" : token));
}

function textBlocks(content: PageContent): string[] {
  const out: string[] = [content.meta.intro ?? ""];
  for (const block of content.blocks) {
    if (block.kind === "p") out.push(block.raw);
    if (block.kind === "ul" || block.kind === "ol") out.push(...block.items.map((item) => item.raw));
    if (block.kind === "table") out.push(...block.rawRows.map((row) => row.join(" ")));
  }
  for (const item of content.faq?.items ?? []) out.push(item.answer);
  return out.filter(Boolean);
}

function signature(blocks: Block[]): string {
  const kinds: string[] = [];
  for (const block of blocks) {
    if (block.kind === "p" && kinds[kinds.length - 1] === "p") continue;
    kinds.push(block.kind);
  }
  return kinds.join(" ");
}

// ── load ─────────────────────────────────────────────────────────────────────

const pages: PageRecord[] = [];
const orphanErrors: string[] = [];

for (const type of fs.existsSync(CONTENT_ROOT) ? fs.readdirSync(CONTENT_ROOT) : []) {
  const dir = path.join(CONTENT_ROOT, type);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const file of fs.readdirSync(dir)) {
    if (!file.endsWith(".md") || file.startsWith("._")) continue;
    const id = `${type}/${file.replace(/\.md$/, "")}`;
    const relative = path.relative(process.cwd(), path.join(dir, file));
    const route = routeById.get(id);
    if (!route) {
      orphanErrors.push(`${relative}: no page on the site uses this file (check the folder and slug)`);
      continue;
    }
    const raw = fs.readFileSync(path.join(dir, file), "utf8");
    let content: PageContent;
    try {
      content = parseContent(raw, relative);
    } catch (error) {
      pages.push({
        id,
        route,
        raw,
        content: { file: relative, meta: {}, blocks: [], faq: null },
        errors: [(error as Error).message],
        shingles: new Set(),
      });
      continue;
    }
    pages.push({ id, route, content, raw, errors: [], shingles: new Set() });
  }
}

const written = new Set(pages.map((page) => page.id));
const missing = routes.filter((route) => !written.has(`${route.type}/${route.slug}`));

if (listMissing) {
  const byType = new Map<string, string[]>();
  for (const route of missing) byType.set(route.type, [...(byType.get(route.type) ?? []), route.slug]);
  for (const [type, slugs] of byType) console.log(`${type} (${slugs.length}):\n  ${slugs.join("\n  ")}`);
  console.log(`\n${missing.length} of ${routes.length} pages still need a content file.`);
  process.exit(0);
}

// ── per-page checks ──────────────────────────────────────────────────────────

for (const page of pages) {
  if (page.errors.length) continue;
  const { content, route } = page;
  const err = (message: string) => page.errors.push(message);
  const subject = new Set(route.subject);

  for (const key of REQUIRED_META[route.type]) {
    if (!content.meta[key]) err(`header is missing "${key}"`);
  }
  const { title = "", description = "", intro = "" } = content.meta;
  if (title.length > TITLE_MAX) err(`title is ${title.length} characters (max ${TITLE_MAX})`);
  if (description && (description.length < DESCRIPTION_MIN || description.length > DESCRIPTION_MAX)) {
    err(`description is ${description.length} characters (keep it ${DESCRIPTION_MIN}-${DESCRIPTION_MAX})`);
  }
  if (countWords(intro) > MAX_INTRO_WORDS) err(`intro is ${countWords(intro)} words (max ${MAX_INTRO_WORDS})`);

  // Length
  const allText = textBlocks(content).join(" ") + " " + (content.faq?.items.map((item) => item.question).join(" ") ?? "");
  const words = countWords(plainText(allText));
  if (words < MIN_WORDS[route.type]) err(`${words} words — a ${route.type} page needs at least ${MIN_WORDS[route.type]}`);

  // Required elements
  const h2s = content.blocks.filter((block) => block.kind === "h2");
  if (h2s.length < MIN_H2) err(`${h2s.length} H2 headings (need at least ${MIN_H2}, not counting the FAQ)`);
  const tables = content.blocks.filter((block): block is Extract<Block, { kind: "table" }> => block.kind === "table");
  if (!tables.some((table) => table.head.length >= 2 && table.rows.length >= 3)) {
    err("needs at least one table with 2+ columns and 3+ rows");
  }
  const lists = (kind: "ul" | "ol") =>
    content.blocks.filter((block): block is Extract<Block, { kind: "ul" | "ol" }> => block.kind === kind);
  if (!lists("ol").some((list) => list.items.length >= 3)) err("needs at least one numbered list with 3+ items");
  if (!lists("ul").some((list) => list.items.length >= 3)) err("needs at least one bullet list with 3+ items");
  if (content.blocks[0]?.kind === "h2" && route.type !== "blog") {
    // fine — the intro sits in the hero
  }

  // Sentences and passages
  const allSentences: string[] = [];
  for (const block of content.blocks) {
    const texts =
      block.kind === "p" ? [block.raw] : block.kind === "ul" || block.kind === "ol" ? block.items.map((item) => item.raw) : [];
    for (const text of texts) {
      const parts = sentences(text);
      allSentences.push(...parts);
      for (const sentence of parts) {
        const n = countWords(sentence);
        if (n > MAX_SENTENCE_WORDS) err(`line ${block.line}: ${n}-word sentence (max ${MAX_SENTENCE_WORDS}): "${sentence.slice(0, 80)}…"`);
      }
      if (block.kind === "p") {
        if (parts.length > MAX_PARAGRAPH_SENTENCES) err(`line ${block.line}: paragraph has ${parts.length} sentences (max ${MAX_PARAGRAPH_SENTENCES})`);
        if (countWords(plainText(text)) > MAX_PARAGRAPH_WORDS) {
          err(`line ${block.line}: paragraph is ${countWords(plainText(text))} words (max ${MAX_PARAGRAPH_WORDS})`);
        }
      }
    }
  }
  const average = allSentences.length ? allSentences.reduce((sum, s) => sum + countWords(s), 0) / allSentences.length : 0;
  if (average > MAX_AVG_SENTENCE_WORDS) err(`average sentence is ${average.toFixed(1)} words (max ${MAX_AVG_SENTENCE_WORDS})`);

  // FAQ
  if (!content.faq) err("needs a FAQ block (a ## heading ending in {faq})");
  else {
    const count = content.faq.items.length;
    if (count < FAQ_MIN || count > FAQ_MAX) err(`FAQ has ${count} questions (keep it ${FAQ_MIN}-${FAQ_MAX})`);
    for (const item of content.faq.items) {
      if (!item.answer) err(`FAQ "${item.question}" has no answer`);
      if (countWords(item.answer) > MAX_FAQ_ANSWER_WORDS) err(`FAQ "${item.question.slice(0, 50)}" answer is ${countWords(item.answer)} words (max ${MAX_FAQ_ANSWER_WORDS})`);
      for (const sentence of sentences(item.answer)) {
        if (countWords(sentence) > MAX_SENTENCE_WORDS) err(`FAQ answer has a ${countWords(sentence)}-word sentence: "${sentence.slice(0, 70)}…"`);
      }
    }
    const faqStart = page.raw.search(/^##\s.*\{faq\}\s*$/im);
    if (faqStart >= 0 && /\]\(/.test(page.raw.slice(faqStart))) err("links are not allowed inside the FAQ block");
  }

  // Links — one per section, descriptive anchors, real destinations
  let section = "(before the first heading)";
  let sectionLinks = 0;
  let totalLinks = 0;
  const destinations = new Map<string, number>();
  for (const block of content.blocks) {
    if (block.kind === "h2" || block.kind === "h3") {
      if (/\]\(/.test(block.text)) err(`line ${block.line}: links are not allowed in headings`);
      section = block.text;
      sectionLinks = 0;
      continue;
    }
    if (block.kind === "table") {
      if (block.rawRows.flat().some((cell) => /\]\(/.test(cell))) err(`line ${block.line}: links are not allowed in tables`);
      continue;
    }
    const inlineSets =
      block.kind === "p" ? [block.inlines] : block.kind === "ul" || block.kind === "ol" ? block.items.map((item) => item.inlines) : [];
    for (const inlines of inlineSets) {
      for (const inline of inlines) {
        if (!inline.href) continue;
        totalLinks++;
        sectionLinks++;
        if (sectionLinks === 2) err(`section "${section}" has more than one internal link (limit: one per heading section)`);
        const anchor = inline.text.trim();
        const anchorWords = countWords(anchor);
        if (BANNED_ANCHORS.has(anchor.toLowerCase())) err(`generic anchor "${anchor}"`);
        if (anchorWords < 3 || anchorWords > 8) err(`anchor "${anchor}" is ${anchorWords} words (use 3-8)`);
        const href = inline.href;
        if (!href.startsWith("/")) err(`"${href}" — only internal links (starting with /) are allowed`);
        else if (href !== "/" && href.endsWith("/")) err(`"${href}" has a trailing slash; this site uses none`);
        else if (!targets.has(href)) err(`"${href}" is not a page on this site`);
        if (href === route.path) err(`links to itself (${href})`);
        destinations.set(href, (destinations.get(href) ?? 0) + 1);
      }
    }
  }
  for (const [href, count] of destinations) if (count > 1) err(`links to ${href} ${count} times — link each destination once`);
  if (totalLinks < MIN_LINKS) err(`${totalLinks} internal links (need at least ${MIN_LINKS}, one per section at most)`);

  // Language
  const visible = [title, description, content.meta.h1, intro, content.meta.ctaTitle, content.meta.ctaText, ...textBlocks(content), ...content.blocks.filter((b) => b.kind === "h2" || b.kind === "h3").map((b) => (b as { text: string }).text), ...(content.faq ? [content.faq.heading, ...content.faq.items.map((item) => item.question)] : [])]
    .filter(Boolean)
    .map((text) => plainText(text!))
    .join("\n");
  const lower = visible.toLowerCase();
  // Whole words only: "unlock" is filler, "unlocked" describes a lid.
  for (const phrase of BANNED_PHRASES) {
    if (new RegExp(`\\b${phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(lower)) err(`filler phrase "${phrase}"`);
  }
  for (const [pattern, reason] of FABRICATION_PATTERNS) {
    const match = visible.match(pattern);
    if (match) err(`${reason}: "${match[0]}"`);
  }
  for (const match of visible.matchAll(/\b\d+(?:\s*(?:-|–|to)\s*\d+)?[\s-]+(?:business\s+)?days?\b/gi)) {
    const phrase = match[0].toLowerCase().replace(/–/g, " to ").replace(/\s*-\s*(?=\d)/, " to ").replace(/\s+/g, " ").replace(/ day$/, " days");
    if (!ALLOWED_DAY_PHRASES.has(phrase) && !ALLOWED_DAY_PHRASES.has(match[0].toLowerCase())) {
      err(`timeline "${match[0]}" is not in the facts sheet (allowed: handling 3 to 5 business days, transit 3 to 5, total 6 to 10, 15-day returns)`);
    }
  }
  for (const match of visible.matchAll(/\$\d+(?:\.\d{2})?/g)) {
    if (!ALLOWED_PRICES.has(match[0])) err(`price "${match[0]}" is not a real ZEEPACK starting price ($0.75, $1.00 or $5.00)`);
  }
  const british = visible.match(new RegExp(BRITISH.source, "gi"));
  if (british) err(`British spelling: ${[...new Set(british.map((w) => w.toLowerCase()))].join(", ")}`);
  if (/—/.test(visible)) err("em dashes (—) read as generated copy; use a period or a comma");

  // Phrase shingles for the cross-page pass
  for (const text of textBlocks(content)) {
    const tokens = maskedTokens(text, subject);
    for (let i = 0; i + SHINGLE <= tokens.length; i++) page.shingles.add(tokens.slice(i, i + SHINGLE).join(" "));
  }
}

// ── cross-page checks ────────────────────────────────────────────────────────

const valid = pages.filter((page) => page.content.blocks.length);

function collisions(label: string, pick: (page: PageRecord) => string[], normalizeFn = normalize) {
  const owners = new Map<string, Set<PageRecord>>();
  for (const page of valid) {
    for (const value of pick(page)) {
      if (!value) continue;
      const key = normalizeFn(value);
      if (!owners.has(key)) owners.set(key, new Set());
      owners.get(key)!.add(page);
    }
  }
  for (const [key, set] of owners) {
    if (set.size < 2) continue;
    const names = [...set].map((page) => page.id);
    for (const page of set) page.errors.push(`${label} "${key}" is also used by ${names.filter((n) => n !== page.id).slice(0, 3).join(", ")}`);
  }
}

const headingsOf = (page: PageRecord) => [
  page.content.meta.h1 ?? "",
  page.content.meta.ctaTitle ?? "",
  page.content.meta.relatedTitle ?? "",
  page.content.meta.formTitle ?? "",
  ...page.content.blocks.filter((b) => b.kind === "h2" || b.kind === "h3").map((b) => (b as { text: string }).text),
  ...(page.content.faq ? [page.content.faq.heading, ...page.content.faq.items.map((item) => item.question)] : []),
];

collisions("heading", headingsOf);
collisions("title", (page) => [page.content.meta.title ?? ""]);
collisions("description", (page) => [page.content.meta.description ?? ""]);
collisions("outline", (page) => [signature(page.content.blocks)], (value) => value);

// Templated headings: the same sentence with the subject swapped.
const skeletonOwners = new Map<string, Set<PageRecord>>();
for (const page of valid) {
  const subject = new Set(page.route.subject);
  for (const heading of headingsOf(page)) {
    const key = skeleton(heading, subject);
    if (!key || key === "*") continue;
    if (!skeletonOwners.has(key)) skeletonOwners.set(key, new Set());
    skeletonOwners.get(key)!.add(page);
  }
}
for (const [key, set] of skeletonOwners) {
  if (set.size <= SKELETON_MAX_PAGES) continue;
  for (const page of set) {
    page.errors.push(`heading pattern "${key}" (subject swapped) appears on ${set.size} pages — write a heading only this page could have`);
  }
}

// Shared phrasing.
const shingleOwners = new Map<string, number[]>();
valid.forEach((page, index) => {
  for (const shingle of page.shingles) {
    const list = shingleOwners.get(shingle);
    if (list) list.push(index);
    else shingleOwners.set(shingle, [index]);
  }
});
const pairCounts = new Map<string, number>();
for (const owners of shingleOwners.values()) {
  if (owners.length < 2 || owners.length > 12) continue;
  for (let a = 0; a < owners.length; a++) {
    for (let b = a + 1; b < owners.length; b++) {
      const key = `${owners[a]}|${owners[b]}`;
      pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
    }
  }
}
valid.forEach((page) => {
  if (!page.shingles.size) return;
  let repeated = 0;
  const examples: string[] = [];
  for (const shingle of page.shingles) {
    if ((shingleOwners.get(shingle)?.length ?? 0) >= 3) {
      repeated++;
      if (examples.length < 3) examples.push(shingle);
    }
  }
  const share = repeated / page.shingles.size;
  if (share > REPEATED_SHARE_MAX) {
    page.errors.push(`${(share * 100).toFixed(1)}% of phrasing is shared with 2+ other pages (max ${REPEATED_SHARE_MAX * 100}%), e.g. "${examples.join('", "')}"`);
  }
});
for (const [key, shared] of pairCounts) {
  const [a, b] = key.split("|").map(Number);
  for (const [self, other] of [[a, b], [b, a]]) {
    const page = valid[self];
    const containment = shared / page.shingles.size;
    if (containment > PAIR_CONTAINMENT_MAX) {
      page.errors.push(`${(containment * 100).toFixed(1)}% of phrasing also appears on ${valid[other].id} (max ${PAIR_CONTAINMENT_MAX * 100}%)`);
    }
  }
}

// ── report ───────────────────────────────────────────────────────────────────

const reported = pages.filter((page) => (only.size ? only.has(page.id) : true));
const failing = reported.filter((page) => page.errors.length);
for (const page of failing) {
  console.log(`\n✗ ${page.content.file}`);
  for (const message of [...new Set(page.errors)]) console.log(`   - ${message}`);
}
if (!only.size) for (const message of orphanErrors) console.log(`\n✗ ${message}`);
if (only.size) {
  for (const id of only) if (!written.has(id)) console.log(`\n✗ ${id}: no file at content/pages/${id}.md`);
}

console.log(
  `\n${reported.length} page(s) checked, ${failing.length} failing. ` +
    `${pages.length} of ${routes.length} site pages have content; ${missing.length} still to write` +
    (strict ? " (strict: missing pages fail)." : "."),
);

const missingFails = strict && missing.length > 0;
const onlyMissing = only.size > 0 && [...only].some((id) => !written.has(id));
if (failing.length || (!only.size && orphanErrors.length) || missingFails || onlyMissing) process.exit(1);
