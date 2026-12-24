// Embervale hand-in (Node 22, standard library only, plain JS syntax): copies game/
// and screenshots/ from beside this file to /output and writes /output/dossier.json
// with buildDossier from the vendored make.fun library, unchanged from the kit.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve the game itself with `node serve.ts`, then open http://localhost:8080.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { lstatSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The output tree must stay readable by the grader: 0755 directories from creation.
process.umask(0o022);
mkdirSync(out, { recursive: true, mode: 0o755 });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true, mode: 0o755 });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps, so a local run refuses exactly what the gate would refuse.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('Embervale handed in: game/, screenshots/ and dossier.json are in', out);
} catch (err) {
  // buildDossier stops at its first refusal; name every oversized path so one local
  // run shows the whole fix list, then exit 1.
  console.error('dossier refused:', err && err.message ? err.message : err);
  for (const line of oversizedPaths(out)) console.error(line);
  process.exitCode = 1;
}

// Every path in the output tree that breaks a size or count cap, with the measurement.
function oversizedPaths(dir) {
  const found = [];
  const walk = (rel) => {
    const abs = rel === '' ? dir : join(dir, rel);
    let entries;
    try {
      entries = readdirSync(abs, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${rel || dir} cannot be read`);
      return;
    }
    for (const entry of entries) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      if (Buffer.byteLength(path) > caps.game_path_max_bytes) {
        found.push(`dossier cap: ${path} is a path of ${Buffer.byteLength(path)} bytes (max ${caps.game_path_max_bytes})`);
      }
      const stat = lstatSync(join(dir, path));
      if (stat.isDirectory()) walk(path);
      else if (stat.isFile() && path.startsWith('screenshots/') && stat.size > caps.screenshots.max_bytes) {
        found.push(`dossier cap: ${path} is ${stat.size} bytes (max ${caps.screenshots.max_bytes})`);
      } else if (!stat.isFile()) {
        found.push(`dossier: ${path} is not a plain file`);
      }
    }
  };
  walk('');
  return found;
}
