// A mod's README in the site's languages: `README.md` (usually English) plus
// `README.zh-Hans.md` and `README.zh-Hant.md` next to it, and `README.zh.md`
// (what LeviLamina and many mods have) when neither Chinese one says more, and
// the READMEs in English or Chinese that these link to, whatever their names
// (`README_EN.md`, `README.zh-CN.md`, `docs/README_zh.md`): all read at the
// version's tag. `README.md` and `README.zh.md` say less than their names, so
// their text decides (Chinese or not, Simplified or Traditional). The page
// shows the one in the visitor's language, and a README's link to itself in
// another language ("English | 简体中文") leads to the page in that language.
import type { Locale } from "../locales";
import { repositoryFileOf, resolveMarkdownUrl } from "./markdown.ts";
import type { RepoBaseUrls } from "./mods";

/** A README file of a version. `lang`: `en`, `zh-Hans`, `zh-Hant`, another BCP-47 tag, or `null` (unknown). */
export interface Readme {
  file: string;
  lang: string | null;
  text: string;
}

/** The README files read, in order: a file whose language an earlier one already has is left out (see `labelReadmes`). */
export const README_FILES = ["README.md", "README.zh-Hans.md", "README.zh-Hant.md", "README.zh.md"];

const README_FILE = /^readme(?:[._-]([a-z]{2,3}(?:[-_][a-z0-9]{2,8})*))?\.md$/i;

/** Suffixes that are not language tags but name one (`README.CN.md`). */
const SUFFIX_ALIASES: Record<string, string> = { cn: "zh-Hans", chs: "zh-Hans", cht: "zh-Hant" };
const HANS = /^zh-(hans|cn|sg|my)\b/;
const HANT = /^zh-(hant|tw|hk|mo)\b/;

/**
 * The language a file name gives: `en`, `zh-Hans`, `zh-Hant`, another tag,
 * `zh` (Chinese, script unknown) or `null` (no suffix).
 */
export function languageOfFileName(file: string): string | null {
  const suffix = README_FILE.exec(file.slice(file.lastIndexOf("/") + 1))?.[1];
  if (!suffix) return null;
  const tag = suffix.toLowerCase().replace(/_/g, "-");
  if (SUFFIX_ALIASES[tag]) return SUFFIX_ALIASES[tag];
  if (HANS.test(tag)) return "zh-Hans";
  if (HANT.test(tag)) return "zh-Hant";
  const base = tag.split("-")[0]!;
  return base === "en" || base === "zh" ? base : tag;
}

