# The picture of the mod template on GitHub

The picture of [Your first LeviLamina mod](../../../pages/develop/first-levilamina-mod.md), step 2
(`content/tutorials/pages/develop/images/<lang>/first-levilamina-mod-01-template.svg`), is made here: the top of the
GitHub page of [LiteLDev/levilamina-mod-template](https://github.com/LiteLDev/levilamina-mod-template) as anybody sees
it, signed out, in the light theme, 1280 pixels wide, drawn as a vector SVG from the live page with
[`../dom-to-svg.mjs`](../dom-to-svg.mjs). Read [SHOTS.md](../SHOTS.md) first.

- A visitor who is not signed in has no "Use this template" button: GitHub shows it only to signed-in users, before
  "Notifications", "Fork" and "Star". The picture shows the page as it is, and its notes say to sign in and where the
  button then is. No account is ever signed in to make it.
- Only the top 300 pixels are drawn: the header, the repository's tabs and title, and the branch bar. What is below
  (the last commit with its author, the contributors) is outside the window, so it is neither drawn nor in the file.
- The page is drawn as on Windows, where the tutorial is followed: GitHub's font stacks begin with fonts of macOS, and
  give Segoe UI and Consolas on Windows (system-ui is Segoe UI there, and weight 500 is its Semibold). `capture.mjs`
  serves those fonts to the page and makes its stacks use them (with GitHub's Content-Security-Policy bypassed for
  that), so that the text is laid out and drawn as on Windows on any OS.

```sh
cd content/tutorials
LEVIMC_SHOTS_WINDOWS_FONTS=<folder with segoeui*.ttf, seguisb.ttf, consola*.ttf> \
LEVIMC_FONTKIT_DIR=<folder where fontkit@2.0.4 is installed> \
node scripts/shots/levilamina-mod-template/capture.mjs
```

On Windows, `LEVIMC_SHOTS_WINDOWS_FONTS` defaults to `C:\Windows\Fonts`; never commit the fonts. fontkit is the one
that `levilauncher-windows/capture.mjs` installs into its LeviLauncher checkout (`<checkout>/frontend`), or any
`npm i fontkit@2.0.4`. `LEVIMC_SHOTS_REFERENCE=<dir>` also writes real captures of the same view (`@1x`, `@2x`) to
compare the vector screen with; they are never part of the picture.

The page changes when GitHub changes it, or the repository's numbers (forks, stars, branches) do: run the script
again when the picture looks dated, and look at it on a light and on a dark page before you commit it.
