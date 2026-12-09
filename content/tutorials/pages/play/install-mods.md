# Install mods in LeviLauncher

By the end of this tutorial, you will be playing Minecraft Bedrock Edition with a mod launched from LeviLauncher—using LeviLamina and LeviOptimize on Windows and macOS, or AppleSkin on Android. LeviLauncher manages your game instances and installs mods for you; you do not need `lip` or anything else.

::: warning LeviLauncher 1.2.0 or later needed
On Windows and macOS, this tutorial follows LeviLauncher 1.2.0 or later; earlier releases name some buttons differently.
:::

## What you need

- LeviLauncher installed and set up. If you have not set it up yet, follow [Play Minecraft Bedrock from scratch](./get-started.md) first.
- An internet connection.

::: tabs

== Windows
- Windows 10 or Windows 11, 64-bit.
- Minecraft Bedrock Edition, purchased on the Microsoft account you sign in with and installed from the Microsoft Store at least once on this PC. LeviLauncher manages your game; it does not replace your license.
- LeviLauncher 1.2.0 or later. For release files, beta versions, and updates, see [Install LeviLauncher](https://levimc.org/LeviLauncher/install?platform=windows).

== macOS
- macOS 15 or later on a Mac with Apple silicon, with Rosetta 2. (LeviLauncher itself opens on macOS 14.6, but the Wine runtime it installs to run the game needs macOS 15 and Rosetta 2.)
- A licensed copy of Minecraft Bedrock Edition on the Microsoft account you sign in with. LeviLauncher runs the Windows (GDK) game through Wine; it does not replace your license.
- LeviLauncher 1.2.0 or later for macOS (beta), installed from the `.dmg` file in a **Pre-release**, with Wine set up in **Settings → Wine** (click **Install MetalSharp Wine**; on a Mac without Rosetta 2, this opens an **Install Rosetta** dialog—click **Agree and install**). See [Install LeviLauncher](https://levimc.org/LeviLauncher/install?platform=macos).

== Android
- An Android phone or tablet running Android 9 or later with a 64-bit ARM processor (ARM64). Almost every phone from recent years has one.
- Minecraft Bedrock Edition 1.21.80 or later, **bought and installed from Google Play** on this device. LeviLauncher launches your game; it does not replace the license, and it does not work with Minecraft installed from anywhere else.
- LeviLauncher for Android. For older versions and updates, see [Install LeviLauncher](https://levimc.org/LeviLauncher/install?platform=android).

:::

## 1. Set up a game instance for mods

An instance is a version of Minecraft with its own mods. On Windows and macOS, you need a supported GDK instance with LeviLamina installed. On Android, LeviLauncher uses the **Minecraft** instance installed from Google Play.

::: tabs

== Windows
1. Open **Download** in the sidebar. If it shows **Not signed in** at the top, click **Sign in with Microsoft** there and sign in with the Microsoft account that owns Minecraft: you cannot download or install game versions without it.
2. You should see the GDK versions of Minecraft's standard releases: **GDK** (the package type) and **Release** (under **Types**) are selected by default. LeviLamina can be installed automatically only on supported GDK versions.
3. Find the newest version that lists LeviLamina in the **Loader** column and click its **Download** button. Because new game versions often come out before LeviLamina supports them, this is not always the top row.

   ![The "Download" page of LeviLauncher with "GDK" and the "Release" type, under the banner "Not signed in" and its "Sign in with Microsoft": the newest version with "LeviLamina" in the "Loader" column.](./images/en/play-with-mods-02-download.svg)

4. In **Select Download Mirror**, LeviLauncher tests the mirrors and selects the fastest one. Click **Download from Selected Mirror**.

   ![The dialog "Select Download Mirror" for the release: the fastest mirror is selected, and "Download from Selected Mirror" starts the download.](./images/en/play-with-mods-03-mirror.svg)

5. Wait for the download (a few GB) to finish. When it completes, you should see **Download complete**. Click **Install now**. (Later, this version's row will show **Downloaded**, and its **Install** button will do the same thing.)

   ![The dialog "Download complete" for the release's ".msixvc" file, with the buttons "Later" and "Install now".](./images/en/play-with-mods-04-download-complete.svg)

6. On the **Install Instance** page:
   - Enter a name for the instance under **Instance Name**, such as `Survival`.
   - Leave **Install LeviLamina** enabled, with the newest **LeviLamina Version** selected.
   - Leave **Instance isolation** enabled so that this instance keeps its worlds, settings, and caches in its own folder.

   ![The page "Install Instance" for the release: the name "Survival", "Install LeviLamina" on with the newest "LeviLamina Version", "Instance isolation" on, and the button "Install".](./images/en/play-with-mods-05-install.svg)

7. Click **Install** at the top of the page and wait. You should see **Install Complete** and "Installation completed successfully." Click **Select and go to launch**.

If the page does not show **Install LeviLamina**, LeviLamina does not support that version. Go back to **Download** and pick a version that lists LeviLamina in the **Loader** column.

If you already created a supported GDK instance without LeviLamina, you can add LeviLamina to it in **Instance Settings** under the **Loader** tab instead (see step 4).

== macOS
Same as on Windows, except:

- UWP instances are Windows only (UWP download options are hidden on macOS), so **Download** shows GDK versions only.

  ![The "Download" page of LeviLauncher for macOS, showing the "Types", "Status" and "Loader" filters without a package type selector, the "Not signed in" banner with "Sign in with Microsoft", and version 1.26.60.05 with "LeviLamina" in the "Loader" column.](./images/en/get-started-macos-05-download.svg)

- On the **Install Instance** page, also leave **Install LeviWineBridge** (**Recommended**) enabled alongside **Install LeviLamina**. LeviWineBridge adapts Minecraft to macOS (Xbox sign-in from the launcher, input and Cmd shortcut fixes, a native terminal console, and CJK fallback fonts).

  ![The "Install Instance" page of LeviLauncher for macOS for Release 1.26.60.05: the name "Survival", "Install LeviLamina" on with version 26.60.13, "Install LeviWineBridge" ("Recommended", v0.1.7) on, "Instance isolation" on, and the button "Install".](./images/en/play-with-mods-macos-05-install.svg)

- If you already created a supported GDK instance without LeviLamina, you can install LeviLamina and LeviWineBridge later in **Instance Settings** under the **Loader** tab (see step 4).

== Android
On the **Launch** page, the bar at the top leads to **Launch**, **Download**, **Instances**, **About**, and **Settings**. The round button at the top right signs in to a Microsoft account; you do not need it for this tutorial.

![The Launch page of LeviLauncher: the current instance "Minecraft", the "Launch" button, and the cards "Mods" (1) and "Content download" (2).](./images/en/play-with-mods-android-02-home.svg)

1. On **Launch**, look at **Current Instance**: it says **Minecraft**, pointing to the copy of Minecraft you installed from Google Play.
2. Tap it. The list shows your game with its version and a check mark. Tap outside the list to close it.

   ![The instance list under "Current Instance", with the instance "Minecraft" and its game version selected.](./images/en/play-with-mods-android-03-instances.svg)

If the list is empty, Minecraft is not installed: install it from Google Play and open LeviLauncher again.

**Other versions of the game:** You can also play other versions alongside your Google Play game. On **Download**, tap **Import APK** to add a version from an APK file, or **Sign in** with the Google account that bought Minecraft to download versions from Google Play. Each one becomes an instance that keeps its worlds separate from your normal game. They still require the Google Play game on the device. You do not need any of them for this tutorial.

![The Download page of LeviLauncher, with "Import APK" (1) and "Sign in" to Google Play (2).](./images/en/play-with-mods-android-04-download.svg)

:::

## 2. Launch the game once

Launching the game once without mods confirms that the instance itself works. If something goes wrong later, you will know a mod caused it.

::: tabs

== Windows
1. On the **Launch** page, check that **Current Instance** shows the instance you just installed, with a LeviLamina badge next to **Minecraft**. If it does not, select it in the instance picker.

   ![The "Launch" page of LeviLauncher: the "Current Instance" is "Survival", with LeviLamina, and "Launch" starts it.](./images/en/play-with-mods-06-launch.svg)

2. Click **Launch**.
3. If a required component is missing, LeviLauncher prompts you to install it instead: **GameInput Component Missing**, **Microsoft Gaming Services Missing**, or **Visual C++ Runtime Missing**. Click **Install Now** (or **Open Store to Install** for Gaming Services), follow the installer, and click **Launch** again.

   ![The dialog "GameInput Component Missing" on the Launch page, with the buttons "Quit Launcher" and "Install Now".](./images/en/play-with-mods-07-gameinput.svg)

4. Minecraft starts. Once you see the title screen, close the game—you will add a mod in the next step.

If LeviLauncher says "This account does not own this version.", the current Microsoft account has not bought Minecraft. Click the person icon in the top-right corner (**Sign in with Microsoft**, or **Switch account** if an account is already signed in), sign in with the account that owns the game, and launch again.

== macOS
Same as on Windows, except:

- The game, LeviLamina, and mods run through Wine, and the GDK compatibility components are deployed on the first launch. The Windows component prompts (**GameInput Component Missing**, **Microsoft Gaming Services Missing**, and **Visual C++ Runtime Missing**) do not apply on macOS.

  ![The "Launch" page of LeviLauncher for macOS: the "Current Instance" is "Survival" with "LeviLamina", "Launch" starts it, and the "Mods" card lists LeviWineBridge v0.1.7.](./images/en/play-with-mods-macos-06-launch.svg)

- When the game asks you to sign in to Xbox, LeviLauncher shows **Minecraft sign-in** with a Microsoft sign-in code: confirm your account on the Microsoft verification page in the browser.

  ![The "Minecraft sign-in" panel on the Launch page of LeviLauncher for macOS for Survival, showing the sign-in code K7QM4XPB with the buttons "Open verification" and "Copy code".](./images/en/play-with-mods-macos-07-sign-in.svg)

If Minecraft does not start, open **Settings → Wine** and install or retry **Install MetalSharp Wine** (the runtime needs macOS 15 or later and Rosetta 2; on a Mac without Rosetta 2, clicking **Install MetalSharp Wine** opens an **Install Rosetta** dialog—click **Agree and install**). You can also open **Settings → Others → Troubleshooting → Run diagnostics** to check Wine, Rosetta, the game runtimes, network access, and your licenses, or run this command in a terminal to set up Wine:

```bash
/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher doctor --fix wine
```

== Android
1. On **Launch**, tap **Launch**.
2. Minecraft starts, and you should see its title screen. Close the game again: in the next step, you will add a mod.

If LeviLauncher shows **Play Store Version Required**, the copy of Minecraft on your device was not installed from Google Play. Tap **Get Minecraft**, install the game from Google Play with the account that bought it, and tap **Launch** again. If it says **Unsupported Version** instead, update Minecraft on Google Play: LeviLauncher requires 1.21.80 or later.

![The "Play Store Version Required" dialog, with the button "Get Minecraft" that opens Google Play.](./images/en/play-with-mods-android-05-play-store.svg)

:::

## 3. Install a mod

::: tabs

== Windows
1. On the **Launch** page, click **LeviMC** on the **Resource Hub** card (called **Marketplace**, and **Resource Market** before that, in earlier versions). The **LeviMC** page it opens (titled **Marketplace** in earlier versions, and **LeviMC Mods** before LeviLauncher 1.2.0) lists the resources on [levimc.org](https://levimc.org/mods/) that have a Windows client build for your instance's LeviLamina version.
2. Type `LeviOptimize` in **Search resources…** (or **Search mods…** in earlier releases) and open LeviOptimize.

   ![The LeviMC page of LeviLauncher (titled "LeviMC Mods" in the version drawn here), searched for LeviOptimize: one result, by LiteLDev.](./images/en/play-with-mods-08-levimc-mods.svg)

3. Click **Install**. LeviLauncher shows the mod's **Versions** with the `client` variant (the build for the game). Click **Install** on the newest version for your game version.

   ![The "Versions" tab of LeviOptimize in LeviLauncher: the "client" variant, and the latest version for the game version with its "Install" button.](./images/en/play-with-mods-09-mod-versions.svg)

4. In **Select Target Instance**, confirm that your instance is selected and click **Install**. LeviLauncher installs the mod and its dependencies.

   ![The dialog "Select Target Instance": the instance "Survival" with its game version, the variant "client", the mod version, and the button "Install".](./images/en/play-with-mods-10-target-instance.svg)

5. You should see "Installation completed successfully". Back on the **Launch** page, the instance's **Mods** card now lists LeviOptimize.

**Adding a mod from a file:** Click **Manage Mods** on the **Mods** card, then click **Import** and choose the file. The file picker shows **Importable files** (`.mcmod`, `.zip`, `.dll`, packs, add-ons, and worlds); to import a folder, open the menu next to **Import** and select **Choose folders…**. You can also drop files on the page. For a standalone `.dll`, LeviLauncher asks you to **Fill in the DLL mod manifest** (name, version, type, and author).

![The "Mods" page of the instance "Survival": LeviOptimize is installed and on; "Import" adds a mod from a file.](./images/en/play-with-mods-11-manage-mods.svg)

== macOS
Same as on Windows. **LeviMC**, the built-in package manager, and **Import** work the same way and install Windows client builds (`client` variant), which LeviLamina loads from the instance's `mods\` folder inside Wine. By default, LeviLauncher stores its data under `~/Library/Application Support/LeviLauncher/`.

![The "LeviMC" page of LeviLauncher for macOS, searched for LeviOptimize in "Search resources…": LeviOptimize by LiteLDev appears above the modpack Skyblock Starter.](./images/en/play-with-mods-macos-08-marketplace.svg)

== Android
1. On **Launch**, in the **Resource Hub** card (called **Content download** in earlier versions), tap **External Mods**. This page lists community-made Android mods for your current instance's version.
2. Keep **Compatible only** checked so you see only mods for your game version. Tap the search box and type `AppleSkin`.
3. On the AppleSkin card, tap **Install**. You should see "AppleSkin installed", and the button changes to **Installed**.

   ![The External Mods page, searched for "AppleSkin": "Compatible only" is checked, and "Install" installs the mod.](./images/en/play-with-mods-android-06-external-mods.svg)

4. Go back to **Launch** and tap **Manage** on the **Mods** card. The **Mods** page lists AppleSkin and its version with its switch turned on, meaning the mod loads with the game.

   ![The Mods page of the instance: AppleSkin is installed and its switch is on; "Get mods" (1) and "Add Mod" are at the top.](./images/en/play-with-mods-android-07-mods.svg)

If AppleSkin is not in the list, there is no build for your game version. Pick another mod from the list, or update Minecraft.

**Mods downloaded from an author's page:** Some mods in **External Mods** must be downloaded from the author's page instead. Their button says **Open Link**, and displays **External Download** or **Ad-Supported Download** first. Tap **Open Link** there and download only the mod file (a `.levipack` or `.so` file). Then return to the **Mods** page, tap **Add Mod**, and choose the file. You should see "Successfully processed 1 mod files". You can also open a `.levipack` file from a file manager and choose LeviLauncher.

**What runs on Android:** Mods on Android are native mods built for Android. Mods for LeviLamina—the mod loader for the Windows game and servers—are built for Windows. They do not run on Android, and LeviLamina itself has no Android build yet (as the **Loader** tab in **Instance Settings** notes if you try to install it). Use mods from **External Mods**, or other mods made for Android.

![Instance Settings, the "Loader" tab: "LeviLamina has no Android build yet".](./images/en/play-with-mods-android-10-loader.svg)

**LeviMC** in the **Resource Hub** card lists the resources of [levimc.org](https://levimc.org/mods/) that have an Android build (`android-arm64`). There are none yet, so this list is currently empty.

:::

## 4. Play with the mod

::: tabs

== Windows
1. On the **Launch** page, check **Current Instance** and click **Launch**.
2. Minecraft starts with LeviLamina and LeviOptimize loaded. Open a world and play.

If the game fails to start, disable the most recently added mod first using its toggle on the **Mods** page (**Manage Mods**).

**Change LeviLamina later:** To install, update, or remove LeviLamina in an existing instance, click the gear button (quick actions) next to the instance picker on the **Launch** page, select **Instance Settings**, and open the **Loader** tab. If LeviLamina does not support the instance's game version, the tab displays "LeviLamina is not supported for this game version".

![The "Loader" tab of the "Instance Settings" of Survival: LeviLamina is installed, with the buttons "Remove" and "Reinstall".](./images/en/play-with-mods-12-loader.svg)

== macOS
Same as on Windows, except:

- If the game fails to start even after you disable the most recently added mod, check **Settings → Wine** or run **Settings → Others → Troubleshooting → Run diagnostics**. Launcher logs are in `~/Library/Logs/LeviLauncher/`.
- **Change LeviLamina or LeviWineBridge later:** In **Instance Settings** under the **Loader** tab, you can also install, enable, or update LeviWineBridge in the row under LeviLamina.

  ![The "Loader" tab of the "Instance Settings" of Survival in LeviLauncher for macOS: LeviLamina 26.60.13 with "Remove" and "Reinstall", and below it LeviWineBridge v0.1.7 ("Enabled") with "View Details".](./images/en/play-with-mods-macos-12-loader.svg)

== Android
1. On **Launch**, the **Mods** card now lists AppleSkin. Tap **Launch**.

   ![The Launch page with AppleSkin in the "Mods" card, and the "Launch" button.](./images/en/play-with-mods-android-08-home-with-mod.svg)

2. Minecraft starts with AppleSkin. Open a world and look at your hunger bar: when you hold food, AppleSkin shows how much hunger it restores.

If the game fails to start, turn off the switch for the newest mod on the **Mods** page first.

**The mod menu in the game:** LeviLauncher adds a floating button to the game that opens a menu for your mods and their options. To turn it off or on, tap the gear next to **Current Instance** on **Launch** to open **Instance Settings**, go to **Launch Options**, and use the **In-game mod menu** switch.

![Instance Settings, the "Launch Options" tab: the "In-game mod menu" switch.](./images/en/play-with-mods-android-09-mod-menu.svg)

:::

::: tip Add more mods one at a time
Add further mods one at a time, launching the game after each one. If the game stops starting, you will know which mod to disable first.
:::

## What you have now

- LeviLauncher set up to launch modded Minecraft Bedrock Edition.
- On Windows: an isolated instance running LeviLamina and LeviOptimize, keeping its worlds and settings separate from your normal game.
- On macOS: an isolated GDK instance running through Wine with LeviLamina, LeviWineBridge, and LeviOptimize, with its data under `~/Library/Application Support/LeviLauncher/`.
- On Android: AppleSkin installed in your **Minecraft** instance from Google Play, with a switch to turn it off and an in-game mod menu.

## Next steps

- Install a whole collection of mods at once: [Play a modpack](./modpacks.md).
- Add shaders, add-ons, or maps to your instance: [Play with shaders](./shaders.md), [Add behavior packs and resource packs](./add-ons.md), or [Add maps (worlds)](./worlds.md).
- Join a modded server or run your own: [Your first server](../server/first-server.md).
- Create your own mod for Windows or Android: [Your first mod](../develop/first-mod.md).

::: tabs

== Windows
- Learn everything the launcher's mods page can do, including CurseForge and the built-in package manager: [Mods & Integrations](https://levimc.org/LeviLauncher/guide/mods-integrations).
- Use mirrors, the download list, and local installers: [Downloads & Mirrors](https://levimc.org/LeviLauncher/guide/downloads-mirrors).
- Rename, delete, and organize instances: [Version Management](https://levimc.org/LeviLauncher/guide/version-management).
- Manage worlds, resource packs, and behavior packs: [Content Management](https://levimc.org/LeviLauncher/guide/content-management).
- Fix failed downloads or a game that will not start: [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting).

== macOS
- Learn everything the launcher's mods page can do, including CurseForge and the built-in package manager: [Mods & Integrations](https://levimc.org/LeviLauncher/guide/mods-integrations).
- Use mirrors, the download list, and local installers: [Downloads & Mirrors](https://levimc.org/LeviLauncher/guide/downloads-mirrors).
- Rename, delete, and organize instances: [Version Management](https://levimc.org/LeviLauncher/guide/version-management).
- Manage worlds, resource packs, and behavior packs: [Content Management](https://levimc.org/LeviLauncher/guide/content-management).
- Fix Wine setup, failed downloads, or a game that will not start: [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting?platform=macos).

== Android
- Everything about instances—other versions, Version Isolation, renaming, and deleting: [Version Management](https://levimc.org/LeviLauncher/guide/version-management?platform=android).
- Worlds, resource packs, and skin packs, including import, export, and backups: [Content Management](https://levimc.org/LeviLauncher/guide/content-management?platform=android).
- Mods, CurseForge, and native mods: [Mods & Integrations](https://levimc.org/LeviLauncher/guide/mods-integrations?platform=android).
- When the game does not start: [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting?platform=android).

:::
