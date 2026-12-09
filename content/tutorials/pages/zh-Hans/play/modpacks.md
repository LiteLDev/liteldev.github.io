# 安装并游玩整合包

学完这篇教程，你会在 LeviLauncher 中安装好一个整合包——无论是来自 LeviMC，还是别人分享给你的 `.zip` 文件——并准备好一个可直接游玩的实例，包含对应的 Minecraft 版本、LeviLamina、模组、内容包和世界。

::: warning 需要 LeviLauncher 1.2.0（Windows、macOS）或 1.8.0（Android）及更高版本
安装整合包需要 Windows 或 macOS 版 LeviLauncher 1.2.0 或更高版本，或 Android 版 LeviLauncher 1.8.0 或更高版本。
:::

::: info 整合包里有什么？
整合包是一种在 `lip.toml` 中声明了虚拟依赖 `"@modpack" = "*"`，并标明其适配的 Minecraft 与 LeviLamina 版本的包。整合包 `.zip` 可能包含世界、行为包、资源包、皮肤包、模组和模组配置，但绝不包含游戏本体文件——LeviLauncher 会自动复用或为你下载对应的游戏版本及远程依赖。
:::

## 你需要准备

- 已安装并完成初始设置的 LeviLauncher。如果还没准备好，请先阅读[从零开始玩 Minecraft 基岩版](./get-started.md)。
- 网络连接，用于下载游戏版本（如果尚未下载）、LeviLamina 以及整合包的依赖。

::: tabs

== Windows
- 64 位的 Windows 10 或 Windows 11，以及 LeviLauncher 1.2.0 或更高版本（[安装 LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/install?platform=windows)）。
- 购买过 Minecraft 基岩版的 Microsoft 账户（且至少在这台电脑上从 Microsoft Store 安装过一次）。

== macOS
- 搭载 Apple 芯片的 Mac，运行 macOS 15 或更高版本并已安装 Rosetta 2，以及 LeviLauncher 1.2.0 或更高版本（测试版，从 **Pre-release** 中的 `LeviLauncher-macos-arm64-installer.dmg` 安装；[安装 LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/install?platform=macos)）。
- 在 LeviLauncher 中完成 Wine 设置（在**设置 → Wine** 中，或通过**安装实例**页面上**设置 Wine** 卡片里的**去 Wine 设置**：点击**安装 MetalSharp Wine**；在未安装 Rosetta 2 的 Mac 上，这会打开**安装 Rosetta** 对话框，点击**同意并安装**）。
- 拥有正版 Minecraft 基岩版的 Microsoft 账户（LeviLauncher 通过 Wine 运行 Windows GDK 版游戏；UWP 实例仅限 Windows）。

== Android
- 运行 Android 9 或更高版本的 64 位 ARM（ARM64）设备，以及 Android 版 LeviLauncher 1.8.0 或更高版本（[安装 LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/install?platform=android)）。
- 在这台设备上从 Google Play 购买并安装的 Minecraft 基岩版 1.21.80 或更高版本，以及购买了该游戏的 Google 账号。

:::

## 1. 登录以下载游戏版本

整合包往往需要某个你尚未安装的特定 Minecraft 版本。请先登录，这样 LeviLauncher 才能自动为你下载对应版本。

::: tabs

== Windows
1. 在左侧边栏打开**下载**。
2. 如果页面顶部的横幅显示**未登录**，点击**登录微软账户**（或点击右上角的人像图标），登录购买了 Minecraft 的 Microsoft 账户。

完成后，**未登录**横幅会消失，你的账户会处于已登录状态。如果跳过这一步，LeviLauncher 将无法为新的整合包实例下载游戏版本。

![LeviLauncher 的“下载”页面，带有“未登录”横幅、“登录微软账户”按钮，以及右上角的人物图标。](../../play/images/zh-Hans/modpacks-00-sign-in.svg)

