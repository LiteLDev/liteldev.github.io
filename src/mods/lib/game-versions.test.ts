import assert from "node:assert/strict";
import { test } from "node:test";
import {
  bdsVersions,
  compareVersions,
  deriveLeviLaminaClientBuilds,
  gameBuilds,
  HISTORICAL_LEVILAMINA_CLIENT_BUILDS,
  resolveGames,
  resolveGameVersions,
  satisfies,
} from "./game-versions.ts";
import type { LipDoc, LipEntry } from "../types.ts";

const LL = "github.com/LiteLDev/LeviLamina";
const e = (side: LipEntry["side"], deps: Record<string, string> = {}): LipEntry => ({ side, platform: "win-x64", deps, dests: [] });
const doc = (id: string, version: string, variants: Record<string, LipEntry[]>): LipDoc => ({
  id,
  version,
  info: { name: id, description: "", tags: [] },
  variants,
});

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

test("gameBuilds parses exact 4-segment and -patch.N builds per side", () => {
  assert.deepEqual(gameBuilds("1.26.60.05", "client"), ["1.26.60.05"]);
  assert.deepEqual(gameBuilds("1.26.60.5", "client"), ["1.26.60.05"]);
  assert.deepEqual(gameBuilds("1.26.60-patch.5", "client"), ["1.26.60.05"]);
  assert.deepEqual(gameBuilds("=1.26.60-patch.12", "client"), ["1.26.60.12"]);
  assert.deepEqual(gameBuilds("1.26.60-patch.5 || 1.26.60.06", "client"), ["1.26.60.05", "1.26.60.06"]);
  assert.deepEqual(gameBuilds("1.26.60", "client"), []);
  assert.deepEqual(gameBuilds(">=1.26.60.05 <1.26.70", "client"), []);

  assert.deepEqual(gameBuilds("1.21.132-patch.3", "server"), ["1.21.132.3"]);
  assert.deepEqual(gameBuilds("1.20.61.01", "server"), ["1.20.61.01"]);
  assert.deepEqual(gameBuilds("1.21.132.3", "server"), ["1.21.132.3"]);
  assert.deepEqual(gameBuilds("1.26.60", "server"), []);
  assert.deepEqual(gameBuilds(">=1.21.0 <1.21.10", "server"), []);
});

test("deriveLeviLaminaClientBuilds derives 4-segment builds from minecraft, 26+ bedrock-runtime-data, and historical fallback", () => {
  assert.equal(Object.keys(HISTORICAL_LEVILAMINA_CLIENT_BUILDS).length, 12);

  const docs = new Map<string, Map<string, LipDoc>>([
    [
      LL,
      new Map([
        // 1. minecraft dep with -patch.5 (takes precedence over bedrock-runtime-data)
        [
          "26.70.1",
          doc(LL, "26.70.1", {
            "": [
              e("server", { "github.com/LiteLDev/bds": "1.26.70" }),
              e("client", {
                "github.com/LiteLDev/minecraft": "1.26.70-patch.5",
                "github.com/LiteLDev/bedrock-runtime-data": "26.70.9-client.1",
              }),
            ],
          }),
        ],
        // 2. minecraft dep with explicit 4-segment 1.26.60.05
        [
          "26.70.0",
          doc(LL, "26.70.0", {
            "": [e("client", { "github.com/LiteLDev/minecraft": "1.26.60.05" })],
          }),
        ],
        // 3. bedrock-runtime-data 26.x+ when no 4-segment minecraft dep
        [
          "26.60.14",
          doc(LL, "26.60.14", {
            "": [
              e("server", { "github.com/LiteLDev/bds": "1.26.60", "github.com/LiteLDev/bedrock-runtime-data": "26.60.6-server.21" }),
              e("client", { "github.com/LiteLDev/bedrock-runtime-data": "26.60.5-client.22" }),
            ],
          }),
        ],
        // 4. 3-segment minecraft dep + 26.x+ bedrock-runtime-data falls through to bedrock-runtime-data
        [
          "26.60.15",
          doc(LL, "26.60.15", {
            "": [e("client", { "github.com/LiteLDev/minecraft": "1.26.60", "github.com/LiteLDev/bedrock-runtime-data": "26.60.5-client.23" })],
          }),
        ],
        // 5. pre-26.x bedrock-runtime-data ignored for non-historical version
        [
          "1.10.0",
          doc(LL, "1.10.0", {
            client: [e("client", { "github.com/LiteLDev/bedrock-runtime-data": "1.21.132-client.11" })],
          }),
        ],
        // 6. historical fallbacks (1.8.0-rc.1 and 1.9.9)
        [
          "1.8.0-rc.1",
          doc(LL, "1.8.0-rc.1", {
            "": [e("server", { "github.com/LiteLDev/bds": "1.21.124" })],
            client: [e("client", { "github.com/LiteLDev/bedrock-runtime-data": "1.21.124-client.2" })],
          }),
        ],
        [
          "1.9.9",
          doc(LL, "1.9.9", {
            "": [e("server", { "github.com/LiteLDev/bds": "1.21.132-patch.3" })],
            client: [e("client", { "github.com/LiteLDev/bedrock-runtime-data": "1.21.132-client.11" })],
          }),
        ],
        // 7. server-only version gets no client build
        ["0.10.0", doc(LL, "0.10.0", { "": [e("server", { "github.com/LiteLDev/bds": "1.20.72" })] })],
      ]),
    ],
  ]);

  const derived = deriveLeviLaminaClientBuilds(docs);
  assert.deepEqual(derived.get("26.70.1"), ["1.26.70.05"]);
  assert.deepEqual(derived.get("26.70.0"), ["1.26.60.05"]);
  assert.deepEqual(derived.get("26.60.14"), ["1.26.60.05"]);
  assert.deepEqual(derived.get("26.60.15"), ["1.26.60.05"]);
  assert.equal(derived.get("1.10.0"), undefined);
  assert.deepEqual(derived.get("1.8.0-rc.1"), ["1.21.124.02"]);
  assert.deepEqual(derived.get("1.9.9"), ["1.21.132.01"]);
  assert.equal(derived.get("0.10.0"), undefined);
});

