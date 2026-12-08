# Pictures of the apps

This page is for whoever writes the tutorials. It is not a page of the site (it is not under `pages/`).

The pictures of the launchers and the other apps with a window are not screenshots. Each is an SVG file **drawn in
vectors** from the **real interface** of the app (its newest release, prereleases included), by a script that starts
the app with **fake data**, draws what its window shows (shapes, icons, and text as the outlines of the app's own font:
see "Vector screens"), and reads where the things to point at are from the live interface. No raster image is ever in
a picture: no screenshot, not even inside the SVG, no `<image>`, no `data:image`, no `<foreignObject>`; the pictures
that an interface itself shows (an app's icon, a mod's art) are traced into shapes too. A real capture may be taken
only to compare the drawing with, outside the repository. The annotations are drawn above the screen as vectors, in the visual language of lip's pictures of its terminal
interface (LiteLDev/lip: `tests/Lip.Cli.Tests/Tui/Screenshots/README.md`), so that every tutorial of the site points at things the same way.

```
content/tutorials/scripts/shots/
  annotate.mjs        the annotator: a spec and a vector screen → one SVG per language (CLI and module)
  annotate.test.mjs   its tests (part of npm test)
  dom-to-svg.mjs      draws what a web page shows (an interface in a WebView) as a vector screen
  vectorize.mjs       traces the pictures of an interface (icons, art) into paths; vectorize.test.mjs: tests of both
  demo/               capture.mjs (an example capture script, on mock pages), shots.json, captures/, out/
  <app>/              the capture script of each app, with its specs (added with the tutorials of the app)
  levilauncher-android/   LeviLauncher for Android on an emulator (adb, uiautomator): see its README.md
  levilauncher-android-mock/  screens of LeviLauncher for Android rebuilt from its layouts and strings (not captures): see its README.md
  levilauncher-windows/   LeviLauncher for Windows, for play/install-mods (its README.md says how to run it)
  levilamina-mod-template/  the GitHub page of the mod template, for develop/first-mod
content/tutorials/pages/<section>/images/<lang>/<name>.svg     the pictures: en, zh-Hans, zh-Hant
```

## Making the pictures

```sh
cd content/tutorials
node scripts/shots/annotate.mjs scripts/shots/<app>/shots.json --out pages/<section>/images
```

`node scripts/shots/annotate.mjs <spec.json>... [--out <dir>]` writes `<dir>/<lang>/<name>.svg` for every spec and
every language of the files. A spec file holds one spec or an array of them; the paths in it are relative to the
file, and `"out"` in a spec names the directory when `--out` is not given. A file that would not change is not
touched, and the same spec and screens give the same bytes, so `git status` after a run shows only what really
changed. Open the changed pictures in a browser, on a light and on a dark page, before you commit them.

A capture script (`scripts/shots/<app>/`) imports the module instead:

```js
import { assertDesensitized, writeShots } from '../annotate.mjs';
import { domToSvg } from '../dom-to-svg.mjs';

assertDesensitized(await page.evaluate(() => document.body.innerText)); // before every screen
let drawn = '';
const screen = await domToSvg(page, { fontkit, fonts, prefix: 'app-', onText: (t) => (drawn = t) });
assertDesensitized(drawn);                                              // every character the screen draws
writeFileSync('screens/en/name.svg', screen);                           // not committed: the picture includes it
await writeShots(spec, 'pages/play/images', { baseDir: here });         // spec.vector names the screens
```

| Export | |
|---|---|
| `renderShot(spec, lang, { baseDir })` | the SVG of a spec in a language, as a string. |
| `writeShots(spec, outDir, { baseDir })` | draws every language first, then writes `<outDir>/<lang>/<name>.svg` where it changed; returns `[{ lang, file, changed }]`. |
| `assertDesensitized(text, extra?)` | throws when the text shows something of the machine or the person (see "Desensitizing"). |
| `readSpecFile(file)`, `imageInfo(bytes)`, `textWidth(text)`, `wrap(text, columns)`, `fmt(number)` | helpers the CLI and the tests use. |

The demo (`scripts/shots/demo/`) is the smallest example of the annotator alone: `capture.mjs` draws two mock screens
in Chromium with Playwright (a devDependency of the repository: `npx playwright install chromium` once per machine),
reads the rectangles of the elements marked `data-shot`, and writes captures and `shots.json`; the annotator then
writes `out/`. Its captures are raster mock-ups, for the tests of the annotator only: no picture of the site is made
that way. `levilauncher-windows/` is the complete example of a vector screen:

