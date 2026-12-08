# 导出 LeviLauncher 整合包

完成本教程后，你将把 LeviLauncher 中配置好的 Minecraft 基岩版实例导出为一个可分享的整合包 `.zip` 文件，检查其中包含的内容、进行测试，并了解如何将其发布到 LeviMC 资源市场。

::: warning 需要 LeviLauncher 1.2.0 或更高版本
将实例导出为整合包需要在 Windows 或 macOS（测试版）上使用 LeviLauncher 1.2.0 或更高版本，或在 Android 上使用 LeviLauncher for Android 1.8.0 或更高版本。
:::

## 你需要准备

- Windows 或 macOS（测试版；参见[安装 LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/install?platform=macos)）上的 LeviLauncher 1.2.0 或更高版本，或 Android 上的 LeviLauncher for Android 1.8.0 或更高版本。
- 一个独立实例，其中已配置好你要分享的模组、配置文件、资源包、行为包或世界。
- 测试或导入导出后的整合包所需的网络连接。

## 1. 准备你的实例

导出前，请先在实例中准备好你要放入整合包的所有内容。如果还没有配置好，参见[玩模组](../play/install-mods.md)、[添加行为包和资源包](../play/add-ons.md)以及[添加地图（世界）](../play/worlds.md)。

调整所有你想保留的模组设置。LeviLauncher 会导出每个模组 `config/` 文件夹中的 `.json` 和 `.toml` 文件，以及 `config.json` 和 `config.toml`。

::: tabs

== Windows
- 使用已开启隔离的 GDK 实例（在**安装实例**页面称为**实例隔离**，在**实例设置** → **启动选项**下称为**启用实例隔离**）。UWP 实例无法导出，因为包引擎不管理它们。
- 要在 LeviLauncher 中编辑模组的配置文件，请打开该模组的详情并点击**配置**。

  ![Survival 的“实例设置”中的“启动选项”标签页：顶部显示“GDK”和游戏版本 1.26.60.05，“启用实例隔离”已打开。](../../develop/images/zh-Hans/export-modpack-00-isolation.svg)

== macOS
与 Windows 相同，但有以下区别：

