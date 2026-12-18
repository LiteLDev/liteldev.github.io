# lip install

向工作区安装包。

## 概要

```
lip install <PACKAGES>... [--accept-eula] [--accept-rosetta-license] [--no-hooks] [-y | --yes] [-n | --dry-run] [-h | --help]
```

## 说明

`lip install` 执行一次[工作区操作](../cli.md#工作区操作)，将 `<PACKAGES>` 中的每个包及其依赖一并安装到工作区。`<PACKAGES>` 中的每一项都是[包参数](../cli.md#包参数)：

| 形式 | 示例 | 安装的内容 |
| --- | --- | --- |
| `<repo>` | `github.com/user/repo` | git 仓库 `https://<repo>.git` 中版本最高的标签。 |
| `<repo>#<variant>` | `github.com/LiteLDev/LegacyScriptEngine#lua` | 该包的指定变体。以下各形式也可带 `#<variant>`，写在 `@` 之前。 |
| `<repo>@<version>` | `github.com/user/repo@1.0.0` | 标签 `v<version>` 对应的提交。 |
| `<repo>@branch:<name>` | `github.com/user/repo@branch:main` | 该分支当前指向的提交。 |
| `<repo>@tag:<name>` | `github.com/user/repo@tag:nightly` | 该标签当前指向的提交，标签名不限。 |
| `<repo>@rev:<commit>` | `github.com/user/repo@rev:0123456789abcdef0123456789abcdef01234567` | 该提交，必须写全 40 位十六进制数字。 |
| `curseforge.com/<项目 ID>` | `curseforge.com/1564118` | CurseForge 上该基岩版附加包、基岩版包或世界中适用于当前游戏的最新文件。它不是 git 仓库；见 [CurseForge 的包](../../concepts/lip_toml.md#curseforge-的包)。 |
| `curseforge.com/<项目 ID>@<version>` | `curseforge.com/1564118@9757437.0.0` | 该文件：ID 为 9757437 的文件版本是 `9757437.0.0`（beta 或 alpha 文件带 `-beta` 或 `-alpha`）。 |
| `https://` URL | `https://example.com/package.zip` | 该 URL 指向的 ZIP 归档，后面可带 `#<variant>`。 |
| 本地路径 | `./modpack.mcmodpack`、`./MyPack.mcpack`、`./package.zip`、`../MyTool`、`./package.toml`、`C:\Downloads\package.zip` | `.mcmodpack` 归档（仅限整合包）、`.mcmod`/`.mcpack`/`.mcaddon`/`.mcworld` 内容文件（作为内部内容包 `levimc.internal/<类型>/<键>` 安装并保存在 `.lip/local/`）、磁盘上的 ZIP 文件或目录，或只含单个包 `lip.toml` 内容的 `.toml` 文件（该包不能有 `self` 或内嵌资源），后面可带 `#<variant>`。 |

不含 `/` 的 `<repo>` 指 LiteLDev 的仓库，例如 `LeviLamina` 即 `github.com/LiteLDev/LeviLamina`。

具体行为：

- 你指定的包成为**显式安装**的包；原先作为依赖安装的包也会转为显式安装。
- 这些包的依赖作为**依赖包**安装。
- 已安装的包若当前版本仍然适用，则保持不变；否则，依赖包可能会更换版本。
- 不再被任何显式安装的包依赖的包会被卸载。
- 包可以写入它所依赖的包所拥有的文件：这时它[覆盖](../../concepts/lip_toml.md#覆盖依赖的文件)该文件，lip 会把旧文件的副本保存在 `.lip/overrides/` 中。写入其他任何包拥有的文件会失败。
- 所安装的包中的基岩版包（类型为 `mcpack` 和 `mcaddon` 的资源）会写入 `behavior_packs/` 和 `resource_packs/`，并在 `level-name` 所指的世界以及所安装的每个世界（`mcworld` 资源）中，通过 `world_behavior_packs.json` 和 `world_resource_packs.json` 启用。见[基岩版内容](../../concepts/lip_toml.md#基岩版内容)。

遇到以下情况时，命令会在做任何更改前直接报错退出：

- 包参数无效，或者该包不支持运行端 `server` 和平台 `win-x64`。
- 包已经是显式安装的。如需更换版本，请用 [`lip update`](update.md)。（例外：再次安装已显式安装的本地内容包时，若版本不同则会直接替换。）
- 两个参数指定了同一个包。
- 这些包无法同时安装，例如两个模组同名，或某个依赖找不到任何满足条件的版本。
- 操作会改变游戏或加载器（见下文）。

通过 `@branch:`、`@tag:` 或 `@rev:` 安装的包，其版本取自该提交中 `lip.toml` 的 `version` 字段。只要该版本符合要求，这类包同样能满足对同一仓库和变体的依赖。

### 游戏与加载器

**游戏**是工作区的 Bedrock Dedicated Server（不是包），**加载器**是已安装的 `github.com/LiteLDev/LeviLamina` 包；详见 [`lip setup`](setup.md#术语)。

除安装[整合包](#整合包)的情况外，`lip install` 从不更改游戏，也不会安装、卸载或替换加载器。如果保持现有的游戏和加载器不变就无法完成安装（例如某个模组要求更新版本的 LeviLamina），命令会失败，并提示当前的游戏版本、加载器版本以及 `lip setup`。此时请先用 [`lip setup`](setup.md) 配置该模组支持的游戏和加载器，再安装模组。

将 `github.com/LiteLDev/minecraft` 或 `github.com/LiteLDev/bds` 作为包参数传入总会在做出任何更改前失败，并提示使用 `lip setup`：游戏不是包。

在未安装游戏的工作区中，`lip install` **只能安装整合包**。传入其他任何包参数（无论是模组、`LeviLamina` 还是文件包）都会在做出任何更改前失败，并提示使用 `lip setup` 或安装整合包。

### 用 install 进行设置

#### 整合包

`deps` 中有 `"@modpack" = "*"` 的包就是**整合包**（参见[整合包](../../concepts/lip_toml.md#整合包)）：它通过依赖 `github.com/LiteLDev/minecraft`（或其旧别名 `github.com/LiteLDev/bds`）写明自己需要的游戏，也可以写明需要的 LeviLamina；没有游戏依赖的整合包会使命令失败。仅依赖 `github.com/LiteLDev/minecraft` 并不会让一个包成为整合包：这样的包会像其他包一样安装，不会更换游戏。

当某个包参数是整合包时，`lip install` 会连同其余包参数一起作为 [`lip setup`](setup.md) 执行，按整合包的要求选择游戏和加载器：

| 设置项 | 取值 |
| --- | --- |
| 构建 | 整合包依赖 `github.com/LiteLDev/minecraft#linux`（或 `bds#linux`）时为 `linux`；依赖不带变体或带 `#windows` 的游戏时为 `windows`。其他变体会使命令失败。 |
| 加载器与游戏版本 | 整合包不依赖 LeviLamina 时：不安装加载器，游戏取整合包范围内的最新版本。否则：在整合包要求的范围内选出适配整合包范围内某个游戏版本的最新版 LeviLamina，游戏取其中最新的版本。找不到时命令失败。 |

如果同时传入两个整合包参数，命令会失败。在已有游戏的工作区中，若现有游戏已满足整合包要求，则会保留该游戏。[`lip setup`](setup.md) 的所有规则在此同样适用，包括许可协议询问、`--accept-eula`、被排除的包、钩子确认以及系统依赖。

## 选项

| 选项 | 说明 |
| --- | --- |
| `--accept-eula` | `lip install` 为整合包作为设置执行时，直接接受[游戏的许可协议](setup.md#许可协议)，不再询问。其他情况下无效。 |
| `--accept-rosetta-license` | 接受 Rosetta 2 许可协议：搭载 Apple 芯片的 Mac 缺少 Rosetta 2 时，lip 会直接安装而不再询问。参见 [Apple 芯片的 macOS](../../guides/linux_macos.md#apple-芯片的-macos)。 |
| `--no-hooks` | 本次操作不运行任何包的钩子命令。 |
| `-y`、`--yes` | 不再询问即运行尚未确认的钩子命令。不回答其他任何提问（如许可协议或被排除的包）。 |
| `-n`、`--dry-run` | [试运行](../cli.md#试运行)。在消息中列出将要安装、卸载或标记为显式安装的包，但不做任何实际更改。 |
| `-h`、`--help` | 输出帮助信息并退出。 |

## 输出

`lip install` 不产生结果数据，因此不会向标准输出写入任何内容。进度信息和最后一行提示均作为消息写入标准错误。包的钩子命令则会自行向标准输出和标准错误写入内容。

## 退出状态

| 退出码 | 含义 |
| --- | --- |
| `0` | 包已安装，或试运行已完成。 |
| 非 `0` | 用法错误，或安装失败。失败的安装会自动回滚。 |

## 示例

从仓库安装模组的最新版本：

```shell
lip install github.com/LiteLDev/LegacyScriptEngine#lua
```

安装指定版本，并先预览将执行的操作：

```shell
lip install github.com/user/repo@1.0.0 --dry-run
lip install github.com/user/repo@1.0.0
```

在一次操作中安装多个包：

```shell
lip install github.com/user/repo github.com/user/other@2.1.0
```

从分支、URL、ZIP 文件和目录安装：

```shell
lip install github.com/user/repo@branch:main
lip install https://example.com/package.zip
lip install ./package.zip
lip install ../MyTool
```

按项目 ID 安装 CurseForge 上的附加包，或只安装它的某个指定文件：

```shell
lip install curseforge.com/1564118
lip install curseforge.com/1564118@9757437.0.0
```

安装本地的基岩版包或世界文件：

```shell
lip install ./MyPack.mcpack
```

在脚本中用整合包在空目录里一步搭建服务器：

```shell
lip install ./my-server-1.0.0.mcmodpack --accept-eula
```

## 另请参阅

- [管理包](../../guides/managing_packages.md)
- [资源](../../interface/get_mods.md)：在界面中查找和安装模组。
- [`lip setup`](setup.md)、[`lip update`](update.md)、[`lip uninstall`](uninstall.md)、[`lip list`](list.md)
- [lip.toml](../../concepts/lip_toml.md)：什么是包。
