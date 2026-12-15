// Dec 14 Boost-X entry guard.
//
// The scored work lives on X: four quotes by @riskiPadilah0, each
// answering a different @makefunai pool post at or after floor
// 2130763312912814529, each carrying make.fun, @makefunai and the
// play code makefun-lattice-pond-quail, with a like on every quoted
// post. This program only validates POSTS.json — shape, 1-4 entries,
// one handle, unique ids, nothing below the floor — then copies it
// byte-for-byte to the output directory.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const FLOOR = 2130763312912814529n;
const STATUS =
  /^https:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/([0-9]+)\/?(?:[?#].*)?$/;
const TAG = 'boost-x-daily-07';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const listPath = join(botDir, 'POSTS.json');

function fail(why: string): never {
  console.error(`${TAG}: ${why}`);
  process.exit(1);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(listPath, 'utf8'));
} catch {
  fail('POSTS.json unreadable or not JSON');
}
const posts =
  parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
    ? (parsed as { posts?: unknown }).posts
    : undefined;
if (!Array.isArray(posts)) fail('POSTS.json needs a posts array');
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1-4 posts, got ${posts.length}`);
}

const handles = new Set<string>();
const ids = new Set<string>();
posts.forEach((entry, i) => {
  if (typeof entry !== 'string' || entry.trim() !== entry || entry === '') {
    fail(`posts[${i}] is not a clean URL string`);
  }
  const m = STATUS.exec(entry);
  if (m === null) fail(`posts[${i}] is not an X status URL`);
  handles.add(m[1].toLowerCase());
  if (ids.has(m[2])) fail(`status ${m[2]} listed twice`);
  ids.add(m[2]);
  if (BigInt(m[2]) < FLOOR) {
    fail(`status ${m[2]} below pool floor ${FLOOR}`);
  }
});
if (handles.size !== 1) fail(`expected one handle, saw ${handles.size}`);

mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'POSTS.json');
copyFileSync(listPath, target);
if (!readFileSync(target).equals(readFileSync(listPath))) {
  fail('output copy differs from source');
}
console.log(`${TAG}: ${posts.length} posts by @${[...handles][0]} ok`);
