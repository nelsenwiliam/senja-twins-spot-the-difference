// Senja Twins hand-in: copy the static game and its screenshots to the
// output directory, then write the dossier the judge reads.
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

for (const part of ["game", "screenshots"]) {
  rmSync(join(out, part), { recursive: true, force: true });
  mkdirSync(join(out, part), { recursive: true });
  cpSync(join(root, part), join(out, part), { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`senja-twins: game, screenshots and dossier (${dossier.length} bytes) written to ${out}`);
