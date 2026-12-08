// Pictures of LeviLauncher for Android that are reconstructions, not captures: the screens of the content page, the
// Marketplace filters, the modpack install dialog and the modpack export, for play/add-ons, play/worlds, play/modpacks
// and develop/export-modpack-from-levilauncher. See README.md in this folder.
//
// Each screen is built as HTML from the app's own layouts (res/layout), styles, colours, strings (res/values,
// res/values-zh-rCN), vector drawables and font (MiSans, res/font), at the scale of the captured pictures of
// ../levilauncher-android (a 2400 × 1080 phone at 420 dpi drawn as 960 × 432 CSS pixels: 1 dp = 1.05 px), rendered in
// Chromium, and drawn as vectors by ../dom-to-svg.mjs (text as the outlines of the glyphs). The targets of the notes
// are read from the page (elements marked data-shot).
//
//   node scripts/shots/levilauncher-android-mock/capture.mjs --src <LeviLauncher-Android checkout> \
//     --fonts <dir with Roboto-{Regular,Medium,Bold}.ttf, NotoSansSC-{Medium,Bold}.otf, DroidSansMono.ttf> --fontkit <dir with node_modules/fontkit> \
//     [--captures <dir>] [--only <name>,...]
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertDesensitized, writeShots } from '../annotate.mjs';
import { domToSvg } from '../dom-to-svg.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const tutorials = path.resolve(here, '../../..');
const repoRoot = path.resolve(tutorials, '../..');

const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : fallback;
};
const TMP = path.join(os.tmpdir(), 'levimc-shots');
const SRC = path.resolve(arg('--src', path.join(TMP, 'LeviLauncher-Android')));
const FONTS = path.resolve(arg('--fonts', path.join(TMP, 'fonts')));
const FONTKIT = path.resolve(arg('--fontkit', path.join(TMP, 'tools')));
const CAPTURES = path.resolve(arg('--captures', path.join(TMP, 'android-mock-captures')));
const only = arg('--only') ? new Set(arg('--only').split(',')) : null;
/** --screens: draws the screens into the captures only, without writing the pictures. */
const screensOnly = process.argv.includes('--screens');
const RES = path.join(SRC, 'app/src/main/res');

/** The captured pictures: 2400 × 1080 device pixels at 2.625 px/dp, drawn as 960 × 432 CSS pixels. */
const SCREEN = { width: 960, height: 432 };
const DP = (960 / 2400) * 2.625;
/**
 * CutoutAvoider.attachToShell: the page (not the navigation bar) keeps clear of the camera on the left, by the part of
 * it beyond 30 dp. In the captured pictures the pages start 13.2 px further right than their 16 dp padding.
 */
const CUTOUT = 13.2;
const LANGS = ['en', 'zh-Hans', 'zh-Hant'];
/** The app has no Traditional Chinese strings: zh-Hant shows the zh-CN interface, as ../levilauncher-android does. */
const UI = { en: 'values', 'zh-Hans': 'values-zh-rCN', 'zh-Hant': 'values-zh-rCN' };
/** The fake data of the pictures (as in ../levilauncher-android: the instance "Minecraft" of a current release). */
const DATA = {
  instance: 'Minecraft',
  game: '1.26.60.5',
  leviLamina: '26.60.13',
  modpackVersion: '1.2.0',
  modpackGame: '1.26.50.2',
  modpackLoader: '26.50.4',
  /** The modpack of the Marketplace pictures, and the instance ModpackSetup.dirName makes for it. */
  modpack: 'Skyblock Pack',
  modpackInstance: 'Skyblock_Pack_1.26.50.2',
  /** A package without "@modpack" (content only), for the dialog that asks for an instance. */
  contentPackage: 'Survival Tweaks 1.0.0',
  /** The mods of the modpack, listed on the Launch page; the world of the worlds list. */
  modpackMods: ['AppleSkin'],
  world: { name: 'My World', mode: 'Survival', size: '8.6 MB', modified: Date.UTC(2026, 11, 5, 18, 42) },
  /** The release whose splash screen is drawn (its version name is its Git tag). */
  launcher: '1.7.2',
};

// ---------------------------------------------------------------------------------------------------------------------
// The app's resources

function readStrings(dir) {
  const out = {};
  for (const f of readdirSync(path.join(RES, dir))) {
    if (!/^strings.*\.xml$/.test(f)) continue;
    const xml = readFileSync(path.join(RES, dir, f), 'utf8');
    for (const m of xml.matchAll(/<string name="([^"]+)"[^>]*>([\s\S]*?)<\/string>/g)) out[m[1]] = unescapeXml(m[2]);
    for (const m of xml.matchAll(/<plurals name="([^"]+)"[^>]*>([\s\S]*?)<\/plurals>/g)) {
      for (const q of m[2].matchAll(/<item quantity="(\w+)">([\s\S]*?)<\/item>/g)) out[`${m[1]}#${q[1]}`] = unescapeXml(q[2]);
    }
  }
  return out;
}
function unescapeXml(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')
    .replace(/\\n/g, '\n').replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\@/g, '@')
    .replace(/^"(.*)"$/s, '$1');
}
/** A string array of the app (<string-array>), as getStringArray gives it. */
function readArray(dir, name) {
  for (const f of readdirSync(path.join(RES, dir))) {
    if (!/^strings.*\.xml$/.test(f)) continue;
    const m = new RegExp(`<string-array name="${name}"[^>]*>([\\s\\S]*?)</string-array>`).exec(readFileSync(path.join(RES, dir, f), 'utf8'));
    if (m) return [...m[1].matchAll(/<item>([\s\S]*?)<\/item>/g)].map((x) => unescapeXml(x[1]));
  }
  return null;
}
/** A string array of the app in a language, or of the default resources when the language has none. */
function array(lang, name) {
  const items = readArray(UI[lang], name) ?? readArray('values', name);
  if (!items) throw new Error(`No string array ${name}`);
  return items;
}
const STRINGS = Object.fromEntries(Object.entries(UI).map(([lang, dir]) => [lang, { ...readStrings('values'), ...readStrings(dir) }]));
/** A string of the app in a language, formatted as Android's getString(id, args…) does. */
function str(lang, id, ...args) {
  const s = STRINGS[lang][id];
  if (s === undefined) throw new Error(`No string ${id}`);
  let next = 0;
  return s.replace(/%(?:(\d+)\$)?([sd])/g, (m, n) => String(args[n ? Number(n) - 1 : next++]));
}
/** A plural of the app (English "one" for 1; Chinese has only "other"). */
const plural = (lang, id, n) => str(lang, n === 1 && STRINGS[lang][`${id}#one`] !== undefined ? `${id}#one` : `${id}#other`, n);

const COLORS = {};
for (const dir of ['values', 'values-night']) {
  for (const f of readdirSync(path.join(RES, dir))) {
    if (!/^colors.*\.xml$/.test(f)) continue;
    for (const m of readFileSync(path.join(RES, dir, f), 'utf8').matchAll(/<color name="([^"]+)">([^<]+)<\/color>/g)) COLORS[m[1]] = m[2].trim();
  }
}
/** A colour of the dark theme (values-night over values) as CSS. */
function color(value) {
  let v = value;
  for (let i = 0; i < 5 && v.startsWith('@color/'); i++) v = COLORS[v.slice(7)];
  if (v === '@android:color/transparent') return 'transparent';
  if (v === '@android:color/white') return '#ffffff';
  if (v === '@android:color/black') return '#000000';
  const m = /^#([0-9a-f]{2})?([0-9a-f]{6})$/i.exec(v ?? '');
  if (!m) throw new Error(`Colour ${value}`);
  const a = m[1] ? parseInt(m[1], 16) / 255 : 1;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[2].slice(i, i + 2), 16));
  return a === 1 ? `#${m[2].toLowerCase()}` : `rgba(${r},${g},${b},${+a.toFixed(3)})`;
}
const C = (name) => color(`@color/${name}`);

/** A vector drawable of the app (res/drawable/<name>.xml) as an inline <svg>, tinted as an ImageView tint does. */
function icon(name, sizeDp, tint, style = '') {
  const xml = readFileSync(path.join(RES, 'drawable', `${name}.xml`), 'utf8');
  const attr = (s, a) => new RegExp(`android:${a}="([^"]*)"`).exec(s)?.[1];
  const head = /<vector\b[^>]*>/.exec(xml)?.[0];
  if (!head) throw new Error(`drawable/${name}.xml has no <vector>.`);
  const vw = attr(head, 'viewportWidth');
  const vh = attr(head, 'viewportHeight');
  let paths = '';
  for (const [p] of xml.matchAll(/<path\b[^>]*\/>/g)) {
    const fill = attr(p, 'fillColor');
    const stroke = attr(p, 'strokeColor');
    const paint = (c) => {
      if (!c) return 'none';
      const base = color(c);
      if (base === 'transparent') return 'none';
      return tint ?? base;
    };
    const f = paint(fill);
    const s = paint(stroke);
    let a = `d="${attr(p, 'pathData')}" fill="${f}"`;
    if (attr(p, 'fillType') === 'evenOdd') a += ' fill-rule="evenodd"';
    if (attr(p, 'fillAlpha')) a += ` fill-opacity="${attr(p, 'fillAlpha')}"`;
    if (s !== 'none') {
      a += ` stroke="${s}" stroke-width="${attr(p, 'strokeWidth') ?? 1}"`;
      if (attr(p, 'strokeLineCap')) a += ` stroke-linecap="${attr(p, 'strokeLineCap')}"`;
      if (attr(p, 'strokeLineJoin')) a += ` stroke-linejoin="${attr(p, 'strokeLineJoin')}"`;
    }
    paths += `<path ${a}/>`;
  }
  return `<svg class="ic" style="width:${sizeDp}dp;height:${sizeDp}dp;flex:none;${style}" viewBox="0 0 ${vw} ${vh}">${paths}</svg>`;
}

