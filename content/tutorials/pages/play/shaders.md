# Install shader packs

By the end of this tutorial, you will be playing Minecraft Bedrock Edition on Windows with a Java Edition shader pack installed from CurseForge through LeviLauncher and Arke. Arke (`github.com/LiteLDev/Arke`) is a LeviLamina client mod that runs Java Edition shader packs written for Iris and OptiFine on Bedrock's Direct3D 12 renderer.

::: warning LeviLauncher 1.2.0 or later needed
Browsing and installing Arke shader packs from CurseForge requires LeviLauncher 1.2.0 or later.
:::

::: info Windows only
Arke is built for Windows (x64, Direct3D 12), so this tutorial is for Windows and does not cover macOS. Arke has no Android build yet (Android support is on Arke's plan list). If you play on macOS or with LeviLauncher for Android, see [Play with mods](./install-mods.md) and [Add behavior packs and resource packs](./add-ons.md).
:::

## What you need

- Windows 10 or Windows 11, 64-bit (Arke is a Windows x64 client mod).
- LeviLauncher 1.2.0 or later, installed from the [releases of LeviLauncher](https://github.com/LiteLDev/LeviLauncher/releases) (see [Install LeviLauncher](https://levimc.org/LeviLauncher/install?platform=windows)).
- An isolated GDK instance in LeviLauncher with a game version that LeviLamina supports. If you do not have one yet, follow [Play with mods](./install-mods.md) (or set up a plain instance first with [Play Minecraft Bedrock from scratch](./get-started.md)).
- An internet connection.

## 1. Open CurseForge and pick a shader pack

1. Start LeviLauncher. On the **Launch** page, check that **Current Instance** shows your isolated GDK instance. If it does not, select it in the instance picker.
2. Click **CurseForge** on the **Resource Hub** card (named **Marketplace**, and **Resource Market** before that, in earlier versions).
3. Select the **Shaders (Arke)** class.
4. Pick a Java Edition shader pack written for Iris or OptiFine and open its page.

You should see a list of shader packs, with each row showing downloads, heat, and how long ago it was updated. If **Shaders (Arke)** does not appear, update to LeviLauncher 1.2.0 or later.

![The "CurseForge" page of LeviLauncher with "Class" set to "Shaders (Arke)": Java Edition shader packs, starting with "Complementary Shaders - Reimagined" by EminGT.](./images/en/shaders-01-class.svg)

## 2. Install the shader pack

1. On the shader pack's CurseForge page, install the version you want into your instance.
2. Wait for the installation to finish.

   ![The "Files" tab of "Complementary Shaders - Reimagined" in LeviLauncher under "All Files": "Complementary Reimagined r5.10.1" at the top, with an install icon on each row.](./images/en/shaders-02-install.svg)

If your instance does not have Arke yet, LeviLauncher installs Arke (`github.com/LiteLDev/Arke`) first—along with LeviLamina for the instance's game version if the instance has none. The shader pack installs as the package `curseforge.com/<project id>`, depending on Arke, with its files extracted into `mods/arke/shaderpacks/<file name>/`. When installation finishes, Arke appears on the **Mods** card on the **Launch** page, and both Arke and the shader pack appear under **Resource Management** → **All Packages**.

If LeviLauncher asks you to install Arke from its page first, Arke cannot use the LeviLamina version installed in your instance. Open **LeviMC** on the **Resource Hub** card to check Arke's page for supported versions, or change LeviLamina in **Instance Settings** → **Loader** (click the gear button next to the instance picker on the **Launch** page). If you are using a UWP instance or an instance without **Instance isolation**, create an isolated GDK instance instead so the package manager can track the shader pack (see [Play with mods](./install-mods.md)).

## 3. Launch Minecraft and play

1. On the **Launch** page, confirm **Current Instance** is your instance and click **Launch**.
2. Once Minecraft starts, open a world and play. The shader pack is active once installed.

You should see Arke's settings button in the upper-left corner of the game screen and the shader pack running on Bedrock's Direct3D 12 renderer.

- If the settings button does not appear or the game crashes, close any frame generator software running on your PC and launch the game again.
- If a shader pack fails to load, click Arke's settings button in the upper-left corner, check **Messages** in the settings window, and read `mods\arke\logs\arke.log` inside your instance folder.
- If the game fails to start, open **Manage Mods** on the **Mods** card and disable Arke (or other recently added mods) with its toggle to see what caused the crash, then follow [Update & Troubleshooting](https://levimc.org/LeviLauncher/guide/update-troubleshooting).

  ![The "Launch" page of LeviLauncher: the "Current Instance" is Survival with LeviLamina, "Launch" starts the game, and the "Mods" card lists LeviOptimize and Arke v0.1.9 by LiteLDev.](./images/en/shaders-play-01-launch.svg)

## 4. Switch or uninstall a shader pack

1. To switch to another version of the same shader pack, open that project in **CurseForge** and install the other file. LeviLauncher replaces the previously installed file in the same `curseforge.com/<project id>` package.
2. To remove a shader pack, open **All Packages** under **Resource Management** on the **Launch** page, find the `curseforge.com/<project id>` package, and click **Uninstall package**.

   ![The "All Packages" page of the instance "Survival": "Complementary Shaders - Reimagined" ("CurseForge") with its "Uninstall package" button, and Arke 0.1.9 below marked "Dependency" and "LeviMC".](./images/en/shaders-03-packages.svg)

You should see the shader pack disappear from **All Packages**. If you need to inspect or clean up files manually, open the instance's underlying folder and check `mods/arke/shaderpacks/` (see [Content Management](https://levimc.org/LeviLauncher/guide/content-management)).

## What you have now

- An isolated GDK instance running LeviLamina and Arke (`github.com/LiteLDev/Arke`).
- A Java Edition shader pack installed as a tracked `curseforge.com/<project id>` package in `mods/arke/shaderpacks/<file name>/`, which you can update or uninstall from **All Packages**.

## Next steps

- Install more LeviLamina mods: [Play with mods](./install-mods.md).
- Add Bedrock resource packs and behavior packs: [Add behavior packs and resource packs](./add-ons.md).
- Add custom worlds: [Add maps (worlds)](./worlds.md).
- Install a full modpack: [Play a modpack](./modpacks.md).
- Learn more about CurseForge and the built-in package manager: [Mods & Integrations](https://levimc.org/LeviLauncher/guide/mods-integrations).
- Manage packages, worlds, and packs in your instances: [Content Management](https://levimc.org/LeviLauncher/guide/content-management).
