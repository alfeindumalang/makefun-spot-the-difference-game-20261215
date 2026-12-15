// Double Take — a spot-the-difference game, handed in for the make.fun bounty
// "Make the best spot the difference game".
//
// This program is the hand-in step only. The game itself is the static site in
// game/ (open game/index.html in a desktop browser; it plays fully offline).
// Here we copy game/ and screenshots/ next to this file into the output
// directory and write dossier.json with the vendored make.fun library, which
// is what the judge reads.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the bounty's scorer applies: a 160 KiB dossier text, at most four
// screenshots of 256 KiB each, and the game tree limits that share /output's
// own entry cap. Passing them here means a local run refuses exactly what
// the scorer would refuse.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(name: string): void {
  const from = join(repoDir, name);
  if (!existsSync(from)) {
    throw new Error(`main.ts: ${name}/ is missing beside main.ts, so there is nothing to hand in`);
  }
  cpSync(from, join(outputDir, name), { recursive: true });
}

if (!existsSync(join(repoDir, 'game', 'index.html'))) {
  throw new Error('main.ts: game/index.html is missing, so the entry has no page to play');
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput('game');
copyIntoOutput('screenshots');
writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, CAPS));
console.log(`Double Take handed in: game/, screenshots/ and dossier.json written to ${outputDir}`);
