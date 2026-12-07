// Tags as the listing shows and filters them (the shared contract's A4). The
// JSON carries a mod's tags as its manifest has them; only frontends normalise
// them, hide the loader and kind tags, and put the featured tags first, each
// drawn with a sprite and a localised name. The clients do not all agree yet:
// lip v0.46.0 and LeviLauncher v1.2.0-beta.5 still count aliases as a featured
// tag (`money` as `economy`, `tp` as `transportation` …), LeviLauncher still
// drops a `category:` prefix, and LeviLauncher-Android v1.7.2 has the former
// featured tags.
import type { Labels, SpriteName } from "./sprites.ts";

export interface FeaturedTag {
  /** The tag itself, and the value of `tags=` that selects it. */
  id: string;
  label: Labels;
  /** Its kit sprite (`src/kit/assets/sprites.mjs` key). */
  icon: SpriteName;
}

/**
 * Modrinth's mod categories, with its ids and in its order
 * (`GET https://api.modrinth.com/v2/tag/category`, `project_type: "mod"`).
 * A mod is under one only when it has that very tag (in any case).
 */
export const FEATURED_TAGS: readonly FeaturedTag[] = [
  {
    id: "adventure",
    label: { en: "Adventure", "zh-CN": "冒险", "zh-Hant": "冒險" },
    icon: "compass",
  },
  {
    id: "cursed",
    label: { en: "Cursed", "zh-CN": "奇奇怪怪", "zh-Hant": "奇奇怪怪" },
    icon: "bug",
  },
  {
    id: "decoration",
    label: { en: "Decoration", "zh-CN": "装饰", "zh-Hant": "裝飾" },
    icon: "flower",
  },
  {
    id: "economy",
    label: { en: "Economy", "zh-CN": "经济", "zh-Hant": "經濟" },
    icon: "emerald",
  },
  {
    id: "equipment",
    label: { en: "Equipment", "zh-CN": "装备", "zh-Hant": "裝備" },
    icon: "sword",
  },
  {
    id: "food",
    label: { en: "Food", "zh-CN": "食物", "zh-Hant": "食物" },
    icon: "apple",
  },
  {
    id: "game-mechanics",
    label: { en: "Game mechanics", "zh-CN": "游戏机制", "zh-Hant": "遊戲機制" },
    icon: "cog",
  },
  {
    id: "library",
    label: { en: "Library", "zh-CN": "前置库", "zh-Hant": "前置庫" },
    icon: "bookQuill",
  },
  {
    id: "magic",
    label: { en: "Magic", "zh-CN": "魔法", "zh-Hant": "魔法" },
    icon: "potion",
  },
  {
    id: "management",
    label: { en: "Management", "zh-CN": "管理", "zh-Hant": "管理" },
    icon: "server",
  },
  {
    id: "minigame",
    label: { en: "Minigame", "zh-CN": "小游戏", "zh-Hant": "小遊戲" },
    icon: "target",
  },
  {
    id: "mobs",
    label: { en: "Mobs", "zh-CN": "生物", "zh-Hant": "生物" },
    icon: "spawnEgg",
  },
  {
    id: "optimization",
    label: { en: "Optimization", "zh-CN": "优化", "zh-Hant": "優化" },
    icon: "clock",
  },
  {
    id: "social",
    label: { en: "Social", "zh-CN": "社交", "zh-Hant": "社交" },
    icon: "chat",
  },
  {
    id: "storage",
    label: { en: "Storage", "zh-CN": "存储", "zh-Hant": "儲存" },
    icon: "chest",
  },
  {
    id: "technology",
    label: { en: "Technology", "zh-CN": "科技", "zh-Hant": "科技" },
    icon: "torch",
  },
  {
    id: "transportation",
    label: { en: "Transportation", "zh-CN": "交通运输", "zh-Hant": "交通運輸" },
    icon: "minecart",
  },
  {
    id: "utility",
    label: { en: "Utility", "zh-CN": "实用", "zh-Hant": "實用" },
    icon: "pickaxe",
  },
  {
    id: "worldgen",
    label: { en: "World generation", "zh-CN": "世界生成", "zh-Hant": "世界生成" },
    icon: "grass",
  },
];

export const FEATURED_BY_ID = new Map(FEATURED_TAGS.map((f) => [f.id, f]));

/**
 * Tags nearly every mod carries, or that say what the side and the platform
 * already do (loader, kind, side): never shown or offered. `lse`, `quickjs`
 * and `nodejs` stay, as LSE plugins rarely declare their dependency on LSE.
 */
const HIDDEN = new Set(["levilamina", "ll", "mod", "plugin", "native", "client", "server", "minecraft-bedrock"]);
const HIDDEN_PREFIXES = ["platform:", "type:"];

/** A tag as the listing knows it: trimmed, in lower case (`Utility` → `utility`). */
export const normalizeTag = (tag: string): string => tag.trim().toLowerCase();

/** A normalised tag the listing never shows (see {@link HIDDEN}); an empty one too. */
export const isHiddenTag = (tag: string): boolean =>
  !tag || HIDDEN.has(tag) || HIDDEN_PREFIXES.some((prefix) => tag.startsWith(prefix));

/** A mod's tags as the listing shows them: normalised, hidden ones dropped, each once, in the manifest's order. */
export function visibleTags(tags: readonly string[]): string[] {
  return [...new Set(tags.map(normalizeTag))].filter((tag) => !isHiddenTag(tag));
}

/** The featured tag a tag (normalised or not) is. */
export const featuredOf = (tag: string): FeaturedTag | undefined => FEATURED_BY_ID.get(normalizeTag(tag));

/** The value a tag filters by: the normalised tag; `null` for a hidden one. */
export function tagKey(tag: string): string | null {
  const normalized = normalizeTag(tag);
  return isHiddenTag(normalized) ? null : normalized;
}

/** The filter values a mod's tags give (see {@link tagKey}), each once, in the manifest's order. */
export function tagKeys(tags: readonly string[]): string[] {
  return [...new Set(tags.map(tagKey).filter((key): key is string => key !== null))];
}

/** The featured tags of a mod, in the table's order. */
export function featuredTagsOf(tags: readonly string[]): FeaturedTag[] {
  const own = new Set(visibleTags(tags));
  return FEATURED_TAGS.filter((f) => own.has(f.id));
}

/** A mod's visible tags that are not featured, in the manifest's order. */
export const plainTagsOf = (tags: readonly string[]): string[] => visibleTags(tags).filter((tag) => !FEATURED_BY_ID.has(tag));

/** The mod has a featured tag (a covariate of the default order, see `lib/ranking.ts`). */
export const hasFeaturedTag = (tags: readonly string[]): boolean => tags.some((tag) => FEATURED_BY_ID.has(normalizeTag(tag)));
