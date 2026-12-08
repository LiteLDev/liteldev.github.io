// The pictures of LeviLauncher for Windows in the tutorials, from its real interface with fake data. See README.md in
// this folder. Each picture is of a revision of LeviLauncher (REVISIONS):
//
//   v1.2.0-beta.5   play-with-mods-* (pages/play/install-mods.md), the newest release
//   main            add-ons-*, worlds-*, shaders-*, modpacks-* (pages/play/) and export-modpack-*, mix-curseforge-*
//                   (pages/develop/): LeviLauncher's main branch at MAIN_COMMIT, ahead of 1.2.0 (the Marketplace's
//                   Category filter, the class "Shaders (Arke)", one Import button, the Packages page, modpacks)
//
// It checks out LeviLauncher at the revision of the pictures asked for, starts its own UI preview (the React interface
// in Vite, every Go binding mocked by LeviLauncher's e2e fixture) with the data of this folder (fixture.js, data/),
// drives it in Chromium with Playwright in each language, checks every screen with assertDesensitized, reads the
// rectangles to point at from the live page, draws what the window shows as a vector SVG (../dom-to-svg.mjs: shapes,
// icons as paths, text as the outlines of LeviLauncher's own font; no screenshot), and writes
// screens/<lang>/<name>.svg, shots.json and pages/<section>/images/<lang>/<name>.svg.
//
//   node scripts/shots/levilauncher-windows/capture.mjs [--only <name>,...] [--lang <lang>,...]
//
// A run captures the pictures of one revision: with no --only, those of TAG; pass --only with the pictures of main
// (and LEVILAUNCHER_DIR at a checkout of MAIN_COMMIT, or none to have one made) for those.
//
// LEVIMC_SHOTS_REFERENCE=<dir> also writes, outside the repository, real captures of the same states
// (<dir>/<lang>/<name>@1x.png and @2x.png), to compare the vector screens with (see README.md): they are never part of
// the pictures.
import { spawn, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { assertDesensitized, writeShots } from '../annotate.mjs';
import { domToSvg } from '../dom-to-svg.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const tutorials = path.resolve(here, '../../..');
const REPO = 'https://github.com/LiteLDev/LeviLauncher.git';
const TAG = 'v1.2.0-beta.5';
/** The commit of LeviLauncher's main branch the pictures of `revision: 'main'` are of. */
const MAIN_COMMIT = 'e83f8c4';
/** "Today" in the pictures of main: the day data/marketplace and data/curseforge were fetched. */
const MAIN_DATE = new Date('2026-12-07T12:00:00Z');
/** The revisions of LeviLauncher the pictures are of: a tag, or a commit of the main branch. */
const REVISIONS = {
  [TAG]: { ref: TAG, checkout: `LeviLauncher-${TAG}` },
  main: { ref: 'main', commit: MAIN_COMMIT, checkout: `LeviLauncher-main-${MAIN_COMMIT}` },
};
const PORT = Number(process.env.LEVIMC_SHOTS_PORT || 5179);
const BASE = `http://127.0.0.1:${PORT}/`;
/** The languages of the pictures, and the locale of LeviLauncher each is captured in (zh_HK: its Traditional UI). */
const LOCALES = { en: 'en_US', 'zh-Hans': 'zh_CN', 'zh-Hant': 'zh_HK' };
const BROWSER_LOCALES = { en: 'en-US', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-HK' };
/** The window of LeviLauncher (frameless, 1024 × 640 CSS pixels), captured at 2×. */
const WINDOW = { width: 1024, height: 640 };
const SCALE = 2;
/** The instance of the pictures: the newest GDK release that LeviLamina supports in data/catalogues.json. */
const INSTANCE = { name: 'Survival', gameVersion: '1.26.60.05', leviLamina: '26.60.13' };
/**
 * The OSes of the pictures (a shot's `platform`, default windows): what the interface is told it runs on
 * (window._wails.environment.OS), the data root of the launcher, and the separator of its paths. On macOS the data
 * root is ~/Library/Application Support/LeviLauncher (apppath), written with "~" as the tutorials write it: the
 * pictures show no user name.
 */
const PLATFORMS = {
  windows: { os: 'windows', root: 'D:\\LeviLauncher', sep: '\\', downloads: 'D:\\LeviLauncher\\Downloads' },
  macos: { os: 'darwin', root: '~/Library/Application Support/LeviLauncher', sep: '/', downloads: '~/Downloads' },
};
/** LeviWineBridge, which LeviLauncher offers on macOS with LeviLamina (frontend/src/utils/wineBridge.ts). */
const WINE_BRIDGE_ID = 'github.com/wzyyyyyyy/LeviWineBridge';
const MOD_ID = 'github.com/LiteLDev/LeviOptimize';

const option = (name) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? new Set(String(process.argv[i + 1] || '').split(',').filter(Boolean)) : null;
};
const only = option('--only');
const onlyLangs = option('--lang');
const REFERENCE = process.env.LEVIMC_SHOTS_REFERENCE ? path.resolve(process.env.LEVIMC_SHOTS_REFERENCE) : null;
/** fontkit (MIT), which reads the font of the interface for dom-to-svg; installed into the checkout, not the site. */
const FONTKIT = 'fontkit@2.0.4';
/** LeviLauncher's only font (frontend/src/style.css: --font-sans), MiSans Medium; the interface has no other face. */
const FONT_FILE = 'frontend/src/assets/fonts/MiSans-Medium.woff2';
const TYPES = { '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg' };

// ---------------------------------------------------------------------------------------------------------------------
// LeviLauncher and its preview

/**
 * Runs a command; npm, npx and wails3 are scripts (.cmd) on Windows, which only a shell runs: their arguments are plain.
 * @param {string} command
 * @param {string[]} args
 * @param {{ shell?: boolean } & import('node:child_process').SpawnSyncOptions} [options]
 */
function run(command, args, { shell = process.platform === 'win32', ...options } = {}) {
  const line = [command, ...args].join(' ');
  console.log(`> ${line}`);
  const result = shell
    ? spawnSync(line, { stdio: 'inherit', shell: true, ...options })
    : spawnSync(command, args, { stdio: 'inherit', ...options });
  if (result.status !== 0) throw new Error(`${line} failed (${result.status ?? result.error}).`);
}

/**
 * A checkout of LeviLauncher at a revision (REVISIONS), ready for its UI preview: LEVILAUNCHER_DIR, or one made under
 * the temp folder.
 */
function prepareLauncher(revision) {
  const rev = REVISIONS[revision];
  const dir = path.resolve(process.env.LEVILAUNCHER_DIR || path.join(os.tmpdir(), 'levimc-shots', rev.checkout));
  if (!existsSync(path.join(dir, 'go.mod'))) {
    mkdirSync(path.dirname(dir), { recursive: true });
    if (rev.commit) {
      run('git', ['clone', '--quiet', '--filter=blob:none', '--branch', rev.ref, REPO, dir], { shell: false });
      run('git', ['-C', dir, 'checkout', '--quiet', rev.commit], { shell: false });
    } else {
      run('git', ['clone', '--quiet', '--depth', '1', '--branch', rev.ref, REPO, dir], { shell: false });
    }
  }
  const git = (...args) => spawnSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).stdout || '';
  const at = rev.commit ? git('rev-parse', 'HEAD').startsWith(rev.commit) : git('tag', '--points-at', 'HEAD').split(/\s+/).includes(rev.ref);
  if (!at) console.warn(`warning: ${dir} is not at ${rev.commit || rev.ref}; the pictures are of ${rev.commit || rev.ref}.`);
  // The Go packages embed files that a fresh checkout lacks (built or fetched by LeviLauncher's own build); the
  // bindings need the packages to load, not the files.
  for (const file of [
    'internal/leviloader/LeviLauncher.dll', 'frontend/dist/index.html', 'build/windows/icon.ico', 'build/config.yml',
    'internal/curseforge/apikey.bin', 'internal/uwpdownload/versions.json', 'internal/gameinput/GameInputRedist.msi',
    'internal/gameruntime/compat/xgameruntime.dll', 'internal/gameruntime/compat/mcwinrt.dll',
    'internal/gameruntime/compat/winrt.reg',
  ]) {
    const target = path.join(dir, file);
    if (!existsSync(target)) {
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, '');
    }
  }
  const frontend = path.join(dir, 'frontend');
  // frontend/bindings is generated, and not in the repository (LeviLauncher's build/Taskfile.yml: generate:bindings).
  // The bindings of the Windows build (GOOS=windows: LeviLauncher is a Windows app), from any OS.
  if (!existsSync(path.join(frontend, 'bindings'))) {
    run('wails3', ['generate', 'bindings', '-clean=true'], { cwd: dir, env: { ...process.env, GOOS: 'windows' } });
  }
  if (!existsSync(path.join(frontend, 'node_modules'))) run('npm', ['ci', '--no-audit', '--no-fund'], { cwd: frontend });
  if (!existsSync(path.join(frontend, 'node_modules/fontkit'))) {
    run('npm', ['install', '--no-save', '--no-audit', '--no-fund', FONTKIT], { cwd: frontend });
  }
  const support = path.join(frontend, 'e2e/support');
  copyFileSync(path.join(here, 'preview.config.mjs'), path.join(support, 'levimc-shots.config.mjs'));
  copyFileSync(path.join(here, 'fixture.js'), path.join(support, 'levimc-shots-fixture.js'));
  return dir;
}

