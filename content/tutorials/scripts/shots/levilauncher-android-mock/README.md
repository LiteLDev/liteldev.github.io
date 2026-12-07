# Pictures of LeviLauncher for Android, reconstructed

`capture.mjs` makes the Android pictures of the content page, the Marketplace filters, the modpack install dialog and
the modpack export:

| Picture | Page |
|---|---|
| `add-ons-android-01-import`, `add-ons-android-02-packs` | `pages/play/add-ons.md` |
| `worlds-android-01-import`, `worlds-android-02-worlds` | `pages/play/worlds.md` |
| `modpacks-android-01-category`, `modpacks-android-02-new-instance` | `pages/play/modpacks.md` |
| `export-modpack-android-01-management`, `export-modpack-android-02-preview` | `pages/develop/export-modpack-from-levilauncher.md` |

**These screens are reconstructions, not captures.** They show features that came after the release that
`../levilauncher-android` captures from an emulator (the modpack features of LiteLDev/LeviLauncher-Android#497 and
#499, and the Marketplace of #495), and they were made on a machine without the Android SDK. Each screen is built as
HTML from the app's own sources, then drawn as vectors like every other picture (see [SHOTS.md](../SHOTS.md)):

- the structure of each screen and dialog from its layout (`res/layout/*.xml`) and the Java code that fills it
  (`ContentManagementActivity`, `LauncherPopup`, `BrowseFragment.FiltersSheet`, `InstallDialog`,
  `InstanceSettingsActivity`, `ModpackExportDialog`, `CustomAlertDialog`, `LauncherDialogs`, `BaseActivity` and
  `CenteredNavbarLayout` for the navigation bar, `CutoutAvoider` for the margin the pages keep from the camera);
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
bar) are drawn after Material 3's specifications, not from Material's code; and a dialog's blurred background is a
simplified page (it cannot be read through the blur). Once an emulator with a build that has these features is at
hand, capture them with `../levilauncher-android/capture.mjs` instead and remove this folder.

The data is fake: the instance "Minecraft" of Minecraft 1.26.60.5 without LeviLamina (as in the captured pictures), a
modpack version 1.2.0 made for Minecraft 1.26.50.2 and LeviLamina 26.50.4, AppleSkin as the hand-added mod, a pack and
a world with made-up names. No account is signed in.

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
