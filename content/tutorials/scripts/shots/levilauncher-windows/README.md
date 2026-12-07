# Pictures of LeviLauncher for Windows

The pictures of [Play with mods on Windows](../../../pages/play/play-with-mods.md)
(`content/tutorials/pages/play/images/<lang>/play-with-mods-*.svg`, without the `play-with-mods-android-*` ones) are
made here, from the real interface of LeviLauncher **v1.2.0-beta.5** (the newest release, a prerelease) with fake data.
They are pure vector drawings: no screenshot is in them. Read [SHOTS.md](../SHOTS.md) first.

LeviLauncher's interface is React in a WebView2, and LeviLauncher has a preview of it in the browser for its own tests:
`npm run dev:ui-review` in its `frontend/` serves the interface with every Go binding replaced by a fixture
(`frontend/e2e/support/ui-fixture.js`). `capture.mjs` uses that preview, with the data of this folder on top, and
draws every window as an SVG with [`../dom-to-svg.mjs`](../dom-to-svg.mjs) (see "Vector screens" in SHOTS.md):

| File | |
|---|---|
| `capture.mjs` | checks out LeviLauncher, starts the preview, drives it in Chromium for each picture and each language, draws the window as a vector screen, and writes `screens/`, `shots.json` and the pictures. |
| `preview.config.mjs` | the Vite config: LeviLauncher's preview config, plus `fixture.js`, on port 5179. |
| `fixture.js` | the state of the launcher in each scene (first launch, nothing downloaded, downloaded, installed, with LeviOptimize, GameInput missing): an instance "Survival" of 1.26.60.05 with LeviLamina 26.60.13 under `D:\LeviLauncher`, no Microsoft account signed in (the Download page shows its "Not signed in" banner). |
| `data/` | the real catalogues the pictures show, as they were on the day of the capture: Minecraft's GDK releases and the LeviLamina versions (`catalogues.json`), and LeviOptimize in the LeviMC Mods catalogue (`mods/`). `refresh-data.mjs` fetches them again. |
| `shots.json` | the specs the last run wrote: the targets, read from the live interface, and the annotations; `vector` names the screens. |
| `screens/` | the vector screens (`<lang>/<name>.svg`), not committed: the pictures include them. |

## Making the pictures

You need Git, Go and [`wails3`](https://v3.wails.io/) (for the bindings of the interface), Node.js, and Playwright with
Chromium (a devDependency of the repository: `npm ci` at its root; its Chromium once per machine), and the font
Consolas, which the interface uses for its monospace text on Windows: on Windows it is found in `C:\Windows\Fonts`; on
another OS, set `LEVIMC_SHOTS_WINDOWS_FONTS` to a folder with a copy of `consola.ttf` and `consolab.ttf` (never
commit it).

```sh
cd content/tutorials
npx playwright install chromium                                    # once
node scripts/shots/levilauncher-windows/capture.mjs                # every picture
node scripts/shots/levilauncher-windows/capture.mjs --only play-with-mods-06-launch
node scripts/shots/levilauncher-windows/capture.mjs --lang en      # screens of one language only, no picture written
```

The first run clones LeviLauncher at `v1.2.0-beta.5` into `<temp>/levimc-shots/LeviLauncher-v1.2.0-beta.5` (or uses
the checkout in `LEVILAUNCHER_DIR`), creates the files that its Go packages embed and a fresh checkout lacks (the
loader DLL, `frontend/dist/index.html`, the GameInput installer, …) as empty files, generates the bindings of the
Windows build (`GOOS=windows wails3 generate bindings -clean=true`), installs the frontend (`npm ci`), and installs
fontkit into it (`npm install --no-save fontkit@2.0.4`), which reads the font files. `LEVIMC_PW_DIR` names a folder
with another installation of Playwright to use instead of the repository's; `LEVIMC_SHOTS_PORT` another port than 5179.

Each picture is captured in a fresh browser, at 1024 × 640 (the window of LeviLauncher), in the light theme, with
reduced motion, in UTC, after the window has stopped changing. Everything the window shows, and every character the
vector screen draws, goes through `assertDesensitized`. The same window gives the same SVG (its definitions are named
in a fixed order), but a run can lay a few things out a fraction of a pixel apart from the last one, which changes
some numbers and not the picture: look at a changed picture (and compare it with a capture, below) before you commit
it.

How the screens are drawn, as on Windows, whatever the OS of the run:

- Text is the outline of the glyphs of LeviLauncher's own font, MiSans Medium (`frontend/src/assets/fonts`), at the
  positions the browser laid it out; text of weight 600 and more is drawn with Chromium's synthetic bold, as WebView2
  draws it on Windows. Monospace text is Consolas, given to the window as it is on Windows (the stack begins with
  `ui-monospace`, which only macOS knows).
- The pictures (the logo of LeviLauncher, the icon of an instance, the art of a mod) are traced from what the browser
  draws for them at the size shown, at 1× and 2×, on the colour under them, at 2 cells a CSS pixel, with 256 colours
  for the logo and 512 for the others (`traceOptions` in `capture.mjs`; see "Vector screens" in SHOTS.md): at 1× each
  pixel is the browser's own, at 2× nearly.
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
  run it, and read the pictures and the tutorial again: texts, buttons and steps may have moved.
- A step fails to find something: the steps find things by the texts of LeviLauncher's own locale files
  (`t('<key>')`), by roles and by a few test ids. The error names what it waited for; compare with the source of
  the page in the checkout (`frontend/src/pages/`) and fix the step. A binding the preview does not answer makes a
  page fail: answer it in `fixture.js`.
- `dom-to-svg` warns about what it cannot draw (a filter, a mask, a CSS picture, …): look at the screen where it does,
  and teach `dom-to-svg.mjs` to draw it if it shows.
- New versions of the game or of LeviOptimize: `node scripts/shots/levilauncher-windows/refresh-data.mjs` (in
  `content/tutorials/`), then change `INSTANCE` in `capture.mjs` (and the version numbers in the tutorial) if the
  newest version with LeviLamina changed.
