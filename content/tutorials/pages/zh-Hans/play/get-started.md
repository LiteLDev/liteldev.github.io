# 用 LeviLauncher 开始游玩

学完这篇教程，你会在 Windows、macOS（测试版）或 Android 上用 LeviLauncher 玩到 Minecraft 基岩版（不带模组）。LeviLauncher 会将你的游戏版本作为独立的实例来管理，也为你日后添加模组、世界、光影或各类包做好了准备。

## 你需要准备

- 网络连接。

::: tabs

== Windows
- 64 位的 Windows 10 或 Windows 11。
- 当前登录的 Microsoft 账号购买过 Minecraft 基岩版，并且至少在这台电脑上从 Microsoft Store 安装过一次。LeviLauncher 只负责管理游戏，不能代替游戏授权。

== macOS
- 搭载 Apple 芯片的 Mac，运行 macOS 15 或更高版本，并已安装 Rosetta 2。LeviLauncher 本身可以在 macOS 14.6 上打开，但它为运行游戏安装的 Wine 运行时需要 macOS 15 和 Rosetta 2。
- 当前登录的 Microsoft 账号拥有正版 Minecraft 基岩版授权。LeviLauncher 通过 Wine 运行 Windows（GDK）版游戏，不能代替游戏授权。

== Android
- 一台 Android 9 或更高版本、64 位 ARM 处理器（ARM64）的手机或平板。近几年的手机几乎都是。
- Minecraft 基岩版 1.21.80 或更高版本，**在 Google Play 上购买并安装**在这台设备上。LeviLauncher 只是启动你的游戏，不能代替游戏授权；从其他地方安装的 Minecraft 无法使用。

:::

## 1. 安装 LeviLauncher

::: tabs