// ThemePalette (util/ThemePalette.java): the accent and the colours made from it.
const ACCENT = 0x10b981;
const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const hex = (c) => `#${c.toString(16).padStart(6, '0')}`;
const mix = (c, t, a) => {
  const [r, g, b] = rgb(c);
  const [R, G, B] = rgb(t);
  return (Math.round(r + (R - r) * a) << 16) | (Math.round(g + (G - g) * a) << 8) | Math.round(b + (B - b) * a);
};
const channel = (v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const lum = (c) => {
  const [r, g, b] = rgb(c);
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
};
const contrast = (a, b) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
const shade900 = (c) => mix(c, 0, 0.7);
/** LauncherDialogs.button: the accent darkened until white text on it has a contrast of 4.5. */
const dialogAccent = (() => {
  let a = ACCENT;
  for (let i = 0; i < 20 && contrast(a, 0xffffff) < 4.5; i++) a = mix(a, 0, 0.07);
  return hex(a);
})();
const alphaOf = (c, a) => {
  const [r, g, b] = rgb(c);
  return `rgba(${r},${g},${b},${+(Math.round(a * 255) / 255).toFixed(3)})`;
};
/** UiKit.tintIconChip, dark: the 900 shade at 55 %, the icon in the 500 colour. */
const CHIP = { BLUE: 0x3b82f6, PURPLE: 0xa855f7, ORANGE: 0xf97316, PINK: 0xec4899, INDIGO: 0x6366f1, TEAL: 0x14b8a6 };

// ---------------------------------------------------------------------------------------------------------------------
// The page

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/**
 * Text in Android's system font (Roboto), whose Chinese characters Android draws from its CJK fallback (Noto Sans CJK):
 * the Chinese runs are given that font, since the drawing takes one font per element.
 */
const sys = (s) => `<span>${esc(s).replace(/([⺀-鿿　-〿＀-￯]+)/g, '<span class="cjk">$1</span>')}</span>`;

const BASE_CSS = `
@font-face{font-family:MiSans;src:url(http://levimc-shots.fonts/misans.ttf);font-weight:500}
@font-face{font-family:Roboto;src:url(http://levimc-shots.fonts/Roboto-Regular.ttf);font-weight:400}
@font-face{font-family:Roboto;src:url(http://levimc-shots.fonts/Roboto-Medium.ttf);font-weight:500}
@font-face{font-family:Roboto;src:url(http://levimc-shots.fonts/Roboto-Bold.ttf);font-weight:700}
@font-face{font-family:"Droid Sans Mono";src:url(http://levimc-shots.fonts/DroidSansMono.ttf);font-weight:400}
@font-face{font-family:"Noto Sans SC";src:url(http://levimc-shots.fonts/NotoSansSC-Medium.otf);font-weight:500}
@font-face{font-family:"Noto Sans SC";src:url(http://levimc-shots.fonts/NotoSansSC-Bold.otf);font-weight:700}
*{box-sizing:border-box}
html,body{margin:0;padding:0;width:${SCREEN.width}px;height:${SCREEN.height}px;overflow:hidden;background:#000}
body{font-family:MiSans;font-weight:500;color:${C('text_primary')};font-size:13sp;-webkit-font-smoothing:antialiased}
b,.b{font-weight:700}
.sys{font-family:Roboto}
.sys .cjk{font-family:"Noto Sans SC"}
.app{position:absolute;left:0;top:0;width:${SCREEN.width}px;height:${SCREEN.height}px;display:flex;flex-direction:column;background:${C('background')}}
.nav{flex:none;height:48dp;background:${C('ui_chrome')};display:flex;align-items:center;padding:0 12dp}
.nav .start,.nav .end{display:flex;align-items:center;height:100%;flex:none}
.nav .end{justify-content:flex-end}
.nav .middle{flex:1;display:flex;justify-content:center;height:100%;margin:0 6dp;min-width:0}
.nav .tab{display:flex;align-items:center;padding:0 8dp;gap:4dp;font-size:14sp;color:${C('text_secondary')};white-space:nowrap}
.nav .tab.on{color:${C('text_primary')};font-weight:700}
.navdiv{flex:none;height:1dp;background:${C('divider')}}
.page{flex:1;position:relative;min-height:0}
.shell{flex:1;position:relative;min-height:0;display:flex;flex-direction:column;padding-left:${CUTOUT}px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6dp;border-radius:8dp;font-weight:700;white-space:nowrap;flex:none}
.btn.primary{background:${hex(ACCENT)};color:#fff}
.btn.secondary{background:${C('ui_default')};color:${C('text_primary')}}
.btn.danger{background:${C('ui_danger_soft')};color:${C('ui_danger')}}
.caption{color:${C('text_secondary')}}
.card{background:${C('ui_card_surface')};border:1dp solid ${C('ui_card_stroke')};border-radius:8dp}
.scrim{position:absolute;left:0;top:0;width:${SCREEN.width}px;height:${SCREEN.height}px}
`;

/** dp and sp of the app as CSS pixels of the picture. */
const units = (s) => s.replace(/(-?\d*\.?\d+)(dp|sp)\b/g, (m, v) => `${+(Number(v) * DP).toFixed(3)}px`);

/** The navigation bar of every page (layout/shell_navbar.xml, BaseActivity.styleNavTab). */
function navbar(lang, active) {
  const tabs = [
    ['launch', 'ic_nav_launch', 'nav_launch'],
    ['download', 'ic_nav_download', 'nav_download'],
    ['instances', 'ic_nav_instances', 'nav_instances'],
    ['about', 'ic_nav_about', 'nav_about'],
    ['settings', 'ic_nav_settings', 'nav_settings'],
  ]
    .map(([id, ic, s]) => {
      const on = id === active;
      return `<div class="tab${on ? ' on' : ''}" data-shot="nav-${id}">${icon(ic, 25, on ? C('text_primary') : C('text_secondary'))}<span>${esc(str(lang, s))}</span></div>`;
    })
    .join('');
  return `<div class="nav" id="nav">
  <div class="start" id="nav-start">
    <div style="width:28dp;height:28dp;padding:4dp;margin-right:6dp;display:flex">${icon('ic_ui_arrow_back', 20, C('ui_muted'))}</div>
    <img src="http://levimc-shots.res/drawable-xxhdpi/ic_leaf_logo.png" style="width:28dp;height:28dp;transform:translateY(-0.5dp)">
    <span style="margin-left:6dp;font-size:18sp;font-weight:700;color:${C('accent_text')};transform:translateY(-0.5dp);white-space:nowrap">${esc(str(lang, 'app_name'))}</span>
  </div>
  <div class="middle" id="nav-middle"><div style="display:flex;height:100%">${tabs}</div></div>
  <div class="end" id="nav-end">
    <div style="width:1dp;height:20dp;margin:0 28dp 0 10dp;background:${C('ui_border')}"></div>
    <div style="width:36dp;height:36dp;padding:6dp;margin-right:7dp;display:flex">${icon('ic_moon', 24, C('ui_muted'))}</div>
    <div style="width:36dp;height:36dp;margin-right:7dp;position:relative;display:flex;align-items:center;justify-content:center">${icon('ic_nav_news', 25, C('ui_muted'))}
      <div style="position:absolute;top:5dp;right:4dp;width:8dp;height:8dp;border-radius:50%;background:#e53935"></div></div>
    <div style="width:32dp;height:32dp;border-radius:50%;background:${C('ui_default')};padding:7dp;display:flex">${icon('ic_ui_person', 18, C('text_primary'))}</div>
  </div>
</div><div class="navdiv"></div>`;
}

/** CenteredNavbarLayout: the tabs centred on the screen (14 dp to the right), the sides as wide as the wider one. */
async function centerNavbar(page) {
  await page.evaluate((dp) => {
    const start = document.getElementById('nav-start');
    const end = document.getElementById('nav-end');
    if (!start || !end) return;
    const startInset = 12 * dp + 6 * dp;
    const endInset = 12 * dp + 6 * dp;
    const sw = start.getBoundingClientRect().width;
    const ew = end.getBoundingClientRect().width;
    const side = Math.max(sw + startInset, ew + endInset);
    const offset = Math.min(14 * dp, side - endInset - ew);
    start.style.width = `${side - startInset + offset}px`;
    end.style.width = `${side - endInset - offset}px`;
    // fitTabPadding: the tabs keep 8 dp at each side (values-w840dp) while they fit between the sides.
    const tabs = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('#nav .tab')]);
    const content = tabs.reduce((w, t) => w + t.getBoundingClientRect().width, 0) - tabs.length * 2 * 8 * dp;
    const available = innerWidth - 2 * side;
    const padding = Math.max(content <= available ? 0 : dp, Math.min(8 * dp, (available - content) / (2 * tabs.length)));
    for (const t of tabs) t.style.padding = `0 ${padding}px`;
  }, DP);
}

/** A page of the shell (BaseActivity.wrapWithNavBar): the navigation bar, then the page. */
const shell = (lang, active, page) => `<div class="app">${navbar(lang, active)}<div class="shell">${page}</div></div>`;

function documentHtml(body, css = '') {
  return units(`<!doctype html><html><head><meta charset="utf-8"><style>${BASE_CSS}${css}</style></head><body>${body}</body></html>`);
}

// ---------------------------------------------------------------------------------------------------------------------
// The screens

/** ContentManagementActivity (layout/activity_content_management.xml), with the counts of the categories. */
function contentPage(lang, counts, storage = str(lang, 'storage_internal')) {
  const card = (key, ic, label, n, chip, first) => {
    const bg = alphaOf(shade900(CHIP[chip]), 0.55);
    return `<div class="ccard" data-shot="card-${key}" style="${first ? '' : 'margin-left:10dp'}">
      <div style="width:32dp;height:32dp;border-radius:10dp;background:${bg};display:flex;align-items:center;justify-content:center">${icon(ic, 21, hex(CHIP[chip]))}</div>
      <div style="margin-top:8dp;font-size:13sp;font-weight:700;text-align:center;line-height:1.326">${esc(str(lang, 'content_category_count', label, n))}</div></div>`;
  };
  return `<div class="page" style="padding:8dp 16dp;display:flex;flex-direction:column">
  <div style="display:flex;align-items:center;min-height:40dp">
    <div style="flex:1;font-size:18sp;font-weight:700;margin-right:12dp;white-space:nowrap">${esc(str(lang, 'content_management'))}</div>
    <div class="btn primary" data-shot="import" style="height:36dp;padding:0 12dp;font-size:12sp">${icon('ic_qa_import', 18, '#ffffff')}<span>${esc(str(lang, 'import_content'))}</span></div>
    <div class="btn secondary" style="height:36dp;width:44dp;margin-left:6dp">${icon('ic_nav_settings', 20, C('text_primary'))}</div>
  </div>
  <div style="display:flex;align-items:center;margin-top:6dp;min-height:36dp">
    <div style="flex:1;margin-right:16dp">
      <div class="caption" style="font-size:10sp;line-height:1.326">${esc(str(lang, 'current_instance'))}</div>
      <div style="margin-top:3dp;font-size:12sp;line-height:1.326">${esc(DATA.instance)}</div>
    </div>
    <div class="btn secondary" data-shot="storage" style="height:36dp;padding:0 12dp;font-size:12sp">${icon('ic_ui_storage', 15, C('text_primary'))}<span>${esc(storage)}</span></div>
  </div>
  <div style="margin-top:12dp">
    <div style="display:flex">${card('worlds', 'ic_ui_globe', str(lang, 'worlds_category'), counts.worlds, 'BLUE', true)}${card('skins', 'ic_tshirt', str(lang, 'skin_packs_category'), 0, 'PINK')}${card('shots', 'ic_ui_camera', str(lang, 'content_ui_screenshots'), 0, 'TEAL')}</div>
    <div style="display:flex;margin-top:10dp">${card('resource', 'ic_ui_image', str(lang, 'resource_packs_category'), counts.resource, 'PURPLE', true)}${card('behavior', 'ic_ui_bolt', str(lang, 'behavior_packs_category'), counts.behavior, 'ORANGE')}${card('servers', 'ic_ui_server', str(lang, 'servers_category'), 0, 'INDIGO')}</div>
  </div>
</div>`;
}
const CONTENT_CSS = `.ccard{flex:1;height:88dp;background:${C('ui_card_surface')};border:1dp solid ${C('content_card_outline')};border-radius:8dp;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:8dp}`;

/** LauncherPopup of the Import button (ContentManagementActivity.showImportMethods): 360 dp, under the button, at its end. */
function importPopup(lang) {
  const action = (id, ic, label, detail) => `<div style="padding:3dp 6dp"><div data-shot="${id}" style="display:flex;align-items:center;min-height:50dp;padding:8dp 10dp;border-radius:8dp">
      ${icon(ic, 20, C('text_primary'), 'margin-right:12dp')}
      <div style="flex:1"><div style="font-size:13sp;line-height:1.326">${esc(label)}</div><div class="caption" style="margin-top:4dp;font-size:11sp;line-height:1.326">${esc(detail)}</div></div></div></div>`;
  return `<div id="popup" style="position:absolute;width:360dp;background:${C('surface_variant')};border:1dp solid ${C('ui_border')};border-radius:12dp;overflow:hidden">
    <div class="caption" style="padding:12dp 16dp 7dp;font-size:11sp;font-weight:700;line-height:1.326">${esc(str(lang, 'import_content'))}</div>
    ${action('import-here', 'ic_qa_import', str(lang, 'content_import_here'), str(lang, 'content_import_here_hint'))}
    ${action('import-minecraft', 'ic_nav_launch', str(lang, 'content_import_minecraft'), str(lang, 'content_import_minecraft_hint'))}
  </div>`;
}

/**
 * @param {string} lang
 * @param {{ counts: { worlds: number, resource: number, behavior: number }, popup?: boolean }} options
 */
function contentScreen(lang, { counts, popup }) {
  return {
    html: documentHtml(`${shell(lang, null, contentPage(lang, counts))}${popup ? importPopup(lang) : ''}`, CONTENT_CSS),
    /** The popup is anchored at the end of the Import button, 6 dp under it (ListPopupWindow, Gravity.END). */
    async layout(page) {
      if (!popup) return;
      await page.evaluate((dp) => {
        const button = document.querySelector('[data-shot=import]');
        const p = document.getElementById('popup');
        if (!button || !p) throw new Error('The content page has no Import button or popup.');
        const b = button.getBoundingClientRect();
        p.style.left = `${b.right - p.getBoundingClientRect().width}px`;
        p.style.top = `${b.bottom + 6 * dp}px`;
      }, DP);
    },
  };
}

