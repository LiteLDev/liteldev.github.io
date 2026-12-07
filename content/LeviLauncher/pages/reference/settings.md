---
platforms: [windows, macos]
---
# All Settings

Every setting on the **Settings** page of the Windows version in the [latest release](https://github.com/LiteLDev/LeviLauncher/releases), tab by tab (with the **Wine** tab that only the macOS version has), with the `config` key that changes it from the [command line](./command-line) where there is one. The search field at the top of the page finds a setting by name. For advice on what to change, see [Settings & Personalization](../guide/settings-personalization).

## Basic Settings

| Setting | What it does | Key |
| --- | --- | --- |
| **Content Paths → Base Root** | The data root: the folder that holds instances, downloads, and backups (see [Folders & Files](./files)). **Apply** saves a new folder; **Reset** returns to the default. The **Installers** and **Versions** folders are shown below it. Existing data is not moved. | `data-root` |
| **Language** | The language of the launcher. | — |
| **Discord Rich Presence** | Shows your game status on Discord. On by default. | `discord` |
| **On Game Launch** | What the launcher does when Minecraft starts: **Minimize launcher** (default), **Hide to system tray**, **Close launcher**, or **Keep launcher open**. | `on-game-launch` |
| **On Game Exit** | What the launcher does when Minecraft closes: **Re-open launcher** (default), **Do nothing**, or **Close launcher**. | `on-game-exit` |
| **Hide to tray on close** | The close button hides the launcher to the system tray instead of exiting; the minimize button still minimizes to the taskbar. Off by default. | `close-to-tray` |

## Personalization

This tab has four parts. Personalization settings (colors, opacity, and so on) are saved separately for the light and dark themes (**Per-Mode Settings**): choose **Light Mode** or **Dark Mode** to edit one of them.

### Theme and colors

| Setting | What it does |
| --- | --- |
| **Theme Mode** | **Light Mode**, **Dark Mode**, **Manual Schedule** (dark between a **Dark Mode Start Time** and a **Dark Mode End Time**), **Sunrise/Sunset** (dark between local sunset and sunrise, calculated on the device), or **Follow System** (the Windows setting). |
| **Theme Color** | The accent color: one of the **Preset Colors**, one of **More Colors**, or a **Custom Color**. |
| **Base Mode** | A solid color under the background image for contrast: **None**, **Follow Theme Color**, or **Custom Color**, with its **Base Opacity**. |

### Layout and motion

| Setting | What it does |
| --- | --- |
| **Use Top Navigation Bar** | Uses a navigation bar at the top instead of the vertical sidebar. |
| **Disable Animations** | Turns off the interface's transition animations. |

### Wallpaper

| Setting | What it does |
| --- | --- |
| **Background Image** | A folder of images to use as the background: **Select Folder**, **Open Folder**, **Clear Folder**, and **Next image** when the folder holds several pictures. |
| **Fit Mode** | **Smart**, **Center**, **Fit**, **Stretch**, **Tile**, **Top Left**, or **Top Right**. |
| **Play Order** | **Random** or **Sequential** (natural file name order). |
| **Background Blur**, **Background Brightness**, **Background Opacity** | Controls how the image is shown. |

### Materials and readability

| Setting | What it does |
| --- | --- |
| **Interface material** | The look of navigation, cards, tabs, controls, and popups over the wallpaper. **Material presets**: **Balanced** (default), **Clear**, or **Solid**. |
| **Interface opacity**, **Interface blur**, **Wallpaper overlay** | Fine-tunes the material. |
| **Readability protection** | Keeps text legible with a minimum surface tint, based on the theme, image brightness, and blur. |
| **Reset this theme** | Restores the material of the theme being edited. |

[Settings & Personalization](../guide/settings-personalization#wallpaper-and-interface-material) explains each of these settings.

## Package Management

| Setting | What it does | Key |
| --- | --- | --- |
| **Clear cache → Clean Cache** | Deletes the package manager's downloaded package files; use it when package downloads fail. | `cache clean packages` |
| **Use mirror sources** | Downloads launcher updates, packages, and version lists from mirrors hosted in mainland China. On by default for users in mainland China. | `mirror` |
| **GitHub proxy** | The GitHub proxy for package downloads, shown while **Use mirror sources** is on: choose a preset, or select **Custom** to type a URL. Leaving it empty restores the default (`https://gh-proxy.org/https://github.com`). | `github-proxy` |

## Wine <Badge platform="macos" />

The macOS version only. LeviLauncher runs the Windows game through Wine; this tab sets up and tunes it.

| Setting | What it does |
| --- | --- |
| **Wine runtime** | Installs MetalSharp Wine (**Install MetalSharp Wine**), updates it (**Update to …**), or switches between installed versions (**Switch version**). Setting it up asks to **Install Rosetta** first when the Mac does not have it. On a Mac that still uses Sikarugir, **Upgrade to MetalSharp Wine** creates a separate Wine prefix, and **Remove old runtime** frees the space afterwards without affecting worlds or mods. The download source of the runtime is set here too. |
| **Graphics & display** | The graphics backend (D3DMetal, Mullion, or VKD3D-Proton) and the D3DMetal version, a frame rate limit, VSync forced on or off, MetalFX upscaling from 1.33× to 4×, Retina resolution, the Metal performance HUD, ray tracing (RTX / DXR) with MetalFX Temporal upscaling, and mapping Left Command to Ctrl. |
| **Advanced & maintenance** | Metal 3 compatibility mode, synchronization, CPU thread scheduling, Rosetta AVX/AVX2 acceleration, compatibility debug logging, the shader cache (**Clear cache**), and stopping background Wine processes. |

## Others

| Setting | What it does |
| --- | --- |
| **Process Manager → Scan Processes** | Lists running Minecraft processes; **End Task** ends one, and **End All Processes** ends all of them. Unsaved game progress may be lost. |
| **Experimental Features → Instance backup (Experimental)** | Adds backup and restore actions to **Instance Settings**. Turning it on shows a warning first. |
| **Troubleshooting → Run diagnostics** | Checks what the launcher depends on, without changing anything, and lists the problems found with buttons that fix them: on Windows the runtimes, Windows settings, network, proxy, and account licences; on macOS Wine, Rosetta, the game runtimes, network access, and account licences. On the command line, `LeviLauncher.exe doctor` checks what Minecraft and mods need. |

## Privacy

| Setting | What it does |
| --- | --- |
| **Usage Analytics (Google Analytics)** | Sends usage analytics that help improve the launcher. You can turn it off at any time. Links to the **Google Analytics Terms** and the **Google Privacy Policy**. |

## Updates

| Setting | What it does | Key |
| --- | --- | --- |
| **Receive Beta Updates** | Also offer prerelease launcher updates. Off by default. | `beta-updates` |
| **Current Version → Check Update** | Shows the launcher's version and checks for a newer one. | `self-update --check` |

## About

Shows the launcher's credits and links to LiteLDev on GitHub and to the Discord community.

## Command-line keys {#command-line-keys}

`LeviLauncher.exe config list` shows every key, its value, and where that value comes from: `set` (saved), `default`, `auto` (detected), or `path` (one of the launcher's read-only folders and files below). The launcher does not read lip's own `config.toml`. `config set <key> <value>` changes a key; `config unset <key>` resets it to its default.

| Key | Values | Meaning |
| --- | --- | --- |
| `data-root` | a folder | Where instances, downloads, and backups live (existing data is not moved) |
| `default-instance` | an instance | The instance commands use when none is named (same as `use`) |
| `mirror` | `on`, `off` | Download from mirrors in mainland China (unset: detected by region) |
| `github-proxy` | an http(s) URL | GitHub proxy for mod downloads (used while mirrors are on, unless set) |
| `beta-updates` | `on`, `off` | Offer prerelease launcher updates (default `off`) |
| `discord` | `on`, `off` | Show Discord Rich Presence while playing, from the launcher window only (default `on`) |
| `on-game-launch` | `minimize`, `hide`, `close`, `keep` | What the launcher window does when the game starts (default `minimize`) |
| `on-game-exit` | `reopen`, `keep`, `close` | What the launcher window does when the game exits (default `reopen`) |
| `close-to-tray` | `on`, `off` | Closing the launcher window keeps it in the tray (default `off`) |

Read-only keys, shown by `config list` and `config get`: `instances-dir`, `installers-dir`, `backups-dir`, `cache-dir`, `logs-dir` (the folders in [Folders & Files](./files)), and `config-file` (the settings file, `%APPDATA%\LeviLauncher\config.json`).
