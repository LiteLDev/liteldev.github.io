# Install Be.D.D.

Be.D.D. is a single Windows program, `BeDD.exe`, bundled with the mods it installs into its own copies of the game. You only need it on the PC that runs the tests. It is not a lip package and is not listed in Resources.

## What you need

- Windows 10 or 11, x64.
- [LeviLauncher](https://levimc.org/LeviLauncher/install) **1.1+** with a Minecraft Bedrock (GDK, release) instance of the release's default game line that has that line's LeviLamina ([Which instance](/guide/installs#which-instance); the lines and their LeviLamina versions are in [Other game versions](/guide/installs#other-game-versions)). Be.D.D. copies that instance and never modifies or starts the original.
- The other supported game lines work too, but the release has no mod for them: build it from source ([Other game versions](/guide/installs#other-game-versions)).
- For Android emulators and phones, see [Android](/guide/android).

You do not need PowerShell, lip, or a .NET runtime.

## Install

Download `bedd-windows-x64-setup.exe` from the [latest release](https://github.com/LiteLDev/BeDD/releases/latest) and run it. It does not require administrator rights: it installs for your user in `%LOCALAPPDATA%\Programs\BeDD`, adds a **BeDD** entry to the Start menu, and adds the folder to your `PATH`.

The release includes other files:

| File | When to use it |
|---|---|
| `bedd-windows-x64.zip` | Unzips anywhere; run `BeDD.exe` directly from its folder. Useful when a test harness fetches Be.D.D. itself ([Let the harness fetch it](/guide/installs#let-the-harness-fetch-it)). |
| `bedd-windows-x64.msi` | Installs silently with `msiexec /i bedd-windows-x64.msi /qn`, for managed PCs and CI. |
| `bedd_android-<version>-arm64-v8a.levipack` and its `.sha256` | The Be.D.D. mod for Android LeviLauncher (ARM64). `BeDD.exe android mod install --download` fetches it for you ([Android](/guide/android)). |

## Check that it works

Open a **new** terminal and run:

```powershell
BeDD.exe version
```

You should see the Be.D.D. version, the game and LeviLamina versions of its default mod, and the game versions it supports. For example:

```text
Be.D.D. 0.5.0
game 1.26.60, LeviLamina 26.60.7, protocol 2
home C:\Users\you\AppData\Local\BeDD
supported 1.26.60, 1.26.51, 1.26.40, 1.26.32, 1.26.20, 1.26.10
```

## Update

Run the new installer. It closes any open manager window and its running games. The next `launch` updates the mod in each clone; see [Upgrading](/guide/installs#upgrading).

## Other versions

All releases are on the [releases page](https://github.com/LiteLDev/BeDD/releases). Since 0.5.0, a release supports several game versions (`BeDD.exe version` lists them), but its mod is built only for the default one; releases before 0.5.0 drive a single game version, listed in their release notes. In CI, pin a specific version in the download URL: `https://github.com/LiteLDev/BeDD/releases/download/v<version>/bedd-windows-x64.zip`.

## Uninstall

Go to Settings > Apps > Installed apps > **BeDD**. To also remove the clones, worlds, and logs, see [Uninstalling](/guide/installs#uninstalling).

## Next steps

- [Drive the game client with Be.D.D.](https://levimc.org/tutorials/automate/bedd/): set up the base game, start a game in the background, and run your first script.
- [Driving the game](/guide/usage) and [several games at once](/guide/several-games).
