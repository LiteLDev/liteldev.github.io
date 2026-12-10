// What a listed resource is (the listing's Category filter, `category=`): a
// modpack — its latest version has the virtual dependency `@modpack` (the
// index's `modpack`, see `lib/virtual-deps.ts`) — else any of a mod, an
// add-on (behavior or resource packs) and a world (the index's `kinds`, see
// `lib/listing.ts` kindsOf). Mods first, as lip v0.46.0 lists them
// (CatalogQuery.Categories).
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
  { id: "addon", label: { en: "Add-ons", "zh-CN": "附加包", "zh-Hant": "附加包" }, icon: "potion" },
  { id: "world", label: { en: "Worlds", "zh-CN": "世界", "zh-Hant": "世界" }, icon: "map" },
];

export const CATEGORY_BY_ID = new Map(CATEGORY_DEFS.map((c) => [c.id, c]));
