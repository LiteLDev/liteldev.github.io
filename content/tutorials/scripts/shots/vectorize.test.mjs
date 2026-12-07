// Tests of the parts of the vector screens that need no browser: the tracer of pictures (vectorize.mjs) and the
// geometry of dom-to-svg.mjs.
import assert from 'node:assert/strict';
import test from 'node:test';
import { fakeBoldWidth, roundRect } from './dom-to-svg.mjs';
import { traceMask, vectorizeImage } from './vectorize.mjs';

/** RGBA pixels from rows of characters: '.' transparent, any other character a colour of `colors`. */
function pixels(rows, colors) {
  const width = rows[0].length;
  const rgba = new Uint8Array(width * rows.length * 4);
  rows.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      rgba.set([...colors[ch], 255], (y * width + x) * 4);
    }),
  );
  return { rgba, width, height: rows.length };
}

test('traceMask outlines the set pixels along their edges, holes included', () => {
  const mask = Uint8Array.from([1, 1, 1, 1, 0, 1, 1, 1, 1]);
  const loops = traceMask(mask, 3, 3);
  assert.equal(loops.length, 2);
  const corners = loops.map((l) => l.map((p) => p.join(',')).sort().join(' ')).sort();
  assert.deepEqual(corners, ['0,0 0,3 3,0 3,3', '1,1 1,2 2,1 2,2']);
});

test('vectorizeImage paints each colour as a path, darkest first, each covering the lighter ones', () => {
  const { rgba, width, height } = pixels(['ab', 'ab'], { a: [0, 0, 0], b: [255, 255, 255] });
  const svg = vectorizeImage(rgba, width, height);
  assert.equal(svg, '<path d="M0 0h2v2h-2z" fill="#000" fill-rule="evenodd"/><path d="M1 0h1v2h-1z" fill="#fff" fill-rule="evenodd"/>');
});

test('vectorizeImage leaves out transparent pixels and reduces the colours', () => {
  const { rgba, width, height } = pixels(['.ab.', '.cd.'], { a: [10, 0, 0], b: [12, 0, 0], c: [0, 0, 200], d: [0, 0, 202] });
  const svg = vectorizeImage(rgba, width, height, { colors: 2 });
  assert.equal((svg.match(/<path/g) ?? []).length, 2);
  assert.ok(!/M0 0/.test(svg), 'the transparent column is not painted');
  assert.equal(vectorizeImage(new Uint8Array(16), 2, 2), '', 'nothing to paint');
});

test('vectorizeImage with group paints a layer only in the pixels of the screen that hold its colour', () => {
  // Two pixels of the screen, 2 × 2 cells each: one black, one white and grey.
  const { rgba, width, height } = pixels(['aabc', 'aacb'], { a: [0, 0, 0], b: [255, 255, 255], c: [128, 128, 128] });
  const svg = vectorizeImage(rgba, width, height, { group: 2 });
  const paths = [...svg.matchAll(/<path d="([^"]+)" fill="([^"]+)"/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(paths[0], ['M0 0h2v2h-2z', '#000'], 'the black layer stays in its own pixel');
  assert.deepEqual(paths[1], ['M2 0h2v2h-2z', '#808080'], 'the grey layer covers its pixel, under the white');
  assert.equal(paths.length, 3);
});

test('vectorizeImage with group makes the pixel at 1x the one the browser draws (lowRes)', () => {
  const { rgba, width, height } = pixels(['aa', 'aa'], { a: [128, 128, 128] });
  const lowRes = { rgba: Uint8Array.from([100, 100, 100, 255]), width: 1, height: 1 };
  assert.equal(vectorizeImage(rgba, width, height, { group: 2, lowRes }), '<path d="M0 0h2v2h-2z" fill="#646464" fill-rule="evenodd"/>');
});

test('vectorizeImage with group paints translucent pixels as they are, under no layer', () => {
  const rgba = Uint8Array.from([0, 0, 0, 255, 0, 0, 0, 128]);
  const svg = vectorizeImage(rgba, 2, 1, { group: 2 });
  assert.equal(svg, '<path d="M0 0h1v1h-1z" fill="#000" fill-rule="evenodd"/><path d="M1 0h1v1h-1z" fill="#000" fill-opacity="0.5"/>');
});

test('roundRect draws the corners given, and a plain rectangle without them', () => {
  assert.equal(roundRect(0, 0, 10, 5), 'M0 0h10v5h-10z');
  assert.equal(roundRect(0, 0, 10, 10, [2, 2, 2, 2, 2, 2, 2, 2]), 'M2 0h6a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2v-6a2 2 0 0 1 2 -2z');
  assert.equal(roundRect(0, 0, 0, 5), '');
});

test("fakeBoldWidth is Skia's synthetic bold: a 24th of the size at 9px, a 32nd at 36px", () => {
  assert.equal(fakeBoldWidth(9), 9 / 24);
  assert.equal(fakeBoldWidth(36), 36 / 32);
  assert.ok(fakeBoldWidth(14) > 14 / 32 && fakeBoldWidth(14) < 14 / 24);
});
