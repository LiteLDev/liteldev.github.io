# 项目架构

本文档概述了 LeviLamina 的项目结构、设计原则和架构决策。

## 项目结构

### 顶层目录

```
LeviLamina/
├── src/              # 源文件和头文件，按端和平台划分
│   ├── common/common/   # 服务端和客户端通用
│   ├── server/common/   # 仅服务端
│   └── client/common/   # 仅客户端
├── test/             # 测试，按端和平台划分（test/<端>/common）
├── docs/contributing/  # 贡献者指南（构建、C++ 风格）
├── scripts/          # 发布和工具脚本
├── xmake.lua         # 构建脚本
└── lip.toml          # 包清单
```

`src/` 下的每个目录都是 `src/<端>/<平台>`，各含一个 `ll/` 树和一个 `mc/` 树。构建时编译 `src/common/common` 和本端的目录（`xmake.lua` 中的 `source_roots()`）；`ll/api/...`、`mc/...` 这样的包含路径在两端都相同。

### 源代码目录组织

#### `src/common/common/` — 通用

服务端和客户端共享的代码：

```
src/common/common/
├── ll/
│   ├── api/          # 公共 API（174 个头文件）
│   │   ├── base/     # 基础类型
│   │   ├── command/  # 命令系统
│   │   ├── event/    # 事件系统
│   │   ├── form/     # UI 表单
│   │   ├── mod/      # 模组管理
│   │   ├── service/  # 服务注册表
│   │   └── ...       # 其他模块
│   └── core/         # 内部实现（62 个文件）
│       ├── mod/      # 模组加载
│       ├── command/  # 内置命令
│       ├── form/     # 表单处理器
│       └── tweak/    # 游戏调整
└── mc/               # Bedrock 头文件
    ├── server/
    ├── world/
    ├── network/
    └── ...
```

#### `src/client/common/` — 仅客户端

客户端专用的扩展和重写（`ll/` 中共 42 个文件）：

```
src/client/common/
├── ll/
│   ├── api/
│   │   ├── input/
│   │   │   ├── KeyRegistry.h  # 输入绑定
│   │   │   └── KeyHandle.h
│   │   ├── event/
│   │   │   ├── input/         # 输入事件
│   │   │   ├── render/        # 渲染事件
│   │   │   └── client/        # 客户端生命周期
│   │   ├── service/
│   │   └── thread/            # 客户端线程执行器
│   └── core/
│       └── (6 个文件)          # 客户端实现
└── mc/                        # 客户端专用 Bedrock 头文件
```

#### `src/server/common/` — 仅服务端

服务端专用的扩展（`ll/` 中共 18 个文件）：

```
src/server/common/
├── ll/
│   ├── api/
│   │   ├── event/             # 服务端事件
│   │   └── service/           # 服务端服务
│   └── core/
│       └── (13 个文件)         # 服务端实现
└── mc/                        # 服务端专用 Bedrock 头文件
```

## 分层架构

### 第 1 层：`mc/` — Bedrock 引擎头文件

- **目的**：提供游戏内部的 C++ 接口
- **范围**：只读，LeviLamina 不会修改

**关键命名空间：**
- `::Actor`, `::Player`, `::Mob` — 实体系统
- `::Level`, `::Dimension`, `::BlockSource` — 世界管理
- `::ServerInstance`, `::Minecraft` — 服务器生命周期
- `::CommandRegistry`, `::Command` — 命令系统
- `::Packet`, `::NetworkIdentifier` — 网络

### 第 2 层：`ll/core/` — 内部实现

- **目的**：实现 LeviLamina 的核心功能
- **可见性**：仅限内部使用，不向模组暴露
- **依赖**：依赖 `mc/` 头文件和 `ll/api/`

**关键组件：**
- **ModRegistrar** — 模组生命周期管理
- **NativeModManager** — DLL 加载
- **内置命令** — `/version`、`/ll`、`/tpdim`、`/crash`
- **CrashLogger** — 异常处理与 Sentry 集成
- **Tweaks** — 游戏调整（漏洞修复、内存分配器等）

### 第 3 层：`ll/api/` — 公共 API

- **目的**：为模组开发者提供稳定的 API
- **可见性**：通过 `LLAPI`/`LLNDAPI` 宏导出
- **版本控制**：遵循语义化版本规范，保证兼容性

**设计原则：**
- **类型安全**：大量使用 C++20 概念和类型萃取
- **错误处理**：使用 `Expected<T>` 处理可恢复错误
- **异步支持**：协程和执行器
- **反射**：使用编译期反射实现序列化
- **事件驱动**：发布-订阅事件系统

## 模块依赖关系

