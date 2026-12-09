# 导入自定义地图

学完这篇教程，你会将一个自定义地图（世界）添加到 LeviLauncher 实例中，在 Minecraft 基岩版里打开游玩，并将其导出备份，方便日后恢复或分享。

::: warning 需要 LeviLauncher 1.2.0 或更高版本
在 Windows 和 macOS 上，统一的**导入资源**按钮、**资源管理**以及 CurseForge 世界包追踪功能需要 LeviLauncher 1.2.0 或更高版本。
:::

## 你需要准备

- 在 Windows 版、macOS 版或 Android 版 LeviLauncher 中有一个可正常运行的 Minecraft 基岩版实例。如果还没有，请先阅读[用 LeviLauncher 玩 Minecraft 基岩版](./get-started.md)。
- 要导入的地图文件（`.mcworld` 文件；在 Windows 和 macOS 上也可以是包含 `level.dat` 的 `.zip` 压缩包或文件夹），或者网络连接以便在启动器内浏览 CurseForge 上的世界。

## 1. 选择合适的实例

导入地图前，先确定要在哪个实例里游玩：

- **独立隔离的实例可以让世界互不干扰。** 为实例开启隔离后，它的世界会保存在该实例自己的工作区中，不会与其他实例或你平时安装的 Minecraft 混在一起。专门建一个实例来放自定义地图，可以让你的主生存世界保持整洁。
- **匹配游戏版本。** 为较新版本 Minecraft 制作的地图可能无法在旧版游戏中打开。先确认地图要求的游戏版本，然后选择运行该版本或更高版本的实例。

在 LeviLauncher 中选中目标实例（在 Windows 和 macOS 上查看**启动**页面的**当前实例**；在 Android 上选择你已隔离的版本）。确认选中了目标实例且它能正常启动后，就可以进入下一步。如果需要其他游戏版本，请先安装一个新的隔离实例。

![LeviLauncher 的“启动”页面，“当前实例”下的实例选择器已展开：Survival（GDK 1.26.60.05，LeviLamina）已勾选。](../../play/images/zh-Hans/add-ons-00-current-instance.svg)

## 2. 将地图添加到实例

你可以导入自己下载的地图文件，也可以在启动器内浏览 CurseForge 上的世界。

::: tabs

== Windows
**导入地图文件**

1. 在**启动**页面上，打开**资源管理**，然后进入世界列表。
2. 通过以下任意一种方式添加地图：
   - 点击**导入资源**（或展开旁边的菜单并选择**选择文件…**），然后选择你的 `.mcworld` 或 `.zip` 文件。文件选择框默认显示**可导入的文件**，其中包含 `.mcworld` 和 `.zip`。
   - 要导入已解压的世界文件夹，展开**导入资源**旁边的菜单，选择**选择文件夹…**。
   - 直接将文件拖放到**内容**页面上，或直接用 LeviLauncher 打开该文件。

     ![LeviLauncher 的“资源管理”页面，“选择玩家”为 Steve，“导入资源”旁的菜单已展开，显示“选择文件…”和“选择文件夹…”。](../../play/images/zh-Hans/worlds-01-import.svg)

3. 等待 LeviLauncher 完成导入。导入 `.zip` 或文件夹时，LeviLauncher 会通过其中的 `level.dat` 文件将其识别为世界（除非压缩包内同时包含优先级更高的 `lip.toml` 或模组 `manifest.json`）。

**从 CurseForge 安装世界**

1. 在**启动**页面上，点击**资源中心**卡片上的 **CurseForge**（早期版本中称为**资源市场**，更早版本的英文界面中称为 **Resource Market**）。
2. 搜索 Minecraft 基岩版世界，打开其页面，并将文件安装到你的实例中。
3. 在开启隔离的 GDK 实例上，LeviLauncher 会将该世界连同其所需的任何文件一起作为受追踪的包（`curseforge.com/<project id>`）安装。你可以在**资源管理**下的**全部包**中查看它；安装同一项目的其他文件时会替换当前版本。在 UWP 实例、未开启隔离的实例，或无法自动选择玩家存档配置的世界中，LeviLauncher 只会下载并导入文件，而不启用包追踪。

