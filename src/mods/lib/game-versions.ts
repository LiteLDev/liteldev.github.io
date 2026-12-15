// Which Minecraft versions a mod runs on, for the Game Version filter and the
// JSON's `gameVersions`, `games` and v5 `builds`. Few manifests say so directly:
// LeviLamina's server entries depend on a `bds` version and its client entries
// on a `minecraft` or 26.x+ `bedrock-runtime-data` one (with a frozen historical
// map for the 12 pre-26.x client releases), and every other mod reaches
// LeviLamina through its dependency ranges (directly, or through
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
const BEDROCK_RUNTIME_DATA = "github.com/liteldev/bedrock-runtime-data";

/** The package whose versions are the game's, per side: `bds` (the dedicated server) and `minecraft` (the client). */
export const GAME_PACKAGES: Record<Side, string> = { server: BDS, client: MINECRAFT };

/**
 * Frozen client game builds for the 12 historical pre-26.x LeviLamina releases
 * whose `bedrock-runtime-data` dependency only encoded 3 segments (`1.21.x`),
 * originally tracked in `LiteLDev/levilamina-client-version-db` (`v2/version-db.json`).
 */
export const HISTORICAL_LEVILAMINA_CLIENT_BUILDS: Readonly<Record<string, string>> = {
  "1.8.0-rc.1": "1.21.124.02",
  "1.8.0-rc.2": "1.21.124.02",
  "1.9.0": "1.21.132.01",
  "1.9.1": "1.21.132.01",
  "1.9.2": "1.21.132.01",
  "1.9.3": "1.21.132.01",
  "1.9.4": "1.21.132.01",
  "1.9.5": "1.21.132.01",
  "1.9.6": "1.21.132.01",
  "1.9.7": "1.21.132.01",
  "1.9.8": "1.21.132.01",
  "1.9.9": "1.21.132.01",
};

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
 * Exact 4-segment game builds a `bds` or `minecraft` range names:
 * - On `client`: `1.26.60.05`, `1.26.60.5` or `1.26.60-patch.5` → `"1.26.60.05"`
 *   (2-digit zero-padded 4th segment, matching GDK builds).
 * - On `server`: 4-segment strings preserve their 4th segment (`1.20.61.01`,
 *   `1.21.132.3`), and `-patch.N` formats unpadded (`1.21.132-patch.3` → `"1.21.132.3"`),
 *   matching BDS version strings.
 * Three-segment versions and interval ranges (`1.26.60`, `>=1.21.0 <1.21.10`) return `[]`.
 */