```
┌─────────────────────────────────────────┐
│         模组代码（用户）                 │
└─────────────────┬───────────────────────┘
                  │ 使用
┌─────────────────▼───────────────────────┐
│        ll/api（公共 API）               │
│  ┌──────────┐  ┌──────────┐  ┌────────┐│
│  │  命令    │  │  事件    │  │  表单  ││
│  └──────────┘  └──────────┘  └────────┘│
│  ┌──────────┐  ┌──────────┐  ┌────────┐│
│  │  模组    │  │  服务    │  │  内存  ││
│  └──────────┘  └──────────┘  └────────┘│
└─────────────────┬───────────────────────┘
                  │ 实现
┌─────────────────▼───────────────────────┐
│        ll/core（实现层）                │
│  ┌──────────────┐  ┌──────────────────┐ │
│  │ ModRegistrar │  │ NativeModManager │ │
│  └──────────────┘  └──────────────────┘ │
│  ┌──────────────┐  ┌──────────────────┐ │
│  │ CrashLogger  │  │   内置命令       │ │
│  └──────────────┘  └──────────────────┘ │
└─────────────────┬───────────────────────┘
                  │ 使用
┌─────────────────▼───────────────────────┐
│      mc/（Bedrock 引擎头文件）          │
│  ┌──────────┐  ┌──────────┐  ┌────────┐│
│  │  Player  │  │  Level   │  │ Packet ││
│  └──────────┘  └──────────┘  └────────┘│
│  ┌──────────┐  ┌──────────┐  ┌────────┐│
│  │ Command  │  │ Server   │  │ Network││
│  └──────────┘  └──────────┘  └────────┘│
└─────────────────────────────────────────┘
```

## 服务端 vs 客户端构建

### 构建配置

通过 XMake 中的 `--target_type` 选项控制：

```lua
-- xmake.lua
option("target_type")
    set_default("server")
    set_values("server", "client")
```

### 编译差异

| 方面         | 服务端构建                 | 客户端构建                 |
| ------------ | -------------------------- | -------------------------- |
| **源文件**   | `src/common/common` + `src/server/common` | `src/common/common` + `src/client/common` |
| **头文件**   | `bedrockdata:server`       | `bedrockdata:client`       |
| **入口点**   | `DllMain`（服务端）        | `DllMain`（客户端）        |
| **API 表面** | 通用 + 服务端              | 通用 + 客户端              |
| **输出**     | `LeviLamina.dll`（服务端） | `LeviLamina.dll`（客户端） |

### API 可用性

| 模块                      | 服务端 | 客户端 | 备注             |
| ------------------------- | :----: | :----: | ---------------- |
| Base                      |   ✅    |   ✅    | 通用             |
| Command                   |   ✅    |   ✅    | 通用             |
| Event（玩家/世界）        |   ✅    |   ✅    | 通用             |
| Event（服务器）           |   ✅    |   ✅    | 通用（客户端：本地世界） |
| Event（客户端/输入/渲染） |   ❌    |   ✅    | 仅客户端         |
| Form                      |   ✅    |   ✅    | 通用             |
| Input                     |   ❌    |   ✅    | 仅客户端         |
| Service（Bedrock）        |   ✅    |   ✅    | 通用（不同实现） |

### 运行时行为

**服务端：**
- 由 PreLoader 加载到专用服务器中
- 挂钩服务器初始化过程
- 提供服务端事件和服务

**客户端：**
- 由 PreLoader 加载到游戏客户端中
- 挂钩客户端初始化过程
- 提供客户端输入、渲染和 UI

## 设计模式

### 单例模式

用于全局注册表：
- `EventBus::getInstance()`
- `CommandRegistrar::getInstance(bool isClientSide)`
- `ServiceManager::getInstance()`
- `ModManagerRegistry::getInstance()`

### 工厂模式

用于动态创建对象：
- `PacketRegistrar` — 数据包工厂
- `EventBus::setEventEmitter()` — 事件发射器工厂

### 观察者模式

通过事件系统实现：
- `EventBus` — 主题
- `Listener` — 观察者
- `Event` — 通知

### 依赖注入

通过服务系统实现：
- `ServiceManager` — 容器
- `Service` — 可注入组件
- `subscribeService()` — 依赖解析

## 内存管理

### 分配策略

- **mimalloc** — 默认分配器，用于提升性能
- **智能指针** — 使用 `std::shared_ptr` 和 `std::unique_ptr` 管理所有权
- **optional_ref** — 对 Bedrock 对象的非拥有引用

### 钩子管理

- **HookRegistrar** — 自动注册和清理钩子
- **优先级系统** — 控制钩子的执行顺序

## 线程安全

### 线程模型

- **服务器线程** — 主游戏循环（单线程）
- **线程池** — 后台任务
- **网络线程** — 数据包处理

### 同步

- **ServerThreadExecutor** — 在服务器线程上执行任务
- **ThreadPoolExecutor** — 在后台线程上执行任务
- **原子操作** — 尽可能采用无锁设计
- **互斥锁** — 保护共享状态

## 相关文档

- [构建指南](https://github.com/LiteLDev/LeviLamina/blob/main/docs/contributing/building.zh.md) — 从源代码构建
- [API 参考](../api_reference/index.zh.md) — 完整 API 文档
