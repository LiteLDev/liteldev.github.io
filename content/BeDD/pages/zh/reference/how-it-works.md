# 工作原理

| 部分 | 机制 |
|---|---|
| 传输 | 基于 Winsock 的 RFC 6455，SHA-1 来自 CNG；文本 = JSON，二进制 = [tap](/zh/reference/tap) 帧或 `BDFR` 预览帧（Android `stream`）；每条连接一个线程（[协议](/zh/reference/websocket)） |
| 按键、文字、指针 | 入队 + `PostMessage(hwnd, WM_LHI)`；子类化的 WndProc（游戏线程）设置虚拟状态，从 `GWLP_WNDPROC` 链的头部派发 `WM_KEYDOWN`/`WM_KEYUP`、`WM_CHAR`、`WM_MOUSEMOVE` + 虚拟光标（钩住的 `GetCursorPos`），因此之后才子类化窗口的模组（如 ImGui 覆盖层）也能收到这些输入，游戏按真实输入处理。派发后回复。关闭时若有其他模组在 BeDD 之后子类化了窗口，BeDD 会留在链中、原样放行所有消息 |
| 按钮、滚轮、视角 | GameInput v2（`GameInputRedist.dll`）忽略窗口消息：钩住 `IGameInputReading::GetMouseState`、`GetKeyCount`、`GetKeyState`；`GetCurrentReading` 在设备上报前获取虚拟读数 |
| 不抢前台 | `launch`：`CreateProcessW` + `SW_SHOWNOACTIVATE`；钩住 `ShowWindow`、`SetWindowPos`、`SetActiveWindow`、`BringWindowToTop`、`SetForegroundWindow`；置于 Z 序最底；吞掉 `WM_ACTIVATEAPP(0)`/`WM_KILLFOCUS`/`WM_ACTIVATE(inactive)`（不暂停）。钩子在 `load()` 中安装（窗口在 `enable()` 之前已存在）。伪造的“获得焦点”会跳过默认的 `WM_ACTIVATE`（钩住的 `DefWindowProcW`）。`BEDD_RETURN_FOCUS`：游戏启动时若被激活，需重新聚焦的窗口 |
| 屏蔽真实输入 | 吞掉 `WM_KEY*`/`WM_MOUSE*`/`WM_INPUT`/`WM_POINTER*`；虚拟化 `ClipCursor`（空操作）、`SetCursorPos`、`GetCursorPos`、`GetPhysicalCursorPos`、`GetAsyncKeyState`、`GetKeyState`、`GetKeyboardState`、`GetForegroundWindow`/`GetActiveWindow`/`GetFocus`（游戏窗口）、`GetRawInputData`/`GetRawInputBuffer`（丢弃） |
| 截图 | `PrintWindow(PW_RENDERFULLCONTENT)`（被遮挡或在屏幕外均可），WIC |
| 克隆 | 从不写入原实例（`LeviLauncher.exe instance list --json`）。`%LOCALAPPDATA%\BeDD\instances\<gameVersion>-<slot>`：硬链接（跨卷时复制），拥有独立的 `mods\`、世界与选项；改动的文件整体替换，不原地编辑。加载器从 exe 所在文件夹解析（保持 exe 名）：数据位于其 `Minecraft Bedrock` 中 |
| 管理器 | `BeDD.exe`，每个登录会话一个：Windows 游戏和 Android 模拟器用 DWM 缩略图，无窗口模拟器和实体设备用 WIC 解码的 `BDFR` JPEG 帧（或轮询的 PNG 截图）（见 [Android](/zh/guide/android)）；`launch` 在调用方进程树之外启动它；通过发现文件附加（[`manager`](/zh/reference/websocket#系统操作)）；关闭它会发送 `close`。游戏窗口：从创建起即为屏幕外的工具窗口（钩住 `CreateWindowExW`：`enable()` 前无消息泵），丢弃 `SetWindowPos` 移动操作，并由监视器复位 |

