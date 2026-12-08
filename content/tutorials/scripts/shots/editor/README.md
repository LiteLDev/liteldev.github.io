# The pictures of a file in an editor

Some steps of the tutorials are "create this file" or "change this code". Their pictures are made here: the file in the
editor of Visual Studio Code, drawn as a vector SVG with [`../dom-to-svg.mjs`](../dom-to-svg.mjs) and annotated with
[`../annotate.mjs`](../annotate.mjs). Read [SHOTS.md](../SHOTS.md) first.

```
editor/
  capture.mjs     draws the pictures of files/*.json
  files/          one file a group of pages (develop.json, ...), each an array of specs: one spec a picture
  sources/        programs that wrote a file a picture shows, to write it again (see below)
  screens/        the vector screens (not committed: the pictures include them)
```

## Where the files come from

`source` in each spec says it. Most files are the page's own code block, or a file of a template repository with the
changes of the step. Some are written by the program itself:

- `export-modpack-05-lip-toml` (and the listing of `terminal/transcripts/export-modpack-04-zip.txt`): the `lip.toml`
  and the ZIP that LeviLauncher's own export code writes. `sources/levilauncher-export_test.go` is a test of
  LeviLauncher's `internal/modpack` that builds the instance of the pictures of the export dialog and writes the ZIP;
  run it in a checkout of LiteLDev/LeviLauncher without adding it there:

  ```sh
  echo "{\"Replace\":{\"$PWD/internal/modpack/zz_shots_test.go\":\"<this folder>/sources/levilauncher-export_test.go\"}}" > /tmp/overlay.json
  SHOTS_ZIP=/tmp/Survival.zip go test -overlay /tmp/overlay.json -run TestShotsArchive ./internal/modpack/
  unzip -p /tmp/Survival.zip lip.toml
  ```

The window is the editor group of Visual Studio Code with its default look on Windows: the Dark Modern theme, the tab
of the file with its Seti icon, the breadcrumbs of its path, the line numbers, Consolas 14 px on lines of 19 px, the
indent guides and the bracket pair colours (both on by default). The code is coloured as Visual Studio Code colours it:
by the same TextMate grammars and the Dark+ token colours (which Dark Modern includes), through
[shiki](https://shiki.style), a dependency of the site; a text no rule colours has Dark Modern's editor foreground. Semantic
highlighting by a language extension (C/C++, clangd) is not drawn. The interface of the editor around the code is only
the names of the file and its folders, so the screen is the same in every language; the labels differ.

## Making the pictures

```sh
cd content/tutorials
LEVIMC_SHOTS_WINDOWS_FONTS=<folder with consola.ttf, consolab.ttf, msyh.ttc> \
LEVIMC_FONTKIT_DIR=<folder where fontkit@2.0.4 is installed> \
node scripts/shots/editor/capture.mjs [<name>...]
```

The fonts are those of the terminal pictures (see [../terminal/README.md](../terminal/README.md)); the code shared with
them (the fonts, the targets of notes on text) is in [`../text-screen.mjs`](../text-screen.mjs).

## The spec

```json
{
  "name": "first-levilamina-mod-04-code",
  "out": "../../../pages/develop/images",
  "path": "src\\mod\\MyMod.cpp",
  "language": "cpp",
  "code": "#include \"mod/MyMod.h\"\n...",
  "cols": 100,
  "source": "the file of step 4 of develop/first-mod.md (Windows)",
  "title": { "en": "...", "zh-Hans": "...", "zh-Hant": "..." },
  "notes": [{ "kind": "box", "match": "getLogger().info(\"Hello from my first mod!\");" }]
}
```

| Field | |
|---|---|
| `name`, `title`, `out` | as in the terminal sessions: the picture `<out>/<lang>/<name>.svg` (relative to this folder) and its alternative text. |
| `path` | the path of the file as the page names it: the tab shows its name, the breadcrumbs its folders. |
| `language` | `toml`, `json`, `jsonc`, `js`, `ts`, `cpp`, `c`, `h`, `powershell`, `yaml`, `lua`, `cmake`, `markdown`, `shell`, `text`. |
| `code` | the file, exactly as the page gives it. |
| `cols` | the width of the code, in columns: a longer line is cut at the edge, as the editor does without word wrap. |
| `lines` | `[first, last]`: only these lines (numbered as in the file), for a long file whose step is a part of it. |
| `tabSize` | the indentation the guides follow; by default the smallest indentation of the file, as the editor detects it. |
| `cursor` | `{ "line", "col" }`: the caret there, its line outlined and its number bright. None by default. |
| `source` | where the file comes from (a page, a template repository). |
| `extra` | more strings that `assertDesensitized` refuses. |
| `notes` | as in the terminal sessions: `box`, `callout`, `arrow`, … whose target is text (`match`, `to`, `nth`, `whole`, `line`). |

`assertDesensitized` checks the code, the text of the page and the characters the screen draws.