/** The header of the Marketplace's Browse tab (view_pkg_catalog_header.xml): what shows above the Filters sheet. */
function marketplaceHeader(lang) {
  return `<div class="page" style="padding:6dp 16dp 0">
  <div style="display:flex;align-items:center;gap:8dp">
    <div style="flex:1;min-width:0">
      <div style="font-size:18sp;font-weight:700;line-height:1.326;white-space:nowrap">${esc(str(lang, 'pkg_title_mods'))}</div>
      <div class="caption" style="margin-top:2dp;font-size:11sp;line-height:1.326;white-space:nowrap">${esc(str(lang, 'catalog_instance_tag', str(lang, 'pkg_target_value', DATA.instance, DATA.game)))}</div>
    </div>
    <div style="display:flex;gap:8dp">
      <div style="min-height:32dp;padding:0 12dp;border-radius:16dp;background:${hex(ACCENT)};color:#fff;font-weight:700;font-size:12sp;display:flex;align-items:center">${esc(str(lang, 'pkg_tab_browse'))}</div>
      <div style="min-height:32dp;padding:0 12dp;border-radius:16dp;color:${C('text_secondary')};font-size:12sp;display:flex;align-items:center">${esc(str(lang, 'pkg_tab_installed'))}</div>
    </div>
    <div class="btn secondary" style="width:36dp;height:36dp">${icon('ic_ui_refresh', 18, C('text_primary'))}</div>
    <div class="btn secondary" style="width:36dp;height:36dp">${icon('ic_ui_code_slash', 18, C('text_primary'))}</div>
  </div>
  <div style="display:flex;align-items:center;gap:8dp;margin-top:4dp">
    <div style="flex:1;height:44dp;border-radius:8dp;background:${C('ui_input')};border:1dp solid ${C('ui_card_stroke')};display:flex;align-items:center;padding:0 12dp;gap:8dp;font-size:12sp;color:${C('text_secondary')}">${icon('ic_ui_search', 20, C('text_secondary'))}<span>${esc(str(lang, 'pkg_search_hint'))}</span></div>
    <div class="btn secondary" style="height:36dp;padding:0 10dp;font-size:12sp">${icon('ic_ui_search', 16, C('text_primary'))}<span>${esc(str(lang, 'pkg_search'))}</span></div>
    <div class="btn secondary" style="height:36dp;padding:0 10dp;font-size:12sp">${icon('ic_ui_filter', 16, C('text_primary'))}<span>${esc(str(lang, 'pkg_filters_count', 1))}</span></div>
  </div>
</div>`;
}

/** BrowseFragment.FiltersSheet: a Material 3 bottom sheet (640 dp at most, 80 % of the height), Category first. */
function filtersSheet(lang, { mods, modpacks }) {
  const accent = hex(ACCENT);
  const chip = (key, label, count, on) => {
    const raw = str(lang, 'pkg_filter_option_count', '', count).trim();
    const style = on
      ? `background:${alphaOf(ACCENT, 56 / 255)};border:1dp solid ${accent}`
      : `background:${C('surface_variant')};border:1dp solid transparent`;
    return `<div class="chip sys" data-shot="${key}" style="${style}"><span>${sys(label)}</span><span style="margin-left:0.6em;color:${C('text_secondary')};font-size:0.85em">${sys(raw)}</span></div>`;
  };
  const select = (label, value) => `<div style="flex:1;min-width:0">
      <div class="caption" style="font-size:11sp;line-height:1.326;margin-bottom:3dp">${esc(label)}</div>
      <div style="height:36dp;border-radius:8dp;background:${C('ui_input')};border:1dp solid ${C('ui_card_stroke')};display:flex;align-items:center;padding:0 12dp;font-size:12sp"><span style="flex:1">${esc(value)}</span>${icon('ic_ui_expand_more', 20, C('text_secondary'))}</div></div>`;
  const tag = (ic, label, count) => `<div class="chip sys" style="background:${C('surface_variant')};border:1dp solid transparent">${icon(ic, 16, null, 'margin-right:6dp')}<span>${sys(label)}</span><span style="margin-left:0.6em;color:${C('text_secondary')};font-size:0.85em">${sys(str(lang, 'pkg_filter_option_count', '', count).trim())}</span></div>`;
  const tagLabel = { en: ['Utility', 'Content & adventure'], 'zh-Hans': ['实用工具', '内容与冒险'], 'zh-Hant': ['实用工具', '内容与冒险'] }[lang];
  return `<div class="scrim" style="background:rgba(0,0,0,0.32)"></div>
<div id="sheet" style="position:absolute;bottom:0;left:${(SCREEN.width - 640 * DP) / 2}px;width:640dp;height:${SCREEN.height * 0.8}px;background:${C('surface')};padding:12dp 16dp 16dp;display:flex;flex-direction:column">
  <div style="display:flex;align-items:center">
    <div class="sys" style="flex:1;font-size:16sp;font-weight:700;color:${C('on_surface')}">${sys(str(lang, 'pkg_filters'))}</div>
    <div style="padding:8dp;font-size:13sp;color:${accent};line-height:1.326">${esc(str(lang, 'pkg_filters_clear_all'))}</div>
  </div>
  <div style="flex:1;min-height:0;overflow:hidden">
    <div style="font-size:13sp;font-weight:700;line-height:1.326;margin-bottom:4dp">${esc(str(lang, 'pkg_filters_category'))}</div>
    <div style="display:flex;flex-wrap:wrap;gap:2dp 6dp">${chip('chip-mods', str(lang, 'pkg_category_mod'), mods, false)}${chip('chip-modpacks', str(lang, 'pkg_category_modpack'), modpacks, true)}</div>
    <div style="padding:6dp 0 4dp">
      <div style="display:flex">${select(str(lang, 'pkg_game_version_label'), DATA.game)}<div style="width:8dp"></div>${select(str(lang, 'pkg_ll_version_label'), DATA.leviLamina)}</div>
      <div style="display:flex;margin-top:6dp">${select(str(lang, 'pkg_sort_by'), str(lang, 'pkg_sort_popularity'))}</div>
    </div>
    <div style="font-size:13sp;font-weight:700;line-height:1.326;margin:14dp 0 4dp">${esc(str(lang, 'pkg_filters_tags'))}</div>
    <div class="caption" style="font-size:11sp;line-height:1.326">${esc(str(lang, 'pkg_filters_tags_hint'))}</div>
    <div style="display:flex;flex-wrap:wrap;gap:2dp 6dp">${tag('ic_tag_utility', tagLabel[0], 2)}${tag('ic_tag_adventure', tagLabel[1], 1)}</div>
  </div>
  <div class="sys" data-shot="show" style="margin-top:8dp;height:48dp;display:flex;align-items:center"><div style="flex:1;height:40dp;border-radius:20dp;background:${accent};color:#fff;font-size:14sp;font-weight:500;display:flex;align-items:center;justify-content:center">${sys(plural(lang, 'pkg_filters_show_results', modpacks))}</div></div>
</div>`;
}
const SHEET_CSS = `.chip{height:32dp;border-radius:8dp;display:inline-flex;align-items:center;padding:0 14dp 0 12dp;font-size:12sp;font-weight:500;color:${C('on_surface')};white-space:nowrap}`;

function categoryScreen(lang) {
  return {
    html: documentHtml(`${shell(lang, null, marketplaceHeader(lang))}${filtersSheet(lang, { mods: 48, modpacks: 3 })}`, SHEET_CSS),
  };
}

/** The dialog surface of LauncherDialogs (surface 0xFF17191D, 18 dp corners, a 1 dp border), dim 0.5 and a 12 dp blur. */
const DIALOG = { surface: '#17191d', raised: '#25292f', text: '#f4f4f5', secondary: '#b5bec8', border: '#3b424b' };
const DIALOG_CSS = `
.backdrop{background:rgba(0,0,0,0.5);backdrop-filter:blur(${(0.57735 * 12 * 2.625 + 0.5) * (960 / 2400)}px)}
.dialog{position:absolute;background:${DIALOG.surface};border:1dp solid ${DIALOG.border};border-radius:18dp;display:flex;flex-direction:column;overflow:hidden}
.dbtn{min-height:48dp;border-radius:10dp;padding:8dp 12dp;font-size:13sp;font-weight:500;display:flex;align-items:center;justify-content:center;text-align:center}
.dbtn.neg{background:${DIALOG.raised};border:1dp solid ${DIALOG.border};color:${DIALOG.text}}
.dbtn.pos{background:${dialogAccent};color:#fff}
`;
function dialogLayer(inner, widthDp, heightPx) {
  const w = widthDp * DP;
  return `<div class="scrim backdrop"></div><div class="dialog" id="dialog" style="left:${(SCREEN.width - w) / 2}px;width:${w}px;${heightPx ? `height:${heightPx}px;` : ''}">${inner}</div>`;
}
/** Scrolls an element (a ScrollView of the app) to `to`: 'end', or the top of a child element. */
async function scrollTo(page, id, to) {
  await page.evaluate(({ id, to }) => {
    const s = document.getElementById(id);
    if (!s) throw new Error(`No element #${id} to scroll.`);
    if (to === 'end') {
      s.scrollTop = s.scrollHeight;
      return;
    }
    const target = document.getElementById(to);
    const first = /** @type {HTMLElement | null} */ (s.firstElementChild);
    if (!target || !first) throw new Error(`#${id} cannot scroll to #${to}.`);
    s.scrollTop = target.offsetTop - first.offsetTop;
  }, { id, to });
}
/** LauncherDialogLayout: at most the height of the screen less 24 dp; the window is centred. */
async function centerDialog(page) {
  await page.evaluate((dp) => {
    const d = document.getElementById('dialog');
    if (!d) throw new Error('No #dialog to centre.');
    const max = 432 - 24 * dp;
    if (d.getBoundingClientRect().height > max) d.style.height = `${max}px`;
    d.style.top = `${(432 - d.getBoundingClientRect().height) / 2}px`;
  }, DP);
}

/** InstallDialog (layout/dialog_pkg_install.xml) of a modpack version for another game: NEW_INSTANCE. */
function installDialog(lang) {
  const field = (label, value, mono) => `<div style="display:flex;margin-top:5dp"><div class="f-l">${esc(label)}</div><div class="f-v"${mono ? ' style="font-family:\'Droid Sans Mono\';font-weight:400"' : ''}>${value}</div></div>`;
  // Plain TextViews: Roboto, the theme of API 31+ (values-v31/theme.xml) gives no font.
  const notice = (text, colour) => `<div class="sys" style="margin-top:4dp;font-size:12sp;font-weight:400;line-height:calc(1.172em + 2dp);color:${colour}">${sys(text)}</div>`;
  const v = DATA.modpackVersion;
  const inner = `<div style="padding:16dp;display:flex;flex-direction:column;min-height:0;flex:1">
    <div class="sys" style="font-size:17sp;font-weight:500;color:${DIALOG.text};line-height:1.172">${sys(str(lang, 'pkg_install_dialog_title'))}</div>
    <div id="scroll" style="margin-top:12dp;flex:1;min-height:0;overflow:hidden"><div id="scrolled">
      <div class="caption" style="font-size:12sp;line-height:1.326">${esc(str(lang, 'pkg_install_dialog_body'))}</div>
      <div style="margin-top:6dp;min-height:40dp;border-radius:8dp;background:${C('ui_input')};border:1dp solid ${C('ui_card_stroke')};padding:2dp 12dp;display:flex;align-items:center">
        <div class="sys" style="padding:4dp;font-size:11sp;font-weight:400;color:${C('on_surface')};line-height:1.172">${sys(str(lang, 'pkg_target_value', DATA.instance, DATA.game))}</div></div>
      <div style="margin-top:12dp;border-radius:10dp;background:${C('pkg_log_panel')};border:1dp solid ${C('outline')};padding:10dp">
        <div style="display:flex"><div class="f-l">${esc(str(lang, 'pkg_field_variant'))}</div><div class="f-v">${esc(str(lang, 'pkg_variant_default'))}</div></div>
        ${field(str(lang, 'pkg_field_version'), esc(v), true)}
        ${field(str(lang, 'pkg_field_installed'), esc(str(lang, 'pkg_none')))}
        ${field(str(lang, 'pkg_field_game'), esc(DATA.game), true)}
        <div style="display:flex;margin-top:5dp;align-items:center"><div class="f-l">${esc(str(lang, 'pkg_field_availability'))}</div><div class="f-v"><span style="display:inline-block;padding:2dp 7dp;border-radius:4dp;font-size:11sp;font-weight:700;line-height:1.326;color:${C('pkg_status_success')};background:${alphaOf(0x34d399, 38 / 255)}">${esc(str(lang, 'pkg_badge_android'))}</span></div></div>
      </div>
      <div style="margin-top:8dp">
        ${notice(str(lang, 'pkg_notice_ll_missing'), C('pkg_log_warning'))}
        ${notice(str(lang, 'pkg_notice_game_incompatible', v, DATA.game), C('error'))}
        <div data-shot="notice-new">${notice(str(lang, 'pkg_notice_new_instance', v, DATA.modpackGame, DATA.modpackLoader), C('text_secondary'))}</div>
      </div>
    </div></div>
    <div style="display:flex;margin-top:16dp">
      <div class="dbtn neg sys" style="flex:1">${sys(str(lang, 'pkg_task_cancel'))}</div><div style="width:8dp"></div>
      <div class="dbtn pos sys" data-shot="primary" style="flex:1">${sys(str(lang, 'pkg_action_new_instance', DATA.modpackGame))}</div>
    </div></div>`;
  return inner;
}
const INSTALL_CSS = `.f-l{flex:0.42;font-size:12sp;color:${C('text_secondary')};line-height:1.326}.f-v{flex:0.58;font-size:12sp;color:${C('on_surface')};line-height:1.326}`;