async function startPreview(dir) {
  // The config asks Vite for this port only (strictPort): a server already there (a run that was killed) would be
  // taken for this one, with its old fixture.
  const busy = await fetch(BASE).then(
    () => true,
    () => false,
  );
  if (busy) throw new Error(`Something already answers on ${BASE}: stop it, or set LEVIMC_SHOTS_PORT.`);
  const child = spawn('npx vite --config e2e/support/levimc-shots.config.mjs', {
    cwd: path.join(dir, 'frontend'),
    env: { ...process.env, LEVIMC_SHOTS_PORT: String(PORT) },
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  // Vite's output is shown only when it fails.
  let log = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (chunk) => (log = (log + chunk).slice(-8000)));
  let stopping = false;
  child.on('exit', (code) => {
    if (code && !stopping) console.error(log);
  });
  const stop = () => {
    if (child.exitCode !== null) return;
    stopping = true;
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    else child.kill();
  };
  process.once('SIGINT', () => {
    stop();
    process.exit(130);
  });
  for (let i = 0; i < 120; i++) {
    if (child.exitCode !== null) throw new Error(`The preview stopped (exit ${child.exitCode}); is port ${PORT} free?`);
    try {
      if ((await fetch(BASE)).ok) return stop;
    } catch {
      // Not listening yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  stop();
  throw new Error(`The preview did not start on ${BASE}.`);
}

async function loadPlaywright() {
  if (process.env.LEVIMC_PW_DIR) return createRequire(path.join(process.env.LEVIMC_PW_DIR, 'noop.js'))('playwright');
  return import('playwright');
}

// ---------------------------------------------------------------------------------------------------------------------
// The data and the texts of the launcher

const json = (file) => JSON.parse(readFileSync(file, 'utf8'));

function flatten(object, prefix = '', out = {}) {
  for (const [key, value] of Object.entries(object)) {
    const name = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object') flatten(value, name, out);
    else out[name] = String(value);
  }
  return out;
}

/** t(lang, key): a text of LeviLauncher in a language, from its own locale files, to find things by what they say. */
function translator(dir) {
  const tables = Object.fromEntries(
    Object.entries(LOCALES).map(([lang, code]) => [lang, flatten(json(path.join(dir, `frontend/src/assets/locales/${code}.json`)))]),
  );
  return (lang, key) => {
    const text = tables[lang][key];
    if (text === undefined) throw new Error(`LeviLauncher has no text "${key}" in ${LOCALES[lang]}.`);
    return text;
  };
}

/** The data of fixture.js for the pictures of an OS (PLATFORMS). */
function pageData(dir, platform = 'windows') {
  const catalogues = json(path.join(here, 'data/catalogues.json'));
  const mod = json(path.join(here, `data/mods/${MOD_ID}/index.json`));
  const { root, sep } = PLATFORMS[platform];
  const data = {
    root, sep,
    releaseVersions: catalogues.releaseVersions,
    leviLaminaVersionDB: catalogues.leviLaminaVersionDB,
    languages: json(path.join(dir, 'internal/lang/language_names.json')),
    instance: INSTANCE,
    mod: { version: mod.latest.version, description: mod.description },
    curseforge: curseForgeData(),
    content: contentData(catalogues, platform),
  };
  if (platform === 'macos') {
    const bridge = json(path.join(here, `data/marketplace/${WINE_BRIDGE_ID}/index.json`));
    data.wineBridge = { id: WINE_BRIDGE_ID, name: bridge.name, version: bridge.latest.version, description: bridge.description };
    data.wineReleases = json(path.join(here, 'data/macos/wine-releases.json'));
  }
  return data;
}

// ---------------------------------------------------------------------------------------------------------------------
// The CurseForge market and the content of the instance (the pictures of main)

/** CurseForge's game ids of Minecraft Bedrock and of Minecraft (Java), and the class "Shaders" of the latter. */
const CF_BEDROCK = 78022;
const CF_JAVA = 432;
const CF_SHADERS = 6552;
const CF_ADDONS = 4984; // the class "Addons" of Bedrock, which cfwidget calls the type of its projects
/** The CurseForge projects of data/curseforge/projects/ that the instance has installed in the scene "content". */
const CF_RESOURCE_PACK = 507188; // Faithful 32x: Bedrock, a resource pack
const CF_ADDON = 1394686; // Waystone's!, an add-on (a behavior pack and a resource pack)
const CF_SHADER = 627557; // Complementary Shaders - Reimagined, a shader pack for Arke
const ARKE_ID = 'github.com/LiteLDev/Arke';
const LL_ID = 'github.com/LiteLDev/LeviLamina';
/** The modpack of the pictures of modpacks (data/marketplace-modpacks.json): made up, on real mods. */
const MODPACK_ID = 'example.com/steve/survival-plus';

/**
 * The projects of data/curseforge/projects/ (cfwidget's view of CurseForge) as CurseForge's API gives them to
 * LeviLauncher (internal/curseforge/client/types): each with its class and categories, its authors and thumbnail, and
 * its files.
 */
function curseForgeData() {
  const categories = json(path.join(here, 'data/curseforge/categories.json'));
  const dir = path.join(here, 'data/curseforge/projects');
  const mods = [];
  const files = {};
  for (const name of readdirSync(dir).sort()) {
    const p = json(path.join(dir, name));
    const shader = p.type === 'Shaders';
    const gameId = shader ? CF_JAVA : CF_BEDROCK;
    const classId = shader ? CF_SHADERS : CF_ADDONS;
    const cats = p.categories
      .map((n) => categories[gameId].find((c) => c.name === n && !c.isClass && c.classId === classId))
      .filter(Boolean);
    const date = p.files[0]?.uploaded_at || p.created_at;
    files[p.id] = p.files.map((f) => ({
      id: f.id, gameId, modId: p.id, isAvailable: true, displayName: f.display, fileName: f.name,
      releaseType: { release: 1, beta: 2, alpha: 3 }[f.type] || 1, fileStatus: 4, hashes: [], fileDate: f.uploaded_at,
      // CurseForge's address of the file (never fetched: the pictures make no download).
      fileLength: f.filesize, downloadCount: f.downloads || 0, gameVersions: f.versions,
      downloadUrl: `https://edge.forgecdn.net/files/${Math.floor(f.id / 1000)}/${f.id % 1000}/${encodeURIComponent(f.name)}`,
      sortableGameVersions: [], dependencies: [], alternateFileId: 0, isServerPack: false, fileFingerprint: 0, modules: [],
    }));
    mods.push({
      id: p.id, gameId, name: p.title, slug: p.urls.curseforge.split('/').pop(), summary: p.summary.trim(),
      links: { websiteUrl: p.urls.curseforge, wikiUrl: '', issuesUrl: '', sourceUrl: '' },
      status: 4, downloadCount: p.downloads.total, isFeatured: false, primaryCategoryId: cats[0]?.id || classId,
      categories: cats, classId,
      authors: p.members.map((m) => ({ id: m.id, name: m.username, url: `https://www.curseforge.com/members/${m.username}` })),
      logo: { id: p.id, modId: p.id, title: '', description: '', thumbnailUrl: p.thumbnail, url: p.thumbnail },
      screenshots: [], mainFileId: p.files[0]?.id || 0, latestFiles: files[p.id].slice(0, 1), latestFilesIndexes: [],
      dateCreated: p.created_at, dateModified: date, dateReleased: date, allowModDistribution: true,
      gamePopularityRank: 0, isAvailable: true, thumbsUpCount: 0,
    });
  }
  return { categories, mods, files };
}

/**
 * The instance "Survival" in the scene "content" (fixture.js): LeviLamina, LeviOptimize and, with the shader pack, Arke
 * from the Marketplace; a resource pack, an add-on and a shader pack from CurseForge; two worlds of the player
 * "Steve"; what "Export modpack" would put into a modpack of it; and the modpack ZIP that "Import" picks.
 */
function contentData(catalogues, platform) {
  const { root: ROOT_DIR, sep, downloads } = PLATFORMS[platform];
  const join = (...parts) => parts.join(sep);
  const market = json(path.join(here, 'data/marketplace/index.json'));
  const entry = (id) => market.mods.find((m) => m.id === id);
  const cf = (id) => json(path.join(here, `data/curseforge/projects/${id}.json`));
  const rp = join(ROOT_DIR, 'versions', INSTANCE.name, 'Minecraft Bedrock', 'resource_packs');
  const bp = join(ROOT_DIR, 'versions', INSTANCE.name, 'Minecraft Bedrock', 'behavior_packs');
  const resourcePack = cf(CF_RESOURCE_PACK);
  const addon = cf(CF_ADDON);
  const shader = cf(CF_SHADER);
  const modTime = Date.parse('2026-11-20T15:30:00Z') / 1000;
  const pack = (project, dir, size) => ({
    name: project.title, description: project.summary.trim(), version: '1.0.0', modTime, size, path: join(dir, project.title),
  });
  const resourcePacks = [pack(resourcePack, rp, 30_146_560), pack(addon, rp, 2_416_640)];
  const behaviorPacks = [pack(addon, bp, 1_187_840)];
  const optimize = entry(MOD_ID);
  const arke = entry(ARKE_ID);
  const arkeVersion = json(path.join(here, `data/marketplace/${ARKE_ID}/index.json`)).latest.version;
  const optimizeVersion = json(path.join(here, `data/marketplace/${MOD_ID}/index.json`)).latest.version;
  const state = (identifier, explicit, version, extra = {}) => ({
    identifierKey: identifier,
    state: { identifier, installed: true, explicitInstalled: explicit, installedVersion: version, name: '', folders: [], content: [], ...extra },
  });
  const cfVersion = (project) => `${project.files[0].id}.0.0`; // a CurseForge package's version: its file
  // LeviLamina is installed too (fixture.js answers its state), but the catalogue does not describe it: the pictures
  // of the Packages page show the packages a player adds.
  const packages = [
    state(MOD_ID, true, optimizeVersion, { name: 'LeviOptimize', folders: ['LeviOptimize'] }),
    state(ARKE_ID, false, arkeVersion, { name: 'Arke', folders: ['arke'] }),
    state(`curseforge.com/${CF_RESOURCE_PACK}`, true, cfVersion(resourcePack), { content: [{ kind: 'resource', path: resourcePacks[0].path }] }),
    state(`curseforge.com/${CF_ADDON}`, true, cfVersion(addon), {
      content: [{ kind: 'behavior', path: behaviorPacks[0].path }, { kind: 'resource', path: resourcePacks[1].path }],
    }),
    state(`curseforge.com/${CF_SHADER}`, true, cfVersion(shader)),
  ];
  const catalogueMeta = (m) => ({
    id: m.id, source: 'catalog', name: m.name, summary: m.description, author: m.owner, authorUrl: `https://github.com/${m.owner}`,
    logo: m.logo, tags: m.tags, stars: m.stars, downloads: m.downloads, heat: 0, updated: m.updated, created: m.created,
    license: m.license || '', projectUrl: m.url, sourceUrl: `https://${m.id}`, issuesUrl: '', websiteUrl: '', fetchedAt: '',
  });
  const cfMeta = (p) => ({
    id: `curseforge.com/${p.id}`, source: 'curseforge', name: p.title, summary: p.summary.trim(),
    author: p.members[0]?.username || '', authorUrl: '', logo: p.thumbnail, tags: p.categories, stars: 0,
    downloads: p.downloads.total, heat: 0, updated: p.files[0]?.uploaded_at || p.created_at, created: p.created_at,
    license: '', projectUrl: p.urls.curseforge, sourceUrl: '', issuesUrl: '', websiteUrl: '', fetchedAt: '',
  });
  const metas = [catalogueMeta(optimize), catalogueMeta(arke), ...[resourcePack, addon, shader].map(cfMeta)];
  const worlds = [
    { folder: 'Kq3vYwAAAAA=', name: 'Survival World', size: 18_874_368, modTime },
    { folder: 'pW1cZQAAAAA=', name: 'Skyblock', size: 3_670_016, modTime: modTime - 86_400 * 3 },
  ];
  const dep = (id, name, version) => ({ id: `dependency:${id}`, kind: 'dependency', name, detail: version, size: 0, required: id === LL_ID });
  const modpackExport = {
    name: INSTANCE.name, gameVersion: INSTANCE.gameVersion, modpack: true, leviLamina: INSTANCE.leviLamina,
    setupGameVersion: INSTANCE.gameVersion, player: '', players: [],
    items: [
      dep(LL_ID, LL_ID, INSTANCE.leviLamina),
      dep(MOD_ID, MOD_ID, optimizeVersion),
      dep(ARKE_ID, ARKE_ID, arkeVersion),
      ...[resourcePack, addon, shader].map((p) => dep(`curseforge.com/${p.id}`, `curseforge.com/${p.id}`, cfVersion(p))),
      {
        id: 'config:LeviOptimize', kind: 'config', name: 'LeviOptimize', size: 1_268, required: false, owner: `dependency:${MOD_ID}`,
        files: ['mods/LeviOptimize/config/config.json'],
      },
      ...worlds.map((w) => ({ id: `world:${w.name}`, kind: 'world', name: w.name, detail: w.folder, size: w.size, required: false })),
    ],
  };
  // The modpack's game: the newest release that its LeviLamina range has versions for.
  const modpack = json(path.join(here, 'data/marketplace-modpacks.json')).find((m) => m.entry.id === MODPACK_ID);
  const latest = modpack.detail.versions[0];
  const range = latest.variants[''][0].deps[`${LL_ID}#client`];
  const prefix = range.replace(/\*$/, '');
  const game = Object.keys(catalogues.leviLaminaVersionDB).filter((g) => catalogues.leviLaminaVersionDB[g].some((v) => v.startsWith(prefix))).pop();
  if (game === undefined) throw new Error(`No game has LeviLamina versions in ${range}.`);
  const lls = catalogues.leviLaminaVersionDB[game].filter((v) => v.startsWith(prefix));
  const release = catalogues.releaseVersions.find((r) => r.version === `Release ${game}`);
  const modpackImport = {
    path: join(downloads, `${modpack.entry.name} ${latest.version}.zip`), id: MODPACK_ID, name: modpack.entry.name,
    version: latest.version, description: modpack.entry.description, modpack: true, leviLaminaRange: range,
    gameVersion: game, leviLamina: lls.sort((a, b) => Number(a.split('.').pop()) - Number(b.split('.').pop())).pop(),
    installerPath: '', downloadUrls: release.urls, md5: release.md5,
  };
  // The modpack "Export modpack" makes of the instance (export-modpack-*), imported again to test it: Survival.zip
  // (modpackFileName), modpack.local/survival 1.0.0, for the game and LeviLamina of the instance.
  const instanceRelease = catalogues.releaseVersions.find((r) => r.version === `Release ${INSTANCE.gameVersion}`);
  const exportedImport = {
    path: join(downloads, `${INSTANCE.name}.zip`), id: 'modpack.local/survival', name: INSTANCE.name, version: '1.0.0',
    description: '', modpack: true, leviLaminaRange: INSTANCE.leviLamina, gameVersion: INSTANCE.gameVersion,
    leviLamina: INSTANCE.leviLamina, installerPath: '', downloadUrls: instanceRelease.urls, md5: instanceRelease.md5,
  };
  return {
    exportedImport,
    player: { folder: '2535412345678901', gamertag: 'Steve' },
    mods: [
      { name: 'LeviOptimize', entry: 'LeviOptimize.dll', version: optimizeVersion, type: 'native', author: 'LiteLDev', folder: 'LeviOptimize', description: optimize.description },
      { name: 'Arke', entry: 'Arke.dll', version: arkeVersion, type: 'native', author: 'LiteLDev', folder: 'arke', description: arke.description },
    ],
    resourcePacks, behaviorPacks, worlds, packages, metas, modpackExport, modpackImport,
    shaderPackages: [ARKE_ID, `curseforge.com/${CF_SHADER}`], // the packages of the scene "shaders"
  };
}

/**
 * Serves, from data/, levimc.org/api/v4/mods/ and the icons of the mods (from data/<catalogue>/: mods for the pictures
 * of TAG, marketplace for those of main), and the pictures of CurseForge and of GitHub (data/media.forgecdn.net/,
 * data/raw.githubusercontent.com/); every other request off the machine fails.
 */
async function routeNetwork(context, catalogue = 'mods') {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1[:/])/, async (route) => {
    const url = new URL(route.request().url());
    const match = url.hostname === 'levimc.org' && /^\/(?:api\/v4\/)?mods\/(.+)$/.exec(url.pathname);
    const file = match
      ? path.join(here, 'data', catalogue, match[1].endsWith('/') ? `${match[1]}index.json` : match[1])
      : ['media.forgecdn.net', 'raw.githubusercontent.com'].includes(url.hostname)
        ? path.join(here, 'data', url.hostname, decodeURIComponent(url.pathname))
        : null;
    if (!file || !existsSync(file)) return route.fulfill({ status: 404, body: '' });
    return route.fulfill({
      body: readFileSync(file),
      headers: { 'access-control-allow-origin': '*', 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' },
    });
  });
}

// ---------------------------------------------------------------------------------------------------------------------
// Driving the launcher

/**
 * The rectangle of the element `locator` names, in CSS pixels of the window. With visible, the rectangle of the
 * smallest element around it of at least 20 × 12 pixels: a control whose own input is hidden (a switch) is drawn by
 * the element around the input.
 */
async function box(locator, { visible = false } = {}) {
  const b = visible
    ? await locator.first().evaluate((el) => {
        let r = el.getBoundingClientRect();
        while ((r.width < 20 || r.height < 12) && el.parentElement) {
          el = el.parentElement;
          r = el.getBoundingClientRect();
        }
        return { x: r.x, y: r.y, width: r.width, height: r.height };
      })
    : await locator.first().boundingBox();
  if (!b) throw new Error(`Nothing to point at: ${locator}`);
  return { x: b.x, y: b.y, width: b.width, height: b.height };
}

/**
 * The rectangle of the smallest element around the text `text` (the innermost element whose whole text it is) that is
 * at least minWidth wide and, with bordered, has a border: a row or a card of the page found by what it says.
 */
async function around(page, text, { minWidth = 0, bordered = false } = {}) {
  const r = await page.evaluate(
    ([text, minWidth, bordered]) => {
      const visible = (el) => el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
      /** @type {(HTMLElement | null)[]} */
      const matches = /** @type {HTMLElement[]} */ ([...document.querySelectorAll('body *')]).filter(
        (el) => visible(el) && el.innerText?.trim() === text && !/** @type {HTMLElement[]} */ ([...el.children]).some((c) => c.innerText?.trim() === text),
      );
      for (let el of matches) {
        while (el && el !== document.body) {
          const b = el.getBoundingClientRect();
          const border = parseFloat(getComputedStyle(el).borderTopWidth) > 0;
          if (b.width >= minWidth && (!bordered || border)) return { x: b.x, y: b.y, width: b.width, height: b.height };
          el = el.parentElement;
        }
      }
      return null;
    },
    [text, minWidth, bordered],
  );
  if (!r) throw new Error(`Nothing around "${text}" ${minWidth} wide${bordered ? ' with a border' : ''}.`);
  return r;
}

const union = (...rects) => {
  const x = Math.min(...rects.map((r) => r.x));
  const y = Math.min(...rects.map((r) => r.y));
  return {
    x,
    y,
    width: Math.max(...rects.map((r) => r.x + r.width)) - x,
    height: Math.max(...rects.map((r) => r.y + r.height)) - y,
  };
};

/**
 * Waits until the window stops changing: fonts loaded, nothing focused, two equal frames in a row; the pointer on an
 * empty spot of the sidebar, between its pages and the theme switch (no hover effect anywhere), or at `pointer`.
 */
async function settle(page, pointer = { x: 28, y: 480 }) {
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '*, *::before, *::after { caret-color: transparent !important; }' });
  await page.evaluate(() => /** @type {HTMLElement | null} */ (document.activeElement)?.blur?.());
  await page.mouse.move(pointer.x, pointer.y);
  let previous = null;
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(250);
    const frame = await page.screenshot();
    if (previous && frame.equals(previous)) return;
    previous = frame;
  }
  throw new Error('The window does not stop changing.');
}

