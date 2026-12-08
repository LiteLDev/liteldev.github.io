# Test a mod with Be.D.D.

By the end of this tutorial, you will have a single PowerShell script that clones a Be.D.D. instance, installs your LeviLamina client mod, restores a singleplayer test world, launches Minecraft Bedrock in the background, drives the game with a bedboo script to verify behavior, stops the game, and exits with `0` on pass or a non-zero code on failure. You never touch the game window, and you can keep using your PC while the test runs.

::: warning Be.D.D. 0.4.0 or later needed
bedboo's `bedd` transport requires Be.D.D. 0.4.0 or newer on Windows (x64). Earlier Be.D.D. versions used named pipes and are not supported.
:::

## What you need

- A Windows 10 or 11 PC (x64) with Be.D.D. 0.4.0 or newer installed and a LeviLauncher base game set up. If you have not done this yet, complete [Drive the game client with Be.D.D.](./bedd.md).
- Node.js 24 or newer and a local `bedboo` repository workspace. If you have not set up bedboo yet, complete step 1 of [Your first bedboo bot](./first-bedboo-bot.md).
- A built LeviLamina client mod folder ready to copy into a `mods\` folder. If you need a mod to try, build one with [Your first mod](../develop/first-mod.md).
- A clean backup copy of a singleplayer test world folder on disk, so every test run starts from the same world state.

## 1. Clone a test instance

Each Be.D.D. slot maps to its own clone named `<game version>-<slot>`, with its own `mods\`, worlds, options, and logs. Using a dedicated slot keeps your test mod separate from other runs and never modifies the base game.

Create a clone in slot 2:

```powershell
BeDD.exe instance clone --slot 2
```

Check the clone's folder path (replace `<instance>` with your clone name, `<game version>-2`, using the game version shown by `BeDD.exe version`):

```powershell
BeDD.exe instance path <instance>
```

You should see the path to the clone folder under `%LOCALAPPDATA%\BeDD\instances\<instance>`.

![Windows Terminal (Windows PowerShell) in C:\Users\you after BeDD.exe instance clone --slot 2 and BeDD.exe instance path 1.26.60.05-2: clone 1.26.60.05-2 is created from base 1.26.60.05 (LeviLamina 26.60.7, status mod-missing), and its path C:\Users\you\AppData\Local\BeDD\instances\1.26.60.05-2 is printed.](./images/en/test-a-mod-with-bedd-01-clone.svg)

If `BeDD.exe` is not recognized, open a new terminal or check that `%LOCALAPPDATA%\Programs\BeDD` is on your `PATH`. If `instance clone` fails with exit code `4` (not found), install the matching Minecraft GDK version with LeviLamina in LeviLauncher as shown in step 2 of [Drive the game client with Be.D.D.](./bedd.md).

## 2. Add your mod to the clone

Copy your built mod folder into the clone's `mods\` directory:

```powershell
$instance = "<instance>"
$instanceDir = BeDD.exe instance path $instance
Copy-Item -Recurse -Force "path\to\your-mod" "$instanceDir\mods\"
```

You should see your mod's folder inside `$instanceDir\mods\`.

![Windows Terminal (Windows PowerShell) in C:\Users\you copying D:\my-mod\bin\my-mod into the mods folder of clone 1.26.60.05-2: Get-ChildItem lists CrashLogger, LeviLamina, and my-mod.](./images/en/test-a-mod-with-bedd-02-copy.svg)

If `Copy-Item` fails, verify that `$instanceDir` is not empty (if `BeDD.exe instance path` exited with code `4`, recheck the instance name from step 1) and that the path to your built mod folder is correct.

## 3. Restore and prepare the test world

Copy your clean test world backup folder into the clone's worlds folder (replacing any previous copy so the test starts fresh), then mark the world as singleplayer:

```powershell
BeDD.exe world singleplayer <instance> <world>
```

Replace `<instance>` with your clone name and `<world>` with the restored world's folder name.

All Be.D.D. games share one online sign-in, so running multiplayer-enabled worlds at the same time fails with "Blaze". `BeDD.exe world singleplayer` switches the restored world to singleplayer before launch.

The command should finish with exit code `0` and no `error:` line. If it exits with code `4`, check that `<instance>` matches your clone and `<world>` matches the restored world folder name inside that clone.

![Windows Terminal (Windows PowerShell) in C:\Users\you after BeDD.exe world singleplayer 1.26.60.05-2 kJsYZ3w5AQA=: it prints that MultiplayerGame, MultiplayerGameIntent, LANBroadcast, LANBroadcastIntent, XBLBroadcastIntent, and PlatformBroadcastIntent were cleared, and $LASTEXITCODE is 0.](./images/en/test-a-mod-with-bedd-03-world.svg)

## 4. Launch the game in the background

Start the clone in slot 2 with a label and JSON output:

```powershell
$game = BeDD.exe launch --slot 2 --label my-mod --json | ConvertFrom-Json
$game
```

`launch` ensures the Be.D.D. mod is installed in the clone, starts the game off-screen, opens the manager window, waits until the WebSocket is ready, prints one JSON object, and exits while the game keeps running.

You should see `pid`, `instance`, `instanceDir`, `url` (`ws://127.0.0.1:<port>/v1`), `token`, and `label` in your terminal, and a **my-mod** pane in the manager window showing the title screen.

