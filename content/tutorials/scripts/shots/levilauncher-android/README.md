# Pictures of LeviLauncher for Android

`capture.mjs` makes the pictures `play-with-mods-android-*` (`content/tutorials/pages/play/images/<lang>/`) and
`first-android-mod-*` (`content/tutorials/pages/develop/images/<lang>/`) from the real app, the release named in
`LAUNCHER_VERSION`, on an Android emulator. Every picture is vector: the screen is the app's own drawing commands,
recorded by Android's renderer and written as SVG, not a screenshot. See [SHOTS.md](../SHOTS.md) for the annotator and
the rules of the pictures.

## What it does

1. Downloads the release APK of LeviLauncher (or takes `--apk <file>`), and builds `placeholder/`: an app without code
   that installs as `com.mojang.minecraftpe`, labelled "Minecraft" with the version name of a current release, so
   that the launcher shows the game as an instance. Nothing of the game is in it, and the script never launches it.
2. Prepares the device: no animations, landscape, only the first layout of the keyboard (in the zh-CN launcher
   it would switch to Pinyin and compose what `adb shell input text` types), the status bar in demo mode (the
   launcher hides it anyway), the launcher and the placeholder installed. No Google or Microsoft account is signed in,
   ever. For the drawing commands: `adb root`, SELinux permissive, `debug.hwui.capture_skp_enabled` set before the
   launcher starts, and a directory the app may write (`/data/local/tmp/levi-skp`).
3. Goes through the tutorial twice from a cleared launcher: in `en-US`, and in `zh-CN` (the app has no Traditional
   Chinese strings, so the zh-Hant pictures show the Simplified interface with Traditional labels). It accepts the
   licence, opens the instance list, presses **Launch** (the placeholder is not from Google Play, so the launcher
   shows "Play Store Version Required"; that is the picture of it), opens **Download**, installs AppleSkin from
   **External Mods** (network needed), opens the **Mods** page, and the **Launch Options** and **Loader** tabs of
   **Instance Settings** (it presses **Install** there, which ends with "LeviLamina has no Android build yet").
4. On every screen: `uiautomator dump` and `assertDesensitized` on all its texts (plus the model and name of the
   device); `screencap` (kept only to compare the vector screen with, never shown); and an **SKP** of every window of
   the launcher. hwui writes the next frame of every window to `debug.hwui.skp_filename` when it changes; the window
   manager's view server (`service call window 1 i32 4939`, debuggable images only) redraws one window at a time
   (`INVALIDATE`), and System UI is paused meanwhile, so each window gets its own file. Behind a dialog the launcher
   blurs its window (a `RenderEffect`), which hwui draws from a layer, a bitmap: for those screens a capture of two
   frames (`.mskp`) also records the layer as drawing commands. The targets of the notes are the bounds of the views,
   by resource id or by the app's text.
5. `vectorize.py` (skia-python) draws each SKP with Skia's SVG canvas, text as the outlines of its glyphs, and makes
   it a screen of 960 × 432 CSS pixels:
   - the windows where they are on the screen (`dumpsys window`: the frame less the surface insets), the dim of a
     dialog (measured on the screen, a multiple of 0.05), the blur of the window behind it (12 dp, as the app's
     `DialogBackdrop`; its edges stretched first, as `TileMode.CLAMP` does);
   - hwui draws a vector drawable from a cached bitmap: each such bitmap is replaced by the paths of the drawable of the
     APK whose shape and colours it has (`aapt2 dump xmltree`, kept in `drawables.json`), with the colours the bitmap
     shows; a tint that Skia's SVG leaves out (MULTIPLY) is found by comparing with Skia's own drawing of the window;
   - any other bitmap (the launcher's logo, the icon of the game and of AppleSkin, the pieces of the switches) becomes
     rectangles of its pixels at the size it is drawn (pixel art at the size of its squares);
   - a glyph, or any shape, drawn more than once is drawn from one `<path>` in `<defs>`; coordinates are kept to a
     tenth of a device pixel (a whole one under the blur); the ids start with `lla`.
6. Writes `captures/` (screens, SKPs, `seen.json` with the views and windows it found, `drawables.json`, the vector
   screens and `shots.json`; not committed) and the pictures, through the annotator's `vector` field. After changing
   only the notes in `specs()` or `vectorize.py`: `node scripts/shots/levilauncher-android/capture.mjs
   --from-captures` (in `content/tutorials/`) redraws the pictures from the last captures, without a device.

## Running it

Needs the Android SDK (`ANDROID_HOME`, or `%LOCALAPPDATA%\Android\Sdk`) with `platform-tools`, `emulator`,
`build-tools;35.0.0`, `platforms;android-35` and a **`google_apis`** system image (not `google_apis_playstore`: hwui
records SKPs and the view server runs only on a debuggable image, and `adb root` is needed), a JDK (`JAVA_HOME` for
`keytool`), Node.js, and Python 3 with `skia-python`, `numpy` and `Pillow` (`--python <python>` or `PYTHON` picks
it). The launcher ships only arm64-v8a: on Apple silicon or another arm64 host use the `arm64-v8a` image, which runs
it natively; on x86_64 the `x86_64` image runs it through its ARM translation (the script stops if the device lists no
`arm64-v8a`).

```sh
# once: a Python for vectorize.py, and an AVD with a 2400 × 1080 screen (the launcher is landscape only)
python3 -m venv .venv && .venv/bin/pip install skia-python numpy pillow
sdkmanager "system-images;android-35;google_apis;arm64-v8a"          # or …;google_apis;x86_64
avdmanager create avd -n levi-shots -k "system-images;android-35;google_apis;arm64-v8a" -d pixel_7
# every time
emulator -avd levi-shots -no-window -no-audio -no-boot-anim -gpu swiftshader_indirect -wipe-data -no-snapshot &
adb wait-for-device && adb shell 'while [ "$(getprop sys.boot_completed)" != 1 ]; do sleep 2; done'
cd content/tutorials
node scripts/shots/levilauncher-android/capture.mjs --python .venv/bin/python   # about 15 minutes
adb emu kill
```

It runs only on an emulator (`ro.kernel.qemu`), since it uninstalls `com.mojang.minecraftpe` and clears LeviLauncher;
`--serial` picks one of several emulators. It leaves the emulator rooted, permissive, landscape, without animations and
in demo mode, and puts the keyboard layouts back. `--captures <dir>` keeps the captures (several hundred MB: the SKPs
hold the fonts) out of the repository.

## Checking the pictures

Before committing, render every changed vector screen in Chromium at 1× and 2× and compare it with the `screencap` of
the same screen resized to the same size (the differences should be the anti-aliasing of edges only), look at both,
and look at the pictures on a light and on a dark page (SHOTS.md, "Desensitizing"). `grep -c '<image\|data:image\|foreignObject'`
on the pictures must say 0. Things that change between runs: the tip line on the Launch page is random (and changes
every 8 seconds), and the External Mods catalog changes its entries.