/** What the window shows as text, for assertDesensitized: the text, the values of the inputs, the title. */
const shownText = (page) =>
  page.evaluate(() =>
    [document.title, document.body.innerText, ...[.../** @type {NodeListOf<HTMLInputElement | HTMLTextAreaElement>} */ (document.querySelectorAll('input, textarea'))].map((el) => el.value)].join('\n'),
  );

// ---------------------------------------------------------------------------------------------------------------------
// The pictures
//
// Each shot opens the launcher in a scene of fixture.js (scene, at hash), runs its steps, sizes the window (height,
// for a page longer than the window), rests the pointer (hover: the element to hover, for actions shown on hover), and
// measures its targets; `notes` turns the targets into the annotations. A shot is of a revision of LeviLauncher
// (revision, default TAG), goes to pages/<section>/images (section, default play), and reads the catalogue of
// levimc.org from data/<catalogue> (default mods). L(en, zh-Hans, zh-Hant) is a text in the three languages.

const L = (en, zhHans, zhHant) => ({ en, 'zh-Hans': zhHans, 'zh-Hant': zhHant });

/** Opens the LeviMC Mods page from "LeviMC" on the Resource Market card of the Launch page, and searches for LeviOptimize. */
async function searchMods(page, t) {
  await page.getByText('LeviMC', { exact: true }).first().click();
  await page.getByPlaceholder(t('catalog.search_placeholder')).fill('LeviOptimize');
  await page.keyboard.press('Enter');
  await page.getByText('LeviOptimize', { exact: true }).first().waitFor();
}

/** ... opens LeviOptimize, presses its Install, and waits for the tab of its versions. */
async function modVersions(page, t, version) {
  await searchMods(page, t);
  await page.getByText('LeviOptimize', { exact: true }).first().click();
  await page.getByRole('button', { name: t('catalog.files.install'), exact: true }).first().click();
  await page.locator(`button[aria-label*="LeviOptimize ${version}"]`).waitFor();
}

/** The trigger of the CurseForge market's "Class" select. */
const curseForgeClass = (page, t) => page.getByRole('button', { name: new RegExp(`^${t('curseforge.class')}|${t('curseforge.class')}$`) }).first();

/** Selects a class in the CurseForge market and waits for its projects. */
async function pickCurseForgeClass(page, t, option) {
  await page.getByText('Better on Bedrock v1.2.1', { exact: true }).waitFor(); // the projects of all classes
  await curseForgeClass(page, t).click();
  await page.getByRole('option', { name: option, exact: true }).click();
  await page.locator('[data-testid="catalog-toolbar"]').waitFor();
  await page.waitForFunction((o) => document.querySelector('[data-testid="catalog-toolbar"]')?.textContent?.includes(o), option);
}

/** "Modpacks" under "Category" in the filters of the Marketplace. */
const modpacksFilter = (page, t) =>
  page.locator('li > button[aria-pressed]', { hasText: t('catalog.category.modpack') }).first();

/** The button of the dialog "Select Target Instance" that makes a new instance for the modpack. */
const newInstanceButton = (page, t) =>
  page.getByRole('dialog').getByRole('button', { name: new RegExp(t('catalog.files.new_instance_button').split('{{gameVersion}}').map((p) => p.trim()).join('.+')) });

/** Opens the tab "Management" of the "Instance Settings" of the current instance (the gear next to the instance picker). */
async function openManagement(page, t) {
  await page.getByRole('button', { name: t('launcherpage.tip.quick_actions_menu') }).click();
  await page.getByRole('menuitem', { name: t('launcherpage.go_version_settings') }).click();
  await page.getByRole('tab', { name: t('versions.edit.tabs.manage') }).click();
  await page.getByRole('button', { name: t('modpack.export.button') }).waitFor();
}

/** ... and opens "Export modpack" there, with its preview loaded. */
async function openModpackExport(page, t) {
  await openManagement(page, t);
  await page.getByRole('button', { name: t('modpack.export.button') }).click();
  await page.getByRole('dialog').getByText('Skyblock', { exact: true }).waitFor();
}

/** The rectangles of the Launch page: the instance picker, "Launch", and the card "Mods" with what it lists. */
async function launchTargets(page, t) {
  return {
    instance: await box(page.getByRole('button', { name: t('launcherpage.currentVersion') })),
    launch: await box(page.getByTestId('primary-launch-button')),
    mods: await around(page, t('moddedcard.manage'), { minWidth: 260, bordered: true }),
  };
}

/** The rectangles of the Download page of a window with no Microsoft account: its banner, and the avatar's button. */
async function signInTargets(page, t) {
  const banner = page.getByRole('status').filter({ has: page.getByRole('button', { name: t('useravatar.sign_in'), exact: true }) });
  return {
    banner: await box(banner),
    signIn: await box(banner.getByRole('button', { name: t('useravatar.sign_in'), exact: true })),
    // The person icon at the top right, which opens the same sign-in.
    avatar: await box(page.locator('#wails-draggable').getByRole('button', { name: t('useravatar.sign_in'), exact: true })),
  };
}

/**
 * The texts of the pictures that are not written in SHOTS (texts.json): { <name>: { title: L, labels: { <id>: L } } },
 * generated, as every text of the site. A picture whose texts are missing is drawn with its ids instead: only to try
 * its steps (--lang), never to write it.
 */
const TEXTS_FILE = path.join(here, 'texts.json');
const TEXTS = existsSync(TEXTS_FILE) ? json(TEXTS_FILE) : {};

/**
 * @typedef {import('playwright').Page} Page
 * @typedef {(key: string) => string} Translate
 * @typedef {ReturnType<typeof pageData>} PageData
 * @typedef {{ x: number, y: number, width: number, height: number }} Rect
 * @typedef {object} Shot
 * @property {string} name
 * @property {string} [from] a picture of Windows this one of macOS is made from
 * @property {ReturnType<typeof L>} [title]
 * @property {string} [section]
 * @property {string} [revision]
 * @property {string} [platform]
 * @property {string} [catalogue]
 * @property {string} [scene]
 * @property {string} [hash]
 * @property {Record<string, string>} [query]
 * @property {(page: Page, t: Translate, data: PageData) => Promise<unknown>} [steps]
 * @property {(page: Page) => number | Promise<number>} [height]
 * @property {(page: Page, t: Translate, data: PageData) => import('playwright').Locator} [hover]
 * @property {(page: Page, t: Translate, data: PageData) => Promise<Record<string, Rect>>} [targets]
 * @property {(r: (key: string) => unknown, x: Record<string, unknown>) => { label?: unknown }[]} [notes]
 */

