import assert from "node:assert/strict";
import { test } from "node:test";
import {
  FEATURED_TAGS,
  featuredOf,
  featuredTagsOf,
  hasFeaturedTag,
  isHiddenTag,
  normalizeTag,
  plainTagsOf,
  tagKey,
  tagKeys,
  visibleTags,
} from "./featured-tags.ts";

test("normalization: trimmed, lower case; a namespace stays", () => {
  assert.equal(normalizeTag("Utility"), "utility");
  assert.equal(normalizeTag(" LSE "), "lse");
  // namespaces stay: they become plain tags
  assert.equal(normalizeTag("PLand:Library"), "pland:library");
  assert.equal(normalizeTag("Category:Utility"), "category:utility");
  assert.equal(normalizeTag("platform:levilamina"), "platform:levilamina");
});

test("hidden tags: loader, kind and side tags; lse, quickjs and nodejs stay", () => {
  for (const tag of ["platform:levilamina", "type:mod", "levilamina", "ll", "mod", "plugin", "native", "client", "server", "minecraft-bedrock", ""]) {
    assert.ok(isHiddenTag(tag), tag);
  }
  for (const tag of ["lse", "quickjs", "nodejs", "pland:library", "economy"]) assert.ok(!isHiddenTag(tag), tag);
  assert.deepEqual(visibleTags(["Platform:LeviLamina", "type:mod", "LSE", "lse", "Mod", "Economy", "Category:Economy", "Client"]), ["lse", "economy", "category:economy"]);
});

test("featured tags: the id alone, any case, after normalization; no aliases", () => {
  assert.equal(featuredOf("TRANSPORTATION")?.id, "transportation");
  for (const tag of ["tp", "teleport", "money", "pland:library", "category:transportation", "lse"]) assert.equal(featuredOf(tag), undefined, tag);
  assert.equal(tagKey("Economy"), "economy");
  assert.equal(tagKey("money"), "money");
  assert.equal(tagKey("nodejs"), "nodejs");
  assert.equal(tagKey("type:library"), null);
  assert.deepEqual(tagKeys(["money", "economy", "Economy", "tp", "type:mod", "quickjs"]), ["money", "economy", "tp", "quickjs"]);
});

test("a mod's featured tags in table order; the rest stay plain", () => {
  const tags = ["tp", "transportation", "money", "Economy", "lse", "platform:levilamina", "custom"];
  assert.deepEqual(
    featuredTagsOf(tags).map((tag) => tag.id),
    ["economy", "transportation"],
  );
  assert.deepEqual(plainTagsOf(tags), ["tp", "money", "lse", "custom"]);
  assert.ok(hasFeaturedTag(["Utility"]));
  assert.ok(!hasFeaturedTag(["fix", "lse", "type:library"]));
});

test("the table: unique ids, none hidden, every label in every locale", () => {
  const all = FEATURED_TAGS.map((f) => f.id);
  assert.equal(new Set(all).size, all.length);
  assert.deepEqual(
    FEATURED_TAGS.map((f) => f.id),
    [
      "adventure",
      "cursed",
      "decoration",
      "economy",
      "equipment",
      "food",
      "game-mechanics",
      "library",
      "magic",
      "management",
      "minigame",
      "mobs",
      "optimization",
      "social",
      "storage",
      "technology",
      "transportation",
      "utility",
      "worldgen",
    ],
  );
  for (const tag of all) {
    assert.equal(normalizeTag(tag), tag);
    assert.ok(!isHiddenTag(tag), tag);
  }
  for (const f of FEATURED_TAGS) for (const label of Object.values(f.label)) assert.ok(label.trim(), f.id);
});
