# lip pkg export

将当前目录中的工作区导出为整合包：一个 ZIP 归档，在另一个工作区中用 `lip install` 安装它即可搭建出同样的服务器。

## 概要

```
lip pkg export [<FILE>] [--id <ID>] [--version <VERSION>] [--name <NAME>] [--no-worlds] [-n | --dry-run] [-h | --help]
```

## 说明

`lip pkg export` 写出当前工作目录（即工作区）的**整合包归档**。该归档是一个 ZIP 包（扩展名为 `.mcmodpack`），其[包文件](../../concepts/lip_toml.md)是一个[整合包](../../concepts/lip_toml.md#整合包)的包文件。它以确切版本列出游戏和工作区从远程仓库安装的每个包，并包含工作区的其余内容：不是由远程仓库的包安装的模组、资源包和行为包、附加包、世界、其他内含文件，以及模组的配置文件。它不包含游戏的任何文件。在另一个工作区中执行 `lip install <FILE>`，就会把它[作为整合包进行设置](install.md#整合包)，安装同样的游戏、加载器和包，并写入这些内容。

`<FILE>` 是归档的路径，默认为当前目录中的 `<name>-<version>.mcmodpack`，其中 `<name>` 是包 ID 的最后一段，`<version>` 是包的版本。lip 先写入归档旁边的一个临时文件，再生成归档，不会创建其他文件。它读取工作区时不获取工作区锁。

在下列情况下，命令会失败且不写入任何内容：

- `<FILE>` 已存在；
- `.lip/journal` 存在（有操作被中断；请先执行任意一次工作区操作来恢复它）；
- 工作区没有[状态文件](../../concepts/state_file.md)、其运行端不是 `server`，或没有游戏；
- `--id` 不是 [Go 模块路径](https://pkg.go.dev/golang.org/x/mod/module#CheckPath)，或 `--version` 不是版本号；或
- 两个世界的文件名相同、两个模组的模组名相同（不区分大小写），或要写入的某个文件的路径中含有 `\`。

`lip pkg export` 不是工作区操作。

在界面里，[开发工具](../../interface/tools.md#导出整合包)页的**导出整合包…** 做的是同一件事。所选文件已存在时，它会询问是否覆盖，而不是失败；新归档写好之后才会替换旧文件。

### 导出的内容

这里，来源是远程仓库的已安装包称为**远程包**；其他已安装的包（从本地路径或 URL 安装）称为**内含包**。状态文件在某个包的文件中列出某个文件时，该包**拥有**这个文件。路径都相对于工作区。工作区中的内容——无论是否由内容包拥有——都作为对应类型的内嵌资源导出，绝不作为依赖，也不放入 `files/`。

- **固定的包**：你显式安装的远程包、加载器（`github.com/LiteLDev/LeviLamina`），以及满足某个内含包依赖的远程包。它们与游戏依赖一起成为整合包的依赖，其文件不会被导出。
- **模组**：带有 LeviLamina `manifest.json` 的内含模组目录 `mods/<m>/`（其下没有任何文件为远程包所拥有），导出时不含其配置文件。
- **附加包**：每个已安装的 `mcaddon` 内容包及其拥有的资源包和行为包目录。
- **资源包和行为包**：每个含有资源包或行为包 `manifest.json` 的目录 `behavior_packs/<d>/` 或 `resource_packs/<d>/`，且其下没有任何文件为远程包所拥有、也没有服务器文件、且不属于要导出的附加包。若多个目录的 pack ID 相同，只导出第一个（`behavior_packs` 优先）。
- **世界**：每个含有 `level.dat` 的目录 `worlds/<d>/`，除非指定了 `--no-worlds`。其文件名是将 `<d>` 中的每个 `*`、`?` 和 `[` 替换为 `_` 后的结果。
- **配置文件**：对每个模组，`mods/<m>/config/` 下名称以 `.json` 或 `.toml` 结尾的文件，以及 `mods/<m>/config.json` 和 `mods/<m>/config.toml`。
- **内含文件**：不是模组（缺少模组清单）的内含模组目录下的文件，以及非内容包的内含包的现存文件；但不包括配置文件、模组、资源包和行为包或世界下的文件，以及 `.lip` 下的文件。

### 归档

| 路径 | 内容 |
| --- | --- |
| `lip.toml` | 下文所述的包文件。 |
| `content/mcmod/<模组名>.mcmod` | 每个内含模组，即其下除配置文件外的文件组成的 ZIP 归档。 |
| `content/mcpack/<pack id>.mcpack` | 每个资源包或行为包，即由其目录下的文件组成的 ZIP 归档。 |
| `content/mcaddon/<键>.mcaddon` | 每个含有包的附加包，即将其每个包置于 `<pack id>/` 下的 ZIP 归档。 |
| `content/mcworld/<文件名>.mcworld` | 每个世界，即由其目录下的文件组成的 ZIP 归档。 |
| `files/<path>` | 每个内含文件 `<path>`。 |
| `config/mcmod/<m>/<path>` | 每个配置文件 `mods/<m>/<path>`。 |

包文件恰好包含以下值：

| 字段 | 值 |
| --- | --- |
| `format` | `4` |
| `id` | `--id`；默认为 `modpack.local/<w>`，其中 `<w>` 是工作区目录名转为小写后，将每段由 `a`–`z` 和 `0`–`9` 以外字符组成的连续部分替换为 `-`，并去掉首尾的 `-`（结果为空时为 `modpack`）。 |
| `version` | `--version`；默认为 `1.0.0`。 |
| `info.name` | `--name`；默认为工作区目录的名称。 |
| `variants` | 变体 `""` 的一个条目，运行端为 `server`，平台为[环境](../../concepts/lip_toml.md#环境)的平台。 |

该条目包含：

- `deps`：`"@modpack" = "*"`，游戏依赖（`github.com/LiteLDev/minecraft`，Linux 服务器构建为 `github.com/LiteLDev/minecraft#linux`，范围为游戏的补丁版本或正式版本），以及每个固定的包的[身份](../../concepts/lip_toml.md#身份)，以其确切版本（不含构建元数据）作为版本范围；
- `assets`（不为空时）：指向 `content/` 下对应文件的内嵌 `mcmod`、`mcpack`、`mcaddon` 和 `mcworld` [资源](../../concepts/lip_toml.md#资源)；有内含文件或配置文件时，再加一个 `self` 资源，其 `place` 将 `files/` 写入工作区根目录，将 `config/mcmod/` 写入 `mods/`（旧版使用 `config/mods/` 的整合包仍照常安装）；
- `preserve`（有配置文件时）：为每个配置文件各写一个只匹配其路径的 glob。

例如，对于一个含有一个来自远程仓库的模组、一个行为包和一个世界的工作区，包文件为：

```toml
format = 4
id = "modpack.local/my-server"
version = "1.0.0"

[info]
name = "My Server"

[[variants.""]]
side = "server"
platform = "win-x64"
deps = { "@modpack" = "*", "github.com/LiteLDev/minecraft" = "1.21.0", "github.com/LiteLDev/LeviLamina" = "1.0.0", "github.com/example/MyMod" = "2.1.0" }
assets = [
  { type = "mcpack", src = "content/mcpack/0f8d2a5e-3c1b-4d7a-9e6f-1a2b3c4d5e6f.mcpack" },
  { type = "mcworld", src = "content/mcworld/Bedrock level.mcworld" },
  { type = "self", place = [{ src = "config/mcmod/", dest = "mods/" }] },
]
preserve = ["mods/MyMod/config/config.json"]
```

安装该整合包时，导出的配置文件会覆盖它所依赖的模组的对应文件，就像一个包覆盖它所依赖的包的文件那样；而安装位置已存在的配置文件会因 `preserve` 而保留。

## 选项

| 选项 | 说明 |
| --- | --- |
| `--id <ID>` | 整合包的包 ID。 |
| `--version <VERSION>` | 整合包的版本。 |
| `--name <NAME>` | 整合包的显示名称（`info.name`）。 |
| `--no-worlds` | 不导出任何世界。 |
| `-n`、`--dry-run` | 输出消息，但不写入任何文件。 |
| `-h`、`--help` | 输出帮助并退出。 |

## 输出

`lip pkg export` 不会向标准输出写入任何内容。它在标准错误上输出的消息会列出每个固定的包及其版本、每个资源包和行为包、每个世界、每个内含模组，以及其余每个内含文件和配置文件。

## 退出状态

| 退出码 | 含义 |
| --- | --- |
| `0` | 归档已写入；或在 `--dry-run` 下，归档本可写入。 |
| 非 `0` | 用法错误，或上述任一失败情况。没有写入任何文件。 |

## 示例

在工作区 `My Server` 中写出 `my-server-1.0.0.mcmodpack`，再在另一个目录中搭建同样的服务器：

```shell
cd "My Server"
lip pkg export
cd ../NewServer
lip install "../My Server/my-server-1.0.0.mcmodpack"
```

指定整合包的 ID、版本和名称，并且不导出世界：

```shell
lip pkg export ../survival-2.0.0.mcmodpack --id github.com/example/survival --version 2.0.0 --name "Survival" --no-worlds
```

## 另请参阅

- [整合包](../../concepts/lip_toml.md#整合包)和[资源](../../concepts/lip_toml.md#资源)
- [`lip install`](install.md#整合包)：安装整合包
- [状态文件](../../concepts/state_file.md)
