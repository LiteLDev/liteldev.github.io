# 用命令行开服

学完这篇教程，你将学会用三步 `lip` 操作装好、启动并停止一个带 LeviLamina 的 Minecraft 基岩版专用服务器：`lip setup`、`lip run` 和 `Ctrl+C`，还会学会让它在关掉终端后继续运行。如果你要写脚本、通过 SSH 管理远程机器，或者比起[开你的第一个服务器](first-server.md)里的界面更喜欢命令，就用这种方式。

## 你需要准备

- 已安装好的 `lip`：见[安装 lip](https://levimc.org/zh-Hans/lip/install.html)。运行 `lip -v` 应当能输出版本号。
- Windows 10、Windows 11 或 Windows Server 2019 及更高版本；或者 x64 的 Linux、macOS（`lip` 会在这些系统上用自带的 Wine 运行 Windows 服务器）。
- 网络连接。

## 1. 为服务器建一个文件夹

`lip` 的每条命令都作用于当前所在的文件夹，`lip` 把它叫作**工作区**。新建一个文件夹并进入：

::: tabs

== Windows

```powershell
mkdir D:\servers\survival
cd D:\servers\survival
```

![运行 Windows PowerShell 的 Windows 终端：“mkdir D:\servers\survival”在 D:\servers 下创建了“survival”文件夹，“cd D:\servers\survival”随后将提示符切换为“PS D:\servers\survival>”。](../../server/images/zh-Hans/command-line-00-folder-windows.svg)

== macOS

```shell
mkdir -p ~/servers/survival
cd ~/servers/survival
```

![macOS 上的终端（zsh）：“mkdir -p ~/servers/survival”没有输出，接着运行“cd ~/servers/survival”，提示符变为“steve@Steves-Mac survival %”。](../../server/images/zh-Hans/command-line-00-folder-macos.svg)

== Linux

```shell
mkdir -p ~/servers/survival
cd ~/servers/survival
```

![Ubuntu 上的 GNOME 终端（bash）：“mkdir -p ~/servers/survival”没有输出，接着运行“cd ~/servers/survival”，提示符变为“steve@ubuntu:~/servers/survival$”。](../../server/images/zh-Hans/command-line-00-folder-linux.svg)

:::

## 2. 安装服务器

1. 选一个 LeviLamina 支持的游戏版本（`lip` 界面中**服务器**页面的**安装服务器…**会列出它们，并标有 **LeviLamina ✓**）。把下面的 `<游戏版本>` 换成它，先看看 `lip` 会做什么：

   ```shell
   lip setup --game <游戏版本> --loader levilamina --dry-run
   ```

   你应该会看到几行以 `Dry run:` 开头的输出，列出游戏和 LeviLamina，最后一行是 `Dry run: nothing was changed.`。如果 `lip` 提示没有与该版本匹配的 LeviLamina，就换一个版本。

   ![在 ~/servers/survival 中运行 lip setup --game 1.26.60 --dry-run 后的终端：lip 预览了 EULA 提示、bds 1.26.60、LeviLamina 26.60.13 及其所需组件和 mods/ 目录，最后显示“Dry run: nothing was changed.”。](../../server/images/zh-Hans/command-line-01-dry-run.svg)

2. 去掉 `--dry-run`，运行同一条命令：

   ```shell
   lip setup --game <游戏版本> --loader levilamina
   ```

   这会安装游戏（基岩版专用服务器）、支持该版本的最新 LeviLamina，以及 LeviLamina 所需的依赖项。

3. `lip` 会列出《Minecraft 最终用户许可协议》和《Microsoft 隐私政策》，请你接受。阅读后，输入 `yes` 并按 `Enter`。输入其他任何内容都会中止命令，不会做任何更改。

   ![在 ~/servers/survival 中运行 lip setup --game 1.26.60 后的终端：lip 列出 Minecraft EULA 和 Microsoft 隐私声明的链接，并停在“Enter yes to accept the Minecraft EULA and the Privacy Policy:”提示处等待输入。](../../server/images/zh-Hans/command-line-02-eula.svg)

4. 等待下载。首次使用时，`lip` 在 Windows 上可能还会下载 Visual C++ 运行库（只为当前用户安装，不会弹出管理员授权），在 Linux 和 macOS 上则会下载它自带的 Wine。完成后你应该会看到：

   ```text
   ✓ The server is set up. Run it with 'lip run', or install mods with 'lip install'.
   ```

::: tip 让 LeviLamina 决定游戏版本
如果不在意具体版本，运行 `lip setup --loader levilamina` 会安装最新的 LeviLamina 及其支持的最新游戏版本。它同样会询问是否接受 EULA。
:::

::: details 在脚本或容器里
在这些环境中 `lip` 无法交互提问，安装会直接失败。如果你接受 EULA，请在命令行中显式声明：

```shell
lip setup --game <游戏版本> --loader levilamina --accept-eula
```

在尚未安装 Rosetta 2 的 Apple 芯片 Mac 上，`lip` 还需要安装 Rosetta 2，这意味着接受它的许可协议。如果你也接受该协议，请再加上 `--accept-rosetta-license`，否则命令会失败：

```shell
lip setup --game <游戏版本> --loader levilamina --accept-eula --accept-rosetta-license
```
:::

## 3. 运行服务器

1. 启动服务器：

   ```shell
   lip run
   ```

   服务器的输出会显示在终端里。等待出现 `Server started.` 这一行；带有 `[LeviLamina]` 的几行输出说明加载器正在工作。

2. 现在你输入的内容会直接传给服务器。输入一条服务器命令（无需加开头的 `/`）：

   ```text
   list
   ```

   你应该会看到 `There are 0/10 players online:`。

3. 按 `Ctrl+C`。`lip` 会向服务器发送 `stop`，等服务器保存世界并退出后，`lip` 再退出。如果服务器迟迟不退出，在第一次按下至少 10 秒后再按一次 `Ctrl+C`，`lip` 会立即结束服务器（不会保存世界）；10 秒内再按只会提示它正在等待。

   ![~/servers/survival 中运行“lip run”后的终端：服务器随 LeviLamina 启动并输出“Server started in (2.9s)!”，输入“list”后返回“There are 0/10 players online:”，按 Ctrl+C 后以“Quit correctly”停止。](../../server/images/zh-Hans/command-line-03-run.svg)

用普通的 `lip run` 启动的服务器，在关闭终端窗口时也会随之停止。

## 4. 不开终端也让它运行

**托管服务器**运行在 `lip` 的后台进程里，而不是你的终端里。

1. 启动服务器但不接入终端：

   ```shell
   lip run --managed --detach
   ```

   服务器一启动，命令就会返回。

2. 在同一个文件夹下，从任意终端接入服务器：

   ```shell
   lip run --managed
   ```

   你应该会看到服务器最近输出的几行内容，并且可以再次输入命令。

   ![~/servers/survival 中的终端：“lip run --managed --detach”在后台启动服务器并返回，“lip run --managed”随后重新连接，显示以“Server started in (2.9s)!”结尾的近期输出。](../../server/images/zh-Hans/command-line-05-managed.svg)

3. 想让它继续在后台运行，直接关闭终端窗口即可。按 `Ctrl+C` **不是**脱离：它会停止服务器，和普通的 `lip run` 一样。

4. 要停止服务器，先按第 2 步接入，然后按 `Ctrl+C`（或输入 `stop`）。

机器重启后，托管服务器不会自动恢复运行。如果需要开机自启，请配置系统的服务管理器，让它在工作区里运行普通的 `lip run`。

::: tip 崩溃后自动重启
运行 `lip config set restart on-failure --workspace` 会让 `lip` 在服务器异常退出 5 秒后重新启动它。这对普通服务器和托管服务器都适用。
:::

## 你现在有了什么

- 一个工作区 `D:\servers\survival`（或 `~/servers/survival`），里面装好了游戏和 LeviLamina，版本锁定为你所选的版本。
- 两种运行方式：前台运行的 `lip run`，以及后台运行的 `lip run --managed`。

图形界面和命令行操作的是同一个文件夹。在这个文件夹里单独运行 `lip`，服务器就会出现在「服务器」页面上；在界面里启动的托管服务器，与 `lip run --managed` 接入的是同一个。

## 下一步

- 装模组：[给服务器安装模组](install-mods.md)。
- 让其他玩家连进来：[让朋友连上你的服务器](let-friends-join.md)。
- 改在容器里运行服务器：[在 Docker 中运行服务器](docker.md)。
- 安装、列出、更新和卸载包：[管理包](https://levimc.org/zh-Hans/lip/guides/managing_packages.html)。
- `lip` 的设置，以及 GitHub 慢或连不上时怎么办：[配置](https://levimc.org/zh-Hans/lip/guides/configuration.html)。
- 所有选项：[`lip setup`](https://levimc.org/zh-Hans/lip/reference/commands/setup.html)、[`lip run`](https://levimc.org/zh-Hans/lip/reference/commands/run.html)、[`lip config`](https://levimc.org/zh-Hans/lip/reference/commands/config.html)。
- 命令失败时：[故障排查](https://levimc.org/zh-Hans/lip/guides/troubleshooting.html)。
