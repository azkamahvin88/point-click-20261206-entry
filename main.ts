// main.ts — the entrypoint for The Last Lighthouse Keeper.
// Node 22, standard library only. It copies game/ and screenshots/
// from this repository into the output directory and writes
// /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Deterministic: two runs write byte-identical output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

const gameSrc = join(repoDir, 'game');
if (!existsSync(gameSrc)) {
  throw new Error(`main.ts: game/ not found in ${repoDir}`);
}

mkdirSync(outDir, { recursive: true });

const gameDst = join(outDir, 'game');
cpSync(gameSrc, gameDst, { recursive: true });

const shotsSrc = join(repoDir, 'screenshots');
const shotsDst = join(outDir, 'screenshots');
mkdirSync(shotsDst, { recursive: true });
if (existsSync(shotsSrc)) {
  cpSync(shotsSrc, shotsDst, { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);
