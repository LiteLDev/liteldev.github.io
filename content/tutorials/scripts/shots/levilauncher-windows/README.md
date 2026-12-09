# Pictures of LeviLauncher for Windows

The pictures of LeviLauncher for Windows in the tutorials are made here, from its real interface with fake data. They
are pure vector drawings: no screenshot is in them. Read [SHOTS.md](../SHOTS.md) first. Each picture is of a revision
of LeviLauncher (`REVISIONS` in `capture.mjs`):

| Pictures | Pages | LeviLauncher |
|---|---|---|
| `play-with-mods-*` (without the `play-with-mods-android-*` ones) | [Play with mods](../../../pages/play/install-mods.md) | **v1.2.0-beta.5** (`TAG`), the newest release, a prerelease |
| `add-ons-*`, `worlds-*`, `shaders-*`, `modpacks-*` | [Add-ons](../../../pages/play/add-ons.md), [Worlds](../../../pages/play/worlds.md), [Shaders](../../../pages/play/shaders.md), [Modpacks](../../../pages/play/modpacks.md) | its **main** branch at commit **e83f8c4** (`MAIN_COMMIT`), ahead of 1.2.0 |
| `get-started-*`, the pictures of macOS (`*-macos-*`), `*-00-*`, `add-ons-04-*`, `worlds-play-*`, `modpacks-04-*`, `shaders-play-*`, `export-modpack-04-*` | [Get started](../../../pages/play/get-started.md) and the pages above, their macOS tabs | the same (below: "The pictures of macOS") |
| `export-modpack-*`, `mix-curseforge-*` | [Export a modpack](../../../pages/develop/export-modpack-from-levilauncher.md), [CurseForge and LeviMC](../../../pages/develop/mix-curseforge-and-levimc.md) | the same |

The pictures of main show what 1.2.0 adds after v1.2.0-beta.5: the one "Import" button with its menu, the "All
Packages" page, the CurseForge class "Shaders (Arke)", the "Category" filter of the LeviMC page with "Modpacks", installing a
modpack into a new instance, importing a modpack's ZIP, and "Share as modpack" in the "Instance Settings". When 1.2.0
is released, capture them from its tag instead (below). They are written to `pages/play/images/<lang>/` and, for the
develop pages, `pages/develop/images/<lang>/` (`section` of a shot).

LeviLauncher's interface is React in a WebView2, and LeviLauncher has a preview of it in the browser for its own tests:
`npm run dev:ui-review` in its `frontend/` serves the interface with every Go binding replaced by a fixture
(`frontend/e2e/support/ui-fixture.js`). `capture.mjs` uses that preview, with the data of this folder on top, and
draws every window as an SVG with [`../dom-to-svg.mjs`](../dom-to-svg.mjs) (see "Vector screens" in SHOTS.md):

| File | |
|---|---|
| `capture.mjs` | checks out LeviLauncher at the revision of the pictures, starts the preview, drives it in Chromium for each picture and each language, draws the window as a vector screen, and writes `screens/`, `shots.json` and the pictures. |
| `preview.config.mjs` | the Vite config: LeviLauncher's preview config, plus `fixture.js`, on port 5179. |
| `fixture.js` | the state of the launcher in each scene (first launch, nothing downloaded, downloaded, installed, with LeviOptimize, GameInput missing; for main, `content`: with packs, worlds and packages, and `shaders`): an instance "Survival" of 1.26.60.05 with LeviLamina 26.60.13 under `D:\LeviLauncher`, no Microsoft account signed in (the Download page shows its "Not signed in" banner), the player "Steve"; and the CurseForge market in every scene. |
| `data/` | the real catalogues the pictures show, as they were on the day of the capture: Minecraft's GDK releases and the LeviLamina versions (`catalogues.json`), LeviOptimize in the LeviMC Mods catalogue (`mods/`, for the pictures of v1.2.0-beta.5), LeviOptimize and Arke in it with the made-up modpacks of `marketplace-modpacks.json` (`marketplace/`, for those of main), and CurseForge's classes and some of its projects, add-ons and shader packs, with their files (`curseforge/`); the pictures they show go under the name of their host (`media.forgecdn.net/`, `raw.githubusercontent.com/`), which are not committed (`.gitignore`): run `refresh-data.mjs curseforge mods` before capturing the pictures of main. `refresh-data.mjs` fetches everything again. |
| `shots.json` | the specs the last run wrote: the targets, read from the live interface, and the annotations; `vector` names the screens. |
| `screens/` | the vector screens (`<lang>/<name>.svg`), not committed: the pictures include them. |

