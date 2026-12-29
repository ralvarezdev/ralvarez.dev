import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/** Recursively lists file paths under `dir`. */
export function walk(dir, { skipDot = false, skipDirs = [] } = {}) {
  const skipped = new Set(skipDirs);
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (skipped.has(entry.name)) continue;
    if (skipDot && entry.name.startsWith('.')) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, { skipDot, skipDirs }));
    else out.push(full);
  }
  return out;
}
