# 安装链接

本页介绍 `levimc://` 链接：链接的构成、打开链接时 `lip` 的行为，以及系统如何关联并由 `lip` 打开这类链接。读完后，你可以使用[资源](https://levimc.org/zh-Hans/mods/)页面上的**用 lip 安装**按钮，也可以在自己的页面上放置这类链接。

规范性定义见协议的 [lip-uri(7)](https://github.com/LiteLDev/lip/blob/main/prot/lip-uri.7.scd) 页面。

## 链接

```
levimc://install/<module path>[?version=<version>][&variant=<variant>][&side=<side>]
lip --uri <link>
lip --open <file>
```

例如，以下链接会安装 PLand 的 `headless` 变体的 0.26.1 版本：

```
levimc://install/github.com/IceBlcokMC/PLand?version=0.26.1&variant=headless&side=server
```

| 部分 | 含义 |
| --- | --- |
| `install` | 唯一的操作，不区分大小写。 |
| `<module path>` | 包的仓库，保留大小写，例如 `github.com/LiteLDev/LegacyMoney`。不能是 URL、本地路径或简称：`levimc://install/LeviLamina` 不是有效的链接。主机 `github.com` 为小写。 |
| `version` | 版本，不带前导 `v` 的 SemVer 版本，例如 `0.26.1`。省略时为最新版本。不允许指定分支、标签或提交。 |
| `variant` | 变体。省略时为默认变体。 |
| `side` | 包所针对的游戏端：`server`（`lip`）或 `client`（LeviLauncher），区分大小写。省略时为打开链接的程序所在的端，对 `lip` 而言是服务端。 |

百分号编码的字符（`%2F`）会被解码；`+` 仍保留为 `+`。片段（`#…`）和其他参数会被忽略。如果链接超过 2048 个字符、含有 URI 不允许的字符、使用其他操作、`version`、`variant` 或 `side` 出现两次、`side` 不是 `server` 或 `client`，或者其中的模块路径、版本或变体不受 `lip install` 接受，该链接即视为无效。

链接对应 [`lip install`](commands/install.md) 的包参数 `<module path>[#<variant>][@<version>]`：上面的链接就相当于 `lip install github.com/IceBlcokMC/PLand#headless@0.26.1`。

LeviLauncher 和 LeviLauncher for Android 读取同样的链接。资源页面会按模组运行的端各给出一个链接：**用 lip 安装**（`side=server`）和**用 LeviLauncher 安装**（`side=client`）。旧的 `lip://` 链接不再有效。

## 打开链接

链接只会打开界面。在你确认之前，它不会安装任何内容，也不会替你决定安装位置——一切由你决定。

`lip --uri <link>` 会打开[界面](interface.md)，但与直接运行 `lip` 有以下不同：

1. 如果链接无效，或者标准输入或标准输出不是终端，`lip` 会将错误信息写入标准错误并以非零代码退出。在 Windows 上，如果控制台仅由它独占，它会先等待你按任意键，以便你看清消息。
2. 启动 `lip` 时所在的文件夹不会加入工作区列表。默认选中列表中的最后一个工作区；若列表为空，则不选中任何工作区。
3. 在进行任何其他操作之前，会先弹出**从链接安装**对话框询问是否安装该包。对话框会显示包、[资源](../interface/get_mods.md)中关于它的信息（**名称**、**作者**、**版本**、**变体**、**依赖**），以及将要**安装到**的工作区（可在该处切换工作区）。
4. 如果资源未收录该包或无法读取，对话框会发出警告，并默认高亮“什么都不安装”的选项。如果资源中没有链接指定的版本，同样会发出警告。不过你依然可以像使用 `lip install` 一样继续安装该包。
5. **安装…**会在当前工作区对该包执行 `lip install`：与界面中的其他操作一样，你可以先查看计划，再选择**应用**或**取消**（见[先预览再应用](../interface/tour.md#先预览再应用)）。如果工作区还没有游戏，界面会改为提议为其配置服务器；但如果资源把这个包列为整合包，则照样执行 `lip install`，它会配置该工作区，并请你接受游戏的许可协议。如果未选中工作区，可通过**选择文件夹…**选择一个。
6. 如果你拒绝，则不会安装任何内容，界面继续运行。

如果链接指定的端是 `client`，`lip --uri` 不会执行上述步骤，而是把链接转交给 LeviLauncher（`LeviLauncher --uri <link>`）后退出：它先在 `PATH` 中查找 LeviLauncher，再到 LeviLauncher 安装程序的安装位置查找。找不到时，它会提示该链接是给客户端的，并指向 [LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/)，然后以非零代码退出。

`--uri` 只有在命令行恰好有两个参数且自身作为第一个参数时，才会视为选项。`lip --uri` 的退出方式与界面相同；若触发第 1 步的情况，则以非零代码退出。

## 打开文件

`lip --open <file>` 在界面中打开本地文件（例如从文件管理器打开 `.mcmodpack`、`.mcmod`、`.mcpack`、`.mcaddon` 或 `.mcworld` 文件）：

1. 如果 `<file>` 不是普通文件，或者标准输入或标准输出不是终端，`lip` 会将错误信息写入标准错误并以非零代码退出（在 Windows 上独占控制台时会先等待按键）。
2. 与 `lip --uri` 相同，启动 `lip` 时所在的文件夹不会加入工作区列表，默认选中列表中的最后一个工作区（若为空则不选中）。
3. 如果文件名以 `.mcmodpack` 结尾（不区分大小写），界面会直接开始从该整合包新建工作区，你只需选择目标文件夹。
4. 其他文件（`.mcmod`、`.mcpack`、`.mcaddon`、`.mcworld` 或其他包文件）会弹出**从文件安装**对话框，显示文件路径和将要安装到的工作区（可在对话框中切换），确认后在所选工作区执行 `lip install <路径>`（若工作区尚无游戏，则改为提议先安装服务器）。

`--open` 只有在命令行恰好有两个参数且自身作为第一个参数时才视为选项，退出方式与 `lip --uri` 相同。

## 注册

`lip` 的 Windows Installer 安装包（`.msi`，见[安装 lip](../install.md)）在安装 `lip` 时会一并注册 `levimc` 协议。根据安装 `lip` 时所选的范围（仅当前用户或所有用户），它会在 `HKEY_CURRENT_USER` 或 `HKEY_LOCAL_MACHINE` 的 `Software\Classes\levimc` 下写入以下注册表项，并删除旧版本写入的 `Software\Classes\lip`：

| 键 | 值 | 数据 |
| --- | --- | --- |
| `Software\Classes\levimc` | （默认） | `URL:levimc` |
| `Software\Classes\levimc` | `URL Protocol` | 空字符串 |
| `Software\Classes\levimc\DefaultIcon` | （默认） | `"<directory>lip.exe",0` |
| `Software\Classes\levimc\shell\open\command` | （默认） | `"<directory>lip.exe" --uri "%1"` |

它还会在 `Software\Classes\.<ext>\OpenWithProgids`（`lip.<ext>`）和 `Software\Classes\lip.<ext>\shell\open\command`（`"<directory>lip.exe" --open "%1"`）下将 `lip` 注册为 `.mcmodpack`、`.mcmod`、`.mcpack`、`.mcaddon` 和 `.mcworld` 文件的打开程序，与 LeviLauncher 打开的扩展名一致。

`<directory>` 是末尾带路径分隔符的安装目录。当你打开链接或文件时，Windows 会在独立的控制台中启动 `lip`。卸载 `lip` 时会删除它写入的注册表项（保留其他程序可能使用的 `Software\Classes\.<ext>` 键）。

LeviLauncher 也注册同一协议。两者中后安装的那个会打开所有链接，并把另一端的链接转交给另一个程序。

在 Linux 上，`install.sh` 会通过桌面项（desktop entry）注册 `levimc` 协议（不注册文件类型）。在 macOS 上它不注册协议和文件类型：请在终端中运行 `lip --uri '<link>'` 或 `lip --open '<file>'`，或直接带包参数运行 `lip install`。

## 什么都没有发生时

如果点击**用 lip 安装**按钮后浏览器毫无反应，说明尚未安装 `lip`、不是通过 `.msi`（在 Linux 上为 `install.sh`）安装的，或者安装的旧版本不支持 `levimc://` 链接。请使用 `.msi` [安装 lip](../install.md)，或复制模组页面上显示的 `lip install` 命令，在服务器文件夹中运行。

## 另请参阅

- [界面](interface.md)
- [命令行](cli.md)
- [lip install](commands/install.md)
- [资源](../interface/get_mods.md)
