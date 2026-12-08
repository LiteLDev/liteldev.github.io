// What the pictures of text in a grid of cells share (terminal/, editor/): the fonts of Windows that draw them, served
// to the page so that it lays its text out with them on any OS, and the rectangle of a note whose target is text.
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

/** Consolas, and Microsoft YaHei (whose Latin letters are Segoe UI's) for the tabs: fonts of Windows. */
export const WINDOWS_FONTS = process.env.LEVIMC_SHOTS_WINDOWS_FONTS || 'C:/Windows/Fonts';
export const FONT_FILES = { consolas: 'consola.ttf', consolasBold: 'consolab.ttf', yahei: 'msyh.ttc' };
const SYMBOL_FILE = 'seguisym.ttf';

/** A node module from LEVIMC_FONTKIT_DIR (npm i fontkit@2.0.4 @xterm/headless@5.5.0 there). */
export function requireFrom(name) {
  const dir = process.env.LEVIMC_FONTKIT_DIR || process.cwd();
  return createRequire(path.join(dir, 'noop.js'))(name);
}

/** A font file of the folder, whatever the case of its name (consola.ttf on Windows, Consola.ttf in Office for Mac). */
export function fontFile(name) {
  const found = readdirSync(WINDOWS_FONTS).find((f) => f.toLowerCase() === name.toLowerCase());
  if (!found) throw new Error(`${name} is not in ${WINDOWS_FONTS}: set LEVIMC_SHOTS_WINDOWS_FONTS.`);
  return path.join(WINDOWS_FONTS, found);
}

/** The font without its empty tables, which Chromium's font sanitizer refuses (the Consolas of Office for Mac has one). */
export function dropEmptyTables(buf) {
  if (buf.toString('latin1', 0, 4) === 'ttcf') return buf;
  const n = buf.readUInt16BE(4);
  const tables = [];
  for (let i = 0; i < n; i++) {
    const o = 12 + i * 16;
    tables.push({ tag: buf.toString('latin1', o, o + 4), sum: buf.readUInt32BE(o + 4), off: buf.readUInt32BE(o + 8), len: buf.readUInt32BE(o + 12) });
  }
  const kept = tables.filter((t) => t.len > 0);
  if (kept.length === n) return buf;
  const head = 12 + kept.length * 16;
  const dir = Buffer.alloc(head);
  buf.copy(dir, 0, 0, 12);
  dir.writeUInt16BE(kept.length, 4);
  const p = 2 ** Math.floor(Math.log2(kept.length));
  dir.writeUInt16BE(p * 16, 6);
  dir.writeUInt16BE(Math.log2(p), 8);
  dir.writeUInt16BE(kept.length * 16 - p * 16, 10);
  const parts = [];
  let off = head;
  kept.forEach((t, i) => {
    const o = 12 + i * 16;
    dir.write(t.tag, o, 'latin1');
    dir.writeUInt32BE(t.sum, o + 4);
    dir.writeUInt32BE(off, o + 8);
    dir.writeUInt32BE(t.len, o + 12);
    const pad = (4 - (t.len % 4)) % 4;
    parts.push(buf.subarray(t.off, t.off + t.len), Buffer.alloc(pad));
    off += t.len + pad;
  });
  return Buffer.concat([dir, ...parts]);
}

/**
 * The fonts of Windows: fontkit, the files (by the key the page's @font-face URLs name), and the `fonts` of
 * dom-to-svg.mjs. The page loads them from https://levimc-shots.fonts/<key>: see routeFonts.
 */
export function windowsFonts() {
  const fontkit = requireFrom('fontkit');
  const files = Object.fromEntries(Object.entries(FONT_FILES).map(([k, f]) => [k, fontFile(f)]));
  const fonts = { Consolas: { 400: files.consolas, 700: files.consolasBold }, 'Microsoft YaHei': { 400: files.yahei } };
  // Segoe UI Symbol, where the console falls back for a character Consolas lacks (pnpm's ✓), when the folder has it.
  const symbol = readdirSync(WINDOWS_FONTS).find((f) => f.toLowerCase() === SYMBOL_FILE);
  if (symbol) {
    files.symbol = path.join(WINDOWS_FONTS, symbol);
    fonts['Segoe UI Symbol'] = { 400: files.symbol };
  }
  return { fontkit, files, fonts };
}

/** The @font-face rules of the fonts that routeFonts serves. */
export const FONT_FACES = `@font-face{font-family:Consolas;src:url(https://levimc-shots.fonts/consolas);font-weight:400}
    @font-face{font-family:Consolas;src:url(https://levimc-shots.fonts/consolasBold);font-weight:700}
    @font-face{font-family:"Microsoft YaHei";src:url(https://levimc-shots.fonts/yahei)}
    @font-face{font-family:"Segoe UI Symbol";src:url(https://levimc-shots.fonts/symbol)}`;

/** Serves the font files to the page at https://levimc-shots.fonts/<key>. */
export function routeFonts(page, files) {
  return page.route('https://levimc-shots.fonts/**', (route) =>
    route.fulfill({ body: dropEmptyTables(readFileSync(files[path.basename(new URL(route.request().url()).pathname)])), headers: { 'content-type': 'font/ttf' } }),
  );
}

export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const round = (v) => Math.round(v * 100) / 100;

/**
 * The rectangle of a note's text on a screen of lines (`text`, one string a row): `match` (its first occurrence, or
 * the nth), down to the line with `to`; `whole`: as wide as the whole lines; `line`: from the left of the screen.
 * `metrics`: the left and top of the first cell, the width of a cell (`ch`) and the height of a row (`line`).
 */
export function gridTarget(note, text, metrics) {
  const find = (needle, from = 0, nth = 1) => {
    let seen = 0;
    for (let y = from; y < text.length; y++) {
      let at = -1;
      while ((at = text[y].indexOf(needle, at + 1)) >= 0) {
        if (++seen === nth) return { y, x: at };
      }
    }
    throw new Error(`Nothing on the screen says "${needle}".`);
  };
  const a = find(note.match, 0, note.nth ?? 1);
  let x0 = a.x;
  let x1 = a.x + (note.whole ? text[a.y].length - a.x : note.match.length);
  let y1 = a.y;
  if (note.to) {
    const b = find(note.to, a.y);
    y1 = b.y;
    x1 = Math.max(x1, b.x + note.to.length);
    for (let y = a.y; y <= y1; y++) x1 = Math.max(x1, note.whole ? text[y].length : 0);
  }
  if (note.line) {
    x0 = 0;
    for (let y = a.y; y <= y1; y++) x1 = Math.max(x1, text[y].length);
  }
  // The text of the lines, without their leading: annotate.mjs draws a box 4 pixels wider and 2 higher at each side,
  // which then stays between the lines above and below.
  return {
    x: round(metrics.left + x0 * metrics.ch),
    y: round(metrics.top + a.y * metrics.line + 3),
    width: round((x1 - x0) * metrics.ch),
    height: round((y1 - a.y + 1) * metrics.line - 6),
  };
}
