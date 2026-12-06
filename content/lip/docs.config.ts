// lip documentation — levimc-kit site config. Built from this folder by levimc.org's deploy (content/README.md) since
// 2026-11-16, before by LiteLDev/lip's own (docs/). English at /lip/, Simplified Chinese at /zh-Hans/lip/ (sources
// in content/zh/), Traditional Chinese at /zh-Hant/lip/ (content/zh-Hant/, written by scripts/zh-hant.mjs): the
// language first, levimc.org's one scheme.
// The LeviMC navigation model: every top-level nav entry is a tab with its own sidebar tree.
import { defineDocsConfig, type NavEntry } from '../../src/kit/docs/node/config.ts';

const repo = 'https://github.com/LiteLDev/lip';
/** Where the pages are written: levimc.org's repository. */
const SOURCES = 'https://github.com/LiteLDev/liteldev.github.io';

interface Labels {
  overview: string;
  install: string;
  guide: string;
  usingInterface: string;
  tour: string;
  // The pages of the interface, named as the interface names them (src/Lip.Cli/Tui/Pages/*/*Text.cs, Title).
  home: string;
  server: string;
  mods: string;
  getMods: string;
  gameConfig: string;
  modConfig: string;
  workspaces: string;
  tools: string;
  settings: string;
  usingCommands: string;
  managingPackages: string;
  configuration: string;
  linuxMacos: string;
  troubleshooting: string;
  help: string;
  authors: string;
  migratingPackages: string;
  concepts: string;
  howLipWorks: string;
  stateFile: string;
  internals: string;
  reference: string;
  cli: string;
  interfaceReference: string;
  files: string;
  links: string;
  commands: string;
}

type Locale = 'root' | 'zh' | 'zh-Hant';

const LABELS: Record<Locale, Labels> = {
  root: {
    overview: 'Overview',
    install: 'Install',
    guide: 'Guides',
    usingInterface: 'Using the interface',
    tour: 'A tour of the interface',
    home: 'Home',
    server: 'Server',
    mods: 'Mods',
    getMods: 'Marketplace',
    gameConfig: 'Game Config',
    modConfig: 'Mod Config',
    workspaces: 'Workspaces',
    tools: 'Develop Tools',
    settings: 'Settings',
    usingCommands: 'Using the commands',
    managingPackages: 'Managing packages',
    configuration: 'Configuration',
    linuxMacos: 'Linux and macOS',
    troubleshooting: 'Troubleshooting',
    help: 'Help',
    authors: 'For package authors',
    migratingPackages: 'Migrating packages',
    concepts: 'Concepts',
    howLipWorks: 'How lip works',
    stateFile: 'State file',
    internals: 'Internals',
    reference: 'Reference',
    cli: 'Command line',
    interfaceReference: 'Interface',
    files: 'Files',
    links: 'Install links',
    commands: 'Commands',
  },
  zh: {
    overview: '概览',
    install: '安装',
    guide: '指南',
    usingInterface: '使用界面',
    tour: '界面导览',
    home: '主页',
    server: '服务器',
    mods: '模组',
    getMods: '市场',
    gameConfig: '游戏配置',
    modConfig: '模组配置',
    workspaces: '工作区',
    tools: '开发工具',
    settings: '设置',
    usingCommands: '使用命令',
    managingPackages: '管理包',
    configuration: '配置',
    linuxMacos: 'Linux 与 macOS',
    troubleshooting: '故障排查',
    help: '帮助',
    authors: '写给包作者',
    migratingPackages: '迁移包',
    concepts: '概念',
    howLipWorks: 'lip 的工作方式',
    stateFile: '状态文件',
    internals: '内部机制',
    reference: '参考',
    cli: '命令行',
    interfaceReference: '界面',
    files: '文件',
    links: '安装链接',
    commands: '命令',
  },
  // Written by hand, with the words of the interface in Traditional Chinese: the conversion of the kit works on
  // characters only (服務器, 設置, 界面), and the pages are made by scripts/zh-hant.mjs (see CONTRIBUTING.md).
  'zh-Hant': {
    overview: '概覽',
    install: '安裝',
    guide: '指南',
    usingInterface: '使用介面',
    tour: '介面導覽',
    home: '首頁',
    server: '伺服器',
    mods: '模組',
    getMods: '市集',
    gameConfig: '遊戲設定',
    modConfig: '模組設定',
    workspaces: '工作區',
    tools: '開發工具',
    settings: '設定',
    usingCommands: '使用命令',
    managingPackages: '管理套件',
    configuration: '設定',
    linuxMacos: 'Linux 與 macOS',
    troubleshooting: '疑難排解',
    help: '說明',
    authors: '寫給套件作者',
    migratingPackages: '移轉套件',
    concepts: '概念',
    howLipWorks: 'lip 的運作方式',
    stateFile: '狀態檔',
    internals: '內部機制',
    reference: '參考',
    cli: '命令列',
    interfaceReference: '介面',
    files: '檔案',
    links: '安裝連結',
    commands: '命令',
  },
};

const COMMANDS = ['cache_clean', 'config', 'daemon', 'install', 'list', 'pkg_init', 'pkg_migrate', 'run', 'self_update', 'setup', 'uninstall', 'update'];

/**
 * The tabs of one locale, each with the tree of its sidebar. `p` is the folder of its pages, '/', '/zh/' or '/zh-Hant/':
 * a link of the nav names a page by its source, and the kit gives it the URL of its locale (zh/ is at zh-Hans/).
 */
