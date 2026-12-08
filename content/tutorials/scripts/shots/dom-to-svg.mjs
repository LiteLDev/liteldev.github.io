// Draws what a web page shows as a vector SVG: the pictures of the apps whose interface is a web page (LeviLauncher's
// React interface) are drawn from the live page, never from a screenshot. See SHOTS.md ("Vector screens").
//
//   import { domToSvg } from '../dom-to-svg.mjs';
//   const svg = await domToSvg(page, { fontkit, fonts: { MiSans: { 500: 'path/MiSans-Medium.woff2' } }, prefix: 'll-' });
//
// In the page, it walks the DOM in the order the browser paints it (stacking contexts, z-index, positioned elements)
// and reads what every box draws: backgrounds and linear gradients, borders, rounded corners, box shadows, opacity,
// the clipping of overflowing boxes, backdrop blurs, inline <svg> icons (copied as paths with their computed colours),
// the value or placeholder of inputs, and every character of text where the browser placed it (Range.getClientRects).
// In Node, it writes the SVG: text becomes the outlines of the glyphs of the page's own font files (fontkit), each
// glyph defined once and drawn with <use>, so that the picture looks the same on every machine, with no font; bold
// that the font lacks is drawn as the browser synthesizes it; <img> pictures are traced into paths (vectorize.mjs)
// from the pixels the browser draws for them at the size shown, at 1× and 2× (rasterizeImage). Definitions are named
// in a sorted order, so the same window gives the same file. The result holds no raster image of any kind.
import { readFileSync } from 'node:fs';
import { vectorizeImage } from './vectorize.mjs';

const fmt = (n) => {
  const v = Math.round(n * 100) / 100;
  return Object.is(v, -0) ? '0' : String(v);
};

// ---------------------------------------------------------------------------------------------------------------------
// In the page

