# Mod Menu API

## Purpose

The Mod Menu API registers runtime UI owned by native mods: menu modules, configuration entries, floating buttons, and HUD overlay draw commands.

Call it from lifecycle methods such as `enable()`, and clean up temporary entries in `disable()` if the UI should not persist after the mod is disabled.

## Header

```cpp
#include <pl/ModMenu.hpp>
```

!!! warning "Not in a release yet"
    The [latest preloader-android release](https://github.com/LiteLDev/preloader-android/releases/latest) does not have `ConfigType::Button`, `onKeybind()`, `<pl/ModMenuConfig.hpp>` (`ConfigSchemaBuilder`), `setConfigSchemaJson()`, `clearConfigSchema()`, `submitHudEditorElements()`, `getHudSurfaceSize()`, `requestOpenMenu()`, `requestCloseMenu()` or `setFloatingMenuButtonVisible()`. They are only on its `main` branch. The Preloader that LeviLauncher-Android bundles is built from `main`, so mods that use them run in that launcher, but they do not compile against the SDK of that release.

## Module Registration

Use `pl::modmenu::ModuleBuilder` or populate `pl::modmenu::ModuleInfo` directly.

```cpp
#include <pl/Mod.hpp>
#include <pl/ModMenu.hpp>

namespace {
constexpr const char *ModuleId = "example.speed_meter";

void onToggle(std::string_view moduleId, bool enabled) {
  (void)moduleId;
  (void)enabled;
}
} // namespace

bool MyMod::enable() {
  return pl::modmenu::ModuleBuilder(ModuleId, "Speed Meter")
      .modId(getSelf().getId())
      .description("Shows a small movement speed overlay.")
      .defaultEnabled(true)
      .onToggle(onToggle)
      .config("refreshRate", "Refresh Rate",
              pl::modmenu::ConfigType::SliderInt, "20", "1", "60")
      .registerModule();
}
```

Configuration entry kinds:

| Type | Purpose |
| --- | --- |
| `ConfigType::Toggle` | Boolean on/off value. |
| `ConfigType::SliderInt` | Integer slider. |
| `ConfigType::SliderFloat` | Floating-point slider. |
| `ConfigType::Radio` | One-of-many string value. |
| `ConfigType::Color` | Color value. |
| `ConfigType::Keybind` | Key binding, reported through `onKeybind` (`onKeybind` is not in a release yet). |
| `ConfigType::Text` | Free text value. |
| `ConfigType::Button` | Action button. Not in a release yet. |

`ModuleBuilder::onConfigChanged()` receives `(moduleId, key, value)` when a configuration value changes, and `onKeybind()` (not in a release yet) receives `(moduleId, key, isDown)` for `Keybind` entries. For a richer settings page (categories, choices, ranges, conditions; not in a release yet), build a schema with `pl::modmenu::ConfigSchemaBuilder` from `<pl/ModMenuConfig.hpp>` and pass its `toJson()` output to `setConfigSchemaJson(moduleId, json)`. Call `clearConfigSchema(moduleId)` to remove it.

## Floating Buttons

Use `pl::modmenu::ButtonBuilder` to create on-screen buttons. Buttons may dispatch click, hold, toggle, and pointer events to a C++ callback.

```cpp
bool registerQuickButton() {
  return pl::modmenu::ButtonBuilder("example.quick_drop", "Quick Drop")
      .modId(getSelf().getId())
      .moduleId(ModuleId)
      .label("Drop")
      .androidKeyCode(0)
      .behavior(pl::modmenu::ButtonBehavior::Click)
      .onEvent([](std::string_view buttonId,
                  pl::modmenu::ButtonEvent event, float value) {
        (void)buttonId;
        (void)event;
        (void)value;
      })
      .registerButton();
}
```

You can supply button icons as PNG, WebP, or SVG data through `ButtonBuilder::pngIcon()`, `webpIcon()`, `svgIcon()`, or the generic `icon()` helper; `resourceIcon()` uses a named resource instead.

## Overlay Drawing

Use `pl::modmenu::submitDrawCommands()` to replace a module's current HUD overlay commands. Text commands can use a font registered with `registerFont()`, and image commands use raw RGBA pixels registered with `registerImage()`.

| API | Purpose |
| --- | --- |
| `registerFont(fontId, ttfData)` | Registers a TrueType font for text commands. |
| `registerImage(imageId, imageData, width, height)` | Registers raw RGBA image pixels for image commands. |
| `submitDrawCommands(moduleId, commands)` | Replaces the module's current overlay draw command list. |
| `submitHudEditorElements(moduleId, elements)` | Declares the module's elements that the HUD editor can move. Not in a release yet. |
| `getHudSurfaceSize()` | Returns the width and height of the HUD surface. Not in a release yet. |

`registerImage()` expects `imageData.size()` to be exactly `width * height * 4`. For `DrawCommandType::Text`, set `DrawCommand::fontId` to the registered font ID. For `DrawCommandType::Image`, set `DrawCommand::imageId` to the registered image ID.

```cpp
std::vector<unsigned char> logoRgba = loadLogoPixels();
const int logoWidth = 64;
const int logoHeight = 64;

bool MyMod::enable() {
  if (!pl::modmenu::registerImage("example.logo", logoRgba,
                                  logoWidth, logoHeight)) {
    return false;
  }

  return pl::modmenu::ModuleBuilder(ModuleId, "Speed Meter")
      .modId(getSelf().getId())
      .defaultEnabled(true)
      .registerModule();
}

void submitOverlay() {
  const std::vector<pl::modmenu::DrawCommand> commands = {
      {
          .type = pl::modmenu::DrawCommandType::Image,
          .x = 12.0f,
          .y = 12.0f,
          .w = 32.0f,
          .h = 32.0f,
          .imageId = "example.logo",
      },
  };
  pl::modmenu::submitDrawCommands(ModuleId, commands);
}
```

## Menu Control

| API | Purpose |
| --- | --- |
| `setModuleEnabled(moduleId, enabled)` | Updates a module's enabled state. |
| `requestOpenMenu()` / `requestCloseMenu()` | Opens or closes the Mod Menu. Not in a release yet. |
| `setFloatingMenuButtonVisible(visible)` | Shows or hides the floating Mod Menu button. Not in a release yet. |

## Cleanup

Call `pl::modmenu::unregisterModule()` and `unregisterButton()` in `disable()` when the registered UI is temporary or tied to the enabled state. Modules and buttons registered from a native mod lifecycle are also associated with `modId` ownership.
