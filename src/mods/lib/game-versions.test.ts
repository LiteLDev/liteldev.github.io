import assert from "node:assert/strict";
import { test } from "node:test";
import { bdsVersions, compareVersions, parseClientVersionDb, resolveGames, resolveGameVersions, satisfies } from "./game-versions.ts";
import type { LipDoc, LipEntry } from "../types.ts";

test("lip ranges", () => {
  assert.ok(satisfies("1.9.3", "1.9.*"));
  assert.ok(!satisfies("1.10.0", "1.9.*"));
  assert.ok(satisfies("26.51.4", ">=26.51.2 <26.60.0"));
  assert.ok(!satisfies("26.60.0", ">=26.51.2 <26.60.0"));
  assert.ok(satisfies("1.2.0-rc.2", "1.2.0-rc.2"));
  assert.ok(satisfies("1.20.51", "1.20.50 || 1.20.51"));
  assert.ok(compareVersions("1.0.0-rc.3", "1.0.0") < 0);
  assert.ok(compareVersions("26.10.0", "1.21.132") > 0);
});

test("bds ranges name game versions", () => {
  assert.deepEqual(bdsVersions("1.20.50 || 1.20.51"), ["1.20.50", "1.20.51"]);
  assert.deepEqual(bdsVersions(">=1.21.0 <1.21.10"), ["1.21.0"]);
  assert.deepEqual(bdsVersions("1.21.132-patch.3"), ["1.21.132"]);
});

test("game versions through LeviLamina, directly and transitively", () => {
  const v = (deps: Record<string, string> = {}) => ({ dependencies: deps });
  const result = resolveGameVersions({
    packages: {
      "github.com/LiteLDev/LeviLamina": {
        variants: {
          "": { versions: { "1.9.0": v({ "github.com/LiteLDev/bds": "1.21.132-patch.3" }), "26.51.0": v({ "github.com/LiteLDev/bds": "1.26.51" }) } },
          client: { versions: { "26.51.0": v() } },
        },
      },
      "github.com/LiteLDev/LegacyScriptEngine": {
        variants: { "": { versions: { "0.1.0": v({ "github.com/LiteLDev/LeviLamina": "26.51.*" }) } } },
      },
      "github.com/a/Plugin": {
        variants: {
          "": { versions: { "1.0.0": v({ "github.com/LiteLDev/LegacyScriptEngine": ">=0.1.0" }) } },
          client: { versions: { "1.0.0": v({ "github.com/LiteLDev/LeviLamina#client": "1.9.*" }) } },
        },
      },
      "github.com/a/Standalone": { variants: { "": { versions: { "1.0.0": v() } } } },
    },
  });
  assert.deepEqual(result.get("github.com/a/plugin"), ["1.26.51", "1.21.132"]);
  assert.deepEqual(result.get("github.com/a/standalone"), []);
});

test("games per side, transitively: bds for servers, minecraft for clients, the version db for older LeviLamina clients", () => {
  const LL = "github.com/LiteLDev/LeviLamina";
  const e = (side: LipEntry["side"], deps: Record<string, string> = {}): LipEntry => ({ side, platform: "win-x64", deps, dests: [] });
  const doc = (id: string, version: string, variants: Record<string, LipEntry[]>): LipDoc => ({ id, version, info: { name: id, description: "", tags: [] }, variants });
  const docs = new Map<string, Map<string, LipDoc>>([
    [
      LL,
      new Map([
        // a tooth.json LeviLamina: the client build in `client`, depending on no game
        ["1.9.0", doc(LL, "1.9.0", { "": [e("server", { "github.com/LiteLDev/bds": "1.21.132.01" })], client: [e("client", { "github.com/LiteLDev/bedrock-runtime-data": "1.*" })] })],
        // a lip.toml LeviLamina: both in "", the client naming its game
        ["26.60.0", doc(LL, "26.60.0", { "": [e("server", { "github.com/LiteLDev/bds": "1.26.60" }), e("client", { "github.com/LiteLDev/minecraft": "1.26.60" })] })],
      ]),
    ],
    ["github.com/LiteLDev/LegacyScriptEngine", new Map([["0.1.0", doc("github.com/LiteLDev/LegacyScriptEngine", "0.1.0", { "": [e("server", { [LL]: ">=26.0.0" }), e("client", { [`${LL}#client`]: ">=26.0.0" })] })]])],
    [
      "github.com/a/Plugin",
      new Map([
        ["1.0.0", doc("github.com/a/Plugin", "1.0.0", { "": [e("server", { [LL]: "1.9.*" })], client: [e("client", { [`${LL}#client`]: "1.9.*" })] })],
        ["2.0.0", doc("github.com/a/Plugin", "2.0.0", { "": [e("server", { "github.com/LiteLDev/LegacyScriptEngine": "0.1.*" }), e("client", { "github.com/LiteLDev/LegacyScriptEngine": "0.1.*" })] })],
      ]),
    ],
    ["github.com/a/ServerOnly", new Map([["1.0.0", doc("github.com/a/ServerOnly", "1.0.0", { "": [e("server", { [LL]: "26.60.*" })] })]])],
  ]);
  const db = parseClientVersionDb({ format_version: 1, versions: { "1.21.132.01": ["1.9.0", "1.9.1"] } });
  const games = resolveGames(docs, db);
  const plugin = games.get("github.com/a/plugin")!;
  assert.deepEqual(plugin.versions.get("1.0.0"), { server: ["1.21.132"], client: ["1.21.132"] });
  assert.deepEqual(plugin.versions.get("2.0.0"), { server: ["1.26.60"], client: ["1.26.60"] });
  assert.deepEqual(plugin.games, { server: ["1.26.60", "1.21.132"], client: ["1.26.60", "1.21.132"] });
  assert.deepEqual(games.get("github.com/a/serveronly")!.games, { server: ["1.26.60"] });
  assert.deepEqual(games.get("github.com/liteldev/levilamina")!.versions.get("1.9.0"), { server: ["1.21.132"], client: ["1.21.132"] });
});