/**
 * PackageActivity (layout/activity_package.xml) on its Versions tab, where the install dialog opens; it is blurred
 * behind the dialog, so only its main shapes are drawn.
 */
function blurredPage(lang) {
  const row = (v) => `<div style="display:flex;align-items:center;min-height:56dp;padding:0 12dp;border-bottom:1dp solid ${C('divider')}">
      <div style="flex:1"><span style="font-size:14sp;font-weight:700">${esc(v)}</span>
        <span style="margin-left:8dp;padding:2dp 7dp;border-radius:4dp;background:${C('ui_default')};color:${C('text_secondary')};font-size:11sp;font-weight:700">${esc(str(lang, 'pkg_modpack_mark'))}</span></div>
      <div class="btn" style="height:36dp;padding:0 16dp;font-size:12sp;border:1dp solid ${hex(ACCENT)};color:${C('accent_text')}">${esc(str(lang, 'pkg_install'))}</div></div>`;
  return shell(lang, null, `<div class="page" style="padding:8dp 16dp">
    <div style="display:flex;align-items:center;gap:14dp">
      <div style="width:64dp;height:64dp;border-radius:12dp;background:${C('ui_default')}"></div>
      <div style="flex:1"><div style="font-size:22sp;font-weight:700;color:${C('accent_text')}">Skyblock Pack</div>
        <div class="caption" style="font-size:12sp">LiteLDev</div></div>
      <div class="btn primary" style="height:44dp;padding:0 16dp">${esc(str(lang, 'pkg_install'))}</div>
    </div>
    <div style="display:flex;gap:8dp;margin-top:12dp">
      <div style="height:40dp;padding:0 16dp;display:flex;align-items:center;font-size:14sp;color:${C('text_secondary')}">${esc(str(lang, 'pkg_tab_details'))}</div>
      <div style="height:40dp;padding:0 16dp;display:flex;align-items:center;font-size:14sp;font-weight:700;border-bottom:2dp solid ${hex(ACCENT)}">${esc(str(lang, 'pkg_tab_versions'))}</div>
    </div>
    <div class="card" style="margin-top:8dp">${row(DATA.modpackVersion)}${row('1.1.0')}${row('1.0.0')}</div>
  </div>`);
}

function newInstanceScreen(lang) {
  return {
    html: documentHtml(`${blurredPage(lang)}${dialogLayer(installDialog(lang), 560)}`, DIALOG_CSS + INSTALL_CSS),
    async layout(page) {
      await centerDialog(page);
      // Its body scrolls (the dialog is as high as the screen allows): scrolled to the notices and the button.
      await scrollTo(page, 'scroll', 'end');
    },
  };
}

/** InstanceSettingsActivity on the Management tab (layout/activity_instance_settings.xml). */
function instanceSettings(lang, tab = 3) {
  const tabs = ['instance_tab_general', 'instance_tab_launch_options', 'instance_tab_loader', 'instance_tab_management']
    .map((id, i) => {
      const on = i === tab;
      return `<div ${on ? `data-shot="tab-${['general', 'launch', 'loader', 'management'][i]}"` : ''} style="min-height:32dp;padding:0 16dp;margin-right:8dp;border-radius:16dp;display:flex;align-items:center;font-size:13sp;white-space:nowrap;${on ? `background:${hex(ACCENT)};color:#fff;font-weight:700` : `color:${C('text_secondary')}`}">${esc(str(lang, id))}</div>`;
    })
    .join('');
  const row = (title, desc, button, shot, titleColor) => `<div style="display:flex;align-items:center;min-height:48dp">
      <div style="flex:1;margin-right:16dp"><div style="font-size:13sp;font-weight:700;line-height:1.326;color:${titleColor ?? C('text_primary')}">${esc(title)}</div>
      <div class="caption" style="margin-top:3dp;font-size:11sp;line-height:1.326">${esc(desc)}</div></div>${button(shot)}</div>`;
  const button = (label, kind) => (shot) => `<div class="btn ${kind}" ${shot ? `data-shot="${shot}"` : ''} style="height:36dp;padding:0 12dp;font-size:12sp">${esc(label)}</div>`;
  return `<div class="page" style="padding:8dp 16dp;display:flex;flex-direction:column">
  <div style="display:flex;align-items:center;min-height:40dp">
    <div style="flex:1;margin-right:12dp"><div style="font-size:18sp;font-weight:700;line-height:1.326">${esc(str(lang, 'instance_settings_title'))}</div>
      <div class="caption" style="margin-top:2dp;font-size:11sp;line-height:1.326">${esc(`${DATA.instance} · ${str(lang, 'tag_installed')}`)}</div></div>
    <div style="padding:4dp 8dp;border-radius:4dp;background:${C('ui_default')};font-size:10sp;font-weight:700;line-height:1.326">${esc(DATA.game)}</div>
  </div>
  <div style="height:40dp;margin-top:8dp;display:flex;align-items:flex-start">${tabs}</div>
  ${tab === 1 ? launchOptions(lang) : `<div style="margin-top:8dp">
    <div class="card" style="padding:12dp">
      ${row(str(lang, 'instance_backup_title'), str(lang, 'instance_backup_desc'), button(str(lang, 'instance_backup_button'), 'secondary'))}
      <div style="height:1dp;margin:8dp 0;background:${C('divider')}"></div>
      ${row(str(lang, 'pkg_modpack_export_title'), str(lang, 'pkg_modpack_export_desc'), button(str(lang, 'pkg_modpack_export_button'), 'secondary'), 'export')}
    </div>
    <div class="card" style="padding:12dp;margin-top:8dp">
      ${row(str(lang, 'delete'), str(lang, 'instance_delete_desc'), button(str(lang, 'delete'), 'danger'), null, C('ui_danger'))}
      <div style="margin-top:6dp;font-size:11sp;line-height:1.326;color:${C('ui_danger')}">${esc(str(lang, 'instance_delete_warning'))}</div>
    </div>
  </div>`}
</div>`;
}
function managementScreen(lang) {
  return { html: documentHtml(shell(lang, 'instances', instanceSettings(lang))) };
}

/** ModpackExportDialog.preview: a CustomAlertDialog (layout/alert_dialog_custom.xml) with dialog_pkg_modpack_export. */
function exportDialog(lang) {
  /** @type {[string, [string, boolean?][]][]} */
  const items = [
    ['deps', [[`github.com/LiteLDev/LeviLamina  ${DATA.leviLamina} · ${str(lang, 'pkg_modpack_export_required')}`, true]]],
    ['configs', [['AppleSkin · 1.2 kB']]],
    ['mods', [['AppleSkin  1.1.0 · 184 kB']]],
    ['packs', [['Survival Tweaks  1.0.0 · 86 kB']]],
    ['worlds', [['My World  Kx3vAJ8bAQA= · 8.6 MB']]],
  ];
  const titles = {
    deps: 'pkg_modpack_export_section_deps',
    configs: 'pkg_modpack_export_section_configs',
    mods: 'pkg_modpack_export_section_mods',
    packs: 'pkg_modpack_export_section_packs',
    worlds: 'pkg_modpack_export_section_worlds',
  };
  const box = `<div style="width:18dp;height:18dp;border-radius:2dp;background:${hex(ACCENT)};display:flex;align-items:center;justify-content:center;flex:none">${icon('ic_check', 16, '#ffffff')}</div>`;
  const list = items
    .map(([k, rows], i) => `<div class="caption" style="font-size:12sp;font-weight:700;line-height:1.326;padding-top:${i ? 8 : 0}dp">${esc(str(lang, titles[k]))}</div>` +
      rows.map(([label]) => `<div style="display:flex;align-items:center;min-height:48dp"><div style="width:32dp;display:flex;justify-content:center;flex:none">${box}</div><div style="padding-left:4dp;font-size:12sp;color:${C('on_surface')};line-height:1.326;white-space:pre">${esc(label)}</div></div>`).join(''))
    .join('');
  const input = (value) => `<div class="minput">${esc(value)}</div>`;
  return `<div style="padding:16dp;display:flex;flex-direction:column;min-height:0;flex:1">
    <div class="sys" style="font-size:17sp;font-weight:500;color:${DIALOG.text};line-height:1.172">${sys(str(lang, 'pkg_modpack_export_title'))}</div>
    <div id="scroll" style="margin:12dp 0 14dp;flex:1;min-height:0;overflow:hidden"><div id="scrolled">
      <div class="caption" style="font-size:12sp;line-height:calc(1.326em + 2dp)">${esc(str(lang, 'pkg_modpack_export_kind_modpack', DATA.leviLamina))}</div>
      <div class="mlabel">${esc(str(lang, 'pkg_modpack_export_name'))}</div>${input(DATA.instance)}
      <div style="display:flex"><div style="flex:2"><div class="mlabel">${esc(str(lang, 'pkg_modpack_export_id'))}</div>${input('modpack.local/minecraft')}</div>
        <div style="flex:1;margin-left:8dp"><div class="mlabel">${esc(str(lang, 'pkg_modpack_export_version'))}</div>${input('1.0.0')}</div></div>
      <div id="items" data-shot="items" style="margin-top:10dp;max-height:${SCREEN.height * 0.35}px;overflow:hidden;position:relative"><div>${list}</div><div id="thumb" style="position:absolute;right:0;top:0;width:4dp;border-radius:2dp;background:rgba(161,161,170,0.5)"></div></div>
      <div class="caption" style="margin-top:8dp;font-size:12sp;line-height:1.326">${esc(str(lang, 'pkg_modpack_export_total', '8.9 MB'))}</div>
    </div></div>
    <div style="height:1dp;background:${DIALOG.border};flex:none"></div>
    <div style="display:flex;justify-content:flex-end;margin-top:12dp;flex:none">
      <div class="dbtn neg sys" style="min-width:88dp">${sys(str(lang, 'dialog_negative_cancel'))}</div>
      <div class="dbtn pos sys" data-shot="export" style="min-width:88dp;margin-left:8dp">${sys(str(lang, 'pkg_modpack_export_button'))}</div>
    </div></div>`;
}
const EXPORT_CSS = `.mlabel{margin-top:10dp;font-size:11sp;color:${C('text_secondary')};line-height:1.326}
.minput{margin-top:4dp;height:40dp;border-radius:10dp;background:${DIALOG.raised};border:1dp solid ${DIALOG.border};padding:10dp 12dp;font-size:14sp;color:${DIALOG.text};display:flex;align-items:center;line-height:1.326;white-space:nowrap;overflow:hidden}`;

function exportScreen(lang) {
  return {
    html: documentHtml(`${shell(lang, 'instances', instanceSettings(lang))}${dialogLayer(exportDialog(lang), 520)}`, DIALOG_CSS + EXPORT_CSS),
    async layout(page) {
      await centerDialog(page);
      // The body scrolls (the dialog is as high as the screen allows): scrolled to the end, where the list is. The list
      // itself is a ScrollView of at most 35 % of the screen's height (ModpackExportDialog.preview), at its top, with its
      // scroll bar always shown (fadeScrollbars="false").
      await scrollTo(page, 'scroll', 'end');
      await page.evaluate(() => {
        const list = document.getElementById('items');
        const thumb = document.getElementById('thumb');
        if (!list || !thumb) throw new Error('The export dialog has no #items or #thumb.');
        thumb.style.height = `${(list.clientHeight * list.clientHeight) / list.scrollHeight}px`;
      });
    },
  };
}

// ---------------------------------------------------------------------------------------------------------------------
// More screens: the splash, the Launch page, the Download page, the package import dialogs, the worlds list and its
// actions, the Launch Options of an instance, the storage of the content page

/** The size of a vector drawable (its android:width in dp): a MaterialButton without app:iconSize draws it so. */
function iconSizeOf(name) {
  const xml = readFileSync(path.join(RES, 'drawable', `${name}.xml`), 'utf8');
  return Number(/android:width="([\d.]+)dp"/.exec(xml)?.[1] ?? 24);
}

