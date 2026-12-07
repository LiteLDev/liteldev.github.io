# LeviLauncher on Windows: features and settings

## Why can't I sign in or switch accounts?

Please do not launch the launcher as an administrator.
By default, the launcher uses the system account selector to sign in, and the system will deny administrator privileges in this case; if you launch it as an administrator, it will automatically switch to using Xbox account management to sign in.

## A new LeviLauncher version has been released on GitHub. Why does "Check for updates" in the launcher not find it?

Versions marked as Pre-release on GitHub (such as `1.2.0-beta.x`) are delivered only if you turn on **Receive Beta Updates** under **Settings → Updates** in the launcher. Stable releases are delivered by default. You can see the latest stable release and the latest pre-release, and download any release manually, at <https://github.com/LiteLDev/LeviLauncher/releases>.

*Applies to: LeviLauncher 1.x (Windows)*

## LeviLauncher shows no progress when downloading a game version and nothing happens for a long time. Is it stuck?

Since 1.2.0-beta.3, downloads run in a queue, at most two at a time. While a download is running, queued, or paused, a ring-shaped download indicator in the title bar shows their combined progress on every page; point at it to see how many are running, queued, and paused, and click it to open the **Download Manager** page, where you can pause, resume, and manage downloads. The cloud-shaped download icon in the top right of the **Download** page opens the same page; while a download is running, it is highlighted and shows a red dot (in 1.1.0, this icon is the only place that shows downloads). If no error appears, the download is usually still running, just slowly. If it is too slow or fails repeatedly, run a speed test and switch the mirror source when downloading, or enable "Use mirror source" in the settings. You can also try again later or import a local installation package instead.

*Applies to: LeviLauncher 1.x (Windows); the title-bar indicator, the queue, and pause/resume since 1.2.0-beta.3*

## If I click "Delete instance / Delete version" in LeviLauncher on a version without version isolation, will it delete all game data such as worlds?

No. Deleting an instance removes only that instance's folder in the launcher's instance directory (`%LOCALAPPDATA%\LeviLauncher\Instances\<instance name>` by default since 1.1.0, or under your custom data directory if you set one; older versions use the `versions` directory). For a UWP instance, the package is unregistered first, and deletion is blocked while the game is running. Deleting an instance does not remove the default game data shared by non-isolated versions (worlds, resource packs, and so on). Note: if version isolation is enabled for an instance, its data is stored in the instance's own workspace and is deleted along with the instance, so back up important worlds first.

*Applies to: all current versions (since LeviLauncher 1.1.0, the instance directory is `%LOCALAPPDATA%\LeviLauncher\Instances`)*

## How do I delete a downloaded version installation package in LeviLauncher? I cannot find the delete button.

On the "Download" page, a downloaded version shows an "Install" button group on the right. Click the drop-down arrow next to it, choose **Delete installer**, and confirm. You do not need to open the directory and delete the file manually.

*Applies to: all current versions*

## Do I need a licensed Minecraft Bedrock Edition to use LeviLauncher? Can I use it offline or without buying the game?

You must own a licensed copy. LeviLauncher supports only licensed Minecraft Bedrock Edition, cannot bypass license verification, and has no Java-style "offline mode".

- Windows: when downloading or installing the game, the launcher must obtain the game license from Microsoft using a Microsoft account. Sign in through the launcher (click the avatar, or run `LeviLauncher.exe account login` from the command line) and select the account that purchased the game. If that account has not purchased the game, you will get `ERR_LICENSE_NOT_ENTITLED`. Since 1.2.0-beta.4, an account that has only a trial license can install the game too, and the game runs as the trial; before 1.2.0-beta.4 (including 1.1.0), such an account gets `ERR_LICENSE_FULL_REQUIRED` and the game cannot be installed. Xbox sign-in is still handled inside the game.
- Android: you must buy and install the licensed Bedrock Edition from Google Play.

The project enforces license verification. Launchers from unofficial channels and installation packages from unknown sources are not supported, and the official community does not assist with piracy-related issues. Official downloads: <https://github.com/LiteLDev/LeviLauncher/releases> or the documentation site <https://levimc.org/LeviLauncher/>.

*Applies to: all current versions (Windows and Android)*

## Can LeviLauncher start BDS (Bedrock Dedicated Server)?