- UWP 实例仅限 Windows——macOS 上的每个实例都是通过 Wine 运行的 Windows（GDK）实例。请确保已开启隔离（在**安装实例**页面称为**实例隔离**，在**实例设置** → **启动选项**下称为**启用实例隔离**）。
- 如果在测试实例时游戏无法启动，也请检查**设置 → Wine** 和**设置 → 其他 → 故障排查 → 运行诊断**（参见[更新与故障排查](https://levimc.org/zh-Hans/LeviLauncher/guide/update-troubleshooting?platform=macos)）。启动器日志位于 `~/Library/Logs/LeviLauncher/`。

  ![macOS 版 LeviLauncher 中，Survival“实例设置”的“启动选项”标签页：顶部显示“GDK”，“启用实例隔离”已打开。](../../develop/images/zh-Hans/export-modpack-macos-00-isolation.svg)

== Android
- 如果计划包含附加包或世界，请确保实例已开启版本隔离。

  ![Android 版 LeviLauncher 中实例“Minecraft”的“实例设置”中的“启动选项”标签页：“版本隔离”已开启，其余开关为“游戏内模组菜单”和“竖屏启动”。](../../develop/images/zh-Hans/export-modpack-android-03-isolation.svg)

- 基岩版内容会从**内容管理**页面的**存储**下所选的游戏数据存储位置读取（默认为内部存储；开启隔离时，选项显示为**版本隔离（内部/外部）**）。

  ![Android 版 LeviLauncher 中实例“Minecraft”的“内容管理”页面，已打开“存储位置”菜单：已选中“版本隔离 (内部)”，下方是“版本隔离 (外部)”。](../../develop/images/zh-Hans/export-modpack-android-04-storage.svg)

- 世界会原样复制，包括保存在世界内的玩家数据（例如 `~local_player`）。

:::

启动一次实例并加载你的世界，确认所有内容都能正常协同工作。当游戏顺利启动，且模组、配置、附加包和世界都按预期加载时，就可以准备导出了。如果游戏无法启动，请在**模组**页面禁用最近添加的模组后再试。

## 2. 将实例导出为整合包

::: tabs

== Windows
1. 在**启动**页面上，在实例选择器中选中要导出的实例。
2. 点击实例选择器旁边的齿轮按钮（快捷操作），选择**实例设置**。
3. 在**分享为整合包**部分点击**导出整合包**。

   ![实例“Survival”的“实例设置”中的“管理”标签页：“分享为整合包”区域和“导出整合包”按钮。](../../develop/images/zh-Hans/export-modpack-01-share.svg)

4. 填写元数据表单：
   - **ID**（默认为 `modpack.local/<slug>`）
   - **版本**（默认为 `1.0.0`）
   - **标题**
   - **描述**

     ![实例“Survival”的“导出整合包”对话框：“名称”为 Survival，“版本”为 1.0.0，“包 ID”为 modpack.local/survival，“描述”为空。](../../develop/images/zh-Hans/export-modpack-02-form.svg)

5. 查看按分组排列的可勾选预览列表，其中会显示每一项及其大小。取消勾选任何你不想包含的项目。取消勾选模组也会同时排除其配置文件。

   ![滚动到内容列表的“导出整合包”对话框：“依赖”、“模组配置”和“世界”（“Survival World”和“Skyblock”）下的已勾选项，以及“导出…”按钮。](../../develop/images/zh-Hans/export-modpack-03-preview.svg)

6. 在保存对话框中选择文件夹和文件名，写入 `.zip` 文件。

导出完成后，你应该会在所选位置看到该 `.zip` 文件。如果某个实例无法导出，请确认它是 GDK 实例而非 UWP 实例。

**通过命令行导出**

你也可以在 PowerShell 中使用 `instance export` 导出实例。先用 `--dry-run` 预览将要包含的内容（通过管道传给 `Out-String`，让 PowerShell 等待输出完成）：

```powershell
LeviLauncher.exe instance export -i Survival --dry-run | Out-String
```

然后带上元数据参数运行导出命令，对不想包含的项目使用 `--exclude` 排除：

```powershell
LeviLauncher.exe instance export -i Survival --id modpack.local/survival --pack-version 1.0.0 --title "Survival" --description "My survival modpack" | Out-String
```

运行 `LeviLauncher.exe help instance export | Out-String` 可查看所有参数和示例。

== macOS
与 Windows 相同，但有以下区别：

- UWP 实例仅限 Windows，因此 macOS 上的每个实例都是 GDK 实例。
- 通过命令行导出时，请在终端中运行 `/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher`，而非在 PowerShell 中运行 `LeviLauncher.exe`（无需 `| Out-String`）：

```bash
/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher instance export -i Survival --dry-run
```

```bash
/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher instance export -i Survival --id modpack.local/survival --pack-version 1.0.0 --title "Survival" --description "My survival modpack"
```

运行 `/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher help instance export` 可查看所有参数和示例。

![macOS 版 LeviLauncher 中，Survival“实例设置”的“管理”标签页：“分享为整合包”区域和“导出整合包”按钮。](../../develop/images/zh-Hans/export-modpack-macos-01-share.svg)

== Android
1. 打开**实例设置** → **管理** → **导出为整合包**。

   ![Android 版 LeviLauncher 中“Minecraft”的“实例设置”中的“管理”标签页：显示“导出为整合包”及其“导出”按钮。](../../develop/images/zh-Hans/export-modpack-android-01-management.svg)

2. 编辑包 ID（默认为 `modpack.local/<slug>`）、名称（默认为实例名称）和版本（默认为 `1.0.0`）。
3. 查看预览列表。每一项都有复选框并显示其大小。取消勾选任何你不想包含的项目：
   - 当实例中安装了 LeviLamina 时，无法取消勾选 LeviLamina。
   - 取消勾选依赖、模组或本地包也会同时排除其配置文件。

     ![Android 版 LeviLauncher 的“导出为整合包”对话框，已向下滚动：预览列表显示“依赖（导入时下载）”中的 LeviLamina 26.60.13（“必需”）和“模组配置”中的 AppleSkin，下方是“共享文件：8.9 MB”以及“取消”和“导出”按钮。](../../develop/images/zh-Hans/export-modpack-android-02-preview.svg)

4. 点击**导出**，并在文档选择器中选择 `.zip` 文件的保存位置。写入 ZIP 期间实例会被锁定，如有需要可以取消操作。

导出完成后，`.zip` 文件会保存到你选择的位置，你可以直接通过 Android 分享面板将其分享出去。如果**导出**按钮处于禁用状态，请查看 ID 或版本输入框旁的校验提示，修正无效的包 ID 或版本号。

:::

## 3. 检查 ZIP 中的内容

打开导出的 `.zip` 文件（或在 Windows 或 macOS 上查看 `--dry-run` 的输出），确认其中只包含你打算分享的内容。

你应该会在压缩包根目录看到 `lip.toml`，实例中的内容按如下方式组织：

- **依赖（不打包进压缩包）：** LeviLamina、资源市场包和 CurseForge 包会以精确版本依赖的形式写入 `lip.toml`，而不会被复制到 `.zip` 中。
- **整合包或内容包：** 如果实例安装了 LeviLamina，`lip.toml` 会包含 `"@modpack" = "*"`，使其成为整合包。如果没有 LeviLamina，它就是一个内容包，可在其内容支持的任意游戏版本上使用。
- **模组配置：** 每个模组 `config/` 文件夹下的 `.json` 和 `.toml` 文件，以及 `config.json` 和 `config.toml`，会被打包进压缩包（Windows 和 macOS 上位于 `files/` 下，Android 上位于 `config/mods/` 下）并列在 `preserve` 中。安装时，它们会覆盖对应依赖模组的默认配置文件。
- **世界：** 导出的世界放在 `content/worlds/*.mcworld` 下。
- **附加包：** 未通过远程包安装的资源包、行为包和皮肤包放在 `content/packs/*.mcpack` 下。
- **手动添加的模组和本地包：** 手动添加的模组文件夹以及本地包中的文件放在 `files/` 下。
- **绝不包含：** 游戏本体文件、账号、游戏选项和 `.lip/` 元数据绝不会被包含在 `.zip` 中。

  ![位于 C:\Users\you\Downloads、运行 Windows PowerShell 的 Windows Terminal：“tar -tf Survival.zip”列出了 lip.toml、files/mods/LeviOptimize/config/config.json、content/worlds/Survival World.mcworld 和 content/worlds/Skyblock.mcworld。](../../develop/images/zh-Hans/export-modpack-04-zip.svg)

如果 `lip.toml` 不在压缩包的根目录，LeviLauncher 将无法把该文件识别为整合包。如果你在其中看到了不需要的世界或附加包（例如带有个人玩家数据的私人世界），请重新导出并在预览中取消勾选它。如果某个模组的配置缺失，请确认在预览中已勾选该模组，且其配置文件为 `config/` 下的 `.json` 或 `.toml` 文件，或命名为 `config.json`、`config.toml`。

![在 Visual Studio Code 中打开的导出 Survival.zip 里的 lip.toml：包含 id = "modpack.local/survival"、version = "1.0.0"、preserve = ["mods/LeviOptimize/config/config.json"]，依赖 "@modpack" = "*"、"github.com/LiteLDev/LeviLamina" = "26.60.13"、LeviOptimize 0.18.0、Arke 0.1.9 以及三个确切版本的 curseforge.com 包，还有两个 mcworld 资源（content/worlds/Survival World.mcworld、content/worlds/Skyblock.mcworld）和一个 self 资源（place = [{ src = "files/", dest = "" }]）。](../../develop/images/zh-Hans/export-modpack-05-lip-toml.svg)

## 4. 分享并测试你的整合包

在把 `.zip` 发给别人之前，先自己导入 LeviLauncher 测试一遍。按[玩整合包](../play/modpacks.md)中的步骤导入该文件。

你应该会看到：

- 对于整合包（包含 LeviLamina）：LeviLauncher 会提示创建一个匹配游戏版本和 LeviLamina 的新实例，然后安装依赖、模组配置、附加包和世界。
- 对于内容包（不含 LeviLamina）：LeviLauncher 会将其安装到一个已有的独立实例中。

::: tabs

== Android

![Android 版 LeviLauncher 的“导入包”对话框：Minecraft 1.0.0 是整合包，将新建一个 Minecraft 1.26.60.5 实例并安装 LeviLamina 26.60.13，按钮为“取消”和“新建实例”。](../../develop/images/zh-Hans/export-modpack-android-05-import.svg)

:::

如果导入失败：

- 在 Android 上，如果看到提示要求开启版本隔离，请为目标实例开启版本隔离——基岩版内容无法安装到与其他实例共享数据的实例中。
- 如果某个依赖下载失败，请检查网络连接，并确认该包在资源市场或 CurseForge 上仍然可用。

当测试实例顺利启动并加载了你的模组、配置、附加包和世界后，就可以把 `.zip` 文件发给朋友了（在 Android 上，导出后也可以直接从分享面板发送）。

![LeviLauncher 中导入 Survival.zip 后的“导入整合包”对话框：Survival 1.0.0，适用于 Minecraft 1.26.60.05 与 LeviLamina 26.60.13，有“装入当前实例”和“下载游戏并创建”按钮。](../../develop/images/zh-Hans/export-modpack-04-test.svg)

![macOS 版 LeviLauncher 中导入 Survival.zip 后的“导入整合包”对话框：Survival 1.0.0，适用于 Minecraft 1.26.60.05 与 LeviLamina 26.60.13，有“装入当前实例”和“下载游戏并创建”按钮。](../../develop/images/zh-Hans/export-modpack-macos-04-test.svg)

## 5. 发布你的整合包（可选）

默认的包 ID（`modpack.local/<slug>`）适合直接分享 `.zip` 文件，但如果要发布到 [LeviMC 资源市场](https://levimc.org/zh-Hans/mods/)，则需要一个真实的包 ID 和一个 GitHub 发布版本。

1. 在导出前，于导出对话框中设置一个真实的包 ID（例如 `github.com/owner/repo`），或者直接编辑压缩包内的 `lip.toml`。
2. 参考[制作整合包](./make-a-modpack.md)检查并完善 `lip.toml` 中的元数据。
3. 参考[用 lip 发布你的模组](./publish-a-package.md)，通过 GitHub 发布版本发布该包。

发布后，玩家就能直接在 LeviLauncher 的**资源市场**中找到并安装你的整合包。如果其依赖中包含 `"@modpack" = "*"`，它会出现在**整合包**分类下，并在列表中标有**整合包**标记。如果它没有出现在**整合包**分类下，请确认导出时已包含 LeviLamina，且 `lip.toml` 中存在 `"@modpack" = "*"`。

![levimc.org 的 Marketplace 页面：分类筛选中有“模组”（170）和“整合包”（0），旁边是搜索框和资源列表。](../../develop/images/zh-Hans/export-modpack-06-marketplace.svg)

## 你现在有了什么

- 一个整合包（或内容包）`.zip` 文件，根目录包含 `lip.toml`，并为 LeviLamina、资源市场和 CurseForge 包声明了精确版本依赖。
- 打包好的模组配置覆盖文件、世界、手动添加的附加包和本地模组，且不包含游戏文件、账号或选项。
- 一个经过测试的压缩包，可直接分享或发布到资源市场。

## 下一步

- 把导入方法发给朋友：[玩整合包](../play/modpacks.md)。
- 手动编辑和维护整合包的 `lip.toml`：[制作整合包](./make-a-modpack.md)。
- 将整合包发布到资源市场：[用 lip 发布你的模组](./publish-a-package.md)。
- 在同一个整合包中结合 CurseForge 和 LeviMC 内容：[包含 CurseForge 和 LeviMC 内容的整合包](./mix-curseforge-and-levimc.md)。
- 用整合包运行专用服务器：[使用整合包运行服务器](../server/use-a-modpack.md)。
