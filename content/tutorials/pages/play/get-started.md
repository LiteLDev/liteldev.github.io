# Start playing with LeviLauncher

By the end of this tutorial, you will be playing Minecraft Bedrock Edition with LeviLauncher—without mods—on Windows, macOS (beta), or Android. LeviLauncher manages your game versions as separate instances and gives you a ready setup for adding mods, worlds, shaders, or packs later.

## What you need

- An internet connection.

::: tabs

== Windows
- Windows 10 or Windows 11, 64-bit.
- Minecraft Bedrock Edition, purchased on the Microsoft account you sign in with and installed from the Microsoft Store at least once on this PC. LeviLauncher manages your game; it does not replace your license.

== macOS
- macOS 15 or later on a Mac with Apple silicon, with Rosetta 2. LeviLauncher itself opens on macOS 14.6, but the Wine runtime it installs to run the game needs macOS 15 and Rosetta 2.
- A licensed copy of Minecraft Bedrock Edition on the Microsoft account you sign in with. LeviLauncher runs the Windows (GDK) game through Wine; it does not replace your license.

== Android
- An Android phone or tablet running Android 9 or later with a 64-bit ARM processor (ARM64). Almost every phone from recent years has one.
- Minecraft Bedrock Edition 1.21.80 or later, **bought and installed from Google Play** on this device. LeviLauncher launches your game; it does not replace the license, and it does not work with Minecraft installed from anywhere else.

:::

## 1. Install LeviLauncher

::: tabs