## The pictures of macOS

LeviLauncher for macOS (beta) is the same React interface in a WKWebView, so its pictures are made here too, with
`platform: 'macos'` in a shot (`get-started-macos-*`, `play-with-mods-macos-*`, `add-ons-macos-*`, `worlds-macos-*`,
`modpacks-macos-*`, `export-modpack-macos-*`), all of main (`MAIN_COMMIT`, `MAIN_DATE`), with the same instance
"Survival", player "Steve" and data. A shot of macOS that shows the same screen as one of Windows names it (`from`):
it takes its scene, steps and targets. One code path draws both; what differs on macOS:

- The interface is told it runs on macOS: `fixture.js` sets `window._wails.environment.OS` to `darwin` (`os=darwin`
  in the URL; the pictures of Windows set `windows`), which `System.IsMac()` reads. That is what the macOS branches of
  the interface follow: the Wine tab of Settings, "Set up Wine" on "Install Instance", "Install LeviWineBridge"
  (Recommended) under "Install LeviLamina", the LeviWineBridge row of the Loader tab, the "Minecraft sign-in" notice
  of the game's Xbox sign-in, no package type on the Download page, the actions of a world always shown, and the top
  bar that leaves 78 pixels for the traffic lights.
- The bindings are the same: `GOOS=darwin wails3 generate bindings` gives the same functions as the Windows build
  (only parameter names differ; Windows has stubs of the Wine calls), so the bindings of the Windows build serve
  both. `fixture.js` answers the calls of macOS: the Wine settings (`wine=none`: not set up, `wine=consent`: Rosetta
  is asked for, the default: MetalSharp Wine set up), the releases of MetalSharp Wine (`data/macos/wine-releases.json`),
  LeviWineBridge installed with LeviLamina (its detail from the catalogue: `data/marketplace/github.com/wzyyyyyyy/
  LeviWineBridge/`), and the game's sign-in (`signin=pending`, with the made-up code K7QM4XPB). `refresh-data.mjs
  macos` fetches the first two again.
- The data root is `~/Library/Application Support/LeviLauncher`, written with `~` as the tutorials write it (the real
  window shows the full path, with the user's name); its paths use `/`. The interface joins a path with `/` only below
  a root that starts with `/`, so `fixture.js` compares the paths it is asked for with `/`.
- Monospace text is SF Mono, the font `ui-monospace` gives in WKWebView, from `/System/Library/Fonts/SFNSMono.ttf`
  (`LEVIMC_SHOTS_MAC_MONO`), given to the window by name as Consolas is on Windows: a run of the pictures of macOS
  needs a Mac (or a copy of that file).
- The traffic lights: the window has a hidden, transparent title bar over the interface (`main_darwin.go`:
  `MacTitleBarHiddenInsetUnified`), and macOS draws its close, minimize and zoom buttons over the top left corner.
  They are not part of the WebView, so `withTrafficLights` in `capture.mjs` adds them to every screen of macOS: three
  circles of 14 pixels whose place was measured on macOS (an `NSWindow` of the same style, with a unified toolbar:
  buttons at x 19, 42 and 65, y 19, 14 × 14), in the colours of the buttons of a window in front.
- The window is drawn at 1024 × 640 like the pictures of Windows (LeviLauncher opens at 1180 × 780 on macOS the first
  time; the window can be resized), in a frame with rounded corners.

The texts of these pictures (and of the pictures of Windows that came with them) are in `texts.json`, generated; a
picture without its texts is not written.

## The release page

`github-release.mjs` draws step 1 of [Get started](../../../pages/play/get-started.md): the GitHub page of the release
`RELEASE` of LeviLauncher (a pre-release with the installers of Windows and macOS), signed out, cropped to its title
and its files, once for each OS (`get-started-01-releases`: the `.exe`; `get-started-macos-01-releases`: the `.dmg`).
The page of macOS is drawn in San Francisco and SF Mono (the Mac's own fonts); the page of Windows in Segoe UI and
Consolas from `LEVIMC_SHOTS_WINDOWS_FONTS` when Segoe UI is there, else in Arial (the next font of GitHub's stack that
Windows has): the committed picture of Windows was drawn on a Mac without Segoe UI, in Arial.

```sh
LEVIMC_SHOTS_WINDOWS_FONTS=<folder with Consolas> LEVIMC_FONTKIT_DIR=<folder with fontkit> \
  node scripts/shots/levilauncher-windows/github-release.mjs
