// The build-time catalogue: the registry (`server/registry.ts`), enriched with
// what the listing filters and sorts on. GitHub's data is optional — a build
// without GITHUB_TOKEN still ships every page, with the parts that need it
// left out. Only the server bundle (prerender, dev server) imports this; it is
// memoised per build.
import { hasFeaturedTag } from "../data/featured-tags";
import { CLIENT_VERSION_DB_URL, parseClientVersionDb, resolveGames, resolveGameVersions, type LauncherIndex, type ModGames } from "../lib/game-versions";
import { classifyListings, kindsOf, type Listing } from "../lib/listing";
import { LEVILAMINA_PATH, sidesIn, splitDependency, targetOf } from "../lib/manifest";
import { popularity } from "../lib/popularity";
import { interleave, rankScores, trendScores, type RankRow } from "../lib/ranking";
import { updateUrl, type RepositoryRenames } from "../lib/markdown";
import { fetchWithRetry, getAllVersions, getDefaultSelection, ownerOf } from "../lib/mods";
import type { Catalog, CatalogEntry, LipDoc, LipEntry, ModIndex, RelatedMod, VersionTarget } from "../types";
import { fetchRepoMeta, repositoryRenames, type RepoMeta } from "./github";
import { checkIcons, generateLogos } from "./icons";
import { loadRegistry, type ManifestOrigin } from "./registry";

const DESCRIPTION_MAX = 200;

export interface BuildData {
  index: ModIndex;
  /** The listed mods. */
  catalog: Catalog;
  /** Every mod with a page: the listed and the unlisted ones. */
  byId: Map<string, CatalogEntry>;
  /** How each package of the index is shown (see `lib/listing.ts`). */
  listings: Map<string, Listing>;
  meta: Map<string, RepoMeta>;
  renames: RepositoryRenames;
  /** The package file of each mod's default selection (its latest version). */
  latest: Map<string, LipDoc | null>;
  /** Every version's package file, by id and version. */
  docs: Map<string, Map<string, LipDoc>>;
  /** Where each version's package file was read, by id and version. */
  origins: Map<string, Map<string, ManifestOrigin>>;
  /** Every version's dependencies, per variant. */
  launcher: LauncherIndex;
  /** Lower-case id → the game versions of the mod and of each version, per side (`lib/game-versions.ts` resolveGames). */
  games: Map<string, ModGames>;
  /** Lower-case id → the mods whose latest version depends on it. */
  dependents: Map<string, string[]>;
  /** Lower-case id → the id as the index spells it. */
  canonical: Map<string, string>;
}

/** A dependency key (`github.com/o/r#client`) as a lower-case id. */
export const dependencyId = (key: string) => splitDependency(key).id.toLowerCase();

/** Every entry of a package file. */
const entriesOf = (doc: LipDoc | null | undefined): LipEntry[] => Object.values(doc?.variants ?? {}).flat();

const truncate = (text: string) => {
  const chars = [...text.trim()];
  return chars.length > DESCRIPTION_MAX ? `${chars.slice(0, DESCRIPTION_MAX - 1).join("").trimEnd()}…` : chars.join("");
};

const DAY = 86_400_000;

/** A catalogue entry before the listing-wide scores are worked out. */
type UnrankedEntry = Omit<CatalogEntry, "rank" | "popularityRank" | "heat">;

/**
 * A mod as the default order's model sees it (`lib/ranking.ts`): one key per
 * repository (renamed repositories are listed under several ids), and only
 * covariates fixed before anyone could star it. Its age runs from the
 * repository's creation (not `created`, the first release), without GitHub
 * data from the index's update; the owner is then not known.
 */
function rankRow(e: UnrankedEntry, repo: RepoMeta | undefined, withOwner: boolean): RankRow {
  const since = Date.parse(repo?.createdAt ?? e.updated);
  const covariates: Record<string, number> = {
    icon: e.logo ? 1 : 0,
    license: e.license ? 1 : 0,
    featured: hasFeaturedTag(e.tags) ? 1 : 0,
  };
  if (withOwner) covariates["org"] = repo?.orgOwned ? 1 : 0;
  for (const side of e.side) covariates[`side:${side}`] = 1;
  return {
    key: (repo?.url ?? e.id).toLowerCase(),
    stars: e.stars,
    dependents: e.requiredBy ?? 0,
    ageDays: Number.isNaN(since) ? 0 : Math.max(0, (Date.now() - since) / DAY),
    covariates,
    gameVersions: e.gameVersions,
    releases: (repo?.releaseDownloads ?? []).map((r) => ({ ageDays: Math.max(0, (Date.now() - Date.parse(r.date)) / DAY), downloads: r.downloads })),
  };
}

