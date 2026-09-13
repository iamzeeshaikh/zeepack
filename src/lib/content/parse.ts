/**
 * Page copy lives in content/pages/<type>/<slug>.md — one file per URL, written
 * for that page alone. This parser turns the small markdown subset those files
 * use into blocks that both the renderer and the content checker read, so what
 * the build validates is exactly what ships.
 *
 * Supported syntax:
 *   ---                       header of `key: value` lines (one line each)
 *   ## Heading / ### Heading  section headings (the H1 comes from the header)
 *   - item                    bullet list, one line per item
 *   1. item                   numbered list, one line per item
 *   | a | b |                 pipe table; second row is the |---| separator
 *   **bold**, [anchor](/path) inline formatting
 *
 * A heading ending in {faq} opens the FAQ block. Each ### inside it is a
 * question and the paragraph(s) under it are the answer. The block runs to the
 * next ## heading or the end of the file.
 */
import fs from "node:fs";
import path from "node:path";

export type Inline = { text: string; bold?: boolean; href?: string };

export type Block =
  | { kind: "h2" | "h3"; text: string; line: number }
  | { kind: "p"; inlines: Inline[]; raw: string; line: number }
  | { kind: "ul" | "ol"; items: Array<{ inlines: Inline[]; raw: string }>; line: number }
  | { kind: "table"; head: Inline[][]; rows: Inline[][][]; rawRows: string[][]; line: number };

export type FaqItem = { question: string; answer: string };

export type PageContent = {
  file: string;
  meta: Record<string, string>;
  blocks: Block[];
  faq: { heading: string; items: FaqItem[] } | null;
};

export const CONTENT_ROOT = path.join(process.cwd(), "content", "pages");

const INLINE_TOKEN = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  let cursor = 0;
  for (const match of text.matchAll(INLINE_TOKEN)) {
    const start = match.index ?? 0;
    if (start > cursor) out.push({ text: text.slice(cursor, start) });
    if (match[1] !== undefined) out.push({ text: match[1], bold: true });
    else out.push({ text: match[2], href: match[3] });
    cursor = start + match[0].length;
  }
  if (cursor < text.length) out.push({ text: text.slice(cursor) });
  return out;
}

/** Inline markup removed — the words a reader actually sees. */
export function plainText(text: string): string {
  return text.replace(INLINE_TOKEN, (_m, bold, anchor) => bold ?? anchor);
}

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

const FAQ_MARKER = /\s*\{faq\}\s*$/i;

