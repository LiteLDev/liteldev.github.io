# The pictures of web pages

Some steps of the tutorials happen on a web page: the Marketplace on levimc.org, a release page on GitHub. Their
pictures are made here: the live page, signed out, drawn as a vector SVG with [`../dom-to-svg.mjs`](../dom-to-svg.mjs)
and annotated with [`../annotate.mjs`](../annotate.mjs). Read [SHOTS.md](../SHOTS.md) first.

```
web/
  capture.mjs     draws the pictures of pages/*.json
  pages/          one file a group of pages of the tutorials (server.json, develop.json, ...): an array of specs
  screens/        the vector screens (not committed: the pictures include them)
```

## Making the pictures

```sh
cd content/tutorials
LEVIMC_SHOTS_WINDOWS_FONTS=<folder with segoeui.ttf, seguisb.ttf, segoeuib.ttf, consola.ttf, consolab.ttf, msyh.ttc> \
LEVIMC_FONTKIT_DIR=<folder where fontkit@2.0.4 is installed> \
node scripts/shots/web/capture.mjs [<name>...]
```

`LEVIMC_SHOTS_REFERENCE=<dir>` also writes a real capture (PNG) of each screen, to compare the drawing with; it is
never part of a picture.

The page is opened in a fresh Chromium (nobody signed in, no cookies), and drawn as on Windows, where the tutorials are
followed: the font stacks of the page that name fonts of macOS or of the system (`-apple-system`, `system-ui`,
`BlinkMacSystemFont`, `PingFang SC`, `Hiragino Sans GB`, `SFMono-Regular`, `Menlo`, …) are given the fonts of Windows
(Segoe UI, Microsoft YaHei, Consolas) from `LEVIMC_SHOTS_WINDOWS_FONTS`; the web fonts the page loads itself (Inter,
Mona Sans, …) are kept, and their files are read for their outlines. A character that the first font of an element
lacks (Chinese in Inter) is drawn in the next font of its stack that has it, as the browser does.

## The spec

```json
{
  "name": "install-mods-01-search",
  "out": "../../../pages/server/images",
  "url": { "en": "https://levimc.org/mods/?q=LeviOptimize", "zh-Hans": "https://levimc.org/zh-Hans/mods/?q=LeviOptimize" },
  "viewport": { "width": 1280, "height": 720 },
  "steps": [{ "click": "text=Install" }, { "wait": 500 }],
  "hide": [".cookie-banner"],
  "source": "recorded: levimc.org, signed out",
  "title": { "en": "...", "zh-Hans": "...", "zh-Hant": "..." },
  "notes": [
    { "kind": "box", "selector": "input[type=search]" },
    { "kind": "arrow", "side": "right", "text": "LeviOptimize", "label": { "en": "...", "zh-Hans": "...", "zh-Hant": "..." } }
  ]
}
```

| Field | |
|---|---|
| `name`, `title`, `out` | the picture `<out>/<lang>/<name>.svg` (`out` relative to this folder) and its alternative text. |
| `languages` | default `["en", "zh-Hans", "zh-Hant"]`. |
| `url` | the page: one URL for every language (a page that has no other language, such as GitHub's), or one per language. |
| `locale` | the language the browser asks for (`Accept-Language`, `navigator.language`): by default `en-US`, `zh-CN`, `zh-TW` for en, zh-Hans, zh-Hant. |
| `viewport` | the window, in CSS pixels; default 1280 × 720. What is outside it is not drawn. |
| `colorScheme` | `light` (default) or `dark`. |
| `steps` | done in order after the page has loaded, in every language: `{ "click": <locator> }`, `{ "hover": <locator> }`, `{ "fill": <locator>, "value": "…" }`, `{ "press": "Enter" }`, `{ "scroll": <locator> }` (into view, at the top of the window), `{ "scrollY": 400 }`, `{ "wait": <ms> }`, `{ "waitFor": <locator> }`. A locator is a CSS selector, or `text=<exact text>` (Playwright's text locator), or `role=<role>[name="…"]`; a step may name it per language (`{ "click": { "en": "text=Install", "zh-Hans": "text=安装" } }`). |
| `rasterize` | `false`: leave the CSS images as they are (see below). |
| `hide` | CSS selectors of elements that are hidden (`visibility: hidden`) before the page is drawn: banners that would show something of the machine. |
| `source` | where the picture comes from (`recorded: <site>, signed out, <date>`). |
| `extra` | more strings that `assertDesensitized` refuses. |
| `notes` | the annotations of `annotate.mjs`; each target is the box of an element of the live page, in that language: `selector` (a locator as above; the `nth` match, from 0) or `text` (the element whose own text is exactly that, per language allowed), widened by `pad` pixels (default 0). `keys` notes need no target. |

## What is changed in the page before it is drawn

- The content of a closed `<details>` (a menu that is not open) is not displayed, and what is fully transparent
  (`opacity: 0`) is hidden: dom-to-svg would draw both.
- A CSS image that dom-to-svg does not draw (`background-image: url()` on an empty element: icons, sprites;
  `mask-image: url()` over a plain colour, as for a wordmark, its text made transparent) becomes an `<img>` of the
  pixels the browser paints there, at 2×, which dom-to-svg traces into shapes. `"rasterize": false` turns it off.
  Larger CSS art (the backdrops of the headers of levimc.org) is not converted: hide it with `hide`, and say so in
  `source`.

The capture fails when a locator finds nothing, when a target is outside the window, and when the text of the page
or of the drawing does not pass `assertDesensitized`.
