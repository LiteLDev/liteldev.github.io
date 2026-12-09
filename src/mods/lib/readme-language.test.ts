import assert from "node:assert/strict";
import { test } from "node:test";
import {
  chineseScript,
  isChinese,
  labelReadmes,
  languageOfFileName,
  linkedReadmes,
  localeOfReadmeLink,
  pickReadme,
} from "./readme-language.ts";

const EN = "# Land\n\nA land plugin for LeviLamina servers. Claim an area, share it with friends, protect it from griefers.";
const HANS = "# 领地\n\n这是一个适用于 LeviLamina 服务器的领地插件。圈出一块区域，与朋友共享，防止它被破坏。";
const HANT = "# 領地\n\n這是一個適用於 LeviLamina 伺服器的領地外掛。圈出一塊區域，與朋友共享，防止它被破壞。";

test("a file name's language", () => {
  assert.equal(languageOfFileName("README.md"), null);
  assert.equal(languageOfFileName("README.en.md"), "en");
  assert.equal(languageOfFileName("README_en-US.md"), "en");
  assert.equal(languageOfFileName("README.zh.md"), "zh");
  assert.equal(languageOfFileName("README.zh-Hans.md"), "zh-Hans");
  assert.equal(languageOfFileName("README_zh_CN.md"), "zh-Hans");
  assert.equal(languageOfFileName("README.CN.md"), "zh-Hans");
  assert.equal(languageOfFileName("README.zh-Hant.md"), "zh-Hant");
  assert.equal(languageOfFileName("README.zh-TW.md"), "zh-Hant");
  assert.equal(languageOfFileName("README-zh-HK.md"), "zh-Hant");
  assert.equal(languageOfFileName("README.ja.md"), "ja");
});

test("Chinese or not, Simplified or Traditional", () => {
  assert.equal(isChinese(EN), false);
  assert.equal(isChinese(`${EN}\n\nSearch tip: try 领地.`), false);
  assert.equal(isChinese(HANS), true);
  assert.equal(isChinese(`${HANS}\n\n\`\`\`sh\nlip install github.com/example/land and many more english words here\n\`\`\``), true);
  assert.equal(isChinese("# ランド\n\nLeviLamina サーバー用の土地プラグインです。"), false);
  assert.equal(chineseScript(HANS), "zh-Hans");
  assert.equal(chineseScript(HANT), "zh-Hant");
  assert.equal(chineseScript("# 插件"), "zh-Hans");
});

test("README.md is labelled from its text", () => {
  // README.md in Simplified Chinese next to README.en.md
  assert.deepEqual(
    labelReadmes([
      { file: "README.md", text: HANS },
      { file: "README.en.md", text: EN },
    ]).map((r) => r.lang),
    ["zh-Hans", "en"],
  );
  // README.md in English next to README.zh.md (in Traditional)
  assert.deepEqual(
    labelReadmes([
      { file: "README.md", text: EN },
      { file: "README.zh.md", text: HANT },
    ]).map((r) => r.lang),
    ["en", "zh-Hant"],
  );
  // an English README.md next to README.en.md is the same language twice: unknown, kept as the default
  assert.deepEqual(
    labelReadmes([
      { file: "README.md", text: EN },
      { file: "README.en.md", text: EN },
    ]).map((r) => r.lang),
    [null, "en"],
  );
  // a second file in a language already there is left out
  assert.deepEqual(
    labelReadmes([
      { file: "README.md", text: HANS },
      { file: "README.zh-CN.md", text: HANS },
    ]).map((r) => r.file),
    ["README.md"],
  );
});

test("the README in the interface language", () => {
  const readmes = labelReadmes([
    { file: "README.md", text: HANS },
    { file: "README.en.md", text: EN },
  ]);
  assert.equal(pickReadme(readmes, "en")?.file, "README.en.md");
  assert.equal(pickReadme(readmes, "zh-CN")?.file, "README.md");
  // Traditional falls back to Simplified
  assert.equal(pickReadme(readmes, "zh-Hant")?.file, "README.md");
  const three = labelReadmes([
    { file: "README.md", text: EN },
    { file: "README.zh-Hans.md", text: HANS },
    { file: "README.zh-Hant.md", text: HANT },
  ]);
  assert.equal(pickReadme(three, "zh-Hant")?.file, "README.zh-Hant.md");
  assert.equal(pickReadme(three, "zh-CN")?.file, "README.zh-Hans.md");
  // no README in the language: README.md
  assert.equal(pickReadme(labelReadmes([{ file: "README.md", text: HANS }]), "en")?.file, "README.md");
  assert.equal(pickReadme([], "en"), undefined);
});

const BASES = { raw: "https://raw.githubusercontent.com/o/r/v1.0.0/", blob: "https://github.com/o/r/blob/v1.0.0/" };

test("the READMEs in English or Chinese that a README links to, whatever their names", () => {
  const readme = [
    "[English](README.md) | [简体中文](README_zh.md) | [繁體中文](./README.zh-TW.md) | [日本語](README.ja.md)",
    '<a href="docs/README_EN.md">English</a>',
    "[![中文](https://img.shields.io/badge/中文-blue)](https://github.com/O/R/blob/main/README.zh_hans.md)",
    "[other](https://github.com/x/y/blob/main/README.zh.md) [guide](docs/guide.md) [android](android/README.md)",
    "[cn]: README.zh-CN.md",
  ].join("\n");
  assert.deepEqual(linkedReadmes(readme, "README.md", BASES), [
    "README_zh.md",
    "README.zh-TW.md",
    "README.zh_hans.md",
    "README.zh-CN.md",
    "docs/README_EN.md",
  ]);
  // relative to the README's own folder
  assert.deepEqual(linkedReadmes("[中文](../README.zh.md)", "docs/README_EN.md", BASES), ["README.zh.md"]);
});

test("a link to a README leads to the page in its language", () => {
  const readmes = labelReadmes([
    { file: "README.md", text: EN },
    { file: "README_zh.md", text: HANS },
  ]);
  assert.equal(localeOfReadmeLink("README.md", readmes, "zh-CN"), "en");
  assert.equal(localeOfReadmeLink("README_zh.md", readmes, "en"), "zh-CN");
  // a file left out for another in its language, by its name
  assert.equal(localeOfReadmeLink("README.zh-TW.md", readmes, "en"), "zh-Hant");
  assert.equal(localeOfReadmeLink("README.zh.md", readmes, "zh-Hant"), "zh-Hant");
  assert.equal(localeOfReadmeLink("README.zh.md", readmes, "en"), "zh-CN");
  // no page in Japanese, and not a README
  assert.equal(localeOfReadmeLink("README.ja.md", readmes, "en"), null);
  assert.equal(localeOfReadmeLink("docs/guide.md", readmes, "en"), null);
});

