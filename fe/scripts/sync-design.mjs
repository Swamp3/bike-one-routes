// Copies the Bike One design system (tokens and fonts) from bike-one-shop into src/styles/design-system/.
// The app builds from this copy only. Never edit the copied files by hand.
//   pnpm design:sync [path/to/design-system/dist]
import { cpSync, existsSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = resolve(process.argv[2] ?? fileURLToPath(new URL('../../../bike-one-shop/design-system/dist', import.meta.url)));
const target = fileURLToPath(new URL('../src/styles/design-system', import.meta.url));
const items = ['tokens.css', 'tokens-dark.css', 'tokens.mjs', 'fonts.css', 'fonts'];

// check everything before deleting anything, so a wrong path leaves the current copy intact
const missing = items.filter((item) => !existsSync(join(source, item)));
if (missing.length) {
  console.error(`Not found in ${source}: ${missing.join(', ')}`);
  process.exit(1);
}
rmSync(join(target, 'fonts'), { recursive: true, force: true });
for (const item of items) cpSync(join(source, item), join(target, item), { recursive: true });
console.log(`Copied design system from ${source}. Review with: git diff --stat`);
