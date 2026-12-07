// The picture of the tutorial "Your first LeviLamina mod" (pages/develop/first-levilamina-mod.md): the GitHub page of
// LiteLDev/levilamina-mod-template, as anybody sees it, signed out, in the light theme, drawn as a vector SVG from the
// live page (../dom-to-svg.mjs). See README.md in this folder.
//
//   node scripts/shots/levilamina-mod-template/capture.mjs
//
// LEVIMC_SHOTS_REFERENCE=<dir> also writes a real capture of the same view, to compare with (never committed).
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertDesensitized, writeShots } from '../annotate.mjs';
import { domToSvg } from '../dom-to-svg.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const tutorials = path.resolve(here, '../../..');
const URL_ = 'https://github.com/LiteLDev/levilamina-mod-template';
/** The first picture of the tutorial first-levilamina-mod (SHOTS.md: <topic>-<nn>-<what>). */
const NAME = 'first-levilamina-mod-01-template';
/** The top of the page at the width of a desktop browser: the repository's header, its buttons, and its branch bar. */
const VIEW = { width: 1280, height: 300 };
const REFERENCE = process.env.LEVIMC_SHOTS_REFERENCE ? path.resolve(process.env.LEVIMC_SHOTS_REFERENCE) : null;
/**
 * The page is drawn as on Windows, where the tutorial is followed: GitHub's font stacks start with fonts of macOS
 * (-apple-system) and give Segoe UI and Consolas on Windows. Their files come from the fonts of Windows
 * (LEVIMC_SHOTS_WINDOWS_FONTS on another OS; they are not part of the repository).
 */
const WINDOWS_FONTS = process.env.LEVIMC_SHOTS_WINDOWS_FONTS || 'C:/Windows/Fonts';
// Windows has no Segoe UI of weight 500: DirectWrite gives Semibold for it, as here.
const SEGOE = { 300: 'segoeuisl.ttf', 400: 'segoeui.ttf', 500: 'seguisb.ttf', 600: 'seguisb.ttf', 700: 'segoeuib.ttf' };
const FACES = {
  'Segoe UI': SEGOE,
  // The header's stack is "Mona Sans, MonaSansFallback, -apple-system, system-ui, …": Mona Sans is not loaded for a
  // visitor, and system-ui is Segoe UI on Windows; MonaSansFallback is given it, so that the stack stops there.
  MonaSansFallback: SEGOE,
  Consolas: { 400: 'consola.ttf', 700: 'consolab.ttf' },
  // "Mona Sans Mono, monospace" (the key of the search box): monospace is Consolas on Windows.
  'Mona Sans Mono': { 400: 'consola.ttf', 700: 'consolab.ttf' },
};
/** fontkit, to read the fonts; LEVIMC_FONTKIT_DIR names a folder where it is installed (npm i fontkit@2.0.4). */
function loadFontkit() {
  const dir = process.env.LEVIMC_FONTKIT_DIR || process.cwd();
  return createRequire(path.join(dir, 'noop.js'))('fontkit');
}

const L = (en, zhHans, zhHant) => ({ en, 'zh-Hans': zhHans, 'zh-Hant': zhHant });

