# Android

从 0.5.0 起，`BeDD.exe` 也能通过 ADB 驱动 Android 上的 Minecraft：既可以是它自己管理的模拟器（VM），也可以是实体设备。Android 上的游戏会得到与 Windows 游戏同样的端点（`url`、`token`、`run\<pid>.json`），使用同样的 [WebSocket 协议](/zh/reference/websocket)，只有少量[差异](#有哪些不同)。

## 需要什么

- Windows 电脑上的 `BeDD.exe` 0.6.0（见[安装](/zh/install)）。无需 Android Studio 或 Java：`BeDD.exe` 会自行下载所需的 SDK 组件、模拟器和 x86_64 系统镜像到 `%LOCALAPPDATA%\BeDD\sdk`。想让模拟器跑得快，请在“Windows 功能”中开启 **Windows 虚拟机监控程序平台**（Windows Hypervisor Platform）。
- 模拟器或设备上：装有 Minecraft 的 Android 版 LeviLauncher（见[玩模组](https://levimc.org/zh-Hans/tutorials/play/install-mods/?platform=android)）。模拟器需要登录 Google 账号，以通过 Minecraft 的正版验证；Be.D.D. 启动游戏前会检查这一点。
- Android 原生模组 0.2.0，即[发行版](https://github.com/LiteLDev/BeDD/releases/latest)中的 `bedd_android-0.2.0-arm64-v8a.levipack`。`BeDD.exe android mod install --download` 会自动下载它。

## 模拟器

```powershell
BeDD.exe android vm setup                     # platform-tools, emulator, a Google Play system image
BeDD.exe android vm create mc-test            # an AVD: 1280×720, 3072 MB RAM, 3 cores by default
BeDD.exe android vm auth mc-test --auto-window # sign in to Google once
BeDD.exe android mod install --download       # the Be.D.D. mod into LeviLauncher's mods
BeDD.exe android launch --avd mc-test --version 1.26.66.1 --json
```

`android vm start` 和 `android launch` 始终以 `-no-window` 启动模拟器。需要手动登录 Google 时，`android vm auth --auto-window` 会将无窗口的模拟器临时重启为窗口模式，登录成功后再切回 `-no-window`。

`android launch --avd <name>` 会启动或复用该 AVD，检查 Google 登录，更新模组（除非使用 `--no-mod-sync`），并输出 `url` 和 `token`。用 `--version` 指定要通过 LeviLauncher 启动的 Minecraft 版本目录。使用 `--headless` 时不会启动[管理窗口](/zh/guide/several-games#管理窗口)，已打开的管理窗口也不会显示该会话。仍可使用 `ps` 和 `stop`。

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
- `android launch`、`android attach` 和 `android proxy` 默认自动发现原生模组（`--auto-discover` 默认为 `true`）。可用 `--remote-port` 手动指定端口，或用 `--auto-discover=false` 关闭自动发现。
- 端点是 `BeDD.exe` 在电脑上运行的代理（`android proxy`）。游戏中运行着模组时（`bridgeMode: "hybrid"`），代理转发模组的操作；没有模组时（`bridgeMode: "adb"`），代理仅通过 ADB 提供截图、UI 和输入。`upstream_unavailable` 表示代理与游戏内模组的连接已断开。
- 管理窗口通过独立的视频连接，从随附的 `scrcpy-server` v3.3.4 接收 H.264 视频，预览模拟器和实体设备。用 `manager open --preview-fps` 和 `--preview-width` 设置帧率和最长边的像素数。
- 对于已移除或未知的操作，Windows 上的 Android 代理返回 `unknown_op`，直接调用 Android 原生模组则返回 `unsupported`。
- 单次截图 `screenshot` 默认使用 ADB `screencap`。在混合模式下，指定 `preferNative: true` 或 `source: "egl"` 可获取游戏自身的画面。`tap` 仍可用于接收游戏数据包。
- `BeDD.exe stop` 会先向代理发送 `close`。批量停止游戏时，用 `stop --all --label <name>` 指定标签（区分大小写），或用 `stop --all --force` 跨标签停止。默认跳过实体设备，除非加上 `--include-devices`。`--yes` 仅跳过确认。

全部命令和参数：[`android`](/zh/reference/cli#android)。字段：[WebSocket 接口](/zh/reference/websocket#android)。