![Windows Terminal running Windows PowerShell in C:\Users\you after $game = BeDD.exe launch --slot 2 --label my-mod --json | ConvertFrom-Json and $game: pid 12345, instance 1.26.60.05-2, instanceDir, url ws://127.0.0.1:53021/v1, a long hex token and label my-mod.](./images/en/test-a-mod-with-bedd-04-launch.svg)

If `launch` exits with code `5`, slot 2 is already running—list active games with `BeDD.exe ps` and stop the old one with `BeDD.exe stop --pid <pid>`, or choose another slot. If it times out waiting for the game, right-click the pane in the manager window to open `latest.log`, or check [Troubleshooting](https://levimc.org/BeDD/guide/troubleshooting.html).

## 5. Write the bedboo test script

Create a workspace package inside your `bedboo` repository so the test script can import `bedboo`:

1. Create the folder `packages/my-mod-test` inside your `bedboo` repository.
2. Create `packages/my-mod-test/package.json`:

   ![The file packages/my-mod-test/package.json in Visual Studio Code: name "my-mod-test", private true, and dependency "bedboo": "workspace:*".](./images/en/test-a-mod-with-bedd-05-package.svg)

   ```json
   {
     "name": "my-mod-test",
     "private": true,
     "dependencies": {
       "bedboo": "workspace:*"
     }
   }
   ```

3. Run `pnpm install` in the root of your `bedboo` repository. It should finish without errors.

   ![A dark terminal running zsh on Linux or macOS in ~/bedboo after pnpm install with the new package: "Scope: all 5 workspace projects", a WARN about 14 deprecated subdependencies, "Already up to date", and "Done in 1.9s using pnpm v12.14.0".](./images/en/test-a-mod-with-bedd-06-install.svg)

4. Create `packages/my-mod-test/test.js`:

   ![The first lines of packages/my-mod-test/test.js in Visual Studio Code: require('bedboo'), the arguments url, token, worldName and version, and the constants TEST_MESSAGE = 'hello from test', EXPECTED_TEXT = 'hello from test' and TIMEOUT_MS = 30000 under the comment "Replace these with a command or message your mod responds to and the text you expect back."](./images/en/test-a-mod-with-bedd-07-test.svg)

   ```js
   const bedboo = require('bedboo')

   const [url, token, worldName, version] = process.argv.slice(2)
   if (!url || !token || !worldName) {
     console.error('Usage: node test.js <url> <token> <worldName> [version]')
     process.exit(2)
   }

   // Replace these with a command or message your mod responds to and the text you expect back.
   const TEST_MESSAGE = 'hello from test'
   const EXPECTED_TEXT = 'hello from test'
   const TIMEOUT_MS = 30000

   async function openControl(wsUrl, wsToken) {
     const ws = new WebSocket(`${wsUrl}?token=${wsToken}`)
     const waiting = new Map()
     let nextId = 1

     ws.onmessage = (event) => {
       if (typeof event.data !== 'string') return
       const reply = JSON.parse(event.data)
       waiting.get(reply.id)?.(reply)
       waiting.delete(reply.id)
     }

     await new Promise((resolve, reject) => {
       ws.onopen = resolve
       ws.onerror = reject
     })

     const call = (op, fields = {}) =>
       new Promise((resolve, reject) => {
         const id = nextId++
         waiting.set(id, (r) => (r.ok ? resolve(r) : reject(new Error(`${op}: ${r.error}`))))
         ws.send(JSON.stringify({ id, op, ...fields }))
       })

     return { ws, call }
   }

   async function clickControl(call, label, timeoutMs = 30000) {
     const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
     const pattern = new RegExp(`"[^"]*${escaped}[^"]*"\\s+\\[(e\\d+)\\]`, 'i')
     const deadline = Date.now() + timeoutMs

     while (Date.now() < deadline) {
       const { view } = await call('ui')
       const match = view.match(pattern)
       if (match) {
         await call('ui', { action: 'click', ref: match[1] })
         return
       }
       await new Promise((resolve) => setTimeout(resolve, 500))
     }

     throw new Error(`Timed out waiting for control "${label}"`)
   }

   async function enterSingleplayerWorld(wsUrl, wsToken, name) {
     const { ws, call } = await openControl(wsUrl, wsToken)
     try {
       const status = await call('join')
       if (status.connection === 'none') {
         await clickControl(call, 'Play')
         await clickControl(call, name)

         const deadline = Date.now() + 60000
         while (Date.now() < deadline) {
           const current = await call('join')
           if (current.connection === 'local') return
           await new Promise((resolve) => setTimeout(resolve, 500))
         }
         throw new Error('Timed out waiting for the singleplayer world to load')
       }
     } finally {
       ws.close()
     }
   }

   async function main() {
     await enterSingleplayerWorld(url, token, worldName)

     const options = {
       transport: 'bedd',
       bedd: { url, token }
     }
     if (version) options.version = version

     const bot = bedboo.createBot(options)

     await new Promise((resolve, reject) => {
       const timer = setTimeout(() => {
         bot.end()
         reject(new Error(`Timed out waiting for "${EXPECTED_TEXT}"`))
       }, TIMEOUT_MS)

       const finish = (err) => {
         clearTimeout(timer)
         bot.end()
         if (err) reject(err)
         else resolve()
       }

       bot.once('error', (err) => finish(err))

       bot.once('spawn', () => {
         console.log(`spawned at ${bot.entity.position}`)

         bot.on('messagestr', (message) => {
           if (message.includes(EXPECTED_TEXT)) {
             console.log(`PASS: received "${message}"`)
             finish()
           }
         })

         bot.chat(TEST_MESSAGE)
       })
     })
   }

   main().catch((err) => {
     console.error(`FAIL: ${err.message}`)
     process.exit(1)
   })
   ```

How it works:

- `enterSingleplayerWorld` connects to Be.D.D.'s WebSocket, checks `(await call('join')).connection`, clicks **Play** and your test world by its label in `ui`, and waits until `connection` becomes `'local'`.
- `bedboo.createBot({ transport: 'bedd', bedd: { url, token } })` attaches directly to that game instance using the exact `url` and `token` returned by `launch`. Everything bedboo needs (`tap`, `tapLoopback`, `allowSend`, `gameHooks`, `ui`) is enabled by default in Be.D.D. 0.4.0 and newer.
- Once `spawn` fires, the script sends `TEST_MESSAGE` with `bot.chat(...)` and waits for `EXPECTED_TEXT` on `messagestr`. Replace that check with whatever your mod does—a command reply, a block change, an entity, or an inventory change.

::: tip Testing against a local dedicated server
If your mod runs against a dedicated server instead of a singleplayer world, you can skip `enterSingleplayerWorld` and pass `host` and `port` directly to `bedboo.createBot`. bedboo will use Be.D.D.'s `join` op to make the client join the server automatically. See [Modes](https://levimc.org/BeDD/guide/modes.html) and [Be.D.D. transport](https://levimc.org/bedboo/guide/bedd.html).
:::

## 6. Run the test

From the root of your `bedboo` repository, run the test script against the running game from step 4 (replace `<world name>` with the display name of your test world):

```powershell
node packages/my-mod-test/test.js $game.url $game.token "<world name>"
$LASTEXITCODE
```

If your game is on a different protocol family than bedboo's default, pass its protocol family as a fourth argument (see [Supported versions](https://levimc.org/bedboo/reference/versions/)).

In the manager window, you should see the game press **Play**, load your test world, and send the chat message. Your terminal should print `spawned at …`, `PASS: received "…"`, and `0` for `$LASTEXITCODE`.

![Windows Terminal running Windows PowerShell in C:\Users\you\bedboo after node packages/my-mod-test/test.js $game.url $game.token "Mod Test": it prints "spawned at (4.5, 64, -2.5)" and "PASS: received \"<Steve> hello from test\"", and $LASTEXITCODE is 0.](./images/en/test-a-mod-with-bedd-08-run.svg)

If the test fails:

- `Timed out waiting for control`: the world's display name did not match, or your menu needs an extra click. Print `view` from `call('ui')` and see [UI tree](https://levimc.org/BeDD/reference/ui.html).
- `ERR_BEDD_CONNECT`: verify `$game.url` and `$game.token` came from the current launch (a new token is generated on every start) and the game is still listed by `BeDD.exe ps`.
- `ERR_BEDD_PROTOCOL` or `ERR_BEDD_HELLO`: confirm Be.D.D. is 0.4.0 or newer and pass the matching protocol family as the fourth argument.
- `busy`: another script already holds the game's tap subscription; close it and retry.

## 7. Stop the game

Always identify and stop your game by its PID rather than by the `Minecraft.Windows` process name, so you never close another slot:

```powershell
BeDD.exe stop --pid $game.pid
```

You should see `stopped <instance> (pid …)` and the game disappears from the manager window and `BeDD.exe ps`.

![Windows Terminal running Windows PowerShell in C:\Users\you after BeDD.exe stop --pid $game.pid: it prints "stopped 1.26.60.05-2 (pid 12345)".](./images/en/test-a-mod-with-bedd-09-stop.svg)

If `stop` exits with code `4` (not found), the game already closed—check `latest.log` in `$game.instanceDir` to see why.

## 8. Put it in one PowerShell script

Combine all steps into a single runner script, `run-mod-test.ps1`, that always stops the game in a `finally` block and propagates the test's exit code:

![The end of run-mod-test.ps1 in Visual Studio Code: step 5 runs the test script with node and keeps its exit code, catch sets the exit code to 1, finally always stops the game with BeDD.exe stop --pid $game.pid, and the script exits with the test's exit code.](./images/en/test-a-mod-with-bedd-10-script.svg)

```powershell
param(
    [Parameter(Mandatory)] [string]$Instance,
    [Parameter(Mandatory)] [string]$ModPath,
    [Parameter(Mandatory)] [string]$WorldBackup,
    [Parameter(Mandatory)] [string]$WorldsDir,
    [Parameter(Mandatory)] [string]$WorldName,
    [Parameter(Mandatory)] [string]$BedbooDir,
    [int]$Slot = 2,
    [string]$Label = "my-mod",
    [string]$Version = ""
)

$ErrorActionPreference = "Stop"
$game = $null
$exitCode = 1

try {
    # 1. Ensure the slot clone exists and resolve its folder
    $instanceDir = BeDD.exe instance path $Instance 2>$null
    if ($LASTEXITCODE -ne 0) {
        BeDD.exe instance clone --slot $Slot
        if ($LASTEXITCODE -ne 0) { throw "instance clone failed (exit $LASTEXITCODE)" }
        $instanceDir = BeDD.exe instance path $Instance
        if ($LASTEXITCODE -ne 0) { throw "instance path failed (exit $LASTEXITCODE)" }
    }
    $instanceDir = $instanceDir.Trim()

    # 2. Copy the built mod into the clone
    $modName = Split-Path -Leaf $ModPath
    $destMod = Join-Path $instanceDir "mods\$modName"
    if (Test-Path $destMod) { Remove-Item -Recurse -Force $destMod }
    Copy-Item -Recurse -Force $ModPath $destMod

    # 3. Restore the test world and switch it to singleplayer
    $worldFolder = Split-Path -Leaf $WorldBackup
    $destWorld = Join-Path $WorldsDir $worldFolder
    if (Test-Path $destWorld) { Remove-Item -Recurse -Force $destWorld }
    Copy-Item -Recurse -Force $WorldBackup $destWorld

    BeDD.exe world singleplayer $Instance $worldFolder
    if ($LASTEXITCODE -ne 0) { throw "world singleplayer failed (exit $LASTEXITCODE)" }

    # 4. Launch the game in the background
    $launchJson = BeDD.exe launch --slot $Slot --label $Label --json
    if ($LASTEXITCODE -ne 0) { throw "launch failed (exit $LASTEXITCODE)" }
    $game = $launchJson | ConvertFrom-Json

    # 5. Run the bedboo test script
    $nodeArgs = @(
        (Join-Path $BedbooDir "packages\my-mod-test\test.js"),
        $game.url,
        $game.token,
        $WorldName
    )
    if ($Version) { $nodeArgs += $Version }

    & node @nodeArgs
    $exitCode = $LASTEXITCODE
} catch {
    Write-Error $_
    $exitCode = 1
} finally {
    # 6. Always stop the game
    if ($game -and $game.pid) {
        BeDD.exe stop --pid $game.pid | Out-Null
    }
}

exit $exitCode
```

Run the whole test from start to finish:

```powershell
.\run-mod-test.ps1 `
    -Instance "<instance>" `
    -ModPath "path\to\your-mod" `
    -WorldBackup "path\to\clean-world-folder" `
    -WorldsDir "path\to\clone-worlds-folder" `
    -WorldName "<world name>" `
    -BedbooDir "path\to\bedboo"
$LASTEXITCODE
```

You should see the game start, run the test, print `PASS: …`, stop cleanly, and return `0`. To verify failure handling, change `EXPECTED_TEXT` in `test.js` to a string that will never appear and run `run-mod-test.ps1` again: it should print `FAIL: …`, still stop the game, and return `1`.

![Windows Terminal running Windows PowerShell in C:\Users\you after .\run-mod-test.ps1 with -Instance "1.26.60.05-2", -ModPath, -WorldBackup, -WorldsDir, -WorldName "Mod Test" and -BedbooDir: the world's multiplayer settings are cleared, followed by "spawned at (4.5, 64, -2.5)", "PASS: received \"<Steve> hello from test\"" and "stopped 1.26.60.05-2 (pid 12345)", and $LASTEXITCODE is 0.](./images/en/test-a-mod-with-bedd-11-run-script.svg)

::: tip Running headless in CI
A game with no manager window attached closes itself after 30 seconds by default. For headless CI runs, set `manager=false` in Be.D.D.'s config (see [Configuration](https://levimc.org/BeDD/guide/configuration.html)) so the game stays hidden until `BeDD.exe stop --pid` closes it. Give each parallel job its own `-Slot` so runs never share a clone or world.
:::

## What you have now

- A dedicated Be.D.D. clone in slot 2 that keeps your test mod and test world isolated from your base game.
- A bedboo test script using `transport: 'bedd'` that attaches to a specific game by `url` and `token` and checks real client behavior.
- A single PowerShell runner (`run-mod-test.ps1`) that prepares the clone and world, launches the game, runs the test, always stops the game by PID, and reports pass or fail through its exit code.

## Next steps

- Review the basics of Be.D.D. slots, WebSocket requests, and screenshots: [Drive the game client with Be.D.D.](./bedd.md).
- See every bedboo API supported on a real client, screen helpers, and `sendAllow`: [Be.D.D. transport](https://levimc.org/bedboo/guide/bedd.html).
- Learn when to use bedboo, the UI tree, or simulated input: [Operation modes](https://levimc.org/BeDD/guide/operation-modes.html).
- Run parallel tests across multiple slots and use the manager window: [Several games](https://levimc.org/BeDD/guide/several-games.html).
- Test a client mod together with a dedicated server: [Modes](https://levimc.org/BeDD/guide/modes.html).
- Look up every WebSocket op and UI selector detail: [WebSocket API](https://levimc.org/BeDD/reference/websocket.html) and [UI tree](https://levimc.org/BeDD/reference/ui.html).
- Full Be.D.D. and bedboo documentation: [Be.D.D. docs](https://levimc.org/BeDD/) and [bedboo API](https://levimc.org/bedboo/reference/api.html).
