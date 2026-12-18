# lip pkg export

Write the workspace in the current directory as a modpack: a ZIP archive that `lip install` sets up as the same server in another workspace.

## Synopsis

```
lip pkg export [<FILE>] [--id <ID>] [--version <VERSION>] [--name <NAME>] [--no-worlds] [-n | --dry-run] [-h | --help]
```

## Description

`lip pkg export` writes the **modpack archive** of the workspace, the current working directory. The archive is a ZIP package (extension `.mcmodpack`) whose [package file](../../concepts/lip_toml.md) is that of a [modpack](../../concepts/lip_toml.md#modpacks). It names the game and each package that the workspace installed from a remote repository by its exact version, and holds the rest of the workspace's content: mods not installed by a remote repository package, packs, add-ons, worlds, other bundled files, and the configuration files of mods. It holds no file of the game. `lip install <FILE>` in another workspace then [sets it up as a pack](install.md#packs), with the same game, loader and packages, and writes that content.

`<FILE>` is the path of the archive. By default, it is `<name>-<version>.mcmodpack` in the current directory, where `<name>` is the last segment of the package ID and `<version>` the package version. lip writes the archive through a temporary file beside it and creates no other file. It reads the workspace without taking the workspace lock.

The command fails, and writes nothing, when:

- `<FILE>` already exists;
- `.lip/journal` exists (an operation was interrupted; run any workspace operation to recover it first);
- the workspace has no [state file](../../concepts/state_file.md), its side is not `server`, or it has no game;
- `--id` is not a [Go module path](https://pkg.go.dev/golang.org/x/mod/module#CheckPath), or `--version` is not a version; or
- two worlds would have the same file name, two mods have the same mod name (case-insensitively), or a file to be written has `\` in its path.

`lip pkg export` is not a workspace operation.

In the interface, **Export modpack…** on the [Develop Tools](../../interface/tools.md#export-modpack) page does the same. When the file you choose exists, it asks whether to overwrite it instead of failing, and replaces it only once the new archive is written.

### What is exported

Here a **remote package** is an installed package whose source is a remote repository; any other installed package, installed from a local path or a URL, is a **bundled package**. A package **owns** a file when the state file lists it among its files. Paths are relative to the workspace. Workspace content—whether owned by a content package or by no package—is exported as embedded assets of its type, never as a dependency and never under `files/`.

- **Pinned packages**: the remote packages that you installed explicitly, the loader (`github.com/LiteLDev/LeviLamina`), and those that satisfy a dependency of a bundled package. They become dependencies of the modpack alongside the game dependency; their files are not exported.
- **Mods**: each bundled mod directory `mods/<m>/` (below which no remote package owns a file) that has a LeviLamina `manifest.json` (exported without its configuration files).
- **Add-ons**: each installed `mcaddon` content package, together with the pack directories it owns.
- **Packs**: each directory `behavior_packs/<d>/` or `resource_packs/<d>/` with a `manifest.json` that is a Bedrock pack, below which no remote package owns a file and no server file lives, and that does not belong to an exported add-on. Of several directories with one pack ID, only the first is exported (`behavior_packs` first).
- **Worlds**: each directory `worlds/<d>/` with a `level.dat`, unless `--no-worlds` is given. Its file name is `<d>` with each `*`, `?` and `[` replaced by `_`.
- **Configuration files**: the files below `mods/<m>/config/` whose names end with `.json` or `.toml`, and `mods/<m>/config.json` and `mods/<m>/config.toml`, for every mod.
- **Bundled files**: the files below each bundled mod directory that is not a mod (lacks a mod manifest), and the files of non-content bundled packages that exist, except configuration files, files below a mod, pack, or world, and files below `.lip`.

### The archive

| Path | Content |
| --- | --- |
| `lip.toml` | The package file below. |
| `content/mcmod/<mod name>.mcmod` | Each bundled mod, as a ZIP archive of its files other than configuration files. |
| `content/mcpack/<pack id>.mcpack` | Each pack, as a ZIP archive of the files below its directory. |
| `content/mcaddon/<key>.mcaddon` | Each add-on that has packs, as a ZIP archive with each pack under `<pack id>/`. |
| `content/mcworld/<file name>.mcworld` | Each world, as a ZIP archive of the files below its directory. |
| `files/<path>` | Each bundled file `<path>`. |
| `config/mcmod/<m>/<path>` | Each configuration file `mods/<m>/<path>`. |

The package file has exactly these values:

| Field | Value |
| --- | --- |
| `format` | `4` |
| `id` | `--id`; by default `modpack.local/<w>`, where `<w>` is the name of the workspace directory in lower case, with each run of characters other than `a`–`z` and `0`–`9` replaced by `-` and no leading or trailing `-` (`modpack` when that is empty). |
| `version` | `--version`; by default `1.0.0`. |
| `info.name` | `--name`; by default the name of the workspace directory. |
| `variants` | One entry of the variant `""`, for the `server` side and the platform of the [environment](../../concepts/lip_toml.md#environment). |

The entry has:

- `deps`: `"@modpack" = "*"`, the game dependency (`github.com/LiteLDev/minecraft`, or `github.com/LiteLDev/minecraft#linux` for a Linux server build, with the game's patch or release version), and each pinned package's [identity](../../concepts/lip_toml.md#identity) with its exact version (without build metadata) as the range;
- `assets`, unless there are none: embedded `mcmod`, `mcpack`, `mcaddon`, and `mcworld` [assets](../../concepts/lip_toml.md#assets) pointing to the files under `content/`; and, when there are bundled files or configuration files, a `self` asset whose `place` writes `files/` to the workspace root and `config/mcmod/` to `mods/` (older modpacks using `config/mods/` continue to install as before);
- `preserve`, when there are configuration files: a glob for each of them that matches its path alone.

For a workspace with one mod from a remote repository, one behavior pack and one world, the package file is, for example:

```toml
format = 4
id = "modpack.local/my-server"
version = "1.0.0"

[info]
name = "My Server"

[[variants.""]]
side = "server"
platform = "win-x64"
deps = { "@modpack" = "*", "github.com/LiteLDev/minecraft" = "1.21.0", "github.com/LiteLDev/LeviLamina" = "1.0.0", "github.com/example/MyMod" = "2.1.0" }
assets = [
  { type = "mcpack", src = "content/mcpack/0f8d2a5e-3c1b-4d7a-9e6f-1a2b3c4d5e6f.mcpack" },
  { type = "mcworld", src = "content/mcworld/Bedrock level.mcworld" },
  { type = "self", place = [{ src = "config/mcmod/", dest = "mods/" }] },
]
preserve = ["mods/MyMod/config/config.json"]
```

Installing the modpack writes the exported configuration files over those of the mods it depends on, as a package overrides the files of a package it depends on, and keeps a configuration file that already exists where it is installed, by `preserve`.

## Options

| Option | Description |
| --- | --- |
| `--id <ID>` | The package ID of the modpack. |
| `--version <VERSION>` | The version of the modpack. |
| `--name <NAME>` | The display name of the modpack (`info.name`). |
| `--no-worlds` | Export no world. |
| `-n`, `--dry-run` | Write the messages, but no file. |
| `-h`, `--help` | Write the help and exit. |

## Output

`lip pkg export` writes nothing to standard output. Its messages, on standard error, name each pinned package with its version, each pack, each world, each bundled mod, and each other bundled file and configuration file.

## Exit status

| Code | Meaning |
| --- | --- |
| `0` | The archive was written, or, with `--dry-run`, would have been. |
| not `0` | Usage error, or one of the failures above. No file was written. |

## Examples

Write `my-server-1.0.0.mcmodpack` in the workspace `My Server`, and set up the same server in another directory:

```shell
cd "My Server"
lip pkg export
cd ../NewServer
lip install "../My Server/my-server-1.0.0.mcmodpack"
```

Name and version the modpack, and leave the worlds out:

```shell
lip pkg export ../survival-2.0.0.mcmodpack --id github.com/example/survival --version 2.0.0 --name "Survival" --no-worlds
```

## See also

- [Modpacks](../../concepts/lip_toml.md#modpacks) and [Assets](../../concepts/lip_toml.md#assets)
- [`lip install`](install.md#packs): installing a modpack
- [State file](../../concepts/state_file.md)