/**
 * SwitchMaterial as PersonalizationManager.applySwitchColors colours it (a white thumb, the track in the accent when on,
 * 0xFF52525B when off); its shape after Material Components' switch: a 34 × 14 dp track, a 20 dp thumb.
 */
function materialSwitch(on, shot) {
  const track = on ? hex(ACCENT) : '#52525b';
  return `<div ${shot ? `data-shot="${shot}"` : ''} style="width:52dp;height:36dp;position:relative;flex:none">
    <div style="position:absolute;left:9dp;top:11dp;width:34dp;height:14dp;border-radius:7dp;background:${track}"></div>
    <div style="position:absolute;left:${on ? 26 : 6}dp;top:8dp;width:20dp;height:20dp;border-radius:50%;background:#ffffff;box-shadow:0 1dp 2dp rgba(0,0,0,0.35)"></div></div>`;
}

/**
 * A Widget.Levi.Button (MaterialButton): primary or secondary, with an icon (app:iconSize, or the drawable's size).
 * @param {string} kind
 * @param {string | null} label
 * @param {{ ic?: string, size?: number, height?: number, font?: number, shot?: string, pad?: number }} [options]
 */
function button(kind, label, { ic, size, height = 36, font = 12, shot, pad = 12 } = {}) {
  const colour = kind === 'primary' ? '#ffffff' : C('text_primary');
  const iconHtml = ic ? icon(ic, size ?? iconSizeOf(ic), colour) : '';
  return `<div class="btn ${kind}" ${shot ? `data-shot="${shot}"` : ''} style="height:${height}dp;padding:0 ${label ? pad : 0}dp;${label ? '' : `width:${height}dp;`}font-size:${font}sp">${iconHtml}${label ? `<span>${esc(label)}</span>` : ''}</div>`;
}

/** SplashActivity (layout/activity_splash.xml): no navigation bar; the background a gradient from the accent. */
function splashScreen(lang) {
  const bg = hex(mix(0x000000, ACCENT, 0.12));
  const leaf = 'http://levimc-shots.res/drawable-xxhdpi/ic_leaf_logo.png';
  const html = documentHtml(`<div class="app" style="padding:24dp;background:linear-gradient(to bottom right, ${bg}, ${C('background')} 50%, ${C('background')})">
  <img src="${leaf}" style="position:absolute;right:24dp;top:24dp;width:260dp;height:260dp;opacity:0.035;transform:rotate(-18deg)">
  <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center">
    <div style="width:80dp;height:80dp;padding:10dp;border-radius:22dp;background:#ffffff;border:1dp solid ${alphaOf(ACCENT, 0.3)}"><img src="${leaf}" style="width:100%;height:100%;display:block"></div>
    <div class="sys" style="margin-top:12dp;font-size:30sp;font-weight:500;line-height:1.172;color:${C('text_primary')}">${sys(str(lang, 'app_name'))}</div>
    <div class="sys" style="margin-top:5dp;font-size:12sp;font-weight:400;line-height:1.172;color:${C('text_secondary')};text-align:center">${sys(str(lang, 'splash_tagline'))}</div>
  </div>
  <div style="display:flex;align-items:center">
    <div style="flex:1"><div class="sys" data-shot="opening" style="display:inline-block;font-size:11sp;font-weight:400;line-height:1.172;color:${C('text_secondary')}">${sys(str(lang, 'splash_opening'))}</div>
      <div style="margin-top:8dp;width:112dp;height:3dp;position:relative;overflow:hidden;background:${alphaOf(ACCENT, 0.3)}"><div style="position:absolute;left:30dp;width:50dp;height:100%;background:${hex(ACCENT)}"></div></div></div>
    <div style="font-family:'Droid Sans Mono';font-weight:400;font-size:11sp;line-height:1.172;color:${C('text_secondary')}">${esc(str(lang, 'splash_version', DATA.launcher))}</div>
  </div></div>`);
  return { html };
}

/** MainActivity, the Launch page (layout/activity_main.xml, HomeDashboardLayout). */
function launchPage(lang, { instance, loader, mods, counts }) {
  const chip = (ic, colour, size = 16, tint = true) =>
    `<div style="width:22dp;height:22dp;border-radius:10dp;background:${alphaOf(shade900(colour), 0.55)};display:flex;align-items:center;justify-content:center;flex:none">${icon(ic, size, tint ? hex(colour) : null)}</div>`;
  const header = (title, lead, link, shot) => `<div style="display:flex;align-items:center;min-height:26dp">${lead ?? ''}
      <div style="flex:1;margin-left:${lead ? 6 : 0}dp;font-size:14sp;font-weight:700;white-space:nowrap">${esc(title)}</div>
      ${link ? `<div ${shot ? `data-shot="${shot}"` : ''} style="display:flex;align-items:center;gap:2dp;padding-left:8dp;height:26dp;font-size:11sp;color:${C('text_secondary')}">${esc(link)}${icon('ic_ui_chevron_right', 16, C('text_secondary'))}</div>` : ''}</div>
      <div style="height:1dp;margin-top:8dp;background:${C('divider')}"></div>`;
  const row = (lead, label, count, chevron = 14) => `<div class="hrow" style="display:flex;align-items:center;padding:8dp 0">${lead}
      <div style="flex:1;margin-left:8dp;font-size:13sp;white-space:nowrap">${esc(label)}</div>
      ${count === undefined ? '' : `<div style="font-size:13sp;font-weight:700">${count}</div>`}${icon('ic_ui_chevron_right', chevron, C('text_secondary'), count === undefined ? '' : 'margin-left:4dp')}</div>`;
  const tip = array(lang, 'launcher_tips')[5];
  const modsBody = mods.length
    ? `<div style="flex:1;min-height:0;overflow:hidden">${mods.map((m) => `<div style="min-height:36dp;display:flex;align-items:center;font-size:14sp">${esc(m)}</div>`).join('')}</div>`
    : `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12dp">${icon('ic_ui_puzzle', 36, C('ui_muted'))}<div style="margin-top:8dp;font-size:13sp;color:${C('text_secondary')}">${esc(str(lang, 'home_mods_empty'))}</div></div>`;
  return `<div class="page" id="home" style="padding:12dp 15dp 8dp;display:flex;flex-direction:column">
  <div class="card" id="main-card" style="padding:15dp 15dp 0;display:flex;flex-direction:column;flex:none">
    <div style="display:flex;align-items:center">
      <div style="flex:1;min-width:0">
        <div style="font-size:28sp;font-weight:700;line-height:1.326;color:${C('accent_text')}">${esc(str(lang, 'minecraft'))}</div>
        <div style="display:flex;align-items:center;margin-top:2dp"><span style="font-size:14sp;line-height:1.326">${esc(str(lang, 'bedrock_edition'))}</span>
          ${loader ? `<span style="margin-left:8dp;min-height:26dp;padding:0 10dp;border-radius:6dp;display:inline-flex;align-items:center;font-size:10sp;font-weight:700;color:${C('accent_text')};background:${alphaOf(ACCENT, 0.16)}">${esc(str(lang, 'pkg_loader_name'))}</span>` : ''}</div>
      </div>
      <div data-shot="instance" style="height:44dp;padding:0 2dp 0 10dp;display:flex;align-items:center">
        <img src="http://levimc-shots.res/drawable-nodpi/minecraft_icon.png" style="width:32dp;height:32dp;image-rendering:pixelated">
        <div style="margin-left:8dp"><div style="font-size:10sp;line-height:1.326;color:${C('text_secondary')}">${esc(str(lang, 'current_instance'))}</div>
          <div style="font-size:13sp;font-weight:700;line-height:1.326;min-width:72dp;max-width:180dp;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(instance)}</div></div>
        ${icon('ic_ui_expand_more', 16, C('text_primary'), 'margin-left:4dp')}
      </div>
      <div style="width:40dp;height:44dp;margin-left:2dp;display:flex;align-items:center;justify-content:center">${icon('ic_instance_gears', 20, C('text_primary'))}</div>
      <div data-shot="launch" style="height:44dp;margin-left:10dp;border-radius:8dp;background:${hex(ACCENT)};display:flex;align-items:center">
        <div style="height:44dp;padding:0 16dp;display:flex;align-items:center;gap:6dp;color:#fff;font-size:13sp;font-weight:700">${icon('ic_nav_launch', 18, '#ffffff')}<span>${esc(str(lang, 'launch'))}</span></div>
        <div style="width:1dp;height:20dp;background:#ffffff;opacity:0.4"></div>
        <div style="width:32dp;height:44dp;padding:0 8dp 0 6dp;display:flex;align-items:center">${icon('ic_ui_expand_more', 18, '#ffffff')}</div>
      </div>
    </div>
    <div id="main-spacer" style="flex:1"></div>
    <div style="height:1dp;background:${C('divider')}"></div>
    <div style="padding:6dp 0;display:flex;align-items:center">${icon('ic_ui_lightbulb', 14, C('text_secondary'))}<div style="margin-left:6dp;font-size:12sp;color:${C('text_secondary')};line-height:1.326">${esc(tip)}</div></div>
  </div>
  <div id="cards" style="flex:1;min-height:0;margin-top:8dp;display:flex">
    <div class="card hcard" data-shot="mods-card" style="flex:1;margin-right:6dp">${header(str(lang, 'mods_section_title'), null, str(lang, 'home_manage'), 'manage')}${modsBody}</div>
    <div class="card hcard" style="flex:1.3;margin:0 6dp">${header(str(lang, 'content_mgmt_section_title'), chip('ic_content', CHIP.PINK), str(lang, 'home_view_all'))}
      <div class="hrows">${row(chip('ic_ui_globe', CHIP.BLUE), str(lang, 'worlds_category'), counts.worlds)}${row(chip('ic_ui_image', CHIP.PURPLE), str(lang, 'resource_packs_category'), counts.resource)}${row(chip('ic_tshirt', CHIP.ORANGE), str(lang, 'skin_packs_category'), counts.skins)}</div></div>
    <div class="card hcard" style="flex:1;margin-left:6dp">${header(str(lang, 'home_content_download'), chip('ic_ui_cloud_download', CHIP.ORANGE))}
      <div class="hrows">${row(chip('ic_qa_curseforge', CHIP.ORANGE, 18, false), str(lang, 'curseforge_title'), undefined, 16)}${row(chip('ic_modules', 0x22c55e, 18), str(lang, 'pkg_title_mods'), undefined, 16)}${row(chip('ic_plugin', CHIP.INDIGO, 18), str(lang, 'external_mods'), undefined, 16)}</div></div>
  </div>
</div>`;
}
const LAUNCH_CSS = `.hcard{min-width:0;padding:10dp 15dp;display:flex;flex-direction:column}.hrows{flex:1;min-height:0;overflow:hidden}`;
/**
 * HomeDashboardLayout.onMeasure: the launch card is as high as its content, then grows by the height of a row of the
 * cards below when they have that much more room than three rows need.
 */
async function layoutHome(page) {
  await page.evaluate(() => {
    const main = document.getElementById('main-card');
    const cards = document.getElementById('cards');
    const rows = [...document.querySelectorAll('.hrows')];
    if (!main || !cards || !rows.length) throw new Error('No Launch page to lay out.');
    let required = 0;
    let rowHeight = 0;
    for (const r of rows) {
      const card = r.parentElement;
      if (!card) throw new Error('A row of cards outside a card.');
      const items = [...r.children].slice(0, 3);
      const h = items.reduce((t, e) => t + e.getBoundingClientRect().height, 0);
      rowHeight = Math.max(rowHeight, ...items.map((e) => e.getBoundingClientRect().height));
      required = Math.max(required, card.getBoundingClientRect().height - r.getBoundingClientRect().height + h);
    }
    const spare = Math.min(rowHeight, cards.getBoundingClientRect().height - required);
    if (spare > 0) main.style.height = `${main.getBoundingClientRect().height + spare}px`;
  });
}
function launchScreen(lang, options) {
  return {
    html: documentHtml(shell(lang, 'launch', launchPage(lang, options)), LAUNCH_CSS),
    layout: layoutHome,
  };
}

