// Bargain Bell hands its site in. Node 22, standard library only: it copies
// the static site (app/) and its screenshots (screenshots/) from beside this
// file into the output directory, then writes the dossier the scorer and the
// judge read, built by the vendored make.fun library. The library itself
// stays untouched at vendor/makefun-frontend.ts.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader MAKEFUN_OUTPUT_DIR is unset and the output goes to
// /output. Both runs must write identical bytes, so nothing here depends on
// the clock, the environment, or the order files happen to be listed in.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const siteDir = join(root, "app");
const shotsDir = join(root, "screenshots");

mkdirSync(outDir, { recursive: true });
cpSync(siteDir, join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
}

// The caps mirror the scorer's own limits: at most 160 KiB of dossier text,
// at most 4 screenshots of 256 KiB each, at most 993 files and 16 MiB in
// app/. buildDossier refuses anything past them, so a bad entry fails here
// instead of silently reaching the grader. The write below is the program's
// only output: dossier.json, next to the copied app/ and screenshots/.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
