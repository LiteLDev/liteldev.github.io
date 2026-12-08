# 用 Be.D.D. 测试模组

完成本教程后，你将得到一个完整的 PowerShell 脚本：它可以克隆 Be.D.D. 实例、安装你的 LeviLamina 客户端模组、恢复单人测试世界、在后台启动 Minecraft 基岩版、通过 bedboo 脚本驱动游戏以验证模组行为、停止游戏，并在测试通过时以退出码 `0` 退出，失败时返回非零退出码。全程无须手动操作游戏窗口，测试运行期间你仍可正常使用电脑。

::: warning 需要 Be.D.D. 0.4.0 或更高版本
bedboo 的 `bedd` 传输方式需要 Windows（x64）上的 Be.D.D. 0.4.0 或更高版本。更早版本的 Be.D.D. 使用命名管道，不受支持。
:::

## 你需要准备

- 一台 Windows 10 或 11（x64）电脑，已安装 Be.D.D. 0.4.0 或更高版本，并通过 LeviLauncher 配置好基础游戏。如果尚未完成，请先阅读[用 Be.D.D. 驱动游戏客户端](./bedd.md)。
- Node.js 24 或更高版本，以及本地的 `bedboo` 仓库工作区。如果尚未配置 bedboo，请先完成[你的第一个 bedboo 机器人](./first-bedboo-bot.md)的第 1 步。
- 一个已构建好、可直接复制到 `mods\` 文件夹中的 LeviLamina 客户端模组文件夹。如果你需要一个用于试验的模组，可以参考[你的第一个模组](../develop/first-mod.md)构建一个。
- 一份保存在磁盘上的干净的单人测试世界文件夹备份，以确保每次测试都从相同的世界状态开始。

## 1. 克隆测试实例

每个 Be.D.D. 槽位都对应一个名为 `<game version>-<slot>` 的独立副本，拥有各自的 `mods\`、世界、选项和日志。使用专用槽位可以将测试模组与其他运行环境隔离开，同时绝不会修改基础游戏。

在槽位 2 创建一个副本：

```powershell
BeDD.exe instance clone --slot 2
```

查看该副本的文件夹路径（将 `<instance>` 替换为你的副本名称 `<game version>-2`，其中的游戏版本可通过 `BeDD.exe version` 查看）：

```powershell
BeDD.exe instance path <instance>
```

你应该会看到位于 `%LOCALAPPDATA%\BeDD\instances\<instance>` 下的副本文件夹路径。

![Windows Terminal（Windows PowerShell）在 C:\Users\you 中运行 BeDD.exe instance clone --slot 2 和 BeDD.exe instance path 1.26.60.05-2：从基础实例 1.26.60.05 克隆出 1.26.60.05-2（LeviLamina 26.60.7，状态为 mod-missing），并输出路径 C:\Users\you\AppData\Local\BeDD\instances\1.26.60.05-2。](../../automate/images/zh-Hans/test-a-mod-with-bedd-01-clone.svg)

如果系统提示无法识别 `BeDD.exe`，请重新打开一个终端，或检查 `%LOCALAPPDATA%\Programs\BeDD` 是否已添加到 `PATH` 中。如果 `instance clone` 以退出码 `4`（未找到）失败，请按照[用 Be.D.D. 驱动游戏客户端](./bedd.md)的第 2 步，在 LeviLauncher 中安装带有 LeviLamina 的对应 Minecraft GDK 版本。

## 2. 将模组添加到副本

将你构建好的模组文件夹复制到副本的 `mods\` 目录中：

```powershell
$instance = "<instance>"
$instanceDir = BeDD.exe instance path $instance
Copy-Item -Recurse -Force "path\to\your-mod" "$instanceDir\mods\"
```

此时你应该能在 `$instanceDir\mods\` 中看到你的模组文件夹。

![Windows Terminal（Windows PowerShell）在 C:\Users\you 中将 D:\my-mod\bin\my-mod 复制到克隆实例 1.26.60.05-2 的 mods 文件夹：Get-ChildItem 列出了 CrashLogger、LeviLamina 和 my-mod。](../../automate/images/zh-Hans/test-a-mod-with-bedd-02-copy.svg)

如果 `Copy-Item` 失败，请确认 `$instanceDir` 不为空（若 `BeDD.exe instance path` 以退出码 `4` 退出，请重新核对第 1 步中的实例名称），并检查已构建模组文件夹的路径是否正确。

## 3. 恢复并准备测试世界

将干净的测试世界备份文件夹复制到副本的世界目录中（覆盖之前的旧副本，确保测试从干净状态开始），然后将该世界标记为单人模式：

```powershell
BeDD.exe world singleplayer <instance> <world>
```

将 `<instance>` 替换为你的副本名称，将 `<world>` 替换为恢复后的世界文件夹名称。

所有 Be.D.D. 游戏实例共用同一个在线登录会话，因此同时运行启用了多人联机的世界会触发“Blaze”错误。`BeDD.exe world singleplayer` 会在启动前将恢复后的世界切换为单人模式。

该命令应以退出码 `0` 结束，且不输出 `error:` 行。如果以退出码 `4` 退出，请检查 `<instance>` 是否与你的副本名称一致，以及 `<world>` 是否与该副本内恢复的世界文件夹名称匹配。

![Windows Terminal（Windows PowerShell）在 C:\Users\you 中运行 BeDD.exe world singleplayer 1.26.60.05-2 kJsYZ3w5AQA=：输出已清除 MultiplayerGame、MultiplayerGameIntent、LANBroadcast、LANBroadcastIntent、XBLBroadcastIntent 和 PlatformBroadcastIntent，随后 $LASTEXITCODE 为 0。](../../automate/images/zh-Hans/test-a-mod-with-bedd-03-world.svg)

## 4. 在后台启动游戏

在槽位 2 启动该副本，并指定标签和 JSON 输出：

```powershell
$game = BeDD.exe launch --slot 2 --label my-mod --json | ConvertFrom-Json
$game
```

`launch` 会确保副本中已安装 Be.D.D. 模组、在屏幕外启动游戏、打开管理器窗口、等待 WebSocket 就绪、打印一个 JSON 对象，随后命令退出而游戏继续在后台运行。

你应该会在终端中看到 `pid`、`instance`、`instanceDir`、`url`（`ws://127.0.0.1:<port>/v1`）、`token` 和 `label`，同时管理器窗口中会出现一个显示标题界面的 **my-mod** 窗格。

