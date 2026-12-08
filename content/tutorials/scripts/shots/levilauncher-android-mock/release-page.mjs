// The picture of step 1 of play/get-started (Android): the release of LeviLauncher for Android on GitHub, its Assets
// list with the "-release.apk" file, as the browser of a phone shows it to anybody (signed out), drawn as a vector
// SVG from the live page (../dom-to-svg.mjs). Unlike the other screens of this folder, this one is captured, not
// reconstructed. See README.md in this folder.
//
//   node scripts/shots/levilauncher-android-mock/release-page.mjs [--fonts <dir>] [--fontkit <dir>] [--captures <dir>]
//
// The release is pinned (TAG), and the clock of the page is fixed (NOW), so that a rerun gives the same picture.
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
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
const FONTS = path.resolve(arg('--fonts', path.join(TMP, 'fonts')));
const FONTKIT = path.resolve(arg('--fontkit', path.join(TMP, 'tools')));
const CAPTURES = path.resolve(arg('--captures', path.join(TMP, 'android-mock-captures')));

const NAME = 'get-started-android-01-apk';
/** The newest release when the picture was made; the page names its file "LeviLauncher-v….apk" (-release.apk). */
const TAG = 'v1.7.2';
const URL_ = `https://github.com/LiteLDev/LeviLauncher-Android/releases/tag/${TAG}`;
/** "5 days ago" and the like are relative to the clock of the page: fixed, so that they stay the same. */
const NOW = '2026-12-08T00:00:00Z';
/** The screen of the other Android pictures (../levilauncher-android: 2400 × 1080 at 420 dpi drawn as 960 × 432). */
const VIEW = { width: 960, height: 432 };
const LANGS = ['en', 'zh-Hans', 'zh-Hant'];
/** Chrome for Android: GitHub lays the page out for a touch screen. */
const USER_AGENT = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
/**
 * Android's fonts: GitHub's stacks (-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial,
 * sans-serif) reach Helvetica and Arial, which Android's fonts.xml aliases to sans-serif, Roboto; its monospace stack
 * ends in monospace, Droid Sans Mono. Roboto has no 600: the page's semibold takes 700, as CSS font matching does.
 */
const FACES = {
  Roboto: { 400: 'Roboto-Regular.ttf', 500: 'Roboto-Medium.ttf', 700: 'Roboto-Bold.ttf' },
  'Droid Sans Mono': { 400: 'DroidSansMono.ttf' },
};

