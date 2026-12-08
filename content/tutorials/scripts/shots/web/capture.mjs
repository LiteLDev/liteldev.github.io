// The pictures of web pages in the tutorials: a live page, signed out, drawn as a vector SVG (../dom-to-svg.mjs) as
// it shows on Windows, with annotations (../annotate.mjs). See README.md in this folder.
//
//   node scripts/shots/web/capture.mjs [<name>...]
//
// pages/*.json list the pictures. LEVIMC_SHOTS_REFERENCE=<dir> also writes a real capture of each screen (never
// committed), to compare the drawing with.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertDesensitized, writeShots } from '../annotate.mjs';
import { domToSvg } from '../dom-to-svg.mjs';
import { dropEmptyTables, requireFrom } from '../text-screen.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const tutorials = path.resolve(here, '../../..');
const WINDOWS_FONTS = process.env.LEVIMC_SHOTS_WINDOWS_FONTS || 'C:/Windows/Fonts';
const REFERENCE = process.env.LEVIMC_SHOTS_REFERENCE ? path.resolve(process.env.LEVIMC_SHOTS_REFERENCE) : null;
const LOCALES = { en: 'en-US', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW' };

/**
 * The fonts of Windows the page is given, by family: Microsoft YaHei (whose Latin letters are those of Segoe UI, and
 * which stands for Segoe UI, as the files of Segoe UI need not be at hand) and Consolas. The families of macOS and of
 * Linux that pages name before those of Windows are given the same files, so that the text is laid out as on Windows.
 */
const YAHEI = { 300: 'msyhl.ttc', 400: 'msyh.ttc', 600: 'msyhbd.ttc', 700: 'msyhbd.ttc' };
const CONSOLAS = { 400: 'consola.ttf', 700: 'consolab.ttf' };
const FACES = {
  'Segoe UI': YAHEI,
  'Microsoft YaHei': YAHEI,
  'Microsoft JhengHei': YAHEI,
  'PingFang SC': YAHEI,
  'PingFang TC': YAHEI,
  'PingFang HK': YAHEI,
  'Hiragino Sans GB': YAHEI,
  'Noto Sans SC': YAHEI,
  'Noto Sans TC': YAHEI,
  'Noto Sans CJK SC': YAHEI,
  'Noto Sans CJK TC': YAHEI,
  'Helvetica Neue': YAHEI,
  Helvetica: YAHEI,
  Arial: YAHEI,
  // GitHub: "Mona Sans, MonaSansFallback, -apple-system, system-ui, …" in its header; Mona Sans is not loaded for a
  // visitor, and system-ui is Segoe UI on Windows, which MonaSansFallback is given so that the stack stops there.
  MonaSansFallback: YAHEI,
  Consolas: CONSOLAS,
  'Mona Sans Mono': CONSOLAS,
  'SFMono-Regular': CONSOLAS,
  Menlo: CONSOLAS,
  'Liberation Mono': CONSOLAS,
};

/** CSS for the pages of a host, whose stacks begin with keywords of the system font (which no @font-face can replace). */
const HOST_CSS = {
  'github.com':
    ':root{--fontStack-system:"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif !important;' +
    '--fontStack-sansSerif:"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif !important;' +
    '--fontStack-sansSerifDisplay:"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif !important;' +
    '--fontStack-monospace:Consolas,"Liberation Mono",monospace !important}' +
    'body{font-family:"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif}',
};

/** A file of the fonts of Windows, whatever the case of its name. */
function windowsFont(name) {
  const found = readdirSync(WINDOWS_FONTS).find((f) => f.toLowerCase() === name.toLowerCase());
  if (!found) throw new Error(`${name} is not in ${WINDOWS_FONTS}: set LEVIMC_SHOTS_WINDOWS_FONTS.`);
  return path.join(WINDOWS_FONTS, found);
}

const perLang = (value, lang) => (value && typeof value === 'object' && !Array.isArray(value) && lang in value ? value[lang] : value);
const round = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v * 100) / 100]));

/** The Playwright locator of a locator string: CSS, text=…, or role=<role>[name="…"]. */
function locate(page, spec) {
  const role = /^role=(\w+)(?:\[name="(.*)"\])?$/.exec(spec);
  if (role) return page.getByRole(role[1], role[2] ? { name: role[2], exact: true } : {});
  return page.locator(spec);
}

