# 安装并游玩模组

学完这篇教程，你就能通过 LeviLauncher 启动装有模组的 Minecraft 基岩版——在 Windows 和 macOS 上使用 LeviLamina 和 LeviOptimize，或在 Android 上使用 AppleSkin。LeviLauncher 会帮你管理游戏实例并安装模组，不需要 `lip` 或其他任何工具。

::: warning 需要 LeviLauncher 1.2.0 或更高版本
在 Windows 和 macOS 上，本教程基于 LeviLauncher 1.2.0 及更高版本编写；更早的版本中，部分按钮的名称会有所不同。
:::

## 你需要准备

- 已安装并完成初始设置的 LeviLauncher。如果尚未设置，请先阅读[从零开始玩 Minecraft 基岩版](./get-started.md)。
- 网络连接。

::: tabs

== Windows
- 64 位的 Windows 10 或 Windows 11。
- 当前登录的 Microsoft 账号购买过 Minecraft 基岩版，并且至少在这台电脑上从 Microsoft Store 安装过一次。LeviLauncher 只负责管理游戏，不能代替游戏授权。
- LeviLauncher 1.2.0 或更高版本。关于发行版文件、测试版和更新方式，见[安装 LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/install?platform=windows)。

== macOS
- 搭载 Apple 芯片、运行 macOS 15 或更高版本且安装了 Rosetta 2 的 Mac。（LeviLauncher 本身可以在 macOS 14.6 上打开，但它为运行游戏所安装的 Wine 运行环境需要 macOS 15 和 Rosetta 2。）
- 当前登录的 Microsoft 账号拥有正版 Minecraft 基岩版。LeviLauncher 通过 Wine 运行 Windows（GDK）版游戏，不能代替游戏授权。
- macOS 版 LeviLauncher 1.2.0 或更高版本（测试版），从 **Pre-release** 中的 `.dmg` 文件安装，并已在**设置 → Wine** 中配置好 Wine（点击**安装 MetalSharp Wine**；在未安装 Rosetta 2 的 Mac 上，这会打开**安装 Rosetta** 对话框，点击**同意并安装**）。见[安装 LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/install?platform=macos)。

== Android
- 一台 Android 9 或更高版本、64 位 ARM 处理器（ARM64）的手机或平板。近几年的手机几乎都是。
- Minecraft 基岩版 1.21.80 或更高版本，**在 Google Play 上购买并安装**在这台设备上。LeviLauncher 只是启动你的游戏，不能代替游戏授权；从其他地方安装的 Minecraft 无法使用。
- Android 版 LeviLauncher。关于历史版本和更新方式，见[安装 LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/install?platform=android)。

:::

## 1. 为模组准备游戏实例

实例是带有独立模组的一个 Minecraft 版本。在 Windows 和 macOS 上，你需要一个受支持且安装了 LeviLamina 的 GDK 实例。在 Android 上，LeviLauncher 会直接使用你从 Google Play 安装的 **Minecraft** 实例。

::: tabs

== Windows
1. 在侧边栏打开**下载**。如果页面顶部显示**未登录**，点那里的**登录微软账户**，登录购买了 Minecraft 的 Microsoft 账户：不登录就无法下载和安装游戏版本。
2. 你应该会看到 Minecraft 正式版的 GDK 版本：**GDK**（包类型）和**类型**中的**正式版**默认都已选中。只有受支持的 GDK 版本才能自动安装 LeviLamina。
3. 找到**加载器**一栏显示 LeviLamina 的最新版本，点对应的**下载**按钮。游戏的最新版本往往在 LeviLamina 适配之前就发布了，所以它不一定在第一行。

   ![LeviLauncher 的“下载”页面，选了“GDK”和“正式版”类型，上方是“未登录”横幅和“登录微软账户”按钮：最新的版本在“加载器”一栏显示“LeviLamina”。](../../play/images/zh-Hans/play-with-mods-02-download.svg)

4. 在**选择下载镜像**里，LeviLauncher 会测试各个镜像并自动选中最快的一个。点击**用所选镜像下载**。

   ![正式版的“选择下载镜像”对话框：已选中最快的镜像，“用所选镜像下载”开始下载。](../../play/images/zh-Hans/play-with-mods-03-mirror.svg)

