#!/usr/bin/env node
/** check, look and save. Run it without arguments for help. */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { check, load, palettes, readPalette, split, toSvg } from './lib.mjs';

const HELP = `doodle check <file.json...>                       finds mistakes
doodle look  <file.json...> --out sheet.png       draws a sheet to look at, big and at stamp size
             [--with cat-on-shelf,bread]          puts finished examples beside yours
doodle save  <file.json...> --to <folder>         writes one SVG per file
             [--transparent] [--force]
doodle split "M.. ..C.." 0.4                      cuts one curve in two, same shape
doodle palettes --out palettes.png                draws every palette`;

const [command, ...rest] = process.argv.slice(2), files = [], options = {};
while (rest.length) { const a = rest.shift(); if (!a.startsWith('--')) files.push(a); else options[a.slice(2)] = ['transparent', 'force'].includes(a.slice(2)) ? true : rest.shift(); }
const stop = (t) => { console.error(t); process.exit(1); };

function chrome() {
  const known = [process.env.CHROME_PATH, '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'];
  return known.find((p) => p && existsSync(p)) ?? stop('Chrome was not found. Set CHROME_PATH, or save the SVG and ask the user to look at it.');
}
function picture(html, width, height, out) {
  const folder = mkdtempSync(join(tmpdir(), 'doodle-')), page = join(folder, 'page.html'), target = resolve(out);
  mkdirSync(dirname(target), { recursive: true }); writeFileSync(page, html);
  try { execFileSync(chrome(), ['--headless', '--disable-gpu', '--hide-scrollbars', '--no-first-run', `--user-data-dir=${join(folder, 'profile')}`, `--window-size=${width},${height}`, `--screenshot=${target}`, pathToFileURL(page).href], { stdio: 'ignore', timeout: 60_000 }); }
  finally { rmSync(folder, { recursive: true, force: true, maxRetries: 3 }); }
  console.log(`Open ${target} and look at it.`);
}
const text = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** A drawing that only leaves the frame can still be looked at. */
function inspect(list, looking) {
  let fine = true;
  for (const d of list) {
    const { errors, warnings, offFrame } = check(d);
    if (errors.length > (looking && offFrame ? 1 : 0)) fine = false;
    console.log(`${errors.length ? 'ERROR' : warnings.length ? 'WARN ' : 'VALID'} ${d.name}${[...errors, ...warnings].map((t) => `\n      ${t}`).join('')}`);
  }
  const twice = list.map((d) => d.palette).filter((p, n, l) => typeof p !== 'object' && l.indexOf(p) !== n);
  if (twice.length && list.length < 20) console.log(`Note: palette ${[...new Set(twice)].join(', ')} is used more than once.`);
  return fine;
}

if (command === 'palettes') {
  const all = Object.entries(palettes), sample = load(fileURLToPath(new URL('../examples/bread.json', import.meta.url)));
  picture(`<style>body{margin:12px;display:grid;grid-template-columns:repeat(6,1fr);gap:12px;font:700 20px system-ui}svg{display:block}</style>${all.map(([n]) => `<div>${toSvg({ ...sample, palette: n, shapes: [...sample.shapes, { type: 'fill', color: 3, d: 'M160 20L184 20L184 44L160 44Z' }] })}${n}</div>`).join('')}`, 1280, Math.ceil(all.length / 6) * 215 + 20, options.out ?? 'palettes.png');
} else if (command === 'split' && files.length === 2) {
  try { console.log(split(files[0], Number(files[1])).join('\n')); } catch (e) { stop(e.message); }
} else if (['check', 'look', 'save'].includes(command) && files.length) {
  let list; try { list = files.map(load); } catch (e) { stop(e.message); }
  if (!inspect(list, command === 'look')) process.exit(1);
  if (command === 'look') {
    const beside = (options.with ?? '').split(',').filter(Boolean).map((n) => { const f = fileURLToPath(new URL(`../examples/${n}.json`, import.meta.url)); return existsSync(f) ? { ...load(f), example: true } : stop(`there is no example called ${n}`); });
    const all = [...list, ...beside], columns = Math.min(3, all.length);
    picture(`<style>body{margin:16px;display:grid;grid-template-columns:repeat(${columns},480px);gap:16px;font:600 18px system-ui}figure{margin:0}.big svg{display:block;width:480px}figcaption{display:flex;gap:12px;align-items:center;height:64px}figcaption svg{width:70px;flex:none}</style>${all.map((d) => `<figure><div class="big">${toSvg(d)}</div><figcaption>${toSvg(d)}${text(d.name)}${d.example ? ' (example)' : ''}</figcaption></figure>`).join('')}`, columns * 496 + 16, Math.ceil(all.length / columns) * 464 + 16, options.out ?? 'sheet.png');
  }
  if (command === 'save') {
    const to = resolve(options.to ?? '.'); mkdirSync(to, { recursive: true });
    for (const d of list) {
      const target = join(to, `${d.name}.svg`);
      if (existsSync(target) && !options.force) stop(`${target} already exists. Use --force to replace it.`);
      readPalette(d.palette); writeFileSync(target, toSvg(d, options)); console.log(`Saved ${target}`);
    }
  }
} else { console.log(HELP); process.exit(command ? 1 : 0); }
