// Tags as the listing shows and filters them (the shared contract's A4: the
// launchers mirror these tables and functions). The JSON carries a mod's tags
// as its manifest has them; only frontends normalise them, hide the loader and
// kind tags, and group a few common ones under the featured tags, each drawn
// with a sprite and a localised name.
import type { Labels, SpriteName } from "./sprites.ts";

export interface FeaturedTag {
  /** The tag itself, and the value of `tags=` that selects the group. */
  id: string;
  /** Other (normalised) tags that count as this one. */
  aliases: readonly string[];
  label: Labels;
  /** Its kit sprite (`src/kit/assets/sprites.mjs` key). */
  icon: SpriteName;
}

/**
 * Modrinth's mod categories, with its ids and in its order
 * (`GET https://api.modrinth.com/v2/tag/category`, `project_type: "mod"`).
 * The aliases are tags mods already use, the former featured tags (`visual`,
 * `teleport`, `anticheat`, `bugfix`, `protocol`) among them, so that older
 * manifests and links still group.
 */
export const FEATURED_TAGS: readonly FeaturedTag[] = [
  {
    id: "adventure",
    aliases: [],
    label: { en: "Adventure", "zh-CN": "冒险", "zh-Hant": "冒險" },
    icon: "compass",
  },
  {
    id: "cursed",
    aliases: [],
    label: { en: "Cursed", "zh-CN": "奇奇怪怪", "zh-Hant": "奇奇怪怪" },
    icon: "bug",
  },
  {
    id: "decoration",
    aliases: [],
    label: { en: "Decoration", "zh-CN": "装饰", "zh-Hant": "裝飾" },
    icon: "flower",
  },
  {
    id: "economy",
    aliases: ["money"],
    label: { en: "Economy", "zh-CN": "经济", "zh-Hant": "經濟" },
    icon: "emerald",
  },
  {
    id: "equipment",
    aliases: [],
    label: { en: "Equipment", "zh-CN": "装备", "zh-Hant": "裝備" },
    icon: "sword",
  },
  {
    id: "food",
    aliases: [],
    label: { en: "Food", "zh-CN": "食物", "zh-Hant": "食物" },
    icon: "apple",
  },
  {
    id: "game-mechanics",
    aliases: ["gameplay", "vanilla-plus", "achievement"],
    label: { en: "Game mechanics", "zh-CN": "游戏机制", "zh-Hant": "遊戲機制" },
    icon: "cog",
  },
  {
    id: "library",
    aliases: ["api", "modapi", "nativeapi", "event", "export", "form", "pland:library"],
    label: { en: "Library", "zh-CN": "前置库", "zh-Hant": "前置庫" },
    icon: "bookQuill",
  },
  {
    id: "magic",
    aliases: [],
    label: { en: "Magic", "zh-CN": "魔法", "zh-Hant": "魔法" },
    icon: "potion",
  },
  {
    id: "management",
    aliases: ["backup", "ban", "whitelist", "login", "command", "land", "checkbag", "anticheat", "antixray"],
    label: { en: "Management", "zh-CN": "管理", "zh-Hant": "管理" },
    icon: "server",
  },
  {
    id: "minigame",
    aliases: [],
    label: { en: "Minigame", "zh-CN": "小游戏", "zh-Hant": "小遊戲" },
    icon: "target",
  },
  {
    id: "mobs",
    aliases: [],
    label: { en: "Mobs", "zh-CN": "生物", "zh-Hant": "生物" },
    icon: "spawnEgg",
  },
  {
    id: "optimization",
    aliases: ["performance", "cleaner"],
    label: { en: "Optimization", "zh-CN": "优化", "zh-Hant": "優化" },
    icon: "clock",
  },
  {
    id: "social",
    aliases: ["chat"],
    label: { en: "Social", "zh-CN": "社交", "zh-Hant": "社交" },
    icon: "chat",
  },
  {
    id: "storage",
    aliases: [],
    label: { en: "Storage", "zh-CN": "存储", "zh-Hant": "儲存" },
    icon: "chest",
  },
  {
    id: "technology",
    aliases: ["redstone", "piston", "automation"],
    label: { en: "Technology", "zh-CN": "科技", "zh-Hant": "科技" },
    icon: "torch",
  },
  {
    id: "transportation",
    aliases: ["teleport", "tp", "waystones"],
    label: { en: "Transportation", "zh-CN": "交通运输", "zh-Hant": "交通運輸" },
    icon: "minecart",
  },
  {
    id: "utility",
    aliases: ["tools", "essential", "inventory", "waila", "info-display", "tooltip", "recipe-viewer", "item-list", "visual", "hud", "sidebar", "shader", "replay", "recording", "bugfix", "fix", "protocol", "multiversion"],
    label: { en: "Utility", "zh-CN": "实用", "zh-Hant": "實用" },
    icon: "pickaxe",
  },
  {
    id: "worldgen",
    aliases: ["terrain", "biome"],
    label: { en: "World generation", "zh-CN": "世界生成", "zh-Hant": "世界生成" },
    icon: "grass",
  },
];