== macOS
与 Windows 相同：Microsoft 登录在 LeviLauncher 中原生运行，且仅提供 Windows（GDK）游戏版本（UWP 实例仅限 Windows）。

![macOS 版 LeviLauncher 的“下载”页面，带有“未登录”横幅、“登录微软账户”按钮，以及右上角的人物图标。](../../play/images/zh-Hans/modpacks-macos-00-sign-in.svg)

== Android
1. 在顶部导航栏打开**下载**。
2. 点击**登录**，用你在 Google Play 上购买了 Minecraft 的 Google 账号登录。

   ![Android 版 LeviLauncher 未登录时的“下载”页面：顶栏选中“下载”，下方是“尚未连接 Google Play”、右上角绿色的“登录”按钮，以及“连接 Google Play”和“使用 Google 登录”按钮。](../../play/images/zh-Hans/modpacks-android-03-sign-in.svg)

完成后，你的 Google Play 账号会在**下载**页面显示为已登录。如果跳过这一步并安装了适配其他游戏版本的整合包，LeviLauncher 会先将你带回**下载**页面进行登录。

:::

## 2. 从 LeviMC 安装整合包

如果你已经有别人发给你的整合包 `.zip` 文件，可以直接跳到第 3 步。

1. 在**启动**页面点击**资源中心**卡片上的 **LeviMC**（你也可以在 [levimc.org/mods](https://levimc.org/zh-Hans/mods/) 上浏览整合包）。
2. 打开筛选条件。在**分类**下选择**整合包**（而不是**模组**）。列表中每个整合包都带有**整合包**标记。
3. 使用搜索框（Windows 和 macOS 上显示为**搜索资源…**）或直接浏览列表，然后打开你想玩的整合包。
4. 打开它的版本列表，选择你要安装的版本。

::: tabs

== Windows

![LeviLauncher 的“LeviMC”页面，“筛选”已展开并在“类别”下选了“整合包”：列表中是 Steve 的“Skyblock Starter”，带有“整合包”标签。](../../play/images/zh-Hans/modpacks-01-category.svg)

== Android

![Android 版 LeviLauncher“LeviMC”上的“筛选”面板：“类别”下选中了“整合包（3）”，底部是“显示 3 个结果”按钮。](../../play/images/zh-Hans/modpacks-android-01-category.svg)

:::

::: tabs

== Windows
1. 点击该整合包版本对应的**安装**。
2. 在**选择目标实例**中，选择安装到已有实例，或让 LeviLauncher 按整合包适配的 Minecraft 和 LeviLamina 版本新建一个实例。
3. 如果需要新建实例，LeviLauncher 会复用已下载的对应游戏版本安装包，或先下载该安装包，接着安装带 LeviLamina 的实例，最后安装整合包及其依赖。

   ![整合包“Survival Plus”版本 1.1.0 的“选择目标实例”对话框：“Survival”（1.26.60.05）与 Minecraft 1.26.51.01 及 LeviLamina 26.51.9 不兼容，下方是“新建 Minecraft 1.26.51.01 实例”按钮。](../../play/images/zh-Hans/modpacks-02-new-instance.svg)

完成后，界面会提示“安装成功”，整合包里的模组也会出现在**启动**页面的**模组**卡片中。如果 **LeviMC** 中没有显示任何结果，请清除除**分类** → **整合包**以外的其他筛选条件。如果游戏下载失败，请确认你已在**下载**页面登录 Microsoft 账户。

== macOS
与 Windows 相同，但有以下区别：

- 创建带 LeviLamina 的新实例时，保持 **Install LeviWineBridge**（**推荐**）处于开启状态（你也可以稍后在**实例设置 → 加载器**中安装、启用或更新它）。
- 如果 Wine 尚未就绪，**安装实例**页面会显示带有**去 Wine 设置**的**设置 Wine** 卡片，且在 Wine 就绪前**安装**按钮会保持禁用状态。点击**去 Wine 设置**，然后点击**安装 MetalSharp Wine**（在未安装 Rosetta 2 的 Mac 上，这会打开**安装 Rosetta** 对话框，点击**同意并安装**）。
- 包的安装脚本和模组会通过 Wine 运行。

  ![macOS 版 LeviLauncher 的“LeviMC”页面，打开了“筛选”并选中“整合包”：Skyblock Starter，作者是 Steve，标有“整合包”。](../../play/images/zh-Hans/modpacks-macos-01-category.svg)

  ![macOS 版 LeviLauncher 中整合包 Survival Plus 1.1.0 的“选择目标实例”对话框：Survival（1.26.60.05）与 Minecraft 1.26.51.01 和 LeviLamina 26.51.9 不兼容，下方有“新建 Minecraft 1.26.51.01 实例”按钮。](../../play/images/zh-Hans/modpacks-macos-02-new-instance.svg)

== Android
1. 点击你要安装的整合包版本（整合包版本带有**整合包**标记）。
2. 查看安装对话框中的主按钮：
   - 如果该整合包与当前所选实例匹配，直接安装到该实例即可。
   - 如果该整合包需要不同的游戏版本或 LeviLamina 版本，或者你还没有实例，主按钮会变为**为 Minecraft `<version>` 新建实例**。

     ![Android 版 LeviLauncher 中整合包 1.2.0 版本的“选择目标实例”对话框：所选的“Minecraft (1.26.60.5)”不兼容，主按钮为“新建 Minecraft 1.26.50.2 实例”。](../../play/images/zh-Hans/modpacks-android-02-new-instance.svg)

3. 点击**为 Minecraft `<version>` 新建实例**。LeviLauncher 会从 Google Play 下载该 Minecraft 版本（若尚未下载），将其导入为新实例并选中，然后安装 LeviLamina 和该整合包。

完成后，**启动**页面的**当前实例**会自动切换为这个新实例，并且已装好 LeviLamina 和整合包。如果你尚未登录 Google Play，LeviLauncher 会先跳转到**下载**页面。如果导入游戏后安装 LeviLamina 或整合包失败，LeviLauncher 会保留这个新实例并显示错误提示。

:::

## 3. 或者从 ZIP 文件安装整合包

如果有人发给你一个整合包 `.zip` 文件，LeviLauncher 会读取压缩包根目录下的 `lip.toml`，自动为你配置实例。

::: tabs

== Windows
1. 用以下任意一种方式导入 `.zip` 文件：
   - 打开**模组**页面（**管理模组**）或内容页面，点击**导入**，然后选择该 `.zip` 文件。
   - 直接将该 `.zip` 文件拖放到上述任意页面上。
   - 直接用 LeviLauncher 打开该 `.zip` 文件。
2. LeviLauncher 会识别出这是一个整合包，并提示你按整合包适配的 Minecraft 和 LeviLamina 版本新建一个实例，或者安装到当前实例中。
3. 选择新建实例（或安装到当前实例）。如果新建实例所需的游戏安装包尚未下载，LeviLauncher 会先下载它，并在进入实例安装界面时将整合包加入队列，随后依次安装实例、LeviLamina 和整合包。

   ![整合包“Survival Plus”版本 1.1.0 的“导入整合包”对话框：显示需要 Minecraft 1.26.51.01 和 LeviLamina 26.51.9，按钮包括“装入当前实例”和“下载游戏并创建”。](../../play/images/zh-Hans/modpacks-03-import.svg)

如果你更习惯使用命令行，LeviLauncher 的 CLI 命令 `instance create --modpack <file>` 可以一步完成为整合包 `.zip` 创建新实例并安装的全部流程。

完成后，新实例（或你的当前实例）就已安装好该整合包的模组、配置、内容包和世界。如果 LeviLauncher 没有提示新建实例，说明该 `.zip` 根目录下没有 `lip.toml`，或者其中的 `lip.toml` 未包含 `"@modpack" = "*"`，因此它会作为普通的包、模组、世界或内容包导入。仅包含旧版 `tooth.json` 的压缩包不再作为 LeviMC 包导入。

== macOS
与 Windows 相同，但有以下区别：

- 创建带 LeviLamina 的新实例时，保持 **Install LeviWineBridge**（**推荐**）处于开启状态（也可以稍后在**实例设置 → 加载器**中管理它）。
- 命令行模式在 macOS 上同样可用，可通过 `/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher` 调用。
- 包的安装脚本和游戏会通过 Wine 运行。

  ![macOS 版 LeviLauncher 中 Survival Plus 1.1.0 的“导入整合包”对话框：需要 Minecraft 1.26.51.01 和 LeviLamina 26.51.9，按钮为“装入当前实例”和“下载游戏并创建”。](../../play/images/zh-Hans/modpacks-macos-03-import.svg)

== Android
1. 用 LeviLauncher 打开 `.zip` 文件（例如从文件管理器或下载列表中打开），或打开**模组**页面（点击**模组**卡片上的**管理**）并点击**添加模组**。
2. LeviLauncher 会检查 `.zip` 根目录下的 `lip.toml`：
   - **如果包含 `"@modpack" = "*"`**：LeviLauncher 会选中匹配的 Minecraft 和 LeviLamina 版本并请你确认。确认后，它会从 Google Play 下载游戏（或复用已有下载），将其导入为新实例并选中，然后安装 LeviLamina 和该整合包。

     ![Android 版 LeviLauncher 启动页面上的“导入包”对话框：提示 Skyblock Pack 1.2.0 是整合包，将新建 Minecraft 1.26.50.2 实例并安装 LeviLamina 26.50.4，按钮为“取消”和“新建实例”。](../../play/images/zh-Hans/modpacks-android-04-import.svg)

   - **如果不包含 `"@modpack" = "*"`**（例如不含 LeviLamina 的纯内容包）：LeviLauncher 会让你选择一个已有实例，并将该包安装进去。

     ![Android 版 LeviLauncher 的“将 Survival Tweaks 1.0.0 安装到”对话框，列出了“Minecraft”和“Skyblock_Pack_1.26.50.2”两个实例，按钮为“取消”。](../../play/images/zh-Hans/modpacks-android-05-choose-instance.svg)

完成后，实例里就已安装好该包的模组、配置、内容包和世界，且其中的内容包已在实例的世界中自动启用。

如果包内包含基岩版内容（世界或内容包），而你选择了未开启版本隔离的实例，安装会在做出任何改动前中止，并提示你先开启版本隔离。如果需要新的游戏版本而你尚未登录 Google Play，LeviLauncher 会将你带到**下载**页面。

:::

## 4. 启动游玩

1. 在**启动**页面上，确认**当前实例**显示的是该整合包的实例。如果不是，打开实例选择器并选中它。
2. 点击**启动**开始游戏。
3. 等待 Minecraft 进入标题画面。打开整合包附带的世界，或新建一个世界，开始游玩。

启动成功后，Minecraft 会带着整合包对应的 LeviLamina 版本、模组、模组配置、资源包、行为包和世界就绪运行。整合包附带的世界会与你原有的世界一同显示，不会覆盖现有世界。

::: tabs

== Windows
- 你可以在**模组**页面（**管理模组**）以及**资源管理** → **包**中查看整合包安装的所有内容。
- 如果 LeviLauncher 提示**缺少 GameInput 组件**、**缺少 Microsoft Gaming Services** 或**缺少 Visual C++ 运行库**，请按提示安装对应组件，然后再点击**启动**。
- 如果提示“当前账户没有此版本的授权。”，请点击右上角的人像图标，登录购买了 Minecraft 的 Microsoft 账户，然后重新启动。
- 如果游戏无法启动，可在**模组**页面逐个禁用模组以排查问题，或查看[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting)。

  ![LeviLauncher 的“启动”页面：“当前实例”为装有 LeviLamina 的 Survival，“启动”按钮启动游戏，“模组”卡片列出了 LiteLDev 的 LeviOptimize v0.18.0 和 Arke v0.1.9。](../../play/images/zh-Hans/modpacks-04-launch.svg)

== macOS
在查看模组（**模组** / **管理模组**）、查看包（**资源管理** → **包**）以及登录购买了 Minecraft 的 Microsoft 账户方面与 Windows 相同，但有以下区别：

- Windows 组件提示（**缺少 GameInput 组件**、**缺少 Microsoft Gaming Services**、**缺少 Visual C++ 运行库**）不适用于 macOS；GDK 兼容组件会在首次启动时自动部署。
- 当游戏要求你登录 Xbox 时，LeviLauncher 会显示 **Minecraft 登录**界面并提供一个 Microsoft 登录代码——请在浏览器的 Microsoft 验证页面上确认你的账户。
- 如果 Minecraft 无法启动，打开**设置 → Wine** 安装或重试 **Install MetalSharp Wine**（或在终端中运行 `/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher doctor --fix wine`），并运行**设置 → 其他 → 故障排查 → 运行诊断**。你也可以在**模组**页面逐个禁用模组，在 `~/Library/Logs/LeviLauncher/` 中查看启动器日志（数据根目录为 `~/Library/Application Support/LeviLauncher/`），或查看[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting?platform=macos)。

  ![macOS 版 LeviLauncher 的“启动”页面：“当前实例”为装有 LeviLamina 的 Survival，“启动”按钮启动游戏，“模组”卡片列出了 LeviWineBridge v0.1.7、LeviOptimize v0.18.0 和 Arke v0.1.9。](../../play/images/zh-Hans/modpacks-macos-04-launch.svg)

== Android
- 点击**模组**卡片上的**管理**，可以查看或开关实例中已安装的模组。

  ![Android 版 LeviLauncher 的“启动”页面：“当前实例”为“Skyblock_Pack_1.26.50.2”，“基岩版”旁有“LeviLamina”标签，还有绿色的“启动”按钮，以及列出 AppleSkin、右上角为“管理”的“模组”卡片。](../../play/images/zh-Hans/modpacks-android-06-launch.svg)

- 如果 LeviLauncher 显示**需要 Play 商店版本**，请使用购买了游戏的账号从 Google Play 安装 Minecraft，然后重新启动。
- 如果整合包里的世界或内容包没有出现在游戏中，请注意 LeviLauncher 会将基岩版内容存放在内容页面所示的存储位置（默认为内部存储）；如果 Minecraft 设置为使用另一个存储位置，将无法读取到它们。
- 如果游戏无法启动，可在**模组**页面逐个关闭模组，或查看[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting?platform=android)。

:::

## 你现在有了什么

- 一个已按整合包所需的 Minecraft 版本和 LeviLamina 版本配置好的 LeviLauncher 实例。
- 已安装并随时可启动游玩的整合包模组、模组配置、内容包和世界。

## 下一步

- 把你自己的配置分享给朋友：[从 LeviLauncher 导出整合包](../develop/export-modpack-from-levilauncher.md)。
- 用 `lip` 手动构建并发布整合包：[制作整合包](../develop/make-a-modpack.md)。
- 使用整合包搭建专用服务器：[用整合包开服](../server/use-a-modpack.md)。
- 向实例中添加单个模组：[玩模组](./install-mods.md)。
- 管理实例和已安装的包：[模组与集成](https://levimc.org/zh-Hans/LeviLauncher/guide/mods-integrations)（Windows 和 macOS）或 [Android 版模组与集成](https://levimc.org/zh-Hans/LeviLauncher/guide/mods-integrations?platform=android)。