No. LeviLauncher is a client launcher. It only installs, manages, and starts the Minecraft Bedrock Edition client (the GDK and UWP versions on Windows, the Android version, and, since the 1.2.0-beta.1 prerelease, the Windows GDK version on macOS with Apple silicon through Wine) and loads client mods; it cannot run a server. To run a BDS server, use the LeviLamina server setup (for example, install LeviLamina with lip, or use the docker-levilamina-server image).

## How do I import `.mcpack` / `.mcaddon` / `.mcworld` resource packs, texture packs, skin packs or maps in LeviLauncher for Windows?

- Method 1: Drop the files onto a content page (open one from the **Resource Management** card on the home page, such as worlds or resource packs) or onto the **Mods** page; the page shows "Drop worlds, packs, add-ons, mods (.mcworld .mcpack .mcaddon .mcmod .zip .toml .dll) or folders to import". You will be asked to choose the target instance, and for worlds and per-player skin packs, you will also choose the player.
- Method 2: Click **Import** on a content page or the **Mods** page and pick files, or a folder with **Choose folders…**. You can also open the file with LeviLauncher.
- Method 3: From the command line, run `LeviLauncher.exe import "D:\Downloads\xxx.mcpack"`, which takes any of these files or a folder; add `-i <instance>` to specify the instance. `pack import` and `world import` still work.

Every one of these ways takes any resource: `.mcworld`, `.mcpack`, `.mcaddon`, `.mcmod`, `.zip`, `.toml`, `.dll`, or a folder. A `.zip` or folder is read, in this order, as a LeviMC package (`lip.toml` at its root), a mod (a mod `manifest.json`), a world (`level.dat`), or packs; importing a `.dll` asks for its mod manifest in a form. A pack's `manifest.json` determines its type (resource, behavior, or skin). Common formats from mobile devices, such as `.mcpack`, work as well, provided the pack is compatible with the game version. You can also click "Open directory" on the content page and place the files into the matching folder manually. The packages installed in an instance (LeviMC packages, including those imported this way, and CurseForge add-ons, packs, and worlds) are listed on **All Packages**, the first entry of **Resource Management**, with the mods, packs, and worlds each one installed; you can uninstall them there.

In 1.1.0, the home card is **Content Management**, the content pages take only `.mcworld` / `.mcpack` / `.mcaddon` ("Drag .mcworld/.mcpack/.mcaddon to import"), and mods (`.mcmod` / `.dll`) must be imported on the instance's **Manage Mods** page.

*Applies to: LeviLauncher (Windows) 1.2.0-beta.5 and later; 1.1.0 as noted*

## Can a Minecraft instance installed by LeviLauncher be registered with the system so it appears in the Start menu and launches directly, or can I create a shortcut?

Yes.

1. Register with the system: On the launch page, click "Register with system" (or run `LeviLauncher.exe instance register <instance>` from the command line). Windows then treats the instance as the installed Minecraft for that channel (release or preview), and the Start menu, `minecraft://` links, and Xbox features will use it. After asking for confirmation, this replaces the Store version or whichever instance currently occupies that channel (existing data is kept). Registering a GDK or UWP instance requires Windows Developer Mode to be enabled; UWP instances are registered automatically at launch. Use `instance unregister` to remove the registration.
2. Desktop shortcut: Choose "Create desktop shortcut" from the menu next to the "Launch" button (or run `instance shortcut <instance>`). This creates `Minecraft - <instance name>.lnk`; double-clicking it launches that instance through the launcher.

*Applies to: LeviLauncher (Windows), current version (v1.x)*

## When importing a map in LeviLauncher it asks me to choose a player, and the list shows old names. Where do these players come from?

The list shows the player profiles that have signed in to this GDK instance on this device—specifically, the player directories under the instance's `Users` folder. The names shown are Gamertags cached by the launcher (which is why they may be old names), not players who played online in the world. The world is imported under the selected player's profile.

*Applies to: LeviLauncher (Windows) GDK instances; UWP instances have no player profiles*

## How do I update the new LeviLauncher (v1, desktop) to a beta version or use automatic updates?

Turn on **Receive Beta Updates** under **Settings → Updates** in the launcher. From then on, the launcher checks for updates at startup, prompts you when it finds a new beta, and—once you confirm—updates in place without uninstalling the old version.

*Applies to: LeviLauncher (Windows) v1.0.x and later*

## Importing some `.mcpack` / `.mcaddon` resource or behavior packs into LeviLauncher fails (other packs work). What is the cause?

