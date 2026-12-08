# Drive the game client with Be.D.D.

By the end of this tutorial, Minecraft Bedrock will run in the background on your PC, driven by a script you wrote: the script reads the current screen as text, takes a screenshot, and closes the game. You never touch the game window, and you can keep using your mouse and keyboard the whole time. This is what Be.D.D. (Bedrock Deep Dive) is for: end-to-end tests of LeviLamina client mods, and anything else that needs a real game client under a program's control.

It takes about half an hour, most of it spent downloading the game.

::: warning A testing tool
A game with Be.D.D. in its `mods\` folder ignores your real mouse and keyboard and appears only in the Be.D.D. manager window. Be.D.D. installs itself only into its own copies of the game, never into an instance you play.
:::

## What you need

- A Windows 10 or 11 PC (x64).
- A Microsoft account that owns Minecraft for Windows.
- [LeviLauncher](https://levimc.org/LeviLauncher/) 1.1 or newer. If you have not installed it yet, follow steps 1 and 2 of [Play Minecraft Bedrock with LeviLauncher](../play/get-started.md).
- [Node.js](https://nodejs.org/) 24 or newer, for the script. Check with `node -v`.

You do not need any PowerShell modules, `lip`, or the .NET runtime.

## 1. Install Be.D.D.

1. Download `bedd-windows-x64-setup.exe` from the [latest release](https://github.com/LiteLDev/BeDD/releases/latest) and run it. It does not need administrator rights: it installs for your user into `%LOCALAPPDATA%\Programs\BeDD`, adds a **BeDD** entry to the Start menu, and adds the folder to your `PATH`.
2. Open a **new** terminal and run:

   ```powershell
   BeDD.exe version
   ```

   You should see the version of Be.D.D., the game and LeviLamina versions it drives, and the Minecraft versions it supports. Note the game version it drives: the next step installs it.

   ![Windows Terminal running Windows PowerShell in C:\Users\you after BeDD.exe version: it prints Be.D.D. 0.5.0, "game 1.26.60, LeviLamina 26.60.7, protocol 2", the home directory, and the supported game versions.](./images/en/bedd-01-version.svg)

For the archive and the silent installer for CI, see [Install Be.D.D.](https://levimc.org/BeDD/install).

## 2. Install the base game

Be.D.D. drives the Minecraft GDK release that `BeDD.exe version` names, with the LeviLamina for that game version. It copies that LeviLauncher instance and never modifies or starts the original, which is called the **base**.

In a terminal, run LeviLauncher from the command line (use the full path to `LeviLauncher.exe` if it is not on your `PATH`), with `<game version>` replaced by the game version from step 1:

```powershell
LeviLauncher.exe account login                      # once per PC: sign in with the account that owns Minecraft
LeviLauncher.exe install <game version> --loader    # that GDK release, with LeviLamina
LeviLauncher.exe instance list                      # check the result
```

You should see an instance of that game version with LeviLamina as its loader in the list.

![Windows Terminal running Windows PowerShell after LeviLauncher.exe instance list: one row for the default instance 1.26.60.05 (marked with *), with 26.60.7 in the "LOADER" column.](./images/en/bedd-02-instance-list.svg)

If you prefer the LeviLauncher GUI, add that game version with LeviLamina there, as shown in step 1 of [Play with mods](../play/install-mods.md); the result is the same.

## 3. Start a game in the background

```powershell
BeDD.exe launch --slot 1 --json
```

`launch` does everything at once:

1. It makes a **clone** of the base, named `<game version>-<slot>`. A clone has its own `mods\`, worlds, options, and logs; the game files are hard links to the base, so the clone takes almost no extra disk space.
2. It installs the Be.D.D. mod into the clone.
3. It starts the game in the background, opens the **manager window**, waits until the game is ready, prints a JSON object, and exits. The game keeps running.

You should see JSON like:

```json
{
  "pid": 12345,
  "instance": "<game version>-1",
  "instanceDir": "…",
  "url": "ws://127.0.0.1:53021/v1",
  "token": "9f3c…",
  "label": "…"
}
```

along with the manager window, which displays the game. A script uses `url` and `token` to talk to the game: each running game serves a WebSocket on `127.0.0.1` with a new token generated on every start.

![Windows Terminal running Windows PowerShell after BeDD.exe launch --slot 1 --json: it prints a JSON object with pid 12345, instance "1.26.60.05-1", instanceDir, url "ws://127.0.0.1:53021/v1", token and label "you", then returns to the prompt while the game keeps running.](./images/en/bedd-03-launch.svg)

`BeDD.exe ps` lists the running games at any time.

## 4. Write your first script

A script sends one JSON request per message, such as `{"id": 1, "op": "ping"}`, and receives one reply with the same `id` once the game has handled it. Create a new folder, and inside it create a file named `hello-bedd.mjs`:

![The file hello-bedd.mjs in Visual Studio Code: it runs BeDD.exe ps --json to find a running game, opens its WebSocket, defines call(op, fields), then calls ping, ui (to print the view) and screenshot (to write screen.png).](./images/en/bedd-04-script.svg)

```js
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

