// Refreshes data/: the real catalogues the pictures show, as they are today. The pictures are made from this snapshot,
// not from the network, so that making them again gives the same pictures until somebody refreshes it on purpose.
//
//   node scripts/shots/levilauncher-windows/refresh-data.mjs [catalogues] [mods] [marketplace] [curseforge] [macos]
//
// With no part named, every part is refreshed.
//
// catalogues   data/catalogues.json: Minecraft's GDK releases (LeviLauncher's minecraft-windows-gdk-version-db) and the
//              LeviLamina versions of each game version (levilamina-client-version-db), as LeviLauncher fetches them.
// mods         data/mods/...: the entry of LeviOptimize in the LeviMC Mods catalogue (levimc.org/api/v4/mods/index.json),
//              its detail and its icon, served to the launcher in place of levimc.org (the play-with-mods pictures).
// marketplace  data/marketplace/...: the Marketplace of the pictures of LeviLauncher's main branch (add-ons, shaders,
//              modpacks): LeviOptimize and Arke as the catalogue has them, with their details and icons (Arke's logo is
//              on raw.githubusercontent.com: data/raw.githubusercontent.com/), and the modpacks of
//              data/marketplace-modpacks.json. No modpack is in the catalogue yet: those are made up (example.com, by
//              "Steve"), on real mods, and are not fetched.
// curseforge   data/curseforge/...: CurseForge's classes and categories of Minecraft Bedrock and its class "Shaders" of
//              Minecraft (Java) (api.curseforge.com, which answers these without a key), and the projects of PROJECTS
//              with their newest files, as cfwidget.com publishes them (CurseForge's search needs a key: the projects
//              are named here instead); their thumbnails and the icons of their categories in data/media.forgecdn.net/.
// macos        what the pictures of macOS add: LeviWineBridge's detail in the catalogue (data/marketplace/github.com/
//              wzyyyyyyy/LeviWineBridge/, which LeviLauncher reads directly, without the index: the index is not
//              changed) with its icon, and the releases of MetalSharp Wine as LeviLauncher lists them in Settings → Wine
//              (data/macos/wine-releases.json: gameruntime.parseMetalSharpReleases, from GitHub's API).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const data = path.join(here, 'data');
const RAW = 'https://raw.githubusercontent.com/LiteLDev';
const MODS = 'https://levimc.org/api/v4/mods/';
const MOD_ID = 'github.com/LiteLDev/LeviOptimize';
const ARKE_ID = 'github.com/LiteLDev/Arke';
const RELEASES = 12; // the newest GDK releases kept: more than the Download page shows at once
const CURSEFORGE = 'https://api.curseforge.com/v1';
const BEDROCK = 78022; // CurseForge's game id of Minecraft Bedrock
const JAVA = 432; // ... and of Minecraft (Java), whose class "Shaders" LeviLauncher lists for Arke
const SHADERS = 6552;
/** The CurseForge projects the pictures show, by their path on curseforge.com: add-ons of Bedrock, shader packs. */
const PROJECTS = [
  'minecraft-bedrock/addons/better-on-bedrock',
  'minecraft-bedrock/addons/faithful-32x-bedrock',
  'minecraft-bedrock/addons/tree-capitator',
  'minecraft-bedrock/addons/veinminer',
  'minecraft-bedrock/addons/waystones',
  'minecraft/shaders/complementary-reimagined',
  'minecraft/shaders/complementary-unbound',
  'minecraft/shaders/bsl-shaders',
  'minecraft/shaders/photon-shader',
  'minecraft/shaders/solas-shader',
  'minecraft/shaders/sildurs-vibrant-shaders',
];
const FILES = 8; // the newest files kept of each project

const parts = new Set(process.argv.slice(2));
const want = (part) => parts.size === 0 || parts.has(part);

async function get(url, as = 'json') {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return as === 'json' ? response.json() : Buffer.from(await response.arrayBuffer());
}

function write(file, content) {
  const target = path.join(data, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, typeof content === 'string' ? content : content);
  console.log(`wrote data/${file}`);
}

/** Writes the catalogue's detail of a mod and its icon (served from data/<dir>/ in place of levimc.org/mods/). */
async function writeDetail(dir, id) {
  const detail = await get(`${MODS}${id}/index.json`);
  write(`${dir}/${id}/index.json`, `${JSON.stringify(detail)}\n`);
  const icon = new URL(detail.logo);
  if (icon.hostname === 'levimc.org' && icon.pathname.startsWith('/mods/')) {
    write(`${dir}${icon.pathname.replace(/^\/mods/, '')}`, await get(detail.logo, 'bytes'));
  } else if (icon.hostname === 'raw.githubusercontent.com') {
    // capture.mjs serves raw.githubusercontent.com/<path> from data/raw.githubusercontent.com/<path>.
    write(`raw.githubusercontent.com${icon.pathname}`, await get(detail.logo, 'bytes'));
  } else {
    throw new Error(`The icon of ${id} is somewhere the capture does not serve: ${detail.logo}`);
  }
  return detail;
}

if (want('catalogues')) {
  const gdk = await get(`${RAW}/minecraft-windows-gdk-version-db/refs/heads/main/historical_versions.json`);
  const db = await get(`${RAW}/levilamina-client-version-db/refs/heads/main/v2/version-db.json`);
  const catalogues = {
    releaseVersions: gdk.releaseVersions.slice(-RELEASES),
    leviLaminaVersionDB: db.versions,
  };
  write('catalogues.json', `${JSON.stringify(catalogues, null, 2)}\n`);
}

