// Which Minecraft versions a mod runs on, for the Game Version filter and the
// JSON's `gameVersions` and `games`. Few manifests say so directly:
// LeviLamina's server entries depend on a `bds` version and its client entries
// on a `minecraft` one (older client builds on neither: the
// levilamina-client-version-db says which game each runs on), and every other
// mod reaches LeviLamina through its dependency ranges (directly, or through
// LegacyScriptEngine and the like). Resolved at build time from every
// version's dependencies (see server/catalog.ts).
import type { Games, LipDoc, LipEntry, Side } from "../types.ts";

/** Every version's dependencies, per variant (lipr's levilauncher.json). */
export interface LauncherIndex {
  packages: Record<string, { variants: Record<string, { versions: Record<string, { dependencies?: Record<string, string> }> }> }>;
}

const LEVILAMINA = "github.com/liteldev/levilamina";
const BDS = "github.com/liteldev/bds";
const MINECRAFT = "github.com/liteldev/minecraft";

/** The package whose versions are the game's, per side: `bds` (the dedicated server) and `minecraft` (the client). */
export const GAME_PACKAGES: Record<Side, string> = { server: BDS, client: MINECRAFT };

/** Where the client game each LeviLamina version runs on is listed, for the versions whose client entries name no `minecraft` range. */
export const CLIENT_VERSION_DB_URL = "https://raw.githubusercontent.com/LiteLDev/levilamina-client-version-db/refs/heads/main/v2/version-db.json";

interface Version {
  nums: number[];
  pre: string;
}

function parse(version: string): Version | null {
  const m = /^v?(\d+(?:\.\d+)*)(?:-([0-9A-Za-z.-]+))?(?:\+.*)?$/.exec(version.trim());
  if (!m) return null;
  return { nums: m[1]!.split(".").map(Number), pre: m[2] ?? "" };
}

function comparePre(a: string, b: string): number {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  const pa = a.split(".");
  const pb = b.split(".");
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i];
    const y = pb[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    const nx = /^\d+$/.test(x) ? Number(x) : NaN;
    const ny = /^\d+$/.test(y) ? Number(y) : NaN;
    const d = !Number.isNaN(nx) && !Number.isNaN(ny) ? nx - ny : x < y ? -1 : x > y ? 1 : 0;
    if (d) return d;
  }
  return 0;
}

/** Semver-like order; unparsable versions sort first. */
export function compareVersions(a: string, b: string): number {
  const va = parse(a);
  const vb = parse(b);
  if (!va || !vb) return va ? 1 : vb ? -1 : a.localeCompare(b);
  for (let i = 0; i < Math.max(va.nums.length, vb.nums.length); i++) {
    const d = (va.nums[i] ?? 0) - (vb.nums[i] ?? 0);
    if (d) return d;
  }
  return comparePre(va.pre, vb.pre);
}

/** One comparator of a range: `1.2.*`, `>=1.2.0`, `<2.0.0`, `1.2.3`. */
function satisfiesOne(version: string, comparator: string): boolean {
  const m = /^(>=|<=|>|<|=|\^|~)?\s*(.+)$/.exec(comparator);
  if (!m) return false;
  const [, op = "", target] = m;
  if (target === "*" || target === "x") return true;
  if (/[*x]$/i.test(target!)) {
    const prefix = target!.replace(/\.?[*x]$/i, "").split(".").filter(Boolean).map(Number);
    const v = parse(version);
    return !!v && prefix.every((n, i) => v.nums[i] === n);
  }
  const d = compareVersions(version, target!);
  switch (op) {
    case ">=":
      return d >= 0;
    case "<=":
      return d <= 0;
    case ">":
      return d > 0;
    case "<":
      return d < 0;
    case "^": {
      const t = parse(target!);
      const v = parse(version);
      return !!t && !!v && d >= 0 && v.nums[0] === t.nums[0];
    }
    case "~": {
      const t = parse(target!);
      const v = parse(version);
      return !!t && !!v && d >= 0 && v.nums[0] === t.nums[0] && v.nums[1] === t.nums[1];
    }
    default:
      return d === 0;
  }
}

