# Android

Since 0.5.0, `BeDD.exe` also drives Minecraft on Android: emulators it manages (VMs) and physical devices, over ADB. A game on Android gets the same kind of endpoint as a Windows game (`url`, `token`, `run\<pid>.json`) and speaks the same [WebSocket protocol](/reference/websocket), with a few [differences](#what-differs).

## What you need

- `BeDD.exe` 0.5.0 or newer on the Windows PC ([Install](/install)). You do not need Android Studio or Java: `BeDD.exe` downloads platform-tools, the emulator, and an x86_64 system image itself (into `%LOCALAPPDATA%\BeDD\sdk`). For a fast emulator, turn on **Windows Hypervisor Platform** in Windows Features.
- On the emulator or device: LeviLauncher for Android with Minecraft ([Play with mods on Android](https://levimc.org/tutorials/play/play-with-mods-android/)). An emulator needs a Google account signed in for Minecraft's license check; Be.D.D. checks this before it launches the game.
- The Be.D.D. mod for Android, `bedd_android-<version>-arm64-v8a.levipack` from the [release](https://github.com/LiteLDev/BeDD/releases/latest). `BeDD.exe android mod install --download` fetches it for you.

## An emulator

```powershell
BeDD.exe android vm setup                     # platform-tools, emulator, a Google Play system image
BeDD.exe android vm create mc-test            # an AVD: 1280×720, 3072 MB RAM, 3 cores by default
BeDD.exe android vm auth mc-test              # sign in to Google once; shows the window when needed
BeDD.exe android mod install --download       # the Be.D.D. mod into LeviLauncher's mods
BeDD.exe android launch --avd mc-test --version 1.26.66.1 --json
```

`android launch --avd <name>` starts the AVD (or reuses it), checks the Google sign-in, updates the mod (unless `--no-mod-sync`), launches the Minecraft version `--version` names (a version folder of LeviLauncher) through LeviLauncher, finds the mod's endpoint in the game, and prints `url` and `token`, like `launch` does on Windows. The emulator window stays off-screen and shows up in the [manager window](/guide/several-games#the-manager-window). With `--headless`, the emulator runs without a window; `--auto-auth` then restarts it with a window for a Google sign-in and goes back to headless.

`android vm list` lists the AVDs (in `%LOCALAPPDATA%\BeDD\avd`, `BEDD_ANDROID_AVD_HOME`), `android vm config` changes a stopped one, `android vm stop` and `android vm remove` stop and delete one.

## A physical device

Turn on USB debugging (or wireless debugging) on the device, then:

```powershell
BeDD.exe android pair 192.168.1.50:37000 123456    # wireless debugging, Android 11+, once
BeDD.exe android connect 192.168.1.50:41234
BeDD.exe android devices --probe                    # Android version, ABI, Minecraft and LeviLauncher packages
BeDD.exe android mod install --download
BeDD.exe android launch --mode device --version 1.26.66.1 --json
```

## What differs

- `ping` reports `platform: "android"`, `androidMode` (`vm` or `device`), and `defaultMode: "input"`.
- The endpoint is a proxy that `BeDD.exe` runs on the PC (`android proxy`). With the mod running in the game (`bridgeMode: "hybrid"`), it forwards the mod's ops; without it (`bridgeMode: "adb"`), it serves screenshots, UI, and input through ADB only. `upstream_unavailable` means the proxy has lost the game's mod.
- `screenshot` uses ADB `screencap`, or the game's own frame with `preferNative: true` or `source: "egl"`.
- The manager window previews an emulator with its window thumbnail, and a headless emulator or a device with the `stream` op's frames (`manager open --preview-fps`, `--preview-width`).
- `BeDD.exe stop` sends `close` to the proxy first.

All commands and flags: [`android`](/reference/cli#android). Fields: [WebSocket API](/reference/websocket#android).
