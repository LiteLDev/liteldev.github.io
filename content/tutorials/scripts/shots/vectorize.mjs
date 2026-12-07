// Traces a picture (RGBA pixels) into SVG paths, for the vector screens (dom-to-svg.mjs): a picture of the interface,
// an icon or a logo, is drawn as shapes, never embedded. See SHOTS.md ("Vector screens").
//
//   vectorizeImage(rgba, width, height, { colors: 512, group: 2, lowRes }) → '<path d="…" fill="#…"/>…'  (in cells)
//
// The pixels are given at the resolution to trace: with group 2, the pixels the browser draws for the picture at 2×,
// 2 × 2 cells a pixel of the screen at 1× (and lowRes, those it draws at 1×). Their colours are reduced to at most
// `colors` (k-means, the same result every time), and each colour is traced along the edges of its cells. The layers
// are painted from the darkest to the lightest, each also covering the cells of the layers above it: no seam of the
// background shows between two colours. Without group, a pixel with less than half opacity is left out and the others
// are opaque; with group, see below (translucent pixels, and the pixels of the screen at 1×).

const hex = (r, g, b) => {
  const h = (v) => v.toString(16).padStart(2, '0');
  const s = `${h(r)}${h(g)}${h(b)}`;
  return s[0] === s[1] && s[2] === s[3] && s[4] === s[5] ? `#${s[0]}${s[2]}${s[4]}` : `#${s}`;
};

/** k-means over the colours (weighted bins of 5 bits a channel), started from the most frequent and the farthest. */
function palette(rgba, width, height, k, alphaThreshold) {
  const bins = new Map();
  for (let i = 0; i < width * height; i++) {
    if (rgba[i * 4 + 3] < alphaThreshold) continue;
    const r = rgba[i * 4];
    const g = rgba[i * 4 + 1];
    const b = rgba[i * 4 + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const bin = bins.get(key);
    if (bin) {
      bin.n++;
      bin.r += r;
      bin.g += g;
      bin.b += b;
    } else bins.set(key, { key, n: 1, r, g, b });
  }
  const points = [...bins.values()]
    .map((p) => ({ n: p.n, r: p.r / p.n, g: p.g / p.n, b: p.b / p.n, key: p.key }))
    .sort((a, b) => b.n - a.n || a.key - b.key);
  if (!points.length) return [];
  if (points.length <= k) return points.map((p) => [p.r, p.g, p.b]);
  const d2 = (p, c) => (p.r - c[0]) ** 2 + (p.g - c[1]) ** 2 + (p.b - c[2]) ** 2;
  const centres = [[points[0].r, points[0].g, points[0].b]];
  const nearest = points.map((p) => d2(p, centres[0]));
  while (centres.length < k) {
    let best = -1;
    let bestScore = -1;
    for (let i = 0; i < points.length; i++) {
      const score = nearest[i] * Math.sqrt(points[i].n);
      if (score > bestScore) {
        bestScore = score;
        best = i;
      }
    }
    if (bestScore <= 0) break;
    const c = [points[best].r, points[best].g, points[best].b];
    centres.push(c);
    for (let i = 0; i < points.length; i++) nearest[i] = Math.min(nearest[i], d2(points[i], c));
  }
  for (let iter = 0; iter < 20; iter++) {
    const sums = centres.map(() => [0, 0, 0, 0]);
    for (const p of points) {
      let bi = 0;
      let bd = Infinity;
      for (let j = 0; j < centres.length; j++) {
        const d = d2(p, centres[j]);
        if (d < bd) {
          bd = d;
          bi = j;
        }
      }
      const s = sums[bi];
      s[0] += p.r * p.n;
      s[1] += p.g * p.n;
      s[2] += p.b * p.n;
      s[3] += p.n;
    }
    let moved = 0;
    sums.forEach((s, j) => {
      if (!s[3]) return;
      const c = [s[0] / s[3], s[1] / s[3], s[2] / s[3]];
      moved += Math.abs(c[0] - centres[j][0]) + Math.abs(c[1] - centres[j][1]) + Math.abs(c[2] - centres[j][2]);
      centres[j] = c;
    });
    if (moved < 0.5) break;
  }
  return centres;
}

/**
 * The outline of the set pixels of a mask, along the edges of the pixels: closed loops of corners (x, y), with the
 * set pixels on their right; straight runs merged. For fill-rule evenodd.
 */
export function traceMask(mask, width, height) {
  const W1 = width + 1;
  /** @type {Map<number, number[]>} the edges from each corner: the corners they go to */
  const next = new Map();
  const add = (x0, y0, x1, y1) => {
    const a = y0 * W1 + x0;
    const list = next.get(a);
    if (list) list.push(y1 * W1 + x1);
    else next.set(a, [y1 * W1 + x1]);
  };
  const at = (x, y) => x >= 0 && y >= 0 && x < width && y < height && mask[y * width + x];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!mask[y * width + x]) continue;
      if (!at(x, y - 1)) add(x, y, x + 1, y);
      if (!at(x + 1, y)) add(x + 1, y, x + 1, y + 1);
      if (!at(x, y + 1)) add(x + 1, y + 1, x, y + 1);
      if (!at(x - 1, y)) add(x, y + 1, x, y);
    }
  }
  const loops = [];
  const starts = [...next.keys()].sort((a, b) => a - b);
  for (const start of starts) {
    // Every corner has as many edges out as in: a loop that leaves a corner comes back to it.
    const fromStart = /** @type {number[]} */ (next.get(start));
    while (fromStart.length) {
      const loop = [start];
      let prev = start;
      let cur = /** @type {number} */ (fromStart.shift());
      while (cur !== start) {
        loop.push(cur);
        const outs = /** @type {number[]} */ (next.get(cur));
        // At a corner where two loops touch, turn right (keep to the pixels on the right): the loops stay apart.
        let i = 0;
        if (outs.length > 1) {
          const dx = (cur % W1) - (prev % W1);
          const dy = Math.floor(cur / W1) - Math.floor(prev / W1);
          const rx = -dy;
          const ry = dx;
          i = outs.findIndex((o) => (o % W1) - (cur % W1) === rx && Math.floor(o / W1) - Math.floor(cur / W1) === ry);
          if (i < 0) i = 0;
        }
        prev = cur;
        cur = /** @type {number} */ (outs.splice(i, 1)[0]);
      }
      loops.push(loop.map((v) => [v % W1, Math.floor(v / W1)]));
    }
  }
  // Only the corners where the direction changes.
  return loops.map((loop) =>
    loop.filter((p, i) => {
      const a = loop[(i + loop.length - 1) % loop.length];
      const b = loop[(i + 1) % loop.length];
      return (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]) !== 0;
    }),
  );
}

