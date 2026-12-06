import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { popularity } from "./popularity.ts";

interface FixtureMod {
  id: string;
  stars: number;
  downloads?: number;
  k: number;
  percentile: number;
  heat: number;
}

// The fixture every Marketplace client (the site, lip, the launchers) checks itself against.
const fixture = JSON.parse(readFileSync(new URL("./testdata/heat.json", import.meta.url), "utf8")) as { mods: FixtureMod[] };

test("reproduces the shared fixture: k, percentile and heat of every mod", () => {
  const result = popularity(fixture.mods);
  for (const [i, mod] of fixture.mods.entries()) {
    assert.deepEqual(result[i], { k: mod.k, percentile: mod.percentile, heat: mod.heat }, mod.id);
  }
});

test("a mod is as popular as its weaker count", () => {
  const [lib, starred, quiet] = popularity([
    { stars: 10, downloads: 20000 },
    { stars: 60, downloads: 500 },
    { stars: 2, downloads: 50 },
  ]);
  // each of the first two has one mod above it in one count
  assert.equal(lib!.k, 1);
  assert.equal(starred!.k, 1);
  assert.equal(quiet!.k, 2);
  assert.ok(lib!.heat >= quiet!.heat);
});

test("unknown downloads count as none", () => {
  const heat = Math.round(Math.sqrt(6)) - 1;
  assert.deepEqual(popularity([{ stars: 5 }, { stars: 5, downloads: 0 }]), [
    { k: 0, percentile: 0, heat },
    { k: 0, percentile: 0, heat },
  ]);
  assert.deepEqual(popularity([]), []);
});
