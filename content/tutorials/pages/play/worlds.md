# Import a custom map

By the end of this tutorial, you will have added a custom map (world) to a LeviLauncher instance, opened it in Minecraft Bedrock Edition, and backed it up as an export so you can restore or share it later.

::: warning LeviLauncher 1.2.0 or later needed
On Windows and macOS, the unified **Import** button, **Resource Management**, and CurseForge world package tracking require LeviLauncher 1.2.0 or later.
:::

## What you need

- A working Minecraft Bedrock Edition instance in LeviLauncher on Windows or macOS, or in LeviLauncher for Android. If you do not have one yet, follow [Play Minecraft Bedrock with LeviLauncher](./get-started.md) first.
- A map file to import (`.mcworld`, or on Windows and macOS also a `.zip` archive or folder containing `level.dat`), or an internet connection to browse worlds on CurseForge inside the launcher.

## 1. Pick the right instance

Before you import a map, choose which instance you want to play it in:

- **Isolated instances keep worlds separate.** When isolation is enabled on an instance, its worlds stay inside that instance's own workspace and do not mix with other instances or with your normal Minecraft installation. Using a dedicated instance for custom maps keeps your main survival worlds organized.
- **Match the game version.** A map made for a newer version of Minecraft may not open in an older game version. Check which game version the map expects, and pick an instance that runs that version or newer.

Select that instance in LeviLauncher (on Windows and macOS, check **Current Instance** on the **Launch** page; on Android, choose your isolated version). You are ready for the next step when the target instance is selected and you know it launches normally. If you need a different game version, install a new isolated instance first.

![The "Launch" page of LeviLauncher with the instance picker under "Current Instance" open: Survival (GDK 1.26.60.05, LeviLamina) is checked.](./images/en/add-ons-00-current-instance.svg)

## 2. Add the map to your instance

You can import a map file you downloaded, or browse worlds from CurseForge inside the launcher.

::: tabs

== Windows
**Import a map file**

1. On the **Launch** page, open **Resource Management** and open the worlds section.
2. Add the map using any of these methods:
   - Click **Import** (or open its menu and select **Choose files…**), then choose your `.mcworld` or `.zip` file. The file picker shows **Importable files**, which includes `.mcworld` and `.zip`.
   - To import an extracted world folder, open the menu next to **Import** and select **Choose folders…**.
   - Drag and drop the file onto the Content page, or open the file directly with LeviLauncher.

     ![The "Resource Management" page of LeviLauncher with "Select Player: Steve" and the menu next to "Import" open, showing "Choose files…" and "Choose folders…".](./images/en/worlds-01-import.svg)

3. Wait for LeviLauncher to finish importing. When you import a `.zip` or folder, LeviLauncher recognizes it as a world from the `level.dat` file inside it (unless the archive also contains a `lip.toml` or a mod `manifest.json`, which take priority).

**Install a world from CurseForge**

1. On the **Launch** page, click **CurseForge** on the **Resource Hub** card (called **Marketplace**, and **Resource Market** before that, in earlier builds).
2. Search for a Minecraft Bedrock world, open its page, and install the file into your instance.
3. On an isolated GDK instance, LeviLauncher installs the world as a tracked package (`curseforge.com/<project id>`) together with any files it requires. You can see it in **All Packages** under **Resource Management**, and installing another file from the same project replaces it. On UWP instances, non-isolated instances, or worlds where no player profile can be chosen automatically, LeviLauncher downloads and imports the file without package tracking.

When it works, the new world appears in your instance's worlds list under **Resource Management**.

If a `.zip` or folder is not recognized as a world, check that it contains `level.dat` and is not an outer archive wrapping a `.mcworld` file or another folder—extract the outer archive first and import the inner `.mcworld` file or world folder.

== macOS
Same as on Windows, except that macOS only runs Windows (GDK) instances through Wine—UWP instances are for Windows only.

![The "Resource Management" page of LeviLauncher for macOS with "Select Player: Steve" and the menu next to "Import" open, showing "Choose files…" and "Choose folders…".](./images/en/worlds-macos-01-import.svg)

== Android
**Import a `.mcworld` file**

1. Download the map as a `.mcworld` file to your device.
2. In LeviLauncher for Android, open your instance's worlds area and import the `.mcworld` file.

   ![The "Content Management" page of the instance "Minecraft" in LeviLauncher for Android, showing "Worlds 0" and the open "Import" menu with "Import here" and "Launch & import".](./images/en/worlds-android-01-import.svg)

**Browse CurseForge**

LeviLauncher for Android also lets you browse CurseForge content inside the launcher. If you obtain a `.mcworld` file from CurseForge or another site, import it into your instance's worlds area.

When it works, the imported map appears in your instance's worlds list.

![The "Content Management" page of LeviLauncher for Android after importing a .mcworld: the card shows "Worlds 1".](./images/en/worlds-android-02-worlds.svg)

