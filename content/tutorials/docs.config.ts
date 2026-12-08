// levimc.org/tutorials/: every end-to-end tutorial of the LeviMC projects, in one place (the project docs keep the
// introductions, guides and reference). Built from this folder by levimc.org's deploy and published at /tutorials/.
// English at /tutorials/, Simplified Chinese at /zh-Hans/tutorials/ (sources in pages/zh-Hans/), Traditional
// Chinese at /zh-Hant/tutorials/, converted from it: levimc.org's one scheme, the language first (2026-11-16).
// Writing rules: CONTRIBUTING.md at the repository root, "Tutorials".
import { defineDocsConfig, type NavEntry } from '../../src/kit/docs/node/config.ts';

const repo = 'https://github.com/LiteLDev/liteldev.github.io';

interface Labels {
  play: string;
  getStarted: string;
  installModsClient: string;
  shaders: string;
  addOns: string;
  worlds: string;
  modpacks: string;
  server: string;
  firstServer: string;
  commandLine: string;
  docker: string;
  installMods: string;
  letFriendsJoin: string;
  useModpack: string;
  develop: string;
  firstMod: string;
  publishPackage: string;
  makeModpack: string;
  exportModpack: string;
  mixModpack: string;
  automate: string;
  bedd: string;
  bedboo: string;
  testMod: string;
  survivalAgent: string;
}

const LABELS: Record<'en' | 'zh-Hans', Labels> = {
  en: {
    play: 'Play',
    getStarted: 'Start playing with LeviLauncher',
    installModsClient: 'Install mods in LeviLauncher',
    shaders: 'Install shader packs',
    addOns: 'Add behavior and resource packs',
    worlds: 'Import a custom map',
    modpacks: 'Install a modpack',
    server: 'Run a server',
    firstServer: 'Set up a server with lip',
    commandLine: 'Run from the command line',
    docker: 'Run in a Docker container',
    installMods: 'Install and manage mods',
    letFriendsJoin: 'Let friends join your server',
    useModpack: 'Run from a modpack',
    develop: 'Create',
    firstMod: 'Build a C++ mod',
    publishPackage: 'Publish a mod with lip',
    makeModpack: 'Make a modpack with lip',
    exportModpack: 'Export a modpack from LeviLauncher',
    mixModpack: 'Create a CurseForge and LeviMC modpack',
    automate: 'Automate',
    bedd: 'Drive the game client with Be.D.D.',
    bedboo: 'Write a bedboo bot',
    testMod: 'Test a mod with Be.D.D.',
    survivalAgent: 'Run a survival agent',
  },
  'zh-Hans': {
    play: '游玩',
    getStarted: '用 LeviLauncher 开始游玩',
    installModsClient: '安装并游玩模组',
    shaders: '安装并开启光影',
    addOns: '添加行为包和资源包',
    worlds: '导入自定义地图',
    modpacks: '安装并游玩整合包',
    server: '开服',
    firstServer: '用 lip 搭建服务器',
    commandLine: '用命令行开服',
    docker: '用 Docker 运行服务器',
    installMods: '安装并管理模组',
    letFriendsJoin: '让朋友连上服务器',
    useModpack: '用整合包开服',
    develop: '创作',
    firstMod: '编写并构建 C++ 模组',
    publishPackage: '用 lip 发布模组',
    makeModpack: '用 lip 制作整合包',
    exportModpack: '导出 LeviLauncher 整合包',
    mixModpack: '结合 CurseForge 与 LeviMC 制作整合包',
    automate: '自动化',
    bedd: '用 Be.D.D. 驱动游戏客户端',
    bedboo: '编写 bedboo 机器人',
    testMod: '用 Be.D.D. 测试模组',
    survivalAgent: '运行生存智能体',
  },
};

