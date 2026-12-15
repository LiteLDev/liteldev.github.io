// The site's JSON, version 5 (lip v0.40's keys): `/api/v5/mods/index.json`
// (the listing as `/mods/` shows it, unfiltered and in the default order) and
// `/api/v5/mods/<id>/index.json` (the mod page, every version included — the
// page loads another version's manifest from it). Launchers read both.
// Version 5 folds a `tooth.json` version's legacy client variants as the page
// does (`client` into `""`, `client_<y>` into `<y>`, see
// `lib/legacy-variants.ts`). Version 4 (`/api/v4/mods/`) is frozen: the same
// files with every variant as published, for launchers released before
// version 5, which install a legacy client variant by its name.
// Only the server bundle imports this.
import { BASE } from "../base-path";
import { DEFAULT_STATE, runQuery } from "../lib/catalog-query";
import { compareVersions } from "../lib/game-versions";
import { foldEntries, foldSelection, legacyVariantFold } from "../lib/legacy-variants";
import { sidesIn } from "../lib/manifest";
import { versionFormat } from "../lib/manifest";
import {
  API_BASE,
  API_V4_BASE,
  deepLinks,
  getAllVersions,
  getManifestUrl,
  getReleaseUrl,
  ICON_WIDTHS,
  iconPath,
  installCommand,
  isPrerelease,
  modJsonPath,
  modPath,
  ownerAvatar,
} from "../lib/mods";
import { SITE_ORIGIN } from "../page-data";
import type { CatalogEntry, CatalogEntryJson, CatalogJson, ModJson, ModRefJson, RelatedMod, VersionJson } from "../types";
import { listPageRoutes, loadPageData, variantsJson } from "./build-data";
import { loadBuildData } from "./catalog";

const url = (path: string) => `${SITE_ORIGIN}${encodeURI(path)}`;

const ref = ({ id, name, owner, listed }: RelatedMod): ModRefJson => ({ id, name, owner, ...(listed ? { url: url(modPath(id)) } : {}) });

/**
 * A mod's logo for launchers: its own, else the one the build drew (its largest
 * size), else (a build without sharp) its owner's avatar.
 */
const logoUrl = (e: CatalogEntry) =>
  e.logo ?? (e.logoGenerated && e.logoId ? url(iconPath(e.logoId, ICON_WIDTHS.at(-1)!)) : ownerAvatar(e.owner));

/** A version of the JSON: 5 (legacy client variants folded) or 4 (frozen, as published). */
export type ApiVersion = 4 | 5;

const API_BASES: Record<ApiVersion, string> = { 4: API_V4_BASE, 5: API_BASE };

const entryJson = (e: CatalogEntry, api: ApiVersion): CatalogEntryJson => ({
  id: e.id,
  name: e.name,
  description: e.description,
  owner: e.owner,
  logo: logoUrl(e),
  tags: e.tags,
  side: e.side,
  platform: e.platform,
  gameVersions: e.gameVersions,
  games: e.games,
  deps: e.deps,
  ...(e.modpack ? { modpack: true as const } : {}),
  // v4 is frozen as published
  ...(api === 4 ? {} : { kinds: e.kinds }),
  stars: e.stars,
  ...(e.downloads !== undefined ? { downloads: e.downloads } : {}),
  ...(e.license ? { license: e.license } : {}),
  updated: e.updated,
  ...(e.created ? { created: e.created } : {}),
  url: url(modPath(e.id)),
  json: url(modJsonPath(e.id, API_BASES[api])),
  requiredBy: e.requiredBy ?? 0,
});

export async function catalogJson(api: ApiVersion = 5): Promise<CatalogJson> {
  const { catalog } = await loadBuildData();
  const { matched } = runQuery(catalog.entries, DEFAULT_STATE, null);
  return {
    url: url(BASE),
    stats: catalog.stats,
    sort: DEFAULT_STATE.sort as "relevance",
    mods: matched.map((e) => entryJson(e, api)),
  };
}

