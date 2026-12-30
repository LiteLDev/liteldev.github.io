# Android

Since 0.5.0, `BeDD.exe` also drives Minecraft on Android: emulators it manages (VMs) and physical devices, over ADB. A game on Android gets the same kind of endpoint as a Windows game (`url`, `token`, `run\<pid>.json`) and speaks the same [WebSocket protocol](/reference/websocket), with a few [differences](#what-differs).

## What you need

- `BeDD.exe` 0.6.0 on the Windows PC ([Install](/install)). You do not need Android Studio or Java: `BeDD.exe` downloads the required SDK components, emulator, and x86_64 system image into `%LOCALAPPDATA%\BeDD\sdk`. For a fast emulator, turn on **Windows Hypervisor Platform** in Windows Features.
- On the emulator or device: LeviLauncher for Android with Minecraft ([Play with mods](https://levimc.org/tutorials/play/install-mods/?platform=android)). An emulator needs a Google account signed in for Minecraft's license check; Be.D.D. checks this before it launches the game.
- The Android native mod 0.2.0, `bedd_android-0.2.0-arm64-v8a.levipack` from the [release](https://github.com/LiteLDev/BeDD/releases/latest). `BeDD.exe android mod install --download` fetches it for you.

## An emulator

```powershell
BeDD.exe android vm setup                     # platform-tools, emulator, a Google Play system image
BeDD.exe android vm create mc-test            # an AVD: 1280×720, 3072 MB RAM, 3 cores by default
BeDD.exe android vm auth mc-test --auto-window # sign in to Google once
BeDD.exe android mod install --download       # the Be.D.D. mod into LeviLauncher's mods
BeDD.exe android launch --avd mc-test --version 1.26.66.1 --json
```

`android vm start` and `android launch` always start emulators with `-no-window`. For interactive Google sign-in, `android vm auth --auto-window` temporarily restarts a windowless VM with a window and switches back to `-no-window` after sign-in succeeds.

`android launch --avd <name>` starts or reuses the AVD, checks Google sign-in, updates the mod (unless `--no-mod-sync`), and prints `url` and `token`. `--version` selects the Minecraft version folder to launch through LeviLauncher. Use `--headless` to skip opening the [manager window](/guide/several-games#the-manager-window) and hide the session from it. `ps` and `stop` still work.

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
- `android launch`, `android attach`, and `android proxy` discover the native mod by default (`--auto-discover` defaults to `true`). Pass `--remote-port` to specify the port yourself or `--auto-discover=false` to disable discovery.
- The endpoint is a proxy that `BeDD.exe` runs on the PC (`android proxy`). With the mod running in the game (`bridgeMode: "hybrid"`), it forwards the mod's ops; without it (`bridgeMode: "adb"`), it serves screenshots, UI, and input through ADB only. `upstream_unavailable` means the proxy has lost the game's mod.
- The manager window previews both emulators and physical devices over a separate H.264 video connection to the bundled `scrcpy-server` v3.3.4. Use `manager open --preview-fps` and `--preview-width` to set the frame rate and maximum dimension in pixels.
- For retired or unknown operations, the Windows-hosted Android proxy returns `unknown_op`. Direct calls to the Android native mod return `unsupported`.
- For a single image, `screenshot` uses ADB `screencap` by default. In hybrid mode, `preferNative: true` or `source: "egl"` requests the game's own frame. `tap` still delivers game packets.
- `BeDD.exe stop` sends `close` to the proxy first. To stop multiple games, use `stop --all --label <name>` (case-sensitive) or `stop --all --force` across labels. Physical devices are skipped unless you add `--include-devices`. `--yes` only skips confirmation.

All commands and flags: [`android`](/reference/cli#android). Fields: [WebSocket API](/reference/websocket#android).
