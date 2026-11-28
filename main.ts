// Gobble Run — Turkey Escape: the entrypoint (Node 22, standard library only).
//
// This program hands the game in. It finds the repository root from this file's
// own location, empties the previous hand-in out of the output directory (the
// directory itself is never removed — the grader owns it), copies game/ and
// screenshots/ into it, and writes /output/dossier.json with the vendored
// make.fun library, which the scorer re-derives byte for byte.
//
// Run it outside the grader with:
//   MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

// Paths are always resolved from this file, never from the working directory,
// so the program behaves the same wherever the grader invokes it.
const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the gate applies to a hand-in. Only text_max_bytes shapes the
// dossier bytes; the rest make this program refuse exactly where the scorer
// would, instead of handing in an entry it would reject.
const DOSSIER_CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function clearPreviousHandIn(dir) {
  // Remove only the entries this program owns, never the directory itself.
  for (const entry of ['game', 'screenshots', 'dossier.json']) {
    const target = join(dir, entry);
    if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  }
}

function copyEntryFiles() {
  mkdirSync(outputDir, { recursive: true });
  clearPreviousHandIn(outputDir);
  cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), {
      recursive: true,
    });
  }
}

function writeDossierFile() {
  const dossier = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
}

copyEntryFiles();
writeDossierFile();
console.log(`Gobble Run handed in to ${outputDir}`);