if (want('mods')) {
  // The launcher leaves out of the catalogue every mod whose detail it cannot read, and the pictures show only
  // LeviOptimize: the catalogue is kept with LeviOptimize alone, so that only its detail needs to be kept.
  const index = await get(`${MODS}index.json`);
  index.mods = index.mods.filter((mod) => mod.id === MOD_ID);
  if (index.mods.length !== 1) throw new Error(`${MOD_ID} is not in the catalogue`);
  const detail = await writeDetail('mods', MOD_ID);
  index.stats = { projects: 1, authors: 1, versions: detail.versions.length }; // of the catalogue kept
  write('mods/index.json', `${JSON.stringify(index)}\n`);
}

if (want('marketplace')) {
  // LeviOptimize and Arke as the catalogue has them, and the made-up modpacks (with their details) after them.
  const index = await get(`${MODS}index.json`);
  index.mods = index.mods.filter((mod) => mod.id === MOD_ID || mod.id === ARKE_ID);
  if (index.mods.length !== 2) throw new Error(`${MOD_ID} or ${ARKE_ID} is not in the catalogue`);
  const details = [await writeDetail('marketplace', MOD_ID), await writeDetail('marketplace', ARKE_ID)];
  const modpacks = JSON.parse(readFileSync(path.join(data, 'marketplace-modpacks.json'), 'utf8'));
  for (const { entry, detail } of modpacks) {
    index.mods.push(entry);
    details.push(detail);
    write(`marketplace/${entry.id}/index.json`, `${JSON.stringify(detail)}\n`);
  }
  index.stats = {
    projects: index.mods.length,
    authors: new Set(index.mods.map((mod) => mod.owner)).size,
    versions: details.reduce((n, detail) => n + detail.versions.length, 0),
  };
  write('marketplace/index.json', `${JSON.stringify(index)}\n`);
}

if (want('curseforge')) {
  const bedrock = (await get(`${CURSEFORGE}/categories?gameId=${BEDROCK}`)).data;
  const java = (await get(`${CURSEFORGE}/categories?gameId=${JAVA}`)).data.filter(
    (c) => c.id === SHADERS || c.classId === SHADERS,
  );
  write('curseforge/categories.json', `${JSON.stringify({ [BEDROCK]: bedrock, [JAVA]: java }, null, 2)}\n`);
  const icons = new Set(); // the icons of the categories the projects show
  for (const project of PROJECTS) {
    const p = await get(`https://api.cfwidget.com/${project}`);
    const game = p.type === 'Shaders' ? java : bedrock;
    for (const c of game) if (p.categories.includes(c.name) && c.iconUrl) icons.add(c.iconUrl);
    // What the market shows: not the long description (its pictures, videos and links).
    const kept = {
      id: p.id, title: p.title, summary: p.summary, game: p.game, type: p.type, urls: p.urls, thumbnail: p.thumbnail,
      created_at: p.created_at, downloads: p.downloads, categories: p.categories,
      members: p.members, files: (p.files || []).slice(0, FILES),
    };
    write(`curseforge/projects/${p.id}.json`, `${JSON.stringify(kept, null, 2)}\n`);
    // capture.mjs serves media.forgecdn.net/<path> from data/media.forgecdn.net/<path>.
    const thumbnail = new URL(p.thumbnail);
    if (thumbnail.hostname !== 'media.forgecdn.net') throw new Error(`The thumbnail of ${project} moved: ${p.thumbnail}`);
    write(`media.forgecdn.net${thumbnail.pathname}`, await get(p.thumbnail, 'bytes'));
  }
  for (const icon of icons) {
    const url = new URL(icon);
    if (url.hostname !== 'media.forgecdn.net') throw new Error(`A category icon moved: ${icon}`);
    write(`media.forgecdn.net${url.pathname}`, await get(icon, 'bytes'));
  }
}

if (want('macos')) {
  await writeDetail('marketplace', 'github.com/wzyyyyyyy/LeviWineBridge');
  // internal/gameruntime/install_unix.go: the 20 newest releases of metalsharp/MetalSharp-Wine; neither drafts nor
  // prereleases, those with a MetalSharp-Wine-<version>-x86_64.zip; the first is the newest ("Latest").
  // GitHub's API wants a User-Agent, and limits the calls without a token (GITHUB_TOKEN, if set, is sent).
  const response = await fetch('https://api.github.com/repos/metalsharp/MetalSharp-Wine/releases?per_page=20', {
    headers: { 'user-agent': 'levimc-shots', ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) },
  });
  if (!response.ok) throw new Error(`GitHub's releases of MetalSharp Wine: HTTP ${response.status}`);
  const raw = await response.json();
  /**
   * @type {{
   *   tag: string, version: string, name: string, publishedAt: string, assetName: string, downloadUrl: string,
   *   sha256Url: string, sha256: string, sizeBytes: number, isLatest?: boolean,
   * }[]}
   */
  const releases = [];
  for (const item of raw) {
    if (item.draft || item.prerelease) continue;
    const zip = item.assets.find((a) => a.name.startsWith('MetalSharp-Wine-') && a.name.endsWith('-x86_64.zip'));
    const sums = item.assets.find((a) => a.name === 'SHA256SUMS');
    const version = item.tag_name.trim().replace(/^v/i, '');
    if (!zip || !version) continue;
    releases.push({
      tag: item.tag_name, version, name: item.name.trim() || `MetalSharp Wine ${version}`, publishedAt: item.published_at,
      assetName: zip.name, downloadUrl: zip.browser_download_url, sha256Url: sums?.browser_download_url || '',
      sha256: String(zip.digest || '').replace(/^sha256:/, ''), sizeBytes: zip.size,
    });
  }
  if (releases.length) releases[0].isLatest = true;
  write('macos/wine-releases.json', `${JSON.stringify(releases, null, 2)}\n`);
}
