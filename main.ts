// FridayFinder 2026 — entry program (Node 22, standard library only).
// Copies app/ and screenshots/ from this repository to the output
// directory and writes /output/dossier.json with buildDossier from
// vendor/makefun-frontend.ts, exactly as the bounty requires.
// The output is deterministic: files are copied in sorted order and the
// dossier is built from those files alone, so two runs write the same bytes.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyTree(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true });
  const entries = readdirSync(src).sort();
  for (const name of entries) {
    const from = join(src, name);
    const to = join(dst, name);
    const st = statSync(from);
    if (st.isDirectory()) {
      copyTree(from, to);
    } else if (st.isFile()) {
      cpSync(from, to);
    }
  }
}

const appSrc = join(repoRoot, "app");
const shotsSrc = join(repoRoot, "screenshots");
if (!existsSync(appSrc)) throw new Error("main.ts: no app/ directory next to main.ts");
if (!existsSync(shotsSrc)) throw new Error("main.ts: no screenshots/ directory next to main.ts");

mkdirSync(outDir, { recursive: true });
copyTree(appSrc, join(outDir, "app"));
copyTree(shotsSrc, join(outDir, "screenshots"));

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`wrote ${join(outDir, "dossier.json")} (${dossier.length} bytes)`);