![Windows Terminal 在 C:\Users\you 中运行 Windows PowerShell，执行 $game = BeDD.exe launch --slot 2 --label my-mod --json | ConvertFrom-Json 并输出 $game：pid 12345、instance 1.26.60.05-2、instanceDir、url ws://127.0.0.1:53021/v1、一长串十六进制 token 以及 label my-mod。](../../automate/images/zh-Hans/test-a-mod-with-bedd-04-launch.svg)

如果 `launch` 以退出码 `5` 退出，说明槽位 2 已经在运行中——可以使用 `BeDD.exe ps` 列出运行中的游戏，并用 `BeDD.exe stop --pid <pid>` 停止旧实例，或者换用其他槽位。如果等待游戏启动超时，请在管理器窗口中右键点击该窗格以打开 `latest.log`，或查看[故障排查](https://levimc.org/zh-Hans/BeDD/guide/troubleshooting.html)。

## 5. 编写 bedboo 测试脚本

在 `bedboo` 仓库中创建一个工作区包，以便测试脚本导入 `bedboo`：

1. 在 `bedboo` 仓库中创建 `packages/my-mod-test` 文件夹。
2. 创建 `packages/my-mod-test/package.json`：

   ![Visual Studio Code 中的 packages/my-mod-test/package.json 文件：name 为 "my-mod-test"，private 为 true，依赖为 "bedboo": "workspace:*"。](../../automate/images/zh-Hans/test-a-mod-with-bedd-05-package.svg)

   ```json
   {
     "name": "my-mod-test",
     "private": true,
     "dependencies": {
       "bedboo": "workspace:*"
     }
   }
   ```

3. 在 `bedboo` 仓库根目录运行 `pnpm install`，应能顺利完成且不报错。

   ![Linux 或 macOS 上的深色终端（zsh），在 ~/bedboo 中加入新包后运行 pnpm install：显示“Scope: all 5 workspace projects”、一条关于 14 个已弃用子依赖的 WARN、“Already up to date”，以及“Done in 1.9s using pnpm v12.14.0”。](../../automate/images/zh-Hans/test-a-mod-with-bedd-06-install.svg)

4. 创建 `packages/my-mod-test/test.js`：

   ![Visual Studio Code 中 packages/my-mod-test/test.js 的开头几行：require('bedboo')，参数 url、token、worldName 和 version，以及注释“Replace these with a command or message your mod responds to and the text you expect back.”下面的常量 TEST_MESSAGE = 'hello from test'、EXPECTED_TEXT = 'hello from test' 和 TIMEOUT_MS = 30000。](../../automate/images/zh-Hans/test-a-mod-with-bedd-07-test.svg)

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

工作原理：

- `enterSingleplayerWorld` 会连接到 Be.D.D. 的 WebSocket，检查 `(await call('join')).connection`，通过 `ui` 中的标签依次点击 **Play** 和你的测试世界，并等待 `connection` 变为 `'local'`。
- `bedboo.createBot({ transport: 'bedd', bedd: { url, token } })` 使用 `launch` 返回的 `url` 和 `token` 直接附着到该游戏实例。bedboo 所需的全部能力（`tap`、`tapLoopback`、`allowSend`、`gameHooks`、`ui`）在 Be.D.D. 0.4.0 及更高版本中均已默认启用。
- `spawn` 触发后，脚本通过 `bot.chat(...)` 发送 `TEST_MESSAGE`，并在 `messagestr` 事件中等待 `EXPECTED_TEXT`。你可以将该检查替换为你的模组实际触发的行为——例如命令回复、方块变化、实体生成或物品栏变更。

::: tip 针对本地专用服务器进行测试
如果你的模组运行在专用服务器而非单人世界中，可以跳过 `enterSingleplayerWorld`，直接向 `bedboo.createBot` 传入 `host` 和 `port`。bedboo 会通过 Be.D.D. 的 `join` 操作让客户端自动加入服务器。详见[模式](https://levimc.org/zh-Hans/BeDD/guide/modes.html)和 [Be.D.D. 传输](https://levimc.org/zh-Hans/bedboo/guide/bedd.html)。
:::

## 6. 运行测试

在 `bedboo` 仓库根目录中，针对第 4 步启动的游戏运行测试脚本（将 `<world name>` 替换为你的测试世界的显示名称）：

```powershell
node packages/my-mod-test/test.js $game.url $game.token "<world name>"
$LASTEXITCODE
```

如果你的游戏使用的协议族与 bedboo 默认值不同，请将对应的协议族作为第四个参数传入（参见[支持的版本](https://levimc.org/zh-Hans/bedboo/reference/versions/)）。

在管理器窗口中，你应该会看到游戏点击 **Play**、加载测试世界并发送聊天消息。终端中应输出 `spawned at …`、`PASS: received "…"`，以及 `$LASTEXITCODE` 的值为 `0`。

![Windows Terminal 在 C:\Users\you\bedboo 中运行 Windows PowerShell，执行 node packages/my-mod-test/test.js $game.url $game.token "Mod Test" 后输出“spawned at (4.5, 64, -2.5)”和“PASS: received "<Steve> hello from test"”，随后的 $LASTEXITCODE 为 0。](../../automate/images/zh-Hans/test-a-mod-with-bedd-08-run.svg)

如果测试失败：

- `Timed out waiting for control`：世界的显示名称不匹配，或者菜单还需要多点击一步。请打印 `call('ui')` 返回的 `view`，并参阅 [UI 树](https://levimc.org/zh-Hans/BeDD/reference/ui.html)。
- `ERR_BEDD_CONNECT`：请确认 `$game.url` 和 `$game.token` 来自当前这一次启动（每次启动都会生成新的 token），并且 `BeDD.exe ps` 中仍列出该游戏。
- `ERR_BEDD_PROTOCOL` 或 `ERR_BEDD_HELLO`：请确认 Be.D.D. 为 0.4.0 或更高版本，并将匹配的协议族作为第四个参数传入。
- `busy`：已有另一个脚本占用了该游戏的 tap 订阅；请关闭它后重试。

## 7. 停止游戏

请始终按 PID 识别并停止游戏，而不是按 `Minecraft.Windows` 进程名来结束进程，以免误关其他槽位：

```powershell
BeDD.exe stop --pid $game.pid
```

你应该会看到 `stopped <instance> (pid …)`，同时该游戏会从管理器窗口和 `BeDD.exe ps` 列表中消失。

![Windows Terminal 在 C:\Users\you 中运行 Windows PowerShell，执行 BeDD.exe stop --pid $game.pid 后输出“stopped 1.26.60.05-2 (pid 12345)”。](../../automate/images/zh-Hans/test-a-mod-with-bedd-09-stop.svg)

如果 `stop` 以退出码 `4`（未找到）退出，说明游戏已经提前关闭——请查看 `$game.instanceDir` 中的 `latest.log` 以排查原因。

## 8. 整合为一个 PowerShell 脚本

将上述全部步骤整合到一个运行脚本 `run-mod-test.ps1` 中，在 `finally` 块内始终停止游戏，并将测试的退出码原样传出：

![Visual Studio Code 中 run-mod-test.ps1 的末尾：第 5 步用 node 运行测试脚本并保留其退出码，catch 将退出码设为 1，finally 始终用 BeDD.exe stop --pid $game.pid 停止游戏，脚本最后以测试的退出码退出。](../../automate/images/zh-Hans/test-a-mod-with-bedd-10-script.svg)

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

从头到尾运行完整测试：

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

你应该会看到游戏启动、执行测试、打印 `PASS: …`、干净地停止，并返回 `0`。要验证失败处理流程，可将 `test.js` 中的 `EXPECTED_TEXT` 改为一个永远不会出现的字符串，再重新运行 `run-mod-test.ps1`：它应该会打印 `FAIL: …`，依然会停止游戏，并返回 `1`。

![Windows Terminal 在 C:\Users\you 中运行 Windows PowerShell，带上 -Instance "1.26.60.05-2"、-ModPath、-WorldBackup、-WorldsDir、-WorldName "Mod Test" 和 -BedbooDir 执行 .\run-mod-test.ps1：清除世界的多人游戏设置后，依次输出“spawned at (4.5, 64, -2.5)”、“PASS: received "<Steve> hello from test"”和“stopped 1.26.60.05-2 (pid 12345)”，随后的 $LASTEXITCODE 为 0。](../../automate/images/zh-Hans/test-a-mod-with-bedd-11-run-script.svg)

::: tip 在 CI 中无头运行
默认情况下，没有附着管理器窗口的游戏会在 30 秒后自动关闭。在无头 CI 环境中运行时，请在 Be.D.D. 配置中设置 `manager=false`（参见[配置](https://levimc.org/zh-Hans/BeDD/guide/configuration.html)），使游戏保持隐藏直到由 `BeDD.exe stop --pid` 关闭。同时请为每个并行任务分配独立的 `-Slot`，避免不同运行之间共用副本或世界。
:::

## 你现在有了什么

- 位于槽位 2 的专用 Be.D.D. 副本，可将测试模组和测试世界与基础游戏完全隔离。
- 使用 `transport: 'bedd'` 的 bedboo 测试脚本，能通过 `url` 和 `token` 附着到指定游戏实例并检查真实的客户端行为。
- 一体化的 PowerShell 运行脚本（`run-mod-test.ps1`），负责准备副本和世界、启动游戏、运行测试、始终按 PID 停止游戏，并通过退出码报告测试通过或失败。

## 下一步

- 回顾 Be.D.D. 槽位、WebSocket 请求和截图的基础用法：[用 Be.D.D. 驱动游戏客户端](./bedd.md)。
- 查看真实客户端上支持的全部 bedboo API、界面辅助方法以及 `sendAllow`：[Be.D.D. 传输](https://levimc.org/zh-Hans/bedboo/guide/bedd.html)。
- 了解何时使用 bedboo、UI 树或模拟输入：[操作模式](https://levimc.org/zh-Hans/BeDD/guide/operation-modes.html)。
- 跨多个槽位并行运行测试并使用管理器窗口：[多开游戏](https://levimc.org/zh-Hans/BeDD/guide/several-games.html)。
- 将客户端模组与专用服务器一起测试：[模式](https://levimc.org/zh-Hans/BeDD/guide/modes.html)。
- 查阅全部 WebSocket 操作和 UI 选择器详情：[WebSocket API](https://levimc.org/zh-Hans/BeDD/reference/websocket.html) 和 [UI 树](https://levimc.org/zh-Hans/BeDD/reference/ui.html)。
- 完整的 Be.D.D. 与 bedboo 文档：[Be.D.D. 文档](https://levimc.org/zh-Hans/BeDD/)和 [bedboo API](https://levimc.org/zh-Hans/bedboo/reference/api.html)。
