# Export a modpack from LeviLauncher

By the end of this tutorial, you will take a configured Minecraft Bedrock instance in LeviLauncher, export it as a shareable modpack `.zip`, verify what is inside, test it, and know how to publish it on the LeviMC Marketplace.

::: warning LeviLauncher 1.2.0 or later needed
Exporting an instance as a modpack requires LeviLauncher 1.2.0 or later on Windows or macOS (beta), or LeviLauncher for Android 1.8.0 or later.
:::

## What you need

- LeviLauncher 1.2.0 or later on Windows or macOS (beta; see [Install LeviLauncher](https://levimc.org/LeviLauncher/install?platform=macos)), or LeviLauncher for Android 1.8.0 or later.
- An isolated instance set up with the mods, configurations, resource or behavior packs, or worlds you want to share.
- An internet connection when testing or importing the exported modpack.

## 1. Prepare your instance

Set up your instance with everything you want in the pack before exporting. If you have not done this yet, see [Play with mods](../play/install-mods.md), [Add behavior packs and resource packs](../play/add-ons.md), and [Add maps (worlds)](../play/worlds.md).

Adjust any mod settings you want to carry over. LeviLauncher exports `.json` and `.toml` files inside each mod's `config/` folder, along with `config.json` and `config.toml`.

::: tabs

== Windows
- Use a GDK instance with isolation enabled (**Instance isolation** on the **Install Instance** page, or **Enable Isolation** under **Instance Settings** → **Launch Options**). UWP instances cannot be exported because the package engine does not manage them.
- To edit a mod's configuration files from inside LeviLauncher, open the mod's details and click **Configure**.

  ![The "Launch Options" tab of the "Instance Settings" of Survival: the header shows "GDK" and "Game Version: 1.26.60.05", and "Enable Isolation" is on.](./images/en/export-modpack-00-isolation.svg)

== macOS
Same as on Windows, except:

- UWP instances are for Windows only—every instance on macOS is a Windows (GDK) instance running through Wine. Make sure isolation is enabled (**Instance isolation** on the **Install Instance** page, or **Enable Isolation** under **Instance Settings** → **Launch Options**).
- If the game fails to start when you test the instance, also check **Settings → Wine** and **Settings → Others → Troubleshooting → Run diagnostics** (see [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting?platform=macos)). Launcher logs are in `~/Library/Logs/LeviLauncher/`.

  ![The "Launch Options" tab of the "Instance Settings" of Survival in LeviLauncher for macOS: the header shows "GDK", and "Enable Isolation" is on.](./images/en/export-modpack-macos-00-isolation.svg)

== Android
- Make sure version isolation is enabled on the instance if you plan to include packs or worlds.

  ![The "Launch Options" tab of "Instance Settings" for the instance "Minecraft" in LeviLauncher for Android: "Version Isolation" is on, alongside "In-game mod menu" and "Launch Vertically".](./images/en/export-modpack-android-03-isolation.svg)

- Bedrock content is read from the storage selected under **Storage** on the **Content Management** page (internal storage by default; with isolation on, the option reads **Version Isolation (Internal/External)**).

  ![The "Content Management" page of the instance "Minecraft" in LeviLauncher for Android, with the "Storage" menu open: "Version Isolation (Internal)" is selected, above "Version Isolation (External)".](./images/en/export-modpack-android-04-storage.svg)

- Worlds are copied as they are, including player data stored inside the world (such as `~local_player`).

:::

Launch the instance once and load your world to confirm everything works together. You are ready to export when the game starts cleanly and your mods, configurations, packs, and worlds load as expected. If the game fails to start, disable the most recently added mod on the **Mods** page and try again.

## 2. Export the instance as a modpack

::: tabs

== Windows
1. On the **Launch** page, select the instance you want to export in the instance picker.
2. Click the gear button (quick actions) next to the instance picker and select **Instance Settings**.
3. Click **Export modpack** in the **Share as modpack** section.

   ![The "Management" tab of the "Instance Settings" of "Survival": the "Share as modpack" section with the button "Export modpack".](./images/en/export-modpack-01-share.svg)

4. Fill in the metadata form:
   - **ID** (defaults to `modpack.local/<slug>`)
   - **Version** (defaults to `1.0.0`)
   - **Title**
   - **Description**

     ![The dialog "Export modpack" for the instance "Survival": "Name" is Survival, "Version" is 1.0.0, "Package ID" is modpack.local/survival, and "Description" is empty.](./images/en/export-modpack-02-form.svg)

5. Review the grouped checkable preview, which shows each item and its size. Uncheck anything you want to leave out. Unchecking a mod also leaves out its configuration files.

   ![The dialog "Export modpack" scrolled to its contents: checked items under "Dependencies", "Mod configuration" and "Worlds" ("Survival World" and "Skyblock"), with the button "Export…".](./images/en/export-modpack-03-preview.svg)

6. Choose a folder and file name in the save dialog to write the `.zip` file.

When the export finishes, you should see the `.zip` file at the location you chose. If an instance cannot be exported, confirm that it is a GDK instance rather than a UWP instance.

**Export from the command line**

You can also export an instance from PowerShell with `instance export`. Preview what will be included first with `--dry-run` (pipe to `Out-String` so PowerShell waits for the output):

```powershell
LeviLauncher.exe instance export -i Survival --dry-run | Out-String
```

Then run the export with your metadata flags, adding `--exclude` for any items you want to leave out:

```powershell
LeviLauncher.exe instance export -i Survival --id modpack.local/survival --pack-version 1.0.0 --title "Survival" --description "My survival modpack" | Out-String
```

Run `LeviLauncher.exe help instance export | Out-String` to see all flags and examples.

== macOS
Same as on Windows, except:

- UWP instances are for Windows only, so every instance on macOS is a GDK instance.
- From the command line, run `/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher` in a terminal instead of `LeviLauncher.exe` in PowerShell (without `| Out-String`):

```bash
/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher instance export -i Survival --dry-run
```

```bash
/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher instance export -i Survival --id modpack.local/survival --pack-version 1.0.0 --title "Survival" --description "My survival modpack"
```

Run `/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher help instance export` to see all flags and examples.

![The "Management" tab of the "Instance Settings" of Survival in LeviLauncher for macOS: the "Share as modpack" section with the button "Export modpack".](./images/en/export-modpack-macos-01-share.svg)

== Android
1. Open **Instance settings** → **Management** → **Export as modpack**.

   ![The "Management" tab of the "Instance Settings" of "Minecraft" in LeviLauncher for Android, showing "Export as modpack" and its "Export" button.](./images/en/export-modpack-android-01-management.svg)

2. Edit the package ID (defaults to `modpack.local/<slug>`), name (defaults to the instance name), and version (defaults to `1.0.0`).
3. Review the preview list. Every item has a checkbox and displays its size. Uncheck anything you want to leave out:
   - LeviLamina cannot be unchecked when it is installed in the instance.
   - Unchecking a dependency, mod, or local package also leaves out its configuration files.

     ![The dialog "Export as modpack" in LeviLauncher for Android, scrolled down: the preview list showing "Dependencies (downloaded when imported)" with LeviLamina 26.60.13 ("required") and "Mod configuration" with AppleSkin, "Shared files: 8.9 MB", and the buttons "Cancel" and "Export".](./images/en/export-modpack-android-02-preview.svg)

4. Tap **Export** and pick where to save the `.zip` file in the document picker. The instance is locked while the ZIP is being written, and you can cancel if needed.

When the export finishes, the `.zip` file is saved where you chose, and you can share it directly using the Android share sheet. If **Export** is disabled, read the validation message next to the ID or version field and fix the invalid package ID or version.

:::

## 3. Check what the ZIP contains

Open the exported `.zip` file (or review the `--dry-run` output on Windows or macOS) to confirm that it contains only what you intend to share.

You should see `lip.toml` at the root of the archive, with your instance's content organized as follows:

- **Dependencies (not bundled):** LeviLamina, Marketplace packages, and CurseForge packages become exact-version dependencies in `lip.toml` instead of being copied into the `.zip`.
- **Modpack or content pack:** If the instance has LeviLamina installed, `lip.toml` includes `"@modpack" = "*"`, making it a modpack. Without LeviLamina, it is a content pack that works on any game version its content supports.
- **Mod configurations:** `.json` and `.toml` files under each mod's `config/` folder, plus `config.json` and `config.toml`, are bundled in the archive (under `files/` on Windows and macOS, or `config/mods/` on Android) and listed in `preserve`. When installed, they override the dependency mod's default config files.
- **Worlds:** Exported worlds are placed under `content/worlds/*.mcworld`.
- **Packs:** Resource packs, behavior packs, and skin packs not installed by a remote package are placed under `content/packs/*.mcpack`.
- **Hand-added mods and local packages:** Mod folders added by hand and files from local packages are placed under `files/`.
- **Never included:** Game files, accounts, game options, and `.lip/` metadata are never included in the `.zip`.

  ![Windows Terminal running Windows PowerShell in C:\Users\you\Downloads: "tar -tf Survival.zip" lists lip.toml, files/mods/LeviOptimize/config/config.json, content/worlds/Survival World.mcworld, and content/worlds/Skyblock.mcworld.](./images/en/export-modpack-04-zip.svg)

If `lip.toml` is not directly at the root of the archive, LeviLauncher will not recognize the file as a modpack. If you see an unwanted world or pack inside (for example, a personal world with your player data), re-run the export and uncheck it in the preview. If a mod's configuration is missing, confirm that the mod itself was checked in the preview and that its config files are `.json` or `.toml` files under `config/` or named `config.json` or `config.toml`.

![The lip.toml of the exported Survival.zip open in Visual Studio Code: id = "modpack.local/survival", version = "1.0.0", preserve = ["mods/LeviOptimize/config/config.json"], dependencies "@modpack" = "*", "github.com/LiteLDev/LeviLamina" = "26.60.13", LeviOptimize 0.18.0, Arke 0.1.9, and three curseforge.com packages at exact versions, plus two mcworld assets (content/worlds/Survival World.mcworld, content/worlds/Skyblock.mcworld) and one self asset (place = [{ src = "files/", dest = "" }]).](./images/en/export-modpack-05-lip-toml.svg)

## 4. Share and test your modpack

Before sending the `.zip` to others, test it yourself by importing it into LeviLauncher. Follow [Play a modpack](../play/modpacks.md) to import the file.

You should see:

- For a modpack (with LeviLamina): LeviLauncher offers to create a new instance with the matching game version and LeviLamina, then installs the dependencies, mod configurations, packs, and worlds.
- For a content pack (without LeviLamina): LeviLauncher installs the pack into an existing isolated instance.

::: tabs

== Android

![The dialog "Import package" of LeviLauncher for Android: Minecraft 1.0.0 is a modpack and will be set up as a new instance of Minecraft 1.26.60.5 with LeviLamina 26.60.13, with the buttons "Cancel" and "Create instance".](./images/en/export-modpack-android-05-import.svg)

:::

If importing fails:

- On Android, if you see a message telling you to turn on version isolation, enable version isolation on the target instance—Bedrock content cannot be installed into an instance that shares its data with other instances.
- If a dependency fails to download, check your internet connection and verify that the package is still available on the Marketplace or CurseForge.

Once the test instance starts and loads your mods, configurations, packs, and worlds, send the `.zip` file to friends (on Android, you can also send it directly from the share sheet right after exporting).

![The dialog "Import modpack" in LeviLauncher after importing Survival.zip: Survival 1.0.0 for Minecraft 1.26.60.05 with LeviLamina 26.60.13, with the buttons "Install into current instance" and "Download game and create".](./images/en/export-modpack-04-test.svg)

![The dialog "Import modpack" in LeviLauncher for macOS after importing Survival.zip: Survival 1.0.0 for Minecraft 1.26.60.05 with LeviLamina 26.60.13, with the buttons "Install into current instance" and "Download game and create".](./images/en/export-modpack-macos-04-test.svg)

## 5. Publish your modpack (optional)

The default package ID (`modpack.local/<slug>`) works for sharing a `.zip` file directly, but publishing to the [LeviMC Marketplace](https://levimc.org/mods/) requires a real package ID and a GitHub release.

1. Set a real package ID (such as `github.com/owner/repo`) in the export dialog before exporting, or edit `lip.toml` inside the archive.
2. Review and refine your `lip.toml` metadata following [Make a modpack](./make-a-modpack.md).
3. Publish the package through a GitHub release following [Publish your mod with lip](./publish-a-package.md).

Once published, players can find and install your modpack directly from the **Marketplace** in LeviLauncher. If it includes `"@modpack" = "*"` in its dependencies, it appears under the **Modpacks** category and is marked **Modpack** in the list. If it does not appear under **Modpacks**, verify that LeviLamina was included when you exported and that `"@modpack" = "*"` is present in `lip.toml`.

![The Marketplace on levimc.org: the "Category" filter with "Mods" (170) and "Modpacks" (0), next to the search box and the list of resources.](./images/en/export-modpack-06-marketplace.svg)

## What you have now

- A modpack (or content pack) `.zip` with `lip.toml` at its root and exact-version dependencies for LeviLamina, Marketplace, and CurseForge packages.
- Your mod configuration overrides, worlds, hand-added packs, and local mods bundled without game files, accounts, or options.
- A tested archive ready to share directly or publish on the Marketplace.

## Next steps

- Send friends instructions for importing your file: [Play a modpack](../play/modpacks.md).
- Edit and maintain a modpack's `lip.toml` by hand: [Make a modpack](./make-a-modpack.md).
- Publish your modpack on the Marketplace: [Publish your mod with lip](./publish-a-package.md).
- Combine CurseForge and LeviMC content in one modpack: [A modpack with CurseForge and LeviMC content](./mix-curseforge-and-levimc.md).
- Run a dedicated server from a modpack: [Run a server from a modpack](../server/use-a-modpack.md).
