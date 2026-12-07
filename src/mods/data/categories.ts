// What a listed resource is (the listing's Category filter, `category=`): a
// modpack — its latest version has the virtual dependency `@modpack` (the
// index's `modpack`, see `lib/virtual-deps.ts`) — or a mod. Mods first, as
// lip v0.46.0 lists them (CatalogQuery.Categories).
import type { Category } from "../lib/catalog-query.ts";
import type { Labels, SpriteName } from "./sprites.ts";

export interface CategoryDef {
  id: Category;
  label: Labels;
  icon: SpriteName;
}

export const CATEGORY_DEFS: readonly CategoryDef[] = [
  { id: "mod", label: { en: "Mods", "zh-CN": "模组", "zh-Hant": "模組" }, icon: "pickaxe" },
  { id: "modpack", label: { en: "Modpacks", "zh-CN": "整合包", "zh-Hant": "整合包" }, icon: "chest" },
];

export const CATEGORY_BY_ID = new Map(CATEGORY_DEFS.map((c) => [c.id, c]));