导入成功后，新世界会出现在**资源管理**下的实例世界列表中。

如果 `.zip` 或文件夹没有被识别为世界，请检查其中是否包含 `level.dat`，以及它是不是在外层又套了一层压缩包（里面装着 `.mcworld` 文件或另一层文件夹）——请先解压外层压缩包，再导入里面的 `.mcworld` 文件或世界文件夹。

== macOS
与 Windows 相同，但 macOS 仅通过 Wine 运行 Windows（GDK）实例——UWP 实例仅限 Windows。

![macOS 版 LeviLauncher 的“资源管理”页面，“选择玩家”为 Steve，“导入资源”旁的菜单已展开，显示“选择文件…”和“选择文件夹…”。](../../play/images/zh-Hans/worlds-macos-01-import.svg)

== Android
**导入 `.mcworld` 文件**

1. 将地图的 `.mcworld` 文件下载到设备上。
2. 在 Android 版 LeviLauncher 中，打开实例的世界区域并导入该 `.mcworld` 文件。

   ![Android 版 LeviLauncher 中实例“Minecraft”的“内容管理”页面，显示“世界 0”，且“导入”菜单已打开，列出“直接导入”和“启动并导入”。](../../play/images/zh-Hans/worlds-android-01-import.svg)

**浏览 CurseForge**

Android 版 LeviLauncher 同样支持在启动器内浏览 CurseForge 内容。如果你从 CurseForge 或其他网站获取了 `.mcworld` 文件，将其导入到实例的世界区域即可。

导入成功后，该地图会出现在实例的世界列表中。

![导入 .mcworld 后 Android 版 LeviLauncher 的“内容管理”页面：卡片显示“世界 1”。](../../play/images/zh-Hans/worlds-android-02-worlds.svg)

