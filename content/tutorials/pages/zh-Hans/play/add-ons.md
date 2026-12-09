# 添加行为包和资源包

学完这篇教程，你会在 LeviLauncher 的实例中添加一个行为包或资源包，并在 Minecraft 基岩版的世界中启用它。行为包和资源包（通常打包在一起称为附加包）是 Minecraft 基岩版内置支持的功能，因此不需要 LeviLamina 或原生模组就能使用。

::: warning 需要 LeviLauncher 1.2.0 或更高版本
在 Windows 和 macOS 上，本教程需要 LeviLauncher 1.2.0 或更高版本；更早的版本中部分卡片的名称不同，且导入 CurseForge 文件时不会进行包跟踪。
:::

## 你需要准备

- 已安装 LeviLauncher，并有一个可以正常运行的 Minecraft 实例。如果还没有，请先按照[从零开始游玩 Minecraft 基岩版](./get-started.md)完成设置。
- 一个行为包或资源包文件（`.mcpack` 或 `.mcaddon`；在 Windows 和 macOS 上，`.zip` 压缩包或文件夹也可以），或者保持网络连接，以便在 LeviLauncher 内浏览 CurseForge。
- 在重要世界上测试行为包之前，先为该世界做好备份。

## 1. 选择一个实例

1. 打开 LeviLauncher，查看**启动**页面上的**当前实例**。
2. 选择你想要安装行为包或资源包的实例。把测试用的包放在独立隔离的实例里，可以让它们与你的主力生存世界和设置互不干扰。

此时，**当前实例**下应该会显示你所选的实例。如果列表里没有实例，请先按照[从零开始游玩 Minecraft 基岩版](./get-started.md)创建一个实例，再继续下面的步骤。

![LeviLauncher 的“启动”页面，“当前实例”下的实例选择器已展开：Survival（GDK 1.26.60.05，LeviLamina）已勾选。](../../play/images/zh-Hans/add-ons-00-current-instance.svg)

## 2. 将行为包或资源包添加到实例

你可以导入已经下载好的文件，也可以直接在 LeviLauncher 内从 CurseForge 获取。

::: tabs

== Windows
**导入文件或文件夹：**

1. 在**启动**页面上，打开**资源管理**，选择行为包或资源包条目以打开内容页面。
2. 点击**导入**，然后选择你的 `.mcpack`、`.mcaddon` 或 `.zip` 文件。文件选择框默认显示**可导入的文件**，其中已包含 `.zip`。要导入解包后的文件夹，请打开**导入**旁边的菜单，选择**选择文件夹…**。你也可以直接把文件拖放到内容页面（或**模组**页面）上，或者直接用 LeviLauncher 打开包文件。

   ![LeviLauncher 中实例“Survival”、玩家“Steve”的“资源管理”页面：“导入资源”按钮，下方是“行为包”（1）和“资源包”（2）等卡片。](../../play/images/zh-Hans/add-ons-01-import.svg)

3. 等待导入完成。之后，你应该能在**资源管理**的行为包或资源包列表中看到它，**启动**页面上的数量也会随之更新。

**从 CurseForge 安装：**

1. 在**启动**页面上，点击**资源中心**卡片上的 **CurseForge**（早期版本中称为**资源市场**，早期 1.2.0 测试版的英文界面曾称其为 **Resource Market**）。
2. 找到你想要的附加包、行为包或资源包，在它的 CurseForge 页面中安装适用于当前游戏版本的文件。

   ![LeviLauncher 的“CurseForge”页面，“类型”设为“Addons”：列表中是 Minecraft 基岩版项目，第一项为 xxpoggyislitxx 的“Better on Bedrock v1.2.1”。](../../play/images/zh-Hans/add-ons-02-curseforge.svg)