/** A lip version range: comparators joined by spaces (AND) and `||` (OR). */
export function satisfies(version: string, range: string): boolean {
  return range.split("||").some((part) => {
    const comparators = part.trim().split(/\s+/).filter(Boolean);
    return comparators.length > 0 && comparators.every((c) => satisfiesOne(version, c));
  });
}

/**
 * The game versions a `bds` (or `minecraft`) range names: each exact version (`1.20.50 ||
 * 1.20.51`), or the lower bound of an interval (`>=1.21.0 <1.21.10`), without
 * build suffixes (`1.21.132-patch.3` → `1.21.132`).
 */
export function bdsVersions(range: string): string[] {
  const out = new Set<string>();
  for (const part of range.split("||")) {
    const first = part.trim().split(/\s+/)[0] ?? "";
    const m = /^(?:>=|=)?\s*(\d+(?:\.\d+)+)/.exec(first);
    if (m) out.add(m[1]!);
  }
  return [...out];
}

const toothOf = (key: string) => key.split("#")[0]!.toLowerCase();
const variantOf = (key: string) => key.split("#")[1] ?? "";

/**
 * Every mod's game versions (lower-case tooth → versions, newest first),
 * over all of its versions and variants.
 */
export function resolveGameVersions(launcher: LauncherIndex): Map<string, string[]> {
  const mods = new Map(Object.entries(launcher.packages).map(([t, p]) => [t.toLowerCase(), p]));

  // LeviLamina version → game versions, from the server variant's `bds` dependency.
  const leviLamina = new Map<string, string[]>();
  for (const variant of Object.values(mods.get(LEVILAMINA)?.variants ?? {})) {
    for (const [version, { dependencies }] of Object.entries(variant.versions)) {
      const key = Object.keys(dependencies ?? {}).find((k) => toothOf(k) === BDS);
      if (key && !leviLamina.has(version)) leviLamina.set(version, bdsVersions(dependencies![key]!));
    }
  }

  const memo = new Map<string, Set<string>>();
  const visiting = new Set<string>();

  function ofVersion(tooth: string, variant: string, version: string): Set<string> {
    const id = `${tooth}#${variant}@${version}`;
    const cached = memo.get(id);
    if (cached) return cached;
    const out = new Set<string>();
    if (tooth === LEVILAMINA) {
      for (const v of leviLamina.get(version) ?? []) out.add(v);
      memo.set(id, out);
      return out;
    }
    if (visiting.has(id)) return out;
    visiting.add(id);
    const deps = mods.get(tooth)?.variants[variant]?.versions[version]?.dependencies ?? {};
    for (const [key, range] of Object.entries(deps)) {
      const depTooth = toothOf(key);
      if (depTooth === tooth) continue;
      const depVariant = variantOf(key);
      const versions = depTooth === LEVILAMINA ? [...leviLamina.keys()] : Object.keys(mods.get(depTooth)?.variants[depVariant]?.versions ?? {});
      for (const v of versions) {
        if (satisfies(v, range)) for (const g of ofVersion(depTooth, depVariant, v)) out.add(g);
      }
    }
    visiting.delete(id);
    memo.set(id, out);
    return out;
  }

  const result = new Map<string, string[]>();
  for (const [tooth, mod] of mods) {
    const all = new Set<string>();
    for (const [variant, { versions }] of Object.entries(mod.variants)) {
      for (const version of Object.keys(versions)) for (const g of ofVersion(tooth, variant, version)) all.add(g);
    }
    result.set(tooth, [...all].sort((a, b) => compareVersions(b, a)));
  }
  return result;
}

/**
 * LeviLamina version → the client game versions it runs on, from the
 * levilamina-client-version-db (`{ versions: { <game>: [<LeviLamina>…] } }`).
 * A game build there (`1.26.60.05`) is named as {@link bdsVersions} names one
 * (`1.26.60`, as lip reads `a.b.c.d` as a build of `a.b.c`).
 */