/** The web fonts a page loaded: from the CSS of their @font-face rules (fetched again here), family → weight → file. */
async function webFonts(page, loaded, tmp, fontkit) {
  const fonts = {};
  const rules = await page.evaluate(async () => {
    const out = [];
    for (const sheet of document.styleSheets) {
      let text;
      try {
        text = [...sheet.cssRules].map((r) => r.cssText).join('\n');
      } catch {
        // A stylesheet of another origin: read its text.
        if (!sheet.href) continue;
        try {
          text = await (await fetch(sheet.href)).text();
        } catch {
          continue;
        }
      }
      for (const m of text.matchAll(/@font-face\s*{([^}]*)}/g)) {
        const family = /font-family:\s*["']?([^;"']+)["']?/.exec(m[1])?.[1];
        const urls = [...m[1].matchAll(/url\(["']?([^)"']+)["']?\)/g)].map((u) => new URL(u[1], sheet.href ?? location.href).href);
        const weight = /font-weight:\s*([^;]+)/.exec(m[1])?.[1]?.trim() ?? '400';
        if (family && urls.length) out.push({ family, urls, weight });
      }
    }
    return out;
  });
  for (const rule of rules) {
    const url = rule.urls.find((u) => loaded.has(u));
    if (!url) continue;
    const file = loaded.get(url);
    const f = fontkit.create(readFileSync(file));
    const weights = rule.weight.split(/\s+/).map(Number).filter(Boolean).slice(0, 1);
    for (const w of weights.length ? weights : [400]) {
      fonts[rule.family] ??= {};
      if (fonts[rule.family][w] && fonts[rule.family][w] !== file) {
        // Two subsets of a family (unicode-range): keep the one with more glyphs.
        const other = fontkit.create(readFileSync(fonts[rule.family][w]));
        if (other.numGlyphs >= f.numGlyphs) continue;
      }
      fonts[rule.family][w] = file;
    }
  }
  // A font whose rule was not read (its stylesheet fetched again differently): by its own family name and weight.
  for (const file of loaded.values()) {
    const f = fontkit.create(readFileSync(file));
    const family = f.familyName;
    const w = Number(f['OS/2']?.usWeightClass ?? 400);
    fonts[family] ??= {};
    fonts[family][w] ??= file;
  }
  return fonts;
}