3. 在开启了实例隔离的 GDK 实例上，LeviLauncher 会将其作为受跟踪的包 `curseforge.com/<project id>` 安装，并自动安装它所需的其他文件。如果某个 CurseForge 项目将行为包和资源包分为两个文件一同发布，无论你选择其中哪一个，两者都会作为一个包一起安装。在 UWP 实例或未开启隔离的实例上，文件只会被下载并导入，不会进行包跟踪。
4. 安装完成后，你应该能在**资源管理**的行为包或资源包列表中看到它（在已隔离的 GDK 实例上，还会出现在**全部包**下）。

   ![实例“Survival”的“资源包”页面：Faithful_Resource_Pack 的“Faithful 32x: Bedrock”和 OsueaMC 的“Waystone's!”，都带有“CurseForge”标签。](../../play/images/zh-Hans/add-ons-03-resource-packs.svg)

**如果导入后没有显示：** LeviLauncher 会按顺序检查 `.zip` 压缩包或文件夹是否为 LeviMC 包（根目录有 `lip.toml`）、模组（`manifest.json`）、世界（`level.dat`），最后才将其识别为行为包或资源包。请确认压缩包是有效的基岩版行为包或资源包，而不是模组、世界，也没有多套一层文件夹。如果遇到下载或导入错误，见[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting)。

== macOS
与 Windows 上的步骤相同，但有以下区别：

- UWP 实例仅适用于 Windows。在 macOS（测试版）上，LeviLauncher 通过 Wine 运行 Windows（GDK）版游戏，而启动器窗口和包管理器在本地原生运行，因此在已隔离的 GDK 实例上，CurseForge 包的跟踪方式与 Windows 相同。
- 启动器的默认数据根目录为 `~/Library/Application Support/LeviLauncher/`，日志位于 `~/Library/Logs/LeviLauncher/`。
- 如果遇到下载、导入或 macOS 运行时错误，见[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting?platform=macos)。

  ![macOS 版 LeviLauncher 中实例 Survival、玩家 Steve 的“资源管理”页面：“导入资源”按钮及其菜单，下方是“行为包”（1）和“资源包”（2）卡片。](../../play/images/zh-Hans/add-ons-macos-01-import.svg)

== Android
**导入文件：**

1. 将 `.mcpack` 或 `.mcaddon` 文件下载到你的设备上。
2. 在 LeviLauncher 中打开当前实例的内容页面。你可以在这里导入世界、资源包、行为包和皮肤包（`.mcworld`、`.mcpack` 和 `.mcaddon` 文件）。
3. 选择 `.mcpack` 或 `.mcaddon` 文件进行导入。完成后，你应该能在内容页面的行为包或资源包列表中看到它。

   ![Android 版 LeviLauncher 中实例“Minecraft”的“内容管理”页面，右上角的“导入”菜单已打开，显示“直接导入”和“启动并导入”。](../../play/images/zh-Hans/add-ons-android-01-import.svg)

   ![导入 .mcaddon 后 Android 版 LeviLauncher 的“内容管理”页面：卡片显示“资源包 1”和“行为包 1”。](../../play/images/zh-Hans/add-ons-android-02-packs.svg)

**浏览 CurseForge：**

1. 你也可以在 LeviLauncher 中浏览 CurseForge 内容，查找适用于当前游戏版本的附加包、行为包和资源包。
2. 安装完成后，前往内容页面确认它已出现在行为包或资源包列表中。

**如果无法导入：** 请确认该文件是适用于 Minecraft 基岩版的 `.mcpack` 或 `.mcaddon` 文件。在重要世界上测试行为包之前，请先在内容页面创建备份——备份会保存在启动器管理的备份位置，对于不想丢失的重要世界，建议再额外保存一份副本到应用存储目录之外。详情见[内容管理](https://levimc.org/zh-Hans/LeviLauncher/guide/content-management?platform=android)。

:::

## 3. 在 Minecraft 中启用并游玩

1. 在**启动**页面上，确认**当前实例**是你刚才添加内容的实例，然后点击**启动**。
2. 进入 Minecraft 后，激活刚添加的包：
   - **仅在特定世界生效（行为包和资源包）：** 编辑已有世界（或新建一个世界），在世界设置中打开**行为包**或**资源包**，选中你的包并点击**激活**。如果一个附加包同时包含行为包和资源包，请确认两者都已激活。
   - **在所有世界生效（仅限资源包）：** 打开**设置** → **全局资源**，在那里激活该资源包。
3. 如果行为包使用了实验性功能，Minecraft 可能会提示你在世界设置中开启实验性玩法。请仅在包确实需要时才开启，并先在已备份的世界中测试。
4. 加载进入世界。此时你应该能在游戏中看到对应的纹理、模型或行为效果。

如果在 Minecraft 里没有看到它，请先关闭游戏，检查**当前实例**是否与导入时所选的实例一致，并确认启动器的内容管理区域中确实列出了该包。如果激活后世界无法加载，请在世界设置（或**全局资源**）中停用该包，并确认它支持你当前的 Minecraft 版本。在 macOS 上，如果 Minecraft 无法启动，请检查**设置 → Wine**，并运行**设置 → 其他 → 故障排查 → 运行诊断**。

![LeviLauncher 的“启动”页面：“当前实例”为 Survival，带有“启动”按钮，“资源管理”卡片显示“行为包”1 个、“资源包”2 个。](../../play/images/zh-Hans/add-ons-04-launch.svg)

::: tip 以后更新或移除行为包和资源包
在移除某个世界正在使用的行为包之前，请先在世界设置中停用它并备份世界。在 Windows 和 macOS 上，通过 CurseForge 安装到已隔离 GDK 实例中的内容会显示在**资源管理**的**全部包**下：安装同一 CurseForge 项目的其他文件会替换现有版本，点击**卸载包**会一并移除该包及其安装的行为包和资源包（它安装的世界会被保留）。对于在 Windows 和 macOS 上手动导入的包，你可以从**资源管理**打开其所在文件夹来查看或删除文件。
:::

## 你现在有了什么

- 一个或多个已安装到 LeviLauncher 实例中的行为包或资源包，且无需安装 LeviLamina。
- 一个已经启用了这些包的 Minecraft 基岩版世界。

## 下一步

- 为实例导入自定义地图：[添加地图（世界）](./worlds.md)。
- 使用 LeviLamina 或 Android 原生模组，体验超越附加包的功能：[游玩模组](./install-mods.md)。
- 在 Windows 上配合 Arke 体验光影包：[游玩光影](./shaders.md)。
- 游玩包含模组与各种包的合集：[游玩整合包](./modpacks.md)。
- 进一步了解如何在启动器中整理世界、包和备份：[内容管理（Windows）](https://levimc.org/zh-Hans/LeviLauncher/guide/content-management)或[内容管理（Android）](https://levimc.org/zh-Hans/LeviLauncher/guide/content-management?platform=android)。
- 深入了解 CurseForge 跟踪与包管理：[模组与集成（Windows）](https://levimc.org/zh-Hans/LeviLauncher/guide/mods-integrations)或[模组与集成（Android）](https://levimc.org/zh-Hans/LeviLauncher/guide/mods-integrations?platform=android)。
