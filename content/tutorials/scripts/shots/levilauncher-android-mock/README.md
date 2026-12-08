# Pictures of LeviLauncher for Android, reconstructed

`capture.mjs` makes the Android pictures of the content page, the Marketplace filters, the modpack install dialog, the
modpack export, the start screen, the Launch and Download pages, the package import dialogs, the worlds list and its
actions, the Launch Options of an instance and the storage of the content page; `release-page.mjs` makes the picture of
the release on GitHub:

| Picture | Page | Script |
|---|---|---|
| `get-started-android-01-apk` | `pages/play/get-started.md` | `release-page.mjs` |
| `get-started-android-02-splash` | `pages/play/get-started.md` | `capture.mjs` |
| `add-ons-android-01-import`, `add-ons-android-02-packs` | `pages/play/add-ons.md` | `capture.mjs` |
| `worlds-android-01-import`, `worlds-android-02-worlds`, `worlds-android-03-list`, `worlds-android-04-actions` | `pages/play/worlds.md` | `capture.mjs` |
| `modpacks-android-01-category` to `modpacks-android-06-launch` | `pages/play/modpacks.md` | `capture.mjs` |
| `export-modpack-android-01-management` to `export-modpack-android-05-import` | `pages/develop/export-modpack-from-levilauncher.md` | `capture.mjs` |
| `first-android-mod-08-listed`, `first-android-mod-09-config` (the Mods page and the config editor, `ModsFullscreenActivity`, `ModConfigActivity`; the field titles come from the schema in `src/mod/Config.h` of the Android mod template) | `pages/develop/first-mod.md` | `capture.mjs` |

