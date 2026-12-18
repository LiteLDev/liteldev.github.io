# Create a CurseForge and LeviMC modpack

By the end of this tutorial, you will have a single modpack that combines LeviLamina mods from LeviMC Resources with Bedrock add-ons, resource packs, behavior packs, or worlds from CurseForge, so one `lip install` command or LeviLauncher import installs everything together.

## What you need

- `lip` installed on your machine: see [Your first server](../server/first-server.md) or [A server from the command line](../server/command-line.md).
- A clean folder to test installing your modpack (for example, `my-test-server`).
- Optional, if you prefer to assemble and export the modpack without editing `lip.toml` by hand: LeviLauncher on Windows.

::: warning lip 0.46.0 or later needed
CurseForge dependencies (`curseforge.com/<project id>`) require lip 0.45.0 or later, and the `"@modpack"` virtual dependency used here requires lip 0.46.0 or later. Check your version with `lip -v`, and install a newer release from [lip releases](https://github.com/LiteLDev/lip/releases/latest) if needed. To play the modpack in a game client, you need LeviLauncher 1.2.0 or later on Windows, or LeviLauncher for Android 1.8.0 or later.
:::

## 1. Collect your LeviMC and CurseForge package IDs

A mixed modpack lists both kinds of packages in the same `deps` block of `lip.toml`. Gather the IDs you want before writing the file.

### LeviMC packages

1. Open [Resources](https://levimc.org/mods/) and find each mod you want to include.
2. On the mod's page, check **Side** (server, client, or both) and the supported game versions so every package in your modpack shares a compatible game version.
3. Note each package's Go-module-style ID (its repository address without `https://`), such as `github.com/LiteLDev/LeviOptimize`. If a package has multiple variants, append `#<variant>`, such as `github.com/LiteLDev/LegacyScriptEngine#lua`.

   ![The Resources page of LeviOptimize on levimc.org: the README is on the left, and the "Details" panel on the right shows "Resource ID" github.com/LiteLDev/LeviOptimize.](./images/en/mix-curseforge-00-marketplace.svg)

### CurseForge projects

1. Open [CurseForge](https://www.curseforge.com/minecraft-bedrock) and open the page for each Bedrock add-on, pack, or world you want to include.
2. Find the number labeled **Project ID** on the project's page (for example, `1564118`).
3. Write its package ID as `curseforge.com/<project id>`, such as `curseforge.com/1564118`.

`curseforge.com/<project id>` is not a Git repository. `lip` treats each downloadable `.mcaddon`, `.mcpack`, and `.mcworld` file of that project as a package version derived from its CurseForge file ID:

- File ID `9757437` becomes version `9757437.0.0` (so newer files have higher version numbers).
- Beta files end in `-beta` (such as `9757437.0.0-beta`) and alpha files end in `-alpha` (such as `9757437.0.0-alpha`). A version range only selects prereleases when it explicitly names them.
- `"*"` installs the newest release file compatible with the workspace's game version.
- `"=9757437.0.0"` pins that exact file.

::: info Paired packs and CurseForge dependencies
Many CurseForge projects upload a behavior pack and a resource pack as two separate `.mcpack` files for the same release (for example, `Frontline_BP_v1.2.mcpack` and `Frontline_RP_v1.2.mcpack`). When two `.mcpack` files share the same release type and game versions, were uploaded at most 30 minutes apart, and have the same name once pack/version labels (`b`, `r`, `bp`, `rp`, `beh`, `res`, `behavior`, `behaviour`, `behaviors`, `resource`, `resources`, `pack`, and version numbers such as `v1`) are removed, `lip` treats them as one release and installs both packs together. Required dependencies listed by those files on CurseForge are installed automatically too.
:::

::: tip Shader packs for Arke on CurseForge
In LeviLauncher, Java Edition shader packs (Iris and OptiFine) that run on Bedrock with Arke appear in the CurseForge market under the class **Shaders (Arke)**. They also install as `curseforge.com/<project id>` packages, extract into `mods/arke/shaderpacks/<file name>/`, and depend on Arke (with Arke and the matching LeviLamina installed first when missing). You can include them in client modpacks using the same `curseforge.com/<project id>` syntax.
:::

Before moving on, you should have the `github.com/...` IDs for your LeviMC mods, the `curseforge.com/<project id>` IDs for your CurseForge content, and a game version supported by all of them. If a CurseForge project disables downloads for third-party programs, `lip` cannot create a package for it—choose another project or host the `.mcpack`, `.mcaddon`, or `.mcworld` file over HTTPS as an asset in `lip.toml`.

## 2. Write lip.toml

Create a folder for your modpack (for example, `my-modpack`) and create a file named `lip.toml` inside it:

```toml
format = 4
id = "github.com/<you>/my-mixed-modpack"
version = "0.1.0"

[info]
name = "My Mixed Modpack"
description = "Combines LeviLamina mods with CurseForge add-ons."
tags = ["adventure"]

[[variants.""]]
side = "server"
platform = "win-x64"

[variants."".deps]
"@modpack" = "*"
"github.com/LiteLDev/minecraft" = "1.26.*"
"github.com/LiteLDev/LeviLamina" = "26.60.*"
"github.com/LiteLDev/LeviOptimize" = "*"
"curseforge.com/1564118" = "*"
"curseforge.com/<another project id>" = "=<file id>.0.0"
```

Adjust the entries in `[variants."".deps]` for your pack:

- `"@modpack" = "*"` marks the package as a modpack. Its value must be `"*"`, and `deps` must include `github.com/LiteLDev/minecraft` (or its legacy alias `github.com/LiteLDev/bds`; use `#linux` for a Linux server build).
- `"github.com/LiteLDev/minecraft"` and `"github.com/LiteLDev/LeviLamina"` set the game and loader versions. `lip` matches each CurseForge file's listed game versions along with their hotfixes—for example, `26.60` and `26.62` both match `1.26.60` through `1.26.69`, and `1.21.130` matches `1.21.130` through `1.21.139`.
- Replace `github.com/LiteLDev/LeviOptimize`, `curseforge.com/1564118`, and `curseforge.com/<another project id>` with your chosen packages. For example, to pin file ID `9757437` of `curseforge.com/1564118`, write `"curseforge.com/1564118" = "=9757437.0.0"`.
- To support LeviLauncher on Windows as well, add a second `[[variants.""]]` entry with `side = "client"` and `platform = "win-x64"`, listing only mods whose Resources page includes the client side alongside your `curseforge.com/<project id>` packs (or **Shaders (Arke)** shader packs).

Check that `lip` can read your file:

1. Start `lip` in the `my-modpack` folder.
2. Open **Develop Tools** in the sidebar, select **Edit lip.toml**, and press `Enter`.

   ![The "Develop Tools" page of lip for D:\servers\survival: "Edit lip.toml" is selected above "Migrate tooth.json", with details showing lip.toml as "Found" and tooth.json as "None".](https://levimc.org/lip/screenshots/en/tools-01-list.svg)

3. You should see **✓ Every value is valid.** at the top.

If any field shows **✗**, read the message beside it and fix the value (press `Ctrl+S` to save). If `lip` displays **lip.toml cannot be edited here. Fix it by hand first:**, fix the TOML syntax or type error in your text editor and open the form again.

## 3. Preview the install with a dry run

Create an empty test folder and preview what `lip` would install from your `lip.toml` without changing any files:

```bash
mkdir my-test-server
cd my-test-server
lip install ../my-modpack/lip.toml --dry-run
```

You can also pass the modpack folder (`../my-modpack`) or a `.zip` file with `lip.toml` at its root.

You should see lines starting with `Dry run:` listing:

- `github.com/LiteLDev/bds` and `github.com/LiteLDev/LeviLamina` at compatible versions
- Your LeviMC mods and their dependencies
- Your `curseforge.com/<project id>` packages (with their resolved `<file id>.0.0` versions) and any required CurseForge dependencies

  ![A terminal after "lip install ../my-modpack/lip.toml --dry-run": lip lists bds 1.26.60, curseforge.com/1564118 9757437.0.0, LeviLamina, LeviOptimize 0.18.0 and the modpack github.com/steve-example/my-mixed-modpack 0.1.0, ending with "Dry run: nothing was changed."](./images/en/mixed-modpack-01-dry-run.svg)

If the dry run fails:

- **No version satisfies the dependencies**: check the game versions listed on each CurseForge project's files and widen or change your `github.com/LiteLDev/bds` (and LeviLamina) ranges so every package has a compatible release.
- **No package found for a CurseForge ID**: verify the Project ID number, confirm the project publishes `.mcaddon`, `.mcpack`, or `.mcworld` files, and check whether the author allows third-party downloads.
- **Invalid `lip.toml`**: verify `"@modpack" = "*"` is exact and `github.com/LiteLDev/bds` is listed in `deps`.

## 4. Install and verify the modpack

In the same test server folder, run the installation without `--dry-run`:

```bash
lip install ../my-modpack/lip.toml
```

Accept the game license when prompted (or pass `--accept-eula` in automated scripts). When it finishes, you should see:

```text
✓ Packages installed successfully.
```

Verify that both LeviMC and CurseForge content were placed where the server expects them:

1. Run `lip list`. You should see your modpack along with its installed dependencies.
2. Check `mods/` for your LeviLamina mods.
3. Check `behavior_packs/<pack ID>/` and `resource_packs/<pack ID>/` for packs installed from `.mcpack` and `.mcaddon` files (`<pack ID>` is each pack's lowercase `header.uuid` from its `manifest.json`).
4. If you included a `.mcworld` project, check `worlds/<world name>/` (named from the first line of `levelname.txt`, or the file name without its extension if absent). `lip` only extracts a world when that folder does not exist yet, and no package owns those files, so uninstalling the modpack never deletes your world.
5. Open `world_behavior_packs.json` and `world_resource_packs.json` inside the world named by `level-name` in `server.properties` (`Bedrock level` when unset), as well as inside any world installed from a `.mcworld` asset. You should see entries with each installed pack's `pack_id` and `version`—`lip` activates them automatically and removes them if you later uninstall the package.

   ![worlds\Bedrock level\world_behavior_packs.json open in Visual Studio Code: one entry with "pack_id": "6eece0a6-45a9-4722-93fb-36b96b436fa2" (the UUID of "Ore Boost V2.1" from curseforge.com/1564118) and "version": [2, 1, 0].](./images/en/mixed-modpack-02-packs.svg)

If installation fails partway through, `lip` undoes all file changes automatically. Check the error message: common causes are a CurseForge archive missing a valid `manifest.json` or `level.dat`, or an existing `world_behavior_packs.json` or `world_resource_packs.json` file that is not a valid JSON array.

## 5. Alternative: build and export in LeviLauncher

Instead of writing `lip.toml` by hand, you can assemble a mixed client modpack directly in LeviLauncher 1.2.0 or later and export it:

1. In an isolated GDK instance, install mods from **LeviMC** and add-ons, packs, worlds, or **Shaders (Arke)** from **CurseForge** (or with `curseforge install`). LeviLauncher tracks both kinds as packages—you can inspect them under **Resource Management** → **Packages**.

   ![The "All Packages" page of the instance "Survival" in LeviLauncher: "Complementary Shaders - Reimagined" and "Faithful 32x: Bedrock" with the "CurseForge" chip, and "LeviOptimize" 0.18.0 with the "LeviMC" chip, each with "Uninstall package".](./images/en/mix-curseforge-01-packages.svg)

2. Open the instance's settings and click **Export modpack** in the **Share as modpack** section (or run `instance export` from the CLI; use `--dry-run` to preview what will be shared or `--exclude` to leave items out).
3. Review the preview and save the exported `.zip` file.

LeviLauncher writes a modpack `.zip` with `lip.toml` at its root automatically:

- Game files are never included.
- Packages installed from outside—LeviLamina, mods from LeviMC, and CurseForge packages—become exact-version dependencies in `lip.toml`.
- Mod configuration files (`.json` and `.toml` files under `config/`, plus `config.json` and `config.toml`) are included and applied over the mods' own files.
- Worlds, packs, and mods added by hand, along with files from local packages, are bundled into the `.zip`.
- An exported pack that includes LeviLamina is marked as a modpack (`@modpack`); one without LeviLamina works on any game version its content supports.

When someone imports that `.zip` in LeviLauncher—using **Import** on the Content or Mods pages, dropping the file into the window, opening it with the launcher, or running `instance create --modpack <file>`—LeviLauncher offers to create a new instance with the game and LeviLamina the modpack was made for, or install it into the current instance. For a full walkthrough, see [Export a modpack from LeviLauncher](./export-modpack-from-levilauncher.md).

## What you have now

- A working `lip.toml` modpack (or exported LeviLauncher modpack `.zip`) that combines mods from LeviMC Resources with CurseForge add-ons, packs, worlds, or shader packs.
- A verified server installation where `lip` installs mods into `mods/`, extracts packs into `behavior_packs/` and `resource_packs/`, activates them in the world JSON files, and extracts any `.mcworld` into `worlds/`.
- A repeatable way to pin exact CurseForge file versions or track the newest compatible release.

## Next steps

- Publish your modpack to GitHub so others can install it by repository ID: [Publish your mod with lip](./publish-a-package.md).
- Learn more about structuring modpacks, configuration overrides, and multi-variant packages: [Make a modpack](./make-a-modpack.md).
- Install and play a modpack in LeviLauncher: [Play a modpack](../play/modpacks.md).
- Deploy a modpack on a dedicated server: [Run a server from a modpack](../server/use-a-modpack.md).
- Read the full specification for `lip.toml`, CurseForge packages, and Bedrock content: [lip.toml](https://levimc.org/lip/concepts/lip_toml.html).
