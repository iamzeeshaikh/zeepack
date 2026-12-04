// Writes src/data/lastmod.json: the date each page's own sources last changed
// in git, for <lastmod> in /sitemap.xml.
//
//   node scripts/build-lastmod.mjs
//
// Run it after committing content or template changes, then commit the JSON
// it writes. It reads full git history, so it refuses to run in a shallow
// clone (Vercel's Git builds are shallow and would date every file to the
// clone boundary); the committed JSON is what the build uses.
//
// "files" holds the last commit date of every content/pages/<type>/<slug>.md
// and every src/app/**/page.tsx. src/app/sitemap.ts takes, for each URL, the
// later of its content file and its route template, so a page's date moves
// when its own text or its own page template changes, and NOT when a shared
// header/footer/analytics component does.

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

if (git("rev-parse", "--is-shallow-repository").trim() === "true") {
  console.error("build-lastmod: shallow clone, keeping the committed src/data/lastmod.json");
  process.exit(0);
}

const log = git(
  "log",
  "--format=>%cd",
  "--date=short",
  "--name-only",
  "--",
  "content/pages",
  "src/app",
  "src/lib/content/routes.ts",
);

const files = {};
let date = "";
for (const line of log.split("\n")) {
  if (line.startsWith(">")) date = line.slice(1);
  else if (line && !(line in files)) files[line] = date; // newest commit first
}

const keep = Object.fromEntries(
  Object.entries(files)
    .filter(([f]) => /^content\/pages\/.+\.md$|^src\/app\/.*page\.tsx$|^src\/lib\/content\/routes\.ts$/.test(f))
    .sort(([a], [b]) => a.localeCompare(b)),
);

writeFileSync("src/data/lastmod.json", JSON.stringify({ files: keep }, null, 1) + "\n");
console.log(`build-lastmod: ${Object.keys(keep).length} files dated`);
