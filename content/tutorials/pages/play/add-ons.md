# Add behavior and resource packs

By the end of this tutorial, you will have added a behavior pack or resource pack to a LeviLauncher instance and turned it on in a Minecraft Bedrock world. Behavior packs and resource packs (often bundled together as add-ons) are built into Minecraft Bedrock Edition, so you do not need LeviLamina or native mods to use them.

::: warning LeviLauncher 1.2.0 or later needed
On Windows and macOS, this tutorial requires LeviLauncher 1.2.0 or later; earlier releases name some cards differently and import CurseForge files without package tracking.
:::

## What you need

- LeviLauncher installed with a working Minecraft instance. If you do not have one yet, follow [Play Minecraft Bedrock from scratch](./get-started.md).
- Either a pack file (`.mcpack` or `.mcaddon`; on Windows and macOS, a `.zip` archive or pack folder also works) or an internet connection to browse CurseForge in LeviLauncher.
- A backup of any important world before testing behavior packs on it.

## 1. Choose an instance

1. Open LeviLauncher and look at **Current Instance** on the **Launch** page.
2. Select the instance where you want to install the pack. Keeping test packs in an isolated instance keeps them separate from your main survival worlds and settings.

You should see your chosen instance under **Current Instance**. If no instances appear, set one up with [Play Minecraft Bedrock from scratch](./get-started.md) before continuing.

![The "Launch" page of LeviLauncher with the instance picker under "Current Instance" open: Survival (GDK 1.26.60.05, LeviLamina) is checked.](./images/en/add-ons-00-current-instance.svg)

## 2. Add the pack to your instance

You can import a pack file you already downloaded, or get one from CurseForge inside LeviLauncher.

::: tabs

== Windows
**Import a file or folder:**

1. On the **Launch** page, open **Resource Management** and select the behavior packs or resource packs entry to open the content page.
2. Click **Import** and select your `.mcpack`, `.mcaddon`, or `.zip` file. The file picker lists **Importable files**, which already include `.zip`. To import an unpacked folder, open the menu on **Import** and choose **Choose folders…**. You can also drop files directly onto the content page (or the Mods page), or open a pack file with LeviLauncher.

   ![The "Resource Management" page of LeviLauncher for the instance "Survival" and player "Steve": the "Import" button, and the cards "Behavior Packs" (1) and "Resource Packs" (2) below.](./images/en/add-ons-01-import.svg)

3. Wait for the import to finish. You should see the pack listed under behavior packs or resource packs in **Resource Management**, and the item count on the **Launch** page updates.

**Install from CurseForge:**

1. On the **Launch** page, click **CurseForge** on the **Resource Hub** card (called **Marketplace** in earlier versions, and **Resource Market** in earlier 1.2.0 beta builds).
2. Find the add-on, behavior pack, or resource pack you want and install the file for your game version from its CurseForge page.

   ![The "CurseForge" page of LeviLauncher with "Class" set to "Addons": Minecraft Bedrock projects, starting with "Better on Bedrock v1.2.1" by xxpoggyislitxx.](./images/en/add-ons-02-curseforge.svg)

3. On an isolated GDK instance, LeviLauncher installs it as the tracked package `curseforge.com/<project id>`, along with any files it requires. If a CurseForge project releases a behavior pack and a resource pack together as two files, both install together as one package whichever file you choose. On UWP instances and instances without isolation, the file is downloaded and imported without package tracking.
4. You should see the pack under behavior packs or resource packs in **Resource Management** (and under **All Packages** on an isolated GDK instance).

   ![The "Resource Packs" page of the instance "Survival": "Faithful 32x: Bedrock" by Faithful_Resource_Pack and "Waystone's!" by OsueaMC, both marked "CurseForge".](./images/en/add-ons-03-resource-packs.svg)

**If the pack does not appear:** LeviLauncher checks a `.zip` or folder in order for a LeviMC package (`lip.toml` at its root), a mod (`manifest.json`), a world (`level.dat`), and finally packs. Make sure your archive is a valid Bedrock pack and not a mod, world, or extra nested folder. For download or import errors, see [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting).

== macOS
Same as on Windows, except:

- UWP instances are for Windows only. On macOS (beta), LeviLauncher runs the Windows (GDK) game through Wine while the launcher window and package manager run natively, so CurseForge packs on isolated GDK instances are tracked the same way as on Windows.
- The launcher's default data root is `~/Library/Application Support/LeviLauncher/`, and its logs are in `~/Library/Logs/LeviLauncher/`.
- For download, import, or macOS runtime errors, see [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting?platform=macos).

  ![The "Resource Management" page of LeviLauncher for macOS for the instance Survival and player Steve: the "Import" button with its menu, and the "Behavior Packs" (1) and "Resource Packs" (2) cards below.](./images/en/add-ons-macos-01-import.svg)

