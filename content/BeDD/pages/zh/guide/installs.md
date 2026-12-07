# 安装与克隆

要安装 Be.D.D.，请参见[安装](/zh/install)页。要在电脑上准备好第一个游戏，请参见教程[用 Be.D.D. 驱动游戏客户端](https://levimc.org/zh-Hans/tutorials/automate/bedd/)。本页介绍后续步骤：升级、CI、实例、克隆和目录。

## 升级

运行新版安装程序，它会自动关闭已打开的管理窗口及其游戏。此后每次执行 `launch`，若克隆中缺少模组则会自动安装，若模组与来源不一致则会将其替换（保留 `config.json`）：

- 默认来源（对游戏版本线 `<line>`，如 `1.26.40` 的克隆）：优先使用 `BEDD_MOD_DIR`（其中的 `versions\<line>\BeDD` 或 `<line>\BeDD` 有构建产物时用它，否则用该目录本身）；其次是 `BeDD.exe` 旁边的 `mod\versions\<line>\BeDD`，然后是 `mod\BeDD`（仅默认版本线）；最后是当前目录所在检出中的 `bin\versions\<line>\BeDD`，然后是 `bin\BeDD`（仅默认版本线）。都没有时报 `ERR_MOD_SOURCE`（见[其他游戏版本](#其他游戏版本)）；
- 执行 `mod install <instance> --from <dir>` 之后：来源固定为该目录（记录在 `mods\BeDD\source.pin` 中）；若该目录中不再包含构建产物，`launch` 会发出警告并保持现有模组不变。执行不带 `--from` 的 `mod install` 可取消固定。

以下情况不会替换模组：使用了 `launch --keep-mod`，或该克隆有游戏正在运行。

## 卸载

前往“设置 > 应用 > 已安装的应用 > **BeDD**”，即可删除程序、开始菜单项和 `PATH` 项。如果要连同 `%LOCALAPPDATA%\BeDD`（包含克隆、存档、日志）一并删除，请先对每个克隆运行 `BeDD.exe instance remove --slot N --yes`，然后再删除该目录。

## 让测试框架自己下载

将 `BEDD_DIR` 指向解压好的目录。在 CI 中请固定版本号（如 `releases/download/v<version>/...`）。

```powershell
curl.exe -L -o "$env:TEMP\bedd.zip" https://github.com/LiteLDev/BeDD/releases/latest/download/bedd-windows-x64.zip
mkdir "$env:LOCALAPPDATA\BeDD\app" -Force; tar.exe -xf "$env:TEMP\bedd.zip" -C "$env:LOCALAPPDATA\BeDD\app"
```

## 用哪个实例

`BeDD.exe` 会从 `LeviLauncher.exe instance list --json` 中选取**基础实例**。它从不向该实例写入数据，也从不直接启动它。可用的基础实例须是[受支持游戏版本线](#其他游戏版本)的 GDK 正式版，装有该版本线对应的 LeviLamina（例如 1.26.60 对应 26.60.x），且目录存在。选取顺序：

1. 指定的基础实例：`--base <name>`（`launch`、`instance clone`），否则为 `BEDD_INSTANCE`；它必须可用；
2. LeviLauncher 的默认实例，前提是它适用于 `--mc-version` 指定的版本线（未指定时适用于任一受支持版本线即可）；
3. 未指定 `--mc-version` 时，第一个可用的默认版本线实例；
4. 第一个可用的实例（指定了 `--mc-version` 时限于该版本线）。

| 覆盖 | |
|---|---|
| `BEDD_LEVILAUNCHER` | 要查询的 `LeviLauncher.exe`（默认：优先使用 `PATH` 中的，其次是已安装的，最后使用 `tools` 目录中的） |
| `BEDD_INSTANCE` / `--base <name>` | 存在多个可用实例时指定基础实例 |
| `--mc-version <ver>` | 游戏版本线，例如 `1.26.40` 或 `26.40`（`launch`、`instance list`、`instance clone`；`instance show`、`refresh`、`remove` 配合 `--slot` 使用） |

## 克隆

每个游戏都在各自的克隆 `<gameVersion>-<slot>` 中运行（例如 `1.26.60.05-2`，1 号槽位也不例外），拥有独立的 `mods\`、日志、存档和设置，而游戏文件则硬链接到基础实例。

```powershell
BeDD.exe instance list                      # clones and their LeviLauncher bases
BeDD.exe instance list --bases --all        # the LeviLauncher instances, and why one cannot be cloned
BeDD.exe instance show 1.26.60.05-2         # folder, base, game/loader version, mod, running games, status
BeDD.exe instance clone --slot 2            # make or update
BeDD.exe instance refresh 1.26.60.05-2      # re-link after the base changed
BeDD.exe instance path 1.26.60.05-2         # its folder
BeDD.exe instance remove 1.26.60.05-2       # delete (never the base)
```

执行 `launch --slot N` 时，若克隆不存在会自动创建，若基础实例发生变更则会自动刷新。不同游戏版本线的克隆可以共用一个槽位号，因为克隆以各自的游戏版本命名；不带 `--mc-version` 时，槽位优先对应其默认版本线的克隆。指定的克隆与 `--mc-version` 的版本线不同时报 `ERR_VERSION_MISMATCH`。硬链接要求位于同一个卷：如果 `%LOCALAPPDATA%\LeviLauncher\Instances` 和 `instances` 不在同一个盘，每个克隆都会变成完整复制（GB 级别，耗时数分钟）；此时可将 `BEDD_INSTANCES_DIR` 设到基础实例所在的卷上。

## 其他游戏版本

发行版中的模组（`mod\BeDD`、`mod\BeDD-server`）是为**默认**游戏版本线构建的（即 `BeDD.exe version` 输出中的 `game`，该命令也会列出支持的版本线）。Be.D.D. 还支持以下游戏版本线，每条都有各自的 LeviLamina 版本；使用它们时需从源码构建模组：

| 游戏版本线 | LeviLamina |
|---|---|
| 1.26.60（默认） | 26.60.7 |
| 1.26.51 | 26.51.9 |
| 1.26.40 | 26.40.5 |
| 1.26.32 | 26.32.2 |
| 1.26.20 | 26.20.7 |
| 1.26.10 | 26.10.14 |

1. 在 [BeDD](https://github.com/LiteLDev/BeDD) 的检出中运行 `xmake f -y --mc_version=26.40 && xmake -y`（服务端模组加 `--target_type=server`；见[构建](https://github.com/LiteLDev/BeDD/blob/main/CONTRIBUTING.md#building)）。产物位于 `bin\versions\1.26.40\BeDD`（以及 `BeDD-server`）。
2. 把该目录复制到 `BeDD.exe` 旁边的 `mod\versions\1.26.40\`，或在检出目录内运行 `BeDD.exe`。
3. 指定版本线：`BeDD.exe launch --slot 2 --mc-version 1.26.40`（`instance clone`、`server init` 同理）。基础实例须为装有 LeviLamina 26.40.x 的 1.26.40 实例。

没有该版本线模组构建的会报 `ERR_MOD_SOURCE`（"found no build of the BeDD mod for Minecraft 1.26.40"），提示中给出 `xmake` 命令。部分操作与版本线有关：1.26.51 之前，设置 `renderDistance` 会返回 `unavailable`，`action swing` 忽略 `hand`；1.26.20 的构建中，`world` 和 `settings` 不含 `renderDistance`（见 [bedboo 操作](/zh/reference/websocket#bedboo-操作)）。

## 目录

`%LOCALAPPDATA%\BeDD`（可通过 `BEDD_HOME` 更改位置）：

| | |
|---|---|
| `instances` | 克隆（`BEDD_INSTANCES_DIR`） |
| `run` | 每个运行中的游戏或服务器对应一个 `<pid>.json`，内含 URL 和令牌（参见[选哪个游戏](/zh/guide/usage#选哪个游戏)） |
| `locks` | 槽位锁和信令锁 |
| `servers` | 专用服务器（参见[客户端 + 服务端](/zh/guide/modes)；`BEDD_SERVERS_DIR`） |
| `tools` | 下载的 LeviLauncher、lip |
| `sdk` | `BeDD.exe` 安装的 Android SDK（见 [Android](/zh/guide/android)） |
| `avd` | Android 虚拟设备（`BEDD_ANDROID_AVD_HOME`） |
| `logs` | 程序日志（`manager.log` 等） |
