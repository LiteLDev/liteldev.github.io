# Install a modpack

By the end of this tutorial, you will have installed a modpack—either from the Marketplace or from a `.zip` file someone shared with you—into a ready-to-play LeviLauncher instance with the right Minecraft version, LeviLamina, mods, packs, and worlds.

::: warning LeviLauncher 1.2.0 (Windows, macOS) or 1.8.0 (Android) or later needed
Installing modpacks requires LeviLauncher 1.2.0 or later on Windows or macOS, or LeviLauncher for Android 1.8.0 or later.
:::

::: info What is in a modpack?
A modpack is a package whose `lip.toml` declares the virtual dependency `"@modpack" = "*"` and names the Minecraft and LeviLamina versions it was made for. A modpack `.zip` may include worlds, behavior packs, resource packs, skin packs, mods, and mod configuration, but it never includes game files—LeviLauncher reuses or downloads the game version and remote dependencies for you.
:::

## What you need

- LeviLauncher installed and set up. If you have not done that yet, start with [Play Minecraft Bedrock from scratch](./get-started.md).
- An internet connection to download the game version (if not already downloaded), LeviLamina, and the modpack's dependencies.

::: tabs

== Windows
- Windows 10 or Windows 11, 64-bit, with LeviLauncher 1.2.0 or later ([Install LeviLauncher](https://levimc.org/LeviLauncher/install?platform=windows)).
- A Microsoft account that owns Minecraft Bedrock Edition (installed from the Microsoft Store at least once on this PC).

== macOS
- macOS 15 or later on a Mac with Apple silicon, with Rosetta 2, and LeviLauncher 1.2.0 or later (beta, installed from `LeviLauncher-macos-arm64-installer.dmg` in a **Pre-release**; [Install LeviLauncher](https://levimc.org/LeviLauncher/install?platform=macos)).
- Wine set up in LeviLauncher (in **Settings → Wine**, or via **Open Wine settings** on the **Set up Wine** card on the **Install Instance** page: click **Install MetalSharp Wine**; on a Mac without Rosetta 2, this opens an **Install Rosetta** dialog—click **Agree and install**).
- A Microsoft account with a licensed copy of Minecraft Bedrock Edition (LeviLauncher runs the Windows GDK game through Wine; UWP instances are Windows only).

== Android
- Android 9 or later on a 64-bit ARM (ARM64) device, with LeviLauncher for Android 1.8.0 or later ([Install LeviLauncher](https://levimc.org/LeviLauncher/install?platform=android)).
- Minecraft Bedrock Edition 1.21.80 or later bought and installed from Google Play on this device, and the Google account that owns it.

:::

## 1. Sign in to download game versions

A modpack often needs a specific Minecraft version that you do not have installed yet. Sign in first so LeviLauncher can download that version automatically.

::: tabs

== Windows
1. Open **Download** in the left sidebar.
2. If the banner at the top says **Not signed in**, click **Sign in with Microsoft** (or use the person icon in the top-right corner) and sign in with the Microsoft account that owns Minecraft.

When it works, the **Not signed in** banner disappears and your account is signed in. If you skip this step, LeviLauncher cannot download a game version for a new modpack instance.

![The "Download" page of LeviLauncher with the "Not signed in" banner, its "Sign in with Microsoft" button, and the person icon at the top right.](./images/en/modpacks-00-sign-in.svg)

== macOS
Same as on Windows: Microsoft sign-in runs natively in LeviLauncher, and only Windows (GDK) game versions are available (UWP instances are Windows only).

![The "Download" page of LeviLauncher for macOS with the "Not signed in" banner, its "Sign in with Microsoft" button, and the person icon at the top right.](./images/en/modpacks-macos-00-sign-in.svg)

== Android
1. Open **Download** in the top bar.
2. Tap **Sign in** and sign in with the Google account that bought Minecraft on Google Play.

   ![The "Downloads" page of LeviLauncher for Android, not signed in: "Download" selected in the top bar, "Google Play not connected", the green "Sign in" button at the top right, and "Connect to Google Play" with "Sign in with Google".](./images/en/modpacks-android-03-sign-in.svg)

When it works, your Google Play account is signed in on the **Download** page. If you skip this step and install a modpack for a different game version, LeviLauncher sends you back to the **Download** page to sign in first.

:::

## 2. Install a modpack from the Marketplace

If you already have a modpack `.zip` file from someone, skip to step 3.

1. Open the **Marketplace** from the **Launch** page (you can also browse modpacks on [levimc.org/mods](https://levimc.org/mods/)).
2. Open the filters. Under **Category**, select **Modpacks** (instead of **Mods**). Every modpack is marked **Modpack** in the list.
3. Use the search box (**Search resources…** on Windows and macOS) or browse the list, then open the modpack you want.
4. Open its versions and pick the version you want to install.

::: tabs

== Windows

![The "Marketplace" page of LeviLauncher with "Filters" open and "Modpacks" selected under "Category": "Skyblock Starter" by Steve, marked "Modpack".](./images/en/modpacks-01-category.svg)

== Android

![The "Filters" sheet over the "Marketplace" in LeviLauncher for Android: under "Category", "Modpacks (3)" is selected, with "Show 3 results" at the bottom.](./images/en/modpacks-android-01-category.svg)

:::

::: tabs

== Windows
1. Click **Install** on the modpack version.
2. Choose whether to install into an existing instance in **Select Target Instance** or let LeviLauncher create a new instance with the Minecraft version and LeviLamina the modpack was made for.
3. If a new instance is needed, LeviLauncher reuses a downloaded installer for that game version or downloads it first, installs the instance with LeviLamina, and then installs the modpack and its dependencies.

   ![The dialog "Select Target Instance" for "Survival Plus" 1.1.0: "Survival" (1.26.60.05) is not compatible with Minecraft 1.26.51.01 and LeviLamina 26.51.9, with the button "New instance for Minecraft 1.26.51.01" below.](./images/en/modpacks-02-new-instance.svg)

When it works, you see "Installation completed successfully", and the modpack's mods appear on the **Launch** page's **Mods** card. If no results appear in the **Marketplace**, clear any filters besides **Category** → **Modpacks**. If the game download fails, confirm that you are signed in with Microsoft on the **Download** page.

== macOS
Same as on Windows, except:

- When creating a new instance with LeviLamina, keep **Install LeviWineBridge** (**Recommended**) turned on (you can also install, enable, or update it later in **Instance Settings → Loader**).
- If Wine is not ready yet, the **Install Instance** page shows a **Set up Wine** card with **Open Wine settings**, and **Install** stays disabled until Wine is ready. Click **Open Wine settings**, then click **Install MetalSharp Wine** (on a Mac without Rosetta 2, this opens an **Install Rosetta** dialog—click **Agree and install**).
- Package install scripts and mods run through Wine.

  ![The "Marketplace" page of LeviLauncher for macOS, with "Filters" open and "Modpacks" selected under "Category": Skyblock Starter by Steve, marked "Modpack".](./images/en/modpacks-macos-01-category.svg)

  ![The dialog "Select Target Instance" in LeviLauncher for macOS for the modpack Survival Plus 1.1.0: Survival (1.26.60.05) is not compatible with Minecraft 1.26.51.01 and LeviLamina 26.51.9, with the button "New instance for Minecraft 1.26.51.01" below.](./images/en/modpacks-macos-02-new-instance.svg)

== Android
1. Tap the modpack version you want (modpack versions are marked **Modpack**).
2. Check the primary button in the install dialog:
   - If the modpack matches your chosen instance, install it into that instance.
   - If the modpack needs a different game version or LeviLamina version—or if you have no instance yet—the primary button changes to **New instance for Minecraft `<version>`**.

     ![The dialog "Select Target Instance" in LeviLauncher for Android for modpack version 1.2.0: the selected "Minecraft (1.26.60.5)" is not compatible, and the primary button is "New instance for Minecraft 1.26.50.2".](./images/en/modpacks-android-02-new-instance.svg)

3. Tap **New instance for Minecraft `<version>`**. LeviLauncher downloads that Minecraft version from Google Play (unless it is already downloaded), imports it as a new instance, selects it, and installs LeviLamina and the modpack.

When it works, the new instance is selected under **Current Instance** on **Launch** with LeviLamina and the modpack installed. If you are not signed in to Google Play, LeviLauncher sends you to the **Download** page. If installing LeviLamina or the modpack fails after the game is imported, LeviLauncher keeps the new instance and shows an error message.

:::

## 3. Or install a modpack from a ZIP file

If someone sent you a modpack `.zip` file, LeviLauncher reads `lip.toml` at the root of the archive and sets up the instance for you.

::: tabs

== Windows
1. Import the `.zip` file in any of these ways:
   - Open the **Mods** page (**Manage mods**) or the Content page, click **Import**, and choose the `.zip` file.
   - Drag and drop the `.zip` file onto either page.
   - Open the `.zip` file directly with LeviLauncher.
2. LeviLauncher recognizes the modpack and offers to create a new instance with the Minecraft version and LeviLamina it was made for, or to install into your current instance.
3. Choose the new-instance option (or your current instance). If a new instance needs a game installer you do not have yet, LeviLauncher downloads it first and opens the instance installation with the modpack queued, then installs the instance, LeviLamina, and the modpack.

   ![The dialog "Import modpack" for "Survival Plus" 1.1.0: it needs Minecraft 1.26.51.01 with LeviLamina 26.51.9, with the buttons "Install into current instance" and "Download game and create".](./images/en/modpacks-03-import.svg)

If you prefer the command line, LeviLauncher's CLI command `instance create --modpack <file>` creates a new instance for a modpack `.zip` and installs it in one step.

When it works, the new instance (or your current instance) finishes installing with the modpack's mods, configurations, packs, and worlds. If LeviLauncher does not offer a new instance, the `.zip` either has no `lip.toml` at its root or its `lip.toml` does not include `"@modpack" = "*"`, so it is imported as a regular package, mod, world, or pack instead. Archives containing only an older `tooth.json` are no longer imported as LeviMC packages.

== macOS
Same as on Windows, except:

- When creating a new instance with LeviLamina, keep **Install LeviWineBridge** (**Recommended**) turned on (or manage it later in **Instance Settings → Loader**).
- Command-line mode also works on macOS via `/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher`.
- Package install scripts and the game run through Wine.

  ![The dialog "Import modpack" in LeviLauncher for macOS for Survival Plus 1.1.0: it needs Minecraft 1.26.51.01 with LeviLamina 26.51.9, with the buttons "Install into current instance" and "Download game and create".](./images/en/modpacks-macos-03-import.svg)

== Android
1. Open the `.zip` file with LeviLauncher (for example, from a file manager or a download), or open the **Mods** page (tap **Manage** on the **Mods** card) and tap **Add Mod**.
2. LeviLauncher checks for `lip.toml` at the root of the `.zip`:
   - **If it has `"@modpack" = "*"`**: LeviLauncher picks the matching Minecraft and LeviLamina versions and asks you to confirm. After you confirm, it downloads the game from Google Play (or reuses an existing download), imports it as a new instance, selects it, and installs LeviLamina and the modpack.

     ![The dialog "Import package" of LeviLauncher for Android, over the Launch page: Skyblock Pack 1.2.0 is a modpack and will be set up as a new instance of Minecraft 1.26.50.2 with LeviLamina 26.50.4, with the buttons "Cancel" and "Create instance".](./images/en/modpacks-android-04-import.svg)

   - **If it does not have `"@modpack" = "*"`** (for example, a content-only pack without LeviLamina): LeviLauncher asks you to pick an existing instance and installs the package there.

     ![The dialog "Install Survival Tweaks 1.0.0 into" of LeviLauncher for Android, listing the instances "Minecraft" and "Skyblock_Pack_1.26.50.2", with the button "Cancel".](./images/en/modpacks-android-05-choose-instance.svg)

When it works, the instance has the package's mods, configurations, packs, and worlds installed, and packs from the package are activated in the instance's worlds.

If a package includes Bedrock content (worlds or packs) and you pick an instance without version isolation, installation stops before making changes and tells you to turn on version isolation. If you are not signed in to Google Play when a new game version is needed, LeviLauncher sends you to the **Download** page.

:::

## 4. Launch and play

1. On the **Launch** page, check that **Current Instance** shows the modpack's instance. If it does not, open the instance picker and select it.
2. Start the game with **Launch**.
3. Wait for Minecraft to reach the title screen. Open a world included with the modpack, or create a new world, and play.

When it works, Minecraft starts with the modpack's LeviLamina version, mods, mod configurations, resource packs, behavior packs, and worlds ready to use. Any worlds bundled in the modpack appear alongside your other worlds without overwriting existing ones.

::: tabs

== Windows
- You can inspect everything the modpack installed on the **Mods** page (**Manage mods**) and under **Resource Management** → **Packages**.
- If LeviLauncher displays **GameInput Component Missing**, **Microsoft Gaming Services Missing**, or **Visual C++ Runtime Missing**, follow the prompt to install the component and click **Launch** again.
- If it says "This account does not own this version.", click the person icon in the top-right corner, sign in with the Microsoft account that owns Minecraft, and launch again.
- If the game fails to start, disable individual mods on the **Mods** page to isolate the issue, or check [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting).

  ![The "Launch" page of LeviLauncher: the "Current Instance" is Survival with LeviLamina, "Launch" starts the game, and the "Mods" card lists LeviOptimize v0.18.0 and Arke v0.1.9 by LiteLDev.](./images/en/modpacks-04-launch.svg)

== macOS
Same as on Windows for inspecting mods (**Mods** / **Manage mods**) and packages (**Resource Management** → **Packages**) and signing in with the Microsoft account that owns Minecraft, except:

- The Windows component prompts (**GameInput Component Missing**, **Microsoft Gaming Services Missing**, **Visual C++ Runtime Missing**) do not apply on macOS; GDK compatibility components are deployed automatically on the first launch.
- When the game asks you to sign in to Xbox, LeviLauncher shows **Minecraft sign-in** with a Microsoft sign-in code—confirm your account on the Microsoft verification page in your browser.
- If Minecraft does not start, open **Settings → Wine** to install or retry **Install MetalSharp Wine** (or run `/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher doctor --fix wine` in a terminal), and run **Settings → Others → Troubleshooting → Run diagnostics**. You can also disable individual mods on the **Mods** page, check the launcher logs in `~/Library/Logs/LeviLauncher/` (data root: `~/Library/Application Support/LeviLauncher/`), or see [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting?platform=macos).

  ![The "Launch" page of LeviLauncher for macOS: the "Current Instance" is Survival with LeviLamina, "Launch" starts the game, and the "Mods" card lists LeviWineBridge v0.1.7, LeviOptimize v0.18.0 and Arke v0.1.9.](./images/en/modpacks-macos-04-launch.svg)

== Android
- Tap **Manage** on the **Mods** card to view or toggle the mods installed in the instance.

  ![The "Launch" page of LeviLauncher for Android: "Current Instance" is "Skyblock_Pack_1.26.50.2" with the "LeviLamina" tag next to "Bedrock Edition", the green "Launch" button, and the "Mods" card listing AppleSkin with "Manage" at its top right.](./images/en/modpacks-android-06-launch.svg)

- If LeviLauncher shows **Play Store Version Required**, install Minecraft from Google Play with the account that bought it and launch again.
- If worlds or packs from the modpack do not appear in-game, note that LeviLauncher places Bedrock content in the storage location shown on the Content page (internal storage by default); if Minecraft is set to use the other storage location, it will not see them.
- If the game fails to start, turn off individual mods on the **Mods** page or see [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting?platform=android).

:::

## What you have now

- A LeviLauncher instance configured for your modpack's Minecraft version and LeviLamina version.
- The modpack's mods, mod configurations, packs, and worlds installed and ready to launch.

## Next steps

- Share your own setup with friends: [Export a modpack from LeviLauncher](../develop/export-modpack-from-levilauncher.md).
- Build and publish a modpack by hand with `lip`: [Make a modpack](../develop/make-a-modpack.md).
- Run a dedicated server using a modpack: [Run a server from a modpack](../server/use-a-modpack.md).
- Add individual mods to an instance: [Play with mods](./install-mods.md).
- Manage your instances and installed packages: [Mods & Integrations](https://levimc.org/LeviLauncher/guide/mods-integrations) (Windows and macOS) or [Mods & Integrations for Android](https://levimc.org/LeviLauncher/guide/mods-integrations?platform=android).
