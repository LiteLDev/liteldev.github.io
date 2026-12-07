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
      return `<div class="tab${on ? ' on' : ''}">${icon(ic, 25, on ? C('text_primary') : C('text_secondary'))}<span>${esc(str(lang, s))}</span></div>`;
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
function contentPage(lang, counts) {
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
    <div class="btn secondary" style="height:36dp;padding:0 12dp;font-size:12sp">${icon('ic_ui_storage', 15, C('text_primary'))}<span>${esc(str(lang, 'storage_internal'))}</span></div>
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
function instanceSettings(lang) {
  const tabs = ['instance_tab_general', 'instance_tab_launch_options', 'instance_tab_loader', 'instance_tab_management']
    .map((id, i) => {
      const on = i === 3;
      return `<div ${on ? 'data-shot="tab-management"' : ''} style="min-height:32dp;padding:0 16dp;margin-right:8dp;border-radius:16dp;display:flex;align-items:center;font-size:13sp;white-space:nowrap;${on ? `background:${hex(ACCENT)};color:#fff;font-weight:700` : `color:${C('text_secondary')}`}">${esc(str(lang, id))}</div>`;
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
  <div style="margin-top:8dp">
    <div class="card" style="padding:12dp">
      ${row(str(lang, 'instance_backup_title'), str(lang, 'instance_backup_desc'), button(str(lang, 'instance_backup_button'), 'secondary'))}
      <div style="height:1dp;margin:8dp 0;background:${C('divider')}"></div>
      ${row(str(lang, 'pkg_modpack_export_title'), str(lang, 'pkg_modpack_export_desc'), button(str(lang, 'pkg_modpack_export_button'), 'secondary'), 'export')}
    </div>
    <div class="card" style="padding:12dp;margin-top:8dp">
      ${row(str(lang, 'delete'), str(lang, 'instance_delete_desc'), button(str(lang, 'delete'), 'danger'), null, C('ui_danger'))}
      <div style="margin-top:6dp;font-size:11sp;line-height:1.326;color:${C('ui_danger')}">${esc(str(lang, 'instance_delete_warning'))}</div>
    </div>
  </div>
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