/** @type {Shot[]} */
const SHOTS = [
  {
    name: 'play-with-mods-01-first-launch',
    title: L(
      'The "First Launch Setup" of LeviLauncher: the "Base Root" is D:\\LeviLauncher, and "Start using LeviLauncher" finishes the setup.',
      'LeviLauncher 的“首次启动引导”：“根目录”为 D:\\LeviLauncher，“开始使用 LeviLauncher”完成引导。',
      'LeviLauncher 的「首次啟動引導」：「根目錄」為 D:\\LeviLauncher，「開始使用 LeviLauncher」完成引導。',
    ),
    scene: 'onboarding',
    hash: '/onboarding',
    targets: async (page, t) => ({
      root: union(await around(page, t('settings.body.paths.base_root')), await box(page.getByRole('textbox'))),
      start: await box(page.getByRole('button', { name: t('audit.usability.start_using') })),
    }),
    notes: (r) => [
      { kind: 'box', target: r('root') },
      {
        kind: 'callout', n: 1, side: 'left', target: r('root'),
        label: L(
          'Where LeviLauncher keeps the instances: a drive with a few GB free. "Browse…" to change it, then "Apply".',
          'LeviLauncher 存放实例的位置：选一个还有几 GB 空间的磁盘。用“选择…”更改，再点“应用”。',
          'LeviLauncher 存放實例的位置：選一個還有幾 GB 空間的磁碟。用「選擇…」更改，再按「套用」。',
        ),
      },
      { kind: 'arrow', side: 'right', target: r('start'), label: L('Finish the setup', '完成引导', '完成引導') },
    ],
  },
  {
    name: 'play-with-mods-02-download',
    title: L(
      'The "Download" page of LeviLauncher with "GDK" and the "Release" type, under the banner "Not signed in" and its "Sign in with Microsoft": version 1.26.60.05 shows "LeviLamina" in the "Loader" column.',
      'LeviLauncher 的“下载”页面，选了“GDK”和“正式版”类型，上方是“未登录”横幅和“登录微软账户”按钮：版本 1.26.60.05 的“加载器”一栏显示“LeviLamina”。',
      'LeviLauncher 的「下載」頁面，選了「GDK」和「正式版」類型，上方是「未登入」橫幅和「登入 Microsoft 帳戶」按鈕：版本 1.26.60.05 的「載入器」一欄顯示「LeviLamina」。',
    ),
    scene: 'fresh',
    hash: '/download',
    steps: async (page) => page.locator('tr', { hasText: INSTANCE.gameVersion }).waitFor(),
    targets: async (page, t) => {
      const row = page.locator('tr', { hasText: INSTANCE.gameVersion });
      return {
        filters: union(
          await box(page.getByRole('button', { name: t('uwp.package_type'), exact: true })), // it shows "GDK"
          await box(page.getByRole('button', { name: t('downloadpage.topcontent.types'), exact: true })),
        ),
        row: await box(row),
        download: await box(row.getByRole('button')),
        // The "Sign in with Microsoft" of the banner "Not signed in" (a window with no Microsoft account).
        signIn: await box(page.getByRole('status').getByRole('button', { name: t('useravatar.sign_in'), exact: true })),
      };
    },
    notes: (r) => [
      { kind: 'box', target: r('filters') },
      {
        kind: 'callout', n: 1, side: 'bottom', target: r('filters'),
        label: L(
          'The package type "GDK", and "Release" under "Types": both are already chosen when you open the page.',
          '包类型“GDK”，以及“类型”中的“正式版”：打开页面时就已经选好了。',
          '套件類型「GDK」，以及「類型」中的「正式版」：開啟頁面時就已經選好了。',
        ),
      },
      { kind: 'box', target: r('signIn') },
      {
        kind: 'callout', n: 2, side: 'left', target: r('signIn'),
        label: L(
          '"Not signed in": first "Sign in with Microsoft", with the account that owns Minecraft.',
          '“未登录”：先点“登录微软账户”，登录拥有 Minecraft 的账户。',
          '「未登入」：先按「登入 Microsoft 帳戶」，登入擁有 Minecraft 的帳戶。',
        ),
      },
      { kind: 'box', target: r('row') },
      { kind: 'arrow', side: 'right', target: r('download'), label: L('Download this version', '下载这个版本', '下載這個版本') },
    ],
  },
  {
    name: 'play-with-mods-03-mirror',
    title: L(
      'The dialog "Select Download Mirror" for Release 1.26.60.05: the fastest mirror is selected, and "Download from Selected Mirror" starts the download.',
      '正式版 1.26.60.05 的“选择下载镜像”对话框：已选中最快的镜像，“用所选镜像下载”开始下载。',
      '正式版 1.26.60.05 的「選擇下載鏡像」對話框：已選取最快的鏡像，「以所選鏡像下載」開始下載。',
    ),
    scene: 'fresh',
    hash: '/download',
    steps: async (page) => {
      await page.locator('tr', { hasText: INSTANCE.gameVersion }).getByRole('button').click();
      await page.getByRole('dialog').waitFor();
    },
    targets: async (page, t) => {
      const dialog = page.getByRole('dialog');
      return {
        // The card of the recommended mirror: the first with the thick border of a selectable mirror.
        best: await box(dialog.locator('.border-2').first()),
        download: await box(dialog.getByRole('button', { name: t('downloadpage.mirror.download_selected') })),
      };
    },
    notes: (r) => [
      { kind: 'box', target: r('best') },
      {
        kind: 'callout', n: 1, side: 'left', target: r('best'),
        label: L(
          'LeviLauncher tests the mirrors and selects the fastest.',
          'LeviLauncher 会测试各个镜像，并选中最快的那个。',
          'LeviLauncher 會測試各個鏡像，並選取最快的那個。',
        ),
      },
      { kind: 'arrow', side: 'right', target: r('download'), label: L('Start the download', '开始下载', '開始下載') },
    ],
  },
  {
    name: 'play-with-mods-04-download-complete',
    title: L(
      'The dialog "Download complete" for "Release 1.26.60.05.msixvc", with the buttons "Later" and "Install now".',
      '“Release 1.26.60.05.msixvc”的“下载完成”对话框，按钮为“稍后再说”和“立即安装”。',
      '「Release 1.26.60.05.msixvc」的「下載完成」對話框，按鈕為「稍後再說」和「立即安裝」。',
    ),
    scene: 'downloaded',
    hash: '/download',
    steps: async (page) => page.getByRole('dialog').waitFor(),
    targets: async (page, t) => ({
      install: await box(page.getByRole('dialog').getByRole('button', { name: t('download_manager.install_prompt.confirm') })),
    }),
    notes: (r) => [
      { kind: 'arrow', side: 'right', target: r('install'), label: L('Go on to install it', '接着安装它', '接著安裝它') },
    ],
  },
  {
    name: 'play-with-mods-05-install',
    title: L(
      'The page "Install Instance" for Release 1.26.60.05: the name "Survival", "Install LeviLamina" on with the newest "LeviLamina Version", "Instance isolation" on, and the button "Install".',
      '正式版 1.26.60.05 的“安装实例”页面：名称为“Survival”，“安装 LeviLamina”已打开并选了最新的“LeviLamina 版本”，“实例隔离”已打开，还有“安装”按钮。',
      '正式版 1.26.60.05 的「安裝實例」頁面：名稱為「Survival」，「安裝 LeviLamina」已開啟並選了最新的「LeviLamina 版本」，「實例隔離」已開啟，還有「安裝」按鈕。',
    ),
    scene: 'downloaded',
    hash: '/download',
    steps: async (page, t) => {
      await page.getByRole('dialog').getByRole('button', { name: t('download_manager.install_prompt.confirm') }).click();
      await page.getByText(t('downloadpage.install_folder.confirm_title'), { exact: true }).waitFor();
      await page.getByRole('textbox').first().fill(INSTANCE.name); // the first field of the page: the name
      await page.getByText(t('downloadpage.install_folder.enable_isolation'), { exact: true }).waitFor();
    },
    // The whole page, which is longer than the window: the height of its scrolling content.
    height: (page) =>
      page.evaluate(() => {
        const scrollers = [...document.querySelectorAll('#main-content *')].filter(
          (el) => ['auto', 'scroll'].includes(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight,
        );
        if (scrollers.length === 0) throw new Error('The install page does not scroll: no height to grow to.');
        return Math.max(...scrollers.map((el) => el.scrollHeight - el.clientHeight)) + window.innerHeight;
      }),
    targets: async (page, t) => ({
      name: await box(page.getByRole('textbox').first()),
      leviLamina: union(
        await around(page, t('downloadpage.install.levilamina_label'), { minWidth: 800, bordered: true }),
        await around(page, t('downloadpage.install.ll_version_label'), { minWidth: 800, bordered: true }),
      ),
      isolation: await around(page, t('downloadpage.install_folder.enable_isolation'), { minWidth: 800, bordered: true }),
      install: await box(page.getByRole('button', { name: t('downloadpage.mirror.install_button'), exact: true })),
    }),
    notes: (r) => [
      {
        kind: 'callout', n: 1, side: 'left', target: r('name'),
        label: L('The name of the instance: Survival.', '实例的名称：Survival。', '實例的名稱：Survival。'),
      },
      { kind: 'box', target: r('leviLamina') },
      {
        kind: 'callout', n: 2, side: 'left', target: r('leviLamina'),
        label: L(
          'On, with the newest version: LeviLamina is installed with the game.',
          '保持打开，选最新版本：LeviLamina 会和游戏一起安装。',
          '保持開啟，選最新版本：LeviLamina 會和遊戲一起安裝。',
        ),
      },
      { kind: 'box', target: r('isolation') },
      {
        kind: 'callout', n: 3, side: 'left', target: r('isolation'),
        label: L(
          'On: the worlds and settings of the instance stay in its own folder.',
          '保持打开：实例的世界和设置保存在它自己的文件夹里。',
          '保持開啟：實例的世界和設定保存在它自己的資料夾裡。',
        ),
      },
      { kind: 'arrow', side: 'right', target: r('install'), label: L('Then install', '然后安装', '然後安裝') },
    ],
  },
  {
    name: 'play-with-mods-06-launch',
    title: L(
      'The "Launch" page of LeviLauncher: the "Current Instance" is "Survival", with LeviLamina, and "Launch" starts it.',
      'LeviLauncher 的“启动”页面：“当前实例”为“Survival”，装有 LeviLamina，“启动”按钮启动它。',
      'LeviLauncher 的「啟動」頁面：「目前實例」為「Survival」，裝有 LeviLamina，「啟動」按鈕啟動它。',
    ),
    scene: 'installed',
    hash: '/',
    steps: async (page) => page.getByTestId('primary-launch-button').waitFor(),
    targets: async (page, t) => ({
      // The button of the instance picker: it says "Current Instance" and the name.
      instance: await box(page.getByRole('button', { name: t('launcherpage.currentVersion') })),
      launch: await box(page.getByTestId('primary-launch-button')),
      gear: await box(page.getByRole('button', { name: t('launcherpage.tip.quick_actions_menu') })),
    }),
    notes: (r) => [
      { kind: 'box', target: r('instance') },
      { kind: 'arrow', side: 'right', target: r('launch'), label: L('Start the game', '启动游戏', '啟動遊戲') },
      { kind: 'ellipse', target: r('gear') },
      {
        kind: 'callout', n: 1, side: 'bottom', target: r('gear'),
        label: L(
          'The quick actions of the instance; the first is "Instance Settings".',
          '实例的快捷操作，第一项是“实例设置”。',
          '實例的快捷操作，第一項是「實例設定」。',
        ),
      },
    ],
  },
  {
    name: 'play-with-mods-07-gameinput',
    title: L(
      'The dialog "GameInput Component Missing" on the Launch page, with the buttons "Quit Launcher" and "Install Now".',
      '“启动”页面上的“缺少 GameInput 组件”对话框，按钮为“退出启动器”和“立即安装”。',
      '「啟動」頁面上的「缺少 GameInput 元件」對話框，按鈕為「退出啟動器」和「立即安裝」。',
    ),
    scene: 'prerequisite',
    hash: '/',
    steps: async (page) => page.getByRole('dialog').waitFor(),
    targets: async (page, t) => ({
      install: await box(page.getByRole('dialog').getByRole('button', { name: t('launcherpage.gameinput.missing.install_now') })),
    }),
    notes: (r) => [
      { kind: 'arrow', side: 'right', target: r('install'), label: L('Install what is missing', '安装缺少的组件', '安裝缺少的元件') },
    ],
  },
  {
    name: 'play-with-mods-08-levimc-mods',
    title: L(
      'The page "LeviMC Mods" in LeviLauncher, searched for LeviOptimize: one result, by LiteLDev.',
      'LeviLauncher 的“LeviMC 模组”页面，搜索了 LeviOptimize：一个结果，作者是 LiteLDev。',
      'LeviLauncher 的「LeviMC 模組」頁面，搜尋了 LeviOptimize：一個結果，作者是 LiteLDev。',
    ),
    scene: 'installed',
    hash: '/',
    steps: searchMods,
    targets: async (page, t) => ({
      // The whole search box (its InputGroup: the magnifier and the field), not only the field.
      search: await box(page.getByPlaceholder(t('catalog.search_placeholder')).locator('xpath=..')),
      mod: await around(page, 'LeviOptimize', { minWidth: 800 }),
    }),
    notes: (r) => [
      { kind: 'box', target: r('search') },
      { kind: 'arrow', side: 'bottom', target: r('mod'), label: L('Open the mod', '打开这个模组', '打開這個模組') },
    ],
  },
  {
    name: 'play-with-mods-09-mod-versions',
    title: L(
      'The "Versions" tab of LeviOptimize in LeviLauncher: the "client" variant, and version 0.18.0 for Minecraft 1.26.60.05 with its "Install" button.',
      'LeviLauncher 中 LeviOptimize 的“版本”标签页：“client”变体，以及适用于 Minecraft 1.26.60.05 的 0.18.0 版本和它的“安装”按钮。',
      'LeviLauncher 中 LeviOptimize 的「版本」分頁：「client」變體，以及適用於 Minecraft 1.26.60.05 的 0.18.0 版本和它的「安裝」按鈕。',
    ),
    scene: 'installed',
    hash: '/',
    steps: (page, t, data) => modVersions(page, t, data.mod.version),
    targets: async (page, t, data) => ({
      variant: await box(page.getByRole('button', { name: /#client/ })),
      version: await around(page, `LeviOptimize ${data.mod.version}`, { minWidth: 800 }),
      install: await box(page.locator(`button[aria-label*="LeviOptimize ${data.mod.version}"]`)),
    }),
    notes: (r) => [
      {
        kind: 'callout', n: 1, side: 'right', target: r('variant'),
        label: L(
          'The build for the game client: keep it.',
          '游戏客户端用的构建：保持不变。',
          '遊戲客戶端用的建置：保持不變。',
        ),
      },
      { kind: 'box', target: r('version') },
      { kind: 'arrow', side: 'right', target: r('install'), label: L('Install this version', '安装这个版本', '安裝這個版本') },
    ],
  },
  {
    name: 'play-with-mods-10-target-instance',
    title: L(
      'The dialog "Select Target Instance": the instance "Survival" (1.26.60.05), the variant "client", version 0.18.0, and the button "Install".',
      '“选择目标实例”对话框：实例“Survival”（1.26.60.05）、变体“client”、版本 0.18.0，以及“安装”按钮。',
      '「選擇目標實例」對話框：實例「Survival」（1.26.60.05）、變體「client」、版本 0.18.0，以及「安裝」按鈕。',
    ),
    scene: 'installed',
    hash: '/',
    steps: async (page, t, data) => {
      await modVersions(page, t, data.mod.version);
      await page.locator(`button[aria-label*="LeviOptimize ${data.mod.version}"]`).click();
      await page.getByRole('dialog').getByText(t('catalog.files.select_instance_title')).waitFor();
    },
    targets: async (page, t) => {
      const dialog = page.getByRole('dialog');
      return {
        instance: await box(dialog.getByRole('button', { name: new RegExp(INSTANCE.name) })),
        install: await box(dialog.getByRole('button', { name: t('catalog.files.install'), exact: true })),
      };
    },
    notes: (r) => [
      { kind: 'box', target: r('instance') },
      { kind: 'arrow', side: 'right', target: r('install'), label: L('Install into Survival', '安装到 Survival', '安裝到 Survival') },
    ],
  },
  {
    name: 'play-with-mods-11-manage-mods',
    title: L(
      'The "Mods" page of the instance "Survival": LeviOptimize 0.18.0 is installed and on; "Import" adds a mod from a file.',
      '实例“Survival”的“模组”页面：LeviOptimize 0.18.0 已安装并启用；“导入资源”从文件添加模组。',
      '實例「Survival」的「模組」頁面：LeviOptimize 0.18.0 已安裝並啟用；「匯入資源」從檔案加入模組。',
    ),
    scene: 'mod',
    hash: '/',
    steps: async (page, t) => {
      await page.getByRole('button', { name: t('moddedcard.manage') }).click();
      await page.getByRole('switch').first().waitFor();
    },
    targets: async (page, t) => ({
      mod: await around(page, 'LeviOptimize', { minWidth: 800 }),
      toggle: await box(page.getByRole('switch'), { visible: true }),
      import: await box(page.getByRole('button', { name: t('common.import_resources') })),
    }),
    notes: (r) => [
      { kind: 'box', target: r('mod') },
      {
        kind: 'callout', n: 1, side: 'left', target: r('toggle'),
        label: L('Turns the mod on or off.', '启用或禁用这个模组。', '啟用或停用這個模組。'),
      },
      { kind: 'arrow', side: 'top', target: r('import'), label: L('Add a mod from a file', '从文件添加模组', '從檔案加入模組') },
    ],
  },
  {
    name: 'play-with-mods-12-loader',
    title: L(
      'The "Loader" tab of the "Instance Settings" of Survival: LeviLamina 26.60.13 is installed, with the buttons "Remove" and "Reinstall".',
      'Survival 的“实例设置”中的“加载器”标签页：已安装 LeviLamina 26.60.13，有“移除”和“重装”按钮。',
      'Survival 的「實例設定」中的「載入器」分頁：已安裝 LeviLamina 26.60.13，有「移除」和「重裝」按鈕。',
    ),
    scene: 'installed',
    hash: '/',
    steps: async (page, t) => {
      await page.getByRole('button', { name: t('launcherpage.tip.quick_actions_menu') }).click();
      await page.getByRole('menuitem', { name: t('launcherpage.go_version_settings') }).click();
      await page.getByRole('tab', { name: t('versions.edit.tabs.loader') }).click();
      await page.getByText(INSTANCE.leviLamina, { exact: true }).waitFor();
    },
    targets: async (page, t) => ({
      tab: await box(page.getByRole('tab', { name: t('versions.edit.tabs.loader') })),
      card: await around(page, 'LeviLamina', { minWidth: 800 }),
    }),
    notes: (r) => [
      { kind: 'box', target: r('tab') },
      { kind: 'box', target: r('card') },
      {
        kind: 'callout', n: 1, side: 'left', target: r('card'),
        label: L(
          'Install, reinstall or remove LeviLamina in this instance.',
          '在这个实例里安装、重装或移除 LeviLamina。',
          '在這個實例裡安裝、重裝或移除 LeviLamina。',
        ),
      },
    ],
  },
  // The pictures of LeviLauncher's main branch (MAIN_COMMIT): add-ons, worlds, shaders, modpacks, and exporting one.
  {
    name: 'add-ons-01-import',
    revision: 'main',
    title: L(
      'The "Resource Management" page of LeviLauncher for the instance "Survival" and player "Steve": the "Import" button, and the cards "Behavior Packs" (1) and "Resource Packs" (2) below.',
      'LeviLauncher 中实例“Survival”、玩家“Steve”的“资源管理”页面：“导入资源”按钮，下方是“行为包”（1）和“资源包”（2）等卡片。',
      'LeviLauncher 中實例「Survival」、玩家「Steve」的「資源管理」頁面：「匯入資源」按鈕，下方是「行為包」（1）和「資源包」（2）等卡片。',
    ),
    scene: 'content',
    hash: '/content',
    steps: async (page, t) => page.getByRole('button', { name: t('import.more_options') }).waitFor(),
    targets: async (page, t) => ({
      import: union(
        await box(page.getByRole('button', { name: t('common.import_resources'), exact: true })),
        await box(page.getByRole('button', { name: t('import.more_options') })),
      ),
      packs: union(
        await around(page, t('contentpage.behavior_packs'), { minWidth: 200, bordered: true }),
        await around(page, t('contentpage.resource_packs'), { minWidth: 200, bordered: true }),
      ),
    }),
    notes: (r) => [
      { kind: 'box', target: r('import') },
      { kind: 'callout', n: 1, side: 'bottom', target: r('import'), label: L('Pick a .mcpack, .mcaddon or .zip file to add to this instance.', '选择 .mcpack、.mcaddon 或 .zip 文件，添加到这个实例。', '選取 .mcpack、.mcaddon 或 .zip 檔案，加入到這個實例。') },
      { kind: 'box', target: r('packs') },
      { kind: 'callout', n: 2, side: 'bottom', target: r('packs'), label: L('Imported packs are listed and counted here.', '导入的包会列在这里并计入数量。', '匯入的資源包和行為包會列在這裡並計入數量。') },
    ],
  },
  {
    name: 'add-ons-02-curseforge',
    revision: 'main',
    title: L(
      'The "CurseForge" page of LeviLauncher with "Class" set to "Addons": Minecraft Bedrock projects, starting with "Better on Bedrock v1.2.1" by xxpoggyislitxx.',
      'LeviLauncher 的“CurseForge”页面，“类型”设为“Addons”：列表中是 Minecraft 基岩版项目，第一项为 xxpoggyislitxx 的“Better on Bedrock v1.2.1”。',
      'LeviLauncher 的「CurseForge」頁面，「類型」設為「Addons」：清單中是 Minecraft 基岩版專案，第一項為 xxpoggyislitxx 的「Better on Bedrock v1.2.1」。',
    ),
    scene: 'installed',
    hash: '/curseforge',
    steps: (page, t) => pickCurseForgeClass(page, t, 'Addons'),
    targets: async (page, t) => ({
      class: await box(curseForgeClass(page, t)),
      project: await around(page, 'Better on Bedrock v1.2.1', { minWidth: 800 }),
    }),
    notes: (r) => [
      { kind: 'box', target: r('class') },
      { kind: 'callout', n: 1, side: 'bottom', target: r('class'), label: L('Choose the kind of content, such as Addons or Texture Packs.', '选择内容类型，例如 Addons 或 Texture Packs。', '選擇內容類型，例如 Addons 或 Texture Packs。') },
      { kind: 'arrow', side: 'right', target: r('project'), label: L('Open a project to install one of its files', '打开项目以安装其中的文件', '開啟專案以安裝其中的檔案') },
    ],
  },
  {
    name: 'add-ons-03-resource-packs',
    revision: 'main',
    title: L(
      'The "Resource Packs" page of the instance "Survival": "Faithful 32x: Bedrock" by Faithful_Resource_Pack and "Waystone\'s!" by OsueaMC, both marked "CurseForge".',
      '实例“Survival”的“资源包”页面：Faithful_Resource_Pack 的“Faithful 32x: Bedrock”和 OsueaMC 的“Waystone\'s!”，都带有“CurseForge”标签。',
      '實例「Survival」的「資源包」頁面：Faithful_Resource_Pack 的「Faithful 32x: Bedrock」和 OsueaMC 的「Waystone\'s!」，都帶有「CurseForge」標籤。',
    ),
    scene: 'content',
    hash: '/content/resourcePacks',
    steps: async (page) => page.getByText('Faithful 32x: Bedrock', { exact: true }).waitFor(),
    targets: async (page, t) => {
      const card = page.getByTestId('pack-card').filter({ hasText: 'Faithful 32x: Bedrock' });
      return {
        card: await box(card),
        source: await box(card.getByText(t('resource.source.curseforge'), { exact: true })),
      };
    },
    notes: (r) => [
      { kind: 'box', target: r('card') },
      { kind: 'callout', n: 1, side: 'top', target: r('source'), label: L('Installed from CurseForge, so LeviLauncher tracks it as a package.', '从 CurseForge 安装，LeviLauncher 会将它作为包来追踪。', '從 CurseForge 安裝，LeviLauncher 會將它作為套件來追蹤。') },
    ],
  },
  {
    name: 'worlds-01-import',
    revision: 'main',
    title: L(
      'The "Resource Management" page of LeviLauncher with "Select Player: Steve" and the menu next to "Import" open, showing "Choose files…" and "Choose folders…".',
      'LeviLauncher 的“资源管理”页面，“选择玩家”为 Steve，“导入资源”旁的菜单已展开，显示“选择文件…”和“选择文件夹…”。',
      'LeviLauncher 的「資源管理」頁面，「選擇玩家」為 Steve，「匯入資源」旁的選單已展開，顯示「選擇檔案…」和「選擇資料夾…」。',
    ),
    scene: 'content',
    hash: '/content',
    steps: async (page, t) => {
      await page.getByRole('button', { name: t('import.more_options') }).click();
      await page.getByRole('menuitem', { name: t('import.choose_folders') }).waitFor();
    },
    // The pointer on "Choose folders…" keeps the menu open and shows which item it is about.
    hover: (page, t) => page.getByRole('menuitem', { name: t('import.choose_folders') }),
    targets: async (page, t) => ({
      player: union(
        await box(page.getByText(`${t('contentpage.select_player')}:`, { exact: true })),
        await box(page.getByText('Steve', { exact: true })),
      ),
      import: union(
        await box(page.getByRole('button', { name: t('common.import_resources'), exact: true })),
        await box(page.getByRole('button', { name: t('import.more_options') })),
      ),
      folders: await box(page.getByRole('menuitem', { name: t('import.choose_folders') })),
    }),
    notes: (r) => [
      { kind: 'box', target: r('player') },
      { kind: 'callout', n: 1, side: 'right', target: r('player'), label: L('A world is imported into this player\'s worlds.', '导入的世界会添加到这个玩家的世界中。', '匯入的世界會加入到這位玩家的世界中。') },
      { kind: 'box', target: r('import') },
      { kind: 'callout', n: 2, side: 'left', target: r('import'), label: L('Pick a .mcworld or .zip file.', '选择一个 .mcworld 或 .zip 文件。', '選取一個 .mcworld 或 .zip 檔案。') },
      { kind: 'box', target: r('folders') },
      { kind: 'callout', n: 3, side: 'right', target: r('folders'), label: L('For a world in an extracted folder (with level.dat).', '用于已解压成文件夹（含 level.dat）的世界。', '用於已解壓縮成資料夾（含 level.dat）的世界。') },
    ],
  },
  {
    name: 'worlds-02-backup',
    revision: 'main',
    title: L(
      'The "Worlds List" page of the instance "Survival" and player "Steve" with "Skyblock" and "Survival World": hovering over "Survival World" shows its action buttons, including "Backup" and "Edit".',
      '实例“Survival”、玩家“Steve”的“世界列表”页面，列出了“Skyblock”和“Survival World”：悬停在“Survival World”上会显示“备份”和“编辑”等操作按钮。',
      '實例「Survival」、玩家「Steve」的「世界清單」頁面，列出了「Skyblock」和「Survival World」：游標移到「Survival World」上會顯示「備份」和「編輯」等操作按鈕。',
    ),
    scene: 'content',
    hash: '/content/worlds',
    steps: async (page) => page.getByText('Survival World', { exact: true }).waitFor(),
    // The actions of a world show while the pointer is on it.
    hover: (page) => page.getByTestId('world-card').filter({ hasText: 'Survival World' }),
    targets: async (page, t) => {
      const card = page.getByTestId('world-card').filter({ hasText: 'Survival World' });
      return {
        card: await box(card),
        backup: await box(card.getByRole('button', { name: t('common.backup') })),
        edit: await box(card.getByRole('button', { name: t('common.edit') })),
      };
    },
    notes: (r) => [
      { kind: 'box', target: r('card') },
      { kind: 'ellipse', target: r('backup') },
      { kind: 'callout', n: 1, side: 'bottom', target: r('backup'), label: L('Saves a copy of the world as a .mcworld file.', '将世界备份保存为一个 .mcworld 文件。', '將世界備份儲存為一個 .mcworld 檔案。') },
      { kind: 'callout', n: 2, side: 'top', target: r('edit'), label: L('Changes the world\'s level.dat settings; back up first.', '修改世界的 level.dat 设置；先备份。', '修改世界的 level.dat 設定；先備份。') },
    ],
  },
  {
    name: 'shaders-01-class',
    revision: 'main',
    title: L(
      'The "CurseForge" page of LeviLauncher with "Class" set to "Shaders (Arke)": Java Edition shader packs, starting with "Complementary Shaders - Reimagined" by EminGT.',
      'LeviLauncher 的“CurseForge”页面，“类型”设为“光影（Arke）”：列表中是 Java 版光影包，第一项为 EminGT 的“Complementary Shaders - Reimagined”。',
      'LeviLauncher 的「CurseForge」頁面，「類型」設為「光影（Arke）」：清單中是 Java 版光影包，第一項為 EminGT 的「Complementary Shaders - Reimagined」。',
    ),
    scene: 'installed',
    hash: '/curseforge',
    steps: (page, t) => pickCurseForgeClass(page, t, t('curseforge.shaders_class')),
    targets: async (page, t) => ({
      class: await box(curseForgeClass(page, t)),
      project: await around(page, 'Complementary Shaders - Reimagined', { minWidth: 800 }),
    }),
    notes: (r) => [
      { kind: 'box', target: r('class') },
      { kind: 'callout', n: 1, side: 'bottom', target: r('class'), label: L('"Shaders (Arke)" lists Java Edition shader packs that Arke runs.', '“光影（Arke）”会列出 Arke 能运行的 Java 版光影包。', '「光影（Arke）」會列出 Arke 能執行的 Java 版光影包。') },
      { kind: 'arrow', side: 'right', target: r('project'), label: L('Open the shader pack you want', '打开想要的光影包', '開啟想要的光影包') },
    ],
  },
  {
    name: 'shaders-02-install',
    revision: 'main',
    title: L(
      'The "Files" tab of "Complementary Shaders - Reimagined" in LeviLauncher under "All Files": "Complementary Reimagined r5.10.1" at the top, with an install icon on each row.',
      'LeviLauncher 中“Complementary Shaders - Reimagined”的“文件”标签页，“全部文件”下：最上方是“Complementary Reimagined r5.10.1”，每行都有安装图标。',
      'LeviLauncher 中「Complementary Shaders - Reimagined」的「檔案」分頁，「全部檔案」下：最上方是「Complementary Reimagined r5.10.1」，每列都有安裝圖示。',
    ),
    scene: 'installed',
    hash: `/curseforge/mod/${CF_SHADER}`,
    steps: async (page, t) => {
      // "Install" at the top opens the tab of the files.
      await page.getByRole('button', { name: t('catalog.files.install'), exact: true }).first().click();
      await page.locator('button[aria-label*="r5.10.1"]').waitFor();
    },
    targets: async (page, t) => ({
      tab: await box(page.getByRole('tab', { name: t('curseforge.mod_tabs.files') })),
      file: await box(page.locator('tr', { hasText: 'r5.10.1' }).first()),
      install: await box(page.locator('button[aria-label*="r5.10.1"]')),
    }),
    notes: (r) => [
      { kind: 'box', target: r('file') },
      { kind: 'arrow', side: 'right', target: r('install'), label: L('Install this version', '安装这个版本', '安裝這個版本') },
    ],
  },
  {
    name: 'shaders-03-packages',
    revision: 'main',
    title: L(
      'The "All Packages" page of the instance "Survival": "Complementary Shaders - Reimagined" ("CurseForge") with its "Uninstall package" button, and Arke 0.1.9 below marked "Dependency" and "LeviMC".',
      '实例“Survival”的“全部包”页面：“Complementary Shaders - Reimagined”（“CurseForge”）及其“卸载包”按钮，下方是带有“依赖”和“LeviMC”标签的 Arke 0.1.9。',
      '實例「Survival」的「全部套件」頁面：「Complementary Shaders - Reimagined」（「CurseForge」）及其「解除安裝套件」按鈕，下方是帶有「相依」和「LeviMC」標籤的 Arke 0.1.9。',
    ),
    scene: 'shaders',
    hash: '/content/packages',
    height: () => 700,
    steps: async (page) => page.getByText('Arke', { exact: true }).waitFor(),
    targets: async (page, t) => {
      const shader = page.getByTestId('package-card').filter({ hasText: 'Complementary Shaders - Reimagined' });
      const arke = page.getByTestId('package-card').filter({ hasText: 'Arke' });
      return {
        shader: await box(shader),
        uninstall: await box(shader.getByRole('button', { name: t('packagespage.uninstall_package') })),
        dependency: await box(arke.getByText(t('packagespage.dependency'), { exact: true })),
      };
    },
    notes: (r) => [
      { kind: 'box', target: r('shader') },
      { kind: 'arrow', side: 'right', target: r('uninstall'), label: L('Remove the shader pack', '移除这个光影包', '移除這個光影包') },
      { kind: 'callout', n: 1, side: 'top', target: r('dependency'), label: L('Arke was installed for the shader pack, which needs it.', '光影包需要 Arke，所以它一并被安装了。', '光影包需要 Arke，所以它一併被安裝了。') },
    ],
  },
  {
    name: 'modpacks-01-category',
    revision: 'main',
    title: L(
      'The "Marketplace" page of LeviLauncher with "Filters" open and "Modpacks" selected under "Category": "Skyblock Starter" by Steve, marked "Modpack".',
      'LeviLauncher 的“资源市场”页面，“筛选”已展开并在“类别”下选了“整合包”：列表中是 Steve 的“Skyblock Starter”，带有“整合包”标签。',
      'LeviLauncher 的「資源市場」頁面，「篩選」已展開並在「類別」下選了「整合包」：清單中是 Steve 的「Skyblock Starter」，帶有「整合包」標籤。',
    ),
    scene: 'content',
    hash: '/mods-catalog',
    catalogue: 'marketplace',
    height: () => 760,
    steps: async (page, t) => {
      await page.getByRole('button', { name: t('catalog.filters.title') }).first().click();
      await modpacksFilter(page, t).click();
      await page.getByText('Skyblock Starter', { exact: true }).waitFor();
    },
    targets: async (page, t) => ({
      category: await box(modpacksFilter(page, t)),
      chip: await box(page.getByTestId('catalog-results').locator('a', { hasText: 'Skyblock Starter' }).getByText(t('catalog.files.modpack'), { exact: true })),
    }),
    notes: (r) => [
      { kind: 'box', target: r('category') },
      { kind: 'callout', n: 1, side: 'right', target: r('category'), label: L('Lists only modpacks.', '只列出整合包。', '只列出整合包。') },
      { kind: 'callout', n: 2, side: 'right', target: r('chip'), label: L('Every modpack in the list is marked "Modpack".', '列表中的每个整合包都带有“整合包”标签。', '清單中的每個整合包都帶有「整合包」標籤。') },
    ],
  },
  {
    name: 'modpacks-02-new-instance',
    revision: 'main',
    title: L(
      'The dialog "Select Target Instance" for "Survival Plus" 1.1.0: "Survival" (1.26.60.05) is not compatible with Minecraft 1.26.51.01 and LeviLamina 26.51.9, with the button "New instance for Minecraft 1.26.51.01" below.',
      '整合包“Survival Plus”版本 1.1.0 的“选择目标实例”对话框：“Survival”（1.26.60.05）与 Minecraft 1.26.51.01 及 LeviLamina 26.51.9 不兼容，下方是“新建 Minecraft 1.26.51.01 实例”按钮。',
      '整合包「Survival Plus」版本 1.1.0 的「選擇目標實例」對話框：「Survival」（1.26.60.05）與 Minecraft 1.26.51.01 及 LeviLamina 26.51.9 不相容，下方是「新建 Minecraft 1.26.51.01 實例」按鈕。',
    ),
    scene: 'content',
    hash: `/mods-catalog/package/${encodeURIComponent(MODPACK_ID)}`,
    catalogue: 'marketplace',
    steps: async (page, t) => {
      // "Install" at the top opens the tab of the versions; "Install" of the newest version opens the dialog.
      await page.getByRole('button', { name: t('catalog.files.install'), exact: true }).first().click();
      await page.locator('button[aria-label*="Survival Plus 1.1.0"]').click();
      await newInstanceButton(page, t).waitFor();
    },
    targets: async (page, t) => {
      const dialog = page.getByRole('dialog');
      return {
        instance: await box(dialog.getByRole('button', { name: new RegExp(INSTANCE.name) })),
        newInstance: await box(newInstanceButton(page, t).locator('xpath=..')),
        button: await box(newInstanceButton(page, t)),
      };
    },
    notes: (r) => [
      { kind: 'callout', n: 1, side: 'left', target: r('instance'), label: L('Pick an instance you already have, if its game version fits the modpack.', '选择已有的实例，前提是它的游戏版本适合这个整合包。', '選擇已有的實例，前提是它的遊戲版本適合這個整合包。') },
      { kind: 'box', target: r('newInstance') },
      { kind: 'arrow', side: 'right', target: r('button'), label: L('Make a new instance for the modpack', '为这个整合包新建实例', '為這個整合包建立新實例') },
    ],
  },
  {
    name: 'modpacks-03-import',
    revision: 'main',
    title: L(
      'The dialog "Import modpack" for "Survival Plus" 1.1.0: it needs Minecraft 1.26.51.01 with LeviLamina 26.51.9, with the buttons "Install into current instance" and "Download game and create".',
      '整合包“Survival Plus”版本 1.1.0 的“导入整合包”对话框：显示需要 Minecraft 1.26.51.01 和 LeviLamina 26.51.9，按钮包括“装入当前实例”和“下载游戏并创建”。',
      '整合包「Survival Plus」版本 1.1.0 的「匯入整合包」對話框：顯示需要 Minecraft 1.26.51.01 和 LeviLamina 26.51.9，按鈕包括「裝入目前實例」和「下載遊戲並建立」。',
    ),
    scene: 'content',
    hash: '/content',
    steps: async (page, t) => {
      // "Import" picks the modpack's ZIP (fixture.js); LeviLauncher reads it as a modpack and asks what to do.
      await page.getByRole('button', { name: t('common.import_resources'), exact: true }).click();
      await page.getByRole('dialog').getByRole('button', { name: t('modpack.import.download_and_create') }).waitFor();
    },
    targets: async (page, t) => {
      const dialog = page.getByRole('dialog');
      return {
        target: await box(dialog.getByText('Survival Plus', { exact: false }).first().locator('xpath=..')),
        create: await box(dialog.getByRole('button', { name: t('modpack.import.download_and_create') })),
        here: await box(dialog.getByRole('button', { name: t('modpack.import.install_here') })),
      };
    },
    notes: (r) => [
      { kind: 'box', target: r('target') },
      { kind: 'callout', n: 1, side: 'left', target: r('target'), label: L('The game version and LeviLamina version the modpack was made for.', '这个整合包所对应的游戏版本和 LeviLamina 版本。', '這個整合包所對應的遊戲版本和 LeviLamina 版本。') },
      { kind: 'callout', n: 2, side: 'bottom', target: r('here'), label: L('Puts the modpack into the instance you have selected instead.', '改将整合包装入你当前选中的实例。', '改將整合包裝入你目前選取的實例。') },
      { kind: 'arrow', side: 'right', target: r('create'), label: L('Create a new instance for it', '为它创建新实例', '為它建立新實例') },
    ],
  },
  {
    name: 'export-modpack-01-share',
    revision: 'main',
    section: 'develop',
    title: L(
      'The "Management" tab of the "Instance Settings" of "Survival": the "Share as modpack" section with the button "Export modpack".',
      '实例“Survival”的“实例设置”中的“管理”标签页：“分享为整合包”区域和“导出整合包”按钮。',
      '實例「Survival」的「實例設定」中的「管理」分頁：「分享為整合包」區塊和「匯出整合包」按鈕。',
    ),
    scene: 'content',
    hash: '/',
    steps: openManagement,
    targets: async (page, t) => ({
      tab: await box(page.getByRole('tab', { name: t('versions.edit.tabs.manage') })),
      section: await around(page, t('modpack.export.section_title'), { minWidth: 800 }),
      button: await box(page.getByRole('button', { name: t('modpack.export.button') })),
    }),
    notes: (r) => [
      { kind: 'box', target: r('tab') },
      { kind: 'box', target: r('section') },
      { kind: 'arrow', side: 'right', target: r('button'), label: L('Export this instance as a modpack', '将这个实例导出为整合包', '將這個實例匯出為整合包') },
    ],
  },
  {
    name: 'export-modpack-02-form',
    revision: 'main',
    section: 'develop',
    title: L(
      'The dialog "Export modpack" for the instance "Survival": "Name" is Survival, "Version" is 1.0.0, "Package ID" is modpack.local/survival, and "Description" is empty.',
      '实例“Survival”的“导出整合包”对话框：“名称”为 Survival，“版本”为 1.0.0，“包 ID”为 modpack.local/survival，“描述”为空。',
      '實例「Survival」的「匯出整合包」對話框：「名稱」為 Survival，「版本」為 1.0.0，「套件 ID」為 modpack.local/survival，「描述」為空。',
    ),
    scene: 'content',
    hash: '/',
    steps: openModpackExport,
    targets: async (page, t) => {
      const dialog = page.getByRole('dialog');
      return {
        fields: union(
          await box(dialog.getByText(t('modpack.export.name'), { exact: true }).locator('xpath=..')),
          await box(dialog.getByRole('textbox').nth(3)), // the description
        ),
        id: await box(dialog.getByRole('textbox').nth(2)),
      };
    },
    notes: (r) => [
      { kind: 'box', target: r('fields') },
      { kind: 'callout', n: 1, side: 'right', target: r('id'), label: L('modpack.local/<name> is enough to share the file; publishing it needs a real ID.', '只分享文件的话，填 modpack.local/<name> 就够了；发布则需要正式的 ID。', '只分享檔案的話，填 modpack.local/<name> 就夠了；發布則需要正式的 ID。') },
    ],
  },
  {
    name: 'export-modpack-03-preview',
    revision: 'main',
    section: 'develop',
    title: L(
      'The dialog "Export modpack" scrolled to its contents: checked items under "Dependencies", "Mod configuration" and "Worlds" ("Survival World" and "Skyblock"), with the button "Export…".',
      '滚动到内容列表的“导出整合包”对话框：“依赖”、“模组配置”和“世界”（“Survival World”和“Skyblock”）下的已勾选项，以及“导出…”按钮。',
      '捲動至內容清單的「匯出整合包」對話框：「依賴」、「模組設定」和「世界」（「Survival World」和「Skyblock」）下的已勾選項目，以及「匯出…」按鈕。',
    ),
    scene: 'content',
    hash: '/',
    height: () => 760, // a taller dialog: every group of the list
    steps: async (page, t) => {
      await openModpackExport(page, t);
      // The list of what goes into the modpack, at the bottom of the dialog.
      await page.getByRole('dialog').getByText('Skyblock', { exact: true }).scrollIntoViewIfNeeded();
    },
    targets: async (page, t) => {
      const dialog = page.getByRole('dialog');
      return {
        world: await box(dialog.getByRole('checkbox', { name: /Skyblock/ }), { visible: true }),
        export: await box(dialog.getByRole('button', { name: t('modpack.export.confirm') })),
      };
    },
    notes: (r) => [
      { kind: 'callout', n: 1, side: 'left', target: r('world'), label: L('Uncheck anything you do not want in the modpack.', '取消勾选不想放进整合包的内容。', '取消勾選不想放進整合包的內容。') },
      { kind: 'arrow', side: 'right', target: r('export'), label: L('Choose where to save the .zip', '选择 .zip 的保存位置', '選擇 .zip 的儲存位置') },
    ],
  },
  {
    name: 'mix-curseforge-01-packages',
    revision: 'main',
    section: 'develop',
    title: L(
      'The "All Packages" page of the instance "Survival" in LeviLauncher: "Complementary Shaders - Reimagined" and "Faithful 32x: Bedrock" with the "CurseForge" chip, and "LeviOptimize" 0.18.0 with the "LeviMC" chip, each with "Uninstall package".',
      'LeviLauncher 中实例“Survival”的“全部包”页面：“Complementary Shaders - Reimagined”和“Faithful 32x: Bedrock”带有“CurseForge”标签，“LeviOptimize”（0.18.0）带有“LeviMC”标签，每项都有“卸载包”。',
      'LeviLauncher 中實例「Survival」的「全部套件」頁面：「Complementary Shaders - Reimagined」和「Faithful 32x: Bedrock」帶有「CurseForge」標籤，「LeviOptimize」（0.18.0）帶有「LeviMC」標籤，每項都有「解除安裝套件」。',
    ),
    scene: 'content',
    hash: '/content/packages',
    height: () => 840, // the packages from CurseForge, then LeviOptimize from the Marketplace
    steps: async (page) => page.getByText('LeviOptimize', { exact: true }).waitFor(),
    targets: async (page, t) => {
      const card = (name) => page.getByTestId('package-card').filter({ hasText: name });
      return {
        curseforge: await box(card('Faithful 32x: Bedrock').getByText(t('resource.source.curseforge'), { exact: true })),
        levimc: await box(card('LeviOptimize').getByText(t('resource.source.catalog'), { exact: true })),
      };
    },
    notes: (r) => [
      { kind: 'ellipse', target: r('curseforge') },
      { kind: 'callout', n: 1, side: 'right', target: r('curseforge'), label: L('A package from CurseForge (curseforge.com/<project id>).', '来自 CurseForge 的包（curseforge.com/<项目 ID>）。', '來自 CurseForge 的套件（curseforge.com/<專案 ID>）。') },
      { kind: 'ellipse', target: r('levimc') },
      { kind: 'callout', n: 2, side: 'right', target: r('levimc'), label: L('A mod from the LeviMC Marketplace; an exported modpack lists both kinds as dependencies at their exact versions instead of copying them into the .zip.', '来自 LeviMC 资源市场的模组；导出的整合包会按确切版本将这两类列为依赖，而不是复制到 .zip 中。', '來自 LeviMC 資源市場的模組；匯出的整合包會依確切版本將這兩類列為依賴，而不是複製到 .zip 中。') },
    ],
  },
  // The pictures of the macOS tabs (platform: 'macos'), and the pictures of the Windows tabs that came with them: of
  // LeviLauncher's main branch, with their texts (title, labels) in texts.json. A picture of macOS that shows the same
  // screen as one of Windows is that shot on macOS (from: its name): its steps and targets, and its notes with the
  // labels of texts.json (n0, n1, …: the notes in order).
  {
    name: 'get-started-macos-02-first-launch',
    from: 'play-with-mods-01-first-launch',
    notes: (r, x) => [
      { kind: 'box', target: r('root') },
      { kind: 'callout', n: 1, side: 'left', target: r('root'), label: x.root },
      { kind: 'arrow', side: 'right', target: r('start'), label: x.start },
    ],
  },
  {
    name: 'get-started-macos-03-wine',
    revision: 'main',
    platform: 'macos',
    scene: 'fresh',
    hash: '/settings',
    query: { wine: 'none' },
    steps: async (page, t) => {
      await page.getByRole('tab', { name: t('settings.tabs.wine') }).click();
      await page.getByRole('button', { name: t('settings.wine.managed.install') }).waitFor();
      // "Version management" open, with the releases of MetalSharp Wine (closed, dom-to-svg would draw what it hides).
      await page.getByText(t('settings.wine.managed.version_manager'), { exact: true }).click();
      await page.getByText(t('settings.wine.managed.version_label'), { exact: true }).waitFor();
    },
    targets: async (page, t) => ({
      tab: await box(page.getByRole('tab', { name: t('settings.tabs.wine') })),
      runtime: union(
        await box(page.getByText(t('settings.wine.runtime'), { exact: true })),
        await box(page.getByRole('button', { name: t('settings.wine.managed.install') })),
      ),
      install: await box(page.getByRole('button', { name: t('settings.wine.managed.install') })),
    }),
    notes: (r, x) => [
      { kind: 'box', target: r('tab') },
      { kind: 'callout', n: 1, side: 'top', target: r('tab'), label: x.tab },
      { kind: 'box', target: r('runtime') },
      { kind: 'arrow', side: 'right', target: r('install'), label: x.install },
    ],
  },
  {
    name: 'get-started-macos-04-rosetta',
    revision: 'main',
    platform: 'macos',
    scene: 'fresh',
    hash: '/settings',
    query: { wine: 'consent' },
    steps: async (page, t) => {
      await page.getByRole('tab', { name: t('settings.tabs.wine') }).click();
      await page.getByRole('button', { name: t('settings.wine.managed.install') }).click();
      await page.getByRole('dialog').getByRole('button', { name: t('settings.wine.managed.rosetta_confirm') }).waitFor();
    },
    targets: async (page, t) => {
      const dialog = page.getByRole('dialog');
      return {
        stages: await box(dialog.locator('ol')),
        confirm: await box(dialog.getByRole('button', { name: t('settings.wine.managed.rosetta_confirm') })),
      };
    },
    notes: (r, x) => [
      { kind: 'callout', n: 1, side: 'left', target: r('stages'), label: x.stages },
      { kind: 'arrow', side: 'right', target: r('confirm'), label: x.confirm },
    ],
  },
  {
    name: 'get-started-macos-05-download',
    revision: 'main',
    platform: 'macos',
    scene: 'fresh',
    hash: '/download',
    steps: async (page) => page.locator('tr', { hasText: INSTANCE.gameVersion }).waitFor(),
    targets: async (page, t) => {
      const row = page.locator('tr', { hasText: INSTANCE.gameVersion });
      return {
        // The filters: "Types", "Status", "Loader", and no package type (GDK or UWP) on macOS.
        filters: union(
          await box(page.getByRole('button', { name: t('downloadpage.topcontent.types'), exact: true })),
          await box(page.getByRole('button', { name: t('downloadpage.topcontent.loader'), exact: true })),
        ),
        signIn: await box(page.getByRole('status').getByRole('button', { name: t('useravatar.sign_in'), exact: true })),
        download: await box(row.getByRole('button')),
      };
    },
    notes: (r, x) => [
      { kind: 'box', target: r('filters') },
      { kind: 'callout', n: 1, side: 'bottom', target: r('filters'), label: x.filters },
      { kind: 'box', target: r('signIn') },
      { kind: 'callout', n: 2, side: 'left', target: r('signIn'), label: x.signIn },
      { kind: 'arrow', side: 'right', target: r('download'), label: x.download },
    ],
  },
  {
    name: 'get-started-macos-06-wine-required',
    revision: 'main',
    platform: 'macos',
    scene: 'downloaded',
    hash: '/download',
    query: { wine: 'none' },
    steps: async (page, t) => {
      await page.getByRole('dialog').getByRole('button', { name: t('download_manager.install_prompt.confirm') }).click();
      await page.getByRole('button', { name: t('settings.wine.managed.open_settings') }).waitFor();
    },
    targets: async (page, t) => ({
      card: await around(page, t('settings.wine.managed.required'), { minWidth: 800, bordered: true }),
      open: await box(page.getByRole('button', { name: t('settings.wine.managed.open_settings') })),
      install: await box(page.getByRole('button', { name: t('downloadpage.mirror.install_button'), exact: true })),
    }),
    notes: (r, x) => [
      { kind: 'box', target: r('card') },
      { kind: 'arrow', side: 'right', target: r('open'), label: x.open },
      { kind: 'callout', n: 1, side: 'bottom', target: r('install'), label: x.install },
    ],
  },
  {
    name: 'play-with-mods-macos-05-install',
    from: 'play-with-mods-05-install',
    targets: async (page, t) => ({
      name: await box(page.getByRole('textbox').first()),
      leviLamina: union(
        await around(page, t('downloadpage.install.levilamina_label'), { minWidth: 800, bordered: true }),
        await around(page, t('downloadpage.install.ll_version_label'), { minWidth: 800, bordered: true }),
      ),
      bridge: await around(page, t('downloadpage.install.wine_bridge_desc'), { minWidth: 800, bordered: true }),
      install: await box(page.getByRole('button', { name: t('downloadpage.mirror.install_button'), exact: true })),
    }),
    notes: (r, x) => [
      { kind: 'callout', n: 1, side: 'left', target: r('name'), label: x.name },
      { kind: 'box', target: r('leviLamina') },
      { kind: 'callout', n: 2, side: 'left', target: r('leviLamina'), label: x.leviLamina },
      { kind: 'box', target: r('bridge') },
      { kind: 'callout', n: 3, side: 'left', target: r('bridge'), label: x.bridge },
      { kind: 'arrow', side: 'right', target: r('install'), label: x.install },
    ],
  },
  {
    name: 'play-with-mods-macos-06-launch',
    revision: 'main',
    platform: 'macos',
    scene: 'installed',
    hash: '/',
    steps: async (page) => page.getByTestId('primary-launch-button').waitFor(),
    targets: launchTargets,
    notes: (r, x) => [
      { kind: 'box', target: r('instance') },
      { kind: 'arrow', side: 'right', target: r('launch'), label: x.launch },
      { kind: 'box', target: r('mods') },
      { kind: 'callout', n: 1, side: 'right', target: r('mods'), label: x.mods },
    ],
  },
  {
    name: 'play-with-mods-macos-07-sign-in',
    revision: 'main',
    platform: 'macos',
    scene: 'installed',
    hash: '/',
    query: { signin: 'pending' },
    steps: async (page, t) => page.getByRole('region', { name: t('gameaccount.title') }).waitFor(),
    targets: async (page, t) => {
      const notice = page.getByRole('region', { name: t('gameaccount.title') });
      return {
        notice: await box(notice),
        code: await box(notice.getByLabel(t('gameaccount.code'))),
        open: await box(notice.getByRole('button', { name: t('gameaccount.open') })),
      };
    },
    notes: (r, x) => [
      { kind: 'focus', target: r('notice') },
      { kind: 'callout', n: 1, side: 'left', target: r('code'), label: x.code },
      { kind: 'arrow', side: 'bottom', target: r('open'), label: x.open },
    ],
  },
  {
    name: 'play-with-mods-macos-08-marketplace',
    revision: 'main',
    platform: 'macos',
    scene: 'installed',
    hash: '/mods-catalog',
    catalogue: 'marketplace',
    steps: async (page, t) => {
      await page.getByPlaceholder(t('catalog.search_placeholder')).fill('LeviOptimize');
      await page.keyboard.press('Enter');
      await page.getByTestId('catalog-results').getByText('LeviOptimize', { exact: true }).first().waitFor();
    },
    targets: async (page, t) => ({
      search: await box(page.getByPlaceholder(t('catalog.search_placeholder')).locator('xpath=..')),
      mod: await box(page.getByTestId('catalog-results').locator('a', { hasText: 'LeviOptimize' }).first()),
    }),
    notes: (r, x) => [
      { kind: 'box', target: r('search') },
      { kind: 'arrow', side: 'bottom', target: r('mod'), label: x.mod },
    ],
  },
  {
    name: 'play-with-mods-macos-12-loader',
    revision: 'main',
    platform: 'macos',
    scene: 'installed',
    hash: '/',
    steps: async (page, t) => {
      await page.getByRole('button', { name: t('launcherpage.tip.quick_actions_menu') }).click();
      await page.getByRole('menuitem', { name: t('launcherpage.go_version_settings') }).click();
      await page.getByRole('tab', { name: t('versions.edit.tabs.loader') }).click();
      await page.getByText(t('versions.edit.loader.wine_bridge_status_enabled'), { exact: true }).waitFor();
      // LeviWineBridge's icon, from the catalogue.
      await page.locator('img[alt="LeviWineBridge"]').waitFor();
      await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0));
    },
    targets: async (page, t) => ({
      tab: await box(page.getByRole('tab', { name: t('versions.edit.tabs.loader') })),
      leviLamina: await around(page, 'LeviLamina', { minWidth: 800 }),
      bridge: await around(page, 'LeviWineBridge', { minWidth: 800 }),
    }),
    notes: (r, x) => [
      { kind: 'box', target: r('tab') },
      { kind: 'box', target: r('bridge') },
      { kind: 'callout', n: 1, side: 'left', target: r('bridge'), label: x.bridge },
    ],
  },
  {
    name: 'add-ons-00-current-instance',
    revision: 'main',
    catalogue: 'marketplace', // the Marketplace of main: Arke and LeviOptimize, with their logos
    scene: 'content',
    hash: '/',
    steps: async (page, t) => {
      await page.getByRole('button', { name: t('launcherpage.currentVersion') }).click();
      await page.getByRole('menuitemradio', { name: new RegExp(INSTANCE.name) }).waitFor();
    },
    hover: (page) => page.getByRole('menuitemradio', { name: new RegExp(INSTANCE.name) }),
    targets: async (page, t) => ({
      picker: await box(page.getByRole('button', { name: t('launcherpage.currentVersion') })),
      instance: await box(page.getByRole('menuitemradio', { name: new RegExp(INSTANCE.name) })),
    }),
    notes: (r, x) => [
      { kind: 'box', target: r('picker') },
      { kind: 'callout', n: 1, side: 'left', target: r('picker'), label: x.picker },
      { kind: 'box', target: r('instance') },
      { kind: 'callout', n: 2, side: 'left', target: r('instance'), label: x.instance },
    ],
  },
  {
    name: 'add-ons-04-launch',
    revision: 'main',
    catalogue: 'marketplace', // the Marketplace of main: Arke and LeviOptimize, with their logos
    scene: 'content',
    hash: '/',
    steps: async (page) => page.getByTestId('primary-launch-button').waitFor(),
    targets: async (page, t) => ({
      instance: await box(page.getByRole('button', { name: t('launcherpage.currentVersion') })),
      launch: await box(page.getByTestId('primary-launch-button')),
      packs: union(
        await around(page, t('contentpage.behavior_packs'), { minWidth: 200 }),
        await around(page, t('contentpage.resource_packs'), { minWidth: 200 }),
      ),
    }),
    notes: (r, x) => [
      { kind: 'box', target: r('instance') },
      { kind: 'arrow', side: 'right', target: r('launch'), label: x.launch },
      { kind: 'box', target: r('packs') },
      { kind: 'callout', n: 1, side: 'right', target: r('packs'), label: x.packs },
    ],
  },
  { name: 'add-ons-macos-01-import', from: 'add-ons-01-import' },
  { name: 'worlds-macos-01-import', from: 'worlds-01-import' },
  {
    name: 'worlds-play-01-launch',
    revision: 'main',
    catalogue: 'marketplace', // the Marketplace of main: Arke and LeviOptimize, with their logos
    scene: 'content',
    hash: '/',
    steps: async (page) => page.getByTestId('primary-launch-button').waitFor(),
    targets: async (page, t) => ({
      instance: await box(page.getByRole('button', { name: t('launcherpage.currentVersion') })),
      launch: await box(page.getByTestId('primary-launch-button')),
      worlds: await around(page, t('contentpage.worlds'), { minWidth: 200 }),
    }),
    notes: (r, x) => [
      { kind: 'box', target: r('instance') },
      { kind: 'arrow', side: 'right', target: r('launch'), label: x.launch },
      { kind: 'box', target: r('worlds') },
      { kind: 'callout', n: 1, side: 'right', target: r('worlds'), label: x.worlds },
    ],
  },
  {
    name: 'worlds-macos-02-backup',
    from: 'worlds-02-backup',
    // On macOS the actions of a world are always shown (WorldsListPage.tsx), not only under the pointer.
    hover: undefined,
  },
  {
    name: 'modpacks-00-sign-in',
    revision: 'main',
    catalogue: 'marketplace', // the Marketplace of main: Arke and LeviOptimize, with their logos
    scene: 'content',
    hash: '/download',
    steps: async (page) => page.locator('tr', { hasText: INSTANCE.gameVersion }).waitFor(),
    targets: signInTargets,
    notes: (r, x) => [
      { kind: 'box', target: r('banner') },
      { kind: 'arrow', side: 'right', target: r('signIn'), label: x.signIn },
      { kind: 'ellipse', target: r('avatar') },
      { kind: 'callout', n: 1, side: 'left', target: r('avatar'), label: x.avatar },
    ],
  },
  { name: 'modpacks-macos-00-sign-in', from: 'modpacks-00-sign-in' },
  { name: 'modpacks-macos-01-category', from: 'modpacks-01-category' },
  { name: 'modpacks-macos-02-new-instance', from: 'modpacks-02-new-instance' },
  { name: 'modpacks-macos-03-import', from: 'modpacks-03-import' },
  {
    name: 'modpacks-04-launch',
    revision: 'main',
    catalogue: 'marketplace', // the Marketplace of main: Arke and LeviOptimize, with their logos
    scene: 'content',
    hash: '/',
    steps: async (page) => page.getByTestId('primary-launch-button').waitFor(),
    targets: launchTargets,
    notes: (r, x) => [
      { kind: 'box', target: r('instance') },
      { kind: 'arrow', side: 'right', target: r('launch'), label: x.launch },
      { kind: 'box', target: r('mods') },
      { kind: 'callout', n: 1, side: 'right', target: r('mods'), label: x.mods },
    ],
  },
  { name: 'modpacks-macos-04-launch', from: 'modpacks-04-launch' },
  {
    name: 'shaders-play-01-launch',
    revision: 'main',
    catalogue: 'marketplace', // the Marketplace of main: Arke and LeviOptimize, with their logos
    scene: 'shaders',
    hash: '/',
    steps: async (page) => page.getByTestId('primary-launch-button').waitFor(),
    targets: launchTargets,
    notes: (r, x) => [
      { kind: 'box', target: r('instance') },
      { kind: 'arrow', side: 'right', target: r('launch'), label: x.launch },
      { kind: 'box', target: r('mods') },
      { kind: 'callout', n: 1, side: 'right', target: r('mods'), label: x.mods },
    ],
  },
  {
    name: 'export-modpack-00-isolation',
    revision: 'main',
    catalogue: 'marketplace', // the Marketplace of main: Arke and LeviOptimize, with their logos
    section: 'develop',
    scene: 'content',
    hash: '/',
    steps: async (page, t) => {
      await page.getByRole('button', { name: t('launcherpage.tip.quick_actions_menu') }).click();
      await page.getByRole('menuitem', { name: t('launcherpage.go_version_settings') }).click();
      await page.getByRole('tab', { name: t('versions.edit.tabs.launch') }).click();
      await page.getByText(t('versions.edit.enable_isolation'), { exact: true }).waitFor();
    },
    targets: async (page, t) => ({
      type: await box(page.getByText('GDK', { exact: true }).first()),
      tab: await box(page.getByRole('tab', { name: t('versions.edit.tabs.launch') })),
      isolation: await around(page, t('versions.edit.enable_isolation'), { minWidth: 800 }),
    }),
    notes: (r, x) => [
      { kind: 'ellipse', target: r('type') },
      { kind: 'callout', n: 1, side: 'bottom', target: r('type'), label: x.type },
      { kind: 'box', target: r('isolation') },
      { kind: 'callout', n: 2, side: 'left', target: r('isolation'), label: x.isolation },
    ],
  },
  { name: 'export-modpack-macos-00-isolation', from: 'export-modpack-00-isolation' },
  { name: 'export-modpack-macos-01-share', from: 'export-modpack-01-share' },
  {
    name: 'export-modpack-04-test',
    revision: 'main',
    catalogue: 'marketplace', // the Marketplace of main: Arke and LeviOptimize, with their logos
    section: 'develop',
    scene: 'content',
    hash: '/content',
    query: { modpack: 'exported' },
    steps: async (page, t) => {
      // "Import" picks the exported Survival.zip (fixture.js); LeviLauncher reads it as a modpack and asks what to do.
      await page.getByRole('button', { name: t('common.import_resources'), exact: true }).click();
      await page.getByRole('dialog').getByRole('button', { name: t('modpack.import.download_and_create') }).waitFor();
    },
    targets: async (page, t) => {
      const dialog = page.getByRole('dialog');
      return {
        dialog: await box(dialog),
        create: await box(dialog.getByRole('button', { name: t('modpack.import.download_and_create') })),
      };
    },
    notes: (r, x) => [
      { kind: 'focus', target: r('dialog') },
      { kind: 'arrow', side: 'right', target: r('create'), label: x.create },
    ],
  },
  { name: 'export-modpack-macos-04-test', from: 'export-modpack-04-test' },
];

// A picture of macOS made from one of Windows (from): its scene, steps and targets, on macOS, of main; its notes with
// the labels of texts.json (those of a shot that takes them, or n0, n1, …: the labels in the order of its notes).
for (const shot of SHOTS) {
  if (!shot.from) continue;
  const base = SHOTS.find((s) => s.name === shot.from);
  if (!base) throw new Error(`${shot.name}: no picture is called ${shot.from}.`);
  for (const [key, value] of Object.entries(base)) {
    if (!(key in shot) && !['name', 'title', 'notes'].includes(key)) shot[key] = value;
  }
  shot.revision = 'main';
  shot.platform = shot.platform || 'macos';
  const notes = base.notes;
  if (!notes) throw new Error(`${shot.name}: ${shot.from} has no notes.`);
  if (!shot.notes) {
    shot.notes = notes.length >= 2
      ? (r, x) => notes(r, x)
      : (r, x) => notes(r, x).map((note, i) => (note.label ? { ...note, label: x[`n${i}`] } : note));
  }
}

/** The title and the labels of a shot: its own, or those of texts.json, or (to try a shot) their ids. */
function textsOf(shot) {
  const own = TEXTS[shot.name];
  const id = (key) => L(`[${key}]`, `[${key}]`, `[${key}]`);
  return {
    title: shot.title || own?.title || id(shot.name),
    labels: new Proxy(own?.labels || {}, {
      get: (labels, key) => {
        if (labels[key]) return labels[key];
        if (own) throw new Error(`${shot.name}: texts.json has no label "${String(key)}".`);
        return id(String(key));
      },
    }),
    complete: Boolean(shot.title || own),
  };
}

// ---------------------------------------------------------------------------------------------------------------------

const round = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v * 100) / 100]));

