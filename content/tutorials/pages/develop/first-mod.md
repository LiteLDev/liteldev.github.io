# Build a C++ mod

By the end of this tutorial, you will have your own C++ mod for Minecraft Bedrock: created from an official template, built on your PC, and running in the game. On Windows, you will build a LeviLamina server mod that prints a line to the server console on startup and adds a `/hello` command that greets whoever runs it. On Android, you will build a native mod packaged as a `.levipack`, import it into LeviLauncher for Android, write a line to the Android log when the game starts, and expose a setting you can change from LeviLauncher.

The first time takes about an hour, mostly spent installing the tools and waiting for the initial build to download dependencies.

::: info Two mod loaders: LeviLamina on Windows, Preloader SDK on Android
Windows mods are loaded by LeviLamina. Android native mods are loaded by the [Android version of LeviLauncher](https://levimc.org/LeviLauncher/guide/mods-integrations?platform=android) through the Preloader SDK ([LiteLDev/preloader-android](https://github.com/LiteLDev/preloader-android)), not by LeviLamina, and use their own `pl::` API. Both share the same mod structure (`load()`, `enable()`, `disable()`, and `getSelf()`).
:::

## What you need

- Basic C++. If you are new to it, [cppreference.com](https://en.cppreference.com/) and the [C++ Developer Roadmap](https://roadmap.sh/cpp) are good starting points.
- A GitHub account to create your repository from the template.
- [Git](https://git-scm.com).

::: tabs

== Windows
- A Windows 10 or 11 PC (x64). Mods are built with Windows tools.
- A server with LeviLamina for testing: [Your first server](../server/first-server.md). This tutorial uses `D:\servers\survival`.

== Android
- A PC running Windows, Linux, or macOS, with these tools:
  - [Android Studio](https://developer.android.com/studio), or just its command-line tools, for the Android SDK and NDK;
  - [CMake](https://cmake.org/download/) 3.22 or newer and [Ninja](https://github.com/ninja-build/ninja/releases);
  - [PowerShell 7](https://learn.microsoft.com/powershell/scripting/install/installing-powershell) (Windows PowerShell also works on Windows);
  - a host C++ compiler for the PC itself: Visual Studio with **Desktop development with C++** on Windows, or GCC or Clang on Linux and macOS. The build runs a small program on the PC that generates the mod's default config.
- An ARM64 Android phone (Android 9 or later) with Minecraft from Google Play and LeviLauncher for Android: see [Play with mods](../play/install-mods.md).
- Optional: [Android platform tools](https://developer.android.com/tools/releases/platform-tools) (`adb`) and USB debugging enabled on the phone, to read the log.

:::

## 1. Install the tools

Install the build toolchain for your target platform and verify that the tools are available in a new terminal.

::: tabs

== Windows
Install these tools, keeping the default options:

1. [Git](https://git-scm.com).
2. [Visual Studio](https://visualstudio.microsoft.com/) (the free Community edition is enough). In the installer, check the **Desktop development with C++** workload, which includes the Windows SDK and C++ libraries.
3. [LLVM](https://github.com/llvm/llvm-project/releases/latest), using the `LLVM-<version>-win64.exe` installer. When prompted, add LLVM to the `PATH`. The template compiles with `clang-cl` from LLVM.
4. [xmake](https://xmake.io), the build tool for LeviLamina mods.
5. Optional, for editing: [Visual Studio Code](https://code.visualstudio.com) with the [C/C++](https://marketplace.visualstudio.com/items?itemName=ms-vscode.cpptools), [XMake](https://marketplace.visualstudio.com/items?itemName=tboox.xmake-vscode), and [clangd](https://marketplace.visualstudio.com/items?itemName=llvm-vs-code-extensions.vscode-clangd) extensions.

Open a **new** terminal and verify that the tools are available:

```powershell
git --version
clang-cl --version
xmake --version
```

You should see three version numbers. If any command is not recognized, reinstall that tool, make sure it adds itself to the `PATH`, and open a new terminal.

![Windows Terminal with Windows PowerShell in C:\Users\you: "git --version" prints "git version 2.56.0.windows.4", "clang-cl --version" prints "clang version 22.1.8", and "xmake --version" prints "xmake v3.1.2+HEAD.5d21e9daf".](./images/en/first-levilamina-mod-00-tools.svg)

== Android
1. In Android Studio, open **Settings** → **Languages & Frameworks** → **Android SDK**. Under **SDK Platforms**, select **Android 9.0 (API 28)**. Under **SDK Tools**, select **Show Package Details** and, under **NDK (Side by side)**, select `28.2.13676358`. Click **Apply**.
2. Note the **Android SDK Location** at the top of that page, such as `C:\Users\<you>\AppData\Local\Android\Sdk`.
3. In a new terminal, check the other tools:

   ```powershell
   cmake --version
   ninja --version
   ```

You should see CMake 3.22 or later, a Ninja version, and the `ndk\28.2.13676358` folder inside the SDK location. If either command is not recognized, reinstall that tool, make sure it is on your `PATH`, and open a new terminal.

![A macOS terminal in ~: "cmake --version" prints "cmake version 3.22.1", and "ninja --version" prints "1.10.2".](./images/en/first-android-mod-02-tools.svg)

:::

## 2. Create your repository from the template

Both platforms provide an official GitHub template repository with the build files, manifest, and starter C++ source already set up.

::: tabs

== Windows
1. Sign in to GitHub, open [LiteLDev/levilamina-mod-template](https://github.com/LiteLDev/levilamina-mod-template) and click **Use this template** → **Create a new repository**. Give it a name, such as `my-mod`, and make it public if you plan to publish it later.

   ![The GitHub page of LiteLDev/levilamina-mod-template, signed out: "Sign in" at the top right; signed in, "Use this template" is next to "Notifications", "Fork" and "Star".](./images/en/first-levilamina-mod-01-template.svg)
2. Clone the repository into your projects folder:

   ```powershell
   mkdir D:\projects
   cd D:\projects
   git clone https://github.com/<you>/my-mod
   cd my-mod
   ```

3. You should see `xmake.lua`, `lip.toml`, `manifest.json`, and the `src\mod\` folder containing `MyMod.cpp` and `MyMod.h`, among other files.

== Android
1. Sign in to GitHub, open [levilauncher-android-mod-template](https://github.com/QYCottage/levilauncher-android-mod-template) and click **Use this template** → **Create a new repository**, naming it something like `my-android-mod`.
2. Clone it:

   ```powershell
   git clone https://github.com/<you>/my-android-mod
   cd my-android-mod
   ```

3. You should see `CMakeLists.txt`, `manifest.json.in`, `scripts\package.ps1`, and `src\mod\` containing `MyMod.cpp`, `MyMod.h`, `Config.h`, and `Config.cpp`.

   ![The GitHub page of QYCottage/levilauncher-android-mod-template while signed out: "Sign in" is at the top right, and "Notifications", "Fork" and "Star" sit next to the repository name.](./images/en/first-android-mod-03-template.svg)

:::

## 3. Name your mod

Set your mod's name and target version in the build configuration before writing code.

::: tabs

== Windows
1. Open `xmake.lua`. The `target` sets the name of your mod: LeviLamina displays this name, and it is also used as the mod's folder name. Use only letters, digits, and `-`, with no spaces:

   ```lua
   target("my-mod") -- Change this to your mod name.
   ```

   This tutorial keeps `my-mod`.

2. In the same file, pin the LeviLamina version to build against. Its first two version numbers must match the LeviLamina version on your server. To check your server's version, run `lip list` in the server folder; it will show a line such as `github.com/LiteLDev/LeviLamina@<version>`. Then set the range below, with `26.60` replaced by the first two numbers of that version:

   ```lua
   add_requires("levilamina 26.60.*", {configs = {target_type = get_config("target_type")}})
   ```

3. Update the copyright holder in `LICENSE`, or replace the file with your preferred license. Because the template itself is CC0, you are free to choose any license.

   ![xmake.lua of the template open in Visual Studio Code: add_requires("levilamina 26.60.*", ...) sets the LeviLamina version, and target("my-mod") sets the mod name.](./images/en/first-levilamina-mod-02-name.svg)

You can also rename the `my_mod` namespace and the `MyMod` class in `src\mod\`, though that is not necessary for this tutorial.

== Android
Open `CMakeLists.txt`. Near the top, a few variables describe your mod and populate its `manifest.json`. Change them:

```cmake
set(MOD_ID "my_android_mod" CACHE STRING "LeviLauncher mod package directory name")
set(MOD_NAME "My Android Mod" CACHE STRING "LeviLauncher mod display name")
set(MOD_AUTHOR "<you>" CACHE STRING "LeviLauncher mod author")
set(MOD_VERSION "0.1.0" CACHE STRING "LeviLauncher mod version")
set(MOD_LIBRARY_NAME "my_android_mod" CACHE STRING "Native library name without lib prefix or .so suffix")
set(MOD_MINECRAFT_VERSIONS "[\"1.26.*\"]" CACHE STRING "Raw JSON array for manifest minecraft_versions")
```

- `MOD_ID` is the mod's folder name on the phone. Keep it stable after your first release: LeviLauncher uses it for paths, the Mod Menu, and users' saved settings.
- `MOD_NAME` is the display name in LeviLauncher and the tag for your lines in the Android log.
- `MOD_MINECRAFT_VERSIONS` lists the game versions the mod runs on; `*` matches the rest of a version string. An empty list `[]` matches every version. Make sure this matches the Minecraft version on your phone.

The template's C++ namespace and class are `clange_me` and `ClangeMeMod`. You can rename them later; this tutorial keeps them as they are.

![CMakeLists.txt of the Android template open in Visual Studio Code: MOD_ID ("my_android_mod"), MOD_NAME ("My Android Mod"), MOD_AUTHOR, MOD_VERSION ("0.1.0"), MOD_LIBRARY_NAME and MOD_MINECRAFT_VERSIONS ("[\"1.26.*\"]").](./images/en/first-android-mod-04-cmake.svg)

:::

## 4. Write the code

Both loaders call lifecycle functions on your mod in order: `load()`, `enable()`, and `disable()` (plus `unload()` during final cleanup on Android). Use `load()` for game-independent work such as reading configuration, and `enable()` for logging and interacting with the game.

::: tabs

== Windows
Because the game is not ready during `load()`, use it only for game-independent work such as reading a config file. Register commands and listen for events in `enable()` or later.

You register commands when the game asks for them by firing `ServerCommandRegisterEvent`. Replace the contents of `src\mod\MyMod.cpp` with:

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

What the code does:

- `getLogger().info(...)` writes a line to the server console, tagged with your mod's name.
- `emplaceListener` subscribes to an event. LeviLamina automatically removes the listener when the mod is disabled.
- `getOrCreateCommand` creates `/hello`; `CommandPermissionLevel::Any` lets every player run it (`GameDirectors` would restrict it to operators).
- `overload().execute(...)` registers the no-argument form of `/hello` and the code that runs when it is called.

**Game types have no RTTI:** Minecraft is built without run-time type information, so `dynamic_cast` does not work on its classes. Check the type first, as `isPlayer()` does here, and then use `static_cast`.

![src\mod\MyMod.cpp open in Visual Studio Code: enable() logs "Hello from my first mod!", and a ServerCommandRegisterEvent listener registers the "hello" command.](./images/en/first-levilamina-mod-03-code.svg)

== Android
The template already includes a typed config: the `ModConfig` struct in `src\mod\Config.h` is saved to the mod's `config/config.json`, and its `message` field is written to the log when the mod is enabled. Change the default message:

```cpp
struct ModConfig {
    int version = 1;
    bool enabled = true;
    std::string message = "Hello from my first Android mod!";
};
```

Open `src\mod\MyMod.cpp` to see where it is used. The lifecycle is:

1. `load()` runs when the mod is loaded. Here, the template creates the data and config folders and loads the config.
2. `enable()` runs before the game starts. It logs `Config message: <message>` using `getSelf().getLogger().info(...)`.
3. `disable()` runs when the game closes, and `unload()` runs during final cleanup.

`PL_REGISTER_MOD` at the end of `src\main.cpp` registers the single long-lived instance of the mod.

![src\mod\Config.h of the Android template open in Visual Studio Code: the ModConfig struct with version = 1, enabled = true and message = "Hello from my first Android mod!", and the settings schema with the title "Message" below it.](./images/en/first-android-mod-05-config.svg)

:::

## 5. Build the mod

The first build downloads the mod loader SDK and its dependencies, which takes several minutes. Later builds are much faster.

::: tabs

== Windows
In the repository folder, run:

```powershell
xmake f -y -p windows -a x64 -m release
xmake
```

The first command configures the build for a server mod (the default; `--target_type=client` builds a client mod). On the first run, it downloads LeviLamina and its dependencies, which takes several minutes. The second command compiles the mod. (You can also run these two commands right after step 3 to verify that the empty template builds before editing `MyMod.cpp`.)

The output should end with `build ok`, and you should now have a `bin\my-mod\` folder containing `my-mod.dll` and `manifest.json`.

![Windows Terminal with Windows PowerShell in D:\projects\my-mod after "xmake": my-mod.dll is compiled, linked and generated to D:\projects\my-mod\bin\my-mod, ending with "[100%]: build ok, spent 11.859s".](./images/en/first-levilamina-mod-04-build.svg)

**If downloads fail:** xmake downloads packages from GitHub. If your network cannot reach GitHub, configure a [GitHub mirror](https://xmake.io/guide/package-management/network-optimization.html#mirror-proxy) or an [HTTP proxy](https://xmake.io/guide/package-management/network-optimization.html#proxy-setting) for xmake, then run both commands again. If xmake cannot find the LeviLamina version you pinned, run `xmake repo -u` to refresh the package list.

== Android
Set the SDK location and run the packaging script for 64-bit ARM.

On Windows (run this in **Developer PowerShell for VS** so CMake can find the PC compiler):

```powershell
$env:ANDROID_HOME = "C:/Users/<you>/AppData/Local/Android/Sdk"
./scripts/package.ps1 -Abi arm64-v8a
```

On Linux and macOS:

```shell
export ANDROID_HOME="$HOME/Android/Sdk"     # macOS: $HOME/Library/Android/sdk
pwsh ./scripts/package.ps1 -Abi arm64-v8a
```

The first build downloads the Preloader SDK and a few libraries.

The build produces `build-arm64-v8a\my_android_mod-0.1.0-arm64-v8a.levipack`. A `.levipack` is a ZIP file containing a `my_android_mod\` folder with `manifest.json`, `libmy_android_mod.so`, and `config\`.

![A terminal in ~/projects/my-android-mod on macOS showing the last lines of "pwsh ./scripts/package.ps1 -Abi arm64-v8a": CMake writes the Android build files to ~/projects/my-android-mod/build-arm64-v8a, and Ninja finishes at "[53/53] Packaging my_android_mod for LeviLauncher".](./images/en/first-android-mod-06-build.svg)

**Let GitHub build it:** The template includes a workflow in `.github\workflows\build.yml`. After you push, the **Actions** tab of your repository builds the `.levipack` files and uploads them as an artifact; pushing a `v*` tag also attaches them to a release.

:::

## 6. Load the mod

Install your built mod into the server or launcher so it loads on the next start.

::: tabs

== Windows
1. Stop the server if it is running.
2. Copy the `bin\my-mod` folder into the server's `mods` folder so that you have `D:\servers\survival\mods\my-mod\my-mod.dll`:

   ```powershell
   Copy-Item -Recurse -Force bin\my-mod D:\servers\survival\mods\
   ```

3. Start the server, as shown in [Your first server](../server/first-server.md) or by running `lip run` in its folder.

   ![Windows Terminal with Windows PowerShell in D:\projects\my-mod: Copy-Item copies bin\my-mod to D:\servers\survival\mods\, and Get-ChildItem lists manifest.json, my-mod.dll and my-mod.pdb.](./images/en/first-levilamina-mod-05-copy.svg)

**Error codes when the mod does not load:** If LeviLamina reports an error such as 126 or 127 instead of loading `my-mod`, the mod was usually built against a different LeviLamina version than the server's. Check the version pin from step 3. [LeviLamina troubleshooting](https://levimc.org/faq/server/levilamina/errors/) explains the error codes.

== Android
1. Copy the `.levipack` to your phone's **Download** folder over USB or by any other method.
2. Open LeviLauncher. On the **Launch** page, tap **Manage** on the **Mods** card to open the **Mods** page for the current instance.
3. Tap **Add Mod** and select your `.levipack` in the file picker. You should see "Successfully processed 1 mod files". (You can also open the `.levipack` from a file manager and select LeviLauncher.)

   ![The Mods page of LeviLauncher, with the "Add Mod" button at the top right that imports a .levipack file.](./images/en/first-android-mod-01-add-mod.svg)

4. **My Android Mod** should now appear in the mod list at version `0.1.0`, with its toggle enabled.

   ![The "Mods" page of LeviLauncher for Android for the instance "Minecraft" after adding the .levipack: "My Android Mod", version 0.1.0, "By Steve", has its switch turned on, with "Add Mod" at the top right.](./images/en/first-android-mod-08-listed.svg)

   ![The "Mods" page of LeviLauncher for Android for the instance "Minecraft" after adding the .levipack: "My Android Mod", version 0.1.0, "By Steve", has its switch turned on, with "Add Mod" at the top right.](./images/en/first-android-mod-08-listed.svg)

New to LeviLauncher on Android? [Play with mods](../play/install-mods.md) walks through it step by step.

:::

## 7. See it run

Confirm that your mod loaded and ran, then test making a change.

::: tabs

== Windows
1. In the server output, after the lines where LeviLamina loads the mods, you should see a line containing `[my-mod]` and `Hello from my first mod!`.
2. Type `hello` into the server console (console commands do not use a leading `/`). You should see `Hello, console!`.
3. Join the server from Minecraft (address `127.0.0.1`, port `19132`) and type `/hello` in the chat. You should see `Hello, <your name>!`.

   ![The server console in Windows Terminal after "lip run": my-mod v0.0.0 loads and logs "[my-mod] Hello from my first mod!", the server starts, and "hello" answers "[Server] Hello, console!".](./images/en/first-levilamina-mod-06-console.svg)

After each change, stop the server, run `xmake` (you should see `build ok` again), copy the folder again, and restart the server.

== Android
1. Launch the game from LeviLauncher.
2. With your phone connected over USB, read the Android log on your PC.

   On Windows:

   ```powershell
   adb logcat | Select-String "My Android Mod"
   ```

   On Linux and macOS:

   ```shell
   adb logcat | grep "My Android Mod"
   ```

   You should see a line containing `Config message: Hello from my first Android mod!`.

   ![A macOS terminal running adb logcat | grep "My Android Mod": lines with the tag "My Android Mod" show "Loading...", "Loaded My Android Mod from /storage/emulated/0/Android/media/org.levimc.launcher/...", "Enabling...", and "Config message: Hello from my first Android mod!".](./images/en/first-android-mod-07-logcat.svg)

3. Return to LeviLauncher and open your mod's details. It now has a configuration: change **Message** to something else and save. Launch the game again, and the log will show the new message.

   ![The configuration page "My Android Mod Config" of LeviLauncher for Android, opened from the mod's details: "Version" (1, read-only), "Enabled" (on), "Message" set to "Hello from my first Android mod!", and the "Save" button at the top right.](./images/en/first-android-mod-09-config.svg)

No `adb`? Without `adb`, you cannot see the log, and the log line is what shows the mod ran. The configuration page in step 3 alone does not prove the mod ran, because the build already packed the default config into the `.levipack`.

:::

## What you have now

- A Git repository created from the official mod template that builds your C++ mod.
- **Windows:** A LeviLamina mod built with `xmake` and loaded by your server that logs a line and registers a `/hello` command, plus `lip.toml` and a release workflow in `.github\workflows\` ready for publishing.
- **Android:** An Android native mod that builds a `.levipack` both locally on your PC and on GitHub, installed in LeviLauncher, logging to Android and exposing a user-configurable setting.

## Next steps

- Let others install your mod with one command: [Publish your mod with lip](./publish-a-package.md).
- Bundle mods and content together: [Make a modpack](./make-a-modpack.md).

::: tabs

== Windows
- A larger example with config files, a database, a form, and items: [ShrBox/ExampleMod](https://github.com/ShrBox/ExampleMod).
- Commands with arguments: [Command guide](https://levimc.org/LeviLamina/developer_guides/how_to_guides/command_guide/).
- React to what players do: [Event guide](https://levimc.org/LeviLamina/developer_guides/how_to_guides/event_guide/).
- Prompt players with dialogs: [Form guide](https://levimc.org/LeviLamina/developer_guides/how_to_guides/form_guide/).
- Change how the game behaves: [Hook guide](https://levimc.org/LeviLamina/developer_guides/how_to_guides/hook_guide/).
- Every class and function: [LeviLamina API](https://levimc.org/LeviLamina/api/).
- Questions developers often ask: [Developer FAQ](https://levimc.org/faq/develop/levilamina/basics/).

== Android
- The lifecycle in detail: [Mod API](https://levimc.org/LeviLamina/developer_guides/android/api/mod/).
- More settings, with titles, descriptions, and limits: [Config API](https://levimc.org/LeviLamina/developer_guides/android/api/config/).
- In-game buttons and switches: [Mod Menu API](https://levimc.org/LeviLamina/developer_guides/android/api/mod_menu/). Touch and key input: [Input API](https://levimc.org/LeviLamina/developer_guides/android/api/input/).
- Changing game behavior: [Hook API](https://levimc.org/LeviLamina/developer_guides/android/api/hook/).
- SDK headers and macros: [SDK headers and macros](https://levimc.org/LeviLamina/developer_guides/android/api/types_and_macros/).
- A complete example with a Mod Menu, buttons, and images: `examples/full-cpp-mod` in [LiteLDev/LeviLauncher-Android](https://github.com/LiteLDev/LeviLauncher-Android).
- Native mods in LeviLauncher from the player's perspective: [Mods & Integrations](https://levimc.org/LeviLauncher/guide/mods-integrations?platform=android).

:::