```sh
cd content/tutorials
node scripts/shots/demo/capture.mjs
node scripts/shots/annotate.mjs scripts/shots/demo/shots.json
```

## The spec

```json
{
  "name": "play-03-launch",
  "title": {
    "en": "The Instances page of LeviLauncher, with the instance \"Survival\" selected.",
    "zh-Hans": "LeviLauncher 的“实例”页面，选中了实例“Survival”。",
    "zh-Hant": "LeviLauncher 的「實例」頁面，選取了實例「Survival」。"
  },
  "languages": ["en", "zh-Hans", "zh-Hant"],
  "vector": { "en": "screens/en/instances.svg", "zh-Hans": "screens/zh-Hans/instances.svg", "zh-Hant": "screens/zh-Hant/instances.svg" },
  "crop": { "x": 0, "y": 0, "width": 960, "height": 540 },
  "frame": "windows",
  "notes": [
    { "kind": "box", "target": { "x": 132, "y": 96, "width": 380, "height": 44 } },
    {
      "kind": "arrow", "side": "right",
      "target": { "en": { "x": 430, "y": 104, "width": 70, "height": 28 }, "zh-Hans": { "x": 448, "y": 104, "width": 52, "height": 28 }, "zh-Hant": { "x": 448, "y": 104, "width": 52, "height": 28 } },
      "label": { "en": "Starts the game", "zh-Hans": "启动游戏", "zh-Hant": "啟動遊戲" }
    },
    { "kind": "callout", "n": 1, "target": { "x": 8, "y": 80, "width": 104, "height": 28 },
      "label": { "en": "Every instance is a game version with its own mods.", "zh-Hans": "每个实例是一个游戏版本，有自己的模组。", "zh-Hant": "每個實例是一個遊戲版本，有自己的模組。" } },
    { "kind": "keys", "caption": { "en": "Or press", "zh-Hans": "或按", "zh-Hant": "或按" }, "keys": ["Ctrl", "Enter"] }
  ]
}
```

| Field | |
|---|---|
| `name` | `<topic>-<nn>-<what>`, lower case with hyphens (see "Names"). The file is `<lang>/<name>.svg`. |
| `title` | the `<title>` of the SVG, for screen readers; usually the alternative text of the page. Default: the name. |
| `languages` | default `["en", "zh-Hans", "zh-Hant"]`. |
| `vector` | the screen: the path of an SVG file (or its text) whose root `<svg>` has a `width` and a `height` in CSS pixels, drawn from the live interface ("Vector screens"). It is included as it is; it must not hold `<image>`, `<foreignObject>`, `data:image` or a CSS `url()` other than `url(#id)` (the annotator refuses it), and its ids must not collide with the annotator's: prefix them. |
| `image`, `scale` | a raster capture (PNG, JPEG, WebP) and its pixel density, instead of `vector`: for the tests and the demo only. No picture of the site embeds a capture. |
| `crop` | `{ x, y, width, height }` in CSS pixels of the screen: the part shown (a nested `viewBox`). It hides, it does not remove: what must not be in the file must be outside the window when the screen is drawn. |
| `frame` | `windows` (default): the screen as a window with rounded corners, a thin border and a soft shadow; the launcher draws its own title bar, so there is none. `android`: a phone held in landscape, a dark body around the screen with the camera in its left side. `none`: the screen alone. |
| `notes` | the annotations, below. |

Every value but `name` and `languages` may be given per language, as an object whose keys are the languages:
`"vector": { "en": …, "zh-Hans": … }`. Each language has its own screen, since the interface is in that language,
and so its targets usually differ too: text is wider or narrower, and moves what follows it.