== Windows
1. Open the [releases of LeviLauncher](https://github.com/LiteLDev/LeviLauncher/releases) and download `LeviLauncher-amd64-installer.exe`. LeviLauncher 1.2.0 or later may be marked **Pre-release**.
2. Run the installer and finish the setup wizard. It asks for administrator rights because it installs to `Program Files` by default. If it asks to install WebView2 or another component, let it continue.
3. Start LeviLauncher. You should see its window, with a column of icons on the left: **Launch**, **Download**, **Instances**, **About**, and **Settings** (hover over an icon to see its name). On the first run, it opens to **First Launch Setup**.

   ![The "Assets" list on a LeviLauncher GitHub release page: the Windows installer LeviLauncher-amd64-installer.exe is highlighted among the release files.](./images/en/get-started-01-releases.svg)

This tutorial follows LeviLauncher 1.2.0; releases before 1.2.0 name some buttons differently. For the portable file, beta versions, and updates, see [Install LeviLauncher](https://levimc.org/LeviLauncher/install?platform=windows).

== macOS
The macOS version is in beta, so you will find it in releases marked **Pre-release**.

1. Open the [releases of LeviLauncher](https://github.com/LiteLDev/LeviLauncher/releases) and find a **Pre-release** that includes `LeviLauncher-macos-arm64-installer.dmg`.
2. Download that file, open it, and drag **LeviLauncher** into **Applications**.
3. Start LeviLauncher. You should see its window with the same sidebar icons as on Windows (**Launch**, **Download**, **Instances**, **About**, and **Settings**). On the first run, it opens to **First Launch Setup**.

   ![The "Assets" list on a LeviLauncher GitHub release page: the macOS disk image LeviLauncher-macos-arm64-installer.dmg is highlighted among the release files.](./images/en/get-started-macos-01-releases.svg)

For beta versions and updates, see [Install LeviLauncher](https://levimc.org/LeviLauncher/install?platform=macos).

== Android
1. On your device, open the [releases of LeviLauncher for Android](https://github.com/LiteLDev/LeviLauncher-Android/releases/latest) and download `LeviLauncher-v….apk` (the file ending in `-release.apk`).

   ![The "Assets" list of the LeviLauncher for Android release on GitHub in a phone's browser: the first row is the file ending in -release.apk (34.5 MB), above "Source code (zip)" and "Source code (tar.gz)".](./images/en/get-started-android-01-apk.svg)

2. Open the downloaded file. If Android says that your browser is not allowed to install apps, tap **Settings**, turn on **Allow from this source** (the browser's "Install unknown apps" setting), go back, and tap **Install**.
3. Open LeviLauncher. You should see "Opening your launcher…", followed by its license agreement.

   ![The start screen of LeviLauncher for Android: the leaf logo, "LeviLauncher", "Minecraft, with more possibilities.", and "Opening your launcher…" above a loading bar at the bottom left.](./images/en/get-started-android-02-splash.svg)

For older versions and updates, see [Install LeviLauncher](https://levimc.org/LeviLauncher/install?platform=android).

:::

## 2. Go through the first launch

::: tabs

== Windows
1. In **First Launch Setup**, **Base Root** under **Content Paths** sets where LeviLauncher stores your instances. Keep it on a drive with a few GB of free space; to change it, click **Browse…**, choose a folder, and click **Apply**. **Language** sets LeviLauncher's display language.

   ![The "First Launch Setup" of LeviLauncher: the "Base Root" is D:\LeviLauncher, and "Start using LeviLauncher" finishes the setup.](./images/en/play-with-mods-01-first-launch.svg)

2. Click **Start using LeviLauncher**.
3. LeviLauncher displays the **LeviLauncher License Agreement**. Read it, then click **Agree and Continue** once the button becomes available.
4. LeviLauncher asks **Help improve LeviLauncher?**, which controls whether it can send usage statistics (Google Analytics). Choose **Allow and Enable** or **Not Now**; you can change this later in **Settings**.

You are done with this step when the **Launch** page appears. Its main button says **Download Minecraft** because you have no instances yet.

== macOS
Same as on Windows, except:

- The default data root is `~/Library/Application Support/LeviLauncher/`.

  ![The "First Launch Setup" of LeviLauncher for macOS: the "Base Root" is ~/Library/Application Support/LeviLauncher, and "Start using LeviLauncher" finishes the setup.](./images/en/get-started-macos-02-first-launch.svg)

- **First Launch Setup** has no Wine step. You can set up Wine in **Settings → Wine** (or when LeviLauncher asks on the **Install Instance** page in step 3) by clicking **Install MetalSharp Wine**. If your Mac does not have Rosetta 2 yet, clicking **Install MetalSharp Wine** opens an **Install Rosetta** dialog—click **Agree and install**. (A Mac that already uses a Sikarugir runtime keeps working, and **Upgrade to MetalSharp Wine** moves it to the new runtime.)

  ![The "Wine" tab of Settings in LeviLauncher for macOS: under "Wine runtime", no MetalSharp Wine is installed yet, with the buttons "Scan this Mac / PC" and "Install MetalSharp Wine".](./images/en/get-started-macos-03-wine.svg)

  ![The dialog "Install Rosetta" over the "Wine" tab of Settings in LeviLauncher for macOS, listing the Wine setup steps and the button "Agree and install".](./images/en/get-started-macos-04-rosetta.svg)

You are done with this step when the **Launch** page appears. If Wine setup fails, open **Settings → Wine** to retry, or see [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting?platform=macos).

== Android
1. Read the **LeviLauncher License Agreement** and tap **Accept**.

   ![The "LeviLauncher License Agreement" of the first start, with the "Accept" button at its bottom right.](./images/en/play-with-mods-android-01-license.svg)

2. If **What’s new** opens, tap **Continue**.
3. You should now see the **Launch** page. The bar at the top leads to **Launch**, **Download**, **Instances**, **About**, and **Settings**. The round button at the top right signs in to a Microsoft account; you do not need it for this tutorial.

   ![The Launch page of LeviLauncher: the current instance "Minecraft", the "Launch" button, and the cards "Mods" (1) and "Content download" (2).](./images/en/play-with-mods-android-02-home.svg)

:::

## 3. Set up a game instance

An instance is a version of Minecraft with its own data and settings. On Windows and macOS, you download and install a game version into an instance; on Android, LeviLauncher finds the copy of Minecraft you installed from Google Play automatically.

::: tabs

== Windows
1. Open **Download** in the sidebar. If it shows **Not signed in** at the top, click **Sign in with Microsoft** there and sign in with the Microsoft account that owns Minecraft: you cannot download or install game versions without it.
2. Check that **GDK** (the package type) and **Release** (under **Types**) are selected—they are selected by default. **Release** builds are recommended for stable daily play.
3. Choose a Release version and click its **Download** button. Because you are playing without mods, you do not need LeviLamina, so any Release version works.
4. In **Select Download Mirror**, LeviLauncher tests the mirrors and selects the fastest one. Click **Download from Selected Mirror**.

   ![The dialog "Select Download Mirror" for the release: the fastest mirror is selected, and "Download from Selected Mirror" starts the download.](./images/en/play-with-mods-03-mirror.svg)

5. Wait for the download (a few GB) to finish. When it completes, you should see **Download complete**. Click **Install now**. (Later, this version's row shows **Downloaded**, and its **Install** button does the same thing.)

   ![The dialog "Download complete" for the release's ".msixvc" file, with the buttons "Later" and "Install now".](./images/en/play-with-mods-04-download-complete.svg)

6. On the **Install Instance** page:
   - Enter a name for the instance under **Instance Name**, such as `Survival`.
   - If **Install LeviLamina** appears, turn it off—it is on by default for versions that LeviLamina supports, and you do not need it to play without mods.
   - Leave **Instance isolation** enabled so that this instance keeps its worlds, settings, and caches in its own folder, separate from your normal game.
7. Click **Install** at the top of the page and wait. You should see **Install Complete** and "Installation completed successfully." Click **Select and go to launch**.

If a download fails, try another mirror in **Select Download Mirror**, or see [Downloads & Mirrors](https://levimc.org/LeviLauncher/guide/downloads-mirrors).

== macOS
Same as on Windows, except:

- Only Windows **GDK** builds are available on macOS—UWP download options are hidden because UWP instances are for Windows only.

  ![The "Download" page of LeviLauncher for macOS, showing the "Types", "Status" and "Loader" filters without a package type selector, the "Not signed in" banner with "Sign in with Microsoft", and version 1.26.60.05 with "LeviLamina" in the "Loader" column.](./images/en/get-started-macos-05-download.svg)

- On the **Install Instance** page, when **Install LeviLamina** is enabled, LeviLauncher also offers **Install LeviWineBridge** (**Recommended**), which improves Minecraft on macOS (Xbox sign-in from the launcher, input and Cmd shortcut fixes, a native terminal console, and CJK fallback fonts). If you turn off **Install LeviLamina** to play without mods, you can still install, enable, or update LeviWineBridge later in **Instance Settings → Loader** when you add LeviLamina.

  ![The "Install Instance" page of LeviLauncher for macOS for Release 1.26.60.05: the name "Survival", "Install LeviLamina" on with version 26.60.13, "Install LeviWineBridge" ("Recommended", v0.1.7) on, "Instance isolation" on, and the button "Install".](./images/en/play-with-mods-macos-05-install.svg)

- If Wine is not ready yet, the **Install Instance** page shows a **Set up Wine** card with **Open Wine settings**, and **Install** stays disabled until Wine is ready. Click **Open Wine settings**, then click **Install MetalSharp Wine** (on a Mac without Rosetta 2, this opens an **Install Rosetta** dialog—click **Agree and install**).

  ![The "Install Instance" page of LeviLauncher for macOS before Wine is set up: the "Set up Wine" card shows "Open Wine settings", and "Install" at the top is disabled.](./images/en/get-started-macos-06-wine-required.svg)

If a download fails, try another mirror in **Select Download Mirror**, or see [Downloads & Mirrors](https://levimc.org/LeviLauncher/guide/downloads-mirrors).

== Android
1. On **Launch**, look at **Current Instance**: it should say **Minecraft**.
2. Tap it. The list shows your Google Play game with its version and a check mark. Tap outside the list to close it.

   ![The instance list under "Current Instance", with the instance "Minecraft" and its game version selected.](./images/en/play-with-mods-android-03-instances.svg)

If the list is empty, Minecraft is not installed: install it from Google Play and open LeviLauncher again.

**Other versions of the game (optional).** You can also play other versions alongside your Google Play game. On **Download**, tap **Import APK** to add a version from an APK file, or tap **Sign in** with the Google account that bought Minecraft to download versions from Google Play. Each one becomes an instance that keeps its worlds, packs, and settings separate when version isolation is enabled (imported versions often need isolation to launch). They still require the Google Play game on the device.

![The Download page of LeviLauncher, with "Import APK" (1) and "Sign in" to Google Play (2).](./images/en/play-with-mods-android-04-download.svg)

:::

## 4. Launch the game

::: tabs

== Windows
1. On the **Launch** page, check that **Current Instance** shows the instance you just installed. If it does not, select it in the instance picker.
2. Click **Launch**.
3. If a required component is missing, LeviLauncher prompts you to install it instead: **GameInput Component Missing**, **Microsoft Gaming Services Missing**, or **Visual C++ Runtime Missing**. Click **Install Now** (or **Open Store to Install** for Gaming Services), follow the installer, and click **Launch** again.

   ![The dialog "GameInput Component Missing" on the Launch page, with the buttons "Quit Launcher" and "Install Now".](./images/en/play-with-mods-07-gameinput.svg)

4. Minecraft starts and opens to the title screen. Open or create a world and play.

If LeviLauncher says "This account does not own this version.", the current Microsoft account has not bought Minecraft. Click the person icon in the top-right corner (**Sign in with Microsoft**, or **Switch account** if an account is already signed in), sign in with the account that owns the game, and click **Launch** again.

== macOS
Same as on Windows, except:

- The Windows component prompts (**GameInput Component Missing**, **Microsoft Gaming Services Missing**, and **Visual C++ Runtime Missing**) do not apply; on the first launch, LeviLauncher deploys the GDK compatibility components inside Wine automatically.

  ![The "Launch" page of LeviLauncher for macOS: the "Current Instance" is "Survival" with "LeviLamina", "Launch" starts it, and the "Mods" card lists LeviWineBridge v0.1.7.](./images/en/play-with-mods-macos-06-launch.svg)

- When the game asks you to sign in to Xbox, LeviLauncher shows **Minecraft sign-in** with a Microsoft sign-in code: confirm your account on the Microsoft verification page in your browser.

  ![The "Minecraft sign-in" panel on the Launch page of LeviLauncher for macOS for Survival, showing the sign-in code K7QM4XPB with the buttons "Open verification" and "Copy code".](./images/en/play-with-mods-macos-07-sign-in.svg)

If Minecraft does not start, open **Settings → Wine** and make sure **Install MetalSharp Wine** has completed (it requires macOS 15 or later and Rosetta 2), or run **Settings → Others → Troubleshooting → Run diagnostics** to check Wine, Rosetta, the game runtimes, network access, and your licenses. You can also set up Wine from a terminal:

```bash
/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher doctor --fix wine
```

Launcher logs are stored in `~/Library/Logs/LeviLauncher/` if you need to report an issue. For more help, see [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting?platform=macos).

== Android
1. On **Launch**, tap **Launch**.
2. Minecraft starts and opens to the title screen. Open or create a world and play.

If LeviLauncher shows **Play Store Version Required**, the copy of Minecraft on your device was not installed from Google Play. Tap **Get Minecraft**, install the game from Google Play with the account that bought it, and tap **Launch** again.

![The "Play Store Version Required" dialog, with the button "Get Minecraft" that opens Google Play.](./images/en/play-with-mods-android-05-play-store.svg)

If it says **Unsupported Version** instead, update Minecraft on Google Play: LeviLauncher requires 1.21.80 or later.

:::

## What you have now

- LeviLauncher installed and set up on your device.
- A working Minecraft Bedrock Edition instance that you can launch from LeviLauncher (isolated from your normal game on Windows, running through Wine on macOS, or using your Google Play game on Android).

## Next steps

- Install mods in your instance: [Play with mods](./install-mods.md).
- Add behavior packs and resource packs: [Add behavior packs and resource packs](./add-ons.md).
- Import and play custom maps: [Add maps (worlds)](./worlds.md).
- Play with shaders: [Play with shaders](./shaders.md).
- Install a ready-made set of mods and packs: [Play a modpack](./modpacks.md).
- Manage, rename, or remove instances: [Version Management](https://levimc.org/LeviLauncher/guide/version-management).
- Fix failed downloads or a game that will not start: [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting).
