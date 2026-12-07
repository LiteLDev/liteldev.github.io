// levimc.org/BeDD/: the Be.D.D. documentation, built from this folder by levimc.org's deploy (until 2026-11 it was
// built in LiteLDev/BeDD, docs/). English at /BeDD/, Simplified Chinese at /zh-Hans/BeDD/ (sources in content/zh/),
// Traditional Chinese at /zh-Hant/BeDD/, converted from it: levimc.org's one scheme, the language first. The
// WebSocket API's AsyncAPI document is BeDD's
// spec/bedd.asyncapi.yaml, downloaded into public/ before every build (scripts/fetch-spec.mjs).
import { defineDocsConfig, type NavEntry } from '../../src/kit/docs/node/config.ts';

const repo = 'https://github.com/LiteLDev/BeDD';

interface Labels {
  overview: string;
  install: string;
  guides: string;
  concepts: string;
  reference: string;
  help: string;
  usage: string;
  installs: string;
  android: string;
  severalGames: string;
  operationModes: string;
  modes: string;
  integrating: string;
  configuration: string;
  troubleshooting: string;
  cli: string;
  websocket: string;
  ui: string;
  tap: string;
  howItWorks: string;
}

const LABELS: Record<string, Labels> = {
  root: {
    overview: 'Overview',
    install: 'Install',
    guides: 'Guides',
    concepts: 'Concepts',
    reference: 'Reference',
    help: 'Help',
    usage: 'Driving the game',
    installs: 'Installs and clones',
    android: 'Android',
    severalGames: 'Several games at once',
    operationModes: 'Operation modes',
    modes: 'Where the world runs',
    integrating: 'Integrating with your tests',
    configuration: 'Configuration',
    troubleshooting: 'Troubleshooting',
    cli: 'Command line',
    websocket: 'WebSocket API',
    ui: 'UI tree',
    tap: 'Tap protocol',
    howItWorks: 'How it works',
  },
  zh: {
    overview: '概览',
    install: '安装',
    guides: '指南',
    concepts: '概念',
    reference: '参考',
    help: '帮助',
    usage: '驱动游戏',
    installs: '安装与克隆',
    android: 'Android',
    severalGames: '多开',
    operationModes: '操作模式',
    modes: '世界在哪里运行',
    integrating: '接入你的测试',
    configuration: '配置',
    troubleshooting: '故障排查',
    cli: '命令行',
    websocket: 'WebSocket 接口',
    ui: 'UI 控件树',
    tap: 'Tap 协议',
    howItWorks: '工作原理',
  },
};

// The LeviMC navigation model (src/kit/README.md "Navigation model"): every top-level entry is a section with the sidebar
// tree of its pages, the same five on every LeviMC docs site, in this order: Overview (the home page alone: what
// Be.D.D. is, with the recordings of it running), Install (one page: the installer, updates, other versions), Guides (one task each; Help last), Concepts (the ideas behind it)
// and Reference (the whole interface: command line, configuration, WebSocket, UI tree, tap). The pages keep the URLs
// they had: the concepts are still under guide/ and reference/. `p` is the locale's URL prefix ('/' or '/zh-Hans/');
// zh-Hant is converted from zh by the kit.
const nav = (p: string, t: Labels): NavEntry[] => [
  { text: t.overview, link: p },
  // Install (kit 2.32): the second section on every project's docs, one page like Overview: what you need, how to
  // install, check, update and get other versions.
  { text: t.install, link: `${p}install` },
  {
    text: t.guides,
    items: [
      { text: t.usage, link: `${p}guide/usage` },
      { text: t.severalGames, link: `${p}guide/several-games` },
      { text: t.integrating, link: `${p}guide/integrating` },
      { text: t.installs, link: `${p}guide/installs` },
      { text: t.android, link: `${p}guide/android` },
      { text: t.help, items: [{ text: t.troubleshooting, link: `${p}guide/troubleshooting` }] },
    ],
  },
  {
    text: t.concepts,
    items: [
      { text: t.operationModes, link: `${p}guide/operation-modes` },
      { text: t.modes, link: `${p}guide/modes` },
      { text: t.howItWorks, link: `${p}reference/how-it-works` },
    ],
  },
  {
    text: t.reference,
    items: [
      { text: t.cli, link: `${p}reference/cli` },
      { text: t.configuration, link: `${p}guide/configuration` },
      { text: t.websocket, link: `${p}reference/websocket` },
      { text: t.ui, link: `${p}reference/ui` },
      { text: t.tap, link: `${p}reference/tap` },
    ],
  },
];

export default defineDocsConfig({
  base: '/BeDD/',
  title: 'Be.D.D.',
  description: 'Run end-to-end tests of LeviLamina client mods in the background: scripts drive Minecraft Bedrock while your mouse, keyboard and windows stay yours.',
  project: 'BeDD',
  logo: { src: '/logo.png', alt: 'Be.D.D.' },
  favicon: '/logo.png',
  contentDir: 'pages',
  // logo.png and showcase/ stay at /BeDD/logo.png and /BeDD/showcase/… (BeDD's README links them)
  publicDir: 'public',
  repo,
  // the sources live here now
  editLink: 'https://github.com/LiteLDev/liteldev.github.io/edit/main/content/BeDD/pages/:path',
  hostname: 'https://levimc.org',
  sitemap: { hostname: 'https://levimc.org' },
  i18n: {
    mode: 'folder',
    defaultLocale: 'root',
    localeFirst: true,
    locales: [
      { code: 'root', label: 'English', lang: 'en', prefix: '' },
      { code: 'zh', label: '简体中文', lang: 'zh-Hans', prefix: 'zh-Hans/', folder: 'zh', description: '让 LeviLamina 客户端模组的端到端测试在后台运行：脚本操控 Minecraft 基岩版，鼠标、键盘和窗口照常归你使用。' },
      { code: 'zh-Hant', label: '繁體中文', lang: 'zh-Hant', prefix: 'zh-Hant/', convertFrom: 'zh', description: '讓 LeviLamina 用戶端模組的端對端測試在背景執行：由腳本操作 Minecraft 基岩版，滑鼠、鍵盤和視窗照常歸你使用。' },
    ],
  },
  urlStyle: 'html',
  cleanUrls: true,
  slug: 'vitepress',
  markdown: { compat: 'commonmark', containers: { vitepress: true } },
  outline: [2, 3],
  sidebar: 'tabs',
  nav: { root: nav('/', LABELS.root!), zh: nav('/zh-Hans/', LABELS.zh!) },
});