/** A path of loops of whole-pixel corners, with h/v commands. */
function loopsPath(loops) {
  let d = '';
  let cx = 0;
  let cy = 0;
  for (const loop of loops) {
    if (loop.length < 4) continue;
    const [x0, y0] = loop[0];
    d += d ? `m${x0 - cx} ${y0 - cy}` : `M${x0} ${y0}`;
    let px = x0;
    let py = y0;
    for (let i = 1; i < loop.length; i++) {
      const [x, y] = loop[i];
      d += x !== px ? `h${x - px}` : `v${y - py}`;
      px = x;
      py = y;
    }
    d += 'z';
    cx = x0;
    cy = y0;
  }
  return d.replace(/([hv])(\d)/g, '$1$2');
}

/**
 * Traces RGBA pixels into paths (in pixels of the grid).
 * @param {Uint8Array | Buffer} rgba
 * @param {number} width
 * @param {number} height
 * @param {{
 *   colors?: number,
 *   alphaThreshold?: number,
 *   order?: 'lightness' | 'darkness' | 'area',
 *   smooth?: number,
 *   group?: number,
 *   opaque?: number,
 *   lowRes?: { rgba: Uint8Array | Buffer, width: number, height: number } | null,
 *   weight?: number,
 * }} [options] colors: at most so many colours; alphaThreshold: the least opacity painted; order: the order the
 *   layers are painted in; smooth: passes of the majority filter; group: cells of the grid per pixel of the screen, a
 *   side; opaque: the least opacity of an opaque cell (with group); lowRes: the pixels the browser draws at 1× (with
 *   group); weight: how much the pixel at 1× counts against its cells (with group)
 */