/** A mod page's JSON; `null` when `id` has no page. */
export async function modJson(id: string, api: ApiVersion = 5): Promise<ModJson | null> {
  const page = await loadPageData(modPath(id));
  if (page.kind !== "mod") return null;
  const data = await loadBuildData();
  const { mod, entry, repository, releases, prerendered } = page;
  const info = prerendered.info ?? mod.info;
  const docs = data.docs.get(id);
  const origins = data.origins.get(id);
  // version 4 names every variant as published
  const fold = api === 5 ? legacyVariantFold(page.lipToml, page.targets) : (name: string) => name;
  const games = data.games.get(id.toLowerCase());
  const versions: VersionJson[] = getAllVersions(mod)
    .sort((a, b) => compareVersions(b, a))
    .flatMap((version) => {
      const doc = docs?.get(version);
      if (!doc) return [];
      const release = releases[version];
      const file = origins?.get(version)?.file;
      const variants = foldEntries(variantsJson(doc), version, fold);
      const versionBuilds = games?.builds.get(version);
      return [
        {
          version,
          // the version says it (a semver pre-release), as in every Resources client; GitHub's flag is not asked
          prerelease: isPrerelease(version),
          ...(release ? { released: release.date } : {}),
          releaseUrl: getReleaseUrl(repository, release),
          manifestUrl: getManifestUrl(repository, version, file),
          ...versionFormat(file),
          info: doc.info,
          variants,
          games: games?.versions.get(version) ?? {},
          ...(api === 5 && versionBuilds && (versionBuilds.server?.length || versionBuilds.client?.length) ? { builds: versionBuilds } : {}),
          deeplinks: Object.fromEntries(Object.entries(variants).map(([variant, entries]) => [variant, deepLinks(id, variant, version, sidesIn(entries))])),
        },
      ];
    });
  const latest = foldSelection(prerendered, fold);
  const latestEntries = versions.find((v) => v.version === latest.version)?.variants[latest.variant];
  const published = Object.values(releases).reduce<string | undefined>((min, r) => (!min || r.date < min ? r.date : min), undefined);
  return {
    url: url(modPath(id)),
    id,
    ...(page.canonical ? { canonical: url(modPath(page.canonical)) } : {}),
    name: info.name || entry.name,
    description: info.description,
    owner: entry.owner,
    logo: logoUrl(entry),
    repository,
    ...(page.hasIssues ? { issues: `${repository}/issues` } : {}),
    releases: `${repository}/releases`,
    stars: entry.stars,
    ...(entry.downloads !== undefined ? { downloads: entry.downloads } : {}),
    updated: entry.updated,
    ...(published ? { published } : {}),
    ...(entry.created ? { created: entry.created } : {}),
    ...(entry.license ? { license: entry.license } : {}),
    side: entry.side,
    platform: entry.platform,
    gameVersions: entry.gameVersions,
    games: entry.games,
    // v4 is frozen as published
    ...(api === 4 ? {} : { kinds: entry.kinds }),
    tags: mod.info.tags ?? [],
    latest: {
      variant: latest.variant,
      version: latest.version,
      install: installCommand(id, latest.variant, latest.version),
      deeplinks: deepLinks(id, latest.variant, latest.version, latestEntries && sidesIn(latestEntries)),
    },
    readmes: prerendered.readmes,
    gallery: page.showcase,
    versions,
    dependencies: Object.fromEntries(Object.entries(page.related).map(([key, related]) => [key, ref(related)])),
    requiredBy: page.dependents.map(ref),
  };
}

/** Every JSON file of both versions, by its path on the site without the leading `/` (`api/v5/mods/…`, `api/v4/mods/…`). */
export async function jsonFiles(): Promise<Map<string, string>> {
  const files = new Map<string, string>();
  const routes = await listPageRoutes();
  for (const api of [5, 4] as const) {
    const base = API_BASES[api];
    files.set(`${base}index.json`.slice(1), JSON.stringify(await catalogJson(api)));
    for (const route of routes) {
      if (route === BASE) continue;
      const id = route.slice(BASE.length, -1);
      const json = await modJson(id, api);
      if (!json) continue;
      files.set(modJsonPath(id, base).slice(1), JSON.stringify(json));
    }
  }
  return files;
}