**Targets** are `{ x, y, width, height }` in CSS pixels of what the picture shows: of the screen, or, with `crop`,
from the top left of the crop. Take them from the live interface (`getBoundingClientRect()` relative to the
captured element, or the app's own layout), never by eye: they then follow the interface when it changes.

**Labels** (`label`, `caption`) are always given per language, with a text for every language of the spec. Write
the real Traditional Chinese terms, not a conversion of the Simplified text. Key names (`keys`) may be one list for
all languages.

The annotator fails, and writes nothing for the spec, when a target lies outside what the picture shows (by more
than half a pixel), when a label has no text for a language, when a vector screen holds a raster image, or when a
file would be larger than 600 KB (draw a smaller window, or trace its pictures with fewer colours).

## Annotations

They are drawn in an orange (`#ffa94d`) with dark outlines, and their texts on orange or on a dark panel, so they
read on a light and on a dark interface, and on the light and the dark theme of the site.

| `kind` | Draws | Fields |
|---|---|---|
| `box` | a rounded box around the target. | `target` |
| `ellipse` | an ellipse around the target: for something small or round, an icon. | `target` |
| `focus` | dims the screen but for the target; several targets (an array, or several `focus` notes) stay bright. | `target` (or `[target, …]`) |
| `arrow` | a label in the margin at that side of the window, with an arrow to the target. The picture grows by the margin. | `target`, `label`, `side` (default `right`) |
| `callout` | a numbered circle at that side of the target. With a `label`, the panel below the window says what the number stands for. | `target`, `n`, `label` (optional), `side` (default `left`) |
| `keys` | the keys to press next, as badges in the panel below the window, after an optional caption. | `keys`, `caption` (optional) |

- **One picture, one point.** Keep the notes few: a box or a focus on what the step is about, maybe one arrow that
  says what to do with it. A picture that needs three callouts is usually two steps.
- An arrow from the left or the right crosses everything between the margin and its target, at the height of the
  target: choose the side with nothing in between, or `top` and `bottom`. Labels on one side are moved apart when
  they would overlap, in the order of their targets.
- An arrow's label is a few words (it stays on one line); a callout's legend may be a sentence.
- Use `focus` for a dialog or a panel on a busy screen; `box` for one control; `ellipse` for an icon.

## Names and where pictures go

- A picture is named `<topic>-<nn>-<what>`: `play-with-mods-05-install`, `android-launcher-04-import`. The
  topic is the tutorial, `nn` the order within it from `01`. A name is used once in the tutorials.
- The pictures of a page are in `content/tutorials/pages/<section>/images/<lang>/<name>.svg`, next to the English page.
- A page refers to them relatively. From `pages/play/install-mods.md`:

  ```markdown
  ![The "Launch" page of LeviLauncher: the "Current Instance" is "Survival", with LeviLamina, and "Launch" starts it.](./images/en/play-with-mods-06-launch.svg)
  ```

  and from `pages/zh-Hans/play/install-mods.md`:

  ```markdown
  ![LeviLauncher 的“启动”页面：“当前实例”为“Survival”，装有 LeviLamina，“启动”按钮启动它。](../../play/images/zh-Hans/play-with-mods-06-launch.svg)
  ```

- Nobody writes the Traditional Chinese pages: they are converted from the Simplified ones, and the docs engine
  makes a converted page use `images/zh-Hant/…` in place of `images/zh-Hans/…` wherever that file exists
  (`src/kit/docs/node/convert.ts`). Write the zh-Hant pictures, and the zh-Hans page refers to the zh-Hans ones.
- **Alternative text**: always, one sentence in the language of the page that names the screen and says what matters
  in it, for whoever cannot see the picture. Labels of the interface in quotes, as the interface writes them in
  that language.
- The site scales a picture down to the width of the text (about 700 pixels); capture a window of about 960 × 540
  CSS pixels or less, so that its text is still readable there.

## Desensitizing

A picture shows only fake data. The capture scripts make it so, and check it:

- Start the app with a profile, a settings file or a data directory made for the pictures, never your own: instance
  names like "Survival" and "Creative", paths under `D:\LeviLauncher` (on Android, the app's own storage), version
  numbers of current releases. No account is signed in; where the interface shows a player name, use "Steve".
- Call `assertDesensitized(text, extra)` on everything the screen shows (`document.body.innerText`, the values of
  inputs, the window title) before every screen, and on the text the screen draws (`onText`). It fails when the text holds the user name of the OS (when it has
  3 characters or more), the home directory (with either slash), anything like an e-mail address, or any string of
  `extra` (case-insensitive): pass the names of real accounts, machines or servers that the app might know.
- The text check cannot see into pictures. Look at every screen: no avatar, no real world thumbnail, no notification
  of the machine, no clock or battery of your phone (hide the status bar, or capture the app's view only). What must
  not be shown must be outside the window when the screen is drawn: `crop` only hides it, the file would still hold it.
- Do not capture the desktop, the taskbar or a window of another app: capture the window of the app, or its view.

## Vector screens

`dom-to-svg.mjs` draws what a web page shows, in Playwright's Chromium, as an SVG of shapes: the interfaces of
LeviLauncher (React in WebView2) and of web pages. In the page, it walks the DOM in the order the browser paints it
(stacking contexts, z-index, positioned elements, transforms) and reads what every box draws; in Node, it writes:

| What the page draws | In the SVG |
|---|---|
| backgrounds, linear gradients, borders, rounded corners | paths and `<linearGradient>`s |
| box shadows, backdrop blurs (blurred within the box; near its edges with what is around it, where Chromium mirrors what is inside, which a viewer would take seconds to paint) | shapes with `feGaussianBlur` filters; a blur copies what was drawn before with `<use>` |
| opacity, `overflow` clipping, `clip-path: path()` and `inset()`, transforms | `<g opacity>`, `<clipPath>`s, `transform` |
| inline `<svg>` icons | copied as they are, with the colours and strokes the page computed |
| text, the values and placeholders of inputs, the text of `::before`/`::after`, ellipses of overflowing text | the outlines of the glyphs of the font the browser used, each glyph defined once (`<defs>`) and drawn with `<use>` at the position the browser gave each character (`Range.getClientRects`), on a baseline rounded to a pixel as Blink does |
| `<img>` | traced into paths by `vectorize.mjs` (below), from the pixels the browser draws for it at 1× and 2×, only the part that can show |

Fonts are read with [fontkit](https://github.com/foliojs/fontkit) from files the capture script gives
(`fonts: { family: { weight: file } }`): the app's own font files, and for a page that uses the fonts of the OS, those
of Windows (where the tutorials are followed), served to the page so that its text is laid out with them on any OS.
A weight the face lacks (600 and more of a face of 500) is drawn as Chromium's synthetic bold, which is how WebView2
draws it on Windows. Text then looks the same on every machine, with no font installed; the text of the annotations
stays text. The definitions (glyphs, clips, gradients, filters) are named in the order of what they are, not of the
walk of the page, so that the same window gives the same file.

A picture (`<img>`) is traced from the pixels the browser itself draws for it at the size it is shown, alone in a page:
at 2× (the cells of the trace, 2 × 2 a CSS pixel) and at 1×. The browser draws a picture shown smaller than its file
from a smaller copy of it, differently at each density, so the file's own pixels would not do (a thin leaf would come
out thinner and paler). When the picture lies on a plain colour with nothing over it, it is drawn on that colour (the
colour is measured in the window without the picture, and kept only if the picture on it gives the window's pixels
back), so that its antialiased edges (a rounded icon) are those of the window; otherwise its translucent edge pixels
are painted translucent.

`vectorize.mjs` traces those pixels: their colours are reduced (k-means, the same result every time) and each colour is
outlined along the edges of its cells; the layers are painted from the darkest to the lightest, each covering the
lighter ones (or the other way, `order: 'darkness'`), so that the outlines follow the level lines of the picture and
no seam shows. At 1× the renderer blends the cells of a pixel of the screen layer over layer, which is the average for
two colours only, and wrong where a layer crosses a pixel with none of its cells (a green leaf on a white disc came out
grey): so a layer covers only the pixels of the screen that hold its colour, and the colours of the cells of each pixel
are chosen, with the renderer's blending computed, so that the pixel at 1× is the browser's own first and the cells at
2× next (some cells take another colour, or one more layer lies under them, hidden at 2×, tinting at 1×). Trace at 2
cells a CSS pixel (`scale: 2`, the default) with enough colours (256 to 512) that gradients do not band. A traced
picture then matches the window at 1× to within a few levels; at 2× its sharpest edges (a dark outline on a light
ground) can differ by a cell here and there. Keep each picture file under 600 KB.

What it does not draw it says (`onWarning`): filters, masks, blend modes, CSS images (`url()`), `<canvas>`. Look at
the screen where it warns.

**Checking a screen**: render it in Chromium at 1× and 2× and compare it with a real capture of the same state at the
same size (the capture scripts write them, outside the repository, with `LEVIMC_SHOTS_REFERENCE=<dir>`): by a pixel
difference and by looking at both. They must look the same. The text of a capture made on macOS is a little heavier
than its outlines (Core Text); a capture made on Windows matches. Before committing, `grep` the pictures for
`<image`, `data:image` and `foreignObject`: there must be none.

## Limits

- The text of a vector screen is outlines: it cannot be selected or searched, and does not follow the reader's font
  size. Keep the window the size of the app's window.
- The labels of the annotations are text in the reader's font (a sans-serif with Chinese characters). Their width is
  fixed (7.8 pixels a column, Chinese two columns) whatever the font, so they never overflow their pills.
- The screens are drawn from Chromium: an interface in another engine (a native app) needs a script of its own that
  draws vectors from what that engine reports.