export const FEATURED_BY_ID = new Map(FEATURED_TAGS.map((f) => [f.id, f]));

/** Featured id and alias → the featured tag. */
const GROUP = new Map<string, FeaturedTag>();
for (const f of FEATURED_TAGS) for (const tag of [f.id, ...f.aliases]) GROUP.set(tag, f);

/**
 * Tags nearly every mod carries, or that say what the side and the platform
 * already do (loader, kind, side): never shown or offered. `lse`, `quickjs`
 * and `nodejs` stay, as LSE plugins rarely declare their dependency on LSE.
 */
const HIDDEN = new Set(["levilamina", "ll", "mod", "plugin", "native", "client", "server", "minecraft-bedrock"]);
const HIDDEN_PREFIXES = ["platform:", "type:"];

/** A tag as the listing knows it: lower case, without a `category:` prefix (`category:Utility` → `utility`). */
export function normalizeTag(tag: string): string {
  const lower = tag.trim().toLowerCase();
  return lower.startsWith("category:") ? lower.slice("category:".length) : lower;
}

/** A normalised tag the listing never shows (see {@link HIDDEN}); an empty one too. */
export const isHiddenTag = (tag: string): boolean =>
  !tag || HIDDEN.has(tag) || HIDDEN_PREFIXES.some((prefix) => tag.startsWith(prefix));

/** A mod's tags as the listing shows them: normalised, hidden ones dropped, each once, in the manifest's order. */
export function visibleTags(tags: readonly string[]): string[] {
  return [...new Set(tags.map(normalizeTag))].filter((tag) => !isHiddenTag(tag));
}

/** The featured tag a tag (normalised or not) is or is an alias of. */
export const featuredOf = (tag: string): FeaturedTag | undefined => GROUP.get(normalizeTag(tag));

/**
 * The value a tag filters by: its featured tag's id when it is in a featured
 * group (`money` → `economy`), else the normalised tag; `null` for a hidden one.
 */
export function tagKey(tag: string): string | null {
  const normalized = normalizeTag(tag);
  if (isHiddenTag(normalized)) return null;
  return GROUP.get(normalized)?.id ?? normalized;
}

/** The filter values a mod's tags give (see {@link tagKey}), each once, in the manifest's order. */
export function tagKeys(tags: readonly string[]): string[] {
  return [...new Set(tags.map(tagKey).filter((key): key is string => key !== null))];
}

/**
 * The featured tags of a mod, in the table's order, each with the raw tags
 * that put it there (shown in grey beside its name: `Teleport [tp]`).
 */
export function featuredTagsOf(tags: readonly string[]): { tag: FeaturedTag; raw: string[] }[] {
  const raw = new Map<FeaturedTag, string[]>();
  for (const tag of visibleTags(tags)) {
    const f = GROUP.get(tag);
    if (f) raw.set(f, [...(raw.get(f) ?? []), tag]);
  }
  return FEATURED_TAGS.filter((f) => raw.has(f)).map((f) => ({ tag: f, raw: raw.get(f)! }));
}

/** A mod's visible tags that are in no featured group, in the manifest's order. */
export const plainTagsOf = (tags: readonly string[]): string[] => visibleTags(tags).filter((tag) => !GROUP.has(tag));

/** The mod has a featured tag (a covariate of the default order, see `lib/ranking.ts`). */
export const hasFeaturedTag = (tags: readonly string[]): boolean => tags.some((tag) => GROUP.has(normalizeTag(tag)));
