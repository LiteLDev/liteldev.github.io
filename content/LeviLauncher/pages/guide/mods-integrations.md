# Mods & Integrations

LeviLauncher supports mod workflows that go beyond a basic launcher.

## Available capabilities

=== "Windows"

    - import mods (`.mcmod`, `.zip`, or a single `.dll`), worlds, packs, and LeviMC packages with the **Import** button, by dropping files, or by opening a file with LeviLauncher (see [Import mods and packages](#import-mods-and-packages))
    - enable or disable installed mods
    - remove mods you no longer need
    - browse and fetch content through CurseForge
    - install LeviMC packages (the format [lip](https://github.com/LiteLDev/lip) uses) with the built-in, lip-compatible package manager
    - work with LeviLamina mod setups

    ::: warning Advanced area
    Mod, loader, and package compatibility can change quickly, especially on Minecraft Preview builds. Treat this area as advanced and test carefully.
    :::

=== "Android"

    - browse the **LeviMC Mods** and **External Mods** pages, and CurseForge content
    - import mods as `.so` files, `.zip` mod packages, or `.levipack` / `.mcmod` packages
    - install LeviMC packages with the built-in, lip-compatible package manager (**Package Management** in Settings)
    - add built-in modules such as FPS Unlocker, FPS Display, CPS Display, Zoom, and Auto Sprint
    - load native mods (`.so` libraries) into the game
    - keep modded setups in isolated versions

    Building native mods? Follow the [Your first Android native mod](https://levimc.org/tutorials/develop/first-android-mod/) tutorial.

## Recommended mod workflow

1. Start from a clean, isolated version.
2. Confirm that the version launches without mods.
3. Add one mod or one small group at a time.
4. Test the launch after each change.
5. Keep backups of important worlds.

## Import mods and packages <Badge platform="windows" /> {#import-mods-and-packages}

On the Mods page and the Content page, the **Import** button takes any resource: `.mcworld`, `.mcpack`, `.mcaddon`, `.mcmod`, `.zip`, `.toml`, `.dll`, or a folder (**Choose files…** or **Choose folders…** in the button's menu). Dropping files on either page, or opening one of these files with LeviLauncher, does the same. The file picker lists **Importable files**, which already include `.zip` and `.dll`, so you no longer need **All files (\*.\*)**.

A `.zip` or folder is read as, in this order, a LeviMC package (`lip.toml` at its root), a mod (a mod `manifest.json`), a world (`level.dat`), or packs. A LeviMC package is installed together with the packages it needs, and a `.toml` package file alone installs a package whose files are all downloaded. A package that has only a `tooth.json` is no longer imported.

Importing a `.dll` opens **Fill in the DLL mod manifest**: enter its **Name** and **Version**, choose its **Type** (**Loaded by the launcher before the game starts** for `preload-native`, or **Loaded by LeviLamina** for `native`), and optionally its **Author**. A preview shows the `manifest.json` that will be written.

## CurseForge <Badge platform="windows" />

**CurseForge** on the **Marketplace** card lists CurseForge's Minecraft Bedrock worlds, add-ons, packs, and skins, so you can find content without leaving the launcher.

On an isolated GDK instance, installing a file (from its CurseForge page, or with `curseforge install`) installs it as the package `curseforge.com/<project id>`, together with the files it requires. The package manager tracks it, so it can be updated and uninstalled (see **All Packages** in [Content Management](./content-management)), and installing another file of the same project replaces it. A behavior pack and a resource pack that a project releases together as two files install together as one package. On UWP instances and instances without isolation, and for skin packs for games up to 1.26.0 and worlds that go to a player profile that is not chosen automatically, the file is downloaded and imported instead, without tracking.

A mod can depend on `curseforge.com/<project id>`, and a `levilauncher://install/curseforge.com/<id>` link opens that project's CurseForge page in the launcher.

## LeviMC packages and LeviLamina <Badge platform="windows" />

LeviLauncher includes a built-in package manager compatible with [lip](https://github.com/LiteLDev/lip), so you do not need to install lip or the .NET runtime separately. Following lip, each version records its packages in `.lip/state.json`, and packages are read from their `lip.toml` (older packages that have only a `tooth.json` still work). Versions that already have LeviLamina or LIP packages installed by an older launcher (`tooth_lock.json`) are migrated automatically on the first package operation. When **Use mirror sources** is on, package downloads from GitHub go through the **GitHub proxy** set in [Settings](./settings-personalization); otherwise they connect to GitHub directly, using your system proxy if one is set. A GitHub proxy saved in the launcher (in Settings, or with `LeviLauncher.exe config set github-proxy <URL>`) applies either way; the launcher does not read lip's own `config.toml`. Downloaded packages are cached in the launcher's `Cache\Packages` folder, and **Clean Cache** empties it.

Since lip v0.40, each entry in `lip.toml` and `.lip/state.json` specifies where it runs with `side` (`server` or `client`) and `platform` (a .NET runtime identifier such as `win-x64`); lip v0.39 and earlier called these keys `platform` and `runtime`. A `.lip/state.json` written with the old keys—by lip v0.39 or earlier, or by an older launcher—is converted automatically before the next package operation: `platform` is renamed to `side` and `runtime` to `platform`. If lip still cannot read the file, it rejects it with a message explaining the change: rename `platform` to `side` and `runtime` to `platform`, or reinstall the packages for that version.

These integrations are aimed at advanced users who want package-driven or loader-driven mod setups.

Best practices:

- start with stable Minecraft Release versions
- avoid changing too many moving parts at once
- note the exact version that worked in testing

To add LeviLamina to a client version, follow the [Play with mods on Windows](https://levimc.org/tutorials/play/play-with-mods/) tutorial.

### Marketplace page

The **Marketplace** page, which **LeviMC** on the **Marketplace** card opens, lists the mods of [levimc.org](https://levimc.org/mods/) that have a Windows x64 client build (an entry with `side = "client"` and `platform = "win-x64"`). You can search them by name, id, author, tag, or description; sort them by relevance, popularity, last update, or newest (first release); and filter them by game version, LeviLamina version, tags (the featured tags, which are Modrinth's mod categories such as Library or Economy, appear first, and tags can also be excluded), license (a family such as Permissive, or an SPDX id), dependencies, and author (**More by …** on a mod's page). Installing a mod selects its `client` variant, or else its default variant, or else the first other variant with a client build; on a mod's page, you can also pick any of these variants manually. The **Install with LeviLauncher** button on a mod's page on levimc.org is a `levilauncher://install/<mod id>[?version=<version>][&variant=<variant>]` link: it opens the mod in the running launcher (or a new one) with that version and variant ready to install. Nothing is installed until you choose an instance and confirm; only instances whose game version the mod supports are listed (all of them if none does). When the version needs another game version, the launcher offers to create a new instance for it. Links to mods that are not in the catalogue, to versions that are not SemVer versions, or for other actions are refused.

Each mod shows its downloads, its heat (a figure of popularity made from its stars and downloads, the same as on levimc.org), and how long ago it was updated. Mods from CurseForge are on their own page, **CurseForge** on the same card, and are never mixed with these.

## Native mods <Badge platform="android" />

Native mods run native code in the game process. Install mods only from sources you trust, and test them in an isolated version first.

To make your own, follow the [Your first Android native mod](https://levimc.org/tutorials/develop/first-android-mod/) tutorial.

## If something breaks after adding mods

- Disable the newest mod first.
- Compare against the last known good version.
- Move important worlds to a safe place before testing further.
- Continue with [Update & Troubleshooting](./update-troubleshooting).
