/** Turns a list of shapes into an SVG, and checks it. No dependencies. */
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';

export const [WIDTH, HEIGHT] = [200, 160];
const LINE = 5.5;
/** How far a fill slips from its line, to the right and down. */
const SLIP = 5;
export const palettes = JSON.parse(readFileSync(new URL('../palettes.json', import.meta.url), 'utf8'));

const NUMBER = '-?\\d{1,3}(?:\\.\\d)?';
/** Absolute M, L, C and Z only, so every number is a point on the page. */
const PATH = new RegExp(`^(?:M${NUMBER} ${NUMBER}(?:C${NUMBER}(?: ${NUMBER}){5}|L${NUMBER} ${NUMBER})+Z?)+$`);
const HEX = /^#[\da-f]{6}$/i;

const light = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

/** A palette is a number from palettes.json, or four colors of your own. */
export function readPalette(p) {
  const found = typeof p === 'object' && p ? p : palettes[p];
  if (!found) throw new Error(`palette ${p} does not exist: use a number from palettes.json or { background, ink, fill, fill2 }`);
  for (const k of ['background', 'ink', 'fill', 'fill2']) if (found[k] === undefined ? k !== 'fill2' : !HEX.test(found[k])) throw new Error(`palette: "${k}" must look like #1c1a17`);
  return { ...found, fill2: found.fill2 ?? found.fill };
}
const round = (v) => Math.round(v * 10) / 10;
const mapPath = (d, f) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => f(+x, +y).map(round).join(' '));
/** Works out the shortcuts: "rotate" and "move" for the whole drawing, then the fills that slip: with "of", which copies a line, or with "slip", which moves their own "d". */
export function resolve(doodle) {
  const { rotate = 0, move = [0, 0], shapes } = doodle, a = (rotate * Math.PI) / 180, [mx, my] = move, [ox, oy] = [WIDTH / 2, HEIGHT / 2];
  const place = (x, y) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a) + mx, oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a) + my];
  const placed = !rotate && !mx && !my ? shapes : shapes.map((s) => { if (s.type === 'dot') { const [cx, cy] = place(s.cx, s.cy).map(round); return { ...s, cx, cy }; } return s.d ? { ...s, d: mapPath(s.d, place) } : s; });
  return { ...doodle, shapes: placed.map(({ of, slip, ...s }) => (of === undefined && !slip ? s : { ...s, d: mapPath(of === undefined ? s.d : placed[of - 1].d, (x, y) => [x + SLIP, y + SLIP]) })) };
}
const points = (d) => { const n = d.match(/-?\d+(?:\.\d)?/g).map(Number); return n.flatMap((v, i) => (i % 2 ? [] : [[v, n[i + 1]]])); };
/** Points along the drawing itself. Control points of a curve do not count: the curve does not touch them. */
function along(d) {
  const out = []; let at = [0, 0];
  for (const [, c, rest] of d.matchAll(/([MLC])([^MLCZ]*)/g)) {
    const p = points(rest);
    if (c === 'C') for (let t = 0.125; t <= 1; t += 0.125) out.push([0, 1].map((k) => (1 - t) ** 3 * at[k] + 3 * (1 - t) ** 2 * t * p[0][k] + 3 * (1 - t) * t ** 2 * p[1][k] + t ** 3 * p[2][k])); else out.push(p[0]);
    at = p.at(-1);
  }
  return out;
}
/** How far the ink goes, with the thickness of the pen. */
const reach = (shapes) => {
  const all = shapes.flatMap((s) => { const pen = s.type === 'line' ? (s.width ?? LINE) / 2 : s.type === 'dot' ? s.r : 0; return (s.type === 'dot' ? [[s.cx, s.cy]] : along(s.d)).flatMap(([x, y]) => [[x - pen, y - pen], [x + pen, y + pen]]); }), [x, y] = [0, 1].map((k) => all.map((p) => p[k]));
  return { x0: Math.min(...x), x1: Math.max(...x), y0: Math.min(...y), y1: Math.max(...y) };
};

