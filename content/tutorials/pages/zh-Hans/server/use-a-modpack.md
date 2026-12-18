# 用整合包开服

学完这篇教程，你将在一个空文件夹中用整合包搭建好一个 Minecraft 基岩版专用服务器，由 `lip` 一并安装游戏、LeviLamina，以及整合包附带的所有模组、行为包和资源包、世界及配置文件。你还将学会如何启动、停止和更新服务器，以及如何将现有服务器导出为整合包 ZIP 文件，以便复制或迁移到另一台机器。

::: warning 需要 lip 0.47.0 或更高版本
自带世界、附加包和配置文件的整合包需要 `lip` 0.47.0 或更高版本。
:::

## 你需要准备

- 已安装 `lip` 0.47.0 或更高版本：见[安装 lip](https://levimc.org/zh-Hans/lip/install.html)。运行 `lip -v` 应当能输出版本号。
- Windows 10、Windows 11 或 Windows Server 2019 及更高版本；或者 x64 的 Linux、macOS（`lip` 会在这些系统上用自带的 Wine 运行 Windows 服务器）。
- 一个服务端整合包：可以是来自[资源](https://levimc.org/zh-Hans/mods/)的包 ID、指向整合包 ZIP 压缩包的 `https://` URL，或本地的整合包 ZIP 文件或文件夹（例如用 `lip pkg export` 导出的或手写的整合包；见[制作整合包](../develop/make-a-modpack.md)）。
- 网络连接。

## 1. 为服务器建一个空文件夹

`lip` 的每条命令都作用于当前所在的文件夹，`lip` 把它叫作**工作区**。为整合包服务器新建一个空文件夹并进入：

::: tabs

== Windows

```powershell
mkdir D:\servers\modpack
cd D:\servers\modpack
```

![位于 C:\Users\you 的 Windows Terminal（Windows PowerShell）：“mkdir D:\servers\modpack”输出“Directory: D:\servers”和文件夹“modpack”，随后“cd D:\servers\modpack”将提示符变为“PS D:\servers\modpack>”。](../../server/images/zh-Hans/use-a-modpack-00-folder-windows.svg)

== macOS

```bash
mkdir -p ~/servers/modpack
cd ~/servers/modpack
```

![macOS 上的终端（zsh）：“mkdir -p ~/servers/modpack”没有输出，接着运行“cd ~/servers/modpack”，提示符变为“steve@Steves-Mac modpack %”。](../../server/images/zh-Hans/use-a-modpack-00-folder-macos.svg)

== Linux

```bash
mkdir -p ~/servers/modpack
cd ~/servers/modpack
```

![Ubuntu 上的 GNOME 终端（bash）：“mkdir -p ~/servers/modpack”没有输出，接着运行“cd ~/servers/modpack”，提示符变为“steve@ubuntu:~/servers/modpack$”。](../../server/images/zh-Hans/use-a-modpack-00-folder-linux.svg)

:::

从空文件夹开始，可以避免与整合包安装的游戏版本、加载器、模组或文件产生冲突。

## 2. 找一个整合包并预览安装

服务端整合包是一种 `lip` 包，其 `deps` 包含 `"@modpack" = "*"` 和 `github.com/LiteLDev/minecraft`（或其旧别名 `github.com/LiteLDev/bds`），还可选择包含 `github.com/LiteLDev/LeviLamina`。你可以从以下途径获取：

- [资源](https://levimc.org/zh-Hans/mods/)：按**分类** → **整合包**筛选，打开某个服务端整合包的页面，复制它的包 ID（例如 `github.com/user/repo` 或 `github.com/user/repo@1.0.0`）。
- 本机上的本地整合包 `.mcmodpack` 或 `.zip` 文件（或文件夹），例如用 `lip pkg export` 导出的或手写的整合包（见[制作整合包](../develop/make-a-modpack.md)）。
- 指向整合包归档的 `https://` URL。

在做出任何更改之前，先加上 `--dry-run`（或 `-n`）进行预演，看看 `lip` 将安装哪些内容：

::: tabs

== Windows

```powershell
# From Resources or a Git repository
lip install github.com/user/modpack --dry-run

# Or from a local modpack ZIP file
lip install C:\Downloads\my-server-1.0.0.zip --dry-run
```

![D:\servers\modpack 中的 Windows PowerShell 运行“lip install C:\Downloads\my-server-1.0.0.zip --dry-run”后：显示“Setting up the game 1.26.60 (windows) with LeviLamina 26.60.13.”，列出 bds、LeviLamina、模组以及整合包“github.com/steve-example/my-server 1.0.0”的“Dry run:”行，最后以“Dry run: nothing was changed.”结束。](../../server/images/zh-Hans/use-a-modpack-01-dry-run-windows.svg)

== macOS

```bash
# From Resources or a Git repository
lip install github.com/user/modpack --dry-run

# Or from a local modpack ZIP file
lip install ./my-server-1.0.0.zip --dry-run
```

![macOS 上的终端在 ~/servers/modpack 中运行“lip install ./my-server-1.0.0.zip --dry-run”后的输出：显示“Setting up the game 1.26.60 (windows) with LeviLamina 26.60.14.”，列出 bds 1.26.60、LeviLamina 26.60.14、模组（LegacyScriptEngine#lua 0.23.3、LeviOptimize 0.18.0 及其依赖）和“github.com/steve-example/my-server 1.0.0 from file:///Users/steve/servers/modpack/my-server-1.0.0.zip”的“Dry run:”行，最后是“Dry run: nothing was changed.”。](../../server/images/zh-Hans/use-a-modpack-01-dry-run-macos.svg)

== Linux

```bash
# From Resources or a Git repository
lip install github.com/user/modpack --dry-run

# Or from a local modpack ZIP file
lip install ./my-server-1.0.0.zip --dry-run
```

![Ubuntu 上的 GNOME 终端在 ~/servers/modpack 中运行“lip install ./my-server-1.0.0.zip --dry-run”后的输出：显示“Setting up the game 1.26.60 (windows) with LeviLamina 26.60.14.”，列出 bds 1.26.60、LeviLamina 26.60.14、模组和“github.com/steve-example/my-server 1.0.0 from file:///home/steve/servers/modpack/my-server-1.0.0.zip”的“Dry run:”行，最后是“Dry run: nothing was changed.”。](../../server/images/zh-Hans/use-a-modpack-01-dry-run-linux.svg)

:::

你应该会看到预演信息，列出游戏配置和将要安装的包——包括 `github.com/LiteLDev/LeviLamina`（如果整合包依赖它）、整合包本身及其依赖——同时不会改动文件夹中的任何文件。

如果预演失败，不会对文件夹做任何更改。常见原因包括：

- **没有适用于 `server` 和 `win-x64` 的条目**：该包不支持服务端（例如它是一个仅限客户端的整合包）。
- **缺少游戏依赖，或使用了不受支持的构建变体**：服务端整合包必须依赖 `github.com/LiteLDev/minecraft`（或旧别名 `github.com/LiteLDev/bds`，不指定变体，或指定 `#windows`、`#linux`）。
- **没有匹配的 LeviLamina 和游戏版本**：整合包版本范围内的任何 LeviLamina 版本都不支持其范围内的游戏版本。请查看整合包页面是否有更新的版本，或向作者反馈该问题。
- **包冲突**：两个模组使用了相同的模组名，或者你在同一条命令中传入了多个整合包。

## 3. 安装整合包

去掉 `--dry-run`，运行同一条命令，并将 `<modpack>` 替换为你的包 ID、`.mcmodpack`/`.zip` 路径或 `https://` URL：

```bash
lip install <modpack>
```

1. 因为该包是整合包，`lip install` 会以 `lip setup` 的方式运行：
   - 如果整合包依赖 `github.com/LiteLDev/minecraft#linux`（或 `bds#linux`），它会选择 `linux` 服务端构建；如果依赖 `github.com/LiteLDev/minecraft`（或 `#windows`），则选择 `windows` 构建。
   - 如果整合包依赖 LeviLamina，`lip` 会在整合包指定的范围内选出支持该范围内某个游戏版本的最高 LeviLamina 版本，以及对应的最高游戏版本。如果整合包不依赖 LeviLamina，`lip` 不会安装加载器，而是直接安装整合包范围内的最高游戏版本。
2. `lip` 会列出《Minecraft 最终用户许可协议》和《Microsoft 隐私政策》，请你接受。阅读后，输入 `yes` 并按 `Enter`。输入其他任何内容都会中止命令，不会做任何更改。

   ![~/servers/modpack 中的终端运行“lip install ./my-server-1.0.0.zip”后：显示“Setting up the game 1.26.60 (windows) with LeviLamina 26.60.14.”、Minecraft 最终用户许可协议和 Microsoft 隐私声明的链接，以及提示“Enter yes to accept the Minecraft EULA and the Privacy Policy:”。](../../server/images/zh-Hans/use-a-modpack-02-eula.svg)

3. 等待下载完成。首次使用时，`lip` 在 Windows 上可能还会下载 Visual C++ 运行库（只为当前用户安装，不会弹出管理员授权），在 Linux 和 macOS 上则会下载它自带的 Wine。
4. `lip` 会安装游戏、LeviLamina（如需要）、整合包的模组以及所有随附内容：
   - 基岩版行为包和资源包会被放入 `behavior_packs/` 和 `resource_packs/`，并在 `world_behavior_packs.json` 和 `world_resource_packs.json` 中为 `server.properties` 所指定的世界（`level-name`，默认为 `Bedrock level`）以及整合包安装的每个世界启用。
   - 随附的世界仅在 `worlds/<world name>/` 目录尚不存在时才会写入该目录。
   - 随附的模组配置文件会覆盖整合包所依赖模组的默认文件。

安装完成后，运行 `lip list` 确认其中已列出整合包、LeviLamina（如包含）以及整合包的依赖。如果安装在中途失败，`lip` 会撤销对文件的更改并以非零状态码退出；请查看错误信息或参阅[故障排查](https://levimc.org/zh-Hans/lip/guides/troubleshooting.html)。

::: details 在脚本或容器里
在非交互式环境中，`lip` 无法交互提问，因此除非在命令行中接受许可协议，否则命令会失败：

```bash
lip install <modpack> --accept-eula
```

在尚未安装 Rosetta 2 的 Apple 芯片 Mac 上，`lip` 还需要安装 Rosetta 2，这意味着接受它的许可协议。如果你也接受该协议，请再加上 `--accept-rosetta-license`：

```bash
lip install <modpack> --accept-eula --accept-rosetta-license
```
:::

## 4. 启动和停止服务器

1. 在工作区文件夹中启动服务器：

   ```bash
   lip run
   ```

   等待出现 `Server started.` 这一行。如果整合包包含 LeviLamina，带有 `[LeviLamina]` 的几行输出会显示加载器正在启动并加载各个模组（`Loading <mod>` 和 `<mod> loaded`，外加一行总数，例如 `5 mod(s) loaded`）。

   如果某个模组加载失败，输出里会说明原因。126、127 等错误码的含义见 [LeviLamina 问题排除](https://levimc.org/zh-Hans/faq/server/levilamina/errors/)。

2. 测试服务器控制台，输入一条服务器命令（无需加开头的 `/`）：

   ```text
   list
   ```

   你应该会看到 `There are 0/10 players online:`。

3. 按 `Ctrl+C` 停止服务器。`lip` 会向服务器发送 `stop`，等服务器保存世界并退出后，`lip` 再退出。如果服务器迟迟不退出，在第一次按下至少 10 秒后再按一次 `Ctrl+C`，`lip` 会立即结束服务器（不会保存世界）；10 秒内再按只会提示它正在等待。

   ![~/servers/modpack 中的终端运行“lip run”后：显示“5 mod(s) loaded”和“Server started in (2.9s)!”、“list”返回“There are 0/10 players online:”，随后“^C”触发“Server stop requested.”、“Disabling mods...”和“Quit correctly”。](../../server/images/zh-Hans/use-a-modpack-03-run.svg)

用普通的 `lip run` 启动的服务器，在关闭终端窗口时也会随之停止。

::: tip 关掉终端后也让服务器继续运行
使用 `lip run --managed --detach` 将其作为后台托管服务器启动，之后可在同一文件夹中运行 `lip run --managed` 重新接入。关闭终端不会停止托管服务器，按 `Ctrl+C` 才会停止它。如需在崩溃 5 秒后自动重启，请运行 `lip config set restart on-failure --workspace`。详见[用命令行开服](./command-line.md)。
:::

## 5. 更新整合包

当从仓库安装的整合包发布新版本时，先停止服务器，再预览更新：

```bash
lip update --dry-run
```

确认计划无误后，应用更新：

```bash
lip update
```

你也可以用 `lip update <modpack>` 只更新这个整合包。

![~/servers/modpack 中的终端在 1.1.0 版本可用时运行“lip update --dry-run”：显示“Dry run: would uninstall github.com/steve-example/my-server 1.0.0”、新增模组和“github.com/steve-example/my-server 1.1.0”的“Dry run: would install”行，最后是“Dry run: nothing was changed.”。](../../server/images/zh-Hans/use-a-modpack-04-update.svg)

与更新单个模组（永远不会改动游戏或 LeviLamina）不同，更新整合包**可能**会一并更新游戏和 LeviLamina，以匹配整合包的新版本。如果更新失败，`lip` 会撤销更改，保持你原有的环境完好无损。

## 6. 用 `lip pkg export` 复制或迁移服务器

你可以用 `lip pkg export` 将任何现有的 `lip` 服务器工作区导出为整合包 ZIP 压缩包，然后在新的文件夹或另一台机器上安装这个 ZIP 文件。该压缩包会按精确版本锁定游戏、LeviLamina 和每个远程包（不会打包游戏本体文件），并将你的世界、行为包和资源包、随附模组以及模组配置文件（`mods/<mod>/config/` 下的 `.json` 和 `.toml` 文件，以及 `mods/<mod>/config.json` 和 `mods/<mod>/config.toml`）打包进去。

1. 在旧机器上停止服务器，并在其工作区文件夹中打开终端。

2. 预览将要导出的内容（不会写入文件）：

   ```bash
   lip pkg export --dry-run
   ```

   `lip` 会输出每个锁定版本的包及其版本号，以及将要包含的每个附加包、世界、随附模组、随附文件和配置文件。

   ![~/servers/my-server 中的终端运行“lip pkg export --dry-run”后：列出“Packages pinned by version (3):”（bds 1.26.60、LeviLamina 26.60.14、LeviOptimize 0.18.0）、“Worlds (1): worlds/Bedrock level/ (2 files)”、“Mod configuration files (1): mods/LeviOptimize/config/config.json”，以及“✓ Would write the modpack ~/servers/my-server/my-server-1.0.0.zip.”。](../../server/images/zh-Hans/use-a-modpack-05-export-dry-run.svg)

3. 导出整合包归档：

   ```bash
   lip pkg export
   ```

   默认情况下，`lip` 会在当前文件夹中生成 `<name>-<version>.mcmodpack`（使用文件夹名和版本号 `1.0.0`）。如需指定输出路径、自定义元数据或不包含世界存档，可以传入选项：

   ![~/servers/my-server 中的终端运行“lip pkg export”后：列出导出的包、世界和配置文件，最后显示“✓ Wrote the modpack ~/servers/my-server/my-server-1.0.0.zip. Install it elsewhere with 'lip install <path to it>'.”。](../../server/images/zh-Hans/use-a-modpack-06-export.svg)

   ```bash
   lip pkg export ../survival-2.0.0.mcmodpack --id github.com/example/survival --version 2.0.0 --name "Survival" --no-worlds
   ```

   如果 `lip pkg export` 失败，不会写入任何文件。请检查目标文件是否尚不存在、该文件夹是否为已安装游戏的 `server` 工作区，以及是否没有因操作中断而残留 `.lip/journal` 文件（如有残留，请先运行任意工作区操作将其恢复）。

4. 将 `.mcmodpack` 文件复制到新机器，在那里新建一个空文件夹并安装：

   ::: tabs

   == Windows

   ```powershell
   mkdir D:\servers\new-server
   cd D:\servers\new-server
   lip install C:\path\to\my-server-1.0.0.mcmodpack
   ```

   ![D:\servers\new-server 中的 Windows PowerShell 运行“lip install C:\path\to\my-server-1.0.0.zip”后：显示“Setting up the game 1.26.60 (windows) with LeviLamina 26.60.14.”、Minecraft EULA 和 Microsoft 隐私声明的链接，以及提示“Enter yes to accept the Minecraft EULA and the Privacy Policy:”。](../../server/images/zh-Hans/use-a-modpack-07-copy-windows.svg)

   == macOS

   ```bash
   mkdir -p ~/servers/new-server
   cd ~/servers/new-server
   lip install /path/to/my-server-1.0.0.mcmodpack
   ```

   ![macOS 上的终端在 ~/servers/new-server 中运行“lip install ~/servers/my-server/my-server-1.0.0.zip”后的输出：显示“Setting up the game 1.26.60 (windows) with LeviLamina 26.60.14.”、Minecraft EULA 和 Microsoft 隐私声明的链接，以及询问“Enter yes to accept the Minecraft EULA and the Privacy Policy:”。](../../server/images/zh-Hans/use-a-modpack-07-copy-macos.svg)

   == Linux

   ```bash
   mkdir -p ~/servers/new-server
   cd ~/servers/new-server
   lip install /path/to/my-server-1.0.0.mcmodpack
   ```

   ![Ubuntu 上的 GNOME 终端在 ~/servers/new-server 中运行“lip install /home/steve/my-server/my-server-1.0.0.zip”后的输出：显示“Setting up the game 1.26.60 (windows) with LeviLamina 26.60.14.”、Minecraft EULA 和 Microsoft 隐私声明的链接，以及询问“Enter yes to accept the Minecraft EULA and the Privacy Policy:”。](../../server/images/zh-Hans/use-a-modpack-07-copy-linux.svg)

   :::

   出现提示时接受 EULA（或传入 `--accept-eula`）。`lip` 会使用相同的游戏、LeviLamina、锁定版本的包、附加包、世界（除非导出时加上了 `--no-worlds`）、随附模组和配置文件重建服务器。

## 你现在有了什么

- 一个通过整合包搭建好的服务器工作区，一步装好了游戏、LeviLamina（如需要）、模组、附加包、世界和配置文件。
- 用于预览（`--dry-run`）、运行（`lip run`）、更新（`lip update`）和导出（`lip pkg export`）整合包服务器的命令。

## 下一步

- 让其他玩家连进来：[让朋友连上你的服务器](./let-friends-join.md)。
- 在服务器基础上添加、更新或移除单个模组：[给服务器安装模组](./install-mods.md)。
- 制作并发布自己的整合包：[制作整合包](../develop/make-a-modpack.md)。
- 了解更多 `lip` 服务器命令与选项：[`lip setup`](https://levimc.org/zh-Hans/lip/reference/commands/setup.html)、[`lip run`](https://levimc.org/zh-Hans/lip/reference/commands/run.html) 和[管理包](https://levimc.org/zh-Hans/lip/guides/managing_packages.html)。