const nav = (p: string, t: Labels): NavEntry[] => [
  // the home page: what lip is, with a picture of it running (no pages below it)
  { text: t.overview, link: p },
  // Install (kit 2.32): the second section on every project's docs, one page like Overview: what you need, how to
  // install, check, update and get other versions.
  { text: t.install, link: `${p}install` },
  {
    text: t.guide,
    items: [
      {
        text: t.usingInterface,
        items: [
          { text: t.tour, link: `${p}interface/tour` },
          { text: t.home, link: `${p}interface/home` },
          { text: t.server, link: `${p}interface/server` },
          { text: t.mods, link: `${p}interface/mods` },
          { text: t.getMods, link: `${p}interface/get_mods` },
          { text: t.gameConfig, link: `${p}interface/game_config` },
          { text: t.modConfig, link: `${p}interface/mod_config` },
          { text: t.workspaces, link: `${p}interface/workspaces` },
          { text: t.tools, link: `${p}interface/tools` },
          { text: t.settings, link: `${p}interface/settings` },
        ],
      },
      {
        text: t.usingCommands,
        items: [
          { text: t.managingPackages, link: `${p}guides/managing_packages` },
          { text: t.configuration, link: `${p}guides/configuration` },
          { text: t.linuxMacos, link: `${p}guides/linux_macos` },
        ],
      },
      {
        text: t.authors,
        items: [{ text: t.migratingPackages, link: `${p}authors/migrating_packages` }],
      },
      {
        text: t.help,
        items: [{ text: t.troubleshooting, link: `${p}guides/troubleshooting` }],
      },
    ],
  },
  {
    text: t.concepts,
    items: [
      { text: t.howLipWorks, link: `${p}concepts/how_lip_works` },
      { text: 'lip.toml', link: `${p}concepts/lip_toml` },
      { text: t.stateFile, link: `${p}concepts/state_file` },
      { text: t.internals, link: `${p}concepts/internals` },
    ],
  },
  {
    text: t.reference,
    items: [
      { text: t.cli, link: `${p}reference/cli` },
      { text: t.interfaceReference, link: `${p}reference/interface` },
      { text: t.configuration, link: `${p}reference/configuration` },
      { text: t.files, link: `${p}reference/files` },
      { text: t.links, link: `${p}reference/links` },
      // A page is named after its command with "_" for " " or "-" (self_update: lip self-update).
      { text: t.commands, items: COMMANDS.map((c) => ({ text: c === 'self_update' ? 'self-update' : c.replace('_', ' '), link: `${p}reference/commands/${c}` })) },
    ],
  },
];

// The one old URL that is kept: LeviLauncher 1.1.0 (through docs.levimc.org) and LeviLauncher for Android 1.7.2 open
// it from their Mods pages. Drop it once their latest releases link to the tutorial itself.
const redirects = {
  'guides/creating_packages': 'https://levimc.org/tutorials/develop/publish-a-package/',
};

export default defineDocsConfig({
  base: '/lip/',
  title: 'lip',
  // The NAME line of lip(1) (protocol/lip.md).
  description: 'Run a LeviLamina server and manage its packages',
  // the same mark as lip's tile in the LeviMC Projects menu (levimc.org/logos/lip.webp)
  logo: { src: '/logo.webp', alt: 'lip' },
  favicon: '/logo.webp',
  project: 'lip',
  // the pages; CONTRIBUTING.md, next to it, is for writers
  contentDir: 'pages',
  // public/ next to content/: lip's screenshot generator (tests/Lip.Cli.Tests/Tui/Screenshots in LiteLDev/lip) writes
  // the pictures into content/lip/public/screenshots/ of a checkout of this repository named liteldev.github.io next to
  // lip's (or into LIP_SCREENSHOTS_DIR).
  publicDir: 'public',
  repo,
  // The sources live in levimc.org's repository now. The Traditional Chinese pages are made from the Simplified ones
  // (scripts/zh-hant.mjs): those are the ones to edit.
  editLink: { pattern: (source) => `${SOURCES}/edit/main/content/lip/pages/${source.replace(/^zh-Hant\//, 'zh/')}` },
  hostname: 'https://levimc.org',
  sitemap: { hostname: 'https://levimc.org' },
  i18n: {
    mode: 'folder',
    defaultLocale: 'root',
    localeFirst: true,
    locales: [
      { code: 'root', label: 'English', lang: 'en', prefix: '' },
      // Simplified Chinese: the pages stay in zh/; the URLs moved from /lip/zh/ to /lip/zh-Hans/, then to /zh-Hans/lip/.
      { code: 'zh', label: '简体中文', lang: 'zh-Hans', prefix: 'zh-Hans/', folder: 'zh' },
      // Traditional Chinese: scripts/zh-hant.mjs writes zh-Hant/ from zh/ before every build, with the words of the
      // interface. A zh page that it did not write is still converted by the kit, character by character.
      { code: 'zh-Hant', label: '繁體中文', lang: 'zh-Hant', prefix: 'zh-Hant/', convertFrom: 'zh' },
    ],
  },
  // Existing URLs are /lip/<page>.html (VitePress without cleanUrls); keep them.
  urlStyle: 'html',
  cleanUrls: false,
  slug: 'vitepress',
  markdown: { compat: 'commonmark' },
  // VitePress default (the old config set no outline): "On this page" lists h2 headings only.
  outline: 2,
  sidebar: 'tabs',
  nav: { root: nav('/', LABELS.root), zh: nav('/zh/', LABELS.zh), 'zh-Hant': nav('/zh-Hant/', LABELS['zh-Hant']) },
  redirects,
});