5. 等待下载完成（大约几 GB）。完成后会弹出**下载完成**提示，点击**立即安装**。（之后该版本所在行会显示**已下载**，点那里的**安装**按钮效果相同。）

   ![正式版 .msixvc 文件的“下载完成”对话框，按钮为“稍后再说”和“立即安装”。](../../play/images/zh-Hans/play-with-mods-04-download-complete.svg)

6. 在**安装实例**页面上：
   - 在**实例名称**里给实例起个名字，比如 `Survival`。
   - **安装 LeviLamina** 保持打开，**LeviLamina 版本**保持最新。
   - **实例隔离**保持打开，让这个实例把世界、设置和缓存保存在自己独立的文件夹里。

   ![正式版的“安装实例”页面：名称为“Survival”，“安装 LeviLamina”已打开并选了最新的“LeviLamina 版本”，“实例隔离”已打开，还有“安装”按钮。](../../play/images/zh-Hans/play-with-mods-05-install.svg)

7. 点击页面顶部的**安装**并等待。完成后会显示**安装完成**和“版本已成功安装”。点击**选择实例并前往启动**。

如果页面上没有**安装 LeviLamina**，说明 LeviLamina 不支持这个版本。回到**下载**，选一个**加载器**一栏显示 LeviLamina 的版本。

如果你已经创建了一个未安装 LeviLamina 的受支持 GDK 实例，也可以改在**实例设置**的**加载器**标签页里为它添加 LeviLamina（见第 4 步）。

== macOS
与 Windows 上的步骤相同，仅有以下区别：

- UWP 实例仅支持 Windows（macOS 上会隐藏 UWP 下载选项），因此**下载**页面只显示 GDK 版本。

  ![macOS 版 LeviLauncher 的“下载”页面，有“类型”、“状态”和“加载器”筛选而无包类型选择，上方是“未登录”横幅和“登录微软账户”按钮，版本 1.26.60.05 的“加载器”一栏显示“LeviLamina”。](../../play/images/zh-Hans/get-started-macos-05-download.svg)

- 在**安装实例**页面上，除了保持**安装 LeviLamina** 打开外，也要保持**安装 LeviWineBridge**（**推荐**）打开。LeviWineBridge 负责将 Minecraft 适配到 macOS（通过启动器进行 Xbox 登录、输入与 Cmd 快捷键修复、原生终端控制台以及 CJK 回退字体）。

  ![macOS 版 LeviLauncher 中正式版 1.26.60.05 的“安装实例”页面：名称为“Survival”，“安装 LeviLamina”已打开并选了 26.60.13，“同时安装 LeviWineBridge”（“推荐”，v0.1.7）和“实例隔离”均已打开，顶部是“安装”按钮。](../../play/images/zh-Hans/play-with-mods-macos-05-install.svg)

- 如果你已经创建了一个未安装 LeviLamina 的受支持 GDK 实例，也可以稍后在**实例设置**的**加载器**标签页里安装 LeviLamina 和 LeviWineBridge（见第 4 步）。

== Android
在**启动**页面上，顶部的导航栏通往**启动**、**下载**、**实例列表**、**关于**和**设置**。右上角的圆形按钮用来登录 Microsoft 账号，这篇教程用不到。

![LeviLauncher 的“启动”页面：当前实例“Minecraft”、“启动”按钮，以及“模组”（1）和“内容下载”（2）卡片。](../../play/images/zh-Hans/play-with-mods-android-02-home.svg)

1. 在**启动**页面查看**当前实例**：上面显示 **Minecraft**，指向你从 Google Play 安装的 Minecraft。
2. 点击它。列表中会列出你的游戏和版本号，旁边带有勾号。点击列表外部关闭列表。

   ![“当前实例”下的实例列表，选中了实例“Minecraft”及其游戏版本。](../../play/images/zh-Hans/play-with-mods-android-03-instances.svg)

如果列表是空的，说明还没有安装 Minecraft：请从 Google Play 安装，然后重新打开 LeviLauncher。