export function parseContent(source: string, file = "<inline>"): PageContent {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const meta: Record<string, string> = {};
  let i = 0;

  if (lines[0]?.trim() === "---") {
    i = 1;
    for (; i < lines.length && lines[i].trim() !== "---"; i++) {
      const line = lines[i];
      if (!line.trim()) continue;
      const colon = line.indexOf(":");
      if (colon < 1) throw new Error(`${file}:${i + 1}: header line needs "key: value"`);
      meta[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
    }
    if (i >= lines.length) throw new Error(`${file}: header opened with --- but never closed`);
    i++;
  }

  const blocks: Block[] = [];
  let faq: PageContent["faq"] = null;
  let inFaq = false;
  let faqQuestion: string | null = null;
  let faqAnswer: string[] = [];

  const closeQuestion = () => {
    if (faq && faqQuestion !== null) {
      faq.items.push({ question: faqQuestion, answer: plainText(faqAnswer.join(" ").trim()) });
    }
    faqQuestion = null;
    faqAnswer = [];
  };

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    const lineNo = i + 1;

    if (!trimmed) {
      i++;
      continue;
    }

    if (/^#\s/.test(trimmed)) {
      throw new Error(`${file}:${lineNo}: single # headings are not allowed — the H1 comes from the header's h1 field`);
    }

    const h2 = trimmed.match(/^##\s+(.+)$/);
    if (h2) {
      closeQuestion();
      if (FAQ_MARKER.test(h2[1])) {
        if (faq) throw new Error(`${file}:${lineNo}: only one {faq} block per page`);
        faq = { heading: h2[1].replace(FAQ_MARKER, "").trim(), items: [] };
        inFaq = true;
      } else {
        inFaq = false;
        blocks.push({ kind: "h2", text: h2[1].trim(), line: lineNo });
      }
      i++;
      continue;
    }

    const h3 = trimmed.match(/^###\s+(.+)$/);
    if (h3) {
      if (inFaq) {
        closeQuestion();
        faqQuestion = h3[1].trim();
      } else {
        blocks.push({ kind: "h3", text: h3[1].trim(), line: lineNo });
      }
      i++;
      continue;
    }

    if (inFaq) {
      if (faqQuestion === null) {
        throw new Error(`${file}:${lineNo}: text inside the FAQ block must sit under a ### question`);
      }
      faqAnswer.push(trimmed);
      i++;
      continue;
    }

    if (trimmed.startsWith("|")) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        tableLines.push(lines[i]);
        i++;
      }
      if (tableLines.length < 3 || !/^\|?\s*:?-{3,}/.test(tableLines[1].trim())) {
        throw new Error(`${file}:${lineNo}: a table needs a header row, a |---| separator row and at least one body row`);
      }
      const head = splitRow(tableLines[0]);
      const rawRows = tableLines.slice(2).map(splitRow);
      for (const [index, row] of rawRows.entries()) {
        if (row.length !== head.length) {
          throw new Error(`${file}:${lineNo + index + 2}: table row has ${row.length} cells, header has ${head.length}`);
        }
      }
      blocks.push({
        kind: "table",
        head: head.map(parseInline),
        rows: rawRows.map((row) => row.map(parseInline)),
        rawRows,
        line: lineNo,
      });
      continue;
    }

    const bullet = /^-\s+/;
    const numbered = /^\d+\.\s+/;
    if (bullet.test(trimmed) || numbered.test(trimmed)) {
      const pattern = bullet.test(trimmed) ? bullet : numbered;
      const items: Array<{ inlines: Inline[]; raw: string }> = [];
      while (i < lines.length && pattern.test(lines[i].trim())) {
        const raw = lines[i].trim().replace(pattern, "");
        items.push({ inlines: parseInline(raw), raw });
        i++;
      }
      blocks.push({ kind: pattern === bullet ? "ul" : "ol", items, line: lineNo });
      continue;
    }

    const paragraph: string[] = [];
    while (i < lines.length) {
      const next = lines[i].trim();
      if (!next || /^#{1,3}\s/.test(next) || next.startsWith("|") || bullet.test(next) || numbered.test(next)) break;
      paragraph.push(next);
      i++;
    }
    const raw = paragraph.join(" ");
    blocks.push({ kind: "p", inlines: parseInline(raw), raw, line: lineNo });
  }

  closeQuestion();
  return { file, meta, blocks, faq };
}

const cache = new Map<string, PageContent | null>();

/** Reads one page's content file, or null when that page has not been written yet. */
export function getPageContent(type: string, slug: string): PageContent | null {
  const key = `${type}/${slug}`;
  if (cache.has(key)) return cache.get(key)!;

  const file = path.join(CONTENT_ROOT, type, `${slug}.md`);
  const content = fs.existsSync(file) ? parseContent(fs.readFileSync(file, "utf8"), path.relative(process.cwd(), file)) : null;
  cache.set(key, content);
  return content;
}

/** For pages that cannot render without their copy: a missing file fails the build. */
export function requirePageContent(type: string, slug: string): PageContent {
  const content = getPageContent(type, slug);
  if (!content) throw new Error(`content/pages/${type}/${slug}.md is missing`);
  return content;
}

/** Header field that the page cannot render without. */
export function requireMeta(content: PageContent, key: string): string {
  const value = content.meta[key];
  if (!value) throw new Error(`${content.file}: header is missing "${key}"`);
  return value;
}