/**
 * How the pictures of the interface are traced (dom-to-svg, vectorize.mjs): at 2 cells a CSS pixel, as the browser
 * draws them at 2× and, a pixel of the screen at 1× being 2 × 2 cells, as it draws them at 1×; the logo of LeviLauncher,
 * a few greens, with 256 colours, the icons (painted art) with enough colours that their gradients do not band; the
 * darkest layers last (the browser draws the dark strokes of a picture shown small darker at 1× than at 2×).
 */
function traceOptions(image) {
  if (/ic_leaf_logo/.test(image.src)) return { scale: 2, colors: 256, order: 'darkness' };
  // The art of CurseForge projects and of Arke, and the default picture of a world: photos and renders, several to a
  // window, with fewer colours, that the picture stays under 600 KB.
  if (/forgecdn\.net|githubusercontent\.com|world-preview/.test(image.src)) return { scale: 2, colors: TRACE_COLORS, order: 'darkness' };
  return { scale: 2, colors: 512, order: 'darkness' };
}
const TRACE_COLORS = Number(process.env.LEVIMC_TRACE_COLORS || 96);

/** Opens the launcher in the scene of a shot, at a pixel density, and runs its steps. */
async function openShot(browser, shot, lang, t, data, scale) {
  const context = await browser.newContext({
    viewport: WINDOW,
    deviceScaleFactor: scale,
    colorScheme: 'light',
    reducedMotion: 'reduce',
    locale: BROWSER_LOCALES[lang],
    timezoneId: 'UTC',
  });
  // The day of the snapshot of data/ for the pictures of main, which show how long ago things were updated.
  if (shot.revision === 'main') await context.clock.setFixedTime(MAIN_DATE);
  await context.addInitScript((d) => {
    /** @type {Window & { __levimcShotsData?: unknown }} */ (window).__levimcShotsData = d;
  }, data);
  // The pictures of macOS read LeviWineBridge from the Marketplace of main (data/marketplace).
  await routeNetwork(context, shot.catalogue || (shot.platform === 'macos' ? 'marketplace' : undefined));
  if ((shot.platform || 'windows') === 'windows') await useWindowsMono(context);
  else await useMacMono(context);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const query = new URLSearchParams({
    scenario: 'normal', lang: LOCALES[lang], scene: shot.scene, os: PLATFORMS[shot.platform || 'windows'].os, ...shot.query,
  });
  await page.goto(`${BASE}?${query}#${shot.hash}`);
  await page.locator('#main-content').waitFor();
  await settle(page);
  const tl = (key) => t(lang, key);
  if (shot.steps) await shot.steps(page, tl, data);
  if (shot.height) await page.setViewportSize({ width: WINDOW.width, height: Math.ceil(await shot.height(page)) });
  await settle(page);
  if (shot.hover) {
    // Rests the pointer on an element (its center), then waits again for the window to stop changing.
    const r = await box(await shot.hover(page, tl, data));
    await settle(page, { x: r.x + r.width / 2, y: r.y + r.height / 2 });
  }
  if (errors.length) throw new Error(`${shot.name} (${lang}): ${errors.join('; ')}`);
  return { context, page, tl };
}

