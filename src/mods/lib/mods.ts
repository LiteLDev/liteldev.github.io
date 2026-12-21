import { BASE } from "../base-path.ts";
import { stripLocale } from "../locales.ts";
import type { DeepLinksJson, EntryJson, ModJson, RawModEntry, Side, VersionJson } from "../types";
import { labelReadmes, linkedReadmes, README_FILES, type Readme } from "./readme-language.ts";
import { isVirtualDependency } from "./virtual-deps.ts";

// ---------------------------------------------------------------------------
// Data fetching
// ---------------------------------------------------------------------------

/**
 * `fetch` that retries network errors and 5xx/429 answers a few times. A
 * single flaky request during a rebuild would otherwise ship a page
 * without its README until the next one.
 */
export async function fetchWithRetry(url: string, init?: RequestInit, attempts = 3): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, init);
      if ((res.status < 500 && res.status !== 429) || attempt >= attempts) {
        return res;
      }
    } catch (error) {
      if (attempt >= attempts) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
  }
}

// ---------------------------------------------------------------------------
// URL helpers
// ---------------------------------------------------------------------------

/** The repository owner in a tooth (`github.com/<owner>/<repo>`). */
export function ownerOf(tooth: string): string {
  return tooth.split("/")[1] ?? tooth;
}

/** A mod's author (its repository's owner) on GitHub. */
export function ownerUrl(owner: string): string {
  return `https://github.com/${encodeURIComponent(owner)}`;
}

/** The widths a mod's icon is served at (scaled at build time, see server/icons.ts): 40, 72 and 96 px slots at 1x–3x. */
export const ICON_WIDTHS = [96, 144, 288] as const;

/** A scaled icon's file at `width` (`id`: `CatalogEntry.logoId`). */
export const iconPath = (id: string, width: number) => `${BASE}icons/${id}-${width}.webp`;

/** Manifest logos are always absolute HTTPS URLs; only drawn logos are local. */
export const isGeneratedLogo = (logo: string) => logo.startsWith(`${BASE}icons/`);

/** A GitHub user's or organisation's avatar (answers 200 directly, no redirect). */
export function ownerAvatar(owner: string, size = 144): string {
  return `https://avatars.githubusercontent.com/${encodeURIComponent(owner)}?s=${size}`;
}

/** The page of a mod: `/mods/github.com/LiteLDev/LeviLamina/`. */
export function modPath(tooth: string): string {
  return `${BASE}${tooth}/`;
}

const MOD_PAGE = new RegExp(`^${BASE}(.+)/$`);