== Windows
1. 打开 [LeviLauncher 的发行版列表](https://github.com/LiteLDev/LeviLauncher/releases)，下载 `LeviLauncher-amd64-installer.exe`。LeviLauncher 1.2.0 及更高版本可能标有 **Pre-release**。
2. 运行安装程序，完成安装向导。由于默认安装到 `Program Files`，安装时会请求管理员权限。如果提示需要安装 WebView2 或其他组件，请允许它继续。
3. 启动 LeviLauncher。你会看到主窗口左侧有一列图标：**启动**、**下载**、**实例列表**、**关于**和**设置**（把鼠标指向图标就能看到名称）。第一次启动时，默认打开的是**首次启动引导**。

   ![GitHub 上 LeviLauncher 发布页面的“Assets”列表：发布文件中标出了 Windows 安装程序 LeviLauncher-amd64-installer.exe。](../../play/images/zh-Hans/get-started-01-releases.svg)

本教程以 LeviLauncher 1.2.0 为准；1.2.0 之前的版本里有些按钮的名称不同。关于便携版文件、测试版和更新方式，见[安装 LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/install?platform=windows)。

== macOS
macOS 版本目前处于测试阶段，因此你可以在标有 **Pre-release** 的发行版中找到它。

1. 打开 [LeviLauncher 的发行版列表](https://github.com/LiteLDev/LeviLauncher/releases)，找到包含 `LeviLauncher-macos-arm64-installer.dmg` 的 **Pre-release**。
2. 下载该文件并打开，将 **LeviLauncher** 拖入**应用程序**。
3. 启动 LeviLauncher。你会看到主窗口的侧边栏图标与 Windows 上相同（**启动**、**下载**、**实例列表**、**关于**和**设置**）。第一次启动时，默认打开的是**首次启动引导**。

   ![GitHub 上 LeviLauncher 发布页面的“Assets”列表：发布文件中标出了 macOS 磁盘映像 LeviLauncher-macos-arm64-installer.dmg。](../../play/images/zh-Hans/get-started-macos-01-releases.svg)

关于测试版和更新方式，见[安装 LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/install?platform=macos)。

== Android
1. 在设备上打开 [Android 版 LeviLauncher 的最新发行版](https://github.com/LiteLDev/LeviLauncher-Android/releases/latest)，下载 `LeviLauncher-v….apk`（文件名以 `-release.apk` 结尾的那个）。

   ![手机浏览器中 GitHub 上 Android 版 LeviLauncher 发布的“Assets”列表：第一行是以 -release.apk 结尾的文件（34.5 MB），下方是“Source code (zip)”和“Source code (tar.gz)”。](../../play/images/zh-Hans/get-started-android-01-apk.svg)

2. 打开下载的文件。如果 Android 提示浏览器不允许安装应用，点击**设置**，打开**允许来自此来源的应用**（浏览器的“安装未知应用”设置），返回后点击**安装**。
3. 打开 LeviLauncher。你会先看到“正在打开启动器…”，然后是用户协议。

   ![Android 版 LeviLauncher 的启动画面：树叶图标、“LeviLauncher”、“Minecraft，更多可能。”，以及左下角加载条上方的“正在打开启动器…”。](../../play/images/zh-Hans/get-started-android-02-splash.svg)

关于历史版本和更新方式，见[安装 LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/install?platform=android)。

:::

## 2. 完成首次启动

::: tabs

== Windows
1. 在**首次启动引导**里，**内容路径**下的**根目录**是 LeviLauncher 存放实例的位置。请确保所在磁盘还有几 GB 空间；如需更改，点**选择…**，选一个文件夹，再点**应用**。**语言**用于设置 LeviLauncher 的界面语言。

   ![LeviLauncher 的“首次启动引导”：“根目录”为 D:\LeviLauncher，“开始使用 LeviLauncher”完成引导。](../../play/images/zh-Hans/play-with-mods-01-first-launch.svg)

2. 点击**开始使用 LeviLauncher**。
3. LeviLauncher 会显示 **LeviLauncher 用户协议**。读完后，等按钮变为可点击状态时点**同意并继续**。
4. LeviLauncher 会询问**愿意帮助我们改进 LeviLauncher 吗？**，即是否允许发送使用情况统计（Google Analytics）。选**同意并开启**或**暂不开启**都可以，之后随时可以在**设置**里更改。

看到**启动**页面，这一步就完成了。因为还没有实例，页面上的大按钮显示为**下载 Minecraft**。

== macOS
与 Windows 基本相同，以下几点除外：

- 默认的数据根目录为 `~/Library/Application Support/LeviLauncher/`。

  ![macOS 版 LeviLauncher 的“首次启动引导”：“根目录”为 ~/Library/Application Support/LeviLauncher，“开始使用 LeviLauncher”完成引导。](../../play/images/zh-Hans/get-started-macos-02-first-launch.svg)

- **首次启动引导**中没有配置 Wine 的步骤。你可以在**设置 → Wine** 中（或在第 3 步的**安装实例**页面上 LeviLauncher 提示时）点击**安装 MetalSharp Wine** 来配置 Wine。如果你的 Mac 尚未安装 Rosetta 2，点击**安装 MetalSharp Wine** 会打开**安装 Rosetta** 对话框，点击**同意并安装**。（已在使用 Sikarugir 运行时的 Mac 可以继续正常使用，通过 **Upgrade to MetalSharp Wine** 可以迁移到新运行时。）

  ![macOS 版 LeviLauncher 设置中的“Wine”标签页：“Wine 运行时”下尚未安装 MetalSharp Wine，提供“扫描本机 Wine”和“安装 MetalSharp Wine”按钮。](../../play/images/zh-Hans/get-started-macos-03-wine.svg)

  ![macOS 版 LeviLauncher 设置的“Wine”标签页上弹出的“安装 Rosetta”对话框，列出了 Wine 的配置步骤和“同意并安装”按钮。](../../play/images/zh-Hans/get-started-macos-04-rosetta.svg)

看到**启动**页面，这一步就完成了。如果 Wine 配置失败，打开**设置 → Wine** 重试，或参见[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting?platform=macos)。

== Android
1. 阅读 **LeviLauncher 用户协议**，点击**接受**。

   ![首次启动时的“LeviLauncher 用户协议”对话框，右下角是“接受”按钮。](../../play/images/zh-Hans/play-with-mods-android-01-license.svg)

2. 如果弹出**新增内容**，点击**继续**。
3. 现在你会看到**启动**页面。顶部的导航栏通往**启动**、**下载**、**实例列表**、**关于**和**设置**。右上角的圆形按钮用来登录 Microsoft 账号，这篇教程用不到。

   ![LeviLauncher 的“启动”页面：当前实例“Minecraft”、“启动”按钮，以及“模组”（1）和“内容下载”（2）卡片。](../../play/images/zh-Hans/play-with-mods-android-02-home.svg)

:::

## 3. 设置游戏实例

实例是带有独立数据和设置的一个 Minecraft 版本。在 Windows 和 macOS 上，你需要将游戏版本下载并安装到实例中；在 Android 上，LeviLauncher 会自动找到你从 Google Play 安装的 Minecraft。

::: tabs

== Windows
1. 在侧边栏打开**下载**。如果页面顶部显示**未登录**，点那里的**登录微软账户**，登录购买了 Minecraft 的 Microsoft 账户：不登录就无法下载和安装游戏版本。
2. 确认已选中 **GDK**（包类型）和**类型**中的**正式版**——它们默认都已选中。日常稳定游玩建议使用**正式版**。
3. 选择一个正式版，点击对应的**下载**按钮。因为你不带模组游玩，不需要 LeviLamina，所以任意正式版都可以。
4. 在**选择下载镜像**里，LeviLauncher 会测试各个镜像并自动选中最快的一个。点击**用所选镜像下载**。

   ![正式版的“选择下载镜像”对话框：已选中最快的镜像，“用所选镜像下载”开始下载。](../../play/images/zh-Hans/play-with-mods-03-mirror.svg)

5. 等待下载完成（大约几 GB）。完成后会弹出**下载完成**提示，点击**立即安装**。（之后该版本所在行会显示**已下载**，点那里的**安装**按钮效果相同。）

   ![正式版 .msixvc 文件的“下载完成”对话框，按钮为“稍后再说”和“立即安装”。](../../play/images/zh-Hans/play-with-mods-04-download-complete.svg)

6. 在**安装实例**页面上：
   - 在**实例名称**里给实例起个名字，比如 `Survival`。
   - 如果出现了**安装 LeviLamina**，请将其关闭——它在 LeviLamina 支持的版本上默认开启，不带模组游玩时不需要它。
   - **实例隔离**保持打开，让这个实例把世界、设置和缓存保存在自己独立的文件夹里，与你平时玩的游戏互不干扰。
7. 点击页面顶部的**安装**并等待。完成后会显示**安装完成**和“版本已成功安装”。点击**选择实例并前往启动**。

如果下载失败，可以在**选择下载镜像**中换一个镜像重试，或参见[下载与镜像](https://levimc.org/zh-Hans/LeviLauncher/guide/downloads-mirrors)。

== macOS
与 Windows 基本相同，以下几点除外：

- 在 macOS 上仅提供 Windows **GDK** 版本——UWP 下载选项会被隐藏，因为 UWP 实例仅适用于 Windows。

  ![macOS 版 LeviLauncher 的“下载”页面，有“类型”、“状态”和“加载器”筛选而无包类型选择，上方是“未登录”横幅和“登录微软账户”按钮，版本 1.26.60.05 的“加载器”一栏显示“LeviLamina”。](../../play/images/zh-Hans/get-started-macos-05-download.svg)

- 在**安装实例**页面上，开启**安装 LeviLamina** 时，LeviLauncher 还会提供 **Install LeviWineBridge**（**推荐**），用于改善 Minecraft 在 macOS 上的体验（从启动器登录 Xbox、修复输入与 Cmd 快捷键、提供原生终端控制台以及 CJK 回退字体）。如果你关闭**安装 LeviLamina** 以不带模组游玩，日后添加 LeviLamina 时仍可在**实例设置 → 加载器**中安装、启用或更新 LeviWineBridge。

  ![macOS 版 LeviLauncher 中正式版 1.26.60.05 的“安装实例”页面：名称为“Survival”，“安装 LeviLamina”已打开并选了 26.60.13，“同时安装 LeviWineBridge”（“推荐”，v0.1.7）和“实例隔离”均已打开，顶部是“安装”按钮。](../../play/images/zh-Hans/play-with-mods-macos-05-install.svg)

- 如果 Wine 尚未就绪，**安装实例**页面会显示带有**去 Wine 设置**的**设置 Wine** 卡片，且在 Wine 就绪前**安装**按钮会保持禁用状态。点击**去 Wine 设置**，然后点击**安装 MetalSharp Wine**（在未安装 Rosetta 2 的 Mac 上，这会打开**安装 Rosetta** 对话框，点击**同意并安装**）。

  ![Wine 尚未配置时 macOS 版 LeviLauncher 的“安装实例”页面：“设置 Wine”卡片提供“去 Wine 设置”按钮，顶部的“安装”按钮处于禁用状态。](../../play/images/zh-Hans/get-started-macos-06-wine-required.svg)

如果下载失败，可以在**选择下载镜像**中换一个镜像重试，或参见[下载与镜像](https://levimc.org/zh-Hans/LeviLauncher/guide/downloads-mirrors)。

== Android
1. 在**启动**页面查看**当前实例**，上面应该显示 **Minecraft**。
2. 点击它。列表中会显示你从 Google Play 安装的游戏和版本号，旁边带有勾号。点击列表外部关闭列表。

   ![“当前实例”下的实例列表，选中了实例“Minecraft”及其游戏版本。](../../play/images/zh-Hans/play-with-mods-android-03-instances.svg)

如果列表是空的，说明还没有安装 Minecraft：请从 Google Play 安装，然后重新打开 LeviLauncher。

**其他游戏版本（可选）。** 除了 Google Play 上的版本，你还可以同时游玩其他版本。在**下载**页面，点击**导入APK**从 APK 文件添加版本，或者点击**登录**，用购买了 Minecraft 的 Google 账号从 Google Play 下载版本。开启版本隔离后，每个版本都会成为一个独立的实例，其世界、各类包和设置都会各自独立保存（导入的版本通常需要开启隔离才能启动）。这些版本仍然要求设备上装有 Google Play 版游戏。

![LeviLauncher 的“下载”页面，带有“导入APK”（1）和登录 Google Play 的“登录”（2）按钮。](../../play/images/zh-Hans/play-with-mods-android-04-download.svg)

:::

## 4. 启动游戏

::: tabs

== Windows
1. 在**启动**页面上，确认**当前实例**显示的是你刚安装的实例。如果不是，请在实例选择器里选中它。
2. 点击**启动**。
3. 如果缺少游戏所需的组件，LeviLauncher 会改为提示你安装：**缺少 GameInput 组件**、**缺少 Microsoft Gaming Services** 或**缺少 Visual C++ 运行库**。点击**立即安装**（Gaming Services 对应**打开商店进行安装**），按安装程序的提示完成安装，然后再点**启动**。

   ![“启动”页面上的“缺少 GameInput 组件”对话框，按钮为“退出启动器”和“立即安装”。](../../play/images/zh-Hans/play-with-mods-07-gameinput.svg)

4. Minecraft 启动后会进入标题画面。打开或创建一个世界就可以开始玩了。

如果 LeviLauncher 提示“当前账户没有此版本的授权。”，说明当前使用的 Microsoft 账户没有购买 Minecraft。点击右上角的人像图标（**登录微软账户**；已登录时显示为**切换账户**），登录购买了游戏的账户，然后再点击**启动**。

== macOS
与 Windows 基本相同，以下几点除外：

- Windows 组件提示（**缺少 GameInput 组件**、**缺少 Microsoft Gaming Services** 和**缺少 Visual C++ 运行库**）不适用于 macOS；首次启动时，LeviLauncher 会自动在 Wine 中部署 GDK 兼容组件。

  ![macOS 版 LeviLauncher 的“启动”页面：“当前实例”为带有“LeviLamina”的“Survival”，“启动”按钮启动它，“模组”卡片列出了 LeviWineBridge v0.1.7。](../../play/images/zh-Hans/play-with-mods-macos-06-launch.svg)

- 当游戏要求登录 Xbox 时，LeviLauncher 会显示带有 Microsoft 登录代码的 **Minecraft sign-in**：请在浏览器中打开 Microsoft 验证页面确认你的账号。

  ![macOS 版 LeviLauncher 的“启动”页面上 Survival 实例的“Minecraft 登录”面板，显示登录代码 K7QM4XPB 以及“打开验证页”和“复制代码”按钮。](../../play/images/zh-Hans/play-with-mods-macos-07-sign-in.svg)

如果 Minecraft 无法启动，请打开**设置 → Wine**，确认 **Install MetalSharp Wine** 已完成（需要 macOS 15 或更高版本以及 Rosetta 2），或运行**设置 → 其他 → 故障排查 → Run diagnostics**，检查 Wine、Rosetta、游戏运行时、网络访问和游戏授权。你也可以在终端中配置 Wine：

```bash
/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher doctor --fix wine
```

如需反馈问题，启动器日志保存在 `~/Library/Logs/LeviLauncher/`。更多帮助见[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting?platform=macos)。

== Android
1. 在**启动**页面点击**启动**。
2. Minecraft 启动后会进入标题画面。打开或创建一个世界就可以开始玩了。

如果 LeviLauncher 显示**需要 Play 商店版本**，说明设备上的 Minecraft 不是从 Google Play 安装的。点击**获取 Minecraft**，用购买了游戏的账号从 Google Play 安装，再点击**启动**。

![“需要 Play 商店版本”对话框，“获取 Minecraft”按钮会打开 Google Play。](../../play/images/zh-Hans/play-with-mods-android-05-play-store.svg)

如果显示的是**不支持的版本**，请在 Google Play 上更新 Minecraft：LeviLauncher 需要 1.21.80 或更高版本。

:::

## 你现在有了什么

- 在设备上安装并配置好的 LeviLauncher。
- 一个能正常运行的 Minecraft 基岩版实例，可直接从 LeviLauncher 启动（在 Windows 上与你平时玩的游戏相互隔离，在 macOS 上通过 Wine 运行，在 Android 上则使用你的 Google Play 版游戏）。

## 下一步

- 在实例中安装模组：[玩模组](./install-mods.md)。
- 添加行为包和资源包：[添加行为包和资源包](./add-ons.md)。
- 导入并游玩自定义地图：[添加地图（世界）](./worlds.md)。
- 使用光影游玩：[使用光影游玩](./shaders.md)。
- 安装现成的模组和资源组合：[玩整合包](./modpacks.md)。
- 管理、重命名或删除实例：[版本管理](https://levimc.org/zh-Hans/LeviLauncher/guide/version-management)。
- 解决下载失败或游戏无法启动的问题：[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting)。
