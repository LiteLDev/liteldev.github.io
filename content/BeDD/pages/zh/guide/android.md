# Android

从 0.5.0 起，`BeDD.exe` 也能通过 ADB 驱动 Android 上的 Minecraft：既可以是它自己管理的模拟器（VM），也可以是实体设备。Android 上的游戏会得到与 Windows 游戏同样的端点（`url`、`token`、`run\<pid>.json`），使用同样的 [WebSocket 协议](/zh/reference/websocket)，只有少量[差异](#有哪些不同)。

## 需要什么

- Windows 电脑上的 `BeDD.exe` 0.5.0 或更高版本（见[安装](/zh/install)）。无需 Android Studio 或 Java：`BeDD.exe` 会自行下载 platform-tools、模拟器和 x86_64 系统镜像（到 `%LOCALAPPDATA%\BeDD\sdk`）。想让模拟器跑得快，请在“Windows 功能”中开启 **Windows 虚拟机监控程序平台**（Windows Hypervisor Platform）。
- 模拟器或设备上：装有 Minecraft 的 Android 版 LeviLauncher（见[在 Android 上玩模组](https://levimc.org/zh-Hans/tutorials/play/play-with-mods-android/)）。模拟器需要登录 Google 账号，以通过 Minecraft 的正版验证；Be.D.D. 启动游戏前会检查这一点。
- Android 版 Be.D.D. 模组，即[发行版](https://github.com/LiteLDev/BeDD/releases/latest)中的 `bedd_android-<version>-arm64-v8a.levipack`。`BeDD.exe android mod install --download` 会自动下载它。

## 模拟器

```powershell
BeDD.exe android vm setup                     # platform-tools, emulator, a Google Play system image
BeDD.exe android vm create mc-test            # an AVD: 1280×720, 3072 MB RAM, 3 cores by default
BeDD.exe android vm auth mc-test              # sign in to Google once; shows the window when needed
BeDD.exe android mod install --download       # the Be.D.D. mod into LeviLauncher's mods
BeDD.exe android launch --avd mc-test --version 1.26.66.1 --json
```

`android launch --avd <name>` 会启动该 AVD（已运行则复用）、检查 Google 登录、更新模组（除非使用 `--no-mod-sync`）、通过 LeviLauncher 启动 `--version` 指定的 Minecraft 版本（LeviLauncher 中的一个版本目录）、找到游戏内模组的端点，并输出 `url` 和 `token`，与 Windows 上的 `launch` 相同。模拟器窗口留在屏幕外，显示在[管理窗口](/zh/guide/several-games#管理窗口)中。使用 `--headless` 时模拟器没有窗口；此时 `--auto-auth` 会为登录 Google 临时以窗口模式重启它，之后再切回无窗口模式。

`android vm list` 列出 AVD（位于 `%LOCALAPPDATA%\BeDD\avd`，可用 `BEDD_ANDROID_AVD_HOME` 更改），`android vm config` 修改已停止的 AVD，`android vm stop` 和 `android vm remove` 分别停止和删除 AVD。

## 实体设备

在设备上开启 USB 调试（或无线调试），然后：

```powershell
BeDD.exe android pair 192.168.1.50:37000 123456    # wireless debugging, Android 11+, once
BeDD.exe android connect 192.168.1.50:41234
BeDD.exe android devices --probe                    # Android version, ABI, Minecraft and LeviLauncher packages
BeDD.exe android mod install --download
BeDD.exe android launch --mode device --version 1.26.66.1 --json
```

## 有哪些不同

- `ping` 返回 `platform: "android"`、`androidMode`（`vm` 或 `device`）以及 `defaultMode: "input"`。
- 端点是 `BeDD.exe` 在电脑上运行的代理（`android proxy`）。游戏中运行着模组时（`bridgeMode: "hybrid"`），代理转发模组的操作；没有模组时（`bridgeMode: "adb"`），代理仅通过 ADB 提供截图、UI 和输入。`upstream_unavailable` 表示代理与游戏内模组的连接已断开。
- `screenshot` 使用 ADB `screencap`；指定 `preferNative: true` 或 `source: "egl"` 时使用游戏自身的画面。
- 管理窗口用窗口缩略图预览模拟器，用 `stream` 操作推送的帧预览无窗口模拟器和实体设备（`manager open --preview-fps`、`--preview-width`）。
- `BeDD.exe stop` 会先向代理发送 `close`。

全部命令和参数：[`android`](/zh/reference/cli#android)。字段：[WebSocket 接口](/zh/reference/websocket#android)。