If your download is a `.zip` archive containing a `.mcworld` file, extract it first and import the `.mcworld` file itself. For an overview of the content areas in the Android app, see [Content Management](https://levimc.org/LeviLauncher/guide/content-management).

:::

## 3. Open the map in Minecraft

1. Launch your instance. On Windows and macOS, check **Current Instance** on the **Launch** page and click **Launch**; on Android, launch the isolated version you imported the map into.
2. On the Minecraft title screen, go to **Play** → **Worlds**.
3. Select the map you added to load it.

You should see the map listed under **Play** → **Worlds**, and it should load when you open it.

If the world does not appear in **Play** → **Worlds**, close the game and confirm that you launched the same instance you imported the map into—isolated instances do not share worlds with each other or with your standard Minecraft installation. If the game refuses to open the world because of a version mismatch, install a newer matching game version in a separate instance and import the map there. On macOS, if Minecraft does not start, open **Settings → Wine** to check your Wine runtime or run **Settings → Others → Troubleshooting → Run diagnostics** (see [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting?platform=macos)).

![The "Launch" page of LeviLauncher: "Current Instance" is Survival with the "Launch" button, and the "Resource Management" card shows 2 under "Worlds".](./images/en/worlds-play-01-launch.svg)

## 4. Back up, export, or remove the world

Back up important worlds before updating Minecraft, testing Preview versions, adding new mods or packs, or editing world metadata. Keep at least one copy outside the instance workspace.

::: tabs

== Windows
**Export and manage worlds**

Open **Resource Management** on the **Launch** page and open your instance's worlds list. From there, LeviLauncher's world tools let you:

- Export a world as a backup package, such as a `.mcworld` file, and save it outside the instance workspace.
- Inspect world information and safely rename a world through the launcher.
- Edit selected `level.dat` fields.
- Open the underlying folder when you need to inspect or clean up files manually.

  ![The "Worlds List" page of the instance "Survival" and player "Steve" with "Skyblock" and "Survival World": hovering over "Survival World" shows its action buttons, including "Backup" and "Edit".](./images/en/worlds-02-backup.svg)

**Remove a CurseForge world**

If you installed a world from CurseForge on an isolated GDK instance, open **All Packages** under **Resource Management** to see the package and the worlds it installed. Clicking **Uninstall package** removes the package along with any mods and packs it installed, but keeps the worlds it installed so your saves are not deleted unexpectedly. To remove the world itself, delete it from the worlds list.

== macOS
Same as on Windows. LeviLauncher's default data root on macOS is `~/Library/Application Support/LeviLauncher/`, so save your exported `.mcworld` backups outside that folder.

![The "Worlds List" page of LeviLauncher for macOS for the instance Survival and player Steve, listing Skyblock and Survival World, each with its action buttons including "Backup" and "Edit".](./images/en/worlds-macos-02-backup.svg)

== Android
**Back up, export, and use world tools**

In LeviLauncher for Android, use the worlds area and world tools to:

- Create a backup of your world. Backups are saved to the launcher-managed backup location.
- Export the world so you can keep an extra copy outside app storage.
- Edit the world, create a custom flat world, or view and export its map.

  ![The "Worlds" list of the instance "Minecraft" in LeviLauncher for Android: "My World" with its "Edit" and "More actions" buttons, and "Select" and "Custom Flat World" at the top right.](./images/en/worlds-android-03-list.svg)

  ![The actions for the world "My World" in LeviLauncher for Android, with "Edit", "Export", "Backup", "Extract Structures", "Transfer" and "Delete".](./images/en/worlds-android-04-actions.svg)

For important worlds, always keep an extra exported copy outside app storage as well as your in-launcher backup.

:::

::: warning Back up before editing level.dat
On Windows and macOS, `level.dat` contains sensitive world metadata. Export a backup of your world first, and change only the settings you understand.
:::

You are done when your exported `.mcworld` file or backup is saved in a safe place outside the instance workspace so you can re-import it if anything goes wrong.

## What you have now

- A custom map imported into a LeviLauncher instance and playable from **Play** → **Worlds**.
- An isolated instance that keeps the map separate from your other setups and regular game saves.
- A backup or `.mcworld` export saved outside the instance workspace.

## Next steps

- Add behavior packs and resource packs to your worlds: [Add behavior packs and resource packs](./add-ons.md).
- Play with mods on Windows, macOS, or Android: [Play with mods](./install-mods.md).
- Add shaders to your instance: [Play with shaders](./shaders.md).
- Share an instance together with its worlds and packs: [Export a modpack from LeviLauncher](../develop/export-modpack-from-levilauncher.md).
- Read the full reference for worlds, packs, and packages: [Content Management](https://levimc.org/LeviLauncher/guide/content-management).
- Learn more about CurseForge and package management: [Mods & Integrations](https://levimc.org/LeviLauncher/guide/mods-integrations).
- Organize, rename, or remove instances: [Version Management](https://levimc.org/LeviLauncher/guide/version-management).
- Fix launch problems after changing worlds or packs: [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting).