```

## Making the pictures

You need Git, Go and [`wails3`](https://v3.wails.io/) (for the bindings of the interface), Node.js, and Playwright with
Chromium (a devDependency of the repository: `npm ci` at its root; its Chromium once per machine), and the font
Consolas, which the interface uses for its monospace text on Windows: on Windows it is found in `C:\Windows\Fonts`; on
another OS, set `LEVIMC_SHOTS_WINDOWS_FONTS` to a folder with a copy of `consola.ttf` and `consolab.ttf` (never
commit it).

```sh
cd content/tutorials
npx playwright install chromium                                    # once
node scripts/shots/levilauncher-windows/capture.mjs                # every picture of v1.2.0-beta.5
node scripts/shots/levilauncher-windows/capture.mjs --only play-with-mods-06-launch
node scripts/shots/levilauncher-windows/capture.mjs --lang en      # screens of one language only, no picture written
node scripts/shots/levilauncher-windows/capture.mjs --only add-ons-01-import,modpacks-02-new-instance   # of main
```

A run captures the pictures of one revision: with no `--only`, those of `v1.2.0-beta.5`; the pictures of main are
named with `--only` (all of them in one run, or a few). The first run of a revision clones LeviLauncher at
`v1.2.0-beta.5` into `<temp>/levimc-shots/LeviLauncher-v1.2.0-beta.5`, or at `MAIN_COMMIT` into
`<temp>/levimc-shots/LeviLauncher-main-e83f8c4` (or uses the checkout in `LEVILAUNCHER_DIR`, which must be at that
revision), creates the files that its Go packages embed and a fresh checkout lacks (the
loader DLL, `frontend/dist/index.html`, the GameInput installer, …) as empty files, generates the bindings of the
Windows build (`GOOS=windows wails3 generate bindings -clean=true`), installs the frontend (`npm ci`), and installs
fontkit into it (`npm install --no-save fontkit@2.0.4`), which reads the font files. `LEVIMC_PW_DIR` names a folder
with another installation of Playwright to use instead of the repository's; `LEVIMC_SHOTS_PORT` another port than 5179.

Each picture is captured in a fresh browser, at 1024 × 640 (the window of LeviLauncher; a few pictures make it taller,
to show a whole list), in the light theme, with reduced motion, in UTC, after the window has stopped changing; the
pictures of main on the day of the snapshot of `data/` (`MAIN_DATE`), for the times they show ("3 days ago"). Everything the window shows, and every character the
vector screen draws, goes through `assertDesensitized`. The same window gives the same SVG (its definitions are named
in a fixed order), but a run can lay a few things out a fraction of a pixel apart from the last one, which changes
some numbers and not the picture: look at a changed picture (and compare it with a capture, below) before you commit
it.

How the screens are drawn, as on Windows, whatever the OS of the run:

- Text is the outline of the glyphs of LeviLauncher's own font, MiSans Medium (`frontend/src/assets/fonts`), at the
  positions the browser laid it out; text of weight 600 and more is drawn with Chromium's synthetic bold, as WebView2
  draws it on Windows. Monospace text is Consolas, given to the window as it is on Windows (the stack begins with
  `ui-monospace`, which only macOS knows). The copies of Consolas of Microsoft Office for Mac have an empty `prep`
  table, for which Chromium refuses the file: the window is given it without its empty tables (the glyphs drawn are
  read from the file itself).
- The pictures (the logo of LeviLauncher, the icon of an instance, the art of a mod) are traced from what the browser
  draws for them at the size shown, at 1× and 2×, on the colour under them, at 2 cells a CSS pixel, with 256 colours
  for the logo, 96 for the art of CurseForge projects, Arke's logo and the default picture of a world (several to a
  window: the picture stays under 600 KB), and 512 for the others (`traceOptions` in `capture.mjs`; see "Vector
  screens" in SHOTS.md): at 1× each pixel is the browser's own, at 2× nearly.
- The navigation frame (the white top bar and side rail) is as tall as the window. A capture by Edge's
  `--headless --screenshot --window-size` (as on the test VM) shows it ending some 90 pixels above the bottom: that
  mode lays the page out in a shorter viewport first, and LeviLauncher measures the frame with a `ResizeObserver`
  (`NavigationFrame.tsx`), which has not redrawn it when the screenshot is taken. In LeviLauncher's window (WebView2)
  the frame follows the window; do not "fix" the screens after such a capture.

## Checking the pictures

`LEVIMC_SHOTS_REFERENCE=<dir>` also writes, outside the repository, a real capture of every state
(`<dir>/<lang>/<name>@1x.png` and `@2x.png`). Render the screens (`screens/<lang>/<name>.svg`) in Chromium at the same
sizes and compare them with the captures, by a pixel difference and by eye: they must look the same, but for the
rasterizing of text by the OS of the run (on macOS, Core Text draws text a little heavier than its outlines; on Windows
the screens match the captures most closely). Then look at every picture, on a light and on a dark page, before you
commit it, and check that none holds `<image`, `data:image` or `<foreignObject`.

## When LeviLauncher changes

- A new version: change `TAG` in `capture.mjs`, delete the old checkout (or point `LEVILAUNCHER_DIR` at the new one),
  run it, and read the pictures and the tutorial again: texts, buttons and steps may have moved. When a release has
  what the pictures of main show (1.2.0), drop their `revision: 'main'` to capture them from `TAG`, and
  `MAIN_COMMIT`; or, for newer pictures of main, move `MAIN_COMMIT` (and `MAIN_DATE` with a refresh of `data/`).
- A step fails to find something: the steps find things by the texts of LeviLauncher's own locale files
  (`t('<key>')`), by roles and by a few test ids. The error names what it waited for; compare with the source of
  the page in the checkout (`frontend/src/pages/`) and fix the step. A binding the preview does not answer makes a
  page fail: answer it in `fixture.js`.
- `dom-to-svg` warns about what it cannot draw (a filter, a mask, a CSS picture, …): look at the screen where it does,
  and teach `dom-to-svg.mjs` to draw it if it shows.
- New versions of the game, of LeviOptimize or Arke, of the CurseForge projects: `node
  scripts/shots/levilauncher-windows/refresh-data.mjs [catalogues] [mods] [marketplace] [curseforge]` (in
  `content/tutorials/`; the parts named, or all), then change `INSTANCE` in `capture.mjs` (and the version numbers in the tutorial) if the
  newest version with LeviLamina changed.