/** The tooth a mod page path names (in any language: `/zh-Hans/mods/<tooth>/`), or `null` for any other path. */
export function toothFromPath(pathname: string): string | null {
  const match = MOD_PAGE.exec(stripLocale(pathname));
  if (!match?.[1]) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

/**
 * Where the site's JSON is (see `server/api.ts`): version 5, with lip v0.40's
 * keys and a `tooth.json` version's legacy client variants folded (see
 * `lib/legacy-variants.ts`). The pages stay under {@link BASE}.
 */
export const API_BASE = "/api/v5/mods/";

/**
 * Version 4, frozen: every version's variants as published, legacy client
 * variants included, for launchers released before version 5.
 */
export const API_V4_BASE = "/api/v4/mods/";

/** The listing's data: `/api/v5/mods/index.json`. */
export const CATALOG_JSON = `${API_BASE}index.json`;

/** A mod's data, every version's included: `/api/v5/mods/github.com/LiteLDev/LeviLamina/index.json`. */
export function modJsonPath(id: string, base: string = API_BASE): string {
  return `${base}${id}/index.json`;
}

export interface RepoBaseUrls {
  /** Raw file contents, e.g. `https://raw.githubusercontent.com/o/r/v1.0.0/`. */
  raw: string;
  /** Browsable files, e.g. `https://github.com/o/r/blob/v1.0.0/`. */
  blob: string;
  /** The folder that relative paths start from (`docs/`), the root (`""`) when absent. */
  dir?: string;
}

/**
 * The repository a tooth was published from: `https://<tooth>`, or where that
 * repository lives now when the build could find out (see `server/github.ts`).
 */
export function getRepositoryUrl(tooth: string, current?: string): string {
  return current ?? `https://${tooth}`;
}

const GITHUB_REPO = /^https:\/\/github\.com\/([^/]+\/[^/]+)$/;

/** Top-level bases for the files of `repository` at a version's tag. */
export function getRepoBaseUrls(repository: string, version: string): RepoBaseUrls {
  const tag = `v${version}`;
  const github = GITHUB_REPO.exec(repository)?.[1];
  if (github) {
    return {
      raw: `https://raw.githubusercontent.com/${github}/${tag}/`,
      blob: `https://github.com/${github}/blob/${tag}/`,
    };
  }
  return {
    raw: `${repository}/raw/refs/tags/${tag}/`,
    blob: `${repository}/blob/refs/tags/${tag}/`,
  };
}

export function getReadmeUrl(repository: string, version: string, file = "README.md"): string {
  return `${getRepoBaseUrls(repository, version).raw}${file.split("/").map(encodeURIComponent).join("/")}`;
}

/** A version's package file (`lip.toml`, or `tooth.json`), as its repository has it. */
export function getManifestUrl(repository: string, version: string, file: "lip.toml" | "tooth.json" = "tooth.json"): string {
  return `${getRepoBaseUrls(repository, version).blob}${file}`;
}

/**
 * A version's release page on GitHub when the build saw that release (its
 * exact tag), else the repository's releases.
 */
export function getReleaseUrl(repository: string, release: { tag: string } | undefined): string {
  return release ? `${repository}/releases/tag/${encodeURIComponent(release.tag)}` : `${repository}/releases`;
}

// ---------------------------------------------------------------------------
// Mod details  (the latest version's are in the page; another version's
// manifest comes from the mod's index.json, its README from GitHub, which
// allows cross-origin reads)
// ---------------------------------------------------------------------------

const modJsons = new Map<string, Promise<ModJson | null>>();

/** A version's package file (info and variants), from the mod's index.json (read once per mod), or `null` when it cannot be loaded. */
export async function fetchManifest(tooth: string, version: string): Promise<Pick<VersionJson, "info" | "variants"> | null> {
  let json = modJsons.get(tooth);
  if (!json) {
    json = fetchWithRetry(modJsonPath(tooth))
      .then((res) => (res.ok ? (res.json() as Promise<ModJson>) : null))
      .catch(() => null)
      .then((loaded) => {
        // a failed load is tried again for the next version
        if (!loaded) modJsons.delete(tooth);
        return loaded;
      });
    modJsons.set(tooth, json);
  }
  const found = (await json)?.versions.find((v) => v.version === version);
  return found ? { info: found.info, variants: found.variants } : null;
}

/**
 * What a variant's entries depend on, together (an entry per side and
 * platform may each depend on other things): dependency key → range, the
 * different ranges of one key joined by ` || `.
 */
export function variantDeps(entries: readonly EntryJson[] | undefined): Record<string, string> {
  const ranges = new Map<string, string[]>();
  for (const e of entries ?? []) {
    for (const [key, range] of Object.entries(e.deps)) {
      // a virtual dependency (`@modpack`) names no package
      if (isVirtualDependency(key)) continue;
      const seen = ranges.get(key) ?? [];
      if (!seen.includes(range)) ranges.set(key, [...seen, range]);
    }
  }
  return Object.fromEntries([...ranges].map(([key, list]) => [key, list.join(" || ")]));
}

async function fetchReadme(repository: string, version: string, file: string): Promise<string | null> {
  try {
    const res = await fetchWithRetry(getReadmeUrl(repository, version, file));
    // raw files are never HTML: a host answering every path with a page (a parked domain) has no README
    if (!res.ok || res.headers.get("content-type")?.startsWith("text/html")) return null;
    return await res.text();
  } catch {
    return null;
  }
}

/**
 * A version's README in each of its languages: the `README_FILES` its tag has, and the READMEs in English or
 * Chinese that those link to (`README_EN.md`, `docs/README.zh-CN.md`; see `linkedReadmes`), and that those
 * link to in turn; empty when it has none.
 */
export async function fetchReadmes(repository: string, version: string): Promise<Readme[]> {
  const found: { file: string; text: string }[] = [];
  const tried = new Set<string>();
  let next = README_FILES;
  for (let round = 0; round < 2 && next.length; round++) {
    for (const file of next) tried.add(file);
    const texts = await Promise.all(next.map((file) => fetchReadme(repository, version, file)));
    const added = next.flatMap((file, i) => (texts[i] === null ? [] : [{ file, text: texts[i]! }]));
    found.push(...added);
    const linked = new Set(added.flatMap((r) => linkedReadmes(r.text, r.file, getRepoBaseUrls(repository, version))));
    next = [...linked].filter((file) => !tried.has(file)).slice(0, MAX_LINKED_READMES);
  }
  return labelReadmes(found);
}

/** At most this many linked READMEs are read in a round, so a README linking to many can't slow the build. */
const MAX_LINKED_READMES = 6;

/** Variants in display order, the default (`""`) variant first. */
export function getSortedVariants(mod: RawModEntry): string[] {
  return Object.keys(mod.variants).sort((a, b) => {
    if (a === "") return -1;
    if (b === "") return 1;
    return a.localeCompare(b);
  });
}

export function getVersionsForVariant(
  mod: RawModEntry,
  variant: string,
): string[] {
  const variantMeta = mod.variants[variant];
  if (!variantMeta) return [];
  return Array.from(new Set(variantMeta.versions));
}

/** Every version of a mod, over all variants, in index order. */
export function getAllVersions(mod: RawModEntry): string[] {
  return Array.from(new Set(Object.values(mod.variants).flatMap((v) => v.versions)));
}

/**
 * A pre-release (`1.0.0-rc.1`, `0.3.0-mc26.51`): the version has a `-`, as
 * semver writes one. Every Resources client uses this rule (GitHub's
 * pre-release flag is not asked).
 */
export function isPrerelease(version: string): boolean {
  return version.includes("-");
}

/**
 * The latest of versions listed oldest first: the newest release, else (only
 * pre-releases) the newest version. What every Resources client installs by
 * default and marks "Latest", and what the listing describes.
 */
export function latestOf<T>(oldestFirst: readonly T[], versionOf: (item: T) => string): T | undefined {
  return oldestFirst.findLast((item) => !isPrerelease(versionOf(item))) ?? oldestFirst.at(-1);
}

/** A variant's latest version ({@link latestOf}), the one installed by default and marked "Latest". */
export function latestVersionOf(mod: RawModEntry, variant: string): string | undefined {
  return latestOf(getVersionsForVariant(mod, variant), (v) => v);
}

export interface ModSelection {
  variant: string;
  version: string;
}

/**
 * What a mod page shows when the URL asks for nothing in particular: the
 * server's variant (`defaultVariant`, see `lib/manifest.ts` preferredVariant),
 * else the first variant with a version, at its latest version
 * ({@link latestVersionOf}: a pre-release only when it has nothing else).
 */
export function getDefaultSelection(
  mod: RawModEntry,
): ModSelection | null {
  const preferred = mod.defaultVariant !== undefined ? latestVersionOf(mod, mod.defaultVariant) : undefined;
  if (preferred) return { variant: mod.defaultVariant!, version: preferred };
  for (const variant of getSortedVariants(mod)) {
    const version = latestVersionOf(mod, variant);
    if (version) return { variant, version };
  }
  return null;
}

/**
 * Honors the requested variant and version where the mod has them, and
 * falls back to the default variant and the variant's latest version otherwise.
 */
export function resolveSelection(
  mod: RawModEntry,
  requestedVariant: string | null,
  requestedVersion: string | null,
): ModSelection | null {
  const fallback = getDefaultSelection(mod);
  if (!fallback) return null;

  const variant =
    requestedVariant !== null &&
    getVersionsForVariant(mod, requestedVariant).length > 0
      ? requestedVariant
      : fallback.variant;
  const versions = getVersionsForVariant(mod, variant);
  const version =
    requestedVersion !== null && versions.includes(requestedVersion)
      ? requestedVersion
      : latestVersionOf(mod, variant)!;
  return { variant, version };
}

/** The mod page's tabs; Description is the default and has no `tab=` (Gallery only when the mod has one). */
export const MOD_TABS = ["description", "gallery", "versions", "dependencies"] as const;
export type ModTab = (typeof MOD_TABS)[number];

export function parseTab(value: string | null): ModTab {
  return (MOD_TABS as readonly string[]).includes(value ?? "") ? (value as ModTab) : "description";
}

/**
 * The URL of a selection (and tab). The default selection on the Description
 * tab is the bare page, so it has one URL.
 */
export function buildModUrl(
  tooth: string,
  mod: RawModEntry,
  selection: ModSelection,
  tab: ModTab = "description",
): string {
  const fallback = getDefaultSelection(mod);
  const base = modPath(tooth);
  const query = new URLSearchParams();
  if (
    !fallback ||
    fallback.variant !== selection.variant ||
    fallback.version !== selection.version
  ) {
    query.set("variant", selection.variant);
    query.set("version", selection.version);
  }
  if (tab !== "description") query.set("tab", tab);
  const qs = query.toString();
  return qs ? `${base}?${qs}` : base;
}

/** The `lip install` command of a selection. */
export function installCommand(tooth: string, variant: string, version: string): string {
  return variant === "" ? `lip install ${tooth}@${version}` : `lip install ${tooth}#${variant}@${version}`;
}

/** The apps a mod page's install buttons open: lip (servers) and LeviLauncher (clients). */
export type InstallApp = "lip" | "levilauncher";

/** The app that installs into each side: LeviLauncher into clients, lip into server folders. */
export const SIDE_APP: Record<Side, InstallApp> = { client: "levilauncher", server: "lip" };

/** The side each app installs into. */
export const APP_SIDE: Record<InstallApp, Side> = { levilauncher: "client", lip: "server" };

/**
 * A deep link that asks the app of `side` to install a selection, as agreed
 * with lip, LeviLauncher and LeviLauncher-Android:
 * `levimc://install/<module-path>[?version=<semver>][&variant=<variant>]&side=<client|server>`.
 * The module path keeps its case, the version has no leading `v`, and the
 * default variant (`""`) is left out. The variant is the one the page and
 * version 5 of the JSON show (legacy client variants folded): each app finds
 * a `tooth.json` version's client build itself.
 */
export function deepLink(tooth: string, variant: string, version: string, side: Side): string {
  const query = new URLSearchParams();
  const semver = version.replace(/^v/, "");
  if (semver) query.set("version", semver);
  if (variant) query.set("variant", variant);
  query.set("side", side);
  const path = tooth.split("/").map(encodeURIComponent).join("/");
  return `levimc://install/${path}?${query.toString()}`;
}

/**
 * A selection's deep links, one per side its entries run on (the JSON's
 * `deeplinks`); a selection whose sides are not known (`undefined`, or none)
 * gets both.
 */
export function deepLinks(tooth: string, variant: string, version: string, sides: readonly Side[] | undefined): DeepLinksJson {
  const out: DeepLinksJson = {};
  for (const side of ["server", "client"] as const) {
    if (!sides?.length || sides.includes(side)) out[side] = deepLink(tooth, variant, version, side);
  }
  return out;
}

/**
 * The apps that install a version, by the sides its entries run on: lip
 * installs into server folders, LeviLauncher into clients. A version the build
 * did not read (`undefined`, or no sides) shows both. LeviLauncher comes
 * first, as most people who open the page play on a client.
 */
export function installAppsFor(side: readonly string[] | undefined): InstallApp[] {
  if (!side?.length) return ["levilauncher", "lip"];
  return [...(side.includes("client") ? (["levilauncher"] as const) : []), ...(side.includes("server") ? (["lip"] as const) : [])];
}

/**
 * A command in parts that never break inside: `lip install `, the tooth's
 * path segments (`github.com/`, `LiteLDev/`, `LeviLamina`), then `#variant`
 * and `@version` — so a phone wraps it between them, never at the hyphen of
 * `1.0.0-rc.1`. Only a part wider than the whole box breaks (styles.css).
 */
export function commandParts(command: string): string[] {
  return command.split(/(?<=\/)|(?=[@#])|(?<=^lip install )/);
}