async function capture(browser, spec, lang, fontkit) {
  const url = perLang(spec.url, lang);
  const viewport = spec.viewport ?? { width: 1280, height: 720 };
  const tmp = path.join(os.tmpdir(), 'levimc-shots-webfonts');
  mkdirSync(tmp, { recursive: true });
  const context = await browser.newContext({
    viewport, deviceScaleFactor: 1, colorScheme: spec.colorScheme ?? 'light', reducedMotion: 'reduce',
    locale: perLang(spec.locale, lang) ?? LOCALES[lang], timezoneId: 'UTC', bypassCSP: true,
  });
  await context.route('https://levimc-shots.fonts/**', (route) =>
    route.fulfill({ body: dropEmptyTables(readFileSync(windowsFont(path.basename(new URL(route.request().url()).pathname)))), headers: { 'content-type': 'font/ttf', 'access-control-allow-origin': '*' } }),
  );
  // Google Fonts: its CSS as it serves a client that is not a browser, with whole TrueType files of each weight in
  // place of variable WOFF2 subsets, which fontkit cannot draw at a weight. The browser lays the page out with them.
  await context.route('https://fonts.googleapis.com/**', async (route) => {
    const response = await fetch(route.request().url(), { headers: { 'user-agent': 'levimc-shots' } });
    route.fulfill({ body: await response.text(), headers: { 'content-type': 'text/css', 'access-control-allow-origin': '*' } });
  });
  const host = new URL(url).hostname;
  const css =
    Object.entries(FACES)
      .flatMap(([family, files]) => Object.entries(files).map(([w, f]) => `@font-face{font-family:"${family}";src:url(https://levimc-shots.fonts/${f});font-weight:${w}}`))
      .join('') + (HOST_CSS[host] ?? '') + (spec.css ?? '');
  await context.addInitScript((text) => {
    const add = () => {
      const style = document.createElement('style');
      style.textContent = text;
      document.head.append(style);
    };
    if (document.head) add();
    else document.addEventListener('DOMContentLoaded', add);
  }, css);
  const page = await context.newPage();
  const loaded = new Map();
  page.on('response', async (response) => {
    if (response.request().resourceType() !== 'font' || response.url().startsWith('https://levimc-shots.fonts/')) return;
    try {
      const file = path.join(tmp, `${Buffer.from(response.url()).toString('base64url').slice(-80)}`);
      writeFileSync(file, await response.body());
      loaded.set(response.url(), file);
    } catch {
      // A font that did not load.
    }
  });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
  for (const step of spec.steps ?? []) {
    const entry = Object.entries(step).find(([k]) => k !== 'value');
    if (!entry) throw new Error(`${spec.name}: a step with nothing to do.`);
    const [kind, value] = entry;
    const v = perLang(value, lang);
    if (kind === 'click') await locate(page, v).first().click();
    else if (kind === 'hover') await locate(page, v).first().hover();
    else if (kind === 'fill') await locate(page, v).first().fill(perLang(step.value, lang));
    else if (kind === 'press') await page.keyboard.press(v);
    else if (kind === 'scroll') await locate(page, v).first().evaluate((el) => el.scrollIntoView({ block: 'start' }));
    else if (kind === 'scrollY') await page.evaluate((y) => window.scrollTo(0, y), v);
    else if (kind === 'wait') await page.waitForTimeout(v);
    else if (kind === 'waitFor') await locate(page, v).first().waitFor();
    else throw new Error(`${spec.name}: no step "${kind}".`);
  }
  for (const sel of spec.hide ?? []) await page.locator(sel).evaluateAll((els) => els.forEach((el) => (el.style.visibility = 'hidden')));
  // What the browser does not paint, and dom-to-svg would draw: the content of a closed <details> (a menu that is not
  // open), and whatever is fully transparent.
  await page.evaluate(() => {
    for (const d of document.querySelectorAll('details:not([open])')) {
      for (const c of /** @type {HTMLCollectionOf<HTMLElement | SVGElement>} */ (d.children)) if (c.tagName !== 'SUMMARY') c.style.display = 'none';
    }
    for (const el of /** @type {NodeListOf<HTMLElement | SVGElement>} */ (document.querySelectorAll('body *'))) if (getComputedStyle(el).opacity === '0') el.style.visibility = 'hidden';
  });
  // What dom-to-svg does not draw, a CSS image (url()) as a background or as a mask over a plain colour (the icons
  // and sprites of a page), becomes the <img> it does draw (traced into shapes): the pixels the browser would paint
  // there, at 2×, from the same image.
  if (spec.rasterize !== false) {
    const count = await page.evaluate(async () => {
      const W = innerWidth;
      const H = innerHeight;
      const urlOf = (v) => /url\((["']?)(.*?)\1\)/.exec(v)?.[2] ?? null;
      const load = (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = src;
        });
      // Where an image of natural size iw × ih is drawn in a box w × h, by a size and a position of CSS.
      const place = (iw, ih, w, h, size, pos) => {
        let dw = iw;
        let dh = ih;
        const parts = size.split(/\s+/);
        if (size === 'cover' || size === 'contain') {
          const f = size === 'cover' ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih);
          dw = iw * f;
          dh = ih * f;
        } else if (size !== 'auto' && size !== 'auto auto') {
          const len = (v, ref) => (v.endsWith('%') ? (parseFloat(v) / 100) * ref : v === 'auto' ? null : parseFloat(v));
          const a = len(parts[0], w);
          const b2 = len(parts[1] ?? 'auto', h);
          dw = a ?? (b2 != null ? (iw * b2) / ih : iw);
          dh = b2 ?? (a != null ? (ih * a) / iw : ih);
        }
        const [px0, py0] = pos.split(/\s+/);
        const at = (v, free) => (v.endsWith('%') ? (parseFloat(v) / 100) * free : parseFloat(v));
        return { x: at(px0 ?? '0%', w - dw), y: at(py0 ?? '0%', h - dh), w: dw, h: dh };
      };
      let n = 0;
      for (const el of [.../** @type {NodeListOf<HTMLElement | SVGElement>} */ (document.querySelectorAll('body *'))]) {
        const s = getComputedStyle(el);
        if (s.visibility !== 'visible' || s.display === 'none') continue;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1 || r.right < 0 || r.bottom < 0 || r.left > W || r.top > H) continue;
        const maskUrl = urlOf(s.maskImage ?? '') ?? urlOf(s.webkitMaskImage ?? '');
        // One layer: an image, and no gradient beside it.
        const bgUrl = /^url\(/.test(s.backgroundImage) && !/\)\s*,\s*(url|[a-z-]*gradient)\(/.test(s.backgroundImage) ? urlOf(s.backgroundImage) : null;
        if (!maskUrl && !bgUrl) continue;
        if (['IMG', 'INPUT', 'TEXTAREA', 'SELECT', 'VIDEO', 'CANVAS', 'IFRAME', 'svg'].includes(el.tagName)) continue;
        // Only an element with nothing in it (an icon, a sprite): the picture is then all it shows, and it needs no
        // stacking context of its own, which would change the order in which the page is painted.
        // A mask over text (a wordmark whose letters are the mask) may hold that text: the picture stands for both.
        if (el.children.length || (el.textContent.trim() && !maskUrl)) continue;
        const canvas = document.createElement('canvas');
        const scale = 2;
        canvas.width = Math.ceil(r.width * scale);
        canvas.height = Math.ceil(r.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('No 2D context of a canvas.');
        ctx.scale(scale, scale);
        if (maskUrl) {
          const img = await load(maskUrl);
          if (!img) continue;
          const p = place(img.naturalWidth || r.width, img.naturalHeight || r.height, r.width, r.height, s.maskSize || s.webkitMaskSize || 'auto', s.maskPosition || s.webkitMaskPosition || '0% 0%');
          ctx.fillStyle = s.backgroundColor;
          ctx.fillRect(0, 0, r.width, r.height);
          ctx.globalCompositeOperation = 'destination-in';
          ctx.drawImage(img, p.x, p.y, p.w, p.h);
        } else {
          const img = await load(bgUrl);
          if (!img) continue;
          ctx.fillStyle = s.backgroundColor;
          ctx.fillRect(0, 0, r.width, r.height);
          const p = place(img.naturalWidth || r.width, img.naturalHeight || r.height, r.width, r.height, s.backgroundSize, s.backgroundPosition);
          ctx.drawImage(img, p.x, p.y, p.w, p.h);
        }
        let src;
        try {
          src = canvas.toDataURL('image/png');
        } catch {
          continue; // an image of another origin
        }
        const out = document.createElement('img');
        out.src = src;
        out.alt = '';
        out.style.cssText = `position:absolute;left:${-parseFloat(s.borderLeftWidth)}px;top:${-parseFloat(s.borderTopWidth)}px;width:${r.width}px;height:${r.height}px;max-width:none;pointer-events:none;border-radius:inherit`;
        if (s.position === 'static') el.style.position = 'relative';
        el.style.backgroundImage = 'none';
        el.style.backgroundColor = 'transparent';
        el.style.maskImage = 'none';
        el.style.webkitMaskImage = 'none';
        if (el.textContent.trim()) el.style.color = 'transparent';
        el.prepend(out);
        await out.decode().catch(() => {});
        n++;
      }
      return n;
    });
    if (count) console.log(`  ${spec.name} (${lang}): ${count} CSS image(s) drawn as pictures`);
  }
  // The fonts of Windows that the page's stacks name are loaded before it is drawn: a face that is defined but not
  // yet loaded is not taken as the one the browser uses (dom-to-svg's usedFamily), and its text would fall back.
  await page.evaluate(async (faces) => {
    const stacks = new Set([...document.querySelectorAll('body, body *')].map((el) => getComputedStyle(el).fontFamily));
    const named = new Set([...stacks].flatMap((s) => s.split(',').map((f) => f.trim().replace(/^["']|["']$/g, ''))));
    await Promise.all(
      Object.entries(faces)
        .filter(([family]) => named.has(family))
        .flatMap(([family, weights]) => weights.map((w) => document.fonts.load(`${w} 16px "${family}"`, 'a中').catch(() => {}))),
    );
  }, Object.fromEntries(Object.entries(FACES).map(([f, files]) => [f, Object.keys(files)])));
  await page.evaluate(() => document.fonts.ready);
  await page.mouse.move(viewport.width - 1, viewport.height - 1);
  await page.waitForTimeout(1000);
  await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
  assertDesensitized(await page.evaluate(() => document.body.innerText), spec.extra ?? []);

  const fonts = Object.fromEntries(Object.entries(FACES).map(([family, files]) => [family, Object.fromEntries(Object.entries(files).map(([w, f]) => [w, windowsFont(f)]))]));
  Object.assign(fonts, await webFonts(page, loaded, tmp, fontkit));

  const notes = [];
  for (const note of spec.notes ?? []) {
    const { selector, text, nth, pad, ...rest } = note;
    delete rest.id; // a name for the spec's own use
    if (!selector && !text) {
      notes.push(rest);
      continue;
    }
    let box;
    if (selector) box = await locate(page, perLang(selector, lang)).nth(nth ?? 0).boundingBox();
    else {
      box = await page.evaluate(
        ({ t, n }) => {
          const found = [...document.querySelectorAll('body *')]
            .filter((el) => [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent?.trim()) && el.textContent.trim() === t && el.getClientRects().length)
            .map((el) => el.getBoundingClientRect())
            .filter((b) => b.width > 0 && b.bottom > 0 && b.top < innerHeight);
          const b = found[n];
          return b ? { x: b.x, y: b.y, width: b.width, height: b.height } : null;
        },
        { t: perLang(text, lang), n: nth ?? 0 },
      );
    }
    if (!box) throw new Error(`${spec.name} (${lang}): nothing for ${JSON.stringify(selector ?? text)}.`);
    const p = pad ?? 0;
    notes.push({ ...rest, target: round({ x: box.x - p, y: box.y - p, width: box.width + 2 * p, height: box.height + 2 * p }) });
  }

  let drawn = '';
  const warnings = [];
  const svg = await domToSvg(page, { fontkit, fonts, prefix: 'wb-', onText: (t) => (drawn = t), onWarning: (w) => warnings.push(w) });
  for (const w of [...new Set(warnings)]) console.warn(`  ${spec.name} (${lang}): ${w}`);
  assertDesensitized(drawn, spec.extra ?? []);
  if (REFERENCE) {
    mkdirSync(REFERENCE, { recursive: true });
    writeFileSync(path.join(REFERENCE, `${spec.name}.${lang}.png`), await page.screenshot());
  }
  await context.close();
  return { svg, notes };
}

async function main() {
  const names = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const dir = path.join(here, 'pages');
  const specs = (existsSync(dir) ? readdirSync(dir) : [])
    .filter((f) => f.endsWith('.json'))
    .sort()
    .flatMap((f) => JSON.parse(readFileSync(path.join(dir, f), 'utf8')))
    .filter((s) => !names.length || names.includes(s.name));
  if (!specs.length) throw new Error(`No page is named ${names.join(', ')}.`);
  const fontkit = requireFrom('fontkit');
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  try {
    for (const spec of specs) {
      const languages = spec.languages ?? ['en', 'zh-Hans', 'zh-Hant'];
      const vector = {};
      const notesByLang = {};
      // One page may serve every language (GitHub): it is drawn once.
      const sameUrl = typeof spec.url === 'string' && !spec.locale;
      let first;
      for (const lang of languages) {
        const got = sameUrl && first ? first : await capture(browser, spec, lang, fontkit);
        first ??= got;
        const file = `screens/${spec.name}${sameUrl ? '' : `.${lang}`}.svg`;
        mkdirSync(path.join(here, 'screens'), { recursive: true });
        writeFileSync(path.join(here, file), got.svg);
        vector[lang] = file;
        notesByLang[lang] = got.notes;
      }
      // A note's target per language; the rest of it as the spec gives it.
      const notes = notesByLang[languages[0]].map((note, i) =>
        note.target ? { ...note, target: Object.fromEntries(languages.map((l) => [l, notesByLang[l][i].target])) } : note,
      );
      const shot = { name: spec.name, title: spec.title, languages, vector, crop: spec.crop, frame: spec.frame ?? 'windows', notes };
      for (const result of await writeShots(shot, path.join(here, spec.out), { baseDir: here })) {
        console.log(`${result.changed ? 'wrote    ' : 'unchanged'} ${path.relative(tutorials, result.file)}`);
      }
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