/** The tutorial pages, by section: the one list the nav and the index read. */
export const TUTORIALS = {
  play: ['play/get-started', 'play/install-mods', 'play/shaders', 'play/add-ons', 'play/worlds', 'play/modpacks'],
  server: [
    'server/first-server',
    'server/command-line',
    'server/docker',
    'server/install-mods',
    'server/let-friends-join',
    'server/use-a-modpack',
  ],
  develop: [
    'develop/first-mod',
    'develop/publish-a-package',
    'develop/make-a-modpack',
    'develop/export-modpack-from-levilauncher',
    'develop/mix-curseforge-and-levimc',
  ],
  automate: ['automate/bedd', 'automate/first-bedboo-bot', 'automate/test-a-mod-with-bedd', 'automate/survival-agent'],
} as const;

const KEY: Record<string, keyof Labels> = {
  'play/get-started': 'getStarted',
  'play/install-mods': 'installModsClient',
  'play/shaders': 'shaders',
  'play/add-ons': 'addOns',
  'play/worlds': 'worlds',
  'play/modpacks': 'modpacks',
  'server/first-server': 'firstServer',
  'server/command-line': 'commandLine',
  'server/docker': 'docker',
  'server/install-mods': 'installMods',
  'server/let-friends-join': 'letFriendsJoin',
  'server/use-a-modpack': 'useModpack',
  'develop/first-mod': 'firstMod',
  'develop/publish-a-package': 'publishPackage',
  'develop/make-a-modpack': 'makeModpack',
  'develop/export-modpack-from-levilauncher': 'exportModpack',
  'develop/mix-curseforge-and-levimc': 'mixModpack',
  'automate/bedd': 'bedd',
  'automate/first-bedboo-bot': 'bedboo',
  'automate/test-a-mod-with-bedd': 'testMod',
  'automate/survival-agent': 'survivalAgent',
};

// Every top-level entry is a section: a header tab with the sidebar tree of its pages (kit "Navigation model").
const nav = (p: string, t: Labels): NavEntry[] =>
  (Object.keys(TUTORIALS) as (keyof typeof TUTORIALS)[]).map((section) => ({
    text: t[section],
    items: TUTORIALS[section].map((page) => ({ text: t[KEY[page]!], link: `${p}${page}/` })),
  }));

export default defineDocsConfig({
  base: '/tutorials/',
  title: 'Tutorials',
  titleTemplate: ':title - Tutorials - LeviMC',
  description: 'Step-by-step tutorials for LeviMC: run a modded Minecraft Bedrock server, play with mods, write your first mod, automate the game.',
  project: 'tutorials',
  logo: { src: 'https://levimc.org/logos/LeviLamina.webp', alt: 'LeviMC' },
  contentDir: 'pages',
  repo,
  editLink: `${repo}/edit/main/content/tutorials/pages/:path`,
  hostname: 'https://levimc.org',
  sitemap: { hostname: 'https://levimc.org' },
  i18n: {
    mode: 'folder',
    defaultLocale: 'en',
    localeFirst: true,
    locales: [
      { code: 'en', label: 'English', lang: 'en', prefix: '' },
      { code: 'zh-Hans', label: '简体中文', lang: 'zh-Hans', prefix: 'zh-Hans/', title: '教程', description: 'LeviMC 分步教程：开设模组服务器、用模组游玩 Minecraft 基岩版、编写第一个模组、自动化游戏。' },
      { code: 'zh-Hant', label: '繁體中文', lang: 'zh-Hant', prefix: 'zh-Hant/', convertFrom: 'zh-Hans', title: '教學', description: 'LeviMC 逐步教學：架設模組伺服器、用模組遊玩 Minecraft 基岩版、編寫第一個模組、自動化遊戲。' },
    ],
  },
  urlStyle: 'directory',
  slug: 'vitepress',
  markdown: { compat: 'commonmark', containers: { vitepress: true } },
  outline: [2, 3],
  sidebar: 'tabs',
  nav: { en: nav('/', LABELS.en), 'zh-Hans': nav('/zh-Hans/', LABELS['zh-Hans']) },
});
