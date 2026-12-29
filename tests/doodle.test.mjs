import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { check, contrast, load, palettes, readPalette, resolve, split, toSvg } from '../scripts/lib.mjs';

const folder = new URL('../examples/', import.meta.url), examples = readdirSync(folder).filter((f) => f.endsWith('.json')).map((f) => load(new URL(f, folder).pathname));
const box = (over = {}) => ({ palette: 279, shapes: [{ type: 'fill', d: 'M45 35L165 35L165 135L45 135Z' }, { type: 'line', d: 'M40 30L160 30L160 130L40 130Z' }], ...over });

test('every example passes without errors', () => { for (const e of examples) assert.deepEqual(check(e).errors, [], e.name); });
test('SKILL.md names every example', () => { const t = readFileSync(new URL('../SKILL.md', import.meta.url), 'utf8'); for (const e of examples) assert.ok(t.includes(`\`${e.name}\``), e.name); });
test('every palette is complete and its ink can be seen', () => { for (const n of Object.keys(palettes)) { const p = readPalette(n); assert.ok(contrast(p.ink, p.background) >= 2.5, `${n}: ${contrast(p.ink, p.background)}`); } });
test('a good drawing has nothing to report', () => { const { errors, warnings } = check(box()); assert.deepEqual([errors, warnings], [[], []]); });
test('finds what is wrong', () => {
  const error = (s) => check(box({ shapes: [s] })).errors.join();
  assert.match(error({ type: 'line', d: 'm10 20l5 5' }), /only takes M, L, C and Z/);
  assert.match(error({ type: 'line', d: 'M10 20L5 5"/><script>' }), /only takes/);
  assert.match(error({ type: 'star' }), /type/); assert.match(error({ type: 'dot', cx: 1 }), /cx, cy and r/);
  assert.match(error({ type: 'line', d: 'M10 20L300 20' }), /leaves/);
  assert.match(check(box({ palette: 9999 })).errors.join(), /does not exist/); assert.match(check(box({ palette: { background: 'red', ink: '#000000', fill: '#000000' } })).errors.join(), /background/);
  assert.match(check({}).errors.join(), /shapes/);
});
test('warns about size, place and order', () => {
  const { warnings } = check(box({ shapes: [{ type: 'line', d: 'M10 10L50 10L50 50L10 50Z' }, { type: 'fill', d: 'M12 12L52 12L52 52L12 52Z' }] }));
  for (const w of [/off center/, /small/, /Fills go first/]) assert.match(warnings.join(), w);
});
test('writes the SVG', () => {
  const svg = toSvg(box(), { title: 'A <box> & more' });
  assert.match(svg, /<title>A &lt;box> &amp; more<\/title>/); assert.match(svg, /<rect/); assert.doesNotMatch(toSvg(box(), { transparent: true }), /<rect/);
});
test('a fill follows its line, also when the drawing turns and moves', () => {
  const shapes = [{ type: 'fill', of: 2 }, { type: 'line', d: 'M40 30L160 30L160 130L40 130Z' }, { type: 'dot', cx: 100, cy: 50, r: 4 }];
  assert.equal(resolve(box({ shapes })).shapes[0].d, 'M45 35L165 35L165 135L45 135Z'); assert.deepEqual(check(box({ shapes })).errors, []);
  const turned = resolve(box({ shapes, rotate: 90, move: [0, 5] })).shapes;
  assert.equal(turned[1].d, 'M150 25L150 145L50 145L50 25Z'); assert.equal(turned[0].d, 'M155 30L155 150L55 150L55 30Z'); assert.deepEqual([turned[2].cx, turned[2].cy], [130, 85]);
  assert.match(check(box({ shapes: [{ type: 'fill', of: 7 }] })).errors.join(), /number of a line/); assert.match(check(box({ move: 3 })).errors.join(), /move/);
});
test('the title comes from the file', () => assert.match(toSvg(box({ title: 'A box' })), /<title>A box<\/title>/));
test('the example in SKILL.md works', () => { const t = readFileSync(new URL('../SKILL.md', import.meta.url), 'utf8'); const json = t.split('```json')[1].split('```')[0]; assert.deepEqual(check(JSON.parse(json)).errors, []); });
test('splits a curve without changing its shape', () => {
  assert.deepEqual(split('M0 0C0 40 40 80 80 80', 0.5), ['M0 0C0 20 10 40 25 55', 'M25 55C40 70 60 80 80 80']);
  assert.throws(() => split('M0 0L10 10', 0.5), /one curve/); assert.throws(() => split('M0 0C0 40 40 80 80 80', 2), /between 0 and 1/);
});
test('a fill with its own path only slips when asked', () => {
  const d = 'M40 30L160 30L160 130L40 130Z', at = (s) => resolve(box({ shapes: [s] })).shapes[0];
  assert.equal(at({ type: 'fill', d }).d, d); assert.deepEqual(at({ type: 'fill', slip: true, d }), { type: 'fill', d: 'M45 35L165 35L165 135L45 135Z' });
  for (const s of [{ type: 'line', slip: true, d }, { type: 'fill', slip: 5, d }]) assert.match(check(box({ shapes: [s] })).errors.join(), /"slip"/);
});
test('every gallery doodle passes without errors', () => { const g = new URL('../gallery/', import.meta.url); for (const f of readdirSync(g)) assert.deepEqual(check(load(new URL(f, g).pathname)).errors, [], f); });
