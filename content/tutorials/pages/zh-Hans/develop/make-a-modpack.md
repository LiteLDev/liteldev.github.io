# 用 lip 制作整合包

完成本教程后，你将学会手写整合包的 `lip.toml`，按需把基岩版资源包与行为包、世界或模组配置打包进去，在本地空服务器文件夹中用 `lip` 完成测试，并做好在 GitHub 和[资源](https://levimc.org/zh-Hans/mods/)上发布的准备。

## 你需要准备

- 已在电脑上安装 `lip`：参见[开你的第一个服务器](../server/first-server.md)或[从命令行运行服务器](../server/command-line.md)。
- 一个文本编辑器。
- 网络连接，以便 `lip` 从 GitHub 检查并下载游戏、LeviLamina 和模组。
- 可选：如果你想发布整合包，还需要 Git 和一个 GitHub 账号。

::: warning 需要 lip 0.47.0 或更高版本
包含内嵌 `src` 资源的整合包需要 lip 0.47.0 或更高版本。请用 `lip -v` 检查版本，如有需要，请从 [GitHub 上的 lip 发行版](https://github.com/LiteLDev/lip/releases/latest)更新。
:::

在 `lip` 中，**整合包**就是一个普通的包，只不过它的依赖中包含 `"@modpack" = "*"` 和游戏依赖 `github.com/LiteLDev/minecraft`（或其旧别名 `github.com/LiteLDev/bds`）。当其他人用 `lip install` 安装它时，`lip` 会自动配置匹配的游戏版本和 LeviLamina、安装列表中的所有模组，并解压其中打包的内容。

## 1. 选择游戏版本、加载器和模组

在编写 `lip.toml` 之前，先挑选要包含的模组，并确认它们支持相同的游戏版本和 LeviLamina 版本。

1. 打开[资源](https://levimc.org/zh-Hans/mods/)，找到你想包含的各个模组，例如 `LeviOptimize` 和 `LegacyScriptEngine`。
2. 在每个模组的页面上，查看**适用端**以确认它支持服务端，并查看列出的游戏版本。
3. 点击**安装**（或查看**版本**标签页），记下模组的包 ID 和版本号：
   - `github.com/LiteLDev/LeviOptimize`
   - `github.com/LiteLDev/LegacyScriptEngine#lua`（`#lua` 后缀表示选择 Lua 变体；可通过模组页面上的**变体**菜单查看可用变体）

记下一组能相互兼容的游戏版本范围、LeviLamina 版本范围以及各模组的版本范围。`lip` 支持标准的 SemVer 版本范围：

- `"1.21.*"` 匹配任意 `1.21.x` 版本。
- `"^1.0.0"` 匹配从 `1.0.0` 起但不包含 `2.0.0` 的版本。
- `">=1.0.0 <2.0.0"` 显式指定版本下限和上限。
- `"1.2.3"` 仅匹配该精确版本。
- `"*"` 匹配与当前工作区其余内容兼容的任意正式版本。

现在你应该有了一份包 ID 清单以及有交集的版本范围。如果某个模组不支持其他模组共用的游戏版本，请先将其移除或改选另一个游戏版本，再继续下一步。

![levimc.org 上 LeviOptimize 的资源页面：右上角是“安装”按钮，有“版本 (39)”标签页，兼容性信息显示“运行端”为服务端和客户端、“LeviLamina”为 26.60.*。](../../develop/images/zh-Hans/make-a-modpack-02-marketplace.svg)

## 2. 编写 lip.toml

1. 为整合包新建一个文件夹，例如 `my-modpack`。
2. 在 `my-modpack` 中创建一个名为 `lip.toml` 的文件并填入以下内容，将 `<you>` 替换为你的 GitHub 用户名，并根据第 1 步的选择调整各版本范围：

```toml
format = 4
id = "github.com/<you>/my-modpack"
version = "0.1.0"

[info]
name = "My Modpack"
description = "A survival server modpack."
tags = ["game-mechanics"]

[[variants.""]]
side = "server"
platform = "win-x64"

[variants."".deps]
"@modpack" = "*"
"github.com/LiteLDev/minecraft" = "1.26.*"
"github.com/LiteLDev/LeviLamina" = "26.60.*"
"github.com/LiteLDev/LeviOptimize" = "*"
"github.com/LiteLDev/LegacyScriptEngine#lua" = "*"
```

各部分的作用如下：

- `format` 必须为 `4`。
- `id` 是包 ID，需为有效的 [Go 模块路径](https://go.dev/ref/mod#module-path)。如果打算发布到 GitHub，它必须与你的仓库路径一致（`github.com/<you>/<repo>`）。
- `version` 是不带前缀 `v` 的 [SemVer 2.0.0](https://semver.org/) 版本号。
- `[info]` 设置在资源和 LeviLauncher 中显示的 `name`、`description`、`tags` 以及可选的 `logo`（指向图片的 `https://` 网址）。`lip` 本身会忽略 `[info]`。
- `[[variants.""]]` 定义默认变体（`""`）下的一个条目。服务端整合包使用 `side = "server"` 和 `platform = "win-x64"`。即便在 Linux 和 macOS 上，`lip` 也使用 `win-x64`；如果目标平台是 Linux 服务端而非 Windows 服务端，只需把 `"github.com/LiteLDev/minecraft"` 替换为 `"github.com/LiteLDev/minecraft#linux"`，同时保持 `platform = "win-x64"`。
- `[variants."".deps]` 列出依赖项。凡是包含 `/`、`.`、`#` 或 `@` 的键名都必须加上引号：
  - `"@modpack" = "*"` 将该包标记为整合包。设为 `"*"` 以外的任何值都会导致 `lip.toml` 无效。
  - `"github.com/LiteLDev/minecraft"`（或旧别名 `"github.com/LiteLDev/bds"`）是每个整合包的必填项。缺少它时，`lip install` 会失败。
  - `"github.com/LiteLDev/LeviLamina"` 设置加载器版本范围。仅当整合包不使用任何 LeviLamina 模组时才可省略。
  - 其余每一行添加一个模组（以及可选的 `#<variant>`）。

    ![在 Visual Studio Code 中打开的 my-modpack\lip.toml：包含 format = 4、id = "github.com/<you>/my-modpack"、version = "0.1.0"、[info]、带有 side = "server" 和 platform = "win-x64" 的 [[variants.""]]，以及列出 "@modpack" = "*"、"github.com/LiteLDev/bds" = "1.26.*"、"github.com/LiteLDev/LeviLamina" = "26.60.*"、LeviOptimize 和 LegacyScriptEngine#lua 的 [variants."".deps]。](../../develop/images/zh-Hans/make-a-modpack-03-lip-toml.svg)

面向 LeviLauncher 的客户端整合包使用相同的 `lip.toml` 结构，只需设为 `side = "client"`（既可以单独存在，也可以作为第二个 `[[variants.""]]` 条目与 `side = "server"` 并列）。由于 `lip` 只管理服务端工作区，它不会安装 `side = "client"` 条目，这部分由 LeviLauncher 处理。如果你已经在 LeviLauncher 里配好了模组，它的**分享为整合包**功能可以直接为你生成客户端整合包，参见[从 LeviLauncher 导出整合包](./export-modpack-from-levilauncher.md)。

::: tip 已经有配置好的服务器了？
如果你已经用 `lip` 配置好了一个服务器，可以在该服务器文件夹内运行 `lip pkg export`，自动生成一个 `.mcmodpack` 整合包归档——其中包含它的 `lip.toml`、锁定的版本号、资源包与行为包、世界以及模组配置。
:::

## 3. 内嵌资源包与行为包、世界或模组配置（可选）

如果你的整合包只需要资源中的模组，可直接跳到第 4 步。

要把 `.mcpack` 资源包或行为包、`.mcaddon` 附加包、`.mcworld` 世界或自定义模组配置文件一并打包进整合包文件夹，可以把它们放到 `my-modpack` 的子文件夹中，例如：

- `my-modpack/content/packs/my-pack.mcpack`
- `my-modpack/content/worlds/my-world.mcworld`
- `my-modpack/config/mods/LeviOptimize/config/config.json`

然后在 `lip.toml` 的 `[[variants.""]]` 条目中添加 `preserve` 和 `assets`：

```toml
[[variants.""]]
side = "server"
platform = "win-x64"
preserve = ["mods/LeviOptimize/config/config.json"]

[variants."".deps]
"@modpack" = "*"
"github.com/LiteLDev/minecraft" = "1.26.*"
"github.com/LiteLDev/LeviLamina" = "26.60.*"
"github.com/LiteLDev/LeviOptimize" = "*"
"github.com/LiteLDev/LegacyScriptEngine#lua" = "*"

[[variants."".assets]]
type = "mcpack"
src = "content/packs/my-pack.mcpack"

[[variants."".assets]]
type = "mcworld"
src = "content/worlds/my-world.mcworld"

[[variants."".assets]]
type = "self"
place = [{ src = "config/mods/", dest = "mods/" }]
```

![在 Visual Studio Code 中打开的 my-modpack\lip.toml：[[variants.""]] 中的 preserve = ["mods/LeviOptimize/config/config.json"]，以及三个 [[variants."".assets]] 条目：type = "mcpack"（src = "content/packs/my-pack.mcpack"）、type = "mcworld"（src = "content/worlds/my-world.mcworld"）和 type = "self"（place = [{ src = "config/mods/", dest = "mods/" }]）。](../../develop/images/zh-Hans/make-a-modpack-04-assets.svg)

各项资源的处理方式如下：

- `mcpack`（或 `mcaddon`）会将基岩版资源包或行为包解压到 `behavior_packs/<pack ID>/` 或 `resource_packs/<pack ID>/`，并在 `world_behavior_packs.json` 和 `world_resource_packs.json` 中为服务器配置的世界（`server.properties` 中的 `level-name`，未设置时默认为 `Bedrock level`）以及所有由 `mcworld` 资源安装的世界启用它们。
- `mcworld` 仅在 `worlds/<world name>/` 文件夹尚不存在时，才将世界解压到该目录。卸载整合包时绝不会删除世界。
- `self` 通过 `place` 从整合包归档本身复制文件。这里的 `config/mods/` 会写入 `mods/`，覆盖整合包所依赖的模组自带的配置文件（`lip` 会将原始文件保存在 `.lip/overrides/` 中）。
- `preserve` 列出相对于工作区的路径或通配符模式，让 `lip` 在这些文件已存在时不覆盖它们，卸载时也不删除它们。

如果文件托管在 HTTPS 服务器上而不是存放在整合包文件夹内，你也可以在 `mcpack`、`mcaddon` 或 `mcworld` 资源中使用 `urls = ["https://..."]` 代替 `src`。

如果某个内嵌文件缺失，或不是有效的资源包、行为包或世界压缩包，`lip` 会在修改任何文件前直接中止安装并报错。

## 4. 校验 lip.toml

在服务器上测试之前，先检查一下文件。

1. 在 `my-modpack` 目录中打开终端并启动 `lip`：

```bash
cd my-modpack
lip
```

2. 在侧边栏中打开「开发工具」，选中**编辑 lip.toml** 并按 `Enter`。

   ![lip 中 D:\servers\survival 的“开发工具”页面：“编辑 lip.toml”已选中，下方是“迁移 tooth.json”，详情显示 lip.toml 为“已存在”，tooth.json 为“不存在”。](https://levimc.org/lip/screenshots/zh-Hans/tools-01-list.svg)

3. `lip` 会校验每个字段，并联网检查你的依赖项。顶部应该会显示 **✓ 所有内容均有效。**
4. 按 `Esc` 关闭表单，然后退出 `lip`。

如果有字段标有 **✗**，请查看旁边的提示信息，在表单中修正后按 `Ctrl+S` 保存（或直接编辑 `lip.toml`），然后再次检查。如果文件存在 TOML 语法错误，或某个值的类型有误，`lip` 会提示**无法在这里编辑 lip.toml。请先手动修正：**并显示具体错误。

## 5. 在本地测试整合包

在一个干净的空文件夹中测试整合包，这样就能完整看到新用户的安装效果。

1. 在 `my-modpack` 同级新建一个空文件夹，先执行一次试运行：

```bash
mkdir test-server
cd test-server
lip install ../my-modpack --dry-run
```

   输出中应当会出现以 `Dry run:` 开头的几行，列出游戏配置、`github.com/LiteLDev/LeviLamina`、`deps` 中的每个模组（及其依赖项）以及你的整合包。

   ![运行“lip install ../my-modpack --dry-run”后的终端：lip 列出了 bds 1.26.60、LeviLamina 26.60.13、LeviOptimize 0.18.0、LegacyScriptEngine#lua 0.23.2 及其依赖，以及整合包 github.com/steve-example/my-modpack 0.1.0，最后显示“Dry run: nothing was changed.”。](../../develop/images/zh-Hans/make-a-modpack-01-dry-run.svg)

   如果 `lip` 提示找不到匹配你版本范围的游戏和 LeviLamina 版本，或者某个模组无法满足依赖，请调整 `my-modpack/lip.toml` 中的版本范围，然后重新运行 `--dry-run`。

   ::: info 本地路径格式
   无论整合包是否内嵌了文件，传入文件夹路径（`../my-modpack`）都可以正常使用。你也可以传入 `.mcmodpack` 或 `.zip` 压缩包（`./my-modpack.mcmodpack`）；如果整合包没有 `self` 或内嵌的 `src` 资源，还可以直接传入单独的 `.toml` 文件（`../my-modpack/lip.toml`）。
   :::

2. 安装整合包：

```bash
lip install ../my-modpack
```

   出现提示时接受 Minecraft 服务端许可协议（或加上 `--accept-eula` 参数）。完成后，你应该会看到 `✓ Packages installed successfully.`

3. 检查已安装的包并启动服务器：

```bash
lip list
lip run
```

   `lip list` 应当会列出你的整合包（`github.com/<you>/my-modpack@0.1.0`）以及 LeviLamina 和各个模组。在服务器输出中，查看每个模组对应的 `[LeviLamina]` `Loading` 和 `loaded` 日志。如果你内嵌了资源包或行为包、世界或配置文件，请检查 `behavior_packs/`、`resource_packs/`、`worlds/` 和 `mods/`，确认它们都已就位。按 `Ctrl+C` 停止服务器。

   如果某个模组加载失败，输出日志会说明原因；参见 [LeviLamina 故障排查](https://levimc.org/zh-Hans/faq/server/levilamina/errors/)。

## 6. 发布你的整合包

整合包的发布方式与其他 `lip` 包相同，只是不需要构建工作流。

1. 创建一个公开的 GitHub 仓库，其地址与 `lip.toml` 中的 `id` 一致（`github.com/<you>/my-modpack`）。
2. 提交 `lip.toml` 以及所有内嵌文件（`content/`、`config/` 等），并推送到 GitHub。
3. 推送一个与 `lip.toml` 中 `version` 相匹配的 `v<version>` Git 标签（例如 `version = "0.1.0"` 对应 `v0.1.0`），或者在 GitHub 上创建发布版本以同时创建该标签。

   ![位于 ~/modpacks/my-modpack 的终端：“git tag v0.1.0”没有输出，“git push origin v0.1.0”输出“To https://github.com/steve-example/my-modpack.git”和“ * [new tag]         v0.1.0 -> v0.1.0”。](../../develop/images/zh-Hans/make-a-modpack-05-tag.svg)

::: warning 标签必须与 `version` 一致
在标签 `v0.1.0` 处，`lip.toml` 中必须写有 `version = "0.1.0"`。如果两者不一致，`lip`、资源和 LeviLauncher 都会跳过该标签。
:::

标签发布后，在另一个空文件夹中测试从 GitHub 安装：

```bash
lip install github.com/<you>/my-modpack --dry-run
lip install github.com/<you>/my-modpack
```

关于完整的 GitHub 发布流程以及如何将包上架[资源](https://levimc.org/zh-Hans/mods/)，请参阅[用 lip 发布你的模组](./publish-a-package.md)。

## 你现在有了什么

- 一个包含已通过校验的 `lip.toml` 的整合包文件夹，其中定义了游戏版本范围、LeviLamina 范围、模组以及所需的内嵌资源包与行为包、世界或配置文件。
- 一个通过单条 `lip install` 命令从整合包搭建起来的本地测试服务器。
- 一套已准备就绪的包目录结构，打上 GitHub 标签后即可通过 `lip install github.com/<you>/my-modpack` 安装。

## 下一步

- 创建 GitHub 发布版本并将整合包收录到资源：[用 lip 发布你的模组](./publish-a-package.md)。
- 在整合包中同时使用 CurseForge 附加包、资源与行为包、世界和 LeviMC 模组：[结合 CurseForge 与 LeviMC 内容的整合包](./mix-curseforge-and-levimc.md)。
- 直接从 LeviLauncher 生成客户端整合包：[从 LeviLauncher 导出整合包](./export-modpack-from-levilauncher.md)。
- 了解服主如何安装和更新整合包：[用整合包运行服务器](../server/use-a-modpack.md)。
- 了解玩家如何安装和游玩整合包：[游玩整合包](../play/modpacks.md)。
- `lip.toml` 所有字段的完整参考（变体、放置规则、通配符模式、钩子、模板）：[lip.toml](https://levimc.org/zh-Hans/lip/concepts/lip_toml.html)。