/** GameDownloadActivity signed out (layout/activity_game_download.xml), on its Google Play source. */
function downloadPage(lang) {
  const sources = ['game_download_source_play', 'game_download_source_versions', 'game_download_source_local']
    .map((id, i) => `<div style="min-height:32dp;padding:0 16dp;margin-right:8dp;border-radius:16dp;display:flex;align-items:center;font-size:13sp;white-space:nowrap;${i === 0 ? `background:${hex(ACCENT)};color:#fff;font-weight:700` : `color:${C('text_secondary')}`}">${esc(str(lang, id))}</div>`)
    .join('');
  return `<div class="page" style="padding:8dp 16dp;display:flex;flex-direction:column">
  <div style="display:flex;align-items:center;min-height:40dp">
    <div style="flex:1;margin-right:8dp;min-width:0"><div style="font-size:18sp;font-weight:700;line-height:1.326;white-space:nowrap">${esc(str(lang, 'game_download_title'))}</div>
      <div class="caption" style="margin-top:2dp;font-size:11sp;line-height:1.326;white-space:nowrap">${esc(str(lang, 'game_download_subtitle_signed_out'))}</div></div>
    ${button('secondary', str(lang, 'import_apk'), { ic: 'ic_ui_add', size: 16 })}
    <div style="margin-left:6dp">${button('secondary', str(lang, 'game_download_code_short'), { ic: 'ic_ui_code', size: 18, pad: 8 })}</div>
    <div style="margin-left:6dp">${button('secondary', null, { ic: 'ic_ui_refresh', size: 18 })}</div>
    <div style="margin-left:6dp">${button('primary', str(lang, 'game_download_sign_in_short'), { ic: 'ic_ui_person', size: 18, shot: 'sign-in' })}</div>
  </div>
  <div style="display:flex;align-items:center;margin-top:8dp">
    <div style="flex:1;height:36dp;border-radius:8dp;background:${C('ui_input')};border:1dp solid ${C('ui_card_stroke')};display:flex;align-items:center;padding:0 12dp;gap:8dp;font-size:13sp;color:${C('text_secondary')}">${icon('ic_ui_search', 24, C('text_secondary'))}<span>${esc(str(lang, 'game_download_search_hint'))}</span></div>
    <div style="margin-left:8dp">${button('secondary', str(lang, 'game_download_filters'), { ic: 'ic_ui_filter', size: 16 })}</div>
  </div>
  <div class="card" style="flex:1;min-height:0;margin-top:8dp;display:flex;flex-direction:column;overflow:hidden">
    <div style="height:40dp;padding:4dp 8dp;display:flex;align-items:center">${sources}
      <div class="caption" style="flex:1;margin:0 8dp;text-align:right;font-size:11sp;white-space:nowrap">${esc(plural(lang, 'game_download_version_count', 0))}</div></div>
    <div style="height:1dp;background:${C('divider')}"></div>
    <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16dp;text-align:center">
      ${icon('ic_ui_cloud_download', 36, C('text_secondary'))}
      <div style="margin-top:10dp;font-size:15sp;font-weight:700;line-height:1.326">${esc(str(lang, 'game_download_empty_title_sign_in'))}</div>
      <div class="caption" style="margin-top:6dp;font-size:12sp;line-height:1.326">${esc(str(lang, 'game_download_empty_signed_out'))}</div>
      <div style="margin-top:12dp">${button('primary', str(lang, 'game_download_google_sign_in'), { shot: 'sign-in-google' })}</div>
    </div>
  </div>
</div>`;
}
function downloadScreen(lang) {
  return { html: documentHtml(shell(lang, 'download', downloadPage(lang))) };
}

/**
 * CustomAlertDialog (layout/alert_dialog_custom.xml, LauncherDialogs): the title, the message or a list of items, then
 * a divider and the buttons, at the end, each at least 88 dp wide (or sharing the width when they do not fit).
 * @param {string} lang
 * @param {{ title: string, message?: string, items?: string[], negative?: string, positive?: string }} options
 */
function alertDialog(lang, { title, message, items, negative, positive }) {
  const body = items
    ? items.map((t, i) => `<div class="sys" ${i === 0 ? 'data-shot="item"' : ''} style="min-height:48dp;padding:12dp;margin-bottom:6dp;border-radius:10dp;background:${DIALOG.raised};font-size:13.5sp;font-weight:400;line-height:1.172;color:${DIALOG.text};display:flex;align-items:center">${sys(t)}</div>`).join('')
    : `<div class="sys" style="font-size:13.5sp;font-weight:400;line-height:calc(1.172em + 2dp);color:${DIALOG.secondary}">${sys(message)}</div>`;
  return `<div style="padding:16dp;display:flex;flex-direction:column">
    <div class="sys" style="font-size:17sp;font-weight:500;color:${DIALOG.text};line-height:1.172">${sys(title)}</div>
    <div style="margin:12dp 0 14dp">${body}</div>
    <div style="height:1dp;background:${DIALOG.border}"></div>
    <div style="display:flex;justify-content:flex-end;margin-top:12dp">
      ${negative ? `<div class="dbtn neg sys" style="min-width:88dp">${sys(negative)}</div>` : ''}
      ${positive ? `<div class="dbtn pos sys" data-shot="positive" style="min-width:88dp;margin-left:8dp">${sys(positive)}</div>` : ''}
    </div></div>`;
}
/** A package file opened with LeviLauncher: its dialog over the Launch page (ModpackImport.start). */
function importScreen(lang, kind, pack = { title: `${DATA.modpack} ${DATA.modpackVersion}`, game: DATA.modpackGame, loader: DATA.modpackLoader }) {
  const home = launchPage(lang, { instance: DATA.instance, loader: false, mods: [], counts: { worlds: 0, resource: 0, skins: 0 } });
  const modpack = pack.title;
  const inner = kind === 'modpack'
    ? alertDialog(lang, {
      title: str(lang, 'pkg_modpack_import_title'),
      message: str(lang, 'pkg_modpack_import_modpack_body', modpack, pack.game, pack.loader),
      negative: str(lang, 'dialog_negative_cancel'),
      positive: str(lang, 'pkg_modpack_import_create'),
    })
    : alertDialog(lang, {
      title: str(lang, 'pkg_modpack_import_choose_title', DATA.contentPackage),
      items: [DATA.instance, DATA.modpackInstance],
      negative: str(lang, 'dialog_negative_cancel'),
    });
  return {
    html: documentHtml(`${shell(lang, 'launch', home)}${dialogLayer(inner, 520)}`, LAUNCH_CSS + DIALOG_CSS),
    async layout(page) {
      await layoutHome(page);
      await centerDialog(page);
    },
  };
}

/** A LauncherPopup (widget/LauncherPopup.java): a heading, then rows (an icon, a label, a check for a choice). */
function launcherPopup(lang, { width, heading, rows }) {
  const row = ({ id, ic, label, detail, checked, checkable }) => `<div style="padding:3dp 6dp"><div ${id ? `data-shot="${id}"` : ''} style="display:flex;align-items:center;min-height:${detail ? 50 : 40}dp;padding:8dp 10dp;border-radius:8dp;${checked ? `background:${alphaOf(ACCENT, 0.16)}` : ''}">
      ${ic ? icon(ic, 20, checked ? C('accent_text') : C('text_primary'), 'margin-right:12dp') : ''}
      <div style="flex:1"><div style="font-size:13sp;line-height:1.326;${checked ? `color:${C('accent_text')};font-weight:700` : ''}">${esc(label)}</div>${detail ? `<div class="caption" style="margin-top:4dp;font-size:11sp;line-height:1.326">${esc(detail)}</div>` : ''}</div>
      ${checkable ? icon('ic_check', 18, C('accent_text'), `margin-left:10dp;${checked ? '' : 'visibility:hidden'}`) : ''}</div></div>`;
  return `<div id="popup" style="position:absolute;width:${width}dp;background:${C('surface_variant')};border:1dp solid ${C('ui_border')};border-radius:12dp;overflow:hidden">
    <div class="caption" style="padding:12dp 16dp 7dp;font-size:11sp;font-weight:700;line-height:1.326">${esc(heading)}</div>
    ${rows.map(row).join('')}
  </div>`;
}
/** ListPopupWindow, Gravity.END: the popup under its anchor (6 dp), ending where the anchor ends. */
async function anchorPopup(page, anchor) {
  await page.evaluate(({ dp, anchor }) => {
    const a = document.querySelector(`[data-shot=${anchor}]`);
    const p = document.getElementById('popup');
    if (!a || !p) throw new Error(`No popup or anchor ${anchor}.`);
    const b = a.getBoundingClientRect();
    p.style.left = `${b.right - p.getBoundingClientRect().width}px`;
    p.style.top = `${b.bottom + 6 * dp}px`;
  }, { dp: DP, anchor });
}

/** The content page of an instance with version isolation, with the storage chooser open (ContentStorageSelector). */
function storageScreen(lang) {
  const label = (where) => `${str(lang, 'storage_version_isolation')} (${str(lang, where)})`;
  const popup = launcherPopup(lang, {
    width: 340,
    heading: str(lang, 'content_ui_storage_location'),
    rows: [
      { id: 'storage-internal', label: label('storage_internal'), checkable: true, checked: true },
      { id: 'storage-external', label: label('storage_external'), checkable: true },
    ],
  });
  return {
    html: documentHtml(`${shell(lang, null, contentPage(lang, { worlds: 1, resource: 1, behavior: 1 }, label('storage_internal')))}${popup}`, CONTENT_CSS),
    layout: (page) => anchorPopup(page, 'storage'),
  };
}

/** InstanceSettingsActivity on its Launch Options tab (section_launch_options of activity_instance_settings.xml). */
function launchOptions(lang) {
  const row = (title, desc, on, shot) => `<div ${shot ? `data-shot="${shot}"` : ''} style="display:flex;align-items:center;min-height:56dp;padding:8dp 0">
      <div style="flex:1;margin-right:16dp"><div style="font-size:13sp;font-weight:700;line-height:1.2">${esc(title)}</div>
        <div class="caption" style="margin-top:3dp;font-size:11sp;line-height:1.2">${esc(desc)}</div></div>${materialSwitch(on, shot ? `${shot}-switch` : null)}</div>`;
  const div = `<div style="height:1dp;background:${C('divider')}"></div>`;
  return `<div style="margin-top:8dp"><div class="card" style="padding:0 12dp">
    ${row(str(lang, 'instance_mod_menu_title'), str(lang, 'instance_mod_menu_description'), true)}${div}
    ${row(str(lang, 'version_isolation'), str(lang, 'instance_isolation_desc'), true, 'isolation')}${div}
    ${row(str(lang, 'launch_vertically'), str(lang, 'launch_vertically_desc'), false)}
  </div></div>`;
}
function isolationScreen(lang) {
  return { html: documentHtml(shell(lang, 'instances', instanceSettings(lang, 1))) };
}

/** ContentListActivity of the worlds (layout/activity_content_list.xml, item_world.xml). */
function worldsPage(lang) {
  const w = DATA.world;
  const date = new Date(w.modified);
  // ContentItem.getFormattedLastModified: SimpleDateFormat("MMM dd, yyyy HH:mm") in the locale of the device.
  const month = lang === 'en' ? date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }) : `${date.getUTCMonth() + 1}月`;
  const two = (n) => String(n).padStart(2, '0');
  const modified = `${month} ${two(date.getUTCDate())}, ${date.getUTCFullYear()} ${two(date.getUTCHours())}:${two(date.getUTCMinutes())}`;
  const meta = (ic, text) => `<div style="display:flex;align-items:center;margin-top:2dp">${icon(ic, 15, C('text_secondary'))}<span class="caption" style="margin-left:5dp;font-size:11sp;line-height:1.2">${esc(text)}</span></div>`;
  const iconButton = (ic, shot) => `<div ${shot ? `data-shot="${shot}"` : ''} style="width:36dp;height:36dp;margin-left:4dp;border-radius:8dp;background:${C('ui_default')};padding:8dp;display:flex;flex:none">${icon(ic, 20, C('text_primary'))}</div>`;
  return `<div class="page" style="padding:8dp 16dp;display:flex;flex-direction:column">
  <div style="display:flex;align-items:center;min-height:40dp">
    <div style="font-size:18sp;font-weight:700;line-height:1.2">${esc(str(lang, 'content_ui_worlds_title'))}</div>
    <div class="caption" style="margin-left:8dp;font-size:12sp;line-height:1.2">1</div>
    <div style="flex:1"></div>
    <div style="margin-left:8dp">${button('secondary', str(lang, 'content_ui_select'), { ic: 'ic_check' })}</div>
    <div style="margin-left:6dp">${button('primary', str(lang, 'custom_flat_world'), { ic: 'ic_ui_add', shot: 'flat' })}</div>
  </div>
  <div style="display:flex;align-items:center;margin-top:6dp">
    <div style="flex:1;height:36dp;border-radius:8dp;background:${C('ui_input')};border:1dp solid ${C('ui_card_stroke')};display:flex;align-items:center;padding:0 12dp;gap:8dp;font-size:12sp;color:${C('text_secondary')}">${icon('ic_ui_search', 24, C('text_secondary'))}<span>${esc(str(lang, 'content_ui_search_worlds'))}</span></div>
    <div style="margin-left:8dp">${button('secondary', str(lang, 'content_ui_sort_name'), { ic: 'ic_ui_sort', size: 16 })}</div>
  </div>
  <div style="display:flex;align-items:center;margin-top:6dp;min-height:32dp">
    <div class="caption" style="flex:1;margin-right:12dp;font-size:11sp;line-height:1.2">${esc(DATA.instance)}</div>
    ${button('secondary', str(lang, 'storage_internal'), { ic: 'ic_ui_storage', size: 13, height: 30, font: 11 })}
  </div>
  <div style="margin-top:8dp">
    <div data-shot="world" style="margin:4dp 0;min-height:76dp;padding:10dp 12dp;border-radius:12dp;background:${C('surface')};border:1dp solid ${C('content_card_outline')};display:flex;align-items:center">
      <!-- ic_world, untinted (Glide loads it into a ShapeableImageView without a tint): a black globe. -->
      <div style="width:48dp;height:48dp;border-radius:10dp;background:${C('ui_default')};display:flex;align-items:center;justify-content:center;flex:none">${icon('ic_world', 48, null)}</div>
      <div style="flex:1;margin-left:12dp"><div style="font-size:14sp;font-weight:700;line-height:1.2">${esc(w.name)}</div>
        ${meta('ic_ui_storage', str(lang, 'world_meta', w.mode, w.size))}${meta('ic_ui_schedule', modified)}</div>
      ${iconButton('ic_edit', 'edit')}${iconButton('ic_ui_more', 'more')}
    </div>
  </div>
</div>`;
}
function worldsScreen(lang) {
  return { html: documentHtml(shell(lang, null, worldsPage(lang))) };
}

