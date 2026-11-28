// Checked Friday, a black-friday-deal-finder-01 entry (Node 22, standard library
// only). The site is plain static files in app/ — ES modules and CSS, no
// build step, nothing loaded over the network — and its 48 deals live in
// app/data.js with the source and check time of each. This program hands the
// entry in: it copies app/ and screenshots/ from beside this file into the
// output directory and writes /output/dossier.json with the vendored
// make.fun library, the summary used for scoring. vendor/makefun-frontend.ts
// is the kit's copy, unchanged: the scorer requires dossier.json to be byte
// for byte what its own copy writes.
//
// Serve it locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appSource = join(repoRoot, "app");
const appTarget = join(outputDir, "app");
const shotsSource = join(repoRoot, "screenshots");
const shotsTarget = join(outputDir, "screenshots");

mkdirSync(outputDir, { recursive: true });
cpSync(appSource, appTarget, { recursive: true });
mkdirSync(shotsTarget, { recursive: true });
if (existsSync(shotsSource)) cpSync(shotsSource, shotsTarget, { recursive: true });

// The scorer's own caps (see the kit's reference/gate.json): text_max_bytes
// shapes the dossier text; the other limits refuse an entry the scorer
// would refuse (more than 4 screenshots or one over 256 KiB; more than 993
// files and directories in app/ or 16 MiB of app files, counted beside
// /output's own 1000-entry cap, its screenshots/ and dossier.json).
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