**The screens of `capture.mjs` are reconstructions, not captures.** They show features that came after the release that
`../levilauncher-android` captures from an emulator (the modpack features of LiteLDev/LeviLauncher-Android#497 and
#499, and the Marketplace of #495), and they were made on a machine without the Android SDK. Each screen is built as
HTML from the app's own sources, then drawn as vectors like every other picture (see [SHOTS.md](../SHOTS.md)):

- the structure of each screen and dialog from its layout (`res/layout/*.xml`) and the Java code that fills it
  (`ContentManagementActivity`, `LauncherPopup`, `BrowseFragment.FiltersSheet`, `InstallDialog`,
  `InstanceSettingsActivity`, `ModpackExportDialog`, `CustomAlertDialog`, `LauncherDialogs`, `SplashActivity`,
  `MainActivity` and `HomeDashboardLayout` for the Launch page, `GameDownloadActivity`, `ModpackImport` for the
  dialogs of a package file opened with the app, `ContentListActivity`, `WorldsAdapter` and `ContentActionPopup` for
  the worlds, `ContentStorageSelector`, `BaseActivity` and `CenteredNavbarLayout` for the navigation bar,
  `CutoutAvoider` for the margin the pages keep from the camera);
- every text of the interface from the app's strings: `res/values/strings*.xml` for English, `res/values-zh-rCN/`
  for Chinese. The app has no Traditional Chinese, so the zh-Hant pictures show the zh-CN interface, as the captured
  pictures do;
- the colours of the dark theme (`res/values-night`, `res/values`, `UiKit`, `ThemePalette`), the sizes of a screen of
  914 × 411 dp (`res/values-w840dp`), the icons from the app's vector drawables, the logo traced from its PNG;
- the fonts the app draws with: its own MiSans (`res/font/misans.ttf`) where the layouts or the theme ask for it, and
  Android's system fonts where they do not (the theme of API 31 and later sets no font): Roboto, Noto Sans CJK SC for
  its Chinese characters (Android's fallback), Droid Sans Mono for `monospace`;
- at the scale of the captured pictures (`../levilauncher-android`: a 2400 × 1080 screen at 420 dpi drawn as 960 × 432
  CSS pixels, 1 dp = 1.05 px), and checked side by side with them: the navigation bar, the pages, the cards, the
  dialogs (the dim and the blur behind them, `DialogBackdrop`) look the same.

What is not the app's own drawing: the Material components (the bottom sheet, the chips, the check boxes, the scroll
bar, the switches, coloured as `PersonalizationManager.applySwitchColors` colours them) are drawn after the
specifications of Material, not from Material's code; the indeterminate progress bars are drawn at one moment of their
animation; and the blurred background of the install dialog is a simplified page (it cannot be read through the blur;
the import dialogs blur the Launch page itself). Once an emulator with a build that has these features is at
hand, capture them with `../levilauncher-android/capture.mjs` instead and remove this folder.

The data is fake: the instance "Minecraft" of Minecraft 1.26.60.5 without LeviLamina (as in the captured pictures), a
modpack "Skyblock Pack" version 1.2.0 made for Minecraft 1.26.50.2 and LeviLamina 26.50.4 (and the instance
`Skyblock_Pack_1.26.50.2` that `ModpackSetup.dirName` names for it), AppleSkin as the hand-added mod, a pack and a world
with made-up names. No account is signed in. The start screen shows the version of the newest release (`DATA.launcher`).

`release-page.mjs` is a capture: the release of LeviLauncher for Android on GitHub (pinned to a tag, `TAG`), opened
signed out in Playwright's Chromium as Chrome for Android (its user agent, a touch screen of 960 × 432 CSS pixels),
with the fonts of Android (Roboto and Droid Sans Mono: GitHub's font stacks reach Helvetica and Arial, which Android
aliases to Roboto) and the clock of the page fixed (`NOW`), drawn as vectors by `../dom-to-svg.mjs`. The picture shows
the list of the assets only (cropped, `frame: "none"`): the notes of the release above it use what `dom-to-svg.mjs`
does not draw (list markers, underlines, the disclosure triangle), and the reactions below it are colour emoji. The dates
of the assets are drawn by `<relative-time>` in a shadow root, which `dom-to-svg.mjs` does not walk: the script replaces
each with a span of the same text before drawing.

The alternative texts and the labels of the notes are in `labels.json`.

## Running it

Needs Node.js, Playwright's Chromium (`npx playwright install chromium`), [fontkit](https://github.com/foliojs/fontkit)
and the fonts, all outside the repository:

```sh
T=${TMPDIR:-/tmp}/levimc-shots
git clone --depth 1 https://github.com/LiteLDev/LeviLauncher-Android "$T/LeviLauncher-Android"
npm install --prefix "$T/tools" fontkit@2.0.4
mkdir -p "$T/fonts" && cd "$T/fonts"
# Roboto 400/500/700 and Droid Sans Mono: the TrueType files that fonts.googleapis.com/css2 lists for an old user agent
curl -s -A Mozilla/4.0 "https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700"   # then download each url as
curl -s -A Mozilla/4.0 "https://fonts.googleapis.com/css2?family=Droid+Sans+Mono"           # Roboto-{Regular,Medium,Bold}.ttf, DroidSansMono.ttf
curl -LO https://github.com/notofonts/noto-cjk/raw/main/Sans/SubsetOTF/SC/NotoSansSC-Medium.otf
curl -LO https://github.com/notofonts/noto-cjk/raw/main/Sans/SubsetOTF/SC/NotoSansSC-Bold.otf
cd -
cd content/tutorials
node scripts/shots/levilauncher-android-mock/capture.mjs     # --src, --fonts, --fontkit, --captures override the paths
```

It writes the screens (`<captures>/screens/<lang>/<name>.svg`, and a PNG of the page to compare with) and
`shots.json` into `$TMPDIR/levimc-shots/android-mock-captures`, and the pictures into
`pages/<section>/images/<lang>/`. `--screens` draws the screens only; `--only <name>,...` makes some pictures.

```sh
node scripts/shots/levilauncher-android-mock/release-page.mjs   # needs the network; --fonts, --fontkit, --captures as above
```
