/** Where an entry of a package file runs: the dedicated server or the client. */
export type Side = "server" | "client";

/** A `tooth.json`'s info (lip before v0.40, and lipr). */
export interface ModInfo {
  name: string;
  description: string;
  tags: string[];
  avatar_url?: string;
}

/** A `lip.toml`'s info, as far as the site uses it (and a `tooth.json`'s, read as one). */
export interface LipInfo {
  name: string;
  description: string;
  tags: string[];
  /** An `https://` URL. */
  logo?: string;
}

/** An entry of a variant of a package file (`lip.toml`, or a `tooth.json` read as one, see `lib/manifest.ts`). */
export interface LipEntry {
  side: Side;
  /** A .NET runtime identifier (`win-x64`). */
  platform: string;
  /** Dependency key (`<id>[#<variant>]`) → version range, without the virtual dependencies. */
  deps: Record<string, string>;
  /** Its `deps` have the virtual dependency `@modpack`: the package is a modpack. */
  modpack?: true;
  /** Where its assets put files (`lib/listing.ts` tells mods by them); not in the site's JSON. */
  dests: string[];
  /**
   * The types of its assets that say what they hold (`mcmod`, `mcpack`, `mcaddon`, `mcworld`), each once;
   * absent: none. `lib/listing.ts` reads the kinds of the package from them first; not in the site's JSON.
   */
  assets?: LipAssetType[];
}

/** An asset type that says what the asset holds (lip.toml(5)). */
export type LipAssetType = "mcmod" | "mcpack" | "mcaddon" | "mcworld";

/**
 * What a listed package installs (its latest version): a modpack (an entry has `@modpack`, and then nothing else),
 * else any of a mod, an add-on (behavior or resource packs) and a world. See `lib/listing.ts` `kindsOf`.
 */
export type Kind = "mod" | "modpack" | "addon" | "world";

/** A version's package file, as far as the site uses it. */
export interface LipDoc {
  id: string;
  version: string;
  info: LipInfo;
  /** Variant name (`""`: the default) → its entries. */
  variants: Record<string, LipEntry[]>;
}

/** A package of the site's registry: every package with a version the site can read. */
export interface RawModEntry {
  info: LipInfo;
  updated_at: string;
  stargazer_count: number;
  variants: Record<string, { versions: string[] }>;
  /** The variant a page shows when its URL asks for none (the server's, see `lib/manifest.ts` preferredVariant). */
  defaultVariant?: string;
}

export interface ModIndex {
  packages: Record<string, RawModEntry>;
}

/** One variant of a version's manifest (`tooth.json`), as far as the site uses it. */
export interface ManifestVariant {
  label: string;
  platform?: string;
  dependencies?: Record<string, string>;
  assets?: { placements?: { dest?: string }[] }[];
}

/** A version's manifest, as far as the site uses it. */
export interface Manifest {
  info: ModInfo;
  variants: ManifestVariant[];
}

/**
 * A mod as the listing shows, searches and filters it. Built at build
 * time (see `server/catalog.ts`) and embedded in the home page.
 */
export interface CatalogEntry {
  id: string;
  name: string;
  /** Up to 200 characters. */
  description: string;
  /** The repository owner, where the repository lives today (the author). */
  owner: string;
  /** The mod's own logo, when the build could load it. */
  logo?: string;
  /**
   * The logo scaled down at build time (`lib/mods.ts` iconPath): shown instead of `logo` (which stays the
   * original); for a mod without a logo that loads, the one the build drew (`server/logo-art.ts`).
   */
  logoId?: string;
  /** `logoId` is a drawn logo, not the mod's own. */
  logoGenerated?: true;
  /** Raw manifest tags. */
  tags: string[];
  /** Sides any entry of the latest version runs on (server first); empty when it has none. */
  side: Side[];
  /** Platforms (RIDs) any entry of the latest version runs on, sorted. */
  platform: string[];
  /** Minecraft versions any version runs on (through its LeviLamina ranges), newest first; empty when unknown. */
  gameVersions: string[];
  /** The game versions any version runs on, per side (`lib/game-versions.ts` resolveGames). */
  games: Games;
  /** What the latest version depends on: bare id (as the index spells it) → range (several ranges joined by ` || `). */
  deps: Record<string, string>;
  /** The latest version is a modpack (an entry has `@modpack`); absent: a mod. */
  modpack?: true;
  /** What the latest version installs (`lib/listing.ts` kindsOf): `["modpack"]` alone, else any of mod, add-on and world. */
  kinds: Kind[];
  /** Mods whose latest version depends on this one (absent: none). */
  requiredBy?: number;
  stars: number;
  /** How many times its GitHub releases' files were downloaded; absent when unknown (no release has a file, or no GitHub data). */
  downloads?: number;
  /**
   * The "Popularity" sort's key: how many listed mods are more popular (`lib/popularity.ts` k; the
   * percentile k / N orders alike, and an integer keeps the embedded catalogue small). Lower first; 0 for an unlisted mod.
   */
  popularityRank: number;
  /** The popularity rows show (see `lib/popularity.ts`); 0 for an unlisted mod. */
  heat: number;
  /** The default order (see `lib/ranking.ts`): N for the first listed mod, down to 1 for the last; higher first. */
  rank: number;
  /** SPDX id; absent when GitHub reports none or was not asked. */
  license?: string;
  /** Latest release date, or the index's `updated_at`. */
  updated: string;
  /** The first GitHub release's date, else the repository's creation (needs GitHub data): the "Newest" sort's key. */
  created?: string;
}