/**
 * LeviLamina version → the client game versions it runs on, from the
 * levilamina-client-version-db (for the versions whose client entries name no
 * `minecraft` range); empty when it cannot be read.
 */
async function loadClientVersionDb(): Promise<Map<string, string[]>> {
  try {
    const res = await fetchWithRetry(CLIENT_VERSION_DB_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const db = parseClientVersionDb(await res.json());
    console.log(`games: the client version db lists ${db.size} LeviLamina versions`);
    return db;
  } catch (error) {
    console.warn(`::warning::games: could not read the client version db (${String(error).split("\n")[0]}); older LeviLamina versions have no client game versions`);
    return new Map();
  }
}

async function build(): Promise<BuildData> {
  const { index, launcher, docs, origins } = await loadRegistry();
  const ids = Object.keys(index.packages);
  const canonical = new Map(ids.map((t) => [t.toLowerCase(), t]));

  const { meta, complete: metaComplete } = await fetchRepoMeta(ids);
  // stars, and the repository's last update
  for (const id of ids) {
    const repo = meta.get(id);
    const pkg = index.packages[id];
    if (!repo || !pkg) continue;
    pkg.stargazer_count = repo.stars;
    pkg.updated_at = repo.updatedAt;
  }
  const latest = new Map(
    ids.map((id) => {
      const selection = getDefaultSelection(index.packages[id]!);
      return [id, (selection && docs.get(id)?.get(selection.version)) ?? null];
    }),
  );
  const renames = repositoryRenames(meta);

  const listings = classifyListings(
    ids.map((id) => {
      const repo = meta.get(id);
      const version = getDefaultSelection(index.packages[id]!)?.version;
      return {
        id,
        doc: latest.get(id) ?? null,
        ...(version ? { version } : {}),
        ...(repo ? { repo } : {}),
        updated: index.packages[id]!.updated_at,
      };
    }),
  );
  const status = (id: string) => listings.get(id)?.status ?? "listed";
  const paged = ids.filter((t) => status(t) !== "excluded");
  const listed = paged.filter((t) => status(t) === "listed");
  logListings(listings);

  // What each mod's latest version depends on, by the id whose page shows it (a dependency on an old name of a
  // repository is one on the name it is listed under), ranges of several entries joined.
  const depsOf = (id: string): Record<string, string> => {
    const ranges = new Map<string, string[]>();
    for (const entry of entriesOf(latest.get(id))) {
      for (const [key, range] of Object.entries(entry.deps)) {
        const bare = splitDependency(key).id;
        const known = canonical.get(bare.toLowerCase());
        const target = pageOf(listings, known) ?? known ?? bare;
        if (target.toLowerCase() === id.toLowerCase()) continue;
        const list = ranges.get(target) ?? [];
        if (!list.includes(range)) list.push(range);
        ranges.set(target, list);
      }
    }
    return Object.fromEntries([...ranges].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([dep, list]) => [dep, list.join(" || ")]));
  };
  const deps = new Map(paged.map((id) => [id, depsOf(id)]));

  // Who depends on whom, from every mod's latest version. Only listed mods count as dependents.
  const dependents = new Map<string, string[]>();
  for (const id of listed) {
    for (const dep of Object.keys(deps.get(id) ?? {})) {
      const key = dep.toLowerCase();
      const list = dependents.get(key) ?? [];
      if (!list.includes(id)) list.push(id);
      dependents.set(key, list);
    }
  }

  // Logos: the manifest's where they load, else one drawn here (server/logo-art.ts).
  const logoUrls = new Map<string, string>();
  for (const id of paged) {
    const url = index.packages[id]!.info.logo;
    // "all": a logo that does not load as an image (an LFS pointer, say) is dropped by checkIcons
    if (url) logoUrls.set(id, updateUrl(url, renames, "all"));
  }
  // the logos that load, each scaled down to the sizes the pages show (server/icons.ts)
  const loadable = await checkIcons(logoUrls.values());
  const generated = await generateLogos(
    new Map(
      paged
        .filter((id) => !loadable.has(logoUrls.get(id) ?? ""))
        .map((id) => {
          const { info } = index.packages[id]!;
          const repo = meta.get(id);
          return [
            id,
            {
              id,
              name: info.name || id.split("/").at(-1)!,
              description: info.description ?? "",
              tags: Array.isArray(info.tags) ? info.tags : [],
              owner: repo ? (repo.url.split("/")[3] ?? ownerOf(id)) : ownerOf(id),
            },
          ];
        }),
    ),
  );
  const gameVersions = resolveGameVersions(launcher);
  const games = resolveGames(docs, await loadClientVersionDb());

  const unranked: UnrankedEntry[] = paged.map((id) => {
    const mod = index.packages[id]!;
    const tags = Array.isArray(mod.info.tags) ? mod.info.tags : [];
    const entries = entriesOf(latest.get(id));
    const repo = meta.get(id);
    const owner = repo ? (repo.url.split("/")[3] ?? ownerOf(id)) : ownerOf(id);
    const logo = logoUrls.get(id);
    return {
      id,
      name: mod.info.name || id.split("/").at(-1)!,
      description: truncate(mod.info.description ?? ""),
      owner,
      ...(logo && loadable.has(logo)
        ? { logo, ...(loadable.get(logo)!.id ? { logoId: loadable.get(logo)!.id } : {}) }
        : generated.has(id)
          ? { logoId: generated.get(id)!, logoGenerated: true as const }
          : {}),
      tags,
      side: sidesIn(entries),
      platform: [...new Set(entries.map((e) => e.platform))].sort(),
      gameVersions: gameVersions.get(id.toLowerCase()) ?? [],
      games: games.get(id.toLowerCase())?.games ?? {},
      deps: deps.get(id) ?? {},
      ...(entries.some((e) => e.modpack) ? { modpack: true as const } : {}),
      kinds: kindsOf(latest.get(id) ?? null),
      ...(dependents.get(id.toLowerCase())?.length ? { requiredBy: dependents.get(id.toLowerCase())!.length } : {}),
      stars: mod.stargazer_count ?? 0,
      ...(repo?.downloads !== undefined ? { downloads: repo.downloads } : {}),
      ...(repo?.license ? { license: repo.license } : {}),
      updated: repo?.latestRelease ?? mod.updated_at,
      // the first release (what "Newest" and the page's "Published" mean), else the repository's creation
      ...(repo?.firstRelease || repo?.createdAt ? { created: repo.firstRelease ?? repo.createdAt } : {}),
    };
  });

  // The default order and popularity are worked out over the listed mods (index.json); the unlisted ones are never sorted.
  const ranked = unranked.filter((e) => status(e.id) === "listed");
  // the build's day (UTC) seeds the draws from each mod's posterior: the order changes from one day to the next
  const day = new Date().toISOString().slice(0, 10);
  const rows = ranked.map((e) => rankRow(e, meta.get(e.id), metaComplete));
  const { scores, model } = rankScores(rows, day);
  const { trend, model: trendModel } = trendScores(rows, day);
  const order = interleave(scores, trend);
  const popular = popularity(ranked);
  const entries: CatalogEntry[] = ranked.map((e, i) => ({ ...e, popularityRank: popular[i]!.k, heat: popular[i]!.heat, rank: order[i]! }));
  const unlisted: CatalogEntry[] = unranked.filter((e) => status(e.id) !== "listed").map((e) => ({ ...e, popularityRank: 0, heat: 0, rank: 0 }));
  const coef = (names: string[], beta: number[]) => ["const", ...names].map((k, j) => `${k} ${beta[j]!.toFixed(2)}`).join(", ");
  console.log(
    `rank: ${model.rows} repositories; stars ~ ${coef(model.starsCovariates, model.stars.beta)} (r ${model.stars.r.toFixed(2)}); ` +
      `dependents ~ ${coef(["ln_age"], model.dependents.beta)}; shared r ${model.r.toFixed(2)}; q ${model.q.toFixed(3)}; ` +
      `trend: ${trendModel.rows} with a recent release, ${trendModel.m.toFixed(1)} installs a day (a ${trendModel.a.toFixed(2)}); drawn for ${day}`,
  );

  const versionCount = listed.reduce((n, t) => n + getAllVersions(index.packages[t]!).length, 0);
  const catalog: Catalog = {
    entries,
    stats: {
      projects: entries.length,
      authors: new Set(entries.map((e) => e.owner.toLowerCase())).size,
      versions: versionCount,
    },
    features: { created: metaComplete, license: metaComplete },
  };
  console.log(
    `catalog: ${entries.length} mods, ${catalog.stats.authors} authors, ${versionCount} versions; ` +
      `${loadable.size} of ${new Set(logoUrls.values()).size} logos load; ` +
      `${[...latest.values()].filter(Boolean).length} latest manifests`,
  );
  return {
    index,
    catalog,
    byId: new Map([...entries, ...unlisted].map((e) => [e.id, e])),
    listings,
    meta,
    renames,
    latest,
    docs,
    origins,
    launcher,
    games,
    dependents,
    canonical,
  };
}

