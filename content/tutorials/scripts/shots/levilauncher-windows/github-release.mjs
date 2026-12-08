// The pictures of step 1 of "Play Minecraft Bedrock with LeviLauncher" (pages/play/get-started.md): the GitHub page of
// a release of LeviLauncher (RELEASE, a pre-release with the files of Windows and of macOS), as anybody sees it, signed
// out, in the light theme, drawn as a vector SVG from the live page (../dom-to-svg.mjs), once as on Windows (the
// installer LeviLauncher-amd64-installer.exe) and once as on macOS (LeviLauncher-macos-arm64-installer.dmg). See
// README.md in this folder ("The release page").
//
//   node scripts/shots/levilauncher-windows/github-release.mjs
//
// The texts of the pictures are in texts.json. LEVIMC_SHOTS_REFERENCE=<dir> also writes real captures to compare with.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertDesensitized, writeShots } from '../annotate.mjs';
import { domToSvg } from '../dom-to-svg.mjs';
import { withoutEmptyTables } from './capture.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const tutorials = path.resolve(here, '../../..');
/** The release of the pictures: the newest with both installers when they were made (a pre-release, as the page says). */
const RELEASE = 'v1.2.0-beta.5';
const URL_ = `https://github.com/LiteLDev/LeviLauncher/releases/tag/${RELEASE}`;
/**
 * A desktop browser window, tall enough for the list of files below the release's notes; the picture is cropped to
 * that list (the notes between it and the title are long).
 */
const VIEW = { width: 1280, height: 2600 };
const REFERENCE = process.env.LEVIMC_SHOTS_REFERENCE ? path.resolve(process.env.LEVIMC_SHOTS_REFERENCE) : null;
const WINDOWS_FONTS = process.env.LEVIMC_SHOTS_WINDOWS_FONTS || 'C:/Windows/Fonts';
const ARIAL = '/System/Library/Fonts/Supplemental';
/**
 * The fonts of each OS. GitHub's stacks begin with -apple-system (San Francisco: SFNS.ttf, macOS's own) and give
 * Segoe UI and Consolas on Windows. Segoe UI is used from LEVIMC_SHOTS_WINDOWS_FONTS when it is there; without it
 * (a Mac with only Office's fonts, as when these pictures were made) the stack's next fonts that Windows also has,
 * Arial (macOS's copy), stand in for it. The window is given the faces by name, which dom-to-svg then reads.
 * @param {string} platform
 * @returns {{ sans: Record<number, string>, mono: Record<number, string> }}
 */
function facesOf(platform) {
  if (platform === 'macos') {
    return { sans: { 400: '/System/Library/Fonts/SFNS.ttf' }, mono: { 400: '/System/Library/Fonts/SFNSMono.ttf' } };
  }
  const mono = { 400: path.join(WINDOWS_FONTS, 'consola.ttf'), 700: path.join(WINDOWS_FONTS, 'consolab.ttf') };
  if (!existsSync(mono[400])) {
    mono[400] = path.join(WINDOWS_FONTS, 'Consola.ttf');
    mono[700] = path.join(WINDOWS_FONTS, 'Consolab.ttf');
  }
  const segoe = path.join(WINDOWS_FONTS, 'segoeui.ttf');
  /** @type {Record<number, string>} */
  const sans = existsSync(segoe)
    ? { 400: segoe, 500: path.join(WINDOWS_FONTS, 'seguisb.ttf'), 600: path.join(WINDOWS_FONTS, 'seguisb.ttf'), 700: path.join(WINDOWS_FONTS, 'segoeuib.ttf') }
    : { 400: path.join(ARIAL, 'Arial.ttf'), 700: path.join(ARIAL, 'Arial Bold.ttf') };
  return { sans, mono };
}