export function parseClientVersionDb(json: unknown): Map<string, string[]> {
  const out = new Map<string, string[]>();
  const versions = (json as { versions?: unknown } | null)?.versions;
  if (!versions || typeof versions !== "object") return out;
  for (const [build, list] of Object.entries(versions as Record<string, unknown>)) {
    const game = /^\d+\.\d+\.\d+/.exec(build)?.[0];
    if (!game || !Array.isArray(list)) continue;
    for (const ll of list) {
      if (typeof ll !== "string") continue;
      const seen = out.get(ll) ?? [];
      if (!seen.includes(game)) out.set(ll, [...seen, game]);
    }
  }
  return out;
}

/** What {@link resolveGames} found for a mod: over all its versions, and per version. */
export interface ModGames {
  games: Games;
  versions: Map<string, Games>;
}

const SIDES: readonly Side[] = ["server", "client"];

const newestFirst = (set: Iterable<string>) => [...set].sort((a, b) => compareVersions(b, a));

const gamesOf = (sets: Record<Side, Set<string>>): Games =>
  Object.fromEntries(SIDES.filter((side) => sets[side].size).map((side) => [side, newestFirst(sets[side])]));

/**
 * The game versions of every mod (lower-case id → {@link ModGames}), per side,
 * along its dependencies: an entry of `side` names the game's versions
 * directly (`bds` for a server, `minecraft` for a client), or reaches them
 * through the entries of the same side of each dependency version its range
 * allows. A `#client` dependency on a package without that variant is on its
 * default variant's client entries (as lip reads it). `clientDb`: LeviLamina
 * version → client game versions, for the LeviLamina versions whose client
 * entries name none.
 */
export function resolveGames(docs: ReadonlyMap<string, ReadonlyMap<string, LipDoc>>, clientDb: ReadonlyMap<string, string[]> = new Map()): Map<string, ModGames> {
  const mods = new Map([...docs].map(([id, versions]) => [id.toLowerCase(), versions]));
  const memo = new Map<string, Set<string>>();
  const visiting = new Set<string>();

  function entriesOf(doc: LipDoc, variant: string, side: Side): LipEntry[] {
    const entries = doc.variants[variant] ?? (variant === "client" ? doc.variants[""] : undefined) ?? [];
    return entries.filter((e) => e.side === side);
  }

  function ofVersion(tooth: string, variant: string, version: string, side: Side): Set<string> {
    const id = `${side}:${tooth}#${variant}@${version}`;
    const cached = memo.get(id);
    if (cached) return cached;
    const out = new Set<string>();
    if (visiting.has(id)) return out;
    visiting.add(id);
    const doc = mods.get(tooth)?.get(version);
    for (const entry of doc ? entriesOf(doc, variant, side) : []) {
      for (const [key, range] of Object.entries(entry.deps)) {
        const depTooth = toothOf(key);
        if (depTooth === tooth) continue;
        if (depTooth === GAME_PACKAGES[side]) {
          // as `major.minor.patch`: a build (`1.20.61.01`) is one of its game version
          for (const g of bdsVersions(range)) out.add(/^\d+\.\d+\.\d+/.exec(g)?.[0] ?? g);
          continue;
        }
        const depVariant = variantOf(key);
        for (const v of mods.get(depTooth)?.keys() ?? []) {
          if (satisfies(v, range)) for (const g of ofVersion(depTooth, depVariant, v, side)) out.add(g);
        }
      }
    }
    if (tooth === LEVILAMINA && side === "client" && !out.size) for (const g of clientDb.get(version) ?? []) out.add(g);
    visiting.delete(id);
    memo.set(id, out);
    return out;
  }

  const result = new Map<string, ModGames>();
  for (const [tooth, versions] of mods) {
    const all: Record<Side, Set<string>> = { server: new Set(), client: new Set() };
    const byVersion = new Map<string, Games>();
    for (const [version, doc] of versions) {
      const sets: Record<Side, Set<string>> = { server: new Set(), client: new Set() };
      for (const variant of Object.keys(doc.variants)) {
        for (const side of SIDES) {
          for (const g of ofVersion(tooth, variant, version, side)) {
            sets[side].add(g);
            all[side].add(g);
          }
        }
      }
      byVersion.set(version, gamesOf(sets));
    }
    result.set(tooth, { games: gamesOf(all), versions: byVersion });
  }
  return result;
}