export function vectorizeImage(
  rgba,
  width,
  height,
  { colors = 48, alphaThreshold = 128, order = 'lightness', smooth = 0, group = 0, opaque = 250, lowRes = null, weight = 4 } = {},
) {
  // group (cells of the grid per pixel of the screen, a side): the picture is shown at 1 / group of the size of the grid.
  // A pixel of the screen then shows several cells at once and the renderer blends the layers that cover it, one after
  // the other: a layer painted across a pixel where none of its cells is would tint it (a green leaf on a white disc
  // came out grey, the halo of a sun as a dark ring). With group, a layer covers only the pixels of the screen where
  // its colour is; the edges of those pixels are those of the screen, so that no seam shows. And pixels with an
  // opacity between alphaThreshold and opaque (the antialiased edge of a rounded picture) are painted as they are,
  // translucent, under no layer, instead of being cut at alphaThreshold.
  if (group) alphaThreshold = Math.min(alphaThreshold, opaque);
  const solid = group ? opaque : alphaThreshold;
  let source = rgba;
  if (lowRes) {
    // The colours of the picture at the size shown are in the palette too.
    source = new Uint8Array(rgba.length + lowRes.rgba.length);
    source.set(rgba);
    source.set(lowRes.rgba, rgba.length);
  }
  const centres = palette(source, source.length / 4, 1, colors, solid);
  if (group > 2) throw new Error('vectorizeImage: group is at most 2 (2 × 2 cells a pixel of the screen).');
  if (!centres.length) return '';
  const n = width * height;
  const label = new Int16Array(n).fill(-1);
  const sums = centres.map(() => [0, 0, 0, 0]);
  const cache = new Map();
  for (let i = 0; i < n; i++) {
    if (rgba[i * 4 + 3] < solid) continue;
    const r = rgba[i * 4];
    const g = rgba[i * 4 + 1];
    const b = rgba[i * 4 + 2];
    const key = (r << 16) | (g << 8) | b;
    let best = cache.get(key);
    if (best === undefined) {
      let bd = Infinity;
      for (let j = 0; j < centres.length; j++) {
        const c = centres[j];
        const d = (r - c[0]) ** 2 + (g - c[1]) ** 2 + (b - c[2]) ** 2;
        if (d < bd) {
          bd = d;
          best = j;
        }
      }
      cache.set(key, best);
    }
    label[i] = best;
    const s = sums[best];
    s[0] += r;
    s[1] += g;
    s[2] += b;
    s[3]++;
  }
  // A label that differs from most of its neighbours is speckle of the quantization (in a gradient, a pixel of the
  // next band): it takes the label of the majority, so that the outlines follow the shapes, not the noise.
  for (let pass = 0; pass < smooth; pass++) {
    const next = label.slice();
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        if (label[i] < 0) continue;
        const count = new Map();
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            const yy = y + dy;
            if (xx < 0 || yy < 0 || xx >= width || yy >= height) continue;
            const l = label[yy * width + xx];
            if (l >= 0) count.set(l, (count.get(l) ?? 0) + 1);
          }
        }
        let best = label[i];
        let most = count.get(best) ?? 0;
        for (const [l, c] of count) if (c > most + 1) [best, most] = [l, c];
        next[i] = best;
      }
    }
    label.set(next);
  }
  // With group: the renderer blends the layers that cover a pixel of the screen one over the other, each by the share
  // of the cells it covers, which is the average of the cells for two colours only; and the browser draws a picture
  // at 1× from a smaller copy of it, not as the average of its cells at 2×. So the colours of the cells of each pixel
  // are chosen so that the pixel, as the renderer blends them, is right first (lowRes: the picture as the browser
  // draws it at 1×; or else the average of the cells) and the cells next: either other colours for some cells (from
  // those of the pixel and the one nearest to it), or their own colours and one more layer between them (a helper:
  // at 2× the later layers cover it entirely, at 1× it tints the blend), whichever comes closer.
  // The order the layers are painted in: by lightness, or darkest last (order "darkness"; a helper then darkens).
  const byRank = centres.map((c, j) => j).sort((a, b) => {
    const la = 0.2126 * centres[a][0] + 0.7152 * centres[a][1] + 0.0722 * centres[a][2];
    const lb = 0.2126 * centres[b][0] + 0.7152 * centres[b][1] + 0.0722 * centres[b][2];
    return (order === 'darkness' ? lb - la : la - lb) || a - b;
  });
  const rankAll = new Int32Array(centres.length);
  byRank.forEach((j, r) => (rankAll[j] = r));
  /** @type {[number, number][]} the helper layers: the pixel of the screen (block) and the layer */
  const helpers = [];
  if (group) {
    // What the renderer shows at 1× for cells of these colours (and a helper layer): the layers present, from the
    // darkest, each laid over the blend so far by the share of the cells it covers (all the cells of its rank and up).
    const shownBy = (labels, h) => {
      const ranks = [...new Set(labels.map((l) => rankAll[l]))];
      if (h >= 0) ranks.push(rankAll[h]);
      ranks.sort((a, b) => a - b);
      const v = [0, 0, 0];
      ranks.forEach((r, i) => {
        let covered = 0;
        for (const l of labels) if (rankAll[l] >= r) covered++;
        const f = i === 0 ? 1 : covered / labels.length;
        const C = centres[byRank[r]];
        for (let c = 0; c < 3; c++) v[c] += f * (C[c] - v[c]);
      });
      return v;
    };
    const nearest = (c) => {
      let bi = 0;
      let bd = Infinity;
      for (let j = 0; j < centres.length; j++) {
        const d = (c[0] - centres[j][0]) ** 2 + (c[1] - centres[j][1]) ** 2 + (c[2] - centres[j][2]) ** 2;
        if (d < bd) {
          bd = d;
          bi = j;
        }
      }
      return bi;
    };
    for (let by = 0; by < height; by += group) {
      for (let bx = 0; bx < width; bx += group) {
        const cells = [];
        let partial = false;
        for (let y = by; y < Math.min(by + group, height); y++) {
          for (let x = bx; x < Math.min(bx + group, width); x++) {
            const p = y * width + x;
            if (label[p] >= 0) cells.push(p);
            else if (rgba[p * 4 + 3] >= 8) partial = true;
          }
        }
        if (!cells.length) continue;
        const present = [...new Set(cells.map((p) => label[p]))];
        const cellRgb = cells.map((p) => [rgba[p * 4], rgba[p * 4 + 1], rgba[p * 4 + 2]]);
        let target = null;
        const full = cells.length === group * group && !partial;
        if (lowRes && full) {
          const q = ((by / group) * lowRes.width + bx / group) * 4;
          if (lowRes.rgba[q + 3] >= opaque) target = [lowRes.rgba[q], lowRes.rgba[q + 1], lowRes.rgba[q + 2]];
        }
        if (!target) {
          if (present.length < 3) continue;
          target = [0, 1, 2].map((c) => cellRgb.reduce((sum, v) => sum + v[c], 0) / cells.length);
        }
        const candidates = [...new Set([...present, nearest(target)])].sort((x, y) => rankAll[x] - rankAll[y]);
        // Every assignment of the candidates to the cells; the pixel at 1× is what the renderer makes of it: the layers
        // present, from the darkest, each laid over the blend so far by the share of the cells it covers.
        const choice = new Array(cells.length).fill(0);
        let best = null;
        let bestCost = Infinity;
        const shown = [0, 0, 0];
        for (;;) {
          let e = 0;
          for (let k = 0; k < cells.length; k++) {
            const C = centres[candidates[choice[k]]];
            for (let c = 0; c < 3; c++) e += (C[c] - cellRgb[k][c]) ** 2;
          }
          let first = true;
          for (let i = 0; i < candidates.length; i++) {
            let covered = 0;
            let here = false;
            for (let k = 0; k < cells.length; k++) {
              if (choice[k] >= i) covered++;
              if (choice[k] === i) here = true;
            }
            if (!here) continue;
            const C = centres[candidates[i]];
            const f = first ? 1 : covered / cells.length;
            first = false;
            for (let c = 0; c < 3; c++) shown[c] += f * (C[c] - shown[c]);
          }
          let ea = 0;
          for (let c = 0; c < 3; c++) ea += (shown[c] - target[c]) ** 2;
          const cost = weight * ea + e / cells.length;
          if (cost < bestCost) {
            bestCost = cost;
            best = choice.map((i) => candidates[i]);
          }
          let k = 0;
          while (k < cells.length && ++choice[k] === candidates.length) choice[k++] = 0;
          if (k === cells.length) break;
        }
        // Or: the cells keep their own colours (right at 2×), and one more layer, of a colour between theirs, lies in
        // this pixel under the lighter ones: at 2× they cover it entirely, at 1× it tints the blend (a helper).
        const own = cells.map((p) => label[p]);
        let helper = -1;
        const ownE = own.reduce((sum, l, k) => sum + [0, 1, 2].reduce((t, c) => t + (centres[l][c] - cellRgb[k][c]) ** 2, 0), 0) / cells.length;
        const ownCost = (h) => {
          const v = shownBy(own, h);
          return weight * ((v[0] - target[0]) ** 2 + (v[1] - target[1]) ** 2 + (v[2] - target[2]) ** 2) + ownE;
        };
        let lo = Infinity;
        let hi = -Infinity;
        for (const l of own) {
          lo = Math.min(lo, rankAll[l]);
          hi = Math.max(hi, rankAll[l]);
        }
        let c0 = ownCost(-1);
        if (c0 <= bestCost) {
          bestCost = c0;
          best = own;
        }
        if (hi > lo + 1 && c0 > weight * 3) {
          for (let r = lo + 1; r < hi; r++) {
            const h = byRank[r];
            if (own.includes(h)) continue;
            const c = ownCost(h);
            if (c < bestCost) {
              bestCost = c;
              best = own;
              helper = h;
            }
          }
        }
        if (!best) throw new Error('No assignment of colours to the cells of a pixel.');
        cells.forEach((p, k) => (label[p] = best[k]));
        if (helper >= 0 && best === own) helpers.push([Math.floor(by / group) * Math.ceil(width / group) + bx / group, helper]);
      }
    }
  }
  // The colour of a layer: the mean of its pixels (with group, its centre: the colours were chosen for it). Painted
  // from the darkest to the lightest (order "lightness") or the other way (order "darkness"): each layer covers the
  // ones after it too, so that the outlines are the level lines of the picture, few and smooth in its gradients; or
  // from the largest to the smallest (order "area").
  const lightness = (j) => 0.2126 * centres[j][0] + 0.7152 * centres[j][1] + 0.0722 * centres[j][2];
  const counts = new Int32Array(centres.length);
  for (let i = 0; i < n; i++) if (label[i] >= 0) counts[label[i]]++;
  const layers = sums
    .map((s, j) => {
      // With group, the colours were chosen for the pixels as shown: a layer keeps the colour of its centre.
      const c = group ? centres[j] : s[3] ? s.slice(0, 3).map((v) => v / s[3]) : null;
      return { j, n: group ? counts[j] : s[3], color: c ? hex(...c.map((v) => Math.round(v))) : null };
    })
    .filter((l) => l.n > 0 || helpers.some(([, h]) => h === l.j))
    .sort((a, b) => (order === 'area' ? b.n - a.n : order === 'darkness' ? lightness(b.j) - lightness(a.j) : lightness(a.j) - lightness(b.j)) || a.j - b.j);
  const rank = new Int16Array(centres.length).fill(-1);
  layers.forEach((l, i) => (rank[l.j] = i));
  let out = '';
  const mask = new Uint8Array(n);
  // With group: the pixel of the screen of each cell, and the layers (ranks) of the cells in each one.
  const bw = group ? Math.ceil(width / group) : 0;
  const block = new Int32Array(group ? n : 0);
  const inBlock = new Map();
  if (group) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const p = y * width + x;
        const k = Math.floor(y / group) * bw + Math.floor(x / group);
        block[p] = k;
        if (label[p] >= 0) inBlock.set(k * 4096 + rank[label[p]], 1);
      }
    }
    for (const [k, h] of helpers) inBlock.set(k * 4096 + rank[h], 1);
  }
  for (let i = 0; i < layers.length; i++) {
    // This layer and every one painted after it (with group: in the pixels of the screen where this layer is).
    for (let p = 0; p < n; p++) {
      mask[p] = label[p] >= 0 && rank[label[p]] >= i && (!group || inBlock.has(block[p] * 4096 + i)) ? 1 : 0;
    }
    const d = loopsPath(traceMask(mask, width, height));
    if (d) out += `<path d="${d}" fill="${layers[i].color}" fill-rule="evenodd"/>`;
  }
  if (group) {
    // The translucent cells, each in its colour and opacity (a few levels), as runs of a row.
    const runs = new Map();
    for (let y = 0; y < height; y++) {
      let x = 0;
      while (x < width) {
        const p = y * width + x;
        const a = rgba[p * 4 + 3];
        if (a >= opaque || a < 8) {
          x++;
          continue;
        }
        const q = (v) => Math.min(255, Math.round(v / 4) * 4);
        const key = `${hex(q(rgba[p * 4]), q(rgba[p * 4 + 1]), q(rgba[p * 4 + 2]))}|${Math.round((a / 255) * 50) / 50}`;
        let end = x + 1;
        while (end < width) {
          const e = (y * width + end) * 4;
          const ea = rgba[e + 3];
          if (ea >= opaque || ea < 8) break;
          const k2 = `${hex(q(rgba[e]), q(rgba[e + 1]), q(rgba[e + 2]))}|${Math.round((ea / 255) * 50) / 50}`;
          if (k2 !== key) break;
          end++;
        }
        const list = runs.get(key);
        const d = `M${x} ${y}h${end - x}v1h${x - end}z`;
        if (list) list.push(d);
        else runs.set(key, [d]);
        x = end;
      }
    }
    for (const key of [...runs.keys()].sort()) {
      const [color, alpha] = key.split('|');
      out += `<path d="${runs.get(key).join('')}" fill="${color}" fill-opacity="${alpha}"/>`;
    }
  }
  return out;
}