**其他游戏版本**：除了 Google Play 上的版本，你还可以玩其他版本。在**下载**页面，点击**导入APK**从 APK 文件添加版本，或者点击**登录**，用购买了 Minecraft 的 Google 账号从 Google Play 下载版本。每个版本都会成为一个独立的实例，存档世界与你平时玩的游戏互不影响。这些版本仍然要求设备上装有 Google Play 版游戏。这篇教程用不到它们。

![LeviLauncher 的“下载”页面，带有“导入APK”（1）和登录 Google Play 的“登录”（2）按钮。](../../play/images/zh-Hans/play-with-mods-android-04-download.svg)

:::

## 2. 先启动一次游戏

先不带模组启动一次游戏，能确认实例本身运行正常。之后如果出现问题，就能确定是模组引起的。

::: tabs

== Windows
1. 在**启动**页面上，确认**当前实例**显示的是你刚安装的实例，**Minecraft** 旁边带有一个 LeviLamina 标记。如果不是，请在实例选择器里选中它。

   ![LeviLauncher 的“启动”页面：“当前实例”为“Survival”，装有 LeviLamina，“启动”按钮启动它。](../../play/images/zh-Hans/play-with-mods-06-launch.svg)

2. 点击**启动**。
3. 如果缺少游戏所需的组件，LeviLauncher 会提示安装：**缺少 GameInput 组件**、**缺少 Microsoft Gaming Services** 或**缺少 Visual C++ 运行库**。点击**立即安装**（Gaming Services 对应**打开商店进行安装**），按安装程序的提示完成安装，然后再点**启动**。

   ![“启动”页面上的“缺少 GameInput 组件”对话框，按钮为“退出启动器”和“立即安装”。](../../play/images/zh-Hans/play-with-mods-07-gameinput.svg)

4. Minecraft 启动后，看到标题画面就可以关掉游戏了——下一步我们来添加模组。

如果 LeviLauncher 提示“当前账户没有此版本的授权。”，说明当前使用的 Microsoft 账户没有购买 Minecraft。点击右上角的人像图标（**登录微软账户**；已登录时显示为**切换账户**），登录购买了游戏的账户，然后再启动。

== macOS
与 Windows 上的步骤相同，仅有以下区别：

- 游戏、LeviLamina 和模组都通过 Wine 运行，GDK 兼容组件会在首次启动时自动部署。Windows 的组件提示（**缺少 GameInput 组件**、**缺少 Microsoft Gaming Services** 和**缺少 Visual C++ 运行库**）不适用于 macOS。

  ![macOS 版 LeviLauncher 的“启动”页面：“当前实例”为带有“LeviLamina”的“Survival”，“启动”按钮启动它，“模组”卡片列出了 LeviWineBridge v0.1.7。](../../play/images/zh-Hans/play-with-mods-macos-06-launch.svg)

- 当游戏提示登录 Xbox 时，LeviLauncher 会显示 **Minecraft 登录**弹窗并给出一个 Microsoft 登录代码：请在浏览器中打开 Microsoft 验证页面确认你的账号。

  ![macOS 版 LeviLauncher 的“启动”页面上 Survival 实例的“Minecraft 登录”面板，显示登录代码 K7QM4XPB 以及“打开验证页”和“复制代码”按钮。](../../play/images/zh-Hans/play-with-mods-macos-07-sign-in.svg)

如果 Minecraft 无法启动，请打开**设置 → Wine**，安装或重试 **Install MetalSharp Wine**（该运行环境需要 macOS 15 或更高版本以及 Rosetta 2；在未安装 Rosetta 2 的 Mac 上，点击**安装 MetalSharp Wine** 会打开**安装 Rosetta** 对话框，点击**同意并安装**）。你也可以打开**设置 → 其他 → 故障排查 → 运行诊断**，检查 Wine、Rosetta、游戏运行环境、网络访问和游戏授权，或者在终端中运行以下命令来配置 Wine：

```bash
/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher doctor --fix wine
```

== Android
1. 在**启动**页面点击**启动**。
2. Minecraft 启动后，你会看到标题画面。再次关掉游戏：下一步我们来添加模组。

