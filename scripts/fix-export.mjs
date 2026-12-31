// Next.js on Windows writes preload files as __next.student/calendar/__PAGE__.txt,
// but the browser asks for __next.student.calendar.__PAGE__.txt. This moves them.
// On other systems the names are already right and nothing happens.
import { readdirSync, renameSync, rmSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out", import.meta.url));
let moved = 0;

function flatten(folder, parent) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) flatten(path, parent);
    else {
      renameSync(path, join(parent, relative(parent, path).split(sep).join(".")));
      moved += 1;
    }
  }
}

function walk(folder) {
  for (const entry of readdirSync(folder, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "_next") continue;
    const path = join(folder, entry.name);
    if (entry.name.startsWith("__next.")) {
      flatten(path, folder);
      rmSync(path, { recursive: true });
    } else walk(path);
  }
}

walk(root);
if (moved) console.log(`Renamed ${moved} preload files.`);
