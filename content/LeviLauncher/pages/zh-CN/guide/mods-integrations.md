# 模组与集成

LeviLauncher 除了基础启动器功能外，还支持完整的模组工作流。

## 当前可用能力

=== "Windows"

    - 通过 **导入资源** 按钮、拖放文件或用 LeviLauncher 打开文件，导入模组（`.mcmod`、`.zip` 或单个 `.dll`）、世界、资源包和 LeviMC 包（参见[导入模组和包](#import-mods-and-packages)）
    - 启用或禁用已安装的模组
    - 删除不再需要的模组
    - 浏览并获取 CurseForge 资源
    - 使用兼容 [lip](https://github.com/LiteLDev/lip) 的内置包管理器安装 LeviMC 包（lip 使用的格式）
    - 配合 LeviLamina 等加载器使用

    ::: warning 这是高级区域
    模组、加载器与包安装集成的兼容性变化往往更快，尤其是在 Minecraft 预览版（Preview）上。请将其视为高级功能，逐步测试。
    :::

=== "Android"

    - 浏览 **LeviMC** 和 **外部模组** 页面，以及 CurseForge 内容
    - 导入 `.so` 文件、`.zip` 模组包或 `.levipack` / `.mcmod` 包形式的模组
    - 使用兼容 lip 的内置包管理器安装 LeviMC 包（设置中的 **包管理**）
    - 添加 FPS Unlocker、FPS Display、CPS Display、Zoom、Auto Sprint 等内置模块
    - 向游戏加载原生模组（`.so` 库）
    - 在隔离版本中维护带模组的环境

    想开发原生模组？请跟随教程[你的第一个模组](https://levimc.org/zh-Hans/tutorials/develop/first-mod/?platform=android)。

## 推荐的模组工作流

1. 从一个干净的隔离版本开始。
2. 先确认该版本在未加模组时可以正常启动。
3. 每次只添加一个模组或做一小组改动。
4. 每次改动后都重新启动测试。
5. 始终为重要世界保留备份。

## 导入模组和包 <Badge platform="windows" /> {#import-mods-and-packages}

在模组页面和内容页面上，**导入资源** 按钮可以导入任何资源：`.mcworld`、`.mcpack`、`.mcaddon`、`.mcmod`、`.zip`、`.toml`、`.dll` 或文件夹（按钮菜单中的 **选择文件…** 或 **选择文件夹…**）。把文件拖放到这两个页面上，或用 LeviLauncher 打开这些文件，效果相同。文件选择框默认列出 **可导入的文件**，其中已包含 `.zip` 和 `.dll`，不再需要选择 **所有文件 (\*.\*)**。

`.zip` 或文件夹会依次被识别为：LeviMC 包（根目录有 `lip.toml`）、模组（有模组的 `manifest.json`）、世界（有 `level.dat`）或资源包。LeviMC 包会连同它所需的包一起安装；单独的 `.toml` 包文件会安装一个所有文件都需下载的包。只有 `tooth.json` 的包不再能导入。

导入 `.dll` 时会打开 **填写 DLL 模组清单**：填写 **名称** 和 **版本**，选择 **类型**（**由启动器在游戏启动前加载**，即 `preload-native`；或 **由 LeviLamina 加载**，即 `native`），**作者** 可选填。预览会显示将要写入的 `manifest.json`。

## CurseForge <Badge platform="windows" />

**资源中心** 卡片上的 **CurseForge** 列出 CurseForge 上的 Minecraft 基岩版世界、附加包、资源包和皮肤，无需离开启动器即可查找内容。

在隔离的 GDK 实例上，安装某个文件（从其 CurseForge 页面，或使用 `curseforge install`）时，会把它连同它所需的文件安装为包 `curseforge.com/<项目 ID>`。包管理器会追踪它，因此可以更新和卸载（参见[内容管理](./content-management)中的 **所有包**）；安装同一项目的另一个文件会替换它。项目以两个文件同时发布的行为包和资源包，会合并为一个包一起安装。在 UWP 实例和未开启隔离的实例上，以及 1.26.0 及更早版本游戏的皮肤包、需要放入无法自动选定的玩家档案的世界，文件仍会被下载后导入，不会被追踪。

模组可以依赖 `curseforge.com/<项目 ID>`；`levimc://install/curseforge.com/<id>?side=client` 链接会在启动器中打开该项目的 CurseForge 页面。

## LeviMC 包与 LeviLamina <Badge platform="windows" />

LeviLauncher 内置了兼容 [lip](https://github.com/LiteLDev/lip) 的包管理器，无需另外安装 lip 或 .NET 运行时。它遵循 lip 的规范：每个版本的软件包记录在 `.lip/state.json` 中，软件包配置从其 `lip.toml` 读取（仅含 `tooth.json` 的旧软件包仍可使用）。曾用旧版启动器安装过 LeviLamina 或 LIP 软件包的版本（含 `tooth_lock.json`），会在首次执行软件包操作时自动迁移。开启 **使用镜像源** 时，从 GitHub 下载软件包会走[设置](./settings-personalization)中的 **GitHub 代理**；否则直接连接 GitHub（若已设置系统代理，则走系统代理）。在启动器中保存的 GitHub 代理（在设置中，或通过 `LeviLauncher.exe config set github-proxy <URL>`）在这两种情况下都会生效；启动器不会读取 lip 自己的 `config.toml`。下载的包缓存在启动器的 `Cache\Packages` 文件夹中，点击 **清理缓存** 可将其清空。

自 lip v0.40 起，`lip.toml` 与 `.lip/state.json` 中的每个条目都用 `side`（`server` 或 `client`）和 `platform`（.NET 运行时标识符，例如 `win-x64`）表示运行环境；而在 lip v0.39 及更早版本中，这两个字段分别叫作 `platform` 和 `runtime`。由 lip v0.39 及更早版本或旧版启动器写入、仍使用旧键名的 `.lip/state.json`，会在下一次包操作前自动转换：将 `platform` 改名为 `side`，将 `runtime` 改名为 `platform`。若转换后 lip 仍无法读取该文件，启动器会拒绝操作并提示所需的修改：将 `platform` 改名为 `side`、将 `runtime` 改名为 `platform`，或重新安装该版本的软件包。

这类集成更适合习惯使用包管理器或加载器工作流的高级用户。

最佳实践：

- 先从稳定的正式版（Release）开始
- 避免一次改动多个高风险项
- 记录下“最后一次正常运行”的版本组合

要为客户端版本添加 LeviLamina，请跟随教程[玩模组](https://levimc.org/zh-Hans/tutorials/play/install-mods/?platform=windows)。

### LeviMC 页面

**资源中心** 卡片上的 **LeviMC** 会打开 **LeviMC** 页面，它列出了 [levimc.org](https://levimc.org/zh-Hans/mods/) 上提供 Windows x64 客户端构建的模组（即含 `side = "client"` 且 `platform = "win-x64"` 条目的模组）。你可以按名称、ID、作者、标签或简介搜索；按相关性、热度、最近更新或最新发布（首次发布）排序；还可以按游戏版本、LeviLamina 版本、标签（推荐标签即 Modrinth 的模组分类，如前置库、经济，排在最前，也支持排除特定标签）、许可证（宽松等类别或 SPDX ID）、依赖和作者（模组页面上的 **…的更多项目**）筛选。安装模组时会优先选择 `client` 变体，若无则选择默认变体，若仍无则选择第一个含客户端构建的其他变体；你也可以在模组页面中手动改选其他含客户端构建的变体。levimc.org 模组页面上的 **用 LeviLauncher 安装** 按钮是一个 `levimc://install/<mod id>[?version=<version>][&variant=<variant>]&side=client` 链接：它会在正在运行的启动器（或新启动的启动器）中打开该模组，并准备好对应的版本和变体。在你选择实例并确认之前不会安装任何内容；列表中只显示游戏版本受该模组支持的实例（若没有，则显示全部实例）。若所选版本需要其他游戏版本，启动器会提议为它新建实例。指向不在目录中的模组、非 SemVer 版本或其他操作的链接会被拒绝。

每个模组都显示下载量、热度（由星标和下载量算出，与 levimc.org 一致）以及距上次更新的时间。CurseForge 的模组在同一卡片上 **CurseForge** 打开的单独页面里，不会和这些模组混在一起。

## 原生模组 <Badge platform="android" />

原生模组会在游戏进程中运行原生代码。请仅安装来自可信来源的模组，并先在隔离版本中测试。

如需自行开发，请跟随教程[你的第一个模组](https://levimc.org/zh-Hans/tutorials/develop/first-mod/?platform=android)。

## 如果加了模组后出错

- 先禁用最新添加的模组
- 与上一个可正常工作的状态对比
- 进一步测试前，先转移或备份重要世界
- 继续参阅[更新与故障排查](./update-troubleshooting)
