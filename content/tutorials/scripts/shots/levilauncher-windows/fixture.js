// The data of the pictures of LeviLauncher for Windows and macOS, over LeviLauncher's own UI preview fixture
// (frontend/e2e/support/ui-fixture.js, window.__audit). It runs right after that fixture, before the app: it sets the
// OS, the language, the theme and the state of the launcher for the scene in the URL, and answers the calls of the
// bindings it knows with fake data (an instance "Survival" under D:\LeviLauncher on Windows or
// ~/Library/Application Support/LeviLauncher on macOS, no Microsoft account signed in, the real catalogues of
// data/catalogues.json), passing every other call to LeviLauncher's fixture.
//
// URL parameters: ?scenario=normal&lang=en_US&scene=<scene>&os=<windows|darwin>[&wine=<none|consent|ready>]
// [&signin=pending][&modpack=exported]. modpack=exported: in the scene "content", "Import" picks the modpack the
// instance was exported as (Survival.zip) instead of Survival Plus. os: the OS the interface is told it runs on (window._wails.environment.OS, which System.IsMac()
// reads). On macOS, wine: the state of Wine (not set up; set up but Rosetta asked for; MetalSharp Wine ready, the
// default), and signin=pending: the game asks for an Xbox sign-in ("Minecraft sign-in" with a made-up code). Scenes
// (see capture.mjs):
//   onboarding     first launch: nothing set up yet
//   prerequisite   installed (below), but GameInput is missing
//   fresh          set up, nothing downloaded or installed
//   downloaded     the newest version with LeviLamina is downloaded, not installed
//   installed      the instance "Survival" is installed with LeviLamina
//   mod            ... and LeviOptimize is installed in it
//   content        ... with LeviOptimize, packs and worlds, and packages from the Marketplace and CurseForge
//                  (data.content: the pictures of add-ons, worlds, shaders, modpacks; LeviLauncher's main branch)
//   shaders        ... the same, with only the packages of a shader pack: the shader pack and Arke
//
// The CurseForge market answers from data.curseforge in every scene: its classes and categories, and the projects of
// data/curseforge/ (CurseForge's search needs a key, so a search lists those projects of the class asked for).
(() => {
  const params = new URLSearchParams(location.search);
  const scene = params.get('scene') || 'installed';
  const audit = /** @type {any} */ (window).__audit; // LeviLauncher's fixture: not typed here
  const fixtureCall = audit.call;
  const data = /** @type {any} */ (window).__levimcShotsData; // set by capture.mjs (versions, the instance, the mod)
  if (!data) throw new Error('levimc-shots: no window.__levimcShotsData; run capture.mjs.');
  // The OS: before the app, whose polyfill (src/polyfills/wails.ts) keeps an OS already set.
  const os = params.get('os') || 'windows';
  const mac = os === 'darwin';
  const w = /** @type {any} */ (window);
  w._wails = { ...(w._wails || {}), environment: { ...(w._wails?.environment || {}), OS: os, Arch: mac ? 'arm64' : 'amd64' } };
  const ROOT = data.root; // D:\LeviLauncher, or ~/Library/Application Support/LeviLauncher
  const SEP = data.sep; // the separator of the paths of the OS
  const join = (...parts) => parts.join(SEP);
  // A path the interface built: it joins with "/" only below a root that starts with "/" (src/utils/content.ts), and
  // the root of the pictures of macOS starts with "~", as the tutorials write it; the paths are compared with "/".
  const norm = (path) => (mac ? String(path || '').replace(/\\/g, '/') : String(path || ''));
  const INSTANCE = data.instance; // { name, gameVersion, leviLamina }
  const installedScenes = ['prerequisite', 'installed', 'mod', 'content', 'shaders'];
  const installed = installedScenes.includes(scene);
  // The name the Download page gives the file: "<type> <version>.msixvc", in the folder of the installers.
  const downloadedName = `Release ${INSTANCE.gameVersion}.msixvc`;
  const downloadedFile = join(ROOT, 'installers', downloadedName);

  // The launcher: its language and the light theme. LeviLauncher's fixture has already answered the terms and the
  // analytics, and set no wallpaper.
  localStorage.setItem('i18nextLng', params.get('lang') || 'en_US');
  localStorage.setItem('app.themeMode', 'light');
  localStorage.removeItem('download.filters');
  if (scene === 'onboarding') localStorage.removeItem('ll.onboarded');
  if (installed) localStorage.setItem('ll.currentVersionName', INSTANCE.name);
  else localStorage.removeItem('ll.currentVersionName');
  audit.baseRoot = ROOT;
  audit.processes = [];

  const meta = () => ({
    name: INSTANCE.name, gameVersion: INSTANCE.gameVersion, type: 'release', packageType: 'gdk',
    enableIsolation: true, enableConsole: false, enableEditorMode: false, launchArgs: '', envVars: '',
    createdAt: '2026-11-12T10:00:00Z', registered: false,
  });
  const leviLamina = () => (installed ? INSTANCE.leviLamina : '');
  const content = ['content', 'shaders'].includes(scene) ? data.content : null; // what the instance holds in them
  const mods = () => (content ? content.mods : scene === 'mod' ? [{
    name: 'LeviOptimize', entry: 'LeviOptimize.dll', version: data.mod.version, type: 'native', author: 'LiteLDev',
    folder: 'LeviOptimize', description: data.mod.description,
  }] : []);
  const contentRoot = join(ROOT, 'versions', INSTANCE.name, 'Minecraft Bedrock');
  const usersRoot = join(contentRoot, 'users');

  // A finished download, as LeviLauncher keeps it in its downloads list.
  if (scene === 'downloaded') {
    audit.downloads = {
      [downloadedFile]: {
        dest: downloadedFile, fileName: downloadedName, status: 'done', error: '',
        speed: 0, progress: { downloaded: 1, total: 1 },
        installer: { version: INSTANCE.gameVersion, type: 'Release', isLeviLaminaSupported: true },
      },
    };
  } else {
    audit.downloads = {};
  }

  const handlers = {
    GetAppVersion: () => '1.2.0-beta.5',
    GetIsBeta: () => true, // a prerelease: build/config.yml has beta: "true"
    GetBaseRoot: () => audit.baseRoot,
    SetBaseRoot: (root) => { audit.baseRoot = root; return ''; },
    ResetBaseRoot: () => { audit.baseRoot = ROOT; return ''; },
    CanWriteToDir: () => true,
    GetInstallerDir: () => join(ROOT, 'installers'),
    GetVersionsDir: () => join(ROOT, 'versions'),
    // The logs of the launcher: in the data root on Windows, ~/Library/Logs/LeviLauncher on macOS (apppath).
    GetLogsDir: () => (mac ? '~/Library/Logs/LeviLauncher' : join(ROOT, 'logs')),
    GetLanguageNames: () => data.languages.map(([code, language]) => ({ code, language })),
    GetDriveStats: () => ({ total: 512 * 2 ** 30, free: 300 * 2 ** 30 }),
    // No Microsoft account is signed in.
    GetLocalUserStatus: () => ({ xuid: '', unreachable: false }),
    GetLocalUserId: () => '',
    GetLocalUserGamertag: () => '',
    GetLocalUserGamerPicture: () => '',
    XUserGetState: () => 0,
    GetUserGamertagMap: () => ({}),
    CheckGameLicenses: (xuid) => ({ xuid, release: 'authorized', preview: 'authorized' }),
    RefreshGameLicenses: (xuid) => ({ xuid, release: 'authorized', preview: 'authorized' }),
    // What the game needs: only GameInput is missing in the scene "prerequisite".
    IsGameInputInstalled: () => scene !== 'prerequisite',
    IsGamingServicesInstalled: () => true,
    IsVcRuntimeInstalled: () => true,
    IsMirrorEnabled: () => false,
    NeedsLoaderMigration: () => false,
    CheckUpdate: () => ({ isUpdate: false }),
    TakeSponsorPrompt: () => 0,
    ListMinecraftProcesses: () => [],
    // The catalogues: Minecraft's GDK releases and the LeviLamina versions of each game version.
    FetchHistoricalVersions: () => ({
      releaseVersions: data.releaseVersions, previewVersions: [],
      _source: 'https://raw.githubusercontent.com/LiteLDev/minecraft-windows-gdk-version-db/refs/heads/main/historical_versions.json',
    }),
    FetchLeviLaminaVersionDB: () => data.leviLaminaVersionDB,
    // Made-up latencies, the same every time: the first mirror is the fastest.
    TestMirrorLatencies: (urls) => (urls || []).map((url, i) => ({ url, latencyMs: 38 + i * 23, ok: true })),
    // The instance.
    ListVersionMetas: () => (installed ? [meta()] : []),
    ListVersionMetasWithRegistered: () => (installed ? [meta()] : []),
    GetLocalVersionNames: () => (installed ? [INSTANCE.name] : []),
    GetVersionMeta: () => meta(),
    ListInheritableVersionNames: () => [],
    GetVersionMenuDetails: () => (installed ? [{ name: INSTANCE.name, registered: false, leviLaminaInstalled: true, logoDataUrl: '' }] : []),
    GetVersionLogoDataUrl: () => '',
    ValidateVersionFolderName: () => '',
    GetContentRoots: () => ({
      base: contentRoot, comMojangRoot: join(contentRoot, 'games', 'com.mojang'), usersRoot,
      isIsolation: true, isPreview: false, packageType: 'gdk',
      worlds: join(contentRoot, 'games', 'com.mojang', 'minecraftWorlds'), resourcePacks: join(contentRoot, 'resource_packs'),
      behaviorPacks: join(contentRoot, 'behavior_packs'), skinPacks: join(contentRoot, 'skin_packs'), screenshots: join(contentRoot, 'Screenshots'),
    }),
    GetContentCounts: () => ({
      worlds: content ? content.worlds.length : 0, resourcePacks: content ? content.resourcePacks.length : 0,
      behaviorPacks: content ? content.behaviorPacks.length : 0, skinPacks: 0, screenshots: 0,
    }),
    // The folders of the instance: in the scene "content", one player (the folder of an Xbox user id, shown as
    // "Steve") and its worlds.
    ListDir: (dir) => {
      if (!content) return [];
      const path = norm(dir);
      if (path === usersRoot) return [{ name: content.player.folder, path: join(usersRoot, content.player.folder), isDir: true }];
      if (path === worldsDir()) return content.worlds.map((w) => ({ name: w.folder, path: join(path, w.folder), isDir: true }));
      // The packs of the instance, which the Launch page counts by their folders.
      const packsIn = { [norm(join(contentRoot, 'resource_packs'))]: content.resourcePacks, [norm(join(contentRoot, 'behavior_packs'))]: content.behaviorPacks }[path];
      if (packsIn) return packsIn.map((p) => ({ name: p.name, path: p.path, isDir: true }));
      return [];
    },
    ListServers: () => [],
    GetAllVersionsStatus: (items) => (items || []).map((item) => ({
      version: item.short, type: item.type, packageType: item.packageType,
      isDownloaded: (scene === 'downloaded' || installed) && item.short === INSTANCE.gameVersion,
      isInstalled: installed && item.short === INSTANCE.gameVersion,
    })),
    GetVersionStatusForPackage: (version, type, packageType) => ({
      version, type, packageType,
      isDownloaded: (scene === 'downloaded' || installed) && version === INSTANCE.gameVersion,
      isInstalled: installed && version === INSTANCE.gameVersion,
    }),
    ResolveDownloadedMsixvc: (version) => (version === INSTANCE.gameVersion && scene !== 'fresh' ? downloadedFile : ''),
    // Mods and LeviLamina in the instance.
    GetMods: () => mods(),
    IsModEnabled: () => true,
    GetPackageInstallStates: (target, keys) =>
      (keys || []).map((identifierKey) => ({ identifierKey, state: handlers.GetPackageInstallState(target, identifierKey) })),
    GetPackageInstallState: (_target, identifierKey) => {
      const isLL = /levilamina/i.test(identifierKey || '');
      const isMod = /levioptimize/i.test(identifierKey || '') && scene === 'mod';
      const on = (isLL && installed) || isMod;
      return { installed: on, explicitInstalled: on, installedVersion: on ? (isLL ? leviLamina() : data.mod.version) : '', error: '' };
    },
    GetGithubProxy: () => '',
  };

  // The CurseForge market, in every scene.
  const cf = data.curseforge;
  if (cf) {
    Object.assign(handlers, {
      GetCurseForgeGameVersions: () => [],
      GetCurseForgeCategories: (gameId) => cf.categories[String(gameId)] || [],
      // The projects of the class asked for, by downloads (CurseForge's "Popularity" and "Total Downloads" alike).
      SearchCurseForgeMods: (gameId, _version, classId) => {
        const list = cf.mods
          .filter((m) => String(m.gameId) === String(gameId) && (!classId || m.classId === classId))
          .sort((a, b) => b.downloadCount - a.downloadCount);
        return { data: list, pagination: { index: 0, pageSize: 20, resultCount: list.length, totalCount: list.length } };
      },
      GetCurseForgeModsByIDs: (ids) => ({ data: cf.mods.filter((m) => (ids || []).map(Number).includes(m.id)) }),
      GetCurseForgeModDescription: (id) => ({ data: `<p>${(cf.mods.find((m) => m.id === Number(id)) || {}).summary || ''}</p>` }),
      GetCurseForgeModFiles: (id) => ({ data: cf.files[String(id)] || [] }),
      GetCurseForgeFileGroups: () => ({}),
      CurseForgeInstallsAsPackage: () => true,
    });
  }

  // The scene "content": the packs, worlds and packages of the instance, and the modpack of the pictures.
  const worldsDir = () => (content ? join(usersRoot, content.player.folder, 'games', 'com.mojang', 'minecraftWorlds') : '');
  if (content) {
    const world = (path) => content.worlds.find((w) => norm(path).endsWith(`${SEP}${w.folder}`));
    // modpack=exported: "Import" picks the modpack the instance was exported as (the test of export-modpack).
    const imported = params.get('modpack') === 'exported' ? content.exportedImport : content.modpackImport;
    const pack = (path) => [...content.behaviorPacks, ...content.resourcePacks].find((p) => p.path === norm(path));
    const packages = scene === 'shaders' ? content.packages.filter((p) => content.shaderPackages.includes(p.identifierKey)) : content.packages;
    const packs = (kind) => (kind === 4 ? content.behaviorPacks : kind === 6 ? content.resourcePacks : []);
    Object.assign(handlers, {
      GetUserGamertagMap: () => ({ [content.player.folder]: content.player.gamertag }),
      GetWorldLevelName: (path) => world(path)?.name || '',
      GetWorldIconDataUrl: () => '',
      GetPathSize: (path) => world(path)?.size || pack(path)?.size || 0,
      GetPathModTime: (path) => world(path)?.modTime || 0,
      ListPacksForVersion: () => [...content.behaviorPacks.map((p) => [p, 4]), ...content.resourcePacks.map((p) => [p, 6])].map(([p, kind]) => ({
        path: p.path,
        manifest: { name: p.name, description: p.description, pack_type: kind, identity: { uuid: p.path, version: { major: 1, minor: 0, patch: 0 }, pack_type: kind } },
      })),
      ListPackDetailsForVersion: (_name, _player, kind) => packs(kind).map((p) => ({ ...p, minEngineVersion: '', iconDataUrl: '' })),
      // After a moment, as the package manager answers: an answer right away leaves the count of "All Packages" on
      // the Resource Management page loading for ever (its spinner and its count swap in an AnimatePresence).
      GetInstalledPackageStates: () => new Promise((resolve) => setTimeout(() => resolve(packages), 80)),
      GetResourceMetas: (ids) => content.metas.filter((m) => (ids || []).includes(m.id)),
      PlanModpackExport: () => content.modpackExport,
      // "Import" picks the modpack ZIP of the pictures, which LeviLauncher reads as a LeviMC modpack.
      OpenImportFiles: () => [imported.path],
      ClassifyImportPaths: (paths) => (paths || []).map((path) => ({
        path, name: String(path).split(SEP).pop(), kind: 'levimc', skin: false, modpack: true, err: '',
      })),
      PrepareModpackImport: () => imported,
    });
    const packageState = handlers.GetPackageInstallState;
    handlers.GetPackageInstallState = (target, identifierKey) => {
      const key = String(identifierKey || '').replace(/#.*$/, '').toLowerCase();
      const found = packages.find((p) => p.identifierKey.toLowerCase() === key);
      return found ? { installed: true, explicitInstalled: found.state.explicitInstalled, installedVersion: found.state.installedVersion, error: '' } : packageState(target, identifierKey);
    };
  }

  // macOS: Wine, LeviWineBridge, and the Xbox sign-in of the game.
  if (mac) {
    const wine = params.get('wine') || 'ready';
    const bridge = data.wineBridge; // { id, name, version, description }: LeviWineBridge in data/marketplace
    const releases = data.wineReleases; // the releases of MetalSharp Wine (data/macos/wine-releases.json)
    const latest = releases[0];
    // Where LeviLauncher keeps MetalSharp Wine (apppath.LocalDir()/Runtimes/MetalSharp), and the bundle of the
    // runtime it selects when nothing is set up (gameruntime.resolveSettings): only their names are ever shown.
    const runtimeApp = join(ROOT, 'Runtimes', 'MetalSharp', latest.tag, 'MetalSharp-Wine-x86_64.app');
    const settings = () => ({
      app: wine === 'ready' ? runtimeApp : '~/Applications/Minecraft Wine/Minecraft Wine.app',
      executable: wine === 'ready' ? `${runtimeApp}/Contents/Resources/wine/bin/wine` : '~/Applications/Minecraft Wine/Minecraft Wine.app/Contents/Resources/wine/bin/wine',
      prefix: wine === 'ready' ? join(ROOT, 'Runtimes', 'MetalSharp', 'prefix') : '~/Applications/Minecraft Wine/Minecraft Wine.app/Contents/SharedSupport/prefix',
      graphics: 'auto', d3dMetalVersion: 'auto', sync: 'auto', threadQos: 'balanced', vsync: 'auto', metalFxScale: 'off',
      metalFxSharpness: 'auto', dlssQuality: 'auto',
      ...(wine === 'ready' ? { runtime: 'metalsharp', runtimeVersion: latest.version, d3dMetalVersions: ['auto', 'gptk3', 'gptk4'] } : {}),
    });
    const bridgeMod = { name: bridge.name, entry: 'LeviWineBridge.dll', version: bridge.version, type: 'native', author: 'wzyyyyyyy', folder: bridge.name, description: bridge.description };
    const windowsMods = handlers.GetMods;
    const packageState = handlers.GetPackageInstallState;
    const installedPackages = handlers.GetInstalledPackageStates;
    Object.assign(handlers, {
      GetWineSettings: () => settings(),
      // Not set up: the check of the settings fails, as for a bundle that is not there.
      CheckWineSettings: () => {
        if (wine !== 'ready') throw new Error('ERR_WINE_RUNTIME: Wine is not installed');
        return `wine-${latest.version}`;
      },
      ScanWineInstallations: () => [],
      GetWineDownloadSettings: () => ({ mirror: false, githubProxy: '' }),
      GetLegacyWineInfo: () => ({ active: false, present: false, path: '', sizeBytes: 0 }),
      GetWineShaderCacheInfo: () => ({ path: '', sizeBytes: 0, fileCount: 0 }),
      ListWineRuntimeReleases: () => releases,
      ListInstalledWineVersions: () => (wine === 'ready' ? [{ tag: latest.tag, version: latest.version, path: runtimeApp, sizeBytes: 3_221_225_472, active: true }] : []),
      WineNeedsRosetta: () => wine === 'consent',
      // "Install MetalSharp Wine" on a Mac without Rosetta: LeviLauncher asks for the consent to Apple's licence first
      // (wineInstallStore.ts). The pictures never go further.
      StartWineInstaller: () => {
        if (wine === 'consent') throw new Error('ERR_WINE_ROSETTA_CONSENT');
        return new Promise(() => {});
      },
      InstallWineVersion: (consent) => handlers.StartWineInstaller(consent),
      // LeviWineBridge is installed with LeviLamina (the default of "Install Instance" on macOS).
      GetMods: () => (installed ? [bridgeMod, ...windowsMods()] : windowsMods()),
      GetPackageInstallState: (target, identifierKey) => {
        const key = String(identifierKey || '').replace(/#.*$/, '').toLowerCase();
        if (key === bridge.id.toLowerCase()) {
          return { installed, explicitInstalled: installed, installedVersion: installed ? bridge.version : '', error: '' };
        }
        return packageState(target, identifierKey);
      },
      // ... and so it is one of the packages of the instance.
      ...(content ? {
        GetInstalledPackageStates: async () => [
          ...(await installedPackages()),
          { identifierKey: bridge.id, state: { identifier: bridge.id, installed: true, explicitInstalled: true, installedVersion: bridge.version, name: bridge.name, folders: [bridge.name], content: [] } },
        ],
      } : {}),
      // The game asks for an Xbox sign-in: "Minecraft sign-in" with a made-up code, which expires in 15 minutes.
      GetGameSignInState: () => (params.get('signin') === 'pending'
        ? {
            revision: 1, requestID: 'levimc-shots', instance: INSTANCE.name, phase: 'pending', userCode: 'K7QM4XPB',
            verificationURL: 'https://www.microsoft.com/link', expiresAt: Math.floor(Date.now() / 1000) + 14 * 60 + 32,
            errorCode: '', browserError: false,
          }
        : { revision: 0, phase: 'idle' }),
    });
  }

  audit.call = async (name, ...args) => {
    if (Object.hasOwn(handlers, name)) {
      audit.calls = [...(audit.calls || []), { name, args }];
      await Promise.resolve(); // answers right away, as the Go bindings of these calls do
      return handlers[name](...args);
    }
    return fixtureCall(name, ...args);
  };

  // LeviLauncher's fixture adds a panel of the preview at the bottom right: not part of the launcher.
  const hide = document.createElement('style');
  hide.textContent = 'aside:has(#audit-recover) { display: none !important; }';
  document.head.append(hide);
})();
