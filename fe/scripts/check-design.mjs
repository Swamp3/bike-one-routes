// Fails on colour literals, raw font sizes/families and unknown var() names in src/.
// shortcut: named colours ("white") are not detected, add them if one slips in.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = fileURLToPath(new URL('../src', import.meta.url));
const RULES = [
  ['colour literal', /(?<![\w&])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgb|hsl)a?\(/gi],
  ['raw font size', /font-size\s*:(?!\s*(?:var\(|inherit))[^;\n]*/g],
  ['raw font family', /font-family\s*:(?!\s*(?:var\(|inherit))[^;\n]*/g],
];

function problems(text, tokens) {
  const found = RULES.flatMap(([name, re]) => [...text.matchAll(re)].map((m) => `${name}: ${m[0]}`));
  for (const [, name] of text.matchAll(/var\((--[\w-]+)/g)) if (!tokens.has(name)) found.push(`unknown token: ${name}`);
  return found;
}

const sample = new Set(['--ink']);
assert.deepEqual(problems('color: var(--ink); font-size: inherit; <div #mapEl>', sample), []);
assert.equal(problems('color: #fff; background: rgba(0,0,0,.5); font-size: 1rem; font-family: Arial; margin: var(--nope)', sample).length, 5);

const css = readFileSync(join(src, 'styles/design-system/tokens.css'), 'utf8');
const tokens = new Set([...css.matchAll(/^\s*(--[\w-]+):/gm)].map((m) => m[1]));
const failures = readdirSync(src, { recursive: true })
  .filter((file) => /\.(scss|css|ts|html|astro)$/.test(file) && !file.startsWith('styles/design-system/'))
  .flatMap((file) => problems(readFileSync(join(src, file), 'utf8').replace(/<meta name="theme-color"[^>]*>/g, ''), tokens).map((p) => `src/${file}: ${p}`));

console.log(failures.length ? failures.join('\n') : 'design: ok');
process.exit(failures.length ? 1 : 0);
