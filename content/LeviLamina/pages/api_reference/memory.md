# Memory & Hook

`ll/api/memory/` · **Common**

## Overview

The Memory module provides function hooking with priority control. It lets mods intercept and modify game behavior.

## Headers

| Header | Description |
|--------|-------------|
| `ll/api/memory/Hook.h` | Function hooking macros and registration |

## Key Functions

### Hook Registration

```cpp
namespace ll::memory {
enum class HookPriority {
    Highest = 0,
    High    = 100,
    Normal  = 200,
    Low     = 300,
    Lowest  = 400,
};

using FuncPtr = void*;

int hook(
    FuncPtr      target,
    FuncPtr      detour,
    FuncPtr*     originalFunc,
    HookPriority priority,
    bool         suspendThreads = true
);

bool unhook(FuncPtr target, FuncPtr detour, bool suspendThreads = true);
}
```

### Hook Macros

```cpp
// Static function hook (registered manually with HookName::hook() / HookName::unhook())
LL_STATIC_HOOK(HookName, HookPriority::Normal, Identifier, ReturnType, Params...) {
    // Hook implementation
    // Call original: origin(args...)
}

// Static function hook; the hook struct derives from ClassName
LL_TYPE_STATIC_HOOK(HookName, HookPriority::Normal, ClassName, &ClassName::staticFunction, ReturnType, Params...) {
    // ...
}

// Instance method hook; `this` is the ClassName instance
LL_TYPE_INSTANCE_HOOK(HookName, HookPriority::Normal, ClassName, &ClassName::method, ReturnType, Params...) {
    // Hook implementation
    // Call original: origin(args...)
}

// Auto-hooks (registered and unregistered automatically)
LL_AUTO_STATIC_HOOK(HookName, HookPriority::Normal, Identifier, ReturnType, Params...) {
    // ...
}

LL_AUTO_TYPE_INSTANCE_HOOK(HookName, HookPriority::Normal, ClassName, &ClassName::method, ReturnType, Params...) {
    // ...
}
```

`Identifier` is the function to hook, usually a function pointer. `LL_INSTANCE_HOOK` / `LL_AUTO_INSTANCE_HOOK` and `LL_AUTO_TYPE_STATIC_HOOK` follow the same patterns, and every macro has an `_EX` variant (for example, `LL_TYPE_INSTANCE_HOOK_EX`) that takes a `RegisterSaveOptions` argument after the priority.

## Usage

### Basic Hook

```cpp
#include "ll/api/memory/Hook.h"

LL_AUTO_TYPE_INSTANCE_HOOK(
    MyHook,
    ll::memory::HookPriority::Normal,
    SomeClass,
    &SomeClass::someMethod,  // Method pointer (placeholder)
    bool,
    int arg
) {
    // 'this' is the SomeClass instance
    // Code before original
    auto result = origin(arg);  // Call original function
    // Code after original
    return result;
}
```

### Hook with Priority

```cpp
LL_STATIC_HOOK(
    HighPriorityHook,
    ll::memory::HookPriority::High,
    &SomeClass::someFunction,  // Function pointer
    bool
) {
    // This runs before Normal priority hooks
    return origin();
}

// LL_STATIC_HOOK is not registered automatically
void enable() { HighPriorityHook::hook(); }
```

### Virtual Functions from a Secondary Base

On Windows, when a class overrides a virtual function inherited from a base other than its first one, the game calls
the override with `this` pointing at that base instead of at the start of the object. `ServerNetworkHandler`, for
example, gets its `handle` functions from `NetEventCallback`, which is not its first base, so the game calls them with
`this` 16 bytes into the object.

The Bedrock headers list these functions with `LL_VIRTUAL_THIS_BASE` after the class. When the hooked function is
listed, the instance hook macros move `this` back to the start of the object before your code runs and pass the base
pointer again in `origin`, so `this` is an ordinary `ServerNetworkHandler`:

```cpp
LL_AUTO_TYPE_INSTANCE_HOOK(
    ChatHook,
    ll::memory::HookPriority::Normal,
    ServerNetworkHandler,
    &ServerNetworkHandler::$handle,
    void,
    NetworkIdentifier const& identifier,
    TextPacket const&        packet
) {
    if (auto player = _getServerPlayer(identifier, packet.mSenderSubId)) {
        // ...
    }
    origin(identifier, packet);
}
```

`thisFor<T>()` keeps returning the right object, so hooks written before a function was listed still work. Do not
adjust `this` by hand. For a function the headers do not list yet, add the entry yourself at global namespace scope
before the hook, giving the class, the function, its signature and the base it comes from:

```cpp
LL_VIRTUAL_THIS_BASE(
    ::ServerNetworkHandler,
    $handle,
    void(::NetworkIdentifier const&, ::TextPacket const&),
    ::NetEventCallback
);
```

Wrap a class or base whose name contains a comma in `LL_VA_EXPAND(...)`.

## Platform Notes

- Prefer function pointers (`&ClassName::method`) as hook targets
- Hook priority determines execution order (lower number = earlier)
- `LL_VIRTUAL_THIS_BASE` only takes effect on Windows; on Linux(Android) these functions already receive the whole object

## Related

- [How-to Guide: Hooks](../developer_guides/how_to_guides/hook_guide.md) — Step-by-step tutorial
