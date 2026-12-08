# 编写并构建 C++ 模组

完成本教程后，你将拥有一个自己编写的 Minecraft 基岩版 C++ 模组：从官方模板创建仓库，在电脑上编译构建，并在游戏中运行。在 Windows 上，你将构建一个 LeviLamina 服务端模组，启动时会在服务器控制台输出一行日志，并添加一个 `/hello` 命令向执行者问好。在 Android 上，你将构建一个打包为 `.levipack` 的原生模组，将其导入 Android 版 LeviLauncher，在游戏启动时向 Android 日志写入一行内容，并提供一个可在 LeviLauncher 中修改的设置项。

第一次操作大约需要一小时，大部分时间会花在安装工具，以及首次构建时下载依赖上。

::: info 两种模组加载器：Windows 使用 LeviLamina，Android 使用 Preloader SDK
Windows 模组由 LeviLamina 加载。Android 原生模组由 [Android 版 LeviLauncher](https://levimc.org/zh-Hans/LeviLauncher/guide/mods-integrations?platform=android) 通过 Preloader SDK（[LiteLDev/preloader-android](https://github.com/LiteLDev/preloader-android)）加载，而非由 LeviLamina 加载，并使用独立的 `pl::` API。两者共享相同的模组结构（`load()`、`enable()`、`disable()` 和 `getSelf()`）。
:::

## 你需要准备

- C++ 基础。如果你刚开始学 C++，可以从 [cppreference.com](https://en.cppreference.com/) 和 [C++ Developer Roadmap](https://roadmap.sh/cpp) 入手。
- 一个 GitHub 账号，用于从模板创建仓库。
- [Git](https://git-scm.com)。

::: tabs

== Windows
- 一台 Windows 10 或 11 电脑（x64）。模组需使用 Windows 工具链构建。
- 一个装有 LeviLamina 的测试服务器，详见[开你的第一个服务器](../server/first-server.md)。本教程以 `D:\servers\survival` 为例。

== Android
- 一台 Windows、Linux 或 macOS 电脑，并安装以下工具：
  - [Android Studio](https://developer.android.com/studio)（也可只安装其命令行工具），用于获取 Android SDK 和 NDK；
  - [CMake](https://cmake.org/download/) 3.22 或更高版本，以及 [Ninja](https://github.com/ninja-build/ninja/releases)；
  - [PowerShell 7](https://learn.microsoft.com/powershell/scripting/install/installing-powershell)（Windows 上也可以使用 Windows PowerShell）；
  - 本机 C++ 编译器：Windows 上安装勾选了 **使用 C++ 的桌面开发** 的 Visual Studio，Linux 和 macOS 上安装 GCC 或 Clang。构建时会在电脑上运行一个小程序，用来生成模组的默认配置。
- 一部 ARM64 架构的 Android 手机（Android 9 或更高版本），已安装 Google Play 版 Minecraft 和 Android 版 LeviLauncher，详见[玩模组](../play/install-mods.md)。
- 可选：[Android 平台工具](https://developer.android.com/tools/releases/platform-tools)（`adb`），并在手机上开启 USB 调试，用于查看日志。

:::

## 1. 安装工具

为你的目标平台安装构建工具链，并在新终端中验证这些工具是否可用。

::: tabs

== Windows
按默认选项安装以下工具：

1. [Git](https://git-scm.com)。
2. [Visual Studio](https://visualstudio.microsoft.com/)（免费的 Community 版即可）。在安装程序中勾选 **使用 C++ 的桌面开发** 工作负载，以安装所需的 Windows SDK 和 C++ 库。
3. [LLVM](https://github.com/llvm/llvm-project/releases/latest)，下载 `LLVM-<version>-win64.exe` 安装程序。安装时勾选将 LLVM 加入 `PATH`。模板使用 LLVM 的 `clang-cl` 进行编译。
4. [xmake](https://xmake.io)，LeviLamina 模组的构建工具。
5. 代码编辑器（可选）：[Visual Studio Code](https://code.visualstudio.com)，搭配 [C/C++](https://marketplace.visualstudio.com/items?itemName=ms-vscode.cpptools)、[XMake](https://marketplace.visualstudio.com/items?itemName=tboox.xmake-vscode) 和 [clangd](https://marketplace.visualstudio.com/items?itemName=llvm-vs-code-extensions.vscode-clangd) 扩展。

打开一个**新的**终端，检查这些工具是否可用：

```powershell
git --version
clang-cl --version
xmake --version
```

终端应输出三个版本号。如果提示某个命令无法识别，请重新安装对应工具，确保将其加入 `PATH`，然后重新打开一个终端。

![C:\Users\you 中的 Windows Terminal（Windows PowerShell）：“git --version”输出“git version 2.56.0.windows.4”，“clang-cl --version”输出“clang version 22.1.8”，“xmake --version”输出“xmake v3.1.2+HEAD.5d21e9daf”。](../../develop/images/zh-Hans/first-levilamina-mod-00-tools.svg)

== Android
1. 在 Android Studio 中打开 **Settings** → **Languages & Frameworks** → **Android SDK**。在 **SDK Platforms** 中勾选 **Android 9.0 (API 28)**。在 **SDK Tools** 中勾选 **Show Package Details**，并在 **NDK (Side by side)** 下勾选 `28.2.13676358`。点击 **Apply**。
2. 记下页面顶部的 **Android SDK Location**，例如 `C:\Users\<you>\AppData\Local\Android\Sdk`。
3. 在新终端中检查其余工具：

   ```powershell
   cmake --version
   ninja --version
   ```

你应该能看到 3.22 或更高版本的 CMake、对应的 Ninja 版本，且 SDK 目录下存在 `ndk\28.2.13676358` 文件夹。如果提示任一命令无法识别，请重新安装对应工具，确保它已加入 `PATH`，然后重新打开一个终端。

![~ 目录下的 macOS 终端：“cmake --version”输出“cmake version 3.22.1”，“ninja --version”输出“1.10.2”。](../../develop/images/zh-Hans/first-android-mod-02-tools.svg)

:::

## 2. 从模板创建仓库

两个平台都提供了官方 GitHub 模板仓库，其中已预置构建文件、清单文件和入门 C++ 源码。

::: tabs

== Windows
1. 先登录 GitHub，打开 [LiteLDev/levilamina-mod-template](https://github.com/LiteLDev/levilamina-mod-template)，点击 **Use this template** → **Create a new repository**。输入仓库名称（例如 `my-mod`）；如果日后打算发布，请将仓库设为公开（public）。

   ![LiteLDev/levilamina-mod-template 的 GitHub 页面（未登录）：右上角是“Sign in”；登录后，“Use this template”按钮在“Notifications”“Fork”“Star”旁边。](../../develop/images/zh-Hans/first-levilamina-mod-01-template.svg)
2. 将仓库克隆到本地项目目录：

   ```powershell
   mkdir D:\projects
   cd D:\projects
   git clone https://github.com/<you>/my-mod
   cd my-mod
   ```

3. 目录中应包含 `xmake.lua`、`lip.toml`、`manifest.json` 等文件，以及含有 `MyMod.cpp` 和 `MyMod.h` 的 `src\mod\` 文件夹。

== Android
1. 登录 GitHub，打开 [levilauncher-android-mod-template](https://github.com/QYCottage/levilauncher-android-mod-template)，点击 **Use this template** → **Create a new repository**，例如命名为 `my-android-mod`。
2. 克隆该仓库：

   ```powershell
   git clone https://github.com/<you>/my-android-mod
   cd my-android-mod
   ```

3. 目录中应该包含 `CMakeLists.txt`、`manifest.json.in`、`scripts\package.ps1`，以及存有 `MyMod.cpp`、`MyMod.h`、`Config.h` 和 `Config.cpp` 的 `src\mod\` 文件夹。

   ![未登录时 QYCottage/levilauncher-android-mod-template 的 GitHub 页面：右上角是“Sign in”，仓库名称旁是“Notifications”、“Fork”和“Star”按钮。](../../develop/images/zh-Hans/first-android-mod-03-template.svg)

:::

## 3. 给模组命名

在编写代码前，先在构建配置中设置模组名称和目标版本。

::: tabs

== Windows
1. 打开 `xmake.lua`。其中的 `target` 就是模组名称：LeviLamina 会显示该名称，模组的文件夹也以此命名。名称只能使用字母、数字和 `-`，不能包含空格：

   ```lua
   target("my-mod") -- Change this to your mod name.
   ```

   本教程保留默认的 `my-mod`。

2. 在同一文件中，固定构建所用的 LeviLamina 版本。其前两段版本号必须与服务器上的 LeviLamina 一致。要查看服务器的版本，可在服务器目录中运行 `lip list`，输出中会有一行形如 `github.com/LiteLDev/LeviLamina@<version>`。然后设置下面的版本范围，并把其中的 `26.60` 换成该版本的前两段数字：

   ```lua
   add_requires("levilamina 26.60.*", {configs = {target_type = get_config("target_type")}})
   ```

3. 修改 `LICENSE` 中的版权人，或替换为你想用的许可证。模板本身采用 CC0，你可以自由选择任意许可证。

   ![在 Visual Studio Code 中打开的模板 xmake.lua：add_requires("levilamina 26.60.*", ...) 指定 LeviLamina 版本，target("my-mod") 指定模组名称。](../../develop/images/zh-Hans/first-levilamina-mod-02-name.svg)

你也可以重命名 `src\mod\` 中的 `my_mod` 命名空间和 `MyMod` 类，不过本教程不做修改。

== Android
打开 `CMakeLists.txt`。文件靠上的几个变量描述了模组信息，构建时会填入模组的 `manifest.json`。修改这些配置：

```cmake
set(MOD_ID "my_android_mod" CACHE STRING "LeviLauncher mod package directory name")
set(MOD_NAME "My Android Mod" CACHE STRING "LeviLauncher mod display name")
set(MOD_AUTHOR "<you>" CACHE STRING "LeviLauncher mod author")
set(MOD_VERSION "0.1.0" CACHE STRING "LeviLauncher mod version")
set(MOD_LIBRARY_NAME "my_android_mod" CACHE STRING "Native library name without lib prefix or .so suffix")
set(MOD_MINECRAFT_VERSIONS "[\"1.26.*\"]" CACHE STRING "Raw JSON array for manifest minecraft_versions")
```

- `MOD_ID` 是模组在手机上的目录名。首次发布后请勿更改：LeviLauncher 的文件路径、Mod Menu 以及用户保存的设置都依赖这个值。
- `MOD_NAME` 是 LeviLauncher 中显示的名称，同时也是 Android 日志中的标签。
- `MOD_MINECRAFT_VERSIONS` 列出模组适配的游戏版本；`*` 匹配版本号的其余部分，空列表 `[]` 表示适配所有版本。请确保其中包含你手机上的 Minecraft 版本。

模板中的 C++ 命名空间和类分别是 `clange_me` 和 `ClangeMeMod`。你可以日后再重命名，本教程暂不修改。

![在 Visual Studio Code 中打开的 Android 模板 CMakeLists.txt：MOD_ID（“my_android_mod”）、MOD_NAME（“My Android Mod”）、MOD_AUTHOR、MOD_VERSION（“0.1.0”）、MOD_LIBRARY_NAME 和 MOD_MINECRAFT_VERSIONS（“[\"1.26.*\"]”）。](../../develop/images/zh-Hans/first-android-mod-04-cmake.svg)

:::

## 4. 编写代码

两种加载器都会按顺序调用模组的生命周期函数：`load()`、`enable()` 和 `disable()`（Android 在最终清理时还会调用 `unload()`）。`load()` 用于与游戏无关的工作（例如读取配置），`enable()` 用于输出日志以及与游戏交互。

::: tabs

== Windows
调用 `load()` 时游戏尚未就绪，因此这里只适合做与游戏无关的初始化（如读取配置文件）。命令注册和事件监听应放在 `enable()` 或之后的阶段。

命令需要在游戏触发 `ServerCommandRegisterEvent` 事件时注册。将 `src\mod\MyMod.cpp` 的内容替换为：

```cpp
#include "mod/MyMod.h"

#include "ll/api/command/CommandHandle.h"
#include "ll/api/command/CommandRegistrar.h"
#include "ll/api/event/EventBus.h"
#include "ll/api/event/command/ServerCommandRegisterEvent.h"
#include "ll/api/mod/RegisterHelper.h"
#include "mc/server/commands/CommandOrigin.h"
#include "mc/server/commands/CommandOutput.h"
#include "mc/server/commands/CommandPermissionLevel.h"
#include "mc/world/actor/player/Player.h"

namespace my_mod {

MyMod& MyMod::getInstance() {
    static MyMod instance;
    return instance;
}

bool MyMod::load() {
    getSelf().getLogger().debug("Loading...");
    return true;
}

bool MyMod::enable() {
    getSelf().getLogger().info("Hello from my first mod!");

    using namespace ll::event;
    EventBus::getInstance().emplaceListener<ServerCommandRegisterEvent>([](ServerCommandRegisterEvent&) {
        auto& command = ll::command::CommandRegistrar::getInstance(false) // false: a server command
                            .getOrCreateCommand("hello", "Says hello.", CommandPermissionLevel::Any);
        command.overload().execute([](CommandOrigin const& origin, CommandOutput& output) {
            auto* entity = origin.getEntity();
            if (entity == nullptr || !entity->isPlayer()) {
                output.success("Hello, console!"); // run from the console or a command block
                return;
            }
            auto* player = static_cast<Player*>(entity); // safe: isPlayer() was checked
            output.success("Hello, {}!", player->getRealName());
        });
    });
    return true;
}

bool MyMod::disable() {
    getSelf().getLogger().debug("Disabling...");
    return true;
}

} // namespace my_mod

LL_REGISTER_MOD(my_mod::MyMod, my_mod::MyMod::getInstance());
```

代码解析：

- `getLogger().info(...)` 向服务器控制台输出一行带有模组名称标记的日志。
- `emplaceListener` 订阅事件。当模组被禁用时，LeviLamina 会自动移除该监听器。
- `getOrCreateCommand` 创建 `/hello` 命令；`CommandPermissionLevel::Any` 允许所有玩家执行（若设为 `GameDirectors` 则仅限管理员）。
- `overload().execute(...)` 为 `/hello` 注册无参重载，并指定命令执行时的回调逻辑。

**游戏类型没有 RTTI：** Minecraft 编译时未启用运行时类型信息（RTTI），因此不能对游戏类使用 `dynamic_cast`。请先检查类型（如代码中的 `isPlayer()`），再使用 `static_cast`。

![在 Visual Studio Code 中打开的 src\mod\MyMod.cpp：enable() 输出“Hello from my first mod!”，ServerCommandRegisterEvent 监听器注册“hello”命令。](../../develop/images/zh-Hans/first-levilamina-mod-03-code.svg)

== Android
模板已内置类型化配置：`src\mod\Config.h` 中的 `ModConfig` 结构体会保存为模组的 `config/config.json`，模组启用时会将其中 `message` 字段的值写入日志。修改默认消息：

```cpp
struct ModConfig {
    int version = 1;
    bool enabled = true;
    std::string message = "Hello from my first Android mod!";
};
```

打开 `src\mod\MyMod.cpp` 查看该配置的调用位置。模组的生命周期如下：

1. `load()` 在模组加载时运行。模板在此处创建数据和配置文件夹，并加载配置。
2. `enable()` 在游戏启动前运行，通过 `getSelf().getLogger().info(...)` 输出 `Config message: <message>`。
3. `disable()` 在游戏关闭时运行；`unload()` 在最终清理时运行。

`src\main.cpp` 末尾的 `PL_REGISTER_MOD` 注册了模组唯一的常驻实例。

![在 Visual Studio Code 中打开的 Android 模板 src\mod\Config.h：包含 version = 1、enabled = true 和 message = "Hello from my first Android mod!" 的 ModConfig 结构体，下方是标题为“Message”的设置架构。](../../develop/images/zh-Hans/first-android-mod-05-config.svg)

:::

## 5. 构建模组

首次构建会下载模组加载器 SDK 及其依赖，需要几分钟时间。之后的构建会快得多。

::: tabs

== Windows
在仓库目录中运行：

```powershell
xmake f -y -p windows -a x64 -m release
xmake
```

第一条命令将构建目标配置为服务端模组（这是默认值；若要构建客户端模组，可传入 `--target_type=client`）。首次运行时会自动下载 LeviLamina 及其依赖，耗时几分钟。第二条命令执行编译。（你也可以在第 3 步之后就运行这两条命令，先确认空模板能够正常构建，再编辑 `MyMod.cpp`。）

编译完成后，输出最后一行应显示 `build ok`，并生成 `bin\my-mod\` 文件夹，内含 `my-mod.dll` 和 `manifest.json`。

![在 D:\projects\my-mod 中运行“xmake”后的 Windows Terminal（Windows PowerShell）：编译、链接 my-mod.dll 并生成到 D:\projects\my-mod\bin\my-mod，最后显示“[100%]: build ok, spent 11.859s”。](../../develop/images/zh-Hans/first-levilamina-mod-04-build.svg)

**如果下载失败：** xmake 从 GitHub 下载依赖包。如果无法直接访问 GitHub，请为 xmake 配置 [GitHub 镜像代理](https://xmake.io/guide/package-management/network-optimization.html#mirror-proxy)或 [HTTP 代理](https://xmake.io/guide/package-management/network-optimization.html#proxy-setting)，然后重新运行上述两条命令。如果 xmake 找不到你指定的 LeviLamina 版本，请运行 `xmake repo -u` 更新包索引。

== Android
设置 SDK 位置，然后针对 64 位 ARM 架构运行打包脚本。

在 Windows 上（请在 **Developer PowerShell for VS** 中运行，以便 CMake 找到电脑上的编译器）：

```powershell
$env:ANDROID_HOME = "C:/Users/<you>/AppData/Local/Android/Sdk"
./scripts/package.ps1 -Abi arm64-v8a
```

在 Linux 和 macOS 上：

```shell
export ANDROID_HOME="$HOME/Android/Sdk"     # macOS: $HOME/Library/Android/sdk
pwsh ./scripts/package.ps1 -Abi arm64-v8a
```

首次构建会下载 Preloader SDK 和几个依赖库。

构建完成后，会生成 `build-arm64-v8a\my_android_mod-0.1.0-arm64-v8a.levipack`。`.levipack` 是一个 ZIP 文件，内含 `my_android_mod\` 文件夹，其中有 `manifest.json`、`libmy_android_mod.so` 和 `config\`。

![macOS 上 ~/projects/my-android-mod 中的终端，显示“pwsh ./scripts/package.ps1 -Abi arm64-v8a”的最后几行：CMake 将 Android 构建文件写入 ~/projects/my-android-mod/build-arm64-v8a，随后 Ninja 结束于“[53/53] Packaging my_android_mod for LeviLauncher”。](../../develop/images/zh-Hans/first-android-mod-06-build.svg)

**让 GitHub 来构建：** 模板在 `.github\workflows\build.yml` 中预置了工作流。推送代码后，仓库的 **Actions** 标签页会自动构建 `.levipack` 文件并作为构件（artifact）上传；推送 `v*` 标签还会将构建好的文件附加到发布版本中。

:::

## 6. 加载模组

将构建好的模组安装到服务器或启动器中，使其在下次启动时加载。

::: tabs

== Windows
1. 如果服务器正在运行，先将其停止。
2. 将 `bin\my-mod` 文件夹复制到服务器的 `mods` 目录下，使其路径为 `D:\servers\survival\mods\my-mod\my-mod.dll`：

   ```powershell
   Copy-Item -Recurse -Force bin\my-mod D:\servers\survival\mods\
   ```

3. 按照[开你的第一个服务器](../server/first-server.md)中的方式启动服务器，或在服务器目录中运行 `lip run`。

   ![D:\projects\my-mod 中的 Windows Terminal（Windows PowerShell）：Copy-Item 将 bin\my-mod 复制到 D:\servers\survival\mods\，Get-ChildItem 列出 manifest.json、my-mod.dll 和 my-mod.pdb。](../../develop/images/zh-Hans/first-levilamina-mod-05-copy.svg)

**模组没有加载时的错误码：** 如果 LeviLamina 未能加载 `my-mod`，并报出 126 或 127 等错误码，通常是因为模组构建所用的 LeviLamina 版本与服务器不一致。请核对第 3 步中固定的版本号。有关这些错误码的说明，请参阅 [LeviLamina 故障排除](https://levimc.org/zh-Hans/faq/server/levilamina/errors/)。

== Android
1. 通过 USB 或其他方式，将 `.levipack` 复制到手机的 **Download**（下载）文件夹。
2. 打开 LeviLauncher，在「启动」页面的「模组」卡片上点击**管理**，进入当前实例的「模组」页面。
3. 点击**添加模组**，在文件选择器中选中你的 `.levipack`。你应该会看到“成功处理 1 个模组文件”的提示。（也可以直接在文件管理器中点击 `.levipack`，选择用 LeviLauncher 打开。）

   ![LeviLauncher 的“模组”页面，右上角的“添加模组”按钮用来导入 .levipack 文件。](../../develop/images/zh-Hans/first-android-mod-01-add-mod.svg)

4. 此时模组列表中应该会显示 **My Android Mod**，版本为 `0.1.0`，且启用开关已打开。

   ![Android 版 LeviLauncher 中实例“Minecraft”添加 .levipack 后的“模组”页面：“My Android Mod”0.1.0（“作者：Steve”）的开关已打开，右上角为“添加模组”。](../../develop/images/zh-Hans/first-android-mod-08-listed.svg)

   ![Android 版 LeviLauncher 中实例“Minecraft”添加 .levipack 后的“模组”页面：“My Android Mod”0.1.0（“作者：Steve”）的开关已打开，右上角为“添加模组”。](../../develop/images/zh-Hans/first-android-mod-08-listed.svg)

初次在 Android 上使用 LeviLauncher？[玩模组](../play/install-mods.md)会一步步带你完成配置。

:::

## 7. 确认它在运行

确认模组已成功加载并运行，再测试修改配置或代码后的效果。

::: tabs

== Windows
1. 在服务器输出中，LeviLamina 加载模组的日志下方，你应该能看到一行包含 `[my-mod]` 和 `Hello from my first mod!` 的输出。
2. 在服务器控制台输入 `hello`（控制台命令不加 `/`），应输出 `Hello, console!`。
3. 打开 Minecraft 加入服务器（地址 `127.0.0.1`，端口 `19132`），在聊天栏输入 `/hello`，应显示 `Hello, <你的名字>!`。

   ![运行“lip run”后的服务器控制台（Windows Terminal）：my-mod v0.0.0 加载并输出“[my-mod] Hello from my first mod!”，服务器启动，输入“hello”后回复“[Server] Hello, console!”。](../../develop/images/zh-Hans/first-levilamina-mod-06-console.svg)

后续每次修改代码后，只需停止服务器、运行 `xmake`（确认再次输出 `build ok`）、重新复制文件夹，再启动服务器即可。

== Android
1. 从 LeviLauncher 启动游戏。
2. 用 USB 将手机连接到电脑，在电脑上查看 Android 日志。

   在 Windows 上：

   ```powershell
   adb logcat | Select-String "My Android Mod"
   ```

   在 Linux 和 macOS 上：

   ```shell
   adb logcat | grep "My Android Mod"
   ```

   你应该能看到一行包含 `Config message: Hello from my first Android mod!` 的输出。

   ![运行 adb logcat | grep "My Android Mod" 的 macOS 终端：标签为“My Android Mod”的日志行显示“Loading...”、“Loaded My Android Mod from /storage/emulated/0/Android/media/org.levimc.launcher/...”、“Enabling...”和“Config message: Hello from my first Android mod!”。](../../develop/images/zh-Hans/first-android-mod-07-logcat.svg)

3. 返回 LeviLauncher，打开该模组的详情页。此时页面上已显示配置项：将 **Message** 改为其他内容并保存。重新启动游戏，日志中就会显示修改后的消息。

   ![Android 版 LeviLauncher 中从模组详情打开的“My Android Mod 配置”页面：“Version”（1，只读）、“Enabled”（开启）、值为“Hello from my first Android mod!”的“Message”，以及右上角的“保存”按钮。](../../develop/images/zh-Hans/first-android-mod-09-config.svg)

没有 `adb`？没有 `adb` 就看不到日志，而真正能证明模组运行过的是那条日志输出。仅靠第 3 步中的配置页并不能证明模组运行过，因为构建时已经把默认配置打包进了 `.levipack`。

:::

## 你现在有了什么

- 一个从官方模组模板创建的 Git 仓库，用于构建你的 C++ 模组。
- **Windows：** 一个用 `xmake` 构建并已加载到服务器中的 LeviLamina 模组，能输出日志并注册 `/hello` 命令，同时配置好了 `lip.toml` 和 `.github\workflows\` 发布工作流，随时可以发布。
- **Android：** 一个支持在本地电脑和 GitHub 上构建 `.levipack` 的 Android 原生模组，已安装到 LeviLauncher 中，能够写入 Android 日志并提供可供用户修改的设置项。

## 下一步

- 让他人通过一条命令安装你的模组：[用 lip 发布你的模组](./publish-a-package.md)。
- 将模组和内容打包在一起：[制作整合包](./make-a-modpack.md)。

::: tabs

== Windows
- 涵盖配置文件、数据库、表单和物品的完整示例：[ShrBox/ExampleMod](https://github.com/ShrBox/ExampleMod)。
- 定义带参数的命令：[命令指南](https://levimc.org/zh-Hans/LeviLamina/developer_guides/how_to_guides/command_guide/)。
- 响应玩家行为：[事件指南](https://levimc.org/zh-Hans/LeviLamina/developer_guides/how_to_guides/event_guide/)。
- 向玩家展示对话框：[表单指南](https://levimc.org/zh-Hans/LeviLamina/developer_guides/how_to_guides/form_guide/)。
- 修改游戏原有逻辑：[Hook 指南](https://levimc.org/zh-Hans/LeviLamina/developer_guides/how_to_guides/hook_guide/)。
- 查阅所有类与函数：[LeviLamina API](https://levimc.org/LeviLamina/api/)。
- 开发者常见问题：[开发者 FAQ](https://levimc.org/zh-Hans/faq/develop/levilamina/basics/)。

== Android
- 生命周期详情：[Mod API](https://levimc.org/zh-Hans/LeviLamina/developer_guides/android/api/mod/)。
- 更多带标题、描述和取值范围的设置：[Config API](https://levimc.org/zh-Hans/LeviLamina/developer_guides/android/api/config/)。
- 游戏内的按钮和开关：[Mod Menu API](https://levimc.org/zh-Hans/LeviLamina/developer_guides/android/api/mod_menu/)；触摸和按键：[Input API](https://levimc.org/zh-Hans/LeviLamina/developer_guides/android/api/input/)。
- 修改游戏行为：[Hook API](https://levimc.org/zh-Hans/LeviLamina/developer_guides/android/api/hook/)。
- SDK 头文件与宏：[SDK 头文件与宏](https://levimc.org/zh-Hans/LeviLamina/developer_guides/android/api/types_and_macros/)。
- 包含 Mod Menu、按钮和图片的完整示例：[LiteLDev/LeviLauncher-Android](https://github.com/LiteLDev/LeviLauncher-Android) 中的 `examples/full-cpp-mod`。
- 从玩家视角了解 LeviLauncher 中的原生模组：[模组与集成](https://levimc.org/zh-Hans/LeviLauncher/guide/mods-integrations?platform=android)。

:::