/* eslint-disable */
// Runs in the page (page.evaluate): no closure over this module.
function collectInPage(options) {
  const { maxTraceSize } = options;
  const W = innerWidth;
  const H = innerHeight;
  const warnings = [];
  const warn = (message) => {
    if (!warnings.includes(message)) warnings.push(message);
  };
  const clips = []; // { x, y, w, h, r: [tlx, tly, trx, try, brx, bry, blx, bly] }
  const images = []; // { src, w, h } to read after
  const fontProbe = new Map();
  let order = 0;

  const px = (v) => parseFloat(v) || 0;
  // A 2D context of a new canvas (one that never fails to have one).
  const canvas2d = () => {
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) throw new Error('No 2D canvas context.');
    return ctx;
  };
  const parseColor = (c) => {
    if (!c || c === 'transparent') return null;
    const ok = /^ok(lab|lch)\(([^)]+)\)$/.exec(c.trim());
    if (ok) {
      // CSS Color 4: OKLab / OKLCh to sRGB (clipped to the gamut, as drawn).
      const [main, alphaPart] = ok[2].split('/');
      const v = main.trim().split(/\s+/).map((x) => (x === 'none' ? 0 : x.endsWith('%') ? parseFloat(x) / 100 : parseFloat(x)));
      const L = v[0];
      let A = v[1];
      let B = v[2];
      if (ok[1] === 'lch') {
        const h = (v[2] * Math.PI) / 180;
        A = v[1] * Math.cos(h);
        B = v[1] * Math.sin(h);
      }
      const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
      const m2 = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
      const s2 = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
      const lin = [
        4.0767416621 * l - 3.3077115913 * m2 + 0.2309699292 * s2,
        -1.2684380046 * l + 2.6097574011 * m2 - 0.3413193965 * s2,
        -0.0041960863 * l - 0.7034186147 * m2 + 1.707614701 * s2,
      ];
      const enc = (x) => {
        const y = Math.max(0, Math.min(1, x));
        return Math.round(255 * (y <= 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055));
      };
      const a = alphaPart === undefined ? 1 : alphaPart.trim().endsWith('%') ? parseFloat(alphaPart) / 100 : parseFloat(alphaPart);
      if (!(a > 0)) return null;
      return { r: enc(lin[0]), g: enc(lin[1]), b: enc(lin[2]), a };
    }
    const m = /rgba?\(([^)]+)\)/.exec(c);
    if (!m) {
      const o = /color\(srgb ([^)]+)\)/.exec(c);
      if (o) {
        const [rgb, a] = o[1].split('/');
        const [r, g, b] = rgb.trim().split(/\s+/).map((v) => Math.round(parseFloat(v) * 255));
        const alpha = a === undefined ? 1 : parseFloat(a);
        return alpha <= 0 ? null : { r, g, b, a: alpha };
      }
      // oklch() and the like: let the browser convert it.
      const probe = canvas2d();
      probe.fillStyle = '#000';
      probe.fillStyle = c;
      // A colour set as a string is read back as a string.
      const v = /** @type {string} */ (probe.fillStyle);
      if (v.startsWith('#')) return { r: parseInt(v.slice(1, 3), 16), g: parseInt(v.slice(3, 5), 16), b: parseInt(v.slice(5, 7), 16), a: 1 };
      if (v.startsWith('rgba')) return parseColor(v);
      warn(`colour ${c} not understood`);
      return null;
    }
    const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    const a = parts.length > 3 ? parts[3] : 1;
    if (a <= 0) return null;
    return { r: Math.round(parts[0]), g: Math.round(parts[1]), b: Math.round(parts[2]), a };
  };

  function radii(s, w, h) {
    const corner = (v) => {
      const [a, b = a] = v.split(' ');
      const conv = (x, size) => (x.endsWith('%') ? (parseFloat(x) / 100) * size : px(x));
      return [conv(a, w), conv(b, h)];
    };
    const r = [
      ...corner(s.borderTopLeftRadius),
      ...corner(s.borderTopRightRadius),
      ...corner(s.borderBottomRightRadius),
      ...corner(s.borderBottomLeftRadius),
    ];
    // CSS Backgrounds 3, 5.5: scale all radii down when two of them do not fit along a side.
    const f = Math.min(
      1,
      w / (r[0] + r[2] || 1),
      w / (r[4] + r[6] || 1),
      h / (r[1] + r[7] || 1),
      h / (r[3] + r[5] || 1),
    );
    return f < 1 ? r.map((v) => v * f) : r;
  }
  const insetRadii = (r, t, ri, b, l) => [
    Math.max(0, r[0] - l), Math.max(0, r[1] - t), Math.max(0, r[2] - ri), Math.max(0, r[3] - t),
    Math.max(0, r[4] - ri), Math.max(0, r[5] - b), Math.max(0, r[6] - l), Math.max(0, r[7] - b),
  ];

  function splitTop(value) {
    // Splits a CSS list at the commas that are not inside parentheses.
    const out = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < value.length; i++) {
      const ch = value[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 0) {
        out.push(value.slice(start, i).trim());
        start = i + 1;
      }
    }
    out.push(value.slice(start).trim());
    return out.filter(Boolean);
  }

  function shadows(value) {
    if (!value || value === 'none') return [];
    return splitTop(value).map((one) => {
      const color = /^(rgba?\([^)]*\)|color\([^)]*\)|ok(?:lch|lab)\([^)]*\)|#[0-9a-f]+)/i.exec(one)?.[1] ?? 'rgb(0,0,0)';
      const rest = one.replace(color, '').trim();
      const inset = /\binset\b/.test(rest);
      const nums = rest.replace('inset', '').trim().split(/\s+/).map(px);
      return { color: parseColor(color), x: nums[0] || 0, y: nums[1] || 0, blur: nums[2] || 0, spread: nums[3] || 0, inset };
    }).filter((s) => s.color);
  }

  function gradients(value, w, h) {
    if (!value || value === 'none') return [];
    const out = [];
    for (const layer of splitTop(value)) {
      const m = /^(repeating-)?linear-gradient\((.*)\)$/s.exec(layer);
      if (!m) {
        warn(`background-image ${layer.slice(0, 60)} not drawn`);
        continue;
      }
      if (m[1]) warn('repeating gradient drawn as a plain one');
      const args = splitTop(m[2]);
      let angle = 180;
      if (/^(to |-?[0-9.]+(deg|turn|rad|grad))/.test(args[0])) {
        const a = args.shift();
        if (a.startsWith('to ')) {
          const dir = a.slice(3).split(/\s+/);
          const map = { top: 0, right: 90, bottom: 180, left: 270 };
          if (dir.length === 1) angle = map[dir[0]];
          else {
            const v = dir.includes('top') ? -1 : 1;
            const hz = dir.includes('right') ? 1 : -1;
            angle = (Math.atan2(hz * h, -v * w) * 180) / Math.PI; // the corner-to-corner angle
            angle = (Math.atan2(hz * h, v === -1 ? w : -w) * 180) / Math.PI;
            // Magic corners: the gradient line is perpendicular to the diagonal of the other two corners.
            const deg = (Math.atan2(w, h) * 180) / Math.PI;
            angle = v === -1 ? (hz === 1 ? deg : 360 - deg) : hz === 1 ? 180 - deg : 180 + deg;
          }
        } else if (a.endsWith('turn')) angle = parseFloat(a) * 360;
        else if (a.endsWith('rad')) angle = (parseFloat(a) * 180) / Math.PI;
        else angle = parseFloat(a);
      } else if (/^in /.test(args[0])) args.shift();
      const stops = args.map((s) => {
        const c = /^(rgba?\([^)]*\)|color\([^)]*\)|ok(?:lch|lab)\([^)]*\)|#[0-9a-f]+|transparent)/i.exec(s)?.[1];
        const pos = s.slice(c ? c.length : 0).trim();
        return { color: c ? parseColor(c) ?? { r: 0, g: 0, b: 0, a: 0, transparent: true } : null, pos };
      });
      out.push({ angle, stops });
    }
    return out;
  }

  const isPositioned = (s) => s.position !== 'static';
  function isStackingContext(el, s) {
    if (s.position === 'fixed' || s.position === 'sticky') return true;
    if (s.zIndex !== 'auto' && (s.position !== 'static' || /flex|grid/.test(getComputedStyle(el.parentElement || el).display))) return true;
    return (
      parseFloat(s.opacity) < 1 ||
      hasTransform(s) ||
      s.filter !== 'none' ||
      (s.backdropFilter && s.backdropFilter !== 'none') ||
      s.mixBlendMode !== 'normal' ||
      s.isolation === 'isolate' ||
      (s.maskImage && s.maskImage !== 'none') ||
      s.clipPath !== 'none' ||
      /transform|opacity/.test(s.willChange)
    );
  }

  const hasTransform = (s) => s.transform !== 'none' || s.translate !== 'none' || s.rotate !== 'none' || s.scale !== 'none';
  /**
   * The transform of an element as a 2D matrix [a, b, c, d, e, f]: translate, rotate, scale, then transform (CSS
   * Transforms 2), or null when it is not a 2D one.
   */
  function transformMatrix(s) {
    const mul = (m, n) => [
      m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
      m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
      m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
    ];
    let m = [1, 0, 0, 1, 0, 0];
    if (s.translate !== 'none') {
      const [x, y = '0'] = s.translate.split(' ');
      m = mul(m, [1, 0, 0, 1, px(x), px(y)]);
    }
    if (s.rotate !== 'none') {
      const parts = s.rotate.split(' ');
      if (parts.length > 1 && parts.slice(0, -1).join(' ') !== '0 0 1' && parts[0] !== 'z') return null;
      const v = parts[parts.length - 1];
      const deg = v.endsWith('turn') ? parseFloat(v) * 360 : v.endsWith('rad') ? (parseFloat(v) * 180) / Math.PI : parseFloat(v);
      const r = (deg * Math.PI) / 180;
      m = mul(m, [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]);
    }
    if (s.scale !== 'none') {
      const [x, y = x] = s.scale.split(' ').map(parseFloat);
      m = mul(m, [x, 0, 0, y, 0, 0]);
    }
    if (s.transform !== 'none') {
      const t = /^matrix\(([^)]+)\)$/.exec(s.transform);
      if (!t) return null;
      m = mul(m, t[1].split(',').map(Number));
    }
    return m;
  }

  /** The clip of an element whose overflow is not visible: its padding box, with the inner radii. */
  function clipOf(el, s) {
    const clipsX = s.overflowX !== 'visible';
    const clipsY = s.overflowY !== 'visible';
    if (!clipsX && !clipsY && !/paint|strict|content/.test(s.contain)) return null;
    const b = el.getBoundingClientRect();
    const t = px(s.borderTopWidth);
    const r = px(s.borderRightWidth);
    const bo = px(s.borderBottomWidth);
    const l = px(s.borderLeftWidth);
    const rad = insetRadii(radii(s, b.width, b.height), t, r, bo, l);
    const big = 100000;
    const clip = {
      x: clipsX ? b.left + l : -big,
      y: clipsY ? b.top + t : -big,
      w: clipsX ? b.width - l - r : 2 * big,
      h: clipsY ? b.height - t - bo : 2 * big,
      r: clipsX && clipsY ? rad : [0, 0, 0, 0, 0, 0, 0, 0],
    };
    clips.push(clip);
    return clips.length - 1;
  }

  function boxItem(el, s, chain) {
    const b = el.getBoundingClientRect();
    if (b.width <= 0 || b.height <= 0 || s.visibility !== 'visible') return null;
    if (b.right < 0 || b.bottom < 0 || b.left > W || b.top > H) {
      const sh = shadows(s.boxShadow);
      const reach = Math.max(0, ...sh.map((x) => x.blur * 1.5 + Math.abs(x.spread) + Math.abs(x.x) + Math.abs(x.y)));
      if (b.right + reach < 0 || b.bottom + reach < 0 || b.left - reach > W || b.top - reach > H) return null;
    }
    const bw = { t: px(s.borderTopWidth), r: px(s.borderRightWidth), b: px(s.borderBottomWidth), l: px(s.borderLeftWidth) };
    const style = { t: s.borderTopStyle, r: s.borderRightStyle, b: s.borderBottomStyle, l: s.borderLeftStyle };
    const borders = {};
    for (const [side, name] of [['t', 'Top'], ['r', 'Right'], ['b', 'Bottom'], ['l', 'Left']]) {
      if (bw[side] > 0 && style[side] !== 'none' && style[side] !== 'hidden') {
        const c = parseColor(s[`border${name}Color`]);
        if (c) borders[side] = { w: bw[side], c, style: style[side] };
        if (!['solid', 'none', 'hidden'].includes(style[side])) warn(`border-style ${style[side]} drawn solid (${el.className})`);
      }
    }
    // A background clipped to the text is drawn with the text (textItem), not as the box's.
    const clipText = s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text';
    const bg = clipText ? null : parseColor(s.backgroundColor);
    const grads = clipText ? [] : gradients(s.backgroundImage, b.width, b.height);
    if (/url\(/.test(s.backgroundImage)) warn(`background image url() not drawn on ${el.tagName}.${el.className}`);
    const sh = shadows(s.boxShadow);
    if (!bg && !grads.length && !Object.keys(borders).length && !sh.length) return null;
    if (s.outlineStyle !== 'none' && px(s.outlineWidth) > 0) warn(`outline not drawn (${el.tagName}.${el.className})`);
    return {
      kind: 'box',
      chain,
      x: b.left, y: b.top, w: b.width, h: b.height,
      r: radii(s, b.width, b.height),
      bw, borders, bg, grads, shadows: sh,
      clipBg: s.backgroundClip,
    };
  }

  // The baseline of a font at a size, below the top of the box of its characters: measured with an empty inline-block,
  // which sits on the baseline.
  function baselineOf(s) {
    const key = `${s.fontFamily}|${s.fontSize}|${s.fontWeight}|${s.fontStyle}`;
    if (fontProbe.has(key)) return fontProbe.get(key);
    const span = document.createElement('span');
    span.style.cssText = `font-family:${s.fontFamily};font-size:${s.fontSize};font-weight:${s.fontWeight};font-style:${s.fontStyle};line-height:normal;position:absolute;left:-9999px;top:0;white-space:nowrap`;
    span.textContent = 'Hg';
    const mark = document.createElement('span');
    mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    span.append(mark);
    document.body.append(span);
    const range = document.createRange();
    const hg = /** @type {Text} */ (span.firstChild);
    range.setStart(hg, 0);
    range.setEnd(hg, 1);
    const top = range.getClientRects()[0].top;
    const baseline = mark.getBoundingClientRect().top - top;
    span.remove();
    fontProbe.set(key, baseline);
    return baseline;
  }

  function textTransform(text, s) {
    if (s.textTransform === 'uppercase') return text.toUpperCase();
    if (s.textTransform === 'lowercase') return text.toLowerCase();
    if (s.textTransform === 'capitalize') return text.replace(/(^|\s)(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
    return text;
  }

  // The family of a font-family list that the browser uses: the first one installed or loaded (a family that is not
  // there draws the test text in the fallback, at another width). A generic family is taken as it is.
  const families = new Map();
  function usedFamily(stack) {
    if (families.has(stack)) return families.get(stack);
    const ctx = canvas2d();
    const width = (font) => {
      ctx.font = `40px ${font}`;
      return ctx.measureText('mmmmmmmmmmlli1WQ@#中文').width;
    };
    const list = stack.split(',').map((f) => f.trim());
    let used = list[list.length - 1];
    for (const f of list) {
      const name = f.replace(/^["']|["']$/g, '');
      if (['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui'].includes(name)) {
        used = name;
        break;
      }
      const loaded = [...document.fonts].some((ff) => ff.family.replace(/^["']|["']$/g, '') === name && ff.status === 'loaded');
      if (loaded || width(`${f}, serif`) !== width('serif') || width(`${f}, monospace`) !== width('monospace')) {
        used = name;
        break;
      }
    }
    families.set(stack, used);
    return used;
  }

  function fontOf(s) {
    return {
      stack: s.fontFamily,
      family: usedFamily(s.fontFamily),
      weight: Number(s.fontWeight) || 400,
      style: s.fontStyle,
      size: px(s.fontSize),
    };
  }

  /** The characters of a text node, each where the browser placed it. */
  function textItem(node, chain) {
    const el = node.parentElement;
    const s = getComputedStyle(el);
    if (s.visibility !== 'visible') return null;
    const fill = s.webkitTextFillColor && s.webkitTextFillColor !== s.color ? s.webkitTextFillColor : s.color;
    const color = parseColor(fill);
    const clipText = s.backgroundClip === 'text' || s.webkitBackgroundClip === 'text';
    if (!color && !clipText) return null;
    const raw = node.data;
    const text = textTransform(raw, s);
    if (text.length !== raw.length) warn(`text-transform changed the length of "${raw}"`);
    const range = document.createRange();
    const chars = [];
    for (let i = 0; i < raw.length; ) {
      const cp = raw.codePointAt(i);
      const len = cp > 0xffff ? 2 : 1;
      const ch = text.slice(i, i + len);
      if (!/\s/.test(ch)) {
        range.setStart(node, i);
        range.setEnd(node, i + len);
        const rects = [...range.getClientRects()].filter((r) => r.width > 0 || r.height > 0);
        const r = rects[0];
        // Only what the window shows: a character outside it is not drawn (nor kept in the file).
        if (r && r.right > 0 && r.bottom > 0 && r.left < W && r.top < H) chars.push({ c: ch, x: r.left, y: r.top, w: r.width, h: r.height });
      }
      i += len;
    }
    if (!chars.length) return null;
    const item = {
      kind: 'text',
      chain,
      font: fontOf(s),
      baseline: baselineOf(s),
      color,
      letterSpacing: s.letterSpacing,
      chars,
    };
    if (clipText) item.gradient = { grads: gradients(s.backgroundImage, 1, 1) };
    if (s.textShadow !== 'none') warn(`text-shadow not drawn (${raw.slice(0, 20)})`);
    if (s.textDecorationLine !== 'none') item.decoration = s.textDecorationLine;
    return item;
  }

  /** Characters hidden by text-overflow: ellipsis are dropped, and the ellipsis is added where the browser draws it. */
  function applyEllipsis(el, s, items, from) {
    if (s.textOverflow !== 'ellipsis' && !(s.webkitLineClamp && s.webkitLineClamp !== 'none')) return;
    if (el.scrollWidth <= el.clientWidth + 0.5 && el.scrollHeight <= el.clientHeight + 0.5) return;
    const b = el.getBoundingClientRect();
    const right = b.right - px(s.borderRightWidth) - px(s.paddingRight);
    const bottom = b.bottom - px(s.borderBottomWidth) - px(s.paddingBottom);
    const texts = items.slice(from).filter((it) => it.kind === 'text');
    if (!texts.length) return;
    const ctx = canvas2d();
    const lineClamp = s.webkitLineClamp && s.webkitLineClamp !== 'none';
    // The last line shown: the one whose characters end above the bottom of the box (line clamp), or the first.
    const all = texts.flatMap((t) => t.chars.map((c) => ({ t, c })));
    const lines = [...new Set(all.map(({ c }) => Math.round(c.y)))].sort((a, b) => a - b);
    const shown = lineClamp ? lines.filter((y) => all.some(({ c }) => Math.round(c.y) === y && c.y + c.h <= bottom + 1)) : [lines[0]];
    const lastLine = shown[shown.length - 1];
    if (lastLine === undefined) return;
    const last = all.filter(({ c }) => Math.round(c.y) === lastLine);
    const { t: lt } = last[last.length - 1];
    ctx.font = `${lt.font.style} ${lt.font.weight} ${lt.font.size}px ${lt.font.stack}`;
    const ellipsis = ctx.measureText('…').width;
    let keepRight = -Infinity;
    for (const t of texts) {
      t.chars = t.chars.filter((c) => {
        const y = Math.round(c.y);
        if (y > lastLine) return false;
        if (y < lastLine) return true;
        const keep = c.x + c.w <= right - ellipsis + 0.01;
        if (keep) keepRight = Math.max(keepRight, c.x + c.w);
        return keep;
      });
    }
    const anchor = last[0].c;
    lt.chars.push({ c: '…', x: keepRight === -Infinity ? b.left : keepRight, y: anchor.y, w: ellipsis, h: anchor.h });
  }

  function inputItem(el, s, chain) {
    const value = el.value;
    const placeholder = el.getAttribute('placeholder') || '';
    const shown = value || placeholder;
    if (!shown || el.type === 'checkbox' || el.type === 'radio' || el.type === 'range' || el.type === 'hidden') return null;
    const ps = value ? s : getComputedStyle(el, '::placeholder');
    const color = parseColor(ps.color);
    if (!color) return null;
    const b = el.getBoundingClientRect();
    const left = b.left + px(s.borderLeftWidth) + px(s.paddingLeft);
    const top = b.top + px(s.borderTopWidth) + px(s.paddingTop);
    const height = b.height - px(s.borderTopWidth) - px(s.paddingTop) - px(s.paddingBottom) - px(s.borderBottomWidth);
    // The inner editor of a one-line input is centred in its content box, one line of the font high.
    const span = document.createElement('span');
    span.style.cssText = `font:${s.font};letter-spacing:${s.letterSpacing};position:absolute;left:-9999px;top:0;white-space:pre;line-height:${s.lineHeight}`;
    span.textContent = el.type === 'password' ? '•'.repeat(shown.length) : shown;
    document.body.append(span);
    const range = document.createRange();
    const sb = span.getBoundingClientRect();
    const lineTop = top + (height - sb.height) / 2;
    const chars = [];
    const raw = span.textContent;
    for (let i = 0; i < raw.length; ) {
      const cp = /** @type {number} */ (raw.codePointAt(i)); // i < raw.length
      const len = cp > 0xffff ? 2 : 1;
      const ch = raw.slice(i, i + len);
      if (!/\s/.test(ch)) {
        range.setStart(/** @type {Text} */ (span.firstChild), i);
        range.setEnd(/** @type {Text} */ (span.firstChild), i + len);
        const r = range.getClientRects()[0];
        if (r) {
          let x = left + (r.left - sb.left);
          if (s.textAlign === 'center') x += (b.width - px(s.paddingLeft) - px(s.paddingRight) - sb.width) / 2 - 0;
          chars.push({ c: ch, x, y: lineTop + (r.top - sb.top), w: r.width, h: r.height });
        }
      }
      i += len;
    }
    span.remove();
    const right = b.right - px(s.borderRightWidth) - px(s.paddingRight);
    return {
      kind: 'text',
      chain,
      font: fontOf(s),
      baseline: baselineOf(s),
      color,
      chars: chars.filter((c) => c.x < right),
      clip: { x: left, y: b.top, w: right - left, h: b.height },
    };
  }

  const SVG_PROPS = [
    'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin',
    'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'clip-rule', 'display', 'visibility',
  ];
  function svgItem(svg, s, chain) {
    const b = svg.getBoundingClientRect();
    if (b.width <= 0 || b.height <= 0 || s.visibility !== 'visible') return null;
    if (b.right <= 0 || b.bottom <= 0 || b.left >= W || b.top >= H) return null;
    const clone = svg.cloneNode(true);
    const src = [svg, ...svg.querySelectorAll('*')];
    const dst = [clone, ...clone.querySelectorAll('*')];
    src.forEach((node, i) => {
      const cs = getComputedStyle(node);
      const out = dst[i];
      out.removeAttribute('class');
      out.removeAttribute('style');
      for (const name of [...out.attributes].map((a) => a.name)) if (/^(data-|aria-|focusable|role)/.test(name)) out.removeAttribute(name);
      if (node === svg) {
        out.removeAttribute('width');
        out.removeAttribute('height');
      }
      for (const prop of SVG_PROPS) {
        let v = cs.getPropertyValue(prop);
        if (!v) continue;
        if (prop === 'display' && v !== 'none') continue;
        if (prop === 'opacity' && (node === svg || v === '1')) continue;
        if (prop === 'visibility' && v === 'visible') continue;
        if (v.includes('currentcolor') || v.includes('currentColor')) v = cs.color;
        if ((prop === 'fill' || prop === 'stroke') && /^rgba?\(/.test(v)) {
          const c = parseColor(v);
          if (!c) v = 'none';
          else {
            v = `rgb(${c.r},${c.g},${c.b})`;
            if (c.a < 1) out.setAttribute(`${prop}-opacity`, String(Math.round(c.a * 1000) / 1000 * (parseFloat(cs.getPropertyValue(`${prop}-opacity`)) || 1)));
          }
        }
        if (prop.endsWith('-opacity') && out.hasAttribute(prop) && node !== svg) continue;
        out.setAttribute(prop, v);
      }
    });
    if (!clone.getAttribute('viewBox')) clone.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`);
    return { kind: 'svg', chain, x: b.left, y: b.top, w: b.width, h: b.height, markup: clone.outerHTML, opacity: 1 };
  }

  function imgItem(img, s, chain) {
    const b = img.getBoundingClientRect();
    if (b.width <= 0 || b.height <= 0 || s.visibility !== 'visible' || !img.complete || !img.naturalWidth) return null;
    const t = px(s.borderTopWidth) + px(s.paddingTop);
    const l = px(s.borderLeftWidth) + px(s.paddingLeft);
    const cw = b.width - l - px(s.borderRightWidth) - px(s.paddingRight);
    const ch = b.height - t - px(s.borderBottomWidth) - px(s.paddingBottom);
    // object-fit: where the picture is drawn in the content box.
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    let dw = cw;
    let dh = ch;
    if (s.objectFit === 'contain' || s.objectFit === 'cover' || s.objectFit === 'scale-down') {
      const f = s.objectFit === 'cover' ? Math.max(cw / nw, ch / nh) : Math.min(cw / nw, ch / nh, s.objectFit === 'scale-down' ? 1 : Infinity);
      dw = nw * f;
      dh = nh * f;
    } else if (s.objectFit === 'none') {
      dw = nw;
      dh = nh;
    }
    const [ox, oy] = (s.objectPosition || '50% 50%').split(' ').map((v, i) => (v.endsWith('%') ? (parseFloat(v) / 100) * ((i ? ch : cw) - (i ? dh : dw)) : px(v)));
    const r = insetRadii(radii(s, b.width, b.height), px(s.borderTopWidth), px(s.borderRightWidth), px(s.borderBottomWidth), px(s.borderLeftWidth));
    const x = b.left + l + ox;
    const y = b.top + t + oy;
    // Only the part that can show is traced: in the content box, in the window and in the rectangles that clip it.
    let vis = { x0: Math.max(x, b.left + l, 0), y0: Math.max(y, b.top + t, 0), x1: Math.min(x + dw, b.left + l + cw, W), y1: Math.min(y + dh, b.top + t + ch, H) };
    for (const i of chain) {
      const c = clips[i];
      if (c.d !== undefined) continue;
      vis = { x0: Math.max(vis.x0, c.x), y0: Math.max(vis.y0, c.y), x1: Math.min(vis.x1, c.x + c.w), y1: Math.min(vis.y1, c.y + c.h) };
    }
    if (vis.x1 - vis.x0 < 0.5 || vis.y1 - vis.y0 < 0.5) return null;
    const index = images.length;
    img.setAttribute('data-dom-to-svg-img', String(index));
    images.push({
      index, src: img.currentSrc || img.src, naturalWidth: nw, naturalHeight: nh,
      x: vis.x0, y: vis.y0, w: vis.x1 - vis.x0, h: vis.y1 - vis.y0, ox: x - vis.x0, oy: y - vis.y0, dw, dh,
      objectFit: s.objectFit, imageRendering: s.imageRendering,
    });
    return {
      kind: 'img', chain, image: index,
      x: vis.x0, y: vis.y0, w: vis.x1 - vis.x0, h: vis.y1 - vis.y0,
      clip: { x: b.left + l, y: b.top + t, w: cw, h: ch, r },
      opacity: 1, // an element with opacity is a stacking context: its layer has it
    };
  }

  // Paints a stacking context: CSS 2.1, appendix E, simplified: the box of its root, its descendants with a negative
  // z-index, the boxes and the text of the normal flow in the order of the tree, then the positioned descendants and
  // the stacking contexts with z-index auto or 0 in the order of the tree, then those with a positive z-index.
  function paintContext(root, chain, isRoot) {
    const s = getComputedStyle(root);
    const out = [];
    if (!isRoot && s.clipPath !== 'none') {
      // clip-path: path() in the border box of the element; it clips the element and everything in it.
      const m = /^path\("(.*)"\)$/s.exec(s.clipPath);
      const ins = /^inset\(([^)]*)\)$/.exec(s.clipPath);
      const b = root.getBoundingClientRect();
      if (m) {
        clips.push({ d: m[1], tx: b.left, ty: b.top });
        chain = [...chain, clips.length - 1];
      } else if (ins && !ins[1].includes('round')) {
        const v = ins[1].trim().split(/\s+/);
        const [t, r = t, bo = t, l = r] = v;
        const conv = (x, size) => (x.endsWith('%') ? (parseFloat(x) / 100) * size : px(x));
        const x0 = b.left + conv(l, b.width);
        const y0 = b.top + conv(t, b.height);
        const w = b.right - conv(r, b.width) - x0;
        const h = b.bottom - conv(bo, b.height) - y0;
        if (w <= 0 || h <= 0) return out; // clipped away entirely (visually hidden text)
        clips.push({ x: x0, y: y0, w, h, r: [0, 0, 0, 0, 0, 0, 0, 0] });
        chain = [...chain, clips.length - 1];
      } else warn(`clip-path ${s.clipPath} not drawn`);
    }
    if (!isRoot) {
      const box = boxItem(root, s, chain);
      if (box) {
        if (s.backdropFilter && s.backdropFilter !== 'none') {
          const m = /blur\(([0-9.]+)px\)/.exec(s.backdropFilter);
          if (m && parseFloat(m[1]) > 0) box.backdropBlur = parseFloat(m[1]);
          if (s.backdropFilter.replace(/blur\([^)]*\)/, '').trim()) warn(`backdrop-filter ${s.backdropFilter}: only the blur is drawn`);
        }
        out.push(box);
      } else if (s.backdropFilter && s.backdropFilter !== 'none') {
        const m = /blur\(([0-9.]+)px\)/.exec(s.backdropFilter);
        const b = root.getBoundingClientRect();
        if (m && parseFloat(m[1]) > 0 && b.width > 0) {
          out.push({ kind: 'box', chain, x: b.left, y: b.top, w: b.width, h: b.height, r: radii(s, b.width, b.height), bw: { t: 0, r: 0, b: 0, l: 0 }, borders: {}, bg: null, grads: [], shadows: [], backdropBlur: parseFloat(m[1]) });
        }
      }
      if (s.filter !== 'none') warn(`filter ${s.filter} not drawn (${root.tagName}.${root.className})`);
      if (s.mixBlendMode !== 'normal') warn(`mix-blend-mode ${s.mixBlendMode} not drawn`);
      if (s.maskImage && s.maskImage !== 'none') warn(`mask-image not drawn (${root.className})`);
    }
    const deferred = [];
    const flow = [];
    const tag = root.tagName.toLowerCase();
    // A replaced element that is a stacking context (an icon with opacity, a positioned picture): its content.
    if (tag === 'svg') {
      const item = svgItem(root, s, chain);
      if (item) out.push(item);
      return out;
    }
    if (tag === 'img' || tag === 'input' || tag === 'textarea') {
      const item = tag === 'img' ? imgItem(root, s, chain) : inputItem(root, s, chain);
      if (item) out.push(item);
      return out;
    }
    const inner = isRoot ? chain : withClip(root, s, chain);
    walk(root, inner, flow, deferred);
    const z = (d) => d.z;
    const neg = deferred.filter((d) => d.z < 0).sort((a, b) => z(a) - z(b) || a.order - b.order);
    const zero = deferred.filter((d) => d.z === 0).sort((a, b) => a.order - b.order);
    const pos = deferred.filter((d) => d.z > 0).sort((a, b) => z(a) - z(b) || a.order - b.order);
    for (const d of neg) out.push(layer(d));
    out.push(...flow);
    for (const d of [...zero, ...pos]) out.push(layer(d));
    return out;
  }

  function layer(d) {
    const s = getComputedStyle(d.el);
    const opacity = parseFloat(s.opacity);
    if (opacity <= 0) return { kind: 'layer', opacity: 1, items: [] };
    if (!hasTransform(s)) return { kind: 'layer', opacity: opacity < 1 ? opacity : 1, items: paintContext(d.el, d.chain, false) };
    // A transformed element: what it holds is read without the transform (and without a transition, which would
    // animate the change), in its own space, and the transform is drawn around it, about its origin.
    const matrix = transformMatrix(s);
    if (!matrix) warn(`transform ${s.transform} ${s.rotate} not drawn`);
    const el = /** @type {HTMLElement} */ (d.el);
    const props = ['transition', 'transform', 'translate', 'rotate', 'scale'];
    const saved = props.map((p) => [p, el.style.getPropertyValue(p), el.style.getPropertyPriority(p)]);
    for (const p of props) el.style.setProperty(p, 'none', 'important');
    const b = el.getBoundingClientRect();
    const [ox, oy] = s.transformOrigin.split(' ').map(px);
    const items = paintContext(el, [], false);
    // The transform first, applied before the transition comes back.
    for (const [p, v, prio] of saved.slice(1).concat(saved.slice(0, 1))) {
      if (v) el.style.setProperty(p, v, prio);
      else el.style.removeProperty(p);
      if (p === 'scale') void getComputedStyle(el).transform;
    }
    return {
      kind: 'layer', opacity: opacity < 1 ? opacity : 1, items, chain: d.chain,
      transform: matrix ? { matrix, ox: b.left + ox, oy: b.top + oy } : null,
    };
  }

  function withClip(el, s, chain) {
    const c = clipOf(el, s);
    return c === null ? chain : [...chain, c];
  }

  const hoisted = new WeakSet();
  function hoist(parent, chain, deferred) {
    for (const el of parent.children) {
      const s = getComputedStyle(el);
      if (s.display === 'none') continue;
      if (hoisted.has(el)) continue;
      if (isStackingContext(el, s)) {
        const z = s.zIndex === 'auto' ? 0 : Number(s.zIndex);
        if (z !== 0) {
          hoisted.add(el);
          deferred.push({ el, z, order: order++, chain: s.position === 'fixed' ? [] : chain });
        }
        continue;
      }
      hoist(el, chain, deferred);
    }
  }

  function walk(parent, chain, flow, deferred) {
    const start = flow.length;
    for (const node of parent.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!node.data.trim()) continue;
        const item = textItem(node, chain);
        if (item) flow.push(item);
        continue;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) continue;
      const el = /** @type {Element} */ (node);
      const tag = el.tagName.toLowerCase();
      if (['script', 'style', 'template', 'noscript', 'head', 'link', 'meta'].includes(tag)) continue;
      const s = getComputedStyle(el);
      if (s.display === 'none') continue;
      if (s.display === 'contents') {
        walk(el, chain, flow, deferred);
        continue;
      }
      const ownChain = s.position === 'fixed' ? [] : chain;
      if (hoisted.has(el)) continue; // painted in an enclosing stacking context, by its z-index
      if (isStackingContext(el, s) || isPositioned(s)) {
        deferred.push({ el, z: s.zIndex === 'auto' ? 0 : Number(s.zIndex), order: order++, chain: ownChain });
        // A positioned element with z-index auto is no stacking context: the stacking contexts with a z-index other
        // than 0 in it are painted in the enclosing one, by their z-index (a menu with z-index 70 above what follows).
        if (!isStackingContext(el, s)) hoist(el, ownChain, deferred);
        continue;
      }
      if (tag === 'svg') {
        const item = svgItem(el, s, chain);
        if (item) flow.push(item);
        continue;
      }
      const box = boxItem(el, s, chain);
      if (box) flow.push(box);
      if (tag === 'img') {
        const item = imgItem(el, s, chain);
        if (item) flow.push(item);
        continue;
      }
      if (tag === 'input' || tag === 'textarea') {
        const item = inputItem(el, s, chain);
        if (item) flow.push(item);
        continue;
      }
      if (tag === 'canvas' || tag === 'video' || tag === 'iframe') {
        warn(`<${tag}> not drawn`);
        continue;
      }
      for (const pseudo of ['::before', '::after']) {
        const ps = getComputedStyle(el, pseudo);
        if (ps.content !== 'none' && ps.content !== 'normal' && ps.display !== 'none' && ps.visibility === 'visible' && ps.height !== '0px') {
          const visible = parseColor(ps.backgroundColor) || (ps.backgroundImage !== 'none') || px(ps.borderTopWidth) > 0 || px(ps.borderBottomWidth) > 0 || (ps.content !== '""' && ps.content !== "''");
          if (visible) warn(`${pseudo} of ${tag}.${typeof el.className === 'string' ? el.className.slice(0, 80) : ''} (${ps.content}) not drawn`);
        }
      }
      if (tag === 'svg') continue;
      const inner = withClip(el, s, chain);
      const before = flow.length;
      walk(el, inner, flow, deferred);
      applyEllipsis(el, s, flow, before);
    }
    return start;
  }

  // The text of ::before and ::after ("/" between the parts of a path, …) is drawn by the browser, not in the DOM:
  // each is made, for the time of the walk, a real <span> with the same style, and the pseudo-element is turned off.
  const made = [];
  const off = document.createElement('style');
  const PROPS = ['font-family', 'font-size', 'font-weight', 'font-style', 'color', 'letter-spacing', 'text-transform',
    'margin-left', 'margin-right', 'margin-top', 'margin-bottom', 'padding-left', 'padding-right', 'padding-top',
    'padding-bottom', 'display', 'vertical-align', 'line-height', 'white-space', 'background-color', 'opacity',
    'position', 'left', 'right', 'top', 'bottom', 'width', 'height', 'border-radius', 'box-sizing', 'transform',
    'transform-origin', 'rotate', 'scale', 'translate', 'background-image', 'box-shadow',
    ...['top', 'right', 'bottom', 'left'].flatMap((side) => ['width', 'style', 'color'].map((k) => `border-${side}-${k}`))];
  for (const el of document.querySelectorAll('body *')) {
    for (const pseudo of ['::before', '::after']) {
      const ps = getComputedStyle(el, pseudo);
      const m = /^"(.*)"$/s.exec(ps.content);
      if (!m || ps.display === 'none' || ps.visibility !== 'visible' || ps.height === '0px') continue;
      // Empty content: only a box that draws something (a border, a background) is made.
      const drawsBox =
        parseColor(ps.backgroundColor) || ps.backgroundImage !== 'none' || ps.boxShadow !== 'none' ||
        ['Top', 'Right', 'Bottom', 'Left'].some((side) => px(ps[`border${side}Width`]) > 0 && ps[`border${side}Style`] !== 'none');
      if (!m[1] && !drawsBox) continue;
      const span = document.createElement('span');
      span.textContent = m[1].replace(/\\([0-9a-f]{1,6}) ?/gi, (x, h) => String.fromCodePoint(parseInt(h, 16)));
      span.style.cssText = PROPS.map((p) => `${p}:${ps.getPropertyValue(p)}`).join(';');
      span.dataset.domToSvg = '';
      const mark = `dts${made.length}`;
      el.setAttribute(`data-dts-${pseudo.slice(2)}`, mark);
      off.textContent += `[data-dts-${pseudo.slice(2)}="${mark}"]${pseudo}{content:none!important}`;
      if (pseudo === '::before') el.prepend(span);
      else el.append(span);
      made.push({ el, span, attr: `data-dts-${pseudo.slice(2)}` });
    }
  }
  if (made.length) document.head.append(off);
  const rootStyle = getComputedStyle(document.documentElement);
  const bodyStyle = getComputedStyle(document.body);
  const canvas = parseColor(rootStyle.backgroundColor) || parseColor(bodyStyle.backgroundColor) || { r: 255, g: 255, b: 255, a: 1 };
  const items = paintContext(document.documentElement, [], true);
  for (const { el, span, attr } of made) {
    span.remove();
    el.removeAttribute(attr);
  }
  off.remove();
  return { width: W, height: H, canvas, clips, items, images, warnings };
}

/** Reads the pixels of the pictures the page shows, scaled to `size` (at most) on their longer side. */
function readImageInPage(src) {
  return fetch(src)
    .then((r) => r.blob())
    .then(
      (blob) =>
        new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        }),
    );
}
/* eslint-enable */

// ---------------------------------------------------------------------------------------------------------------------
// In Node: the SVG

const colorAttr = (c, name = 'fill') =>
  c ? `${name}="${hex(c)}"${c.a < 1 ? ` ${name}-opacity="${fmt3(c.a)}"` : ''}` : `${name}="none"`;
const fmt3 = (n) => String(Math.round(n * 1000) / 1000);
function hex(c) {
  const h = (v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0');
  const s = `#${h(c.r)}${h(c.g)}${h(c.b)}`;
  return s[1] === s[2] && s[3] === s[4] && s[5] === s[6] ? `#${s[1]}${s[3]}${s[5]}` : s;
}

/** A rounded rectangle as a path; r = [tlx, tly, trx, try, brx, bry, blx, bly]. */
export function roundRect(x, y, w, h, r = [0, 0, 0, 0, 0, 0, 0, 0]) {
  if (w <= 0 || h <= 0) return '';
  if (r.every((v) => v <= 0.001)) return `M${fmt(x)} ${fmt(y)}h${fmt(w)}v${fmt(h)}h${fmt(-w)}z`;
  const [a, b, c, d, e, f, g, k] = r;
  const arc = (rx, ry, dx, dy) => (rx > 0 && ry > 0 ? `a${fmt(rx)} ${fmt(ry)} 0 0 1 ${fmt(dx)} ${fmt(dy)}` : '');
  return (
    `M${fmt(x + a)} ${fmt(y)}h${fmt(w - a - c)}${arc(c, d, c, d)}` +
    `v${fmt(h - d - f)}${arc(e, f, -e, f)}` +
    `h${fmt(-(w - e - g))}${arc(g, k, -g, -k)}` +
    `v${fmt(-(h - k - b))}${arc(a, b, a, -b)}z`
  );
}

/** Skia's synthetic bold: the outline is stroked by this width (SkScalerContext, kStdFakeBoldInterp*). */
export function fakeBoldWidth(size) {
  const t = Math.max(0, Math.min(1, (size - 9) / (36 - 9)));
  return size * (1 / 24 + t * (1 / 32 - 1 / 24));
}

class Fonts {
  constructor(fontkit, fonts) {
    this.fontkit = fontkit;
    this.spec = fonts;
    this.cache = new Map();
  }

  /** The font file of a CSS font: the first family of the list that has a file, at the nearest weight. */
  pick(font) {
    const family = font.family;
    const weights = this.spec[family];
    if (!weights) throw new Error(`The page draws text in "${family}" (${font.stack}); give its file in options.fonts.`);
    const available = Object.keys(weights).map(Number).sort((a, b) => Math.abs(a - font.weight) - Math.abs(b - font.weight));
    const weight = available[0];
    const key = `${family}@${weight}`;
    if (!this.cache.has(key)) {
      let f = this.fontkit.create(readFileSync(weights[weight]));
      if (f.fonts) f = f.fonts[0]; // a collection: its first face
      this.cache.set(key, { key: `f${this.cache.size}`, font: f, weight, variable: Boolean(f.variationAxes?.wght) });
    }
    const entry = this.cache.get(key);
    if (entry.variable) {
      // A variable font draws the weight asked for itself.
      const vkey = `${key}/${font.weight}`;
      if (!this.cache.has(vkey)) {
        const axis = entry.font.variationAxes.wght;
        const wght = Math.max(axis.min, Math.min(axis.max, font.weight));
        this.cache.set(vkey, { key: `f${this.cache.size}`, font: entry.font.getVariation({ wght }), weight: font.weight });
      }
      return { ...this.cache.get(vkey), bold: false };
    }
    // Blink synthesizes bold when 600 or more is asked of a face lighter than that.
    return { ...entry, bold: font.weight >= 600 && entry.weight < 600 };
  }
}

const textKey = (font) => `${font.family}|${font.weight}|${font.size}|${font.style}`;

/**
 * Measures, for every font, weight and size of the page, how the browser draws text compared with the bare outlines
 * of the glyphs: the width of a stroke around them that makes them look the same (its synthetic bold, and the slight
 * dilation of some rasterizers, like Core Text's). A sample is drawn in the page, over everything, in that font, then
 * as outlines with strokes of a few widths; the closest wins. The page is left as it was.
 */
async function calibrateText(page, fonts, items) {
  const all = new Map();
  const visit = (list) => {
    for (const it of list) {
      if (it.kind === 'layer') visit(it.items);
      else if (it.kind === 'text') all.set(textKey(it.font), it.font);
    }
  };
  visit(items);
  const result = new Map();
  const SAMPLE = 'Minecraft LeviLamina 1.26 Install';
  const SAMPLE_CJK = '安装实例下载模组';
  const CANDIDATES = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 1, 1.2, 1.4, 1.7];
  for (const [key, font] of all) {
    const f = fonts.pick(font);
    const text = f.font.hasGlyphForCodePoint(SAMPLE_CJK.codePointAt(0)) ? `${SAMPLE} ${SAMPLE_CJK}` : SAMPLE;
    const sample = await page.evaluate(
      ({ font, text }) => {
        const host = document.createElement('div');
        host.id = '__dom_to_svg_calibration';
        host.style.cssText =
          'position:fixed;left:0;top:0;z-index:2147483647;background:#fff;color:#000;padding:8px;white-space:nowrap;' +
          `font-family:${font.stack};font-weight:${font.weight};font-size:${font.size}px;font-style:${font.style};line-height:normal`;
        host.textContent = text;
        const mark = document.createElement('span');
        mark.style.cssText = 'display:inline-block;width:0;height:0';
        host.append(mark);
        document.body.append(host);
        const node = /** @type {Text} */ (host.firstChild);
        const range = document.createRange();
        const chars = [];
        for (let i = 0; i < text.length; i++) {
          if (text[i] === ' ') continue;
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const r = range.getClientRects()[0];
          chars.push({ c: text[i], x: r.left, top: r.top });
        }
        const b = host.getBoundingClientRect();
        return { chars, baseline: mark.getBoundingClientRect().top, w: Math.ceil(b.width), h: Math.ceil(b.height) };
      },
      { font, text },
    );
    const clip = { x: 0, y: 0, width: sample.w, height: sample.h };
    const shot = async () => page.screenshot({ clip, animations: 'disabled', caret: 'hide' });
    const real = await shot();
    const scale = font.size / f.font.unitsPerEm;
    let paths = '';
    for (const ch of sample.chars) {
      const glyph = f.font.glyphForCodePoint(ch.c.codePointAt(0));
      paths += `<path transform="matrix(${scale} 0 0 ${-scale} ${ch.x} ${Math.round(sample.baseline)})" d="${glyph.path.toSVG()}"/>`;
    }
    let best = [Infinity, 0];
    for (const width of CANDIDATES) {
      await page.evaluate(
        ({ paths, stroke, w, h }) => {
          const host = document.getElementById('__dom_to_svg_calibration');
          if (!host) throw new Error('The calibration box is gone.');
          host.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" style="position:absolute;left:0;top:0;background:#fff"><g fill="#000"${stroke ? ` stroke="#000" stroke-width="${stroke}"` : ''}>${paths}</g></svg>`;
        },
        { paths, stroke: width / scale, w: sample.w, h: sample.h },
      );
      const drawn = await shot();
      const d = await page.evaluate(
        async ([a, b]) => {
          const load = async (b64) => {
            const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob());
            const c = new OffscreenCanvas(bitmap.width, bitmap.height);
            const ctx = c.getContext('2d');
            if (!ctx) throw new Error('No 2D canvas context.');
            ctx.drawImage(bitmap, 0, 0);
            return ctx.getImageData(0, 0, bitmap.width, bitmap.height).data;
          };
          const x = await load(a);
          const y = await load(b);
          let sum = 0;
          for (let i = 0; i < x.length; i += 4) sum += Math.abs(x[i] - y[i]);
          return sum;
        },
        [real.toString('base64'), drawn.toString('base64')],
      );
      if (d < best[0]) best = [d, width];
    }
    await page.evaluate(() => document.getElementById('__dom_to_svg_calibration')?.remove());
    result.set(key, best[1]);
  }
  return result;
}

/** The path of a glyph in font units (y up), rounded to whole units. */
function glyphPath(glyph) {
  let d = '';
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  const r = (v) => Math.round(v);
  const rel = (x, y) => {
    const s = `${r(x) - cx} ${r(y) - cy}`;
    cx = r(x);
    cy = r(y);
    return s;
  };
  for (const c of glyph.path.commands) {
    const a = c.args;
    switch (c.command) {
      case 'moveTo':
        d += `m${rel(a[0], a[1])}`;
        sx = cx;
        sy = cy;
        break;
      case 'lineTo':
        d += `l${rel(a[0], a[1])}`;
        break;
      case 'quadraticCurveTo': {
        const ox = cx;
        const oy = cy;
        d += `q${r(a[0]) - ox} ${r(a[1]) - oy} `;
        cx = ox;
        cy = oy;
        d += rel(a[2], a[3]);
        break;
      }
      case 'bezierCurveTo': {
        const ox = cx;
        const oy = cy;
        d += `c${r(a[0]) - ox} ${r(a[1]) - oy} ${r(a[2]) - ox} ${r(a[3]) - oy} `;
        cx = ox;
        cy = oy;
        d += rel(a[4], a[5]);
        break;
      }
      case 'closePath':
        // After "z" the pen is back at the start of the subpath.
        d += 'z';
        cx = sx;
        cy = sy;
        break;
      default:
        throw new Error(`glyph command ${c.command}`);
    }
  }
  // The first command is absolute: the pen starts at 0 0, so "m" is the same as "M".
  return d.replace(/ -/g, '-');
}

/**
 * A picture (<img>) as the browser draws it, at the size it is shown: its pixels at `scale` pixels a CSS pixel, to be
 * traced, and at 1× (lowRes), which the trace must match at that size (see vectorizeImage, group). The browser draws
 * a picture shown smaller than its file from a smaller copy of it, and differently at 1× and at 2×: the picture is drawn
 * here by the browser itself, alone in a page, at both densities. When the picture lies on a plain colour and nothing
 * is over it, it is drawn on that colour, so that its translucent edges blend as they do in the window: the colour
 * is measured (the window without the picture), and kept only if the picture on it gives the window's pixels back.
 */
async function rasterizeImage(page, im, scale) {
  const { default: sharp } = await import('sharp');
  const raw = async (png) => {
    const r = await sharp(png).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    return { rgba: r.data, width: r.info.width, height: r.info.height };
  };
  const browser = page.context().browser();
  if (!browser) throw new Error('dom-to-svg: pictures need a page of a launched browser.');
  const src = await page.evaluate(readImageInPage, im.src);
  const clip = { x: im.x, y: im.y, width: im.w, height: im.h };
  const pageScale = await page.evaluate(() => devicePixelRatio);
  const draw = async (d, background) => {
    const context = await browser.newContext({ viewport: { width: Math.ceil(im.w) + 1, height: Math.ceil(im.h) + 1 }, deviceScaleFactor: d });
    try {
      const p = await context.newPage();
      await p.setContent(
        `<body style="margin:0;background:${background ?? 'transparent'}"><img style="position:absolute;left:${im.ox}px;top:${im.oy}px;` +
          `width:${im.dw}px;height:${im.dh}px;image-rendering:${im.imageRendering}">`,
      );
      await p.evaluate(async (url) => {
        const img = document.images[0];
        img.src = url;
        await img.decode();
      }, src);
      return await p.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: im.w, height: im.h } });
    } finally {
      await context.close();
    }
  };
  // The colour under the picture, if plain.
  let background = null;
  const { index } = im;
  await page.evaluate((i) => (/** @type {HTMLElement} */ (document.querySelector(`[data-dom-to-svg-img="${i}"]`)).style.visibility = 'hidden'), index);
  const under = await raw(await page.screenshot({ clip, animations: 'disabled' }));
  await page.evaluate((i) => (/** @type {HTMLElement} */ (document.querySelector(`[data-dom-to-svg-img="${i}"]`)).style.visibility = ''), index);
  const [r0, g0, b0] = under.rgba;
  let plain = true;
  for (let i = 0; i < under.rgba.length && plain; i += 4) {
    plain = Math.abs(under.rgba[i] - r0) <= 1 && Math.abs(under.rgba[i + 1] - g0) <= 1 && Math.abs(under.rgba[i + 2] - b0) <= 1;
  }
  if (plain) {
    const candidate = `rgb(${r0},${g0},${b0})`;
    const shown = await raw(await page.screenshot({ clip, animations: 'disabled' }));
    const drawn = await raw(await draw(pageScale, candidate));
    let sum = 0;
    if (drawn.width === shown.width && drawn.height === shown.height) {
      for (let i = 0; i < shown.rgba.length; i += 4) {
        for (let c = 0; c < 3; c++) sum += Math.abs(shown.rgba[i + c] - drawn.rgba[i + c]);
      }
      if (sum / ((shown.rgba.length / 4) * 3) < 1.5) background = candidate;
    }
  }
  const hi = await raw(await draw(scale, background));
  const group = scale === 1 || scale === 2 ? scale : 0;
  let lowRes = null;
  if (group === 2) {
    const lo = await raw(await draw(1, background));
    if (lo.width * 2 === hi.width && lo.height * 2 === hi.height) lowRes = lo;
  }
  return { ...hi, group, lowRes };
}
/**
 * The SVG of what the page shows now (its viewport), every pixel a vector.
 * @param {import('playwright').Page} page
 * @param {{ fontkit: any, fonts: Record<string, Record<number, string>>, prefix?: string, imageScale?: number,
 *   images?: (info: { src: string }) => object | undefined, onWarning?: (message: string) => void,
 *   onText?: (text: string) => void, calibrate?: boolean }} options
 *   fonts: family → weight → font file. prefix: of every id. onText: receives the characters drawn (to check them with
 *   assertDesensitized). calibrate: measure how heavy the browser draws text (calibrateText) instead of Skia's
 *   synthetic bold on bare outlines, which is how Chromium draws on Windows. imageScale: the resolution pictures are
 *   traced at, in pixels per CSS pixel (default 2). images(info): for a picture ({ src, … }), the options of
 *   vectorizeImage (colors) and the resolution to trace it at (scale).
 */
export async function domToSvg(page, options) {
  const prefix = options.prefix ?? 'v-';
  const data = await page.evaluate(collectInPage, { maxTraceSize: 512 });
  for (const w of data.warnings) (options.onWarning ?? ((m) => console.warn(`dom-to-svg: ${m}`)))(w);
  const fonts = new Fonts(options.fontkit, options.fonts);
  const imageScale = options.imageScale ?? 2;
  const pixels = [];
  for (const im of data.images) pixels.push(await rasterizeImage(page, im, options.images?.(im)?.scale ?? imageScale));

  const strokes = options.calibrate ? await calibrateText(page, fonts, data.items) : null;

  // The definitions (glyphs, clips, gradients, filters), each once, under a token while the screen is drawn; at the
  // end they are sorted by what they are and named in that order, so that the same screen gives the same file,
  // whatever the order the page was walked in.
  const defs = [];
  const entries = [];
  const ids = new Map();
  const id = (kind, key, make) => {
    const k = `${kind}:${key}`;
    if (!ids.has(k)) {
      const token = `\u0001${entries.length}\u0002`;
      ids.set(k, token);
      entries.push({ kind, key: k, token, markup: make(token) });
    }
    return ids.get(k);
  };

  const clipId = (i) => {
    const c = data.clips[i];
    if (c.d !== undefined) {
      const key = `${c.d}@${c.tx},${c.ty}`;
      return id('c', key, (name) => `<clipPath id="${name}"><path d="${c.d}" transform="translate(${fmt(c.tx)} ${fmt(c.ty)})"/></clipPath>`);
    }
    const d = roundRect(c.x, c.y, c.w, c.h, c.r);
    return id('c', d, (name) => `<clipPath id="${name}"><path d="${d}"/></clipPath>`);
  };

  function gradientDef(g, x, y, w, h, transform = '') {
    // The gradient line of CSS: through the centre, at the angle, long enough to reach the corners.
    const a = (g.angle * Math.PI) / 180;
    const len = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a));
    const cx = x + w / 2;
    const cy = y + h / 2;
    const dx = (Math.sin(a) * len) / 2;
    const dy = (-Math.cos(a) * len) / 2;
    const n = g.stops.length;
    let last = 0;
    const stops = g.stops.map((s, i) => {
      let off;
      if (s.pos.endsWith('%')) off = parseFloat(s.pos) / 100;
      else if (s.pos.endsWith('px')) off = parseFloat(s.pos) / len;
      else off = n === 1 ? 0 : i / (n - 1);
      off = Math.max(last, off);
      last = off;
      const c = s.color ?? { r: 0, g: 0, b: 0, a: 0 };
      return `<stop offset="${fmt3(off)}" stop-color="${hex(c)}"${c.a < 1 ? ` stop-opacity="${fmt3(c.a)}"` : ''}/>`;
    });
    // A transparent stop takes the colour of its neighbour (premultiplied interpolation, as browsers do).
    const key = `${fmt(cx - dx)},${fmt(cy - dy)},${fmt(cx + dx)},${fmt(cy + dy)},${stops.join('')}${transform}`;
    return id('g', key, (name) =>
      `<linearGradient id="${name}" gradientUnits="userSpaceOnUse"${transform ? ` gradientTransform="${transform}"` : ''} x1="${fmt(cx - dx)}" y1="${fmt(cy - dy)}" x2="${fmt(cx + dx)}" y2="${fmt(cy + dy)}">${stops.join('')}</linearGradient>`,
    );
  }

  function shadowSvg(box, sh) {
    const blurId = (std, region) =>
      id('f', `${fmt(std)}|${region}`, (name) => {
        const [x, y, w, h] = region.split(',');
        return `<filter id="${name}" filterUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><feGaussianBlur stdDeviation="${fmt(std)}"/></filter>`;
      });
    const { x, y, w, h, r } = box;
    const pad = sh.blur * 1.5 + Math.abs(sh.spread) + 2;
    const sx = x + sh.x - sh.spread;
    const sy = y + sh.y - sh.spread;
    const grow = (v) => (v > 0 ? Math.max(0, v + sh.spread) : 0);
    const shape = roundRect(sx, sy, w + 2 * sh.spread, h + 2 * sh.spread, r.map(grow));
    if (!shape) return '';
    const region = [sx - pad, sy - pad, w + 2 * sh.spread + 2 * pad, h + 2 * sh.spread + 2 * pad].map(fmt).join(',');
    const filter = sh.blur > 0 ? ` filter="url(#${blurId(sh.blur / 2, region)})"` : '';
    if (sh.inset) {
      // Inside the box: the box minus the shadow shape, blurred, clipped to the box.
      const outer = roundRect(x - pad * 2, y - pad * 2, w + pad * 4, h + pad * 4);
      const inner = roundRect(x + sh.x + sh.spread, y + sh.y + sh.spread, w - 2 * sh.spread, h - 2 * sh.spread, r.map((v) => (v > 0 ? Math.max(0, v - sh.spread) : 0)));
      const clip = id('c', roundRect(x, y, w, h, r), (name) => `<clipPath id="${name}"><path d="${roundRect(x, y, w, h, r)}"/></clipPath>`);
      return `<g clip-path="url(#${clip})"><path d="${outer}${inner}" fill-rule="evenodd" ${colorAttr(sh.color)}${filter}/></g>`;
    }
    // Outside the box only: clipped by everything but the box.
    const far = 100000;
    const out = `M${-far} ${-far}H${far}V${far}H${-far}z${roundRect(x, y, w, h, r)}`;
    const clip = id('c', out, (name) => `<clipPath id="${name}"><path d="${out}" clip-rule="evenodd"/></clipPath>`);
    return `<g clip-path="url(#${clip})"><path d="${shape}" ${colorAttr(sh.color)}${filter}/></g>`;
  }

  function boxSvg(box) {
    let s = '';
    for (const sh of [...box.shadows].reverse()) if (!sh.inset) s += shadowSvg(box, sh);
    const { x, y, w, h, r, bw } = box;
    let bgShape = roundRect(x, y, w, h, r);
    if (box.clipBg === 'padding-box' || box.clipBg === 'content-box') {
      bgShape = roundRect(x + bw.l, y + bw.t, w - bw.l - bw.r, h - bw.t - bw.b, r.map((v, i) => Math.max(0, v - [bw.l, bw.t, bw.r, bw.t, bw.r, bw.b, bw.l, bw.b][i])));
    }
    if (box.bg) s += `<path d="${bgShape}" ${colorAttr(box.bg)}/>`;
    for (const g of [...box.grads].reverse()) s += `<path d="${bgShape}" fill="url(#${gradientDef(g, x, y, w, h)})"/>`;
    for (const sh of [...box.shadows].reverse()) if (sh.inset) s += shadowSvg(box, sh);
    const sides = Object.entries(box.borders);
    if (sides.length) {
      const inner = roundRect(x + bw.l, y + bw.t, w - bw.l - bw.r, h - bw.t - bw.b, r.map((v, i) => Math.max(0, v - [bw.l, bw.t, bw.r, bw.t, bw.r, bw.b, bw.l, bw.b][i])));
      const ring = `${roundRect(x, y, w, h, r)}${inner}`;
      const same = sides.length === 4 && sides.every(([, b]) => hex(b.c) === hex(sides[0][1].c) && b.c.a === sides[0][1].c.a);
      if (same) s += `<path d="${ring}" fill-rule="evenodd" ${colorAttr(sides[0][1].c)}/>`;
      else {
        // Each side: the ring, clipped to the trapezoid between the outer and the inner corners of that side.
        const ix = x + bw.l;
        const iy = y + bw.t;
        const ix2 = x + w - bw.r;
        const iy2 = y + h - bw.b;
        const poly = {
          t: [[x, y], [x + w, y], [ix2, iy], [ix, iy]],
          r: [[x + w, y], [x + w, y + h], [ix2, iy2], [ix2, iy]],
          b: [[x + w, y + h], [x, y + h], [ix, iy2], [ix2, iy2]],
          l: [[x, y + h], [x, y], [ix, iy], [ix, iy2]],
        };
        for (const [side, b] of sides) {
          const p = `M${poly[side].map(([px, py]) => `${fmt(px)} ${fmt(py)}`).join('L')}z`;
          const clip = id('c', p, (name) => `<clipPath id="${name}"><path d="${p}"/></clipPath>`);
          s += `<path d="${ring}" fill-rule="evenodd" clip-path="url(#${clip})" ${colorAttr(b.c)}/>`;
        }
      }
    }
    return s;
  }

  function textSvg(item) {
    const f = fonts.pick(item.font);
    const size = item.font.size;
    const font = f.font;
    const scale = size / font.unitsPerEm;
    let paint;
    let gradientBox = null;
    if (item.gradient && item.gradient.grads.length) {
      const xs = item.chars.map((c) => c.x);
      const x0 = Math.min(...xs);
      const x1 = Math.max(...item.chars.map((c) => c.x + c.w));
      const y0 = Math.min(...item.chars.map((c) => c.y));
      const y1 = Math.max(...item.chars.map((c) => c.y + c.h));
      // The text is a clip of a rectangle painted with the gradient, in CSS pixels (a gradient filling the glyphs
      // themselves would start again at each <use>, whose x and y move its user space).
      paint = `fill="url(#${gradientDef(item.gradient.grads[0], x0, y0, x1 - x0, y1 - y0)})"`;
      gradientBox = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    } else paint = colorAttr(item.color);
    let uses = '';
    const missing = [];
    // A character the font lacks is drawn, as the browser does, in the next font of the stack that has it and whose
    // file options.fonts gives; without one, the capture fails.
    const others = new Map();
    const fallbackFor = (cp) => {
      for (const name of item.font.stack.split(',').map((x) => x.trim().replace(/^["']|["']$/g, ''))) {
        if (name === item.font.family || !fonts.spec[name]) continue;
        const o = fonts.pick({ ...item.font, family: name });
        if (o.font.hasGlyphForCodePoint(cp)) return o;
      }
      return null;
    };
    for (const ch of item.chars) {
      const cp = ch.c.codePointAt(0);
      if (!font.hasGlyphForCodePoint(cp)) {
        const o = fallbackFor(cp);
        if (!o) {
          missing.push(ch.c);
          continue;
        }
        const glyph = o.font.glyphForCodePoint(cp);
        if (!glyph.path.commands.length) continue;
        const oscale = size / o.font.unitsPerEm;
        const gid = id('t', `${o.key}:${glyph.id}`, (name) => `<path id="${name}" d="${glyphPath(glyph)}"/>`);
        if (!others.has(o.key)) others.set(o.key, { scale: oscale, bold: o.bold, uses: '' });
        others.get(o.key).uses += `<use href="#${gid}" x="${fmt(ch.x / oscale)}" y="${fmt(-Math.round(ch.y + item.baseline) / oscale)}"/>`;
        continue;
      }
      const glyph = font.glyphForCodePoint(cp);
      if (!glyph.path.commands.length) continue;
      const gid = id('t', `${f.key}:${glyph.id}`, (name) => `<path id="${name}" d="${glyphPath(glyph)}"/>`);
      // Blink draws the text on a baseline rounded to a whole CSS pixel; across the line, at the exact position.
      uses += `<use href="#${gid}" x="${fmt(ch.x / scale)}" y="${fmt(-Math.round(ch.y + item.baseline) / scale)}"/>`;
    }
    if (missing.length) throw new Error(`${f.key} (${item.font.family}) has no glyph for ${JSON.stringify(missing.join(''))}.`);
    if (!uses && !others.size) return '';
    let stroke = '';
    // How much heavier the browser draws the outlines than they are (its synthetic bold, the dilation of its
    // rasterizer): measured (calibrateText), or Skia's synthetic bold alone.
    const width = strokes ? strokes.get(textKey(item.font)) ?? 0 : f.bold ? fakeBoldWidth(size) : 0;
    if (width > 0) {
      const c = item.color ?? { r: 0, g: 0, b: 0, a: 1 };
      stroke = ` stroke="${hex(c)}"${c.a < 1 ? ` stroke-opacity="${fmt3(c.a)}"` : ''} stroke-width="${fmt(width / scale)}"`;
    }
    let g = '';
    if (uses && gradientBox) {
      const m = `matrix(${Number(scale.toFixed(6))} 0 0 ${-Number(scale.toFixed(6))} 0 0)`;
      const shapes = uses.replace(/<use /g, `<use transform="${m}" `);
      const clip = id('c', `text:${shapes}`, (name) => `<clipPath id="${name}">${shapes}</clipPath>`);
      const b = gradientBox;
      g = `<rect x="${fmt(b.x)}" y="${fmt(b.y)}" width="${fmt(b.w)}" height="${fmt(b.h)}" ${paint} clip-path="url(#${clip})"/>`;
    } else if (uses) g = `<g transform="matrix(${Number(scale.toFixed(6))} 0 0 ${-Number(scale.toFixed(6))} 0 0)" ${paint}${stroke}>${uses}</g>`;
    for (const o of others.values()) {
      const w = o.bold ? fakeBoldWidth(size) : 0;
      const c = item.color ?? { r: 0, g: 0, b: 0, a: 1 };
      const ostroke = w > 0 ? ` stroke="${hex(c)}"${c.a < 1 ? ` stroke-opacity="${fmt3(c.a)}"` : ''} stroke-width="${fmt(w / o.scale)}"` : '';
      g += `<g transform="matrix(${Number(o.scale.toFixed(6))} 0 0 ${-Number(o.scale.toFixed(6))} 0 0)" ${paint}${ostroke}>${o.uses}</g>`;
    }
    if (item.clip) {
      const d = roundRect(item.clip.x, item.clip.y, item.clip.w, item.clip.h);
      const c = id('c', d, (name) => `<clipPath id="${name}"><path d="${d}"/></clipPath>`);
      return `<g clip-path="url(#${c})">${g}</g>`;
    }
    return g;
  }

  function svgSvg(item) {
    // The icon as the page has it, with the colours the page computed, in a nested <svg> at its place.
    let markup = item.markup
      .replace(/^<svg\b/, `<svg x="${fmt(item.x)}" y="${fmt(item.y)}" width="${fmt(item.w)}" height="${fmt(item.h)}"`)
      .replace(/\s(xmlns(:\w+)?)="[^"]*"/g, '')
      .replace(/\sid="([^"]+)"/g, (m, v) => ` id="${prefix}i${v}"`)
      // url(#id), and url("#id") as the page computes it (a gradient of HeroUI's spinner), quoted as &quot;.
      .replace(/url\((?:&quot;|["'])?#([^)"'&]+)(?:&quot;|["'])?\)/g, (m, v) => `url(#${prefix}i${v})`)
      .replace(/href="#([^"]+)"/g, (m, v) => `href="#${prefix}i${v}"`);
    if (/<(image|foreignObject)\b/.test(markup)) throw new Error('An inline <svg> of the page holds a raster image or HTML.');
    if (item.opacity < 1) markup = `<g opacity="${fmt3(item.opacity)}">${markup}</g>`;
    return markup;
  }

  function imgSvg(item) {
    const px = pixels[item.image];
    const info = data.images[item.image];
    // eslint-disable-next-line no-unused-vars -- `scale` is for rasterizeImage, not for vectorizeImage
    const { scale, ...opts } = options.images?.(info) ?? {};
    const paths = vectorizeImage(px.rgba, px.width, px.height, { ...opts, group: px.group, lowRes: px.lowRes });
    const sx = item.w / px.width;
    const sy = item.h / px.height;
    const c = item.clip;
    const d = roundRect(c.x, c.y, c.w, c.h, c.r);
    const clip = id('c', d, (name) => `<clipPath id="${name}"><path d="${d}"/></clipPath>`);
    const g = `<g transform="matrix(${Number(sx.toFixed(6))} 0 0 ${Number(sy.toFixed(6))} ${fmt(item.x)} ${fmt(item.y)})">${paths}</g>`;
    return `<g clip-path="url(#${clip})"${item.opacity < 1 ? ` opacity="${fmt3(item.opacity)}"` : ''}>${g}</g>`;
  }

  // Items in paint order, each in the clips of its chain (absolute: from the root); consecutive items with the same
  // chain share the groups. At the top level (`pieces`, not inside a group with opacity), what is drawn is collected
  // in pieces, so that a backdrop blur can copy everything drawn before it.
  let backdrops = 0;
  function render(items, pieces) {
    let out = '';
    const open = [];
    const close = (n) => {
      while (open.length > n) {
        out += '</g>';
        open.pop();
      }
    };
    const enter = (chain) => {
      let common = 0;
      while (common < open.length && common < chain.length && open[common] === chain[common]) common++;
      close(common);
      for (const c of chain.slice(common)) {
        out += `<g clip-path="url(#${clipId(c)})">`;
        open.push(c);
      }
    };
    const flush = () => {
      close(0);
      if (out) pieces.push(out);
      out = '';
    };
    for (const item of items) {
      if (item.kind === 'layer' && item.transform) {
        const t = item.transform;
        enter(item.chain);
        const [a, b, c, d, e, f] = t.matrix;
        const inner = render(item.items, null);
        out +=
          `<g transform="translate(${fmt(t.ox)} ${fmt(t.oy)}) matrix(${[a, b, c, d].map((v) => Number(v.toFixed(6))).join(' ')} ${fmt(e)} ${fmt(f)}) translate(${fmt(-t.ox)} ${fmt(-t.oy)})"` +
          `${item.opacity < 1 ? ` opacity="${fmt3(item.opacity)}"` : ''}>${inner}</g>`;
        continue;
      }
      if (item.kind === 'layer') {
        close(0);
        if (item.opacity < 1) out += `<g opacity="${fmt3(item.opacity)}">${render(item.items, null)}</g>`;
        else if (pieces) {
          flush();
          render(item.items, pieces);
        } else out += render(item.items, null);
        continue;
      }
      // A backdrop blur copies everything drawn before it, which costs a viewer time to paint: draw none for a box
      // outside the screen, where it cannot be seen.
      const onScreen = (b) => b.x < data.width && b.x + b.w > 0 && b.y < data.height && b.y + b.h > 0;
      if (item.kind === 'box' && item.backdropBlur && onScreen(item)) {
        // What is behind the box, blurred, in the box: a copy (<use>) of everything drawn before, closed into a group.
        if (!pieces) throw new Error('A backdrop blur inside a group with opacity is not supported.');
        flush();
        const name = `${prefix}b${backdrops++}`;
        const before = pieces.splice(0).join('');
        pieces.push(`<g id="${name}">${before}</g>`);
        // Chromium blurs what is behind the box within the box only, mirrored at its edges. Mirroring would take eight
        // more copies of everything drawn before (and nested blurs multiply them), which a viewer takes seconds to
        // paint; instead the one copy reaches 3σ past the box, so that the blur near its edges takes what is really
        // around it. Then the whole is blurred and clipped to the shape of the box.
        const { x, y, w, h } = item;
        const sigma = item.backdropBlur;
        const pad = sigma * 3;
        const near = roundRect(x - pad, y - pad, w + 2 * pad, h + 2 * pad);
        const nearClip = id('c', near, (n) => `<clipPath id="${n}"><path d="${near}"/></clipPath>`);
        const behind = `<g clip-path="url(#${nearClip})"><use href="#${name}"/></g>`;
        const f = id('f', `bd${sigma}|${fmt(x)},${fmt(y)},${fmt(w)},${fmt(h)}`, (n) =>
          `<filter id="${n}" filterUnits="userSpaceOnUse" x="${fmt(x - pad)}" y="${fmt(y - pad)}" width="${fmt(w + 2 * pad)}" height="${fmt(h + 2 * pad)}"><feGaussianBlur stdDeviation="${fmt(sigma)}"/></filter>`,
        );
        const d = roundRect(x, y, w, h, item.r);
        const clip = id('c', d, (n) => `<clipPath id="${n}"><path d="${d}"/></clipPath>`);
        enter(item.chain);
        out += `<g clip-path="url(#${clip})"><g filter="url(#${f})">${behind}</g></g>`;
      }
      enter(item.chain);
      if (item.kind === 'box') out += boxSvg(item);
      else if (item.kind === 'text') out += textSvg(item);
      else if (item.kind === 'svg') out += svgSvg(item);
      else if (item.kind === 'img') out += imgSvg(item);
    }
    if (pieces) {
      flush();
      return '';
    }
    close(0);
    return out;
  }
  const pieces = [];
  render(data.items, pieces);
  if (options.onText) {
    const lines = [];
    const visit = (list) => {
      for (const it of list) {
        if (it.kind === 'layer') visit(it.items);
        else if (it.kind === 'text') lines.push(it.chars.map((c) => c.c).join(''));
      }
    };
    visit(data.items);
    options.onText(lines.join('\n'));
  }
  const body = pieces.join('');

  const W = data.width;
  const H = data.height;
  const order = entries.map((e, i) => i).sort((a, b) => (entries[a].key < entries[b].key ? -1 : entries[a].key > entries[b].key ? 1 : 0));
  const names = new Array(entries.length);
  order.forEach((e, i) => (names[e] = `${prefix}${entries[e].kind}${i.toString(36)}`));
  const svg = (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">` +
    `<defs>${order.map((e) => entries[e].markup).join('')}${defs.join('')}</defs>` +
    `<rect width="${W}" height="${H}" ${colorAttr(data.canvas)}/>` +
    `${body}</svg>\n`
    // eslint-disable-next-line no-control-regex -- \u0001 and \u0002 mark the places of the names of the definitions
  ).replace(/\u0001(\d+)\u0002/g, (m, i) => names[+i]);
  if (/<image\b|data:image|<foreignObject/i.test(svg)) throw new Error('The vector screen holds a raster image.');
  return svg;
}