如果你下载的是包含 `.mcworld` 文件的 `.zip` 压缩包，请先解压，再导入 `.mcworld` 文件本身。关于 Android 应用中各个内容区域的介绍，见[内容管理](https://levimc.org/zh-Hans/LeviLauncher/guide/content-management)。

:::

## 3. 在 Minecraft 中打开地图

1. 启动你的实例。在 Windows 和 macOS 上，确认**启动**页面的**当前实例**无误后点击**启动**；在 Android 上，启动你刚导入地图的隔离版本。
2. 在 Minecraft 标题画面中，前往**游戏** → **世界**。
3. 选择你添加的地图即可加载进入。

你应该能在**游戏** → **世界**中看到这张地图，点击后即可正常加载。

如果世界没有出现在**游戏** → **世界**里，请关闭游戏，确认你启动的是刚才导入地图的同一个实例——开启隔离的实例之间不会共享世界，也不会与你平时安装的 Minecraft 共享世界。如果游戏因版本不匹配而拒绝打开世界，请在单独的实例中安装一个更新且匹配的游戏版本，再将地图导入进去。在 macOS 上，如果 Minecraft 无法启动，请打开**设置 → Wine** 检查你的 Wine 运行时，或运行**设置 → 其他 → 故障排查 → 运行诊断**（见[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting?platform=macos)）。

![LeviLauncher 的“启动”页面：“当前实例”为 Survival，带有“启动”按钮，“资源管理”卡片显示“世界”2 个。](../../play/images/zh-Hans/worlds-play-01-launch.svg)

## 4. 备份、导出或移除世界

在更新 Minecraft、测试预览版、添加新模组或包，或者编辑世界元数据之前，请先备份重要的世界，并在实例工作区之外至少保留一份副本。

::: tabs

== Windows
**导出与管理世界**

在**启动**页面上打开**资源管理**，然后打开实例的世界列表。在这里，LeviLauncher 的世界工具支持你：

- 将世界导出为备份包（如 `.mcworld` 文件），并保存到实例工作区之外的位置。
- 查看世界信息，并通过启动器安全地重命名世界。
- 编辑指定的 `level.dat` 字段。
- 在需要手动查看或清理文件时打开对应的底层文件夹。

  ![实例“Survival”、玩家“Steve”的“世界列表”页面，列出了“Skyblock”和“Survival World”：悬停在“Survival World”上会显示“备份”和“编辑”等操作按钮。](../../play/images/zh-Hans/worlds-02-backup.svg)

**移除 CurseForge 世界**

如果你在开启隔离的 GDK 实例上通过 CurseForge 安装了世界，打开**资源管理**下的**全部包**即可查看该包及其安装的世界。点击**卸载包**会移除该包以及它安装的所有模组和包，但会保留已安装的世界，以免你的存档被意外删除。要移除世界本身，请从世界列表中将其删除。

== macOS
与 Windows 相同。LeviLauncher 在 macOS 上的默认数据根目录为 `~/Library/Application Support/LeviLauncher/`，因此请将导出的 `.mcworld` 备份保存到该文件夹之外。

![macOS 版 LeviLauncher 中实例 Survival、玩家 Steve 的“世界列表”页面，列出了 Skyblock 和 Survival World，每个世界都显示包括“备份”和“编辑”在内的操作按钮。](../../play/images/zh-Hans/worlds-macos-02-backup.svg)

== Android
**备份、导出及使用世界工具**

在 Android 版 LeviLauncher 中，你可以使用世界区域和世界工具来：

- 为世界创建备份。备份会保存在启动器管理的备份位置中。
- 导出世界，以便在应用存储空间之外额外保留一份副本。
- 编辑世界、创建自定义超平坦世界，或查看并导出其地图。

  ![Android 版 LeviLauncher 中实例“Minecraft”的“世界列表”：世界“My World”带有“编辑”和“更多操作”按钮，右上角是“选择”和“自定义超平坦世界”按钮。](../../play/images/zh-Hans/worlds-android-03-list.svg)

  ![Android 版 LeviLauncher 中世界“My World”的操作菜单，包含“编辑”、“导出”、“备份”、“提取结构”、“传输”和“删除”。](../../play/images/zh-Hans/worlds-android-04-actions.svg)

对于重要的世界，除了启动器内的备份，请务必在应用存储空间之外再保留一份导出的副本。

:::

::: warning 编辑 level.dat 前请先备份
在 Windows 和 macOS 上，`level.dat` 包含敏感的世界元数据。请先导出备份你的世界，且只修改你了解的设置。
:::

将导出的 `.mcworld` 文件或备份保存到实例工作区之外的安全位置后，你就完成了全部步骤；万一出现问题，随时可以重新导入。

## 你现在有了什么

- 一个已导入 LeviLauncher 实例、可在**游戏** → **世界**中游玩的自定义地图。
- 一个开启隔离的实例，让这张地图与你的其他配置和日常游戏存档互不干扰。
- 一份保存在实例工作区之外的备份或 `.mcworld` 导出文件。

## 下一步

- 为世界添加行为包和资源包：[添加行为包和资源包](./add-ons.md)。
- 在 Windows、macOS 或 Android 上玩模组：[玩模组](./install-mods.md)。
- 为实例添加光影：[玩光影](./shaders.md)。
- 将实例连同世界和包一起分享：[从 LeviLauncher 导出整合包](../develop/export-modpack-from-levilauncher.md)。
- 阅读世界、资源包、行为包与包的完整说明：[内容管理](https://levimc.org/zh-Hans/LeviLauncher/guide/content-management)。
- 了解更多关于 CurseForge 和包管理的内容：[模组与集成](https://levimc.org/zh-Hans/LeviLauncher/guide/mods-integrations)。
- 整理、重命名或删除实例：[版本管理](https://levimc.org/zh-Hans/LeviLauncher/guide/version-management)。
- 更改世界或包后无法启动时：[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting)。
