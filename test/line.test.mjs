// The terminal look must line up whatever colours are on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'tsup';

const out = mkdtempSync(join(tmpdir(), 'lt-line-'));
await build({ entry: ['src/cli/line.ts'], outDir: out, format: ['cjs'], noExternal: [/.*/], silent: true, config: false, dts: false });
const { stops, ticket, track, visible } = createRequire(import.meta.url)(join(out, 'line.js'));
test.after(() => rmSync(out, { recursive: true, force: true }));

test('a ticket is a straight-sided box with a cut', () => {
  const rows = ticket('Pro', ['Until  1/1/2030', 'Models  Unlimited']).split('\n');
  assert.equal(new Set(rows.map(visible)).size, 1, rows.join('\n'));
  assert.equal(rows.filter((r) => r.includes('╌')).length, 1);
  assert.equal(ticket('Alone', []).includes('╌'), false);
});

test('stops line up over their names', () => {
  const [rail, names] = stops(['Add data', 'Train', 'Run it'], 1).replace(/\x1b\[[0-9;]*m/g, '').split('\n');
  assert.deepEqual(['●', '◉', '○'].map((c) => rail.indexOf(c)), ['Add', 'Train', 'Run'].map((w) => names.indexOf(w)));
});

test('progress stays between 0 and 100', () => {
  for (const [given, shown] of [[-5, '0%'], [50, '50%'], [170, '100%'], [NaN, '0%']]) assert.ok(track(given).endsWith(` ${shown}`));
});
