# The pictures of a terminal

Some steps of the tutorials are a command and what it prints. Their pictures are made here: a terminal window with the
real output of the command, drawn as a vector SVG with [`../dom-to-svg.mjs`](../dom-to-svg.mjs) and annotated with
[`../annotate.mjs`](../annotate.mjs). Read [SHOTS.md](../SHOTS.md) first.

```
terminal/
  capture.mjs     draws the pictures of sessions.json (and records their output again with --record)
  sessions.json   one entry a picture: the command, its transcript, the look of the window, the notes
  transcripts/    the output of each command, as its terminal received it (escape sequences included)
  screens/        the vector screens (not committed: the pictures include them)
```

## The output is real

A transcript is what a real run of the command wrote to its terminal. `capture.mjs --record` runs the commands of the
sessions that have `record` in a terminal of their own (`script`), `cols` columns wide, in a sandbox with its own HOME,
and writes their transcripts. The picture is drawn from the transcript: a terminal emulator
([@xterm/headless](https://www.npmjs.com/package/@xterm/headless)) plays it as the terminal did, so that what a command
redraws (progress lines) shows as it ends up, and the window is drawn from its screen. `source` in each session says
where its transcript comes from:

- `recorded`: run with `--record`, on the system it names. The commands of `lip` were run with lip 0.46.0 on macOS;
  a dry run prints the same lines on Windows.
- `docs`: a command that cannot run on the machine that made the picture (`BeDD.exe` runs on Windows only). Its
  transcript is the output that the project's own documentation prints for it, word for word (`source` names the page).
- `constructed from`: a command whose output no documentation prints and that cannot run here (BeDD.exe, a running
  Bedrock server, a bot that needs one): its transcript is written from the program's own source (the strings and
  formats it prints) and its documentation, and `source` names both. The sessions of `sessions/automate.json`
  (automate/*.md) are of this kind, but for those of bedboo, recorded: `pnpm install` and `node -e …` in a clone of
  bedboo (`record.prepare` clones it, at a fixed commit; `record.files` writes the package of the step). The output of
  `@bedboo/agent` is written by its own `formatEvent` and planner, over a world model made by hand.
- The sessions of `sessions/server.json` (server/*.md): the commands of `lip` that change a workspace are recorded in
  a workspace whose `.lip/state.json` is written for the picture (`record.files`): it records the game and
  LeviLamina as installed, without their files, so that `lip install`, `lip update`, `lip uninstall` and
  `lip pkg export` run for real, and nothing of the game is downloaded and no licence is accepted. The output of a
  server (BDS with LeviLamina) is constructed from LeviLamina's source (its console format, its messages) and the BDS
  lines of lip's own pictures; the Docker pull is the final screen of a real `docker pull`; the install script for
  Linux was recorded in an Ubuntu container. `source` says which, picture by picture.

Nothing is installed by `--record` outside its sandbox: the commands of `lip` are dry runs, or stop at a question
(bedboo's `pnpm install` installs into the sandbox's clone). The session
`command-line-02-eula` answers `no` to the Minecraft EULA after 40 seconds, and its transcript is cut at the question
(`record.cut`), so that the picture shows the question waiting for an answer.

## Making the pictures

```sh
cd content/tutorials
LEVIMC_SHOTS_WINDOWS_FONTS=<folder with consola.ttf, consolab.ttf, msyh.ttc> \
LEVIMC_FONTKIT_DIR=<folder where fontkit@2.0.4 and @xterm/headless@5.5.0 are installed> \
node scripts/shots/terminal/capture.mjs [<name>...]
```

On Windows, `LEVIMC_SHOTS_WINDOWS_FONTS` defaults to `C:\Windows\Fonts`. On a Mac with Microsoft Office, the same
fonts are in `/Applications/Microsoft PowerPoint.app/Contents/Resources/DFonts` (named `Consola.ttf`, `Consolab.ttf`).
Never commit the fonts. Consolas draws the text; Microsoft YaHei, whose Latin letters are those of Segoe UI, draws the
title of the tab of Windows Terminal; a character Consolas lacks (pnpm's ✓) is drawn in Segoe UI Symbol
(`seguisym.ttf`, in the same folder), in its one cell, as Windows Terminal falls back to it. Install the node modules anywhere outside the repository:
`npm i --no-save fontkit@2.0.4 @xterm/headless@5.5.0`.

To record the transcripts again (when a new release of `lip` prints something else), install `lip` into a sandbox and
add `--record`:

```sh
SANDBOX=/tmp/levimc-terminal-shots
curl -fsSL https://levimc.org/lip/install.sh | LIP_INSTALL_DIR=$SANDBOX/bin LIP_NO_MODIFY_PATH=1 sh
LEVIMC_SHOTS_SANDBOX=$SANDBOX node scripts/shots/terminal/capture.mjs --record [<name>...]
```

The sandbox has its own HOME (`$SANDBOX/home`), so `lip`'s configuration and cache are not yours. `record.cwd` is the
folder the command runs in, `record.files` the files written first (the `lip.toml` of a modpack), `record.prepare` a
shell command run before it, from the sandbox's HOME. A dry run of `lip` downloads the files it would install into
its cache the first time: the first recording takes a few minutes.

## Desensitizing

The sandbox's paths become those of the tutorials: its HOME is `~` (`/home/steve` in a `file:` URL), so a folder of the
sandbox reads `~/servers/survival`. A command breaks a line that is wider than the terminal: a line with a path of the
sandbox is joined again and broken where the shorter path makes it break, as the command would have. The packages are
written by `steve-example`, as in lip's own pictures. `assertDesensitized` checks every transcript, the text of the
page and the characters the screen draws (SHOTS.md, "Desensitizing").

## The look of the window

| `look` | Window | Prompt |
|---|---|---|
| `windows` | Windows Terminal with Windows PowerShell: the tab bar of Windows 11, the Campbell colours, the command coloured as PSReadLine colours it | `PS <cwd>> ` |
| `unix` | a plain dark terminal on Linux and macOS, in the colours of lip's own pictures | `<cwd> % ` |
| `macos` | Terminal on macOS with its default profile (Basic, light) and zsh's default prompt; the title names the folder, `-zsh` and the size | `steve@Steves-Mac <folder> % ` |
| `linux` | GNOME Terminal on Ubuntu with its default profile (the Tango colours on aubergine) and bash's default prompt | `steve@ubuntu:<cwd>$ ` |

Use `macos` and `linux` where a step is for one of those systems (a tab of its own); `unix` where it is for both.

`rows` makes the window that many rows high, as a terminal window of that height: it shows the last `rows` rows of the
screen, the first ones (the prompt, the start of a long output) having scrolled off; the notes match only the rows it
shows. It is also the height of the terminal that `--record` runs the command in (40 without it).

`endPrompt` draws the next prompt after the output, with the cursor; without it, the cursor stays where the output
left it (at a question).

## Notes

A note of a session is an annotation of `annotate.mjs` whose target is text on the screen, not a rectangle:

| Field | |
|---|---|
| `match` | the text: the note's target is its first occurrence (or the `nth`). |
| `to` | the target goes down to the line with this text, after `match`. |
| `whole` | the target is as wide as the whole lines, not only the matched text. |
| `line` | the target starts at the left of the screen. |

The labels and the titles are given per language, as in any spec.
