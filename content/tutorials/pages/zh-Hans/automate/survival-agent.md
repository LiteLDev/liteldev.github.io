# 运行生存智能体

完成本教程后，你将在自己的基岩版专用服务器上运行 `@bedboo/agent`，观看它在生存模式中从木制与石制工具一路发展到铁器、5×5 房屋和深层矿石，并在停止后获得一份完整的运行报告。`@bedboo/agent` 是基于 bedboo 构建的脚本驱动（无大语言模型）生存智能体，通过公开的 [mineflayer](https://github.com/PrismarineJS/mineflayer) API 及生态插件（`mineflayer-pathfinder`、`-collectblock`、`-tool`、`-armor-manager`、`-auto-eat`、`-pvp`）进行游玩，以普通离线玩家身份加入服务器，不需要管理员权限，也不使用任何命令。

## 你需要准备

- 一个运行在电脑或局域网上的基岩版专用服务器（BDS），开启生存模式世界，且版本为 bedboo 支持的版本（参见[支持的版本](https://levimc.org/zh-Hans/bedboo/reference/versions/)）。直接使用[开你的第一个服务器](../server/first-server.md)中的服务器即可。
- [Node.js](https://nodejs.org/) **24** 或更高版本，以及 [Git](https://git-scm.com)，运行在配备 **x64** 处理器的 Windows、Linux 或 macOS 上（默认的 RakNet 传输层没有 ARM 构建）。
- Minecraft 基岩版，如果你想加入服务器并在游戏内观看智能体游玩。没有它也可以运行智能体并通过日志跟踪进度。

在终端中检查 Node.js 版本：

```bash
node -v
```

输出应为 `v24` 或更高版本。

## 1. 获取 bedboo

bedboo 尚未发布到 npm。它通过 pnpm 补丁修复了几个依赖，而这些补丁仅在自身的工作区内生效，因此需要克隆它的仓库并在其中运行。如果你已经在[你的第一个 bedboo 机器人](./first-bedboo-bot.md)中配置好仓库，可直接跳到第 2 步。

```bash
git clone https://github.com/LiteLDev/bedboo
cd bedboo
corepack enable
pnpm install
```

`corepack enable` 会启用仓库所需的准确 pnpm 版本。`pnpm install` 执行完成后应列出已安装的包且没有报错。

在仓库根目录下，检查工作区是否正常：

```bash
node -e "console.log(typeof require('bedboo').createBot)"
```

输出应为 `function`。

![在 ~/bedboo 中运行 node -e "console.log(typeof require('bedboo').createBot)" 后的深色 zsh 终端：输出“function”。](../../automate/images/zh-Hans/survival-agent-01-check.svg)

::: details 找不到 `corepack` 或没有权限
Node.js 25 及更高版本不再内置 corepack。请使用 `npm install -g corepack` 安装，然后重新运行 `corepack enable`。在 Windows 上，如果 Node.js 安装在 `C:\Program Files`，请以管理员身份打开终端并运行一次 `corepack enable`。更多详情请参阅[安装 bedboo](https://levimc.org/zh-Hans/bedboo/install)。
:::

## 2. 为智能体建一个包

在 `bedboo` 仓库中创建一个工作区包，以便你的脚本加载 `@bedboo/agent`。

1. 在仓库中创建 `packages/my-agent` 文件夹。
2. 在其中创建 `package.json`：

   ![Visual Studio Code 中的 packages/my-agent/package.json 文件：name 为 "my-agent"，private 为 true，dependencies 包含 "bedboo": "workspace:*" 和 "@bedboo/agent": "workspace:*"。](../../automate/images/zh-Hans/survival-agent-02-package.svg)

   ```json
   {
     "name": "my-agent",
     "private": true,
     "dependencies": {
       "bedboo": "workspace:*",
       "@bedboo/agent": "workspace:*"
     }
   }
   ```

3. 回到仓库根目录，再次运行 `pnpm install`。

此时应无报错地输出 `Scope: all 5 workspace projects`，随后显示 `Already up to date`。如果 `pnpm install` 未识别到 `my-agent`，请检查该文件夹是否直接位于 `packages/` 下，以及 `package.json` 是否为合法的 JSON。

![加入新包后在 ~/bedboo 中运行 pnpm install 的深色 zsh 终端：显示“Scope: all 5 workspace projects”、一条关于 14 个已弃用子依赖的 WARN、“Already up to date”以及“Done in 1.6s using pnpm v12.14.0”，没有报错。](../../automate/images/zh-Hans/survival-agent-03-install.svg)

## 3. 准备服务器

智能体通过 RakNet 以普通离线玩家身份加入并正常游玩生存模式，不需要管理员权限，也不需要开启作弊。请按以下方式配置服务器以便连接：

1. 停止服务器。
2. 打开服务器文件夹中的 `server.properties`，修改以下设置：

   ![Visual Studio Code 中的 server.properties（D:\servers\survival）：设置了 transport=raknet、online-mode=false、allow-list=false 和 server-port=19132。](../../automate/images/zh-Hans/survival-agent-04-properties.svg)

   ```properties
   transport=raknet
   online-mode=false
   allow-list=false
   server-port=19132
   ```

   | 设置 | 原因 |
   | --- | --- |
   | `transport=raknet` | BDS 1.26.51 及更高版本默认使用 NetherNet；bedboo 若未另行指定，则通过 RakNet 连接。 |
   | `online-mode=false` | 智能体作为离线玩家加入，没有 Xbox Live 身份。 |
   | `allow-list=false` | 关闭白名单，否则需要将 `Agent`（或你设置的 `username`）加入 `allowlist.json`。 |
   | `server-port=19132` | 与下方脚本中使用的默认端口一致。 |

3. 启动服务器，等待出现 `Server started.`。记下启动时输出的游戏版本，以备需要传递给机器人时使用。

   ![Windows Terminal（Windows PowerShell）在 D:\servers\survival 中运行 lip run：服务器输出显示“Starting Server”、“Version: 1.26.60.6”、LeviLamina 26.60.13 加载模组、端口 19132 和 19133，最后是“Server started.”。](../../automate/images/zh-Hans/survival-agent-05-server.svg)

::: warning 离线服务器请保持私有
设为 `online-mode=false` 后，任何人都能以任意名字加入服务器。请仅在私有网络中运行此类服务器；或者保持 `online-mode=true`，并通过 `botOptions` 传入 Microsoft 账号设置（详见 [API](https://levimc.org/zh-Hans/bedboo/reference/api.html)）。
:::

`Server started.` 之后紧接着输出的 `TRANSPORT TYPE ERROR … not set to NetherNet` 无须担心：这只是 BDS 提醒原版客户端将来可能需要 NetherNet，RakNet 客户端仍可正常连接。

## 4. 编写智能体脚本

创建 `packages/my-agent/index.js`，写入 `@bedboo/agent` 指南中的快速入门流程，并将其包裹在 `async` 函数中以便 Node.js 直接执行 `await` 调用：

![Visual Studio Code 中的 packages/my-agent/index.js：async main() 创建 Agent（主机 127.0.0.1、端口 19132、用户名 Agent、日志输出到 console.log），依次运行 obtain iron_pickaxe、build house5x5、mine diamond 和 emerald，写入 report.json 后停止。](../../automate/images/zh-Hans/survival-agent-06-script.svg)

```js
const { Agent } = require('@bedboo/agent')

async function main() {
  const agent = await Agent.create({ host: '127.0.0.1', port: 19132, username: 'Agent', log: console.log })
  await agent.run('obtain', { item: 'iron_pickaxe' }) // 木头、石头、熔炉、铁……无论需要什么
  await agent.run('build', { blueprint: 'house5x5' }) // 获取材料并逐格校验
  await agent.run('mine', { all: [{ item: 'diamond' }, { item: 'emerald' }] })
  agent.writeReport('report.json') // 任务、耗时、死亡、战斗、事件日志
  await agent.stop()
}

main()
```

每一步调用的作用：

- `Agent.create(...)` 以 `Agent` 身份连接到 `127.0.0.1:19132` 上的服务器，并通过 `log: console.log` 在终端输出进度日志。
- `agent.run('obtain', { item: 'iron_pickaxe' })` 按成本递归规划，依次采集木头、合成石制工具、制作熔炉、挖铁矿、冶炼铁锭并合成铁镐。
- `agent.run('build', { blueprint: 'house5x5' })` 收集所需材料，在智能体附近建造 5×5 房屋，逐格校验并在有误时进行修复。
- `agent.run('mine', { all: [{ item: 'diamond' }, { item: 'emerald' }] })` 向下挖掘竖井寻找深层矿石，在未加载目标生物群系时向合适的生物群系探索。
- `agent.writeReport('report.json')` 将任务、耗时、死亡、战斗与事件日志保存到 `report.json`。
- `agent.stop()` 正常断开智能体连接。

## 5. 运行并观察智能体

在 `bedboo` 仓库根目录下启动智能体：

```bash
node packages/my-agent/index.js
```

几秒钟内，终端会陆续输出日志，显示智能体进入世界并开始执行第一个任务。在服务器控制台输入 `list`，应能看到 `Agent` 在线。

![在 ~/bedboo 的终端（zsh）中运行 node packages/my-agent/index.js：带启动后秒数的代理日志显示“start”（用户名 Agent、位置和生存模式）、obtain（iron_pickaxe）的“task-start”、它的计划、oak_log 的“mine”日志、新计划，以及 oak_planks 的“craft”日志。](../../automate/images/zh-Hans/survival-agent-07-run.svg)

如果想在游戏内观看它游玩，打开 Minecraft 基岩版并加入你的服务器（在同一台电脑上时，地址填 `127.0.0.1`，端口填 `19132`）。在它从木制工具发展到石制工具、铁器、房屋和深层矿石的过程中，后台安全行为会自动运行：

- 对攻击它的敌对生物进行反击或逃跑。
- 脱离熔岩并向上游动换气。
- 通过 `mineflayer-auto-eat` 自动进食。
- 使用随身携带的床睡觉度过夜晚。
- 死亡后返回捡回掉落物。

::: details 智能体进不来
| 现象 | 原因 |
| --- | --- |
| `Connect timed out` | 主机或端口有误、服务器的 `transport` 未设为 `raknet`，或防火墙拦截了 UDP 流量。 |
| 加入后立即被 `kicked` | 开启了 `allow-list=true` 但未将 `Agent` 加入 `allowlist.json`，或者开启了 `online-mode=true`。踢出提示会说明具体原因。 |
| 提示客户端或服务器版本过旧而被踢出 | 服务器版本与 bedboo 默认协议族不一致。请在 `Agent.create` 中通过 `botOptions` 传入服务器的游戏版本（参见[支持的版本](https://levimc.org/zh-Hans/bedboo/reference/versions/)和 [API](https://levimc.org/zh-Hans/bedboo/reference/api.html)）。 |
| RakNet 后端加载失败 | 处理器不是 x64 架构，或者在 bedboo 工作区之外安装了依赖。 |
:::

## 6. 停止智能体并查看报告

三个任务全部完成后，脚本会在仓库根目录写入 `report.json`，并调用 `await agent.stop()` 断开连接。此时进程会退出，仓库根目录会出现 `report.json`，其中记录了本次运行的任务、耗时、死亡、战斗与事件日志。

![Visual Studio Code 中的 report.json：本次运行的报告，包含 username、startedAt、position、health、food、inventory、tasks（每项有 name、skill、args、attempts、ok 和 timings）、deaths、interventions 和 events。](../../automate/images/zh-Hans/survival-agent-08-report.svg)

如果想在运行中途提前停止智能体，可在终端中按 `Ctrl+C`。在你自己的脚本中，随时调用 `await agent.stop()` 即可正常断开连接。

## 7. 自定义选项、事件和技能

你可以调整智能体的行为、实时监听事件，或运行不同的生存任务。

**监听实时事件**：使用 `agent.on('event', e)` 实时接收 `{ t, type, … }` 事件对象（`task-start`、`mine`、`craft`、`smelt`、`place`、`safety`、`death`、`log` 等）：

```js
agent.on('event', (e) => console.log(e.type, e))
```

再次运行脚本时，你会看到每条结构化事件在发生时实时输出。

![在 ~/bedboo 的终端（zsh）中运行加上 agent.on('event', …) 的 node packages/my-agent/index.js：每条日志后都有 console.log 输出的事件对象本身，先是 start，接着是 task-start、log 和 mine。](../../automate/images/zh-Hans/survival-agent-09-events.svg)

**运行单个任务或场景：**

- `agent.run(skill, args, { timeout, retries })` 将单个技能作为一项任务运行。
- `agent.runScenario({ name, steps, timeout, verify })` 按顺序执行多个步骤，在首次失败时停止并返回报告。

**配置 `Agent.create(opts)`：**

| 选项 | 作用 |
| --- | --- |
| `host`、`port`、`username` | 服务器地址、端口和玩家名（默认为 `Agent`）。 |
| `bot`、`botOptions` | 挂载到已进入世界的现有机器人，或传入额外的 `createBot` 选项（如服务器 `version` 或身份验证方式）。 |
| `safety` | 启用（`true`）、通过选项对象配置或禁用（`false`）后台安全行为。 |
| `autoEat`、`keepFed` | 自动进食；`keepFed` 会在饥饿时于任务间隙外出觅食。 |
| `recoverItems` | 死亡后返回捡回掉落物。 |
| `rest`、`shelter` | `rest`（默认为 `true`）会使用随身携带的床睡觉度过夜晚；`shelter`（默认为 `false`）在没有床或护甲时会躲在房屋或封闭地洞中熬过夜晚。 |
| `maxEvents`、`watchdogInterval` | 报告中保留的最大事件数（默认为 `5000`），以及卡住检测的时间间隔毫秒数（默认为 `5000`）。 |
| `log`、`skills` | 日志行输出回调函数，以及自定义技能注册表。 |

**内置技能**（每个技能都是 `async (bot, args) => result` 形式，其中 `args.signal` 为运行器的 `AbortSignal`，且绝不发送任何命令）：

| 技能 | 作用 |
| --- | --- |
| `obtain` | 通过任意方式获取 `count` × `item`：按成本递归规划合成、冶炼、挖矿、采集或狩猎。 |
| `mine` | 挖掘矿石与石头：向下挖掘竖井寻找深层矿石，未加载目标生物群系时向合适的生物群系探索。 |
| `gather` | 收集地表方块：原木（`item: 'log'` 表示任意原木）、沙子、沙砾等。 |
| `craft` | 在 2×2 合成格或工作台（放置后回收）中使用 `bot.recipesFor` / `bot.craft` 进行合成。 |
| `smelt` | 使用 `bot.openFurnace` 冶炼；熔炉会在放置后回收。 |
| `build` | 在机器人附近按蓝图建造，逐格校验并修复错误之处。 |
| `navigate` | 运行寻路器，支持重新规划、远距离分段导航与脱困。 |
| `explore` | 呈螺旋形探索行走，直到加载目标方块或生物群系。 |
| `surface`、`descend`、`escape` | 走出矿洞、安全向下挖掘竖井，或执行兜底脱困。 |
| `food`、`hunt`、`fish` | 通过狩猎被动生物并烤肉或钓鱼来维持饱食度。 |
| `rest` | 使用随身携带的床睡觉度过夜晚，或寻找掩体避夜。 |
| `combat`、`portal`、`nether`、`end` | 处理战斗、传送门以及其他维度。 |

有关技能、obtain 规划器、安全行为及蓝图格式的完整说明，请参阅 [`@bedboo/agent` README](https://github.com/LiteLDev/bedboo/tree/main/packages/agent#readme)。

## 你现在有了什么

- 带有你自己的 `packages/my-agent` 包的 `bedboo` 工作区。
- 一个配置好的基岩版专用服务器，允许 `@bedboo/agent` 加入并正常游玩生存模式。
- 一个可运行的生存智能体脚本，能够收集工具、建造 5×5 房屋、挖掘矿石、写入 `report.json` 并正常停止。

## 下一步

- 使用 bedboo 和 `mineflayer-pathfinder` 从零编写自定义机器人：[你的第一个 bedboo 机器人](./first-bedboo-bot.md)。
- 针对真实游戏客户端自动化测试模组：[自动测试你的模组](./test-a-mod-with-bedd.md)。
- 阅读生存智能体参考文档：[生存智能体](https://levimc.org/zh-Hans/bedboo/guide/agent.html)与 [`@bedboo/agent` README](https://github.com/LiteLDev/bedboo/tree/main/packages/agent#readme)。
- 了解 `createBot` 选项、NetherNet 和 Microsoft 账号：[API](https://levimc.org/zh-Hans/bedboo/reference/api.html)。
- 查看可在基岩版上使用的其他 mineflayer 插件：[生态插件](https://levimc.org/zh-Hans/bedboo/guide/plugins.html)。
- 查看兼容的服务器版本与服务器行为：[支持的版本](https://levimc.org/zh-Hans/bedboo/reference/versions/)与 [BDS 备忘](https://levimc.org/zh-Hans/bedboo/reference/bds.html)。
- 了解更多关于 bedboo 的内容：[bedboo](https://levimc.org/zh-Hans/bedboo/)。
