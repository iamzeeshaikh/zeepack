# Writing page content for zeepack.co

Every URL on this site has its own file in `content/pages/<type>/<slug>.md`, written for that page
alone. The page template adds only the hero image, the cart, the gallery and the buttons. **Every
heading, paragraph, list, table and FAQ a reader sees comes from the file.**

The owner's standard (September 2026): no page is noindexed and no page is thin. Every page has to be
unique in its content, its headings and its structure. Nothing may read like a template.

`npx tsx scripts/check-content.ts <type>/<slug>` enforces the measurable part of this. It runs before
every build, so a page that fails cannot ship. Passing the checker is the minimum, not the goal.

## File format

```
---
title: Magnetic Closure Rigid Boxes for Gifting | ZEEPACK
description: 120-160 characters, written for the search result. Says what the page offers and who it is for.
h1: The page's main heading
eyebrow: Two to four words shown above the H1
intro: One to three short sentences under the H1 (max 55 words).
ctaTitle: Heading of the closing call-to-action band
ctaText: One or two sentences under it.
relatedTitle: Heading above the related-pages cards   (style, category, industry, location)
formTitle: Heading of the quote form                  (category, industry)
---

Opening paragraph(s).

## A heading only this page could have

Short paragraphs, **bold** for emphasis, and [a descriptive anchor](/products/rigid-boxes).

- bullet item
- bullet item
- bullet item

1. numbered step
2. numbered step
3. numbered step

| Column | Column |
| --- | --- |
| cell | cell |
| cell | cell |
| cell | cell |

## Questions buyers ask about magnetic closures {faq}

### A question specific to this page?

A two or three sentence answer.
```

Header values must each fit on one line. The `{faq}` heading must come last.

## Hard rules (the checker fails the build on these)

| Rule | Limit |
| --- | --- |
| Words (body + FAQ + intro) | style 950, location 950, industry 1,200, category 1,500, blog 1,400, hub page 1,100 |
| H2 headings (not counting FAQ) | at least 5 |
| Table | at least 1, with 2+ columns and 3+ body rows |
| Numbered list | at least 1, with 3+ items |
| Bullet list | at least 1, with 3+ items |
| Sentence length | max 26 words; page average max 16 |
| Paragraph | max 3 sentences and 60 words |
| FAQ | 4 to 7 questions, answers max 70 words, no links |
| Internal links | at least 3 per page, **at most 1 per heading section**, anchors 3-8 descriptive words, only paths in `content/_briefs/_link-targets.txt`, no trailing slash, never the page itself, each destination once |
| Links | never in headings, tables or the FAQ |
| Headings | every H1, H2, H3, FAQ heading, FAQ question, ctaTitle, relatedTitle and formTitle is unique across the whole site |
| Heading patterns | a heading with the subject swapped out ("Why * suits gifting") may appear on at most 2 pages |
| Outline | the sequence of headings, paragraphs, lists and tables must not match any other page |
| Phrasing | at most 8% of a page's 6-word phrases may appear on 2+ other pages; at most 15% shared with any single page |
| Meta | title max 60 characters, description 120-160, both unique |
| Spelling | US English only (color, jewelry, center, fiber, molded, gray, labeling, organize) |
| No em dashes | use a period or a comma |

The checker also rejects filler ("elevate your", "seamless", "wide range of", "when it comes to",
"eco-friendly" …) and any claim that is not in the facts sheet below.

## What makes a page unique (the part the checker cannot measure)

1. **Find the angle only this page has.** Before writing, read the brief and ask: what is true about
   this style, city, industry or category that is not true of its siblings? Build the page around that.
   A drawer box page is about the sliding reveal, the ribbon pull, the sleeve-to-tray tolerance. A
   Houston page is about Gulf Coast humidity and the port. A supplement page is about the facts panel.
2. **Choose the outline for this page.** Do not start from a fixed list of sections. Decide which
   questions this buyer has, in the order they have them. Vary where the table, the numbered list and
   the bullets fall. One page opens with a comparison table; another ends with a checklist.
3. **Headings say something.** Write headings a reader could only find on this page:
   "Why the ribbon pull matters more than the drawer depth", not "Features" or "Why choose us".
   Label headings (Overview, Materials, Finishes, Benefits, Use Cases, Conclusion) are banned in spirit.
