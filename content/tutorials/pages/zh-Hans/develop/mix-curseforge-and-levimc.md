# 结合 CurseForge 与 LeviMC 制作整合包

完成本教程后，你将拥有一个将 LeviMC 资源的 LeviLamina 模组与 CurseForge 上的基岩版附加包、资源包、行为包或世界结合在一起的整合包，只需运行一条 `lip install` 命令或在 LeviLauncher 中导入一次，即可将全部内容一并安装。

## 你需要准备

- 本机已安装 `lip`：参见[开你的第一个服务器](../server/first-server.md)或[从命令行搭建服务器](../server/command-line.md)。
- 一个空白文件夹，用于测试安装你的整合包（例如 `my-test-server`）。
- 可选（如果你希望无需手动编辑 `lip.toml` 就能组装并导出整合包）：Windows 版 LeviLauncher。

::: warning 需要 lip 0.46.0 或更高版本
CurseForge 依赖（`curseforge.com/<project id>`）需要 lip 0.45.0 或更高版本，而本页使用的 `"@modpack"` 虚拟依赖需要 lip 0.46.0 或更高版本。请用 `lip -v` 检查版本，如有需要，请从 [lip 的最新发行版](https://github.com/LiteLDev/lip/releases/latest)安装新版本。如果要在游戏客户端中游玩该整合包，需要 Windows 版 LeviLauncher 1.2.0 或更高版本，或 Android 版 LeviLauncher 1.8.0 或更高版本。
:::

## 1. 收集 LeviMC 和 CurseForge 的包 ID

混合整合包会在 `lip.toml` 的同一个 `deps` 区块中同时列出这两类包。在编写文件前，请先收集好你需要的所有包 ID。

### LeviMC 包

1. 打开[资源](https://levimc.org/zh-Hans/mods/)，找到你要包含的各个模组。
2. 在模组页面上查看**运行端**（服务端、客户端或双端）以及支持的游戏版本，确保整合包里的所有包都兼容同一个游戏版本。
3. 记下每个包的 Go 模块风格 ID（即去掉 `https://` 后的仓库地址），例如 `github.com/LiteLDev/LeviOptimize`。如果包有多个变体，请在末尾加上 `#<variant>`，例如 `github.com/LiteLDev/LegacyScriptEngine#lua`。

   ![levimc.org 上 LeviOptimize 的资源页面：左侧是 README，右侧的“详情”面板显示“资源 ID”为 github.com/LiteLDev/LeviOptimize。](../../develop/images/zh-Hans/mix-curseforge-00-marketplace.svg)

### CurseForge 项目

1. 打开 [CurseForge](https://www.curseforge.com/minecraft-bedrock)，进入你要包含的每个基岩版附加包、资源/行为包或世界的页面。
2. 在项目页面上找到标有 **Project ID** 的编号（例如 `1564118`）。
3. 将其包 ID 写作 `curseforge.com/<project id>`，例如 `curseforge.com/1564118`。

`curseforge.com/<project id>` 并非 Git 仓库。`lip` 会将该项目中每个可下载的 `.mcaddon`、`.mcpack` 和 `.mcworld` 文件视为一个由其 CurseForge 文件 ID 派生的包版本：

- 文件 ID `9757437` 对应版本号 `9757437.0.0`（因此越新的文件版本号越高）。
- Beta 文件以 `-beta` 结尾（例如 `9757437.0.0-beta`），Alpha 文件以 `-alpha` 结尾（例如 `9757437.0.0-alpha`）。版本范围只有在显式指定预发布版本时才会选择它们。
- `"*"` 会安装与当前工作区游戏版本兼容的最新正式版文件。
- `"=9757437.0.0"` 会固定安装该确切文件。

::: info 成对的包与 CurseForge 依赖
许多 CurseForge 项目会在同一次发布中将行为包和资源包作为两个独立的 `.mcpack` 文件上传（例如 `Frontline_BP_v1.2.mcpack` 和 `Frontline_RP_v1.2.mcpack`）。当两个 `.mcpack` 文件具有相同的发布类型和游戏版本、上传时间相隔不超过 30 分钟，且去掉包类型和版本标记（`b`、`r`、`bp`、`rp`、`beh`、`res`、`behavior`、`behaviour`、`behaviors`、`resource`、`resources`、`pack` 以及类似 `v1` 的版本号）后文件名相同时，`lip` 会将它们视为同一个发布版本并一并安装。这些文件在 CurseForge 上列出的必需依赖也会自动安装。
:::

::: tip CurseForge 上适用于 Arke 的光影包
在 LeviLauncher 中，能够通过 Arke 在基岩版上运行的 Java 版光影包（Iris 和 OptiFine）会显示在 CurseForge 市场的**光影（Arke）**分类下。它们同样以 `curseforge.com/<project id>` 包的形式安装，解压到 `mods/arke/shaderpacks/<file name>/`，并依赖 Arke（缺失时会先安装 Arke 及对应的 LeviLamina）。你可以使用相同的 `curseforge.com/<project id>` 语法将它们加入客户端整合包。
:::

在继续之前，请确认你已收集好 LeviMC 模组的 `github.com/...` ID、CurseForge 内容的 `curseforge.com/<project id>` ID，以及它们共同支持的游戏版本。如果某个 CurseForge 项目禁用了第三方程序下载，`lip` 将无法为其创建包——请改选其他项目，或将 `.mcpack`、`.mcaddon` 或 `.mcworld` 文件托管在 HTTPS 上，作为资源文件写入 `lip.toml`。

## 2. 编写 lip.toml

为你的整合包创建一个文件夹（例如 `my-modpack`），并在其中新建一个名为 `lip.toml` 的文件：

```toml
format = 4
id = "github.com/<you>/my-mixed-modpack"
version = "0.1.0"

[info]
name = "My Mixed Modpack"
description = "Combines LeviLamina mods with CurseForge add-ons."
tags = ["adventure"]

[[variants.""]]
side = "server"
platform = "win-x64"

[variants."".deps]
"@modpack" = "*"
"github.com/LiteLDev/minecraft" = "1.26.*"
"github.com/LiteLDev/LeviLamina" = "26.60.*"
"github.com/LiteLDev/LeviOptimize" = "*"
"curseforge.com/1564118" = "*"
"curseforge.com/<another project id>" = "=<file id>.0.0"
```

根据你的整合包调整 `[variants."".deps]` 中的条目：

- `"@modpack" = "*"` 用于将该包标记为整合包。它的值必须为 `"*"`，且 `deps` 中必须包含 `github.com/LiteLDev/minecraft`（或其旧别名 `github.com/LiteLDev/bds`；如果是 Linux 服务端构建，则加 `#linux`）。
- `"github.com/LiteLDev/minecraft"` 和 `"github.com/LiteLDev/LeviLamina"` 用于指定游戏版本和加载器版本。`lip` 会将每个 CurseForge 文件列出的游戏版本及其热修复版本一并匹配——例如，`26.60` 和 `26.62` 都会匹配 `1.26.60` 到 `1.26.69`，而 `1.21.130` 会匹配 `1.21.130` 到 `1.21.139`。
- 将 `github.com/LiteLDev/LeviOptimize`、`curseforge.com/1564118` 和 `curseforge.com/<another project id>` 替换为你选好的包。例如，要固定安装 `curseforge.com/1564118` 中文件 ID 为 `9757437` 的文件，请写作 `"curseforge.com/1564118" = "=9757437.0.0"`。
- 如果还想支持 Windows 版 LeviLauncher，请再添加一个 `side = "client"`、`platform = "win-x64"` 的 `[[variants.""]]` 条目，在其中只列出资源页面支持客户端的模组，以及你的 `curseforge.com/<project id>` 包（或**光影（Arke）**光影包）。

确认 `lip` 能够读取你的文件：

1. 在 `my-modpack` 文件夹中启动 `lip`。
2. 在侧边栏中打开「开发工具」，选中**编辑 lip.toml** 并按 `Enter`。

   ![lip 中 D:\servers\survival 的“开发工具”页面：“编辑 lip.toml”已选中，下方是“迁移 tooth.json”，详情显示 lip.toml 为“已存在”，tooth.json 为“不存在”。](https://levimc.org/lip/screenshots/zh-Hans/tools-01-list.svg)

3. 顶部应当显示 **✓ 所有内容均有效。**

如果有任意条目显示 **✗**，请查看旁边的错误提示并修正其值（按 `Ctrl+S` 保存）。如果 `lip` 提示**无法在这里编辑 lip.toml。请先手动修正：**，请在文本编辑器中修复 TOML 语法或类型错误，然后重新打开该表单。

## 3. 用试运行预览安装

创建一个空白测试文件夹，在不修改任何文件的情况下预览 `lip` 将从 `lip.toml` 安装哪些内容：

```bash
mkdir my-test-server
cd my-test-server
lip install ../my-modpack/lip.toml --dry-run
```

你也可以直接传入整合包文件夹（`../my-modpack`），或根目录包含 `lip.toml` 的 `.zip` 文件。

输出中应当有若干以 `Dry run:` 开头的行，列出：

- 相互兼容版本的 `github.com/LiteLDev/bds` 和 `github.com/LiteLDev/LeviLamina`
- 你的 LeviMC 模组及其依赖
- 你的 `curseforge.com/<project id>` 包（及其解析出的 `<file id>.0.0` 版本）和所有必需的 CurseForge 依赖

  ![运行“lip install ../my-modpack/lip.toml --dry-run”后的终端：lip 列出了 bds 1.26.60、curseforge.com/1564118 9757437.0.0、LeviLamina、LeviOptimize 0.18.0 以及整合包 github.com/steve-example/my-mixed-modpack 0.1.0，最后显示“Dry run: nothing was changed.”。](../../develop/images/zh-Hans/mixed-modpack-01-dry-run.svg)

如果试运行失败：

- **没有满足依赖的版本**：检查各个 CurseForge 项目文件所列出的游戏版本，放宽或调整 `github.com/LiteLDev/bds`（以及 LeviLamina）的版本范围，使每个包都有兼容的发布版本。
- **找不到某个 CurseForge ID 对应的包**：核对 Project ID 编号，确认该项目发布了 `.mcaddon`、`.mcpack` 或 `.mcworld` 文件，并检查作者是否允许第三方下载。
- **无效的 `lip.toml`**：检查 `"@modpack" = "*"` 是否书写无误，以及 `deps` 中是否列出了 `github.com/LiteLDev/bds`。

## 4. 安装并验证整合包

在同一个测试服务器文件夹中，去掉 `--dry-run` 执行安装：

```bash
lip install ../my-modpack/lip.toml
```

出现提示时接受游戏许可协议（在自动化脚本中可传入 `--accept-eula`）。安装完成后，应当会看到：

```text
✓ Packages installed successfully.
```

确认 LeviMC 和 CurseForge 的内容都已放置到服务器预期的位置：

1. 运行 `lip list`，应当能看到你的整合包及其已安装的依赖。
2. 检查 `mods/` 中是否已放入你的 LeviLamina 模组。
3. 检查 `behavior_packs/<pack ID>/` 和 `resource_packs/<pack ID>/` 中是否已放入从 `.mcpack` 和 `.mcaddon` 安装的包（`<pack ID>` 为各包 `manifest.json` 中小写的 `header.uuid`）。
4. 如果你包含了 `.mcworld` 项目，请检查 `worlds/<world name>/`（目录名取自 `levelname.txt` 的第一行；若无该文件，则取去掉扩展名后的文件名）。`lip` 只会在该文件夹尚不存在时解压世界，且这些文件不归任何包所有，因此卸载整合包不会删除你的世界。
5. 打开 `server.properties` 中 `level-name` 指定世界（未设置时默认为 `Bedrock level`）内的 `world_behavior_packs.json` 和 `world_resource_packs.json`，以及通过 `.mcworld` 资源安装的任意世界内的同名文件。你应当能看到包含每个已安装包 `pack_id` 和 `version` 的条目——`lip` 会自动启用它们，并在你日后卸载包时将其移除。

   ![在 Visual Studio Code 中打开的 worlds\Bedrock level\world_behavior_packs.json：包含一条记录，"pack_id" 为 "6eece0a6-45a9-4722-93fb-36b96b436fa2"（curseforge.com/1564118 中“Ore Boost V2.1”的 UUID），"version" 为 [2, 1, 0]。](../../develop/images/zh-Hans/mixed-modpack-02-packs.svg)

如果安装中途失败，`lip` 会自动撤销所有文件更改。请查看报错信息：常见原因包括 CurseForge 压缩包中缺少有效的 `manifest.json` 或 `level.dat`，或者现有的 `world_behavior_packs.json`、`world_resource_packs.json` 文件不是合法的 JSON 数组。

## 5. 另一种方式：在 LeviLauncher 中组装并导出

除了手动编写 `lip.toml`，你也可以直接在 LeviLauncher 1.2.0 或更高版本中组装客户端混合整合包并导出：

1. 在一个启用了实例隔离的 GDK 实例中，从 **LeviMC** 安装模组，并从 **CurseForge**（或使用 `curseforge install`）安装附加包、资源/行为包、世界或**光影（Arke）**。LeviLauncher 会将这两类内容都作为包进行管理——你可以在**资源管理** → **包**中查看它们。

   ![LeviLauncher 中实例“Survival”的“全部包”页面：“Complementary Shaders - Reimagined”和“Faithful 32x: Bedrock”带有“CurseForge”标签，“LeviOptimize”（0.18.0）带有“LeviMC”标签，每项都有“卸载包”。](../../develop/images/zh-Hans/mix-curseforge-01-packages.svg)

2. 打开该实例的**实例设置**，在**分享为整合包**部分点击**导出整合包**（或在命令行中运行 `instance export`；可使用 `--dry-run` 预览要分享的内容，或使用 `--exclude` 排除指定项）。
3. 确认预览信息后，保存导出的 `.zip` 文件。

LeviLauncher 会自动生成一个根目录包含 `lip.toml` 的整合包 `.zip`：

- 绝不会包含游戏本体文件。
- 从外部安装的包——LeviLamina、LeviMC 模组和 CurseForge 包——会以固定版本依赖的形式写入 `lip.toml`。
- 模组配置文件（`config/` 下的 `.json` 和 `.toml` 文件，以及 `config.json` 和 `config.toml`）会被打包进去，并在安装时覆盖模组自带的文件。
- 手动添加的世界、资源/行为包和模组，以及本地包中的文件，都会一并打包进 `.zip`。
- 包含 LeviLamina 的导出包会被标记为整合包（`@modpack`）；不包含 LeviLamina 的包则可用于其内容支持的任意游戏版本。

当他人在 LeviLauncher 中导入该 `.zip` 时——无论是在**内容管理**或**模组**页面点击**导入资源**、将文件拖入窗口、使用启动器直接打开，还是运行 `instance create --modpack <file>`——LeviLauncher 都会提供选项，按整合包适配的游戏和 LeviLamina 版本创建新实例，或直接安装到当前实例中。完整操作步骤见[从 LeviLauncher 导出整合包](./export-modpack-from-levilauncher.md)。

## 你现在有了什么

- 一个可用的 `lip.toml` 整合包（或从 LeviLauncher 导出的整合包 `.zip`），同时包含 LeviMC 资源模组以及 CurseForge 附加包、资源/行为包、世界或光影包。
- 一次经过验证的服务器安装：`lip` 会将模组安装到 `mods/`，将行为包和资源包解压到 `behavior_packs/` 和 `resource_packs/`，在世界的 JSON 文件中自动启用它们，并将 `.mcworld` 解压到 `worlds/`。
- 一种可复现的方法，既可以固定确切的 CurseForge 文件版本，也可以自动跟踪最新的兼容发布版。

## 下一步

- 将整合包发布到 GitHub，让其他人可以通过仓库 ID 安装：[用 lip 发布你的模组](./publish-a-package.md)。
- 进一步了解整合包结构、配置覆盖与多变体包：[制作整合包](./make-a-modpack.md)。
- 在 LeviLauncher 中安装并游玩整合包：[游玩整合包](../play/modpacks.md)。
- 在专用服务器上部署整合包：[用整合包运行服务器](../server/use-a-modpack.md)。
- 阅读关于 `lip.toml`、CurseForge 包和基岩版内容的完整规范：[lip.toml](https://levimc.org/zh-Hans/lip/concepts/lip_toml.html)。