/** Errors stop the drawing from being saved. Warnings are things worth a second look. */
export function check(doodle) {
  const errors = [], warnings = [], shapes = doodle?.shapes;
  if (!Array.isArray(shapes) || !shapes.length) return { errors: ['"shapes" is missing or empty'], warnings };
  if (doodle.rotate !== undefined && !Number.isFinite(doodle.rotate)) errors.push('"rotate" must be a number of degrees');
  if (doodle.move !== undefined && !(Array.isArray(doodle.move) && doodle.move.length === 2 && doodle.move.every(Number.isFinite))) errors.push('"move" must look like [10, -4]');
  shapes.forEach((s, n) => {
    const say = (t) => errors.push(`shape ${n + 1}: ${t}`);
    if (!['fill', 'line', 'dot'].includes(s?.type)) return say('"type" must be fill, line or dot');
    if (s.color !== undefined && ![1, 2, 3].includes(s.color)) say('"color" must be 1 (ink), 2 (fill) or 3 (fill2)');
    if (s.width !== undefined && !(s.width >= 1 && s.width <= 20)) say('"width" must be from 1 to 20');
    if (s.slip !== undefined && (s.slip !== true || s.type !== 'fill' || s.of !== undefined)) say('"slip" is only true, and only goes in a fill with its own "d". A fill with "of" already slips');
    if (s.type === 'dot') { if (![s.cx, s.cy, s.r].every(Number.isFinite) || s.r <= 0) say('a dot needs cx, cy and r'); } else if (s.of !== undefined) { const line = shapes[s.of - 1]; if (s.type !== 'fill' || s.d !== undefined || line?.type !== 'line' || typeof line.d !== 'string') say('"of" goes in a fill without "d", and holds the number of a line, counting from 1'); } else if (typeof s.d !== 'string' || !PATH.test(s.d)) say('"d" only takes M, L, C and Z, with one space between numbers and at most one decimal: M10 20C15 30 25 30 30 20Z');
  });
  let colors; try { colors = readPalette(doodle.palette); } catch (e) { errors.push(e.message); }
  if (errors.length) return { errors, warnings };
  const { x0, x1, y0, y1 } = reach(resolve(doodle).shapes), [w, h] = [x1 - x0, y1 - y0];
  const free = Math.min(x0, y0, WIDTH - x1, HEIGHT - y1), offFrame = free < 0;
  if (offFrame) errors.push(`the drawing leaves the ${WIDTH} by ${HEIGHT} frame: it goes from ${Math.round(x0)},${Math.round(y0)} to ${Math.round(x1)},${Math.round(y1)}`);
  else if (free < 5) warnings.push(`only ${Math.floor(free * 10) / 10} free at one of the edges, counting the pen. Leave at least 5`);
  if (Math.abs((x0 + x1) / 2 - WIDTH / 2) > 11 || Math.abs((y0 + y1) / 2 - HEIGHT / 2) > 11) warnings.push(`off center: the middle is at ${Math.round((x0 + x1) / 2)},${Math.round((y0 + y1) / 2)}, not 100,80`);
  if (h < 85 && w < 120) warnings.push(`small: ${Math.round(w)} by ${Math.round(h)}. Aim for about 110 to 130 tall, or 140 to 170 wide`);
  if (shapes.length > 18) warnings.push(`${shapes.length} shapes is a lot: most doodles have 7 to 13`);
  if (!shapes.some((s) => s.type === 'fill')) warnings.push('no fill: the second ink is missing');
  if (shapes.findLastIndex((s) => s.type === 'fill') > shapes.findIndex((s) => s.type !== 'fill')) warnings.push('a fill comes after a line, so it covers the line. Fills go first');
  if (contrast(colors.ink, colors.background) < 2.8) warnings.push('the ink is hard to see on the background');
  if (shapes.some((s) => s.type !== 'fill') && contrast(colors.ink, colors.fill) < 1.6) warnings.push('the ink is close to the fill in this palette: a face or a detail on top of the fill will be hard to see');
  return { errors, warnings, offFrame };
}

export function toSvg(doodle, { transparent = false, title = doodle.title } = {}) {
  const c = readPalette(doodle.palette), ink = { 1: c.ink, 2: c.fill, 3: c.fill2 };
  const tag = (s) => (s.type === 'dot' ? `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r}" fill="${ink[s.color ?? 1]}" stroke="none"/>`
    : s.type === 'fill' ? `<path d="${s.d}" fill="${ink[s.color ?? 2]}" stroke="none"/>` : `<path d="${s.d}"${s.color && s.color !== 1 ? ` stroke="${ink[s.color]}"` : ''}${s.width && s.width !== LINE ? ` stroke-width="${s.width}"` : ''}/>`);
  const label = title ? ` role="img"` : ' aria-hidden="true"', safe = title?.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}"${label} fill="none" stroke="${c.ink}" stroke-width="${LINE}" stroke-linecap="round" stroke-linejoin="round">\n${safe ? `<title>${safe}</title>\n` : ''}${transparent ? '' : `<rect width="${WIDTH}" height="${HEIGHT}" fill="${c.background}" stroke="none"/>\n`}${resolve(doodle).shapes.map(tag).join('\n')}\n</svg>\n`;
}
export const load = (file) => ({ name: basename(file, '.json'), ...JSON.parse(readFileSync(file, 'utf8')) });

/** Cuts one C curve in two that keep its shape. */
export function split(d, t) {
  const m = d.match(/^M([^MLCZ]+)C([^MLCZ]+)$/), p = m && points(`${m[1]} ${m[2]}`);
  if (p?.length !== 4 || !(t > 0 && t < 1)) throw new Error('split needs one curve, "M20 80C20 40 60 20 100 20", and a number between 0 and 1');
  const between = (l) => l.slice(1).map((q, n) => [0, 1].map((k) => l[n][k] + (q[k] - l[n][k]) * t));
  const a = between(p), b = between(a), [c] = between(b), write = (s, ...r) => `M${s.map(round).join(' ')}C${r.flat().map(round).join(' ')}`;
  return [write(p[0], a[0], b[0], c), write(c, b[1], a[2], p[3])];
}
