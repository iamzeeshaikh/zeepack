# Retired pages

Content of pages that were merged into a kept page. Nothing here is rendered or checked.

- `src/data/retired-urls.json` maps each retired path to its target. `next.config.ts` serves the 301s
  from it, and the style lists, both sitemaps and the content checker leave those paths out.
- To bring a page back: remove its line from the JSON, move its file back to `content/pages/<type>/`,
  run `node scripts/build-lastmod.mjs` and commit.