// Find the game: `BeDD.exe ps --json` lists every running game with its url and token.
const games = JSON.parse(execFileSync('BeDD.exe', ['ps', '--json'], { encoding: 'utf8' }));
const game = games.find((g) => g.kind === 'client' && g.status === 'ready');
if (!game) throw new Error('No game runs: start one with BeDD.exe launch --slot 1');

// Connect, and send requests with call(op, fields): it resolves with the reply.
const ws = new WebSocket(`${game.url}?token=${game.token}`);
const waiting = new Map();
let nextId = 1;
ws.onmessage = (event) => {
  if (typeof event.data !== 'string') return; // binary frames are packet data, not replies
  const reply = JSON.parse(event.data);
  waiting.get(reply.id)?.(reply);
  waiting.delete(reply.id);
};
const call = (op, fields = {}) => new Promise((resolve, reject) => {
  const id = nextId++;
  waiting.set(id, (r) => (r.ok ? resolve(r) : reject(new Error(`${op}: ${r.error}`))));
  ws.send(JSON.stringify({ id, op, ...fields }));
});
await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

// 1. What can this game do?
const ping = await call('ping');
console.log('instance:', game.instance, '| default mode:', ping.defaultMode);

// 2. Read the screen in front as text.
const { view } = await call('ui');
console.log(view);

// 3. Take a screenshot. It works while the window is hidden.
const shot = await call('screenshot', { format: 'png' });
writeFileSync('screen.png', Buffer.from(shot.data, 'base64'));
console.log(`saved screen.png (${shot.width}x${shot.height})`);

ws.close();
```

Run it:

```powershell
node hello-bedd.mjs
```

You should see the instance name, `default mode: bedboo`, and the title screen rendered as text, something like:

```text
screen start_screen
- button "Play" [e1]
- button "Settings" [e2]
- text "v…/LeviLamina-…"
```

along with `screen.png` saved next to the script, showing the title screen. The `[e1]` after a control is its **ref**: `call('ui', { action: 'click', ref: 'e1' })` would press **Play**.

![Windows Terminal running Windows PowerShell after node hello-bedd.mjs: it prints the instance 1.26.60.05-1 and default mode bedboo, the title screen as text ("screen start_screen" with buttons "Play" [e1] and "Settings" [e2]), and last "saved screen.png (960x540)".](./images/en/bedd-05-run.svg)

## 5. Stop the game

```powershell
BeDD.exe stop <instance>
```

Replace `<instance>` with the instance name that `launch` printed. You should see `stopped <instance> (pid …)`, and the game disappears from the manager window. Closing it from the manager window works too.

![Windows Terminal running Windows PowerShell after BeDD.exe stop 1.26.60.05-1: it prints "stopped 1.26.60.05-1 (pid 12345)".](./images/en/bedd-06-stop.svg)

The clone stays on disk for next time: `BeDD.exe launch --slot 1` starts it again in a few seconds. Passing `--slot 2` creates a second clone so you can run two games side by side.

## What you have now

- Be.D.D. installed, with a clone of Minecraft that runs in the background.
- A script that finds a running game, talks to it over its WebSocket, reads its screen, and takes screenshots.

## Next steps

- How to drive the game and why (bedboo ops first, then the UI tree, then simulated input): [Operation modes](https://levimc.org/BeDD/guide/operation-modes.html).
- Move, look, use items, and fight with a mineflayer-style bot: [Your first bedboo bot](first-bedboo-bot.md), followed by bedboo's [Be.D.D. transport](https://levimc.org/bedboo/guide/bedd.html).
- Read and click menus: [UI tree](https://levimc.org/BeDD/reference/ui.html). For every request and its fields, see [WebSocket API](https://levimc.org/BeDD/reference/websocket.html).
- Run several games at once and use the manager window: [Several games](https://levimc.org/BeDD/guide/several-games.html).
- Test a client together with a dedicated server: [Modes](https://levimc.org/BeDD/guide/modes.html).
- Mod settings, such as window size: [Configuration](https://levimc.org/BeDD/guide/configuration.html).
- If something does not work: [Troubleshooting](https://levimc.org/BeDD/guide/troubleshooting.html).