/**
 * The game versions something runs on, per side, newest first: `server` the
 * `github.com/LiteLDev/bds` versions its server entries reach through their
 * dependencies, `client` the `github.com/LiteLDev/minecraft` versions its client
 * entries reach (for a LeviLamina version that names none, derived from its
 * 26.x+ `bedrock-runtime-data` dependency or the frozen historical pre-26.x map),
 * each as `major.minor.patch` (a range's lower bound or exact version, without a
 * build). A side with none known is left out.
 */
export interface Games {
  server?: string[];
  client?: string[];
}

/** What one version of a variant runs on, and the LeviLamina it needs (the versions table, the install buttons and panel). */
export interface VersionTarget {
  /** Server first. */
  side: Side[];
  /** In the order pages list them (`lib/manifest.ts` comparePlatforms). */
  platform: string[];
  /** The LeviLamina range its entries depend on (several joined by ` || `). */
  leviLamina?: string;
  /** An entry has `@modpack`: the version is a modpack. */
  modpack?: true;
}

/** Totals shown in the home page's hero. */
export interface CatalogStats {
  projects: number;
  authors: number;
  versions: number;
}

/** What the listing can sort and filter on, given the data the build had. */
export interface CatalogFeatures {
  /** First-release and creation dates are known for every mod ("Newest"). */
  created: boolean;
  /** Licenses are known (the License filter). */
  license: boolean;
}

export interface Catalog {
  entries: CatalogEntry[];
  stats: CatalogStats;
  features: CatalogFeatures;
}

/** A release of a mod's repository (see `server/github.ts`). */
export interface ReleaseInfo {
  /** The release's tag (`v1.2.0`). */
  tag: string;
  date: string;
}

/** A mod another one refers to (dependencies, dependents). */
export interface RelatedMod {
  id: string;
  name: string;
  owner: string;
  logo?: string;
  logoId?: string;
  /** The mod is in the index (it has a page here). */
  listed?: boolean;
}

/** Text a mod gives in the site's languages (`en` always; the others fall back to it). */
export type LocalizedText = { en: string } & Partial<Record<"zh-CN" | "zh-Hant", string>>;

/**
 * One picture, video or animation of a mod's gallery (the Gallery tab), from
 * `docs/showcase/showcase.json` on its default branch (see `server/showcase.ts`).
 */
export interface ShowcaseItem {
  kind: "image" | "video" | "svg";
  /** The file as this site serves it (under `/mods/showcase/`). */
  src: string;
  /** A video's still frame. */
  poster?: string;
  width: number;
  height: number;
  title: LocalizedText;
  caption?: LocalizedText;
}

// ---------------------------------------------------------------------------
// The site's JSON (`/api/v5/mods/index.json`, `/api/v5/mods/<id>/index.json`;
// version 4 under `/api/v4/mods/` has the same keys, frozen): what each page
// shows, for programs (see `server/api.ts`). Launchers read it too
// (LeviLauncher, LeviLauncher-Android, lip): its keys are a contract.
// ---------------------------------------------------------------------------

/** A mod the JSON refers to. */
export interface ModRefJson {
  id: string;
  name: string;
  owner: string;
  /** Its page here, when it has one. */
  url?: string;
}

