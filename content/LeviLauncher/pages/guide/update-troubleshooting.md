# Update & Troubleshooting

Use this page when LeviLauncher does not install, update, or launch as expected.

## Common issues <Badge platform="windows" />

### Find the cause with diagnostics

When something fails, the error dialog, the package task console, or the download manager explains the likely causes and the steps to fix them, with a link to the matching question of the [LeviMC FAQ](https://levimc.org/faq/play/levilauncher/). **Run diagnostics** (in those dialogs, or in **Settings → Others → Troubleshooting**) checks the runtimes, Windows settings, disk, account, and network, and lists the problems it finds with buttons to fix them. From a terminal, `LeviLauncher.exe doctor` runs the checks, and `doctor --fix` repairs what it can.

### Xbox Live cannot be reached

If the launcher cannot reach Xbox Live, the download page, the account menu, and diagnostics say so instead of asking you to sign in again. The avatar shows a warning, with buttons to run diagnostics, retry, or sign in.

### The launcher says the Release version is not authorized

A Microsoft account can sign in to the Microsoft Store on up to 10 devices, and the launcher counts as a separate device.
Remove any devices you no longer need in [Microsoft Store device management](https://account.microsoft.com/devices/content).

### Gaming Services is missing or broken

- Repair or install it through the guided flow.
- If needed, check the Microsoft Store installation state for Minecraft Bedrock.

### GameInput is missing

- Install the required redistributable when LeviLauncher prompts you.
- Restart the launcher after installation if needed.

### Installation path is not writable

- Move your managed content path to a writable location in **Settings → Basic Settings**.
- If the launcher requests elevation to install or self-update, allow it if you trust the action.

### LeviLauncher closes immediately or never shows a window

- If the launcher fails before the UI appears, check `%LOCALAPPDATA%\LeviLauncher\Logs\startup.log`.
- Retry once after a failed launch. If it still fails, attach `startup.log` when opening a GitHub issue.

### A version fails to launch

- Test the same version without mods.
- Confirm that required Windows components are still installed.
- Verify that the version finished installing cleanly.
- Retry with a clean, isolated test setup.

### Downloads are too slow or fail repeatedly

- Switch mirrors.
- Retry later.
- Use a local package source if available.

## Common issues on Android <Badge platform="android" />

### Minecraft is missing or unsupported

Install or update the official Minecraft app from Google Play (1.21.80 or later), then reopen LeviLauncher.

### An imported version fails to launch

Imported versions often need version isolation. Enable it in the instance settings and try again.

### A launch fails

Open the launch log from the failure screen and check the reported reason before changing settings.

### Data migration

The launcher may migrate older data directories before continuing. Do not delete the old directory until the migration succeeds and your worlds, packs, and settings are available.

## Common issues on macOS <Badge platform="macos" />

### Wine is not set up, or Minecraft does not start

Open **Settings → Wine** and install the runtime with **Install MetalSharp Wine**, or retry a setup that failed. The runtime needs macOS 15 or later and Rosetta 2, which the launcher offers to install. **Settings → Others → Troubleshooting → Run diagnostics** checks Wine, Rosetta, the game runtimes, network access, and your licences. In a terminal, `/Applications/LeviLauncher.app/Contents/MacOS/LeviLauncher doctor --fix wine` sets up Wine.

### Where the logs are

The launcher's logs are in `~/Library/Logs/LeviLauncher/`. Attach them when you open an issue.

## Safe recovery steps

1. Back up important worlds.
2. Remove recent mods or packs.
3. Test with a clean, isolated version.
4. Reinstall the affected version if necessary.

## Self-update behavior <Badge platform="windows" />

LeviLauncher can check for, download, and install app updates. If the installation directory is not writable, the update may require elevated permissions.

## When to report a bug

Open a GitHub issue when:

- you can reproduce the problem consistently
- the problem persists after basic recovery steps
- the issue looks specific to LeviLauncher rather than a general Windows setup problem

When reporting, include:

- operating system version (Windows or macOS)
- LeviLauncher version
- the exact steps you followed
- screenshots or logs, if available

Open issues here: [GitHub Issues](https://github.com/LiteLDev/LeviLauncher/issues)

For the Android version, include the Android version, device model, and launch log, and open the issue in [LiteLDev/LeviLauncher-Android](https://github.com/LiteLDev/LeviLauncher-Android/issues).
