# Make a modpack with lip

By the end of this tutorial, you will write a modpack's `lip.toml` by hand, optionally bundle Bedrock packs, worlds, or mod configs into it, test it locally in an empty server folder with `lip`, and have it ready to publish on GitHub and [Resources](https://levimc.org/mods/).

## What you need

- `lip` installed on your machine: see [Your first server](../server/first-server.md) or [A server from the command line](../server/command-line.md).
- A text editor.
- An internet connection so `lip` can check and download the game, LeviLamina, and mods from GitHub.
- Optional: Git and a GitHub account, if you want to publish the modpack.

::: warning lip 0.47.0 or later needed
Modpacks with embedded `src` assets require lip 0.47.0 or later. Check your version with `lip -v`, and update from [lip releases on GitHub](https://github.com/LiteLDev/lip/releases/latest) if needed.
:::

A **modpack** in `lip` is a normal package whose dependencies include `"@modpack" = "*"` and the game dependency `github.com/LiteLDev/minecraft` (or its legacy alias `github.com/LiteLDev/bds`). When someone installs it with `lip install`, `lip` sets up the matching game version and LeviLamina automatically, installs every mod in the list, and extracts any bundled content.

## 1. Pick your game, loader, and mods

Before writing `lip.toml`, choose the mods you want to include and check that they support the same game and LeviLamina versions.

1. Open [Resources](https://levimc.org/mods/) and find each mod you want to include, such as `LeviOptimize` and `LegacyScriptEngine`.
2. On each mod's page, check **Side** to confirm it supports the server, and check the game versions it lists.
3. Click **Install** (or inspect the **Versions** tab) to note the mod's package ID and version numbers:
   - `github.com/LiteLDev/LeviOptimize`
   - `github.com/LiteLDev/LegacyScriptEngine#lua` (the `#lua` suffix selects the Lua variant; use the **Variant** menu on the mod's page to see available variants)

Write down a game version range, a LeviLamina version range, and a version range for each mod that all work together. `lip` accepts standard SemVer ranges:

- `"1.21.*"` matches any `1.21.x` version.
- `"^1.0.0"` matches `1.0.0` up to (but not including) `2.0.0`.
- `">=1.0.0 <2.0.0"` sets explicit lower and upper bounds.
- `"1.2.3"` matches only that exact version.
- `"*"` matches any release version that fits the rest of the workspace.

You should now have a list of package IDs and overlapping version ranges. If a mod does not list a game version shared by your other mods, drop it or pick a different game version before continuing.

![The Resources page of LeviOptimize on levimc.org: "Install" at the top right, the "Versions (39)" tab, and the "Compatibility" panel with "Side" Server and Client and "LeviLamina" 26.60.*.](./images/en/make-a-modpack-02-marketplace.svg)

## 2. Write lip.toml

1. Create a new folder for your modpack, such as `my-modpack`.
2. Inside `my-modpack`, create a file named `lip.toml` with the following content, replacing `<you>` with your GitHub username and adjusting the version ranges to match what you chose in step 1:

```toml
format = 4
id = "github.com/<you>/my-modpack"
version = "0.1.0"

[info]
name = "My Modpack"
description = "A survival server modpack."
tags = ["game-mechanics"]

[[variants.""]]
side = "server"
platform = "win-x64"

[variants."".deps]
"@modpack" = "*"
"github.com/LiteLDev/minecraft" = "1.26.*"
"github.com/LiteLDev/LeviLamina" = "26.60.*"
"github.com/LiteLDev/LeviOptimize" = "*"
"github.com/LiteLDev/LegacyScriptEngine#lua" = "*"
```

Here is what each part does:

- `format` must be `4`.
- `id` is the package ID, a valid [Go module path](https://go.dev/ref/mod#module-path). If you plan to publish on GitHub, it must match your repository path (`github.com/<you>/<repo>`).
- `version` is a [SemVer 2.0.0](https://semver.org/) version without a leading `v`.
- `[info]` sets the display `name`, `description`, `tags`, and optional `logo` (an `https://` URL to an image) shown on Resources and in LeviLauncher. `lip` itself ignores `[info]`.
- `[[variants.""]]` defines an entry in the default variant (`""`). Server modpacks use `side = "server"` and `platform = "win-x64"`. `lip` uses `win-x64` even on Linux and macOS; to target the Linux server instead of the Windows server, replace `"github.com/LiteLDev/minecraft"` with `"github.com/LiteLDev/minecraft#linux"` while keeping `platform = "win-x64"`.
- `[variants."".deps]` lists the dependencies. Quote any key that contains `/`, `.`, `#`, or `@`:
  - `"@modpack" = "*"` marks the package as a modpack. Any value other than `"*"` makes `lip.toml` invalid.
  - `"github.com/LiteLDev/minecraft"` (or legacy `"github.com/LiteLDev/bds"`) is required for every modpack. Without it, `lip install` fails.
  - `"github.com/LiteLDev/LeviLamina"` sets the loader range. Leave it out only if your modpack uses no LeviLamina mods.
  - Each remaining line adds a mod (and optionally a `#<variant>`).

    ![my-modpack\lip.toml open in Visual Studio Code: format = 4, id = "github.com/<you>/my-modpack", version = "0.1.0", [info], [[variants.""]] with side = "server" and platform = "win-x64", and [variants."".deps] listing "@modpack" = "*", "github.com/LiteLDev/bds" = "1.26.*", "github.com/LiteLDev/LeviLamina" = "26.60.*", LeviOptimize, and LegacyScriptEngine#lua.](./images/en/make-a-modpack-03-lip-toml.svg)

A client modpack for LeviLauncher uses the same `lip.toml` structure with `side = "client"` (either on its own or as a second `[[variants.""]]` entry alongside `side = "server"`). Because `lip` manages only server workspaces, it does not install `side = "client"` entries; LeviLauncher handles them. If you already have your mods set up in LeviLauncher, its **Share as modpack** feature creates a client modpack for you—see [Export a modpack from LeviLauncher](./export-modpack-from-levilauncher.md).

::: tip Already have a working server?
If you already configured a server with `lip`, you can run `lip pkg export` inside that server folder to generate a `.mcmodpack` archive—including its `lip.toml`, pinned versions, packs, worlds, and mod configs—automatically.
:::

## 3. Embed packs, worlds, or mod configs (optional)

If your modpack needs only mods from Resources, skip to step 4.

To bundle `.mcpack` packs, `.mcaddon` add-ons, `.mcworld` worlds, or custom mod configuration files inside the modpack folder itself, place them in subfolders of `my-modpack`—for example:

- `my-modpack/content/packs/my-pack.mcpack`
- `my-modpack/content/worlds/my-world.mcworld`
- `my-modpack/config/mods/LeviOptimize/config/config.json`

Then add `preserve` and `assets` to your `[[variants.""]]` entry in `lip.toml`:

```toml
[[variants.""]]
side = "server"
platform = "win-x64"
preserve = ["mods/LeviOptimize/config/config.json"]

[variants."".deps]
"@modpack" = "*"
"github.com/LiteLDev/minecraft" = "1.26.*"
"github.com/LiteLDev/LeviLamina" = "26.60.*"
"github.com/LiteLDev/LeviOptimize" = "*"
"github.com/LiteLDev/LegacyScriptEngine#lua" = "*"

[[variants."".assets]]
type = "mcpack"
src = "content/packs/my-pack.mcpack"

[[variants."".assets]]
type = "mcworld"
src = "content/worlds/my-world.mcworld"

[[variants."".assets]]
type = "self"
place = [{ src = "config/mods/", dest = "mods/" }]
```

![my-modpack\lip.toml open in Visual Studio Code: preserve = ["mods/LeviOptimize/config/config.json"] under [[variants.""]], and three [[variants."".assets]] entries for type = "mcpack" (src = "content/packs/my-pack.mcpack"), type = "mcworld" (src = "content/worlds/my-world.mcworld"), and type = "self" (place = [{ src = "config/mods/", dest = "mods/" }]).](./images/en/make-a-modpack-04-assets.svg)

Each asset behaves as follows:

- `mcpack` (or `mcaddon`) extracts Bedrock packs into `behavior_packs/<pack ID>/` or `resource_packs/<pack ID>/` and activates them in `world_behavior_packs.json` and `world_resource_packs.json` for both the server's configured world (`level-name` in `server.properties`, or `Bedrock level` if unset) and every world installed from an `mcworld` asset.
- `mcworld` extracts the world into `worlds/<world name>/` only if that folder does not exist yet. Uninstalling the modpack never deletes the world.
- `self` copies files from the modpack archive itself using `place`. Here `config/mods/` writes into `mods/`, overriding config files owned by mods the modpack depends on (`lip` saves the originals in `.lip/overrides/`).
- `preserve` lists workspace-relative paths or globs that `lip` should neither overwrite if they already exist nor delete on uninstall.

You can also use `urls = ["https://..."]` instead of `src` on `mcpack`, `mcaddon`, or `mcworld` assets if the files are hosted over HTTPS rather than stored inside the modpack folder.

If an embedded file is missing or not a valid pack or world archive, `lip` fails the installation before changing any files.

## 4. Validate lip.toml

Check your file before testing it on a server.

1. Open a terminal in `my-modpack` and start `lip`:

```bash
cd my-modpack
lip
```

2. In the sidebar, open **Develop Tools**, select **Edit lip.toml**, and press `Enter`.

   ![The "Develop Tools" page of lip for D:\servers\survival: "Edit lip.toml" is selected above "Migrate tooth.json", with details showing lip.toml as "Found" and tooth.json as "None".](https://levimc.org/lip/screenshots/en/tools-01-list.svg)

3. `lip` validates every field and checks your dependencies online. You should see **✓ Every value is valid.** at the top.
4. Press `Esc` to close the form, then quit `lip`.

If any field is marked with **✗**, read the message beside it, fix the value in the form and press `Ctrl+S` (or edit `lip.toml` directly), and check again. If the file has a TOML syntax error or a value of the wrong type, `lip` shows **lip.toml cannot be edited here. Fix it by hand first:** along with the error.

## 5. Test the modpack locally

Test the modpack in a clean, empty folder so you see exactly what a new user gets.

1. Create an empty folder beside `my-modpack` and run a dry run first:

```bash
mkdir test-server
cd test-server
lip install ../my-modpack --dry-run
```

   You should see lines starting with `Dry run:` listing the game setup, `github.com/LiteLDev/LeviLamina`, every mod in `deps` (plus their dependencies), and your modpack.

   ![A terminal after "lip install ../my-modpack --dry-run": lip lists bds 1.26.60, LeviLamina 26.60.13, LeviOptimize 0.18.0, LegacyScriptEngine#lua 0.23.2 with its dependencies, and the modpack github.com/steve-example/my-modpack 0.1.0, ending with "Dry run: nothing was changed."](./images/en/make-a-modpack-01-dry-run.svg)

   If `lip` reports that no game and LeviLamina versions match your ranges, or that a mod cannot be satisfied, adjust the version ranges in `my-modpack/lip.toml` and run `--dry-run` again.

   ::: info Local path forms
   Passing the folder path (`../my-modpack`) works whether or not your modpack embeds files. You can also pass a `.mcmodpack` or `.zip` archive (`./my-modpack.mcmodpack`), or a standalone `.toml` file (`../my-modpack/lip.toml`) if the modpack has no `self` or embedded `src` assets.
   :::

2. Install the modpack:

```bash
lip install ../my-modpack
```

   Accept the Minecraft server license when prompted (or add `--accept-eula`). When it finishes, you should see `✓ Packages installed successfully.`

3. Check the installed packages and start the server:

```bash
lip list
lip run
```

   `lip list` should list your modpack (`github.com/<you>/my-modpack@0.1.0`) along with LeviLamina and your mods. In the server output, look for `[LeviLamina]` `Loading` and `loaded` lines for each mod. If you embedded packs, worlds, or configs, check `behavior_packs/`, `resource_packs/`, `worlds/`, and `mods/` to confirm they are in place. Stop the server with `Ctrl+C`.

   If a mod fails to load, the output explains why; see [LeviLamina troubleshooting](https://levimc.org/faq/server/levilamina/errors/).

## 6. Publish your modpack

A modpack is published the same way as any other `lip` package—except it needs no build workflow.

1. Create a public GitHub repository whose address matches `id` in `lip.toml` (`github.com/<you>/my-modpack`).
2. Commit `lip.toml` and any embedded files (`content/`, `config/`, and so on) and push them to GitHub.
3. Push a Git tag named `v<version>` matching `version` in `lip.toml` (for example, `v0.1.0` for `version = "0.1.0"`), or draft a GitHub release that creates that tag.

   ![A terminal in ~/modpacks/my-modpack: "git tag v0.1.0" prints nothing, and "git push origin v0.1.0" prints "To https://github.com/steve-example/my-modpack.git" and " * [new tag]         v0.1.0 -> v0.1.0".](./images/en/make-a-modpack-05-tag.svg)

::: warning The tag must match `version`
At the tag `v0.1.0`, `lip.toml` must contain `version = "0.1.0"`. If they do not match, `lip`, Resources, and LeviLauncher will skip the tag.
:::

Once the tag is published, test installing it from GitHub in another empty folder:

```bash
lip install github.com/<you>/my-modpack --dry-run
lip install github.com/<you>/my-modpack
```

For the full GitHub release walk-through and instructions on getting your package listed on [Resources](https://levimc.org/mods/), follow [Publish your mod with lip](./publish-a-package.md).

## What you have now

- A modpack folder with a validated `lip.toml` defining its game version range, LeviLamina range, mods, and any embedded packs, worlds, or config files.
- A working local test server set up from your modpack with a single `lip install` command.
- A package layout ready to tag on GitHub and install via `lip install github.com/<you>/my-modpack`.

## Next steps

- Create the GitHub release and list your modpack on Resources: [Publish your mod with lip](./publish-a-package.md).
- Add CurseForge add-ons, packs, and worlds alongside LeviMC mods: [A modpack with CurseForge and LeviMC content](./mix-curseforge-and-levimc.md).
- Generate a client modpack directly from LeviLauncher: [Export a modpack from LeviLauncher](./export-modpack-from-levilauncher.md).
- See how server owners install and update modpacks: [Run a server from a modpack](../server/use-a-modpack.md).
- See how players install and play modpacks: [Play a modpack](../play/modpacks.md).
- Full reference for every `lip.toml` field (variants, placements, globs, hooks, templates): [lip.toml](https://levimc.org/lip/concepts/lip_toml.html).