export function gameBuilds(range: string, side: Side): string[] {
  const out = new Set<string>();
  for (const part of range.split("||")) {
    const trimmed = part.trim();
    const four = /^(?:=\s*)?(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(trimmed);
    if (four) {
      const [, a, b, c, d] = four;
      const fourth = side === "client" ? String(Number(d)).padStart(2, "0") : d!;
      out.add(`${a}.${b}.${c}.${fourth}`);
      continue;
    }
    const patch = /^(?:=\s*)?(\d+)\.(\d+)\.(\d+)-patch\.(\d+)$/.exec(trimmed);
    if (patch) {
      const [, a, b, c, d] = patch;
      const fourth = side === "client" ? String(Number(d)).padStart(2, "0") : String(Number(d));
      out.add(`${a}.${b}.${c}.${fourth}`);
    }
  }
  return [...out];
}

function clientBuildsFromBrd(range: string): string[] {
  const out = new Set<string>();
  for (const part of range.split("||")) {
    const m = /^(?:=\s*)?(\d+)\.(\d+)\.(\d+)(?:-|$)/.exec(part.trim());
    if (!m) continue;
    const major = Number(m[1]);
    // Only 26.x+ encodes the 4th game segment in bedrock-runtime-data (`26.60.5-client.22` → `1.26.60.05`).
    if (major < 26) continue;
    out.add(`1.${major}.${Number(m[2])}.${String(Number(m[3])).padStart(2, "0")}`);
  }
  return [...out];
}

/**
 * Derive LeviLamina version → exact 4-segment client game builds (newest first)
 * directly from LeviLamina's manifests, without fetching `levilamina-client-version-db`:
 * 1. Client entries' `github.com/LiteLDev/minecraft` dependency (4-segment or `-patch.N`).
 * 2. Client entries' `github.com/LiteLDev/bedrock-runtime-data` dependency for 26.x+.
 * 3. {@link HISTORICAL_LEVILAMINA_CLIENT_BUILDS} for the 12 pre-26.x releases.
 */
export function deriveLeviLaminaClientBuilds(docs: ReadonlyMap<string, ReadonlyMap<string, LipDoc>>): Map<string, string[]> {
  const out = new Map<string, string[]>();
  let versions: ReadonlyMap<string, LipDoc> | undefined;
  for (const [id, map] of docs) {
    if (id.toLowerCase() === LEVILAMINA) {
      versions = map;
      break;
    }
  }
  if (!versions) return out;
  for (const [version, doc] of versions) {
    const clientEntries = Object.values(doc.variants)
      .flat()
      .filter((e) => e.side === "client");
    const fromMinecraft = new Set<string>();
    const fromBrd = new Set<string>();
    for (const entry of clientEntries) {
      for (const [key, range] of Object.entries(entry.deps)) {
        const depTooth = toothOf(key);
        if (depTooth === MINECRAFT) {
          for (const b of gameBuilds(range, "client")) fromMinecraft.add(b);
        } else if (depTooth === BEDROCK_RUNTIME_DATA) {
          for (const b of clientBuildsFromBrd(range)) fromBrd.add(b);
        }
      }
    }
    if (fromMinecraft.size) {
      out.set(version, newestFirst(fromMinecraft));
    } else if (fromBrd.size) {
      out.set(version, newestFirst(fromBrd));
    } else if (HISTORICAL_LEVILAMINA_CLIENT_BUILDS[version]) {
      out.set(version, [HISTORICAL_LEVILAMINA_CLIENT_BUILDS[version]]);
    }
  }
  return out;
}

/** What {@link resolveGames} found for a mod: over all its versions, and per version (3-segment `games` and exact 4-segment `builds`). */
export interface ModGames {
  games: Games;
  versions: Map<string, Games>;
  builds: Map<string, Games>;
}

const SIDES: readonly Side[] = ["server", "client"];

const newestFirst = (set: Iterable<string>) => [...set].sort((a, b) => compareVersions(b, a));

const threeSegment = (version: string) => /^\d+\.\d+\.\d+/.exec(version)?.[0] ?? version;

const gamesOf = (sets: Record<Side, Set<string>>): Games =>
  Object.fromEntries(SIDES.filter((side) => sets[side].size).map((side) => [side, newestFirst(sets[side])]));

/**
 * The game versions and exact 4-segment builds of every mod (lower-case id →
 * {@link ModGames}), per side, along its dependencies: an entry of `side` names
 * the game's versions directly (`bds` for a server, `minecraft` for a client),
 * or reaches them through the entries of the same side of each dependency
 * version its range allows. A `#client` dependency on a package without that
 * variant is on its default variant's client entries (as lip reads it). For
 * LeviLamina versions whose client entries name no `minecraft` range (or only a
 * 3-segment one), client builds and games are derived via
 * {@link deriveLeviLaminaClientBuilds}.
 */
export function resolveGames(docs: ReadonlyMap<string, ReadonlyMap<string, LipDoc>>): Map<string, ModGames> {
  const mods = new Map([...docs].map(([id, versions]) => [id.toLowerCase(), versions]));
  const leviLaminaClientBuilds = deriveLeviLaminaClientBuilds(docs);
  const gameMemo = new Map<string, Set<string>>();
  const buildMemo = new Map<string, Set<string>>();
  const visitingGames = new Set<string>();
  const visitingBuilds = new Set<string>();

  function entriesOf(doc: LipDoc, variant: string, side: Side): LipEntry[] {
    const entries = doc.variants[variant] ?? (variant === "client" ? doc.variants[""] : undefined) ?? [];
    return entries.filter((e) => e.side === side);
  }

  function gamesOfVersion(tooth: string, variant: string, version: string, side: Side): Set<string> {
    const id = `${side}:${tooth}#${variant}@${version}`;
    const cached = gameMemo.get(id);
    if (cached) return cached;
    const out = new Set<string>();
    if (visitingGames.has(id)) return out;
    visitingGames.add(id);
    const doc = mods.get(tooth)?.get(version);
    for (const entry of doc ? entriesOf(doc, variant, side) : []) {
      for (const [key, range] of Object.entries(entry.deps)) {
        const depTooth = toothOf(key);
        if (depTooth === tooth) continue;
        if (depTooth === GAME_PACKAGES[side]) {
          // as `major.minor.patch`: a build (`1.20.61.01`) is one of its game version
          for (const g of bdsVersions(range)) out.add(threeSegment(g));
          continue;
        }
        const depVariant = variantOf(key);
        for (const v of mods.get(depTooth)?.keys() ?? []) {
          if (satisfies(v, range)) for (const g of gamesOfVersion(depTooth, depVariant, v, side)) out.add(g);
        }
      }
    }
    if (tooth === LEVILAMINA && side === "client" && !out.size) {
      for (const b of leviLaminaClientBuilds.get(version) ?? []) out.add(threeSegment(b));
    }
    visitingGames.delete(id);
    gameMemo.set(id, out);
    return out;
  }

  function buildsOfVersion(tooth: string, variant: string, version: string, side: Side): Set<string> {
    const id = `${side}:${tooth}#${variant}@${version}`;
    const cached = buildMemo.get(id);
    if (cached) return cached;
    const out = new Set<string>();
    if (visitingBuilds.has(id)) return out;
    visitingBuilds.add(id);
    const doc = mods.get(tooth)?.get(version);
    for (const entry of doc ? entriesOf(doc, variant, side) : []) {
      for (const [key, range] of Object.entries(entry.deps)) {
        const depTooth = toothOf(key);
        if (depTooth === tooth) continue;
        if (depTooth === GAME_PACKAGES[side]) {
          for (const b of gameBuilds(range, side)) out.add(b);
          continue;
        }
        const depVariant = variantOf(key);
        for (const v of mods.get(depTooth)?.keys() ?? []) {
          if (satisfies(v, range)) for (const b of buildsOfVersion(depTooth, depVariant, v, side)) out.add(b);
        }
      }
    }
    if (tooth === LEVILAMINA && side === "client" && !out.size) {
      for (const b of leviLaminaClientBuilds.get(version) ?? []) out.add(b);
    }
    visitingBuilds.delete(id);
    buildMemo.set(id, out);
    return out;
  }

  const result = new Map<string, ModGames>();
  for (const [tooth, versions] of mods) {
    const all: Record<Side, Set<string>> = { server: new Set(), client: new Set() };
    const byVersion = new Map<string, Games>();
    const byBuilds = new Map<string, Games>();
    for (const [version, doc] of versions) {
      const gameSets: Record<Side, Set<string>> = { server: new Set(), client: new Set() };
      const buildSets: Record<Side, Set<string>> = { server: new Set(), client: new Set() };
      for (const variant of Object.keys(doc.variants)) {
        for (const side of SIDES) {
          for (const g of gamesOfVersion(tooth, variant, version, side)) {
            gameSets[side].add(g);
            all[side].add(g);
          }
          for (const b of buildsOfVersion(tooth, variant, version, side)) {
            buildSets[side].add(b);
          }
        }
      }
      byVersion.set(version, gamesOf(gameSets));
      byBuilds.set(version, gamesOf(buildSets));
    }
    result.set(tooth, { games: gamesOf(all), versions: byVersion, builds: byBuilds });
  }
  return result;
}