async function captureShot(browser, shot, lang, t, data, fonts) {
  const { context, page, tl } = await openShot(browser, shot, lang, t, data, SCALE);
  try {
    assertDesensitized(await shownText(page));
    const targets = Object.fromEntries(Object.entries(await shot.targets(page, tl, data)).map(([k, r]) => [k, round(r)]));
    const warnings = [];
    let drawn = '';
    let svg = await domToSvg(page, {
      ...fonts, prefix: 'll-', images: traceOptions, onWarning: (m) => warnings.push(m), onText: (text) => (drawn = text),
    });
    if (shot.platform === 'macos') svg = withTrafficLights(svg);
    for (const w of warnings) console.warn(`  ${shot.name} (${lang}): ${w}`);
    assertDesensitized(drawn); // what the vector screen draws, character by character
    const file = path.join(here, 'screens', lang, `${shot.name}.svg`);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, svg);
    if (REFERENCE) {
      // The real window in the same state, to compare the vector screen with: at 2× here, at 1× in a window of its own.
      const ref = path.join(REFERENCE, lang);
      mkdirSync(ref, { recursive: true });
      writeFileSync(path.join(ref, `${shot.name}@2x.png`), await page.screenshot());
      const one = await openShot(browser, shot, lang, t, data, 1);
      writeFileSync(path.join(ref, `${shot.name}@1x.png`), await one.page.screenshot());
      await one.context.close();
    }
    return targets;
  } finally {
    await context.close();
  }
}