/** ContentActionPopup of a world (WorldsAdapter.showOverflow): a dialog of tiles, 3 a row, dim 0.35, no blur. */
function worldActionsScreen(lang) {
  /** @typedef {[string, string, string, boolean?]} Action */
  /** @type {Action[]} */
  const actions = [
    ['edit', 'ic_edit', 'edit'], ['export', 'ic_export', 'export'], ['backup', 'ic_backup', 'backup'],
    ['structures', 'ic_structure', 'extract_structures'], ['transfer', 'ic_transfer', 'transfer'], ['delete', 'ic_delete', 'delete', true],
  ];
  /**
   * @param {Action} action
   * @param {number} col
   */
  const tile = ([id, ic, label, danger], col) => {
    const colour = danger ? C('ui_danger') : C('text_primary');
    return `<div data-shot="tile-${id}" style="flex:1;${col ? 'margin-left:8dp;' : ''}height:72dp;border-radius:9dp;background:${danger ? C('ui_danger_soft') : C('ui_default')};padding:4dp 6dp;display:flex;flex-direction:column;align-items:center;justify-content:center">
      ${icon(ic, 20, colour)}<div style="margin-top:5dp;font-size:12sp;line-height:1.2;text-align:center;color:${colour}">${esc(str(lang, label))}</div></div>`;
  };
  const w = 480 * DP;
  const popup = `<div class="scrim" style="background:rgba(0,0,0,0.35)"></div>
  <div id="dialog" style="position:absolute;left:${(SCREEN.width - w) / 2}px;width:${w}px;padding:10dp 12dp 12dp;background:${C('surface_variant')};border:1dp solid ${C('ui_border')};border-radius:14dp">
    <div style="height:32dp;display:flex;align-items:center"><div style="flex:1;font-size:14sp;font-weight:700">${esc(DATA.world.name)}</div>
      <div style="width:32dp;height:32dp;padding:7dp;display:flex">${icon('ic_close', 18, C('text_secondary'))}</div></div>
    ${[0, 1].map((r) => `<div style="display:flex;margin-top:8dp">${actions.slice(r * 3, r * 3 + 3).map(tile).join('')}</div>`).join('')}
  </div>`;
  return {
    html: documentHtml(`${shell(lang, null, worldsPage(lang))}${popup}`),
    async layout(page) {
      await page.evaluate(() => {
        const d = document.getElementById('dialog');
        if (!d) throw new Error('No #dialog to centre.');
        d.style.top = `${(432 - d.getBoundingClientRect().height) / 2}px`;
      });
    },
  };
}

/** The mod of develop/first-mod (built from LiteLDev's Android mod template), by the placeholder author "Steve". */
const FIRST_MOD = { name: 'My Android Mod', version: '0.1.0', author: 'Steve', message: 'Hello from my first Android mod!' };