/** The asset of each picture, and its name, section and texts (texts.json). */
const SHOTS = [
  { name: 'get-started-01-releases', platform: 'windows', asset: 'LeviLauncher-amd64-installer.exe' },
  { name: 'get-started-macos-01-releases', platform: 'macos', asset: 'LeviLauncher-macos-arm64-installer.dmg' },
];

function loadFontkit() {
  const dir = process.env.LEVIMC_FONTKIT_DIR || process.cwd();
  return createRequire(path.join(dir, 'noop.js'))('fontkit');
}

async function main() {
  const texts = JSON.parse(readFileSync(path.join(here, 'texts.json'), 'utf8'));
  const fontkit = loadFontkit();
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  const specs = [];
  try {
    for (const shot of SHOTS) {
      const faces = facesOf(shot.platform);
      for (const f of [...Object.values(faces.sans), ...Object.values(faces.mono)]) {
        if (!existsSync(f)) throw new Error(`${f} is not found: set LEVIMC_SHOTS_WINDOWS_FONTS.`);
      }
      const open = async (scale) => {
        const context = await browser.newContext({
          viewport: VIEW, deviceScaleFactor: scale, colorScheme: 'light', reducedMotion: 'reduce', locale: 'en-US',
          timezoneId: 'UTC', bypassCSP: true, // GitHub's Content-Security-Policy would refuse the fonts served below
        });
        const files = {};
        for (const [kind, weights] of Object.entries(faces)) for (const [w, f] of Object.entries(weights)) files[`${kind}-${w}`] = f;
        await context.route('https://levimc-shots.fonts/**', (route) =>
          // Without their empty tables: Chromium refuses the copies of Consolas of Office for Mac otherwise.
          route.fulfill({ body: withoutEmptyTables(readFileSync(files[path.basename(new URL(route.request().url()).pathname)])), headers: { 'content-type': 'font/ttf' } }),
        );
        await context.addInitScript((weights) => {
          const face = (family, kind) => Object.keys(weights[kind]).map((w) => `@font-face{font-family:"${family}";src:url(https://levimc-shots.fonts/${kind}-${w});font-weight:${Object.keys(weights[kind]).length === 1 ? '100 900' : w}}`).join('');
          const style = document.createElement('style');
          const sans = '"LeviMC Sans",sans-serif';
          // The header's stack is "Mona Sans, MonaSansFallback, -apple-system, system-ui, …": MonaSansFallback is given
          // the sans face of the OS, so that the stack stops there when Mona Sans is not loaded; "Mona Sans Mono,
          // monospace" (the key of the search box) the monospace face of the OS.
          style.textContent = face('LeviMC Sans', 'sans') + face('MonaSansFallback', 'sans') + face('LeviMC Mono', 'mono') + face('Mona Sans Mono', 'mono') +
            `:root{--fontStack-system:${sans} !important;--fontStack-sansSerif:${sans} !important;--fontStack-sansSerifDisplay:${sans} !important;` +
            '--fontStack-monospace:"LeviMC Mono",monospace !important}body{font-family:var(--fontStack-sansSerif) !important}';
          document.addEventListener('DOMContentLoaded', () => document.head.append(style));
        }, faces);
        const page = await context.newPage();
        // GitHub's own web fonts (Mona Sans), kept for the outlines of their glyphs.
        const webFonts = [];
        page.on('response', async (response) => {
          if (response.request().resourceType() !== 'font' || response.url().startsWith('https://levimc-shots.fonts/')) return;
          const file = path.join(os.tmpdir(), 'levimc-shots-webfonts', path.basename(new URL(response.url()).pathname));
          mkdirSync(path.dirname(file), { recursive: true });
          writeFileSync(file, await response.body());
          webFonts.push(file);
        });
        await page.goto(URL_, { waitUntil: 'load' });
        await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
        // The list of the files is loaded after the page.
        await page.getByRole('link', { name: shot.asset }).first().waitFor({ timeout: 30000 });
        // Every face loaded, whether or not the part of the page in view uses it yet.
        await page.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load().catch(() => {}))); await document.fonts.ready; });
        await page.mouse.move(VIEW.width - 1, VIEW.height - 1);
        await page.waitForTimeout(1500);
        return { context, page, webFonts };
      };
      const { context, page, webFonts } = await open(2);
      const round = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v * 100) / 100]));
      // The row of the asset (the list item around its link), the label "Pre-release", and the box of the files.
      const row = round(await page.getByRole('link', { name: shot.asset }).first().evaluate((a) => {
        const li = a.closest('li');
        if (!li) throw new Error('No row of the asset.');
        const r = li.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      }));
      const assets = await page.getByRole('link', { name: shot.asset }).first().evaluate((a) => {
        const box = a.closest('details') || a.closest('.Box');
        if (!box) throw new Error('No box of the files.');
        const r = box.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      });
      // The crop: the list of files, with a margin.
      if (assets.y + assets.height + 16 > VIEW.height) throw new Error('The list of files is below the window: make VIEW taller.');
      const crop = round({ x: assets.x - 16, y: assets.y - 16, width: assets.width + 32, height: assets.height + 32 });
      const rel = (r) => round({ x: r.x - crop.x, y: r.y - crop.y, width: r.width, height: r.height });
      // GitHub's sticky bars blur what is behind them (backdrop-filter): dom-to-svg draws each blur from a copy of the
      // page behind it, and the nested copies of three of them make an SVG that Chromium does not finish drawing. Nothing
      // is behind them at the top of the page (and none is in the picture's crop), so they are drawn without the blur.
      await page.addStyleTag({ content: '*, *::before, *::after { backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }' });
      let drawn = '';
      const warnings = [];
      const fonts = { 'LeviMC Sans': faces.sans, MonaSansFallback: faces.sans, 'LeviMC Mono': faces.mono, 'Mona Sans Mono': faces.mono };
      for (const file of webFonts) {
        const f = fontkit.create(readFileSync(file));
        fonts[f.familyName] = { ...fonts[f.familyName], [f.variationAxes?.wght ? 400 : Number(f['OS/2']?.usWeightClass ?? 400)]: file };
        if (f.familyName === 'Mona Sans') fonts['Mona Sans VF'] = fonts[f.familyName];
      }
      const svg = await domToSvg(page, { fontkit, fonts, prefix: 'gh-', onText: (t) => (drawn = t), onWarning: (w) => warnings.push(w) });
      for (const w of warnings) console.warn(`  ${shot.name}: ${w}`);
      assertDesensitized(drawn);
      const screen = path.join(here, 'screens', `${shot.name}.svg`);
      mkdirSync(path.dirname(screen), { recursive: true });
      writeFileSync(screen, svg);
      if (REFERENCE) {
        mkdirSync(REFERENCE, { recursive: true });
        writeFileSync(path.join(REFERENCE, `${shot.name}@2x.png`), await page.screenshot());
      }
      await context.close();
      const text = texts[shot.name];
      if (!text) throw new Error(`${shot.name} has no texts in texts.json.`);
      const spec = {
        name: shot.name,
        title: text.title,
        vector: `screens/${shot.name}.svg`,
        crop,
        frame: 'windows',
        out: '../../../pages/play/images',
        notes: [
          { kind: 'box', target: rel(row) },
          { kind: 'callout', n: 1, side: 'left', target: rel(row), label: text.labels.badge },
          { kind: 'arrow', side: 'right', target: rel(row), label: text.labels.asset }, // to the row's end: across nothing
        ],
      };
      specs.push(spec);
      for (const result of await writeShots(spec, path.join(tutorials, 'pages/play/images'), { baseDir: here })) {
        console.log(`${result.changed ? 'wrote    ' : 'unchanged'} ${path.relative(tutorials, result.file)}`);
      }
    }
    writeFileSync(path.join(here, 'github-release.json'), `${JSON.stringify(specs, null, 2)}\n`);
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