4. **Target the real searches.** The brief lists the Search Console queries the page has been shown
   for. Answer those intents in the copy and the headings, naturally.
5. **Short sentences, short passages.** One idea per sentence. Two or three sentences per paragraph.
   Put scannable detail in the list or the table.
6. **Be useful.** Give dimensions guidance, trade-offs, mistakes to avoid, what to send with a quote
   request, and how to choose between options. A buyer should finish the page knowing what to order.

## Facts sheet — the only claims about ZEEPACK you may make

- The business address is 3410 N 7th Ave Unit #529, Phoenix, AZ 85013.
  Phone (503) 461-4788, email Info@zeepack.co. Use exactly this address, never an older one.
  This is the business office, NOT a warehouse. Do not say orders ship from it.
- Packaging is produced at partner factories in South Asia and China, and finished orders ship
  from there to the customer. Say so plainly where shipping or origin comes up; never imply a US,
  state-level or city-level shipping origin, and never claim domestic manufacturing.
- Do NOT mention ZEE Custom Boxes, zeecustomboxes.com or any parent/sister company anywhere.
  ZEEPACK is presented on its own.
- Payment: cash on delivery, or Visa, Mastercard, American Express, Discover or PayPal on an
  invoice sent after the order is confirmed. The site itself takes no card details and has no
  payment gateway. Never show a Stripe mark or a certificate-authority seal (Comodo and the like) —
  neither is true here.
- Every order carries a 100% satisfaction guarantee; returns are free within 15 days.
- Ships custom packaging to all 50 states, including Alaska and Hawaii. Shipping is free to the USA,
  Canada, the UK and Australia.
- Orders placed before 2:00 PM Central Time start processing that day. Handling takes 3 to 5 business
  days and transit 3 to 5 business days, so the shipping policy estimates 6 to 10 business days in total.
- New, unopened orders can be returned within 15 days (see /refund-returns-policy).
- Quote requests usually get a response within 24 hours.
- Low minimum order quantities are available (do not state a number).
- Starting prices per piece: $0.75 (paper, kraft, folding cartons, small boxes), $1.00 (corrugated,
  mailer, shipping boxes), $5.00 (rigid, magnetic, set-up boxes). Final price depends on quantity,
  size, material, printing and finishing. Use the starting price in the page's brief.
- Every box is sized to the product. Printing: CMYK and Pantone. Finishes: foil stamping, embossing,
  debossing, spot UV, soft-touch, matte and gloss lamination. Inserts: paperboard, corrugated, foam, EVA.
- Materials: rigid chipboard with paper wraps, SBS paperboard, kraft board, corrugated board, textured
  and specialty papers, recycled-content board.
- The online configurator (/customize) builds a quote request by box type, size, material, finish and
  quantity. Design support is free.

**Never invent**: clients, brands served, case studies, reviews, numbers of projects or years,
certifications (FSC, ISO), awards, factories or offices in a city, production lead times other than
the shipping policy's, prices other than the starting prices, or local delivery times.

General packaging knowledge (how a structure is made, board calipers, how humidity affects corrugated,
what a supplement facts panel needs, child-resistant rules) is welcome when it is accurate. Public facts
about a place (its industries, ports, interstates, climate, state laws) are welcome when you are sure
of them. If you are not sure, leave it out.

## Location pages

A location page is about the place and what it means for packaging, not about ZEEPACK. Good material:
the industries that buy packaging there, how goods move (ports, rail, interstates, air cargo), climate
effects on board and adhesives, state packaging laws (for example extended producer responsibility
laws in California, Oregon, Colorado, Maine and Minnesota; state cannabis packaging rules), seasonal
buying (tourism, harvest, holidays, trade shows you are sure exist). Do not claim a ZEEPACK facility,
team, client or delivery time in the location. A city page may link to its state page and a state page
may link to its cities.

## Workflow

1. Read `content/_briefs/<type>/<slug>.json` (regenerate with `npx tsx scripts/export-briefs.ts`).
2. Write `content/pages/<type>/<slug>.md`.
3. Run `npx tsx scripts/check-content.ts <type>/<slug>` and fix every message.
4. Re-run after other pages land: cross-page checks compare against everything written so far.