== Android
**Import a file:**

1. Download the `.mcpack` or `.mcaddon` file to your device.
2. Open your instance's content page in LeviLauncher. From there you can import worlds, resource packs, behavior packs, and skin packs (`.mcworld`, `.mcpack`, and `.mcaddon` files).
3. Select the `.mcpack` or `.mcaddon` file to import it. You should see the pack listed under behavior packs or resource packs on the content page.

   ![The "Content Management" page of the instance "Minecraft" in LeviLauncher for Android, with the "Import" menu open at the top right showing "Import here" and "Launch & import".](./images/en/add-ons-android-01-import.svg)

   ![The "Content Management" page of LeviLauncher for Android after importing a .mcaddon: the cards show "Resource Packs 1" and "Behavior Packs 1".](./images/en/add-ons-android-02-packs.svg)

**Browse CurseForge:**

1. You can also browse CurseForge content in LeviLauncher to find add-ons and packs for your game version.
2. After installing, check the content page to confirm the pack appears under behavior packs or resource packs.

**If the pack does not import:** Check that the file is a `.mcpack` or `.mcaddon` built for Minecraft Bedrock Edition. Before testing behavior packs on an important world, create a backup from the content page first—backups go to the launcher-managed backup location, and you should keep an extra copy outside app storage for worlds you do not want to lose. For details, see [Content Management](https://levimc.org/LeviLauncher/guide/content-management?platform=android).

:::

## 3. Turn the pack on in Minecraft and play

1. On the **Launch** page, confirm **Current Instance** shows the instance you just updated and click or tap **Launch**.
2. Once Minecraft opens, activate the pack:
   - **On a specific world (behavior packs and resource packs):** Edit an existing world (or create a new one), open **Behavior Packs** or **Resource Packs** in the world settings, select your pack, and choose **Activate**. If an add-on includes both a behavior pack and a resource pack, check that both are active.
   - **Across all worlds (resource packs only):** Open **Settings** → **Global Resources** and activate the resource pack there.
3. If a behavior pack uses experimental features, Minecraft may ask you to turn on experiments in the world settings. Enable them only when the pack requires it, and test on a backed-up world first.
4. Load the world. You should see the pack's textures, models, or behaviors working in-game.

If the pack does not appear in Minecraft, close the game, check that **Current Instance** matches the instance you imported the pack into, and verify that the pack is listed in the launcher's content area. If a world fails to load after activating a pack, deactivate that pack in the world settings (or **Global Resources**) and confirm it supports your Minecraft version. On macOS, if Minecraft does not start, check **Settings → Wine** and run **Settings → Others → Troubleshooting → Run diagnostics**.

![The "Launch" page of LeviLauncher: "Current Instance" is Survival with the "Launch" button, and the "Resource Management" card shows 1 under "Behavior Packs" and 2 under "Resource Packs".](./images/en/add-ons-04-launch.svg)

::: tip Update or remove packs later
Before removing a behavior pack that a world uses, deactivate it in the world settings and back up the world. On Windows and macOS, packs installed from CurseForge on an isolated GDK instance appear under **All Packages** in **Resource Management**: installing another file from the same CurseForge project replaces the existing one, and **Uninstall package** removes the package along with the behavior packs and resource packs it installed (any worlds it installed are kept). For manually imported packs on Windows and macOS, you can open the underlying folder from **Resource Management** to inspect or remove files.
:::

## What you have now

- One or more behavior packs or resource packs installed in your LeviLauncher instance without needing LeviLamina.
- A Minecraft Bedrock world running with your pack activated.

## Next steps

- Import custom maps into your instance: [Add maps (worlds)](./worlds.md).
- Go beyond add-ons with LeviLamina or Android native mods: [Play with mods](./install-mods.md).
- Try shader packs with Arke on Windows: [Play with shaders](./shaders.md).
- Play a bundled collection of mods and packs: [Play a modpack](./modpacks.md).
- Learn more about organizing worlds, packs, and backups in the launcher: [Content Management (Windows)](https://levimc.org/LeviLauncher/guide/content-management) or [Content Management (Android)](https://levimc.org/LeviLauncher/guide/content-management?platform=android).
- Explore CurseForge tracking and package management in detail: [Mods & Integrations (Windows)](https://levimc.org/LeviLauncher/guide/mods-integrations) or [Mods & Integrations (Android)](https://levimc.org/LeviLauncher/guide/mods-integrations?platform=android).