如果 LeviLauncher 显示**需要 Play 商店版本**，说明设备上的 Minecraft 不是从 Google Play 安装的。点击**获取 Minecraft**，用购买了游戏的账号从 Google Play 安装，再点击**启动**。如果显示**不支持的版本**，请在 Google Play 上更新 Minecraft：LeviLauncher 需要 1.21.80 或更高版本。

![“需要 Play 商店版本”对话框，“获取 Minecraft”按钮会打开 Google Play。](../../play/images/zh-Hans/play-with-mods-android-05-play-store.svg)

:::

## 3. 安装模组

::: tabs

== Windows
1. 在**启动**页面上，点击**资源中心**卡片（早期版本中称为**资源市场**）上的 **LeviMC**。打开的 **LeviMC** 页面（早期版本中标题为**资源市场**，LeviLauncher 1.2.0 之前为 **LeviMC 模组**）列出了 [levimc.org](https://levimc.org/zh-Hans/mods/) 上提供 Windows 客户端构建、且适用于当前实例中 LeviLamina 版本的资源。
2. 在**搜索资源…**（更早的版本中为**搜索模组…**）中输入 `LeviOptimize`，然后打开 LeviOptimize。

   ![LeviLauncher 的 LeviMC 页面（图中版本的标题为“LeviMC 模组”），搜索了 LeviOptimize：一个结果，作者是 LiteLDev。](../../play/images/zh-Hans/play-with-mods-08-levimc-mods.svg)

3. 点击**安装**。LeviLauncher 会列出模组的**版本**，变体为 `client`（即游戏客户端所用的构建）。找到适用于你游戏版本的最新版本，点击**安装**。

   ![LeviLauncher 中 LeviOptimize 的“版本”标签页：“client”变体，以及适用于该游戏版本的最新版本和它的“安装”按钮。](../../play/images/zh-Hans/play-with-mods-09-mod-versions.svg)

4. 在**选择目标实例**里确认选中了你的实例，然后点击**安装**。LeviLauncher 会自动安装该模组及其所需的依赖。

   ![“选择目标实例”对话框：实例“Survival”及其游戏版本、变体“client”、模组版本，以及“安装”按钮。](../../play/images/zh-Hans/play-with-mods-10-target-instance.svg)

5. 界面会提示“安装成功”。回到**启动**页面，实例的**模组**卡片里现在已经列出了 LeviOptimize。

**从文件添加模组**：在**模组**卡片上点击**管理模组**，再点击**导入资源**并选择文件。文件选择框默认显示**可导入的文件**（`.mcmod`、`.zip`、`.dll`、资源包、附加包和地图）；要导入文件夹，打开**导入资源**旁边的菜单，选择**选择文件夹…**。也可以直接把文件拖到页面上。导入单独的 `.dll` 时，LeviLauncher 会让你**填写 DLL 模组清单**（名称、版本、类型和作者）。

![实例“Survival”的“模组”页面：LeviOptimize 已安装并启用；“导入资源”从文件添加模组。](../../play/images/zh-Hans/play-with-mods-11-manage-mods.svg)

== macOS
与 Windows 上的步骤相同。**LeviMC**、内置包管理器和**导入资源**的使用方式完全一致，安装的同样是 Windows 客户端构建（`client` 变体），由 LeviLamina 在 Wine 内从实例的 `mods\` 文件夹加载。默认情况下，LeviLauncher 会将数据存放在 `~/Library/Application Support/LeviLauncher/`。

![macOS 版 LeviLauncher 的“LeviMC”页面，在“搜索资源…”中搜索了 LeviOptimize：作者为 LiteLDev 的 LeviOptimize 显示在整合包 Skyblock Starter 上方。](../../play/images/zh-Hans/play-with-mods-macos-08-marketplace.svg)

== Android
1. 在**启动**页面的**资源中心**卡片（早期版本中称为**内容下载**）中，点击**外部模组**。这里列出了社区为 Android 制作、且适用于当前实例版本的模组。
2. 保持勾选**仅显示兼容**，这样只会显示适用于当前游戏版本的模组。点击搜索框，输入 `AppleSkin`。
3. 在 AppleSkin 卡片上点击**安装**。屏幕上会提示“已安装 AppleSkin”，按钮变成**已安装**。

   ![“外部模组”页面，搜索了“AppleSkin”：“仅显示兼容”已勾选，“安装”按钮安装模组。](../../play/images/zh-Hans/play-with-mods-android-06-external-mods.svg)

4. 回到**启动**页面，点击**模组**卡片上的**管理**。**模组**页面列出了 AppleSkin 及其版本，旁边的开关处于打开状态，表示模组会随游戏加载。

   ![实例的“模组”页面：AppleSkin 已安装，开关已打开；顶部是“获取模组”（1）和“添加模组”。](../../play/images/zh-Hans/play-with-mods-android-07-mods.svg)

如果列表里没有 AppleSkin，说明它还没有适配你当前游戏版本的构建。请从列表里换一个模组，或者更新 Minecraft。

**从作者页面下载的模组**：**外部模组**中的部分模组需要从作者页面下载。它们的按钮显示为**打开链接**，点击后会先弹出**外部下载**或**广告支持的下载**。在对话框中点击**打开链接**，只下载页面里的模组文件（`.levipack` 或 `.so` 文件）。然后回到**模组**页面，点击**添加模组**并选择该文件。你会看到“成功处理 1 个模组文件”。你也可以直接在文件管理器中打开 `.levipack` 文件，选择用 LeviLauncher 打开。

**哪些模组能在 Android 上运行**：Android 上的模组是为 Android 制作的原生模组。LeviLamina（面向 Windows 版游戏和服务器的模组加载器）的模组是为 Windows 构建的，无法在 Android 上运行；LeviLamina 本身也还没有 Android 版本（在**实例设置**的**加载器**标签页尝试安装时，就会看到这一提示）。请使用**外部模组**中的模组，或其他专为 Android 制作的模组。

![实例设置的“加载器”标签页：“LeviLamina 暂无 Android 版本”。](../../play/images/zh-Hans/play-with-mods-android-10-loader.svg)

**资源中心**卡片中的 **LeviMC** 会列出 [levimc.org](https://levimc.org/zh-Hans/mods/) 上带有 Android 构建（`android-arm64`）的资源。目前还没有这类资源，所以列表暂时为空。

:::

## 4. 带着模组游玩

::: tabs

== Windows
1. 在**启动**页面确认**当前实例**无误，点击**启动**。
2. Minecraft 启动时会一并加载 LeviLamina 和 LeviOptimize。打开一个世界开始玩吧。

如果游戏无法启动，先去**模组**页面（**管理模组**）用开关禁用最近添加的模组。

**以后更改 LeviLamina**：要在已有实例里安装、更新或移除 LeviLamina，可在**启动**页面点击实例选择器旁边的齿轮按钮（快捷操作），选择**实例设置**，再进入**加载器**标签页。如果 LeviLamina 不支持当前游戏版本，标签页里会显示“该游戏版本不支持 LeviLamina”。

![Survival 的“实例设置”中的“加载器”标签页：已安装 LeviLamina，有“移除”和“重装”按钮。](../../play/images/zh-Hans/play-with-mods-12-loader.svg)

== macOS
与 Windows 上的步骤相同，仅有以下区别：

- 如果禁用最近添加的模组后游戏依然无法启动，请检查**设置 → Wine**，或运行**设置 → 其他 → 故障排查 → 运行诊断**。启动器日志位于 `~/Library/Logs/LeviLauncher/`。
- **以后更改 LeviLamina 或 LeviWineBridge**：在**实例设置**的**加载器**标签页中，你也可以在 LeviLamina 下方一行安装、启用或更新 LeviWineBridge。

  ![macOS 版 LeviLauncher 中 Survival 的“实例设置”的“加载器”标签页：已安装 LeviLamina 26.60.13（有“移除”和“重装”按钮），下方是“已启用”的 LeviWineBridge v0.1.7 和“查看详情”按钮。](../../play/images/zh-Hans/play-with-mods-macos-12-loader.svg)

== Android
1. 在**启动**页面上，**模组**卡片现在列出了 AppleSkin。点击**启动**。

   ![“启动”页面，“模组”卡片中列出了 AppleSkin，旁边是“启动”按钮。](../../play/images/zh-Hans/play-with-mods-android-08-home-with-mod.svg)

2. Minecraft 会带着 AppleSkin 启动。进入一个世界，看看饥饿值：当你手持食物时，AppleSkin 会显示它能恢复多少饥饿值。

如果游戏无法启动，先去**模组**页面关掉最新添加的那个模组的开关。

**游戏内的模组菜单**：LeviLauncher 会在游戏中加入一个悬浮按钮，用来打开模组及其选项菜单。要开启或关闭这个按钮，请在**启动**页面点击**当前实例**旁边的齿轮打开**实例设置**，进入**启动选项**，切换**游戏内模组菜单**开关。

![实例设置的“启动选项”标签页：“游戏内模组菜单”开关。](../../play/images/zh-Hans/play-with-mods-android-09-mod-menu.svg)

:::

::: tip 一次只添加一个模组
以后每次只添加一个模组，每添加一个就启动游戏测试一次。如果游戏无法启动，你就能立刻知道要先禁用哪个模组。
:::

## 你现在有了什么

- 已配置好、可以用来启动带模组 Minecraft 基岩版的 LeviLauncher。
- 在 Windows 上：一个独立的实例，装有 LeviLamina 和 LeviOptimize，世界和设置与你平时玩的游戏互不干扰。
- 在 macOS 上：一个通过 Wine 运行的独立 GDK 实例，装有 LeviLamina、LeviWineBridge 和 LeviOptimize，数据存放在 `~/Library/Application Support/LeviLauncher/`。
- 在 Android 上：安装在 Google Play 版 **Minecraft** 实例中的 AppleSkin，配有随时可以关闭的开关和游戏内模组菜单。

## 下一步

- 一次性安装一整套模组：[玩整合包](./modpacks.md)。
- 为实例添加光影、附加包或地图：[使用光影游玩](./shaders.md)、[添加行为包和资源包](./add-ons.md)或[添加地图（世界）](./worlds.md)。
- 加入带模组的服务器，或自己开服：[开你的第一个服务器](../server/first-server.md)。
- 自己为 Windows 或 Android 制作模组：[你的第一个模组](../develop/first-mod.md)。

::: tabs

== Windows
- 了解启动器模组页面的全部功能，包括 CurseForge 和内置包管理器：[模组与集成](https://levimc.org/zh-Hans/LeviLauncher/guide/mods-integrations)。
- 使用镜像、下载列表和本地安装包：[下载与镜像](https://levimc.org/zh-Hans/LeviLauncher/guide/downloads-mirrors)。
- 重命名、删除和整理实例：[版本管理](https://levimc.org/zh-Hans/LeviLauncher/guide/version-management)。
- 管理世界、资源包和行为包：[内容管理](https://levimc.org/zh-Hans/LeviLauncher/guide/content-management)。
- 解决下载失败或游戏无法启动的问题：[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting)。

== macOS
- 了解启动器模组页面的全部功能，包括 CurseForge 和内置包管理器：[模组与集成](https://levimc.org/zh-Hans/LeviLauncher/guide/mods-integrations)。
- 使用镜像、下载列表和本地安装包：[下载与镜像](https://levimc.org/zh-Hans/LeviLauncher/guide/downloads-mirrors)。
- 重命名、删除和整理实例：[版本管理](https://levimc.org/zh-Hans/LeviLauncher/guide/version-management)。
- 管理世界、资源包和行为包：[内容管理](https://levimc.org/zh-Hans/LeviLauncher/guide/content-management)。
- 解决 Wine 配置、下载失败或游戏无法启动的问题：[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting?platform=macos)。

== Android
- 实例的方方面面——其他版本、版本隔离、重命名和删除：[版本管理](https://levimc.org/zh-Hans/LeviLauncher/guide/version-management?platform=android)。
- 世界、资源包和皮肤包，以及导入、导出和备份：[内容管理](https://levimc.org/zh-Hans/LeviLauncher/guide/content-management?platform=android)。
- 模组、CurseForge 和原生模组：[模组与集成](https://levimc.org/zh-Hans/LeviLauncher/guide/mods-integrations?platform=android)。
- 游戏无法启动时：[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting?platform=android)。

:::