async function main() {
  for (const files of Object.values(FACES)) {
    for (const f of Object.values(files)) if (!existsSync(path.join(FONTS, f))) throw new Error(`${f} is not in ${FONTS}`);
  }
  const fontkit = createRequire(path.join(FONTKIT, 'package.json'))('fontkit');
  const { chromium } = await import(path.join(repoRoot, 'node_modules/playwright/index.mjs'));
  const browser = await chromium.launch();
  const tmp = path.join(TMP, 'release-page-webfonts');
  mkdirSync(tmp, { recursive: true });
  try {
    // A fresh browser: nobody is signed in.
    const context = await browser.newContext({
      viewport: VIEW, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: USER_AGENT,
      colorScheme: 'light', reducedMotion: 'reduce', locale: 'en-US', timezoneId: 'UTC',
      bypassCSP: true, // GitHub's Content-Security-Policy would refuse the fonts served below
    });
    await context.route('https://levimc-shots.fonts/**', (route) =>
      route.fulfill({ body: readFileSync(path.join(FONTS, path.basename(new URL(route.request().url()).pathname))), headers: { 'content-type': 'font/ttf' } }),
    );
    await context.addInitScript((faces) => {
      const style = document.createElement('style');
      const sans = 'Roboto,sans-serif';
      style.textContent =
        Object.entries(faces)
          .flatMap(([family, files]) => Object.entries(files).map(([w, f]) => `@font-face{font-family:"${family}";src:url(https://levimc-shots.fonts/${f});font-weight:${w}}`))
          .join('') +
        `:root{--fontStack-system:${sans} !important;--fontStack-sansSerif:${sans} !important;--fontStack-sansSerifDisplay:${sans} !important;` +
        '--fontStack-monospace:"Droid Sans Mono",monospace !important}body{font-family:Roboto,sans-serif}';
      document.addEventListener('DOMContentLoaded', () => document.head.append(style));
    }, FACES);
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date(NOW));
    // The web fonts of the page (Mona Sans), kept for the outlines of their glyphs.
    const webFonts = [];
    page.on('response', async (response) => {
      if (response.request().resourceType() !== 'font' || response.url().startsWith('https://levimc-shots.fonts/')) return;
      const file = path.join(tmp, path.basename(new URL(response.url()).pathname));
      writeFileSync(file, await response.body());
      webFonts.push(file);
    });
    await page.goto(URL_, { waitUntil: 'load' });
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    // The Assets list is loaded when it comes into view: scrolled to it, then to where the list ends at the bottom of the
    // screen (the reactions below it, drawn with colour emoji, stay out of the view).
    const assets = page.locator('summary', { hasText: 'Assets' }).first();
    await assets.scrollIntoViewIfNeeded();
    const apk = page.locator('a', { hasText: /-release\.apk/ }).first();
    await apk.waitFor({ timeout: 20000 });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => {
      const link = [...document.querySelectorAll('a')].find((a) => /-release\.apk$/.test(a.textContent.trim()));
      const box = link?.closest('ul')?.getBoundingClientRect();
      if (!box) throw new Error('No list of the assets.');
      window.scrollBy(0, box.bottom - (innerHeight - 14));
    });
    await page.waitForTimeout(800);
    // The dates of the assets ("5 days ago") are drawn by <relative-time> in its shadow root, which ../dom-to-svg.mjs
    // does not walk: each is replaced by a span with the same text, styles and place.
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('relative-time')) {
        const span = document.createElement('span');
        span.textContent = (el.shadowRoot?.textContent ?? el.textContent).trim();
        el.replaceWith(span);
      }
    });
    assertDesensitized(await page.evaluate(() => document.body.innerText));
    const target = await page.evaluate(() => {
      const link = [...document.querySelectorAll('a')].find((a) => /-release\.apk$/.test(a.textContent.trim()));
      const row = link?.closest('li')?.getBoundingClientRect();
      const name = link?.getBoundingClientRect();
      const ul = link?.closest('ul');
      if (!row || !name || !ul) throw new Error('No row of the APK.');
      const list = ul.getBoundingClientRect();
      return {
        list: { x: list.x, y: list.y, width: list.width, height: list.height },
        row: { x: row.x, y: row.y, width: row.width, height: row.height },
        name: { x: name.x, y: name.y, width: name.width, height: name.height },
      };
    });
    const fonts = Object.fromEntries(
      Object.entries(FACES).map(([family, files]) => [family, Object.fromEntries(Object.entries(files).map(([w, f]) => [w, path.join(FONTS, f)]))]),
    );
    for (const file of webFonts) {
      const f = fontkit.create(readFileSync(file));
      const family = f.familyName;
      fonts[family] = { ...fonts[family], [f.variationAxes?.wght ? 400 : Number(f['OS/2']?.usWeightClass ?? 400)]: file };
      if (family === 'Mona Sans') fonts['Mona Sans VF'] = fonts[family];
    }
    let drawn = '';
    const svg = await domToSvg(page, { fontkit, fonts, prefix: 'gh-', onText: (t) => (drawn = t), onWarning: (w) => console.warn(`  ${w}`) });
    assertDesensitized(drawn);
    const screen = path.join(CAPTURES, 'screens', `${NAME}.svg`);
    mkdirSync(path.dirname(screen), { recursive: true });
    writeFileSync(screen, svg);
    writeFileSync(path.join(CAPTURES, 'screens', `${NAME}.png`), await page.screenshot());
    await context.close();

    // The picture shows the list of the assets only: above it, the notes of the release use what ../dom-to-svg.mjs does
    // not draw (list markers, underlines, the disclosure triangle of "Assets"), and below it the reactions colour emoji.
    const M = 12;
    const crop = {
      x: Math.max(0, Math.floor(target.list.x - M)),
      y: Math.floor(target.list.y - M),
      width: Math.min(VIEW.width, Math.ceil(target.list.x + target.list.width + M)) - Math.max(0, Math.floor(target.list.x - M)),
      height: Math.ceil(target.list.height + 2 * M),
    };
    if (crop.y + crop.height > VIEW.height) throw new Error('The list of the assets does not fit in the view.');
    const round = (r) => ({ x: Math.round(r.x - crop.x), y: Math.round(r.y - crop.y), width: Math.round(r.width), height: Math.round(r.height) });
    const l = JSON.parse(readFileSync(path.join(here, 'labels.json'), 'utf8')).find((x) => x.name === NAME);
    if (!l) throw new Error(`No labels for ${NAME} in labels.json`);
    const spec = {
      name: NAME,
      title: l.title,
      languages: LANGS,
      vector: screen,
      crop,
      frame: 'none',
      notes: [
        { kind: 'box', target: round(target.row) },
        { kind: 'arrow', side: 'top', target: round(target.name), label: l.labels.apk },
      ],
    };
    for (const result of await writeShots(spec, path.join(tutorials, 'pages/play/images'), { baseDir: here })) {
      console.log(`${result.changed ? 'wrote    ' : 'unchanged'} ${path.relative(tutorials, result.file)}`);
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