async function main() {
  for (const files of Object.values(FACES)) {
    for (const f of Object.values(files)) {
      if (!existsSync(path.join(WINDOWS_FONTS, f))) throw new Error(`${f} is not in ${WINDOWS_FONTS}: set LEVIMC_SHOTS_WINDOWS_FONTS.`);
    }
  }
  const fontkit = loadFontkit();
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  const tmp = path.join(os.tmpdir(), 'levimc-shots-webfonts');
  mkdirSync(tmp, { recursive: true });
  try {
    const open = async (scale) => {
      // A fresh browser: nobody is signed in.
      const context = await browser.newContext({
        viewport: VIEW, deviceScaleFactor: scale, colorScheme: 'light', reducedMotion: 'reduce', locale: 'en-US', timezoneId: 'UTC',
        bypassCSP: true, // GitHub's Content-Security-Policy would refuse the fonts of Windows served below
      });
      await context.route('https://levimc-shots.fonts/**', (route) =>
        route.fulfill({ body: readFileSync(path.join(WINDOWS_FONTS, path.basename(new URL(route.request().url()).pathname))), headers: { 'content-type': 'font/ttf' } }),
      );
      await context.addInitScript((faces) => {
        const style = document.createElement('style');
        const sans = '"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif,"Segoe UI Emoji"';
        style.textContent =
          Object.entries(faces)
            .flatMap(([family, files]) => Object.entries(files).map(([w, f]) => `@font-face{font-family:"${family}";src:url(https://levimc-shots.fonts/${f});font-weight:${w}}`))
            .join('') +
          `:root{--fontStack-system:${sans} !important;--fontStack-sansSerif:${sans} !important;--fontStack-sansSerifDisplay:${sans} !important;` +
          '--fontStack-monospace:Consolas,"Liberation Mono",monospace !important}';
        document.addEventListener('DOMContentLoaded', () => document.head.append(style));
      }, FACES);
      const page = await context.newPage();
      // The web fonts of the page (Mona Sans), kept for the outlines of their glyphs.
      const webFonts = [];
      page.on('response', async (response) => {
        if (response.request().resourceType() !== 'font' || response.url().startsWith('https://levimc-shots.fonts/')) return;
        const file = path.join(tmp, path.basename(new URL(response.url()).pathname));
        writeFileSync(file, await response.body());
        webFonts.push(file);
      });
      await page.goto(URL_, { waitUntil: 'load' });
      await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {}); // GitHub may keep a connection open
      await page.evaluate(() => document.fonts.ready);
      await page.mouse.move(VIEW.width - 1, VIEW.height - 1);
      await page.waitForTimeout(1500);
      return { context, page, webFonts };
    };
    const { context, page, webFonts } = await open(2);
    const fonts = Object.fromEntries(
      Object.entries(FACES).map(([family, files]) => [family, Object.fromEntries(Object.entries(files).map(([w, f]) => [w, path.join(WINDOWS_FONTS, f)]))]),
    );
    for (const file of webFonts) {
      const f = fontkit.create(readFileSync(file));
      const family = f.familyName;
      fonts[family] = { ...fonts[family], [f.variationAxes?.wght ? 400 : Number(f['OS/2']?.usWeightClass ?? 400)]: file };
      // GitHub names its variable Mona Sans "Mona Sans" and "Mona Sans VF".
      if (family === 'Mona Sans') fonts['Mona Sans VF'] = fonts[family];
    }
    const box = async (locator) => {
      const b = await locator.first().boundingBox();
      if (!b) throw new Error(`Nothing to point at: ${locator}`);
      return b;
    };
    const round = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v * 100) / 100]));
    /** The element whose own text is `text`, the lowest on the view (the repository's title, not the breadcrumb). */
    const byText = async (text) => {
      const r = await page.evaluate((t) => {
        const found = [...document.querySelectorAll('a, strong, button, span')]
          .filter((el) => el.textContent.trim() === t && el.getClientRects().length)
          .map((el) => el.getBoundingClientRect())
          .filter((b) => b.width > 0 && b.bottom < innerHeight)
          .sort((a, b) => b.top - a.top);
        return found[0] ? { x: found[0].x, y: found[0].y, width: found[0].width, height: found[0].height } : null;
      }, text);
      if (!r) throw new Error(`Nothing says "${text}".`);
      return r;
    };
    const targets = {
      signIn: round(await box(page.getByRole('link', { name: 'Sign in', exact: true }))),
      // Where "Use this template" is for a signed-in user: before Notifications, Fork and Star.
      actions: round(
        await page.evaluate(() => {
          // The list of the buttons Notifications, Fork and Star.
          const n = [...document.querySelectorAll('a, button, span')].find((el) => el.textContent.trim() === 'Notifications');
          const b = n?.closest('ul')?.getBoundingClientRect();
          if (!b) throw new Error('No list of the buttons of the repository.');
          return { x: b.x, y: b.y, width: b.width, height: b.height };
        }),
      ),
      title: round(await byText('levilamina-mod-template')),
    };
    let drawn = '';
    const warnings = [];
    const svg = await domToSvg(page, { fontkit, fonts, prefix: 'gh-', onText: (t) => (drawn = t), onWarning: (w) => warnings.push(w) });
    for (const w of warnings) console.warn(`  ${w}`);
    assertDesensitized(drawn);
    const screen = path.join(here, 'screens', `${NAME}.svg`);
    mkdirSync(path.dirname(screen), { recursive: true });
    writeFileSync(screen, svg);
    if (REFERENCE) {
      mkdirSync(REFERENCE, { recursive: true });
      writeFileSync(path.join(REFERENCE, `${NAME}@2x.png`), await page.screenshot());
      const one = await open(1);
      writeFileSync(path.join(REFERENCE, `${NAME}@1x.png`), await one.page.screenshot());
      await one.context.close();
    }
    await context.close();
    const spec = {
      name: NAME,
      title: L(
        'The GitHub page of LiteLDev/levilamina-mod-template, signed out: "Sign in" at the top right; signed in, "Use this template" is next to "Notifications", "Fork" and "Star".',
        'LiteLDev/levilamina-mod-template 的 GitHub 页面（未登录）：右上角是“Sign in”；登录后，“Use this template”按钮在“Notifications”“Fork”“Star”旁边。',
        'LiteLDev/levilamina-mod-template 的 GitHub 頁面（未登入）：右上角是「Sign in」；登入後，「Use this template」按鈕在「Notifications」「Fork」「Star」旁邊。',
      ),
      vector: `screens/${NAME}.svg`,
      frame: 'windows',
      out: '../../../pages/develop/images',
      notes: [
        { kind: 'box', target: targets.title },
        { kind: 'arrow', side: 'top', target: targets.signIn, label: L('Sign in first', '先登录', '先登入') },
        { kind: 'box', target: targets.actions },
        {
          kind: 'callout', n: 1, side: 'bottom', target: targets.actions,
          label: L(
            'Signed in, "Use this template" appears here, before these buttons: choose "Create a new repository".',
            '登录后，这些按钮前面会出现“Use this template”：选择“Create a new repository”。',
            '登入後，這些按鈕前面會出現「Use this template」：選擇「Create a new repository」。',
          ),
        },
      ],
    };
    writeFileSync(path.join(here, 'shots.json'), `${JSON.stringify(spec, null, 2)}\n`);
    for (const result of await writeShots(spec, path.join(tutorials, 'pages/develop/images'), { baseDir: here })) {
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