/** Writes shots.json, which keeps every picture (a run with --only replaces only its own), and the SVGs of `spec`. */
async function save(spec, out) {
  const file = path.join(here, 'shots.json');
  const order = SHOTS.map((s) => s.name);
  const specs = [...(existsSync(file) ? json(file) : []).filter((s) => s.name !== spec.name), spec]
    .filter((s) => order.includes(s.name))
    .sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
  writeFileSync(file, `${JSON.stringify(specs, null, 2)}\n`);
  for (const result of await writeShots(spec, out, { baseDir: here })) {
    console.log(`${result.changed ? 'wrote    ' : 'unchanged'} ${path.relative(tutorials, result.file)}`);
  }
}

/**
 * Consolas, the monospace font of Windows, for the few texts of the interface in font-mono. Its stack ("ui-monospace,
 * SFMono-Regular, Menlo, Monaco, Consolas, …") gives Consolas in LeviLauncher's WebView2 on Windows, which does not
 * know ui-monospace; elsewhere the browser would take the font of its OS. So every window of the pictures is given
 * Consolas, from the folder of the fonts of Windows (LEVIMC_SHOTS_WINDOWS_FONTS on another OS: a copy of
 * consola.ttf and consolab.ttf, which are not part of the repository).
 */
const WINDOWS_FONTS = process.env.LEVIMC_SHOTS_WINDOWS_FONTS || 'C:/Windows/Fonts';
const MONO = { 400: 'consola.ttf', 700: 'consolab.ttf' };
function monoFonts() {
  const files = Object.fromEntries(Object.entries(MONO).map(([w, f]) => [w, path.join(WINDOWS_FONTS, f)]));
  const missing = Object.values(files).filter((f) => !existsSync(f));
  if (missing.length) throw new Error(`Consolas is not found (${missing.join(', ')}): set LEVIMC_SHOTS_WINDOWS_FONTS.`);
  return { Consolas: files };
}