test("games and builds per side, transitively, without external client-version-db", () => {
  const docs = new Map<string, Map<string, LipDoc>>([
    [
      LL,
      new Map([
        // historical pre-26.x LeviLamina: server has -patch.3, client uses historical fallback
        [
          "1.9.9",
          doc(LL, "1.9.9", {
            "": [e("server", { "github.com/LiteLDev/bds": "1.21.132-patch.3" })],
            client: [e("client", { "github.com/LiteLDev/bedrock-runtime-data": "1.21.132-client.11" })],
          }),
        ],
        // historical 1.8.0-rc.1: 3-segment bds (no server build), historical client build
        [
          "1.8.0-rc.1",
          doc(LL, "1.8.0-rc.1", {
            "": [e("server", { "github.com/LiteLDev/bds": "1.21.124" })],
            client: [e("client", { "github.com/LiteLDev/bedrock-runtime-data": "1.21.124-client.2" })],
          }),
        ],
        // 26.x LeviLamina: 3-segment bds, client derived from bedrock-runtime-data
        [
          "26.60.14",
          doc(LL, "26.60.14", {
            "": [
              e("server", { "github.com/LiteLDev/bds": "1.26.60" }),
              e("client", { "github.com/LiteLDev/bedrock-runtime-data": "26.60.5-client.22" }),
            ],
          }),
        ],
        // older server-only LeviLamina with 3-segment bds: no exact builds
        ["0.10.0", doc(LL, "0.10.0", { "": [e("server", { "github.com/LiteLDev/bds": "1.20.72" })] })],
      ]),
    ],
    [
      "github.com/LiteLDev/LegacyScriptEngine",
      new Map([
        [
          "0.1.0",
          doc("github.com/LiteLDev/LegacyScriptEngine", "0.1.0", {
            "": [e("server", { [LL]: ">=26.0.0" }), e("client", { [`${LL}#client`]: ">=26.0.0" })],
          }),
        ],
      ]),
    ],
    [
      "github.com/a/Plugin",
      new Map([
        ["1.0.0", doc("github.com/a/Plugin", "1.0.0", { "": [e("server", { [LL]: "1.9.*" })], client: [e("client", { [`${LL}#client`]: "1.9.*" })] })],
        [
          "2.0.0",
          doc("github.com/a/Plugin", "2.0.0", {
            "": [e("server", { "github.com/LiteLDev/LegacyScriptEngine": "0.1.*" }), e("client", { "github.com/LiteLDev/LegacyScriptEngine": "0.1.*" })],
          }),
        ],
      ]),
    ],
    ["github.com/a/ServerOnly", new Map([["1.0.0", doc("github.com/a/ServerOnly", "1.0.0", { "": [e("server", { [LL]: "26.60.*" })] })]])],
  ]);

  const games = resolveGames(docs);
  const ll = games.get("github.com/liteldev/levilamina")!;
  // 3-segment games stay 3-segment while builds carry exact 4-segment builds
  assert.deepEqual(ll.versions.get("1.9.9"), { server: ["1.21.132"], client: ["1.21.132"] });
  assert.deepEqual(ll.builds.get("1.9.9"), { server: ["1.21.132.3"], client: ["1.21.132.01"] });
  assert.deepEqual(ll.versions.get("1.8.0-rc.1"), { server: ["1.21.124"], client: ["1.21.124"] });
  assert.deepEqual(ll.builds.get("1.8.0-rc.1"), { client: ["1.21.124.02"] });
  assert.deepEqual(ll.versions.get("26.60.14"), { server: ["1.26.60"], client: ["1.26.60"] });
  assert.deepEqual(ll.builds.get("26.60.14"), { client: ["1.26.60.05"] });
  assert.deepEqual(ll.versions.get("0.10.0"), { server: ["1.20.72"] });
  assert.deepEqual(ll.builds.get("0.10.0"), {});

  // Downstream mod automatically gets 3-segment games.client and 4-segment builds.client
  const plugin = games.get("github.com/a/plugin")!;
  assert.deepEqual(plugin.versions.get("1.0.0"), { server: ["1.21.132"], client: ["1.21.132"] });
  assert.deepEqual(plugin.builds.get("1.0.0"), { server: ["1.21.132.3"], client: ["1.21.132.01"] });
  assert.deepEqual(plugin.versions.get("2.0.0"), { server: ["1.26.60"], client: ["1.26.60"] });
  assert.deepEqual(plugin.builds.get("2.0.0"), { client: ["1.26.60.05"] });
  assert.deepEqual(plugin.games, { server: ["1.26.60", "1.21.132"], client: ["1.26.60", "1.21.132"] });

  const serverOnly = games.get("github.com/a/serveronly")!;
  assert.deepEqual(serverOnly.games, { server: ["1.26.60"] });
  assert.deepEqual(serverOnly.builds.get("1.0.0"), {});
});
