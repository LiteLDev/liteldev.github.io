import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { logoPlan, logoSvg } from "./logo-art.ts";
import { STYLES, styleFor } from "./logo-styles.ts";
import { GENERAL, TOPICS, topicsOf } from "./logo-subjects.ts";
import { generateLogo, iconFiles } from "./icons.ts";

const mod = (id: string, name: string, description = "", tags: string[] = []) => ({ id, name, description, tags, owner: id.split("/")[1]! });

test("the topic comes from the name first, then the tags, then the description", () => {
  assert.equal(topicsOf(mod("github.com/a/LegacyMoney", "LegacyMoney", "LLMoney, adapted"))[0]?.key, "economy");
  assert.equal(topicsOf(mod("github.com/a/TeleportSystem", "TeleportSystem"))[0]?.key, "teleport");
  assert.equal(topicsOf(mod("github.com/a/x", "x", "", ["platform:levilamina", "anticheat"]))[0]?.key, "security");
  assert.equal(topicsOf(mod("github.com/a/x", "x", "跨服联合封禁黑名单"))[0]?.key, "moderation");
  // whole words only: "http" is no teleport, "for the mod loader" says nothing, OreUI is no ore
  assert.deepEqual(topicsOf(mod("github.com/a/x", "x", "Fetches http pages")).map((t) => t.key), ["network"]);
  assert.deepEqual(topicsOf(mod("github.com/a/x", "x", "A mod for the LeviLamina mod loader.")), []);
  assert.equal(topicsOf(mod("github.com/a/DearOreUI", "DearOreUI")).some((t) => t.key === "mining"), false);
});

test("synonyms and related projects keep the same subject regardless of owner", () => {
  for (const [glyph, names] of Object.entries({
    stack: ["RLXMoney", "LegacyMoney", "Coins", "Wallet", "商店", "經濟"],
    portal: ["RLXTeleport", "TeleportSystem", "RLXWarp", "TPA", "快速传送", "回家"],
    "archive-restore": ["BackupHelper", "EasyBackuper", "Back Up", "InventoryBackup", "回檔"],
    fish: ["AutoFishing", "iAutomaticFishing", "钓鱼"],
    pickaxe: ["FastMiner", "VeinMiner", "自动挖矿"],
    gauge: ["LeviOptimize", "TPS", "性能优化"],
  })) {
    for (const [index, name] of names.entries()) {
      const plan = logoPlan(mod(`github.com/Chat${index}/${name}`, name));
      assert.equal(plan.subject.glyph, glyph, name);
    }
  }
  const mixed = logoPlan(mod("github.com/a/InventoryBackup", "InventoryBackup", "a backpack", ["inventory"]));
  assert.equal(mixed.subject.key, "inventory");
  assert.equal(mixed.detail?.key, "backup");
  assert.equal(logoPlan(mod("github.com/a/x", "TP", "a chat service", ["chat"])).subject.key, "teleport");
  assert.equal(logoPlan(mod("github.com/a/x", "x", "performance", ["category:economy"])).subject.key, "economy");
});

test("only the normalized owner chooses the painter, never the subject", () => {
  const a = logoPlan(mod("github.com/carefly/RLXMoney", "RLXMoney"));
  const b = logoPlan({ ...mod("github.com/former/RLXTeleport", "RLXTeleport"), owner: " CareFly " });
  assert.equal(a.style, b.style);
  assert.notEqual(a.subject, b.subject);
  assert.equal(logoPlan(mod("github.com/Money/NeuroDragon", "NeuroDragon")).subject, GENERAL);
  assert.deepEqual(new Set(Array.from({ length: 2000 }, (_, i) => styleFor(`owner${i}`))), new Set(STYLES));
});

test("the build emits just one self-contained SVG, independent of catalogue membership and order", () => {
  const input = mod("github.com/a/LegacyMoney", "Legacy <Money> & \u0000</title><image/>");
  const path = generateLogo(input);
  assert.match(path, /^\/mods\/icons\/[0-9a-f]{16}\.svg$/);
  assert.equal(iconFiles().size, 1);
  const body = iconFiles().get(path.slice("/mods/".length))!.toString();
  assert.equal(body, logoSvg(input));
  assert.match(body, /<title>Legacy &lt;Money&gt; &amp; &lt;\/title&gt;&lt;image\/&gt;<\/title>/);
  generateLogo(mod("github.com/a/AnotherMoney", "AnotherMoney"));
  assert.equal(generateLogo(input), path);
  assert.equal(logoSvg(input), body);
});

test("every painter produces distinct geometry and a visible subject at 40 px", async () => {
  assert.ok(STYLES.length >= 50);
  assert.equal(new Set(STYLES.map((style) => style.id)).size, STYLES.length);
  const input = mod("github.com/a/RLXMoney", "RLXMoney");
  const shapes = new Set<string>();
  const pixels = (svg: string) => sharp(Buffer.from(svg)).resize(40).removeAlpha().raw().toBuffer();
  for (const style of STYLES) {
    const svg = logoSvg(input, { ...logoPlan(input), style });
    shapes.add(svg.replace(/#[\da-f]{6}/gi, "#000000"));
    const withSubject = await pixels(svg);
    const withoutSubject = await pixels(svg.replace(/<use [^>]*\/>/g, ""));
    const changed = withSubject.filter((v, i) => Math.abs(v - withoutSubject[i]!) > 40);
    assert.ok(changed.length > 160, `${style.id}: ${changed.length} changed channels`);
  }
  assert.equal(shapes.size, STYLES.length);
});

test("every subject works with every painter without text, embedded images or external references", () => {
  const input = mod("github.com/a/x", "x");
  for (const style of STYLES) {
    for (const subject of [...TOPICS, GENERAL]) {
      const svg = logoSvg(input, { subject, style, detail: TOPICS[0] });
      assert.match(svg, /<g id="subject"><(?:path|circle|rect|ellipse|line|polyline|polygon) /);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity|<(?:text|image|script|foreignObject)|data:|href="(?!#)|url\((?!#)/i);
    }
  }
});
