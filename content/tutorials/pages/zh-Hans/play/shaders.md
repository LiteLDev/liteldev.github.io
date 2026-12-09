# 安装并开启光影

学完这篇教程，你会在 Windows 上用 LeviLauncher 和 Arke 玩到 Minecraft 基岩版，并加载从 CurseForge 安装的 Java 版光影包。Arke（`github.com/LiteLDev/Arke`）是一个 LeviLamina 客户端模组，可以在基岩版的 Direct3D 12 渲染器上运行为 Iris 和 OptiFine 编写的 Java 版光影包。

::: warning 需要 LeviLauncher 1.2.0 及更高版本
从 CurseForge 浏览和安装 Arke 光影包需要 LeviLauncher 1.2.0 及更高版本。
:::

::: info 仅支持 Windows
Arke 是为 Windows（x64、Direct3D 12）构建的，因此本教程仅适用于 Windows，不涵盖 macOS。Arke 目前还没有 Android 构建（Android 支持在 Arke 的计划列表中）。如果你在 macOS 上游玩，或在 Android 上使用 LeviLauncher 游玩，见[玩模组](./install-mods.md)和[添加行为包和资源包](./add-ons.md)。
:::

## 你需要准备

- 64 位的 Windows 10 或 Windows 11（Arke 是 Windows x64 客户端模组）。
- LeviLauncher 1.2.0 及更高版本，从 [LeviLauncher 的发行版列表](https://github.com/LiteLDev/LeviLauncher/releases)安装（见[安装 LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/install?platform=windows)）。
- LeviLauncher 中一个开启了实例隔离的 GDK 实例，且游戏版本受 LeviLamina 支持。如果还没有，请先参考[玩模组](./install-mods.md)（或先按[从零开始玩 Minecraft 基岩版](./get-started.md)创建一个原版实例）。
- 网络连接。

## 1. 打开 CurseForge 并挑选光影包

1. 启动 LeviLauncher。在**启动**页面上，确认**当前实例**显示的是你开启了实例隔离的 GDK 实例。如果不是，请在实例选择器里选中它。
2. 点击**资源中心**卡片上的 **CurseForge**（旧版本中称为**资源市场**，更早的英文界面中称为 **Resource Market**）。
3. 选择**光影（Arke）**分类。
4. 挑选一个为 Iris 或 OptiFine 编写的 Java 版光影包，打开它的详情页。

你应该会看到一个光影包列表，每一行都会显示下载量、热度和上次更新距今的时间。如果没有出现**光影（Arke）**，请更新到 LeviLauncher 1.2.0 及更高版本。

![LeviLauncher 的“CurseForge”页面，“类型”设为“光影（Arke）”：列表中是 Java 版光影包，第一项为 EminGT 的“Complementary Shaders - Reimagined”。](../../play/images/zh-Hans/shaders-01-class.svg)

## 2. 安装光影包

1. 在光影包的 CurseForge 页面上，将你想要的版本安装到当前实例。
2. 等待安装完成。

   ![LeviLauncher 中“Complementary Shaders - Reimagined”的“文件”标签页，“全部文件”下：最上方是“Complementary Reimagined r5.10.1”，每行都有安装图标。](../../play/images/zh-Hans/shaders-02-install.svg)

如果实例里还没有 Arke，LeviLauncher 会先安装 Arke（`github.com/LiteLDev/Arke`）——如果实例还没有 LeviLamina，也会一并安装适配该游戏版本的 LeviLamina。光影包会作为依赖 Arke 的 `curseforge.com/<project id>` 包安装，文件解压到 `mods/arke/shaderpacks/<file name>/`。安装完成后，**启动**页面的**模组**卡片里会出现 Arke，**资源管理** → **所有包**里则会同时列出 Arke 和这个光影包。

如果 LeviLauncher 提示你先从 Arke 的页面安装 Arke，说明 Arke 无法使用实例里当前安装的 LeviLamina 版本。你可以点击**资源中心**卡片上的 **LeviMC**，在 Arke 的页面查看支持的版本，或者在**实例设置** → **加载器**里更改 LeviLamina 版本（点击**启动**页面实例选择器旁边的齿轮按钮即可进入）。如果你正在使用 UWP 实例或未开启**实例隔离**的实例，请改用一个开启了实例隔离的 GDK 实例，这样包管理器才能追踪这个光影包（见[玩模组](./install-mods.md)）。

## 3. 启动 Minecraft 并游玩

1. 在**启动**页面确认**当前实例**无误，点击**启动**。
2. Minecraft 启动后，打开一个世界开始游玩。光影包在安装后就会自动生效。

你应该会在游戏画面左上角看到 Arke 的设置按钮，同时光影包已在基岩版的 Direct3D 12 渲染器上运行。

- 如果没有出现设置按钮或游戏崩溃，请关闭电脑上正在运行的补帧软件，然后重新启动游戏。
- 如果光影包加载失败，点击左上角的 Arke 设置按钮，在设置窗口中查看**消息**，并检查实例文件夹内的 `mods\arke\logs\arke.log`。
- 如果游戏无法启动，在**模组**卡片上打开**管理模组**，用开关禁用 Arke（或其他最近添加的模组）以排查崩溃原因，然后参考[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting)。

  ![LeviLauncher 的“启动”页面：“当前实例”为装有 LeviLamina 的 Survival，“启动”按钮启动游戏，“模组”卡片列出了 LeviOptimize 和 LiteLDev 的 Arke v0.1.9。](../../play/images/zh-Hans/shaders-play-01-launch.svg)

## 4. 切换或卸载光影包

1. 要切换到同一个光影包的其他版本，在 **CurseForge** 中打开该项目并安装另一个文件。LeviLauncher 会在同一个 `curseforge.com/<project id>` 包里替换先前安装的文件。
2. 要移除光影包，在**启动**页面的**资源管理**下打开**所有包**，找到对应的 `curseforge.com/<project id>` 包，点击**卸载包**。

   ![实例“Survival”的“全部包”页面：“Complementary Shaders - Reimagined”（“CurseForge”）及其“卸载包”按钮，下方是带有“依赖”和“LeviMC”标签的 Arke 0.1.9。](../../play/images/zh-Hans/shaders-03-packages.svg)

你应该会看到该光影包从**所有包**中消失。如果需要手动检查或清理文件，可以打开实例所在的文件夹并查看 `mods/arke/shaderpacks/`（见[内容管理](https://levimc.org/zh-Hans/LeviLauncher/guide/content-management)）。

## 你现在有了什么

- 一个开启了实例隔离的 GDK 实例，运行着 LeviLamina 和 Arke（`github.com/LiteLDev/Arke`）。
- 一个作为受追踪的 `curseforge.com/<project id>` 包安装到 `mods/arke/shaderpacks/<file name>/` 的 Java 版光影包，可随时在**所有包**中更新或卸载。

## 下一步

- 安装更多 LeviLamina 模组：[玩模组](./install-mods.md)。
- 添加基岩版资源包和行为包：[添加行为包和资源包](./add-ons.md)。
- 添加自定义世界：[添加地图（世界）](./worlds.md)。
- 安装完整的整合包：[玩整合包](./modpacks.md)。
- 进一步了解 CurseForge 和内置包管理器：[模组与集成](https://levimc.org/zh-Hans/LeviLauncher/guide/mods-integrations)。
- 管理实例中的包、世界以及资源包和行为包：[内容管理](https://levimc.org/zh-Hans/LeviLauncher/guide/content-management)。