/**
 * A font file as Chromium takes it: without its empty tables. Some copies of Consolas (those of Microsoft Office for
 * Mac) have an empty "prep" table, for which Chromium's font sanitizer (OTS) refuses the whole file and the window falls
 * back to another font. The table directory is rewritten in place, without them; no other byte moves, so every table
 * stays where it was. The vector screens read the glyphs from the file itself (fontkit), not from this copy.
 */
function withoutEmptyTables(bytes) {
  const font = Buffer.from(bytes);
  const count = font.readUInt16BE(4);
  const records = [];
  for (let i = 0; i < count; i++) {
    const record = font.subarray(12 + i * 16, 28 + i * 16);
    if (record.readUInt32BE(12) > 0) records.push(Buffer.from(record));
  }
  if (records.length === count) return font;
  const log2 = Math.floor(Math.log2(records.length));
  font.writeUInt16BE(records.length, 4);
  font.writeUInt16BE(2 ** log2 * 16, 6); // searchRange
  font.writeUInt16BE(log2, 8); // entrySelector
  font.writeUInt16BE(records.length * 16 - 2 ** log2 * 16, 10); // rangeShift
  font.fill(0, 12, 12 + count * 16);
  records.forEach((record, i) => record.copy(font, 12 + i * 16));
  return font;
}

/** Serves Consolas to the window and makes font-mono use it, as on Windows. */
async function useWindowsMono(context) {
  await context.route('http://levimc-shots.fonts/**', (route) =>
    route.fulfill({
      body: withoutEmptyTables(readFileSync(path.join(WINDOWS_FONTS, path.basename(new URL(route.request().url()).pathname)))),
      headers: { 'content-type': 'font/ttf', 'access-control-allow-origin': '*' },
    }),
  );
  await context.addInitScript((mono) => {
    const style = document.createElement('style');
    style.textContent =
      Object.entries(mono).map(([w, f]) => `@font-face{font-family:Consolas;src:url(http://levimc-shots.fonts/${f});font-weight:${w}}`).join('') +
      ':root{--font-mono:Consolas,"Liberation Mono","Courier New","MiSans",sans-serif !important}';
    document.addEventListener('DOMContentLoaded', () => document.head.append(style));
  }, MONO);
}

/**
 * The monospace font of macOS, for the few texts of the interface in font-mono: its stack begins with ui-monospace,
 * which WKWebView gives as SF Mono, the system's own font (never part of the repository). The window is given it by
 * name, as Consolas on Windows (useWindowsMono): dom-to-svg finds the family a stack uses by measuring it in a canvas,
 * which does not know ui-monospace.
 */
const MAC_MONO = process.env.LEVIMC_SHOTS_MAC_MONO || '/System/Library/Fonts/SFNSMono.ttf';

/** Serves SF Mono to the window and makes font-mono use it, as WKWebView does on macOS. */
async function useMacMono(context) {
  await context.route('http://levimc-shots.fonts/SFNSMono.ttf', (route) =>
    route.fulfill({ body: readFileSync(MAC_MONO), headers: { 'content-type': 'font/ttf', 'access-control-allow-origin': '*' } }),
  );
  await context.addInitScript(() => {
    const style = document.createElement('style');
    style.textContent =
      '@font-face{font-family:"SF Mono";src:url(http://levimc-shots.fonts/SFNSMono.ttf);font-weight:100 900}' +
      ':root{--font-mono:"SF Mono","MiSans",sans-serif !important}';
    document.addEventListener('DOMContentLoaded', () => document.head.append(style));
  });
}

/**
 * The traffic lights of macOS, which the window of LeviLauncher has over its top left corner (main_darwin.go:
 * MacTitleBarHiddenInsetUnified; the top bar keeps 78 pixels free for them, useMacTrafficLightInset.ts). macOS draws
 * them, not the WebView, so they are added to the screen: three circles of 14 pixels at the place and size AppKit gives
 * the buttons of such a window (measured on macOS with an NSWindow of the same style: x 19, 42, 65 and y 19), in the
 * colours of the buttons of a window in front (close, minimize, zoom).
 */
const TRAFFIC_LIGHTS = [
  { x: 26, fill: '#ff5f57', stroke: '#e14640' },
  { x: 49, fill: '#febc2e', stroke: '#dfa023' },
  { x: 72, fill: '#28c840', stroke: '#1dad2b' },
];
function withTrafficLights(svg) {
  const lights = TRAFFIC_LIGHTS.map((l) => `<circle cx="${l.x}" cy="26" r="6.75" fill="${l.fill}" stroke="${l.stroke}" stroke-width="0.5"/>`).join('');
  const end = svg.lastIndexOf('</svg>');
  if (end < 0) throw new Error('A vector screen without </svg>.');
  return `${svg.slice(0, end)}<g data-macos-traffic-lights="">${lights}</g>${svg.slice(end)}`;
}

/** The fonts dom-to-svg draws the text of the window with, on an OS: MiSans, and the monospace font of the OS. */
function fontsOf(dir, platform, fontkit) {
  const misans = { MiSans: { 500: path.join(dir, FONT_FILE) } };
  if (platform === 'macos') {
    if (!existsSync(MAC_MONO)) throw new Error(`SF Mono is not found (${MAC_MONO}): set LEVIMC_SHOTS_MAC_MONO.`);
    return { fontkit, fonts: { ...misans, 'SF Mono': { 400: MAC_MONO } } };
  }
  return { fontkit, fonts: { ...misans, ...monoFonts() } };
}

async function main() {
  const unknown = [...(only ?? [])].filter((name) => !SHOTS.some((shot) => shot.name === name));
  if (unknown.length) throw new Error(`No picture is called ${unknown.join(', ')}: ${SHOTS.map((s) => s.name).join(', ')}.`);
  // One revision of LeviLauncher a run: that of the pictures asked for (with no --only, those of TAG).
  const shots = SHOTS.filter((shot) => (only ? only.has(shot.name) : (shot.revision || TAG) === TAG));
  const revisions = new Set(shots.map((shot) => shot.revision || TAG));
  if (revisions.size > 1) throw new Error(`The pictures asked for are of ${[...revisions].join(' and ')}: capture each revision in a run of its own.`);
  const dir = prepareLauncher([...revisions][0] || TAG);
  const t = translator(dir);
  const fontkit = createRequire(path.join(dir, 'frontend/package.json'))('fontkit');
  const platforms = new Set(shots.map((shot) => shot.platform || 'windows'));
  const dataOf = Object.fromEntries([...platforms].map((p) => [p, pageData(dir, p)]));
  const fontsOfPlatform = Object.fromEntries([...platforms].map((p) => [p, fontsOf(dir, p, fontkit)]));
  const langs = Object.keys(LOCALES).filter((lang) => !onlyLangs || onlyLangs.has(lang));
  const stop = await startPreview(dir);
  try {
    const { chromium } = await loadPlaywright();
    const browser = await chromium.launch();
    try {
      for (const shot of shots) {
        const at = {};
        for (const lang of langs) {
          const platform = shot.platform || 'windows';
          at[lang] = await captureShot(browser, shot, lang, t, dataOf[platform], fontsOfPlatform[platform]);
          console.log(`captured ${lang}/${shot.name}`);
        }
        if (onlyLangs) continue; // a picture is written with all its languages
        const texts = textsOf(shot);
        if (!texts.complete) throw new Error(`${shot.name} has no texts in texts.json: it is not written.`);
        const r = (key) => Object.fromEntries(Object.keys(LOCALES).map((lang) => [lang, at[lang][key]]));
        const section = shot.section || 'play';
        if (!shot.notes) throw new Error(`${shot.name} has no notes.`);
        await save(
          {
            name: shot.name,
            title: texts.title,
            vector: Object.fromEntries(Object.keys(LOCALES).map((lang) => [lang, `screens/${lang}/${shot.name}.svg`])),
            frame: 'windows',
            out: `../../../pages/${section}/images`,
            notes: shot.notes(r, texts.labels),
          },
          path.join(tutorials, 'pages', section, 'images'),
        );
      }
    } finally {
      await browser.close();
    }
  } finally {
    stop();
  }
}

// Run as a script; imported (by a script that explores the preview), it only gives its helpers.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}

export { box, around, union, pageData, prepareLauncher, routeNetwork, startPreview, translator, useWindowsMono, withoutEmptyTables, BASE, LOCALES };