/** A mod in the listing's JSON: its row, and where its page and JSON are. */
export interface CatalogEntryJson {
  id: string;
  name: string;
  description: string;
  owner: string;
  /** The mod's logo, else the one the build drew for it (as the row shows; 288 px WebP). */
  logo: string;
  tags: string[];
  side: Side[];
  platform: string[];
  /** Server game versions, through LeviLamina's `bds` ranges (kept for clients released before `games`). */
  gameVersions: string[];
  games: Games;
  deps: Record<string, string>;
  /** The latest version is a modpack; absent: a mod. */
  modpack?: true;
  /**
   * What the latest version installs: `["modpack"]` alone, else any of `mod`, `addon` (behavior or resource packs)
   * and `world`, in that order. Only in the current JSON (not v4). `modpack` stays for launchers that read only it.
   */
  kinds?: Kind[];
  stars: number;
  /** How many times its GitHub releases' files were downloaded; absent when unknown. */
  downloads?: number;
  license?: string;
  updated: string;
  /** The first GitHub release, else the repository's creation (needs GitHub data): the "Newest" sort's key. */
  created?: string;
  url: string;
  json: string;
  /** How many listed mods' latest versions depend on it. */
  requiredBy: number;
}

/** `/api/v5/mods/index.json`: the listing as `/mods/` shows it, unfiltered and in the default order. */
export interface CatalogJson {
  url: string;
  stats: CatalogStats;
  /** The order of `mods` (the listing's default). */
  sort: "relevance";
  mods: CatalogEntryJson[];
}

/** An entry of a variant, as the JSON has it. */
export interface EntryJson {
  side: Side;
  platform: string;
  deps: Record<string, string>;
}

/**
 * Deep links that install a selection, one per side it runs on (`lib/mods.ts`
 * deepLink): `levimc://install/<id>[?version=<semver>][&variant=<variant>]&side=<side>`.
 * `client` opens LeviLauncher, `server` lip.
 */
export interface DeepLinksJson {
  server?: string;
  client?: string;
}

/** A version of a mod, newest first in {@link ModJson.versions}. */
export interface VersionJson {
  version: string;
  /** A semver pre-release: the version has a `-` (`lib/mods.ts` isPrerelease). */
  prerelease: boolean;
  /** When its GitHub release was published (needs GitHub data). */
  released?: string;
  /** Its GitHub release, else the repository's releases. */
  releaseUrl: string;
  /** Its `lip.toml` (or `tooth.json`) in the repository. */
  manifestUrl: string;
  /**
   * `4` when its package file is a real `lip.toml` (lip v0.40's format 4), left
   * out when it is read from a `tooth.json`. Says what `manifestUrl` ending in
   * `/lip.toml` says (launchers read that, see `lib/manifest.ts` isNativeFormat4).
   */
  format?: 4;
  /** Name, description, tags and logo as this version's manifest has them. */
  info: LipInfo;
  /** Variant name → its entries. */
  variants: Record<string, EntryJson[]>;
  /** The game versions this version (any variant) runs on, per side. */
  games: Games;
  /**
   * Exact 4-segment game builds this version (any variant) runs on, per side,
   * newest first (e.g. `1.26.60.05` on client, `1.21.132.3` on server). Only in
   * v5 (not v4), left out when none are known; `games` stays 3-segment
   * `major.minor.patch` for backward compatibility.
   */
  builds?: Games;
  /** Variant name (the keys of `variants`) → the deep links that install this version of it, per side. */
  deeplinks: Record<string, DeepLinksJson>;
}

/** `/api/v5/mods/<id>/index.json`: the mod page, every version included. */
export interface ModJson {
  url: string;
  id: string;
  /** The page of the repository's current name, when this is an old one. */
  canonical?: string;
  name: string;
  description: string;
  owner: string;
  /** The mod's logo, else the one the build drew for it (288 px WebP). */
  logo: string;
  repository: string;
  issues?: string;
  releases: string;
  stars: number;
  /** How many times its GitHub releases' files were downloaded; absent when unknown. */
  downloads?: number;
  /** Latest release, else the registry's update. */
  updated: string;
  /** The first GitHub release (needs GitHub data). */
  published?: string;
  /** The first GitHub release, else the repository's creation (needs GitHub data). */
  created?: string;
  license?: string;
  side: Side[];
  platform: string[];
  gameVersions: string[];
  games: Games;
  /** What the latest version installs, as the index's `kinds`. Only in the current JSON (not v4). */
  kinds?: Kind[];
  tags: string[];
  /** What the page shows when its URL asks for nothing in particular. */
  latest: { variant: string; version: string; install: string; deeplinks: DeepLinksJson };
  /** The latest version's README in each of its languages. */
  readmes: { file: string; lang: string | null; text: string }[];
  gallery: ShowcaseItem[];
  versions: VersionJson[];
  /** Mods any version depends on, by lower-case id (names for the entries' dependency keys). */
  dependencies: Record<string, ModRefJson>;
  /** Listed mods whose latest version depends on this one. */
  requiredBy: ModRefJson[];
}
