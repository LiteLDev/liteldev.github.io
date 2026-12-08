# 安装并管理模组

学完这篇教程，你的服务器会运行两个模组：让服务器跑得更快的 LeviOptimize，以及运行脚本插件的 LegacyScriptEngine。你会在资源市场里找模组，用 `lip`（界面或命令）安装它们，确认 LeviLamina 已将它们加载，并学会更新和移除模组。

## 你需要准备

- 一个用 `lip` 装好的、带 LeviLamina 的服务器：见[开你的第一个服务器](first-server.md)或[用命令行开服](command-line.md)。本教程使用文件夹 `D:\servers\survival`。
- 服务器处于**停止**状态。服务器运行期间，`lip` 的界面不会改动它的文件夹；而且运行中的服务器要到下次启动才会加载新模组。
- 网络连接。模组来自 GitHub。

在 Docker 里运行的服务器改用变量 `PACKAGES` 安装模组：见[在 Docker 中运行服务器](docker.md#_3-添加模组)。模组的名字是一样的。

## 1. 在目录里找模组

1. 打开[资源市场](https://levimc.org/zh-Hans/mods/)，搜索 `LeviOptimize`。

   ![levimc.org 的“资源市场”，搜索了“LeviOptimize”：一个结果，“LeviOptimize”，作者是 LiteLDev，标有“客户端和服务端”。](../../server/images/zh-Hans/install-mods-01-search.svg)

2. 打开它的页面。看**运行端**：给服务器用的模组必须包含服务端。再看游戏版本：其中必须有你的服务器版本。
3. 页面默认选中标有**最新**的版本。要换一个，在**版本**标签页里点一行。有多个变体的模组，名称旁边还有**变体**菜单。
4. 点**安装**。菜单在**将安装**后面写出所选的版本。**服务端**下的**用 lip 安装**会打开 `lip` 的界面，它会先询问再安装；这需要用 Windows 安装程序安装的 `lip` 0.44.0 或更高版本。菜单里还会在“或在服务端目录中运行：”下面给出命令，例如：

   ```shell
   lip install github.com/LiteLDev/LeviOptimize@<版本>
   ```

   去掉末尾的 `@<版本>`，`lip` 会自动选出与你的服务器相配的最新版本。

   ![资源市场上 LeviOptimize 的页面，已打开 0.18.0 版本的“安装”菜单：提供客户端和服务端选项，并在“或在服务器目录中运行：”下方列出命令“lip install github.com/LiteLDev/LeviOptimize@0.18.0”。](../../server/images/zh-Hans/install-mods-02-install.svg)

安装时并不需要打开网站：`lip` 的「资源市场」页面显示的就是同样的资源。下面两种方式任选其一。

## 2. 安装模组

### 在界面里安装

1. 在服务器的文件夹里启动 `lip`（`cd D:\servers\survival`，然后运行 `lip`）。按 `Esc` 移到侧边栏，按 `↓` 直到选中**资源市场**，按 `Enter`。
2. 按 `↑` 直到进入**搜索**，输入 `optim`，按 `Enter`。此时 LeviOptimize 已被选中。
3. 按 `Enter`，再在**安装…**上按一次 `Enter`。
4. `lip` 只列出与你的游戏和 LeviLamina 相配的版本。保持选中最新版本，按 `Enter`。
5. `lip` 会给出计划，例如 `Dry run: would install LeviOptimize <版本>`。如果这个模组还需要别的模组，也会一并列出。在**应用**上按 `Enter`。
6. 你应该看到 **✓ 完成。**；回到列表后，LeviOptimize 前面多了一个 **✓**。

![安装之后的资源市场页面：LeviOptimize 这一行以对勾开头。](https://levimc.org/lip/screenshots/zh-Hans/first-server-19-mod-installed.svg)

### 用命令安装

在服务器的文件夹里运行：

```shell
lip install LeviOptimize
```

`LeviOptimize` 这样的短名字代表 `github.com/LiteLDev/LeviOptimize`；其他作者的模组要用其页面上的完整地址。`lip` 会把模组及其所有依赖装进 `mods/`。你应该看到：

```text
✓ Packages installed successfully.
```

现在运行 `lip list`，会在 **User-Requested** 下列出 `github.com/LiteLDev/LeviOptimize`。

![位于 ~/servers/survival 的终端，运行“lip install LeviOptimize”后显示“Resolving LeviOptimize...”、“Installing LeviOptimize 0.18.0”和“✓ Packages installed successfully.”。](../../server/images/zh-Hans/install-mods-03-command.svg)

## 3. 安装 LegacyScriptEngine

LegacyScriptEngine（LSE）用于运行脚本语言编写的插件。它有四个**变体**，每种语言对应一个；按插件所用的语言安装即可。不指定变体时，`lip install LegacyScriptEngine` 会同时安装 QuickJS 和 Lua 两个引擎。

| 变体 | 语言 |
| --- | --- |
| `#lua` | Lua |
| `#quickjs` | JavaScript（QuickJS） |
| `#nodejs` | JavaScript（Node.js） |
| `#python` | Python |

1. 安装一个变体，例如 Lua：

   ::: code-group

   ```shell [命令]
   lip install LegacyScriptEngine#lua
   ```

   ```text [界面]
   资源市场 → 搜索 "LegacyScriptEngine" → Enter → 安装…
   → 用 ← 和 → 选择变体 → Enter → 应用
   ```

   :::

   ![LegacyScriptEngine 的版本。变体标签页是 lua、quickjs、nodejs 和 python。](https://levimc.org/lip/screenshots/zh-Hans/get-mods-05-versions.svg)

   `lip` 还会装上 LSE 需要的 LegacyRemoteCall、LegacyMoney 和 iListenAttentively。

2. 如果需要多个引擎，用同样的方式逐个安装变体。

::: warning Python 引擎需要 Python
安装 `#python` 之前，先在服务器所在的机器上安装 Python：LSE 0.16.2 及更高版本需要 Python 3.12.10。
:::

插件放在服务器的 `mods/` 文件夹里，每个插件占一个文件夹，里面带有 LeviLamina 模组清单。LSE 启动时会把 `plugins/` 文件夹做成指向 `mods/` 的链接；如果直接把单个旧式脚本丢进去，LSE 会在下次启动时为它生成文件夹和清单，再重启一次服务器就会加载它。

## 4. 确认模组已加载

1. 启动服务器：在「服务器」页面的**启动**上按 `Enter`，或者运行 `lip run`。
2. 在输出里找带 `[LeviLamina]` 的几行。每个模组应该各有一行 `Loading` 和一行 `loaded`（例如 `Loading LeviOptimize v<版本>` 和 `LeviOptimize loaded`），外加一行总数（例如 `5 mod(s) loaded`，依赖也算作模组）。

   ![位于 ~/servers/survival 的终端，运行“lip run”后显示“[LeviLamina] Loading mods...”，依次加载 LegacyRemoteCall、iListenAttentively、LegacyMoney、legacy-script-engine-lua 和 LeviOptimize v0.18.0，随后显示“5 mod(s) loaded”、“Enabling mods...”和“Server started in (2.9s)! ...”。](../../server/images/zh-Hans/install-mods-04-loaded.svg)

3. 按 `Ctrl+C` 停止服务器。

如果某个模组不在其中，输出里会说明原因。126、127 等错误码的含义见 [LeviLamina 问题排除](https://levimc.org/zh-Hans/faq/server/levilamina/errors/)。

## 5. 更新和移除模组

先停止服务器，然后：

| 要做的事 | 命令 | 在界面里 |
| --- | --- | --- |
| 更新你装的所有模组 | `lip update` | 「模组」页面：操作行**全部更新** |
| 更新一个模组 | `lip update LeviOptimize` | 「模组」页面：在模组上按 `Enter`，选**更新** |
| 移除一个模组 | `lip uninstall LeviOptimize` | 「模组」页面：在模组上按 `Enter`，选**卸载** |
| 看看命令会做什么 | 加上 `--dry-run` | 每次改动都会先给出计划 |

不再需要的依赖，`lip` 会自动移除。`lip update` 更新模组时不会改动游戏和 LeviLamina（只有更新整合包时才可能）；要把服务器换到新的游戏版本，请用[服务器](https://levimc.org/zh-Hans/lip/interface/server.html)页面上的**更改版本…**，或运行 [`lip setup`](https://levimc.org/zh-Hans/lip/reference/commands/setup.html)。

![位于 ~/servers/survival、已安装 LeviOptimize 0.17.1 的终端：“lip update --dry-run”输出“Dry run: would uninstall LeviOptimize 0.17.1 (5 files)”、“Dry run: would install LeviOptimize 0.18.0 (5 files)”和“Dry run: nothing was changed.”；随后“lip uninstall LeviOptimize --dry-run”输出“Dry run: would uninstall LeviOptimize 0.17.1 (5 files)”和“Dry run: nothing was changed.”。](../../server/images/zh-Hans/install-mods-05-update.svg)

## 你现在有了什么

- 一个装有 LeviOptimize 和 LegacyScriptEngine 的服务器，它们所需的依赖都在 `mods/` 里。
- 一套找模组、确认兼容性、安装、更新和移除模组的方法。

## 下一步

- 让其他玩家连进来：[让朋友连上你的服务器](let-friends-join.md)。
- 修改模组的设置：[配置](https://levimc.org/zh-Hans/lip/interface/config.html)。
- 在 `lip` 里搜索、排序和筛选资源：[资源市场](https://levimc.org/zh-Hans/lip/interface/get_mods.html)。管理已安装的模组：[模组](https://levimc.org/zh-Hans/lip/interface/mods.html)。
- 指定包的各种写法（版本、分支、ZIP 文件、文件夹、包文件、CurseForge 项目）：[管理包](https://levimc.org/zh-Hans/lip/guides/managing_packages.html)。
- 脚本引擎及其支持的语言：[LegacyScriptEngine](https://levimc.org/zh-Hans/LegacyScriptEngine/)。
- 给游戏客户端而不是服务器装模组：[玩模组](../play/install-mods.md)。