/** The id whose page shows `id`: itself, the id its repository is listed under, or none (excluded). */
function pageOf(listings: Map<string, Listing>, id: string | undefined): string | undefined {
  if (!id) return undefined;
  const listing = listings.get(id);
  if (listing?.status === "excluded") return undefined;
  return listing?.status === "unlisted" && listing.reason === "duplicate" ? listing.canonical : id;
}

/** What the listing leaves out, and why, in the build log. */
function logListings(listings: Map<string, Listing>) {
  const byReason = new Map<string, string[]>();
  for (const [id, listing] of listings) {
    if (listing.status === "listed") continue;
    const label = listing.reason === "duplicate" ? `${id} (→ ${listing.canonical})` : id;
    const key = `${listing.status} as ${listing.reason}`;
    byReason.set(key, [...(byReason.get(key) ?? []), label]);
  }
  for (const [key, list] of byReason) console.log(`listing: ${list.length} ${key}: ${list.sort().join(", ")}`);
}

let data: Promise<BuildData> | undefined;

/** The catalogue and everything it was built from, once per build. */
export function loadBuildData(): Promise<BuildData> {
  data ??= build();
  return data;
}

/** A mod as dependency and dependent lists show it (an old name of a repository leads to the one it is listed under). */
export function related(data: BuildData, id: string): RelatedMod {
  const entry = data.byId.get(pageOf(data.listings, data.canonical.get(id.toLowerCase())) ?? "");
  if (entry) {
    return {
      id: entry.id,
      name: entry.name,
      owner: entry.owner,
      ...(entry.logo ? { logo: entry.logo } : {}),
      ...(entry.logoId ? { logoId: entry.logoId } : {}),
      listed: true,
    };
  }
  return { id, name: id.split("/").at(-1) ?? id, owner: ownerOf(id) };
}

/**
 * What each version of a mod runs on, per variant (variant → version →
 * target): its entries' sides and platforms, and the LeviLamina range they
 * depend on (none for LeviLamina itself).
 */
export function versionTargets(data: BuildData, id: string): Record<string, Record<string, VersionTarget>> {
  const out: Record<string, Record<string, VersionTarget>> = {};
  const isLeviLamina = id.toLowerCase() === LEVILAMINA_PATH;
  for (const [version, doc] of data.docs.get(id) ?? []) {
    for (const [variant, entries] of Object.entries(doc.variants)) {
      const target = targetOf(entries);
      if (isLeviLamina) delete target.leviLamina;
      (out[variant] ??= {})[version] = target;
    }
  }
  return out;
}

/** Every mod any version of `id` depends on (lower-case ids). */
export function allDependencies(data: BuildData, id: string): string[] {
  const entry = data.launcher.packages[id];
  const deps = new Set<string>();
  for (const variant of Object.values(entry?.variants ?? {})) {
    for (const { dependencies } of Object.values(variant.versions)) {
      for (const key of Object.keys(dependencies ?? {})) deps.add(dependencyId(key));
    }
  }
  return [...deps];
}
