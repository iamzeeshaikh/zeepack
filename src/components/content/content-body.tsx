import Link from "next/link";
import { Fragment } from "react";

import { Container } from "@/components/ui/container";
import type { Block, Inline, PageContent } from "@/lib/content/parse";
import { cn } from "@/lib/utils";

function anchorId(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function Inlines({ items }: { items: Inline[] }) {
  return (
    <>
      {items.map((item, index) => {
        if (item.href) {
          return (
            <Link
              key={index}
              href={item.href}
              className="font-semibold text-[var(--color-primary)] underline decoration-[rgba(198,169,114,0.55)] underline-offset-4 hover:decoration-[var(--color-cta)]"
            >
              {item.text}
            </Link>
          );
        }
        if (item.bold) {
          return (
            <strong key={index} className="font-semibold text-[var(--color-primary)]">
              {item.text}
            </strong>
          );
        }
        return <Fragment key={index}>{item.text}</Fragment>;
      })}
    </>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case "h2":
      return (
        <h2
          id={anchorId(block.text)}
          className="mt-16 scroll-mt-28 font-display text-[2rem] leading-[1.02] tracking-[-0.035em] text-[var(--color-primary)] first:mt-0 sm:text-[2.5rem]"
        >
          {block.text}
        </h2>
      );
    case "h3":
      return (
        <h3 className="mt-9 text-[1.3rem] font-semibold leading-snug text-[var(--color-primary)]">
          {block.text}
        </h3>
      );
    case "p":
      return (
        <p className="mt-4 text-[1.03rem] leading-[1.85] text-[var(--color-muted)]">
          <Inlines items={block.inlines} />
        </p>
      );
    case "ul":
      return (
        <ul className="mt-5 space-y-3">
          {block.items.map((item, index) => (
            <li key={index} className="flex gap-3 text-[1.02rem] leading-[1.75] text-[var(--color-muted)]">
              <span className="mt-[0.7rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-gold)]" />
              <span>
                <Inlines items={item.inlines} />
              </span>
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="mt-5 space-y-3">
          {block.items.map((item, index) => (
            <li key={index} className="flex gap-4 text-[1.02rem] leading-[1.75] text-[var(--color-muted)]">
              <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[rgba(198,169,114,0.14)] text-[0.8rem] font-bold text-[var(--color-primary)]">
                {index + 1}
              </span>
              <span>
                <Inlines items={item.inlines} />
              </span>
            </li>
          ))}
        </ol>
      );
    case "table":
      return (
        <div className="mt-6 overflow-x-auto rounded-[22px] border border-[rgba(17,17,17,0.08)] bg-white shadow-[0_8px_28px_rgba(17,17,17,0.05)]">
          <table className="w-full min-w-[520px] border-collapse text-left text-[0.95rem]">
            <thead className="bg-[var(--color-shell)]">
              <tr>
                {block.head.map((cell, index) => (
                  <th
                    key={index}
                    scope="col"
                    className="px-5 py-3.5 text-[0.78rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]"
                  >
                    <Inlines items={cell} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-t border-[rgba(17,17,17,0.06)]">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className={cn(
                        "px-5 py-3.5 align-top leading-[1.6] text-[var(--color-muted)]",
                        cellIndex === 0 && "font-semibold text-[var(--color-primary)]",
                      )}
                    >
                      <Inlines items={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

/** The written blocks alone, for layouts that supply their own column (the blog). */
export function ContentBlocks({ content }: { content: PageContent }) {
  return (
    <>
      {content.blocks.map((block, index) => (
        <BlockView key={index} block={block} />
      ))}
    </>
  );
}

/** The page's own written copy — every heading, list and table comes from its content file. */
export function ContentBody({ content, className }: { content: PageContent; className?: string }) {
  return (
    <section className={cn("section-space", className)}>
      <Container>
        <article className="mx-auto max-w-3xl">
          <ContentBlocks content={content} />
        </article>
      </Container>
    </section>
  );
}