1. Wrong extension: a single resource, behavior, or skin pack should use `.mcpack`. `.mcaddon` bundles multiple packs; when importing a `.mcaddon`, the launcher looks only for `.mcpack` files inside it or `manifest.json` files in subfolders. If an archive containing a single pack with `manifest.json` at the root has a `.mcaddon` extension, the import fails; rename it to `.mcpack`.
2. Invalid JSON in `manifest.json` (a syntax error): the launcher cannot parse the file and the import fails. The launcher now supports JSON comments (which MC allows) and no longer ignores pure Script API behavior packs when importing a `.mcaddon` (it imports the script module into the behavior pack directory).
3. Duplicate UUID: you must choose to overwrite the existing pack; for skin packs, you must select the player first.

*Applies to: LeviLauncher (Windows), current version*

## LeviLauncher fails to start, and `startup.log` or the debug output shows `config.Load failed: ERR_CONFIG_CORRUPTED: invalid character ... looking for beginning of value` (corrupted config file). What do I do?

The launcher's settings file, `config.json`, is corrupted (invalid JSON). Close the launcher and delete `%APPDATA%\LeviLauncher\config.json` (or `%APPDATA%\levilauncher.exe\config.json` in versions before v1.1.0); the launcher will generate a default configuration the next time it starts. To view the debug output, append ` /debug` to the shortcut's "Target" field (or run `LeviLauncher.exe --debug` from the command line); the startup log is at `%LOCALAPPDATA%\LeviLauncher\Logs\startup.log`. Deleting the file resets all launcher settings to their defaults. If you previously changed the data directory (`base_root`), set it again in the settings; otherwise, the instances stored there will not appear.

*Applies to: LeviLauncher current version (Windows); paths are the new layout used since v1.1.0*

## Where is the game data (`com.mojang`, worlds, resources, etc.) of the Windows GDK edition of Bedrock Edition stored?

Without instance isolation, the GDK data root is `%APPDATA%\Minecraft Bedrock` (`%APPDATA%\Minecraft Bedrock Preview` for the Preview). Shared content, such as resource packs, is stored in `Users\Shared\games\com.mojang`, and each account's worlds are in `Users\<account ID>\games\com.mojang\minecraftWorlds`. If "Instance isolation" is enabled for an instance in LeviLauncher, its data is stored in the `Minecraft Bedrock` folder inside the instance directory (`<instance directory>\Minecraft Bedrock\Users\...`).

*Applies to: Windows GDK edition of Bedrock Edition; LeviLauncher v1.1.0 and later*

## I can't find the "Microsoft GDK" option from the tutorial video in the settings of the new LeviLauncher. Is something missing?

Nothing is missing. Older versions used that option to register the game, and newer versions no longer need it as long as the game starts normally. In the current version, if you want an instance to appear in the system app list, you can optionally use "Register to system" in the menu next to the launch button on the launch page.

*Applies to: LeviLauncher 0.3.11 and later*

## Does installing a game version with LeviLauncher overwrite or affect my existing worlds?

No, it doesn't overwrite them. If you don't select "Instance isolation" when installing an instance, that instance shares its game data (worlds, settings, and so on) with the Minecraft already on your system. If you select it, the data is stored separately in the instance directory, and you can choose to inherit a copy of the shared data. The launcher itself doesn't modify your worlds. If you want to uninstall the original game, back up the worlds under `%APPDATA%\Minecraft Bedrock\Users` first, then delete the game.

*Applies to: LeviLauncher v1.1.0 and later (GDK edition of the game)*

## A console window pops up every time I start the game with LeviLauncher (PC). Can I get rid of it?

Yes. Open "Instance settings" for that instance and turn off "Enable console" under the launch options; the console window will no longer appear when you start that instance. This option is stored per instance, so you have to set it for each instance separately.

*Applies to: LeviLauncher v1.1.0 and later*

## The LeviLauncher documentation site no longer opens. What is the new address?

All project documentation has moved to levimc.org, with the language at the start of the path. The LeviLauncher docs are at <https://levimc.org/zh-Hans/LeviLauncher/> for Simplified Chinese, <https://levimc.org/zh-Hant/LeviLauncher/> for Traditional Chinese, and <https://levimc.org/LeviLauncher/> for English. The LeviLamina docs are at <https://levimc.org/LeviLamina/>. Old docs.levimc.org addresses (such as `/LeviLauncher/zh-HK/` and `/LeviLauncher/zh-CN/`) redirect to the new addresses automatically.

*Applies to: current version (since 2026-11)*
