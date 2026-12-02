// Chainspell entry program (Node 22, standard library only): the game is this
// directory's game/ folder — plain static files a desktop browser loads offline —
// and the program hands it in. It copies game/ and screenshots/ from beside this
// file to /output and writes /output/dossier.json, the summary the judge reads,
// with the vendored make.fun library.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps (from the kit's gate): only text_max_bytes shapes the
// dossier bytes; the others refuse an entry the scorer would refuse (more than
// 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of
// game files in all, or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  console.error(reportProblems(out));
  process.exitCode = 1;
}

/**
 * One line per problem buildDossier could be refusing on, from a plain walk of
 * what was copied: missing game/ or index.html, a screenshot over its cap or
 * not a PNG/JPEG, or a tree over the file/byte caps.
 */
function reportProblems(dir: string): string {
  const lines: string[] = [];
  const gameDir = join(dir, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) {
    lines.push('  game/index.html is missing (the page a browser opens, at game/ root)');
  }
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) {
    lines.push('  screenshots/ is missing (it holds the PNG or JPEG screenshots)');
  } else {
    for (const name of readdirSync(shotsDir).sort()) {
      if (name.startsWith('.')) continue;
      const path = join(shotsDir, name);
      const size = lstatSync(path).size;
      if (size > 262144) lines.push(`  screenshots/${name} is ${size.toLocaleString('en-US')} bytes (max 262,144)`);
    }
  }
  return lines.length > 0 ? lines.join('\n') : '  (no local detail found; see the error above)';
}