/** Prose only: code, HTML tags, URLs and link targets say nothing about a README's language. */
function prose(markdown: string): string {
  return markdown
    .replace(/^(```|~~~)[\s\S]*?^\1/gm, " ")
    .replace(/`[^`\n]*`/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/https?:\/\/\S+/g, " ");
}

/** Written in Chinese: as many Han characters as half the English words, and not Japanese (kana). */
export function isChinese(markdown: string): boolean {
  const text = prose(markdown);
  const han = text.match(/\p{Script=Han}/gu)?.length ?? 0;
  const kana = text.match(/[\p{Script=Hiragana}\p{Script=Katakana}]/gu)?.length ?? 0;
  const words = text.match(/[A-Za-z]+/g)?.length ?? 0;
  return han > 0 && han * 2 >= words && kana * 10 < han;
}

// Common characters written one way in Simplified and another in Traditional
// Chinese (pairs at the same position), leaving out those both scripts use
// (后, 于, 里, 着, 内, 户 …).
const SIMPLIFIED =
  "这个们为说时会来对发过还动进实现开关种样经没与让认机体点无将长问题间学东两门车见头话应变号数据设载运务组块档库装码项录页链软网络线输显击选择单钮图标册错误讯级调试测验证权读写删览杂简统计储缓环类属态当获处资节约条产业专区华国语汉译释帮状况报维护许协议贡献请际难虽吗历战伤杀乐买卖钱银领传边远观视觉画声风电脑优稳归极启闭结构编镜挂签书记评论补换转闪备给";
const TRADITIONAL =
  "這個們為說時會來對發過還動進實現開關種樣經沒與讓認機體點無將長問題間學東兩門車見頭話應變號數據設載運務組塊檔庫裝碼項錄頁鏈軟網絡線輸顯擊選擇單鈕圖標冊錯誤訊級調試測驗證權讀寫刪覽雜簡統計儲緩環類屬態當獲處資節約條產業專區華國語漢譯釋幫狀況報維護許協議貢獻請際難雖嗎歷戰傷殺樂買賣錢銀領傳邊遠觀視覺畫聲風電腦優穩歸極啟閉結構編鏡掛簽書記評論補換轉閃備給啓";
const SIMPLIFIED_SET = new Set(SIMPLIFIED);
const TRADITIONAL_SET = new Set(TRADITIONAL);

/** Simplified (`zh-Hans`) unless more of the characters are Traditional-only. */
export function chineseScript(markdown: string): "zh-Hans" | "zh-Hant" {
  let simplified = 0;
  let traditional = 0;
  for (const ch of prose(markdown)) {
    if (SIMPLIFIED_SET.has(ch)) simplified++;
    else if (TRADITIONAL_SET.has(ch)) traditional++;
  }
  return traditional > simplified ? "zh-Hant" : "zh-Hans";
}

/**
 * The languages of a version's README files (in `files` order, without the
 * missing ones); a later file in a language an earlier one has is left out.
 * `README.md` is Chinese when its text is, else English — or unknown when a
 * `README.en.md` is there too.
 */
export function labelReadmes(found: readonly { file: string; text: string }[]): Readme[] {
  const named = found.map((f) => languageOfFileName(f.file));
  const hasEnglish = named.includes("en");
  const out: Readme[] = [];
  for (const [i, { file, text }] of found.entries()) {
    let lang: string | null = named[i] ?? null;
    if (lang === "zh") lang = chineseScript(text);
    else if (lang === null) lang = isChinese(text) ? chineseScript(text) : hasEnglish ? null : "en";
    if (lang !== null && out.some((r) => r.lang === lang)) continue;
    out.push({ file, lang, text });
  }
  return out;
}

const WANTED: Record<Locale, string[]> = {
  en: ["en"],
  "zh-CN": ["zh-Hans", "zh-Hant"],
  "zh-Hant": ["zh-Hant", "zh-Hans"],
};

/** The README for the interface language: one in that language (or the other Chinese script), else the first (`README.md`). */
export function pickReadme(readmes: readonly Readme[], locale: Locale): Readme | undefined {
  for (const lang of WANTED[locale]) {
    const hit = readmes.find((r) => r.lang === lang);
    if (hit) return hit;
  }
  return readmes[0];
}

/** The site language that a README's language is read in (`zh-Hans` → `zh-CN`); null for one the site has none in. */
export function localeOfLanguage(lang: string | null): Locale | null {
  if (lang === "en") return "en";
  if (lang === "zh-Hans") return "zh-CN";
  if (lang === "zh-Hant") return "zh-Hant";
  return null;
}

/** The targets of a Markdown text's links: `[a](url)`, `[a]: url` and `href="url"`. */
function linkTargets(markdown: string): string[] {
  const targets: string[] = [];
  for (const m of markdown.matchAll(/\]\(\s*<?([^)\s>]+)/g)) targets.push(m[1]!);
  for (const m of markdown.matchAll(/^ {0,3}\[[^\]]+\]:\s*<?([^\s>]+)/gm)) targets.push(m[1]!);
  for (const m of markdown.matchAll(/\bhref\s*=\s*["']([^"']+)["']/gi)) targets.push(m[1]!);
  return targets;
}

/**
 * The READMEs in English or Chinese, by their names, that the README `file` links to: files of the same
 * repository (`README_EN.md`, `../README.zh-CN.md`, `https://github.com/o/r/blob/main/README_zh.md`), as paths
 * from its root.
 */
export function linkedReadmes(markdown: string, file: string, bases: RepoBaseUrls): string[] {
  const dir = file.slice(0, file.lastIndexOf("/") + 1);
  const out = new Set<string>();
  for (const target of linkTargets(markdown)) {
    const path = repositoryFileOf(resolveMarkdownUrl(target, "link", { ...bases, dir }), bases);
    const lang = path && languageOfFileName(path);
    if (path && path !== file && (lang === "en" || lang?.startsWith("zh"))) out.add(path);
  }
  return [...out];
}

/**
 * The site language of the README that a link leads to (`README.zh.md` → `zh-CN`), or null when it leads to
 * no README, or to one in a language the site has no pages in. A file read is in its language; another (one
 * that the README in its language left out) in its name's, Chinese of either script in the visitor's own when
 * that is Chinese.
 */
export function localeOfReadmeLink(file: string, readmes: readonly Readme[], current: Locale): Locale | null {
  const read = readmes.find((r) => r.file === file);
  if (read) return localeOfLanguage(read.lang);
  if (!README_FILE.test(file.slice(file.lastIndexOf("/") + 1))) return null;
  const lang = languageOfFileName(file);
  if (lang === "zh") return current === "en" ? "zh-CN" : current;
  return localeOfLanguage(lang);
}