/** ModsFullscreenActivity (layout/activity_mods_fullscreen.xml, item_mod.xml) of the current instance, one mod. */
function modsPage(lang) {
  const tabs = [str(lang, 'mods_filter_all'), str(lang, 'mods_filter_normal'), str(lang, 'pkg_title_mods')]
    .map((t, i) => `<div style="min-height:32dp;padding:0 16dp;margin-right:8dp;border-radius:16dp;display:flex;align-items:center;font-size:13sp;white-space:nowrap;${i === 0 ? `background:${hex(ACCENT)};color:#fff;font-weight:700` : `color:${C('text_secondary')}`}">${esc(t)}</div>`)
    .join('');
  const m = FIRST_MOD;
  return `<div class="page" style="padding:8dp 16dp;display:flex;flex-direction:column">
  <div style="display:flex;align-items:center;min-height:40dp">
    <div style="flex:1;margin-right:8dp;min-width:0"><div style="font-size:18sp;font-weight:700;line-height:1.2">${esc(str(lang, 'mods_section_title'))}</div>
      <div class="caption" style="margin-top:2dp;font-size:11sp;line-height:1.2;white-space:nowrap">${esc(str(lang, 'mods_subtitle', DATA.instance, 1, 1))}</div></div>
    ${button('secondary', str(lang, 'mods_get_mods'), { ic: 'ic_ui_cloud_download', size: 16 })}
    <div style="margin-left:6dp">${button('primary', str(lang, 'add_mod'), { ic: 'ic_ui_add', size: 16 })}</div>
    <div style="margin-left:6dp">${button('secondary', null, { ic: 'ic_ui_refresh', size: 18 })}</div>
  </div>
  <div style="display:flex;align-items:center;margin-top:8dp">
    <div style="flex:1;height:36dp;border-radius:8dp;background:${C('ui_input')};border:1dp solid ${C('ui_card_stroke')};display:flex;align-items:center;padding:0 12dp;gap:8dp;font-size:13sp;color:${C('text_secondary')}">${icon('ic_ui_search', 24, C('text_secondary'))}<span>${esc(str(lang, 'mods_search_hint'))}</span></div>
    <div style="margin-left:8dp">${button('secondary', str(lang, 'mods_filters'), { ic: 'ic_ui_filter', size: 16 })}</div>
    <div style="margin-left:6dp">${button('secondary', null, { ic: 'ic_ui_sort', size: 18 })}</div>
  </div>
  <div class="card" style="flex:1;min-height:0;margin-top:8dp;display:flex;flex-direction:column;overflow:hidden">
    <div style="height:40dp;padding:4dp 8dp;display:flex;align-items:center">${tabs}
      <div class="caption" style="flex:1;margin:0 10dp 0 8dp;text-align:right;font-size:11sp;white-space:nowrap">${esc(plural(lang, 'mods_visible_count', 1))}</div></div>
    <div style="height:1dp;background:${C('divider')}"></div>
    <div data-shot="mod" style="display:flex;align-items:center;min-height:56dp;padding:8dp 12dp 8dp 8dp">
      <div style="width:28dp;height:40dp;margin-right:8dp;padding:4dp;display:flex;align-items:center">${icon('ic_drag_handle', 20, C('text_secondary'))}</div>
      <div style="flex:1;margin-right:8dp;min-width:0">
        <div style="display:flex;align-items:center"><div data-shot="mod-name" style="flex:1;font-size:14sp;font-weight:700;line-height:1.2">${esc(m.name)}</div>
          <div style="margin-left:6dp;font-size:10sp;line-height:1.326;color:${C('text_secondary')}">${esc(str(lang, 'mod_load_order', 1))}</div></div>
        <div style="display:flex;align-items:center;margin-top:4dp"><span data-shot="mod-version" style="padding:2dp 6dp;border-radius:4dp;background:${C('ui_default')};font-size:10sp;font-weight:700;line-height:1.2;color:${C('text_secondary')}">${esc(m.version)}</span>
          <span class="caption" style="margin-left:8dp;font-size:11sp;line-height:1.2">${esc(str(lang, 'mod_author_byline', m.author))}</span></div>
      </div>
      ${materialSwitch(true, 'mod-switch')}
      <div style="width:40dp;height:40dp;margin-left:6dp;padding:8dp;display:flex">${icon('ic_more_vert', 24, C('text_primary'))}</div>
    </div>
  </div>
</div>`;
}
function modsScreen(lang) {
  return { html: documentHtml(shell(lang, null, modsPage(lang))) };
}

/**
 * ModConfigActivity (layout/activity_mod_config.xml, item_mod_config_node.xml, ModConfigAdapter) on the config.json of
 * the mod: the template's schema (src/mod/Config.h of the Android mod template) gives the titles "Version" (read only),
 * "Enabled" and "Message" and their descriptions, in English only, as the mod writes them.
 */
function modConfigPage(lang) {
  const FIELDS = [
    { key: 'version', title: 'Version', value: '1', readOnly: true },
    { key: 'enabled', title: 'Enabled', description: 'Turns clange_me behavior on or off.', value: true },
    { key: 'message', title: 'Message', description: 'Message written when the mod is enabled.', value: FIRST_MOD.message },
  ];
  const menu = `<div style="width:32dp;height:32dp;padding:6dp;display:flex">${icon('ic_more_vert', 20, C('text_secondary'))}</div>`;
  const row = (f) => {
    let control;
    if (f.readOnly) control = `<div style="font-size:13sp;color:${C('text_secondary')}">${esc(f.value)}</div>`;
    else if (f.value === true) control = `${materialSwitch(true)}${menu}`;
    else control = `<div data-shot="field-${f.key}" style="min-width:160dp;min-height:36dp;padding:4dp 12dp;border-radius:8dp;background:${C('surface')};border:1dp solid ${C('divider')};display:flex;align-items:center;font-size:13sp;color:${C('on_surface')};white-space:nowrap">${esc(f.value)}</div>${menu}`;
    return `<div data-shot="row-${f.key}" style="display:flex;align-items:center;min-height:56dp;padding:8dp 4dp">
      <div style="flex:1;min-width:0"><div style="font-size:15sp;font-weight:700;line-height:1.2;color:${C('on_surface')}">${esc(f.title)}</div>
        ${f.description ? `<div class="caption" style="margin-top:2dp;font-size:12sp;line-height:1.2">${esc(f.description)}</div>` : ''}
        <div style="margin-top:3dp;font-size:11sp;font-weight:700;line-height:1.2;color:${C('accent_text')}">${esc(f.key)}</div></div>
      <div style="margin-left:14dp;display:flex;align-items:center">${control}</div></div>`;
  };
  return `<div class="page" style="padding:15dp 20dp 24dp;display:flex;flex-direction:column">
  <div style="display:flex;align-items:center">
    <div style="flex:1;margin-right:12dp;font-size:22sp;font-weight:700;line-height:1.326;color:${hex(ACCENT)};white-space:nowrap">${esc(str(lang, 'mod_config_title_format', FIRST_MOD.name))}</div>
    <div data-shot="save" style="height:36dp;padding:0 22dp;border-radius:8dp;background:${hex(ACCENT)};color:#fff;font-size:13sp;font-weight:700;display:flex;align-items:center">${esc(str(lang, 'save'))}</div>
  </div>
  <div style="margin-top:14dp">${FIELDS.map(row).join('')}</div>
</div>`;
}
function modConfigScreen(lang) {
  return { html: documentHtml(shell(lang, null, modConfigPage(lang))) };
}

// ---------------------------------------------------------------------------------------------------------------------
// The pictures

const labels = (name) => {
  const LABELS = JSON.parse(readFileSync(path.join(here, 'labels.json'), 'utf8'));
  const l = LABELS.find((x) => x.name === name);
  if (!l) throw new Error(`No labels for ${name} in labels.json`);
  return l;
};

const SHOTS = [
  {
    name: 'add-ons-android-01-import',
    section: 'play',
    screen: (lang) => contentScreen(lang, { counts: { worlds: 0, resource: 0, behavior: 0 }, popup: true }),
    notes: (r, l) => [
      { kind: 'box', target: r('import') },
      { kind: 'arrow', side: 'right', target: r('import-here'), label: l.labels.here },
    ],
  },
  {
    name: 'add-ons-android-02-packs',
    section: 'play',
    screen: (lang) => contentScreen(lang, { counts: { worlds: 0, resource: 1, behavior: 1 } }),
    notes: (r, l) => [
      { kind: 'focus', target: r('card-resource') },
      { kind: 'focus', target: r('card-behavior') },
      { kind: 'arrow', side: 'bottom', target: r('card-behavior'), label: l.labels.packs },
    ],
  },
  {
    name: 'worlds-android-01-import',
    section: 'play',
    screen: (lang) => contentScreen(lang, { counts: { worlds: 0, resource: 0, behavior: 0 }, popup: true }),
    notes: (r, l) => [
      { kind: 'box', target: r('import') },
      { kind: 'arrow', side: 'right', target: r('import-here'), label: l.labels.here },
    ],
  },
  {
    name: 'worlds-android-02-worlds',
    section: 'play',
    screen: (lang) => contentScreen(lang, { counts: { worlds: 1, resource: 0, behavior: 0 } }),
    notes: (r, l) => [
      { kind: 'box', target: r('card-worlds') },
      { kind: 'arrow', side: 'bottom', target: r('card-worlds'), label: l.labels.worlds },
    ],
  },
  {
    name: 'modpacks-android-01-category',
    section: 'play',
    screen: categoryScreen,
    notes: (r, l) => [
      { kind: 'box', target: r('chip-modpacks') },
      { kind: 'arrow', side: 'right', target: r('chip-modpacks'), label: l.labels.modpacks },
    ],
  },
  {
    name: 'modpacks-android-02-new-instance',
    section: 'play',
    screen: newInstanceScreen,
    notes: (r, l) => [
      { kind: 'box', target: r('primary') },
      { kind: 'arrow', side: 'right', target: r('primary'), label: l.labels.new },
    ],
  },
  {
    name: 'export-modpack-android-01-management',
    section: 'develop',
    screen: managementScreen,
    notes: (r, l) => [
      { kind: 'box', target: r('tab-management') },
      { kind: 'arrow', side: 'right', target: r('export'), label: l.labels.export },
    ],
  },
  {
    name: 'export-modpack-android-02-preview',
    section: 'develop',
    screen: exportScreen,
    notes: (r, l) => [
      { kind: 'callout', n: 1, side: 'left', target: r('items'), label: l.labels.items },
      { kind: 'arrow', side: 'right', target: r('export'), label: l.labels.export },
    ],
  },
  {
    name: 'get-started-android-02-splash',
    section: 'play',
    screen: splashScreen,
    notes: (r, l) => [
      { kind: 'box', target: r('opening') },
      { kind: 'arrow', side: 'bottom', target: r('opening'), label: l.labels.opening },
    ],
  },
  {
    name: 'modpacks-android-03-sign-in',
    section: 'play',
    screen: downloadScreen,
    notes: (r, l) => [
      { kind: 'callout', n: 1, side: 'bottom', target: r('nav-download'), label: l.labels.download },
      { kind: 'box', target: r('sign-in') },
      { kind: 'arrow', side: 'right', target: r('sign-in'), label: l.labels.signIn },
    ],
  },
  {
    name: 'modpacks-android-04-import',
    section: 'play',
    screen: (lang) => importScreen(lang, 'modpack'),
    notes: (r, l) => [
      { kind: 'box', target: r('positive') },
      { kind: 'arrow', side: 'right', target: r('positive'), label: l.labels.create },
    ],
  },
  {
    name: 'modpacks-android-05-choose-instance',
    section: 'play',
    screen: (lang) => importScreen(lang, 'package'),
    notes: (r, l) => [
      { kind: 'box', target: r('item') },
      { kind: 'arrow', side: 'right', target: r('item'), label: l.labels.instance },
    ],
  },
  {
    name: 'modpacks-android-06-launch',
    section: 'play',
    screen: (lang) => launchScreen(lang, {
      instance: DATA.modpackInstance, loader: true, mods: DATA.modpackMods, counts: { worlds: 1, resource: 1, skins: 0 },
    }),
    notes: (r, l) => [
      { kind: 'box', target: r('instance') },
      { kind: 'callout', n: 1, side: 'bottom', target: r('instance'), label: l.labels.instance },
      { kind: 'arrow', side: 'top', target: r('launch'), label: l.labels.launch },
      { kind: 'callout', n: 2, side: 'right', target: r('manage'), label: l.labels.manage },
    ],
  },
  {
    name: 'worlds-android-03-list',
    section: 'play',
    screen: worldsScreen,
    notes: (r, l) => [
      { kind: 'box', target: r('more') },
      { kind: 'arrow', side: 'right', target: r('more'), label: l.labels.more },
      { kind: 'callout', n: 1, side: 'bottom', target: r('edit'), label: l.labels.edit },
      { kind: 'arrow', side: 'right', target: r('flat'), label: l.labels.flat },
    ],
  },
  {
    name: 'worlds-android-04-actions',
    section: 'play',
    screen: worldActionsScreen,
    notes: (r, l) => [
      { kind: 'box', target: r('tile-backup') },
      { kind: 'callout', n: 1, side: 'right', target: r('tile-backup'), label: l.labels.backup },
      { kind: 'box', target: r('tile-export') },
      { kind: 'callout', n: 2, side: 'top', target: r('tile-export'), label: l.labels.export },
    ],
  },
  {
    name: 'export-modpack-android-03-isolation',
    section: 'develop',
    screen: isolationScreen,
    notes: (r, l) => [
      { kind: 'box', target: r('tab-launch') },
      { kind: 'box', target: r('isolation') },
      { kind: 'arrow', side: 'right', target: r('isolation-switch'), label: l.labels.isolation },
    ],
  },
  {
    name: 'export-modpack-android-04-storage',
    section: 'develop',
    screen: storageScreen,
    notes: (r, l) => [
      { kind: 'box', target: r('storage') },
      { kind: 'arrow', side: 'right', target: r('storage-internal'), label: l.labels.storage },
    ],
  },
  {
    name: 'first-android-mod-08-listed',
    section: 'develop',
    screen: modsScreen,
    notes: (r, l) => [
      { kind: 'box', target: r('mod') },
      { kind: 'arrow', side: 'bottom', target: r('mod-version'), label: l.labels.listed },
    ],
  },
  {
    name: 'first-android-mod-09-config',
    section: 'develop',
    screen: modConfigScreen,
    notes: (r, l) => [
      { kind: 'box', target: r('field-message') },
      { kind: 'callout', n: 1, side: 'bottom', target: r('field-message'), label: l.labels.message },
      { kind: 'arrow', side: 'right', target: r('save'), label: l.labels.save },
    ],
  },
  {
    // The modpack exported in export-modpack-android-02-preview (name "Minecraft", version 1.0.0, made on Minecraft
    // 1.26.60.5 with LeviLamina 26.60.13), opened again with LeviLauncher to test it.
    name: 'export-modpack-android-05-import',
    section: 'develop',
    screen: (lang) => importScreen(lang, 'modpack', { title: `${DATA.instance} 1.0.0`, game: DATA.game, loader: DATA.leviLamina }),
    notes: (r, l) => [
      { kind: 'box', target: r('positive') },
      { kind: 'arrow', side: 'right', target: r('positive'), label: l.labels.create },
    ],
  },
];

const FONT_FILES = {
  'misans.ttf': path.join(RES, 'font/misans.ttf'),
  'Roboto-Regular.ttf': path.join(FONTS, 'Roboto-Regular.ttf'),
  'Roboto-Medium.ttf': path.join(FONTS, 'Roboto-Medium.ttf'),
  'Roboto-Bold.ttf': path.join(FONTS, 'Roboto-Bold.ttf'),
  'DroidSansMono.ttf': path.join(FONTS, 'DroidSansMono.ttf'),
  'NotoSansSC-Medium.otf': path.join(FONTS, 'NotoSansSC-Medium.otf'),
  'NotoSansSC-Bold.otf': path.join(FONTS, 'NotoSansSC-Bold.otf'),
};

async function render(browser, shot, lang, fontkit) {
  const screen = shot.screen(lang);
  const context = await browser.newContext({ viewport: SCREEN, deviceScaleFactor: 2, locale: lang === 'en' ? 'en-US' : 'zh-CN' });
  await context.route('http://levimc-shots.fonts/**', (route) =>
    route.fulfill({ body: readFileSync(FONT_FILES[path.basename(new URL(route.request().url()).pathname)]), headers: { 'content-type': 'font/ttf' } }),
  );
  await context.route('http://levimc-shots.res/**', (route) =>
    route.fulfill({ body: readFileSync(path.join(RES, new URL(route.request().url()).pathname)), headers: { 'content-type': 'image/png' } }),
  );
  const page = await context.newPage();
  try {
    await page.setContent(screen.html, { waitUntil: 'load' });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all([...document.images].map((i) => i.decode()));
    });
    await centerNavbar(page);
    if (screen.layout) await screen.layout(page);
    assertDesensitized(await page.evaluate(() => document.body.innerText));
    const targets = await page.evaluate(() =>
      Object.fromEntries([...document.querySelectorAll('[data-shot]')].map((e) => {
        const b = e.getBoundingClientRect();
        return [/** @type {HTMLElement} */ (e).dataset.shot, { x: b.left, y: b.top, width: b.width, height: b.height }];
      })),
    );
    let drawn = '';
    const svg = await domToSvg(page, {
      fontkit,
      fonts: {
        MiSans: { 500: FONT_FILES['misans.ttf'] },
        Roboto: { 400: FONT_FILES['Roboto-Regular.ttf'], 500: FONT_FILES['Roboto-Medium.ttf'], 700: FONT_FILES['Roboto-Bold.ttf'] },
        'Droid Sans Mono': { 400: FONT_FILES['DroidSansMono.ttf'] },
        'Noto Sans SC': { 500: FONT_FILES['NotoSansSC-Medium.otf'], 700: FONT_FILES['NotoSansSC-Bold.otf'] },
      },
      prefix: 'llm-',
      onWarning: (m) => console.warn(`  ${shot.name} (${lang}): ${m}`),
      onText: (t) => (drawn = t),
    });
    assertDesensitized(drawn);
    const file = path.join(CAPTURES, 'screens', lang, `${shot.name}.svg`);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, svg);
    writeFileSync(path.join(CAPTURES, 'screens', lang, `${shot.name}.png`), await page.screenshot());
    const round = (r) => ({ x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) });
    return { file, targets: Object.fromEntries(Object.entries(targets).map(([k, r]) => [k, round(r)])) };
  } finally {
    await context.close();
  }
}

async function main() {
  for (const [name, file] of Object.entries(FONT_FILES)) if (!existsSync(file)) throw new Error(`${name} is not found: ${file}`);
  const fontkit = createRequire(path.join(FONTKIT, 'package.json'))('fontkit');
  const { chromium } = await import(path.join(repoRoot, 'node_modules/playwright/index.mjs'));
  const browser = await chromium.launch();
  const specs = [];
  try {
    for (const shot of SHOTS) {
      if (only && !only.has(shot.name)) continue;
      const at = {};
      for (const lang of LANGS) {
        at[lang] = await render(browser, shot, lang, fontkit);
        console.log(`drew ${lang}/${shot.name}`);
      }
      if (screensOnly) continue;
      const r = (key) => Object.fromEntries(LANGS.map((lang) => {
        const t = at[lang].targets[key];
        if (!t) throw new Error(`${shot.name}: no target ${key}`);
        return [lang, t];
      }));
      const l = labels(shot.name);
      const spec = {
        name: shot.name,
        title: l.title,
        languages: LANGS,
        vector: Object.fromEntries(LANGS.map((lang) => [lang, at[lang].file])),
        frame: 'android',
        notes: shot.notes(r, l),
      };
      specs.push(spec);
      for (const result of await writeShots(spec, path.join(tutorials, 'pages', shot.section, 'images'), { baseDir: here })) {
        console.log(`${result.changed ? 'wrote    ' : 'unchanged'} ${path.relative(tutorials, result.file)}`);
      }
    }
  } finally {
    await browser.close();
  }
  writeFileSync(path.join(CAPTURES, 'shots.json'), `${JSON.stringify(specs, null, 2)}\n`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
