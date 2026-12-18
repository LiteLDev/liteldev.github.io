# Managing packages

This page shows how to install, list, update, and uninstall packages with `lip` commands, name a package in every way lip understands, and preview what a command will do before running it. In the interface, you can do the same on the [Mods](../interface/mods.md) and [Resources](../interface/get_mods.md) pages.

## What a package is

A **package** is anything lip installs into a workspace: a mod, the loader, Bedrock content, or a set of files that another package needs (the game itself is provided by lip and is not a package). Run every command on this page in the server folder (the workspace).

lip divides installed packages into two groups:

- **Packages you asked for.** You named them in `lip setup` or `lip install`. lip keeps them until you uninstall them.
- **Dependencies.** lip installed them because another package needs them. lip removes them automatically when nothing needs them anymore.

Mods require a server. Set one up first: see [A server from the command line](https://levimc.org/tutorials/server/command-line/).

## Name a package

You name a package by where it comes from—its **source**. There are six kinds:

| Source | Example |
| --- | --- |
| A git repository | `github.com/LiteLDev/LegacyScriptEngine` |
| A project of CurseForge | `curseforge.com/1564118` |
| A ZIP file on the web | `https://example.com/downloads/my-mod.zip` |
| A local file on your disk | `./my-mod.zip`, `./pack.mcmodpack`, `./MyPack.mcpack` |
| A folder on your disk | `../MyMod` |
| A `lip.toml` on your disk | `./my-mod.toml` |

### A git repository

Most packages live in a git repository, usually on GitHub. Name the repository by its address without `https://`:

```sh
lip install github.com/LiteLDev/LegacyScriptEngine#lua
```

Three parts can follow the address:

- **A short name.** A name without `/` refers to a repository under `github.com/LiteLDev/`. For example, `LeviLamina` means `github.com/LiteLDev/LeviLamina`.
- **A variant**, after `#`. Some packages come in several flavours, each with its own name. `LegacyScriptEngine#lua` is the Lua flavour of LegacyScriptEngine. The package's page lists its available variants.
- **A ref**, after `@`. This selects which state of the repository to install:

| Ref | Installs | Example |
| --- | --- | --- |
| none | The newest released version that works in your workspace | `lip install LegacyScriptEngine#lua` |
| `@<version>` | Exactly that version | `lip install github.com/user/repo@1.2.3` |
| `@branch:<name>` | The newest commit of a branch | `lip install github.com/user/repo@branch:main` |
| `@tag:<name>` | The commit of any tag | `lip install github.com/user/repo@tag:nightly` |
| `@rev:<commit>` | One commit, by its full 40-digit id | `lip install github.com/user/repo@rev:0123456789abcdef0123456789abcdef01234567` |

A repository's released versions are its tags named `v` followed by a version, such as `v1.2.3`. Write the version without the `v`.

Only public repositories work. lip does not require `git` to be installed.

### A ZIP file on the web

Give the full address, starting with `https://`. The file must be a ZIP archive with a `lip.toml` at its root:

```sh
lip install https://example.com/downloads/my-mod.zip
```

Addresses starting with `http://` or another scheme are refused.

### A ZIP file or a folder on your disk

Give the path to a ZIP file or folder that has a `lip.toml` at its root:

::: code-group

```powershell [Windows]
lip install .\my-mod.zip
lip install D:\downloads\my-mod.zip
lip install ..\MyMod
```

```sh [Linux / macOS]
lip install ./my-mod.zip
lip install ~/downloads/my-mod.zip
lip install ../MyMod
```

:::

A package whose files are all downloaded from `urls`, with no `self` or embedded asset, needs nothing but its `lip.toml`. You can install it from that file alone: give the path to a file whose name ends with `.toml`, such as `./my-mod.toml`. The file can have any name; lip reads it as the `lip.toml` of the package. A package with a `self` or embedded asset cannot be installed this way, because its files are not there; install it from a ZIP file or folder instead.

You can also pass local `.mcmodpack` (modpacks), `.mcmod`, `.mcpack`, `.mcaddon`, and `.mcworld` files directly. lip wraps content files as internal content packages (`levimc.internal/<type>/<key>`) and keeps a copy in `.lip/local/`.

To make sure lip reads a name as a path rather than a repository, start it with `./` or `../` (`.\` or `..\` on Windows), or use an absolute path. A variant can also follow a URL or path, as in `./my-mod.zip#lua`.

See [Command line](../reference/cli.md) for the exact rules.

### A project of CurseForge

A Bedrock add-on, pack or world on [CurseForge](https://www.curseforge.com/minecraft-bedrock) is named by its project ID, the number in "Project ID" on the project's page:

```sh
lip install curseforge.com/1564118
lip install curseforge.com/1564118@9757437.0.0
```

lip makes a package of each `.mcaddon`, `.mcpack` and `.mcworld` file of the project that CurseForge lets other programs download. Without a ref, lip installs the newest file for the game of your workspace; with `@<version>`, the file with that ID, and the package is pinned. lip writes the packs to `behavior_packs/` and `resource_packs/` and turns them on in the world of the server; it writes a world to `worlds/`. See [Packages of CurseForge](../concepts/lip_toml.md#packages-of-curseforge) and [Bedrock content](../concepts/lip_toml.md#bedrock-content). The [Resources](../interface/get_mods.md) page of the interface can list these projects too.

## Install

[`lip install`](../reference/commands/install.md) takes one or more packages:

```sh
lip install LegacyScriptEngine#lua LegacyMoney
```

lip finds a set of versions that work together and with your game and loader, downloads them, and installs them along with their dependencies. It finishes with:

```text
✓ Packages installed successfully.
```

Things to know:

- **A workspace without a game accepts only a modpack.** In a workspace without a game, installing anything other than a [modpack](../concepts/lip_toml.md#modpacks) fails and points you to `lip setup`.
- **Installing what you already asked for fails.** lip tells you to use `lip update` instead, which is the command for changing versions. (Exception: re-installing a local content package replaces it if its version differs.)
- **A dependency can become a package you asked for.** Install it by name. lip then records that you want it, so it stays even when nothing else needs it.
- **The game and the loader stay as they are.** If a package needs a different game or loader than the workspace has, the command fails and points you to `lip setup`. Passing `github.com/LiteLDev/minecraft` or `github.com/LiteLDev/bds` to `lip install` also fails and points you to `lip setup`. The only exception is installing a [modpack](../concepts/lip_toml.md#modpacks), which acts as a setup. See [`lip setup`](../reference/commands/setup.md).

## List

[`lip list`](../reference/commands/list.md) shows what is installed, split into the two groups:

```sh
lip list
```

```text
User-Requested
├── github.com/LiteLDev/LeviLamina@<version>
├── github.com/LiteLDev/LegacyMoney@<version>
└── github.com/LiteLDev/LegacyScriptEngine#lua@<version>
Dependencies
├── github.com/LiteLDev/LegacyRemoteCall@<version>
└── …
```

Each line shows the package name, with its variant after `#` and its version after `@`. The game is not a package and is not listed here.

For scripts, request JSON output:

```sh
lip list --json
```

`lip list` is read-only. It works even while another command is modifying the workspace or while the server is running.

## Update

[`lip update`](../reference/commands/update.md) without a name updates every package you asked for:

```sh
lip update
```

With names, it updates those packages:

```sh
lip update LegacyScriptEngine#lua
```

What "update" means depends on how the package was installed:

| Installed from | An update gives |
| --- | --- |
| A repository, without a ref | The newest released version that works in your workspace |
| A repository `@<version>` | The same version. The package is pinned. |
| A repository `@rev:<commit>` | The same commit. The package is pinned. |
| A repository `@branch:<name>` | The commit the branch points to now |
| A repository `@tag:<name>` | The commit the tag points to now |
| `curseforge.com/<project ID>` | The newest file of the project for your game |
| `curseforge.com/<project ID>@<version>` | The same file. The package is pinned. |
| A URL | The file, downloaded again |
| A path on your disk | The file or folder, read again |

lip replaces a package only when what it finds differs from what is installed. Otherwise, it leaves the package alone.

More things to know:

- **Change or pin a version** by naming it: `lip update LegacyScriptEngine#lua@<version>`. This can also roll back to an older version. The package then stays on that version.
- **Unpin** by naming the package without a ref: `lip update LegacyScriptEngine#lua`. It follows the released versions again.
- **Dependencies change only as far as needed.** lip does not move a dependency to a newer version unless a package you asked for needs it.
- **The game and the loader are not updated** by `lip update`. Naming either of them fails. Change them with [`lip setup`](../reference/commands/setup.md). The exception is a [modpack](../concepts/lip_toml.md#modpacks) whose new version needs another game or loader: updating it sets them up for it, without asking for the license again. See [Updating a pack](../reference/commands/update.md#updating-a-pack).
- **A package from a path that is gone is kept.** `lip update` without names warns and leaves the package as it is.
- **The packages you name must be installed.** They become packages you asked for.

## Uninstall

[`lip uninstall`](../reference/commands/uninstall.md) takes the names of installed packages:

```sh
lip uninstall LegacyMoney
```

You can name a package the way `lip list` shows it, without the version, or by the source you installed it from. A name without a variant matches every installed variant of the package.

lip removes the files the package installed, and then removes every dependency that nothing needs anymore.

Things to know:

- **Only packages you asked for can be uninstalled.** A dependency is removed when the packages that need it are uninstalled.
- **A package that others still need stays** as a dependency. lip tells you when this happens: `<name> is still required by other packages; keeping it as a dependency.`
- **Files you may have edited are kept** when the package specifies this. For example, replacing the game keeps `server.properties`. See [What survives a game change](../reference/files.md#what-survives-a-game-change).
- **Files that the package overrode come back.** When a package replaced a file of a package it depends on, such as a modpack with its own configuration for a mod, lip puts the saved copy back instead of deleting the file. See [Overriding the files of a dependency](../concepts/lip_toml.md#overriding-the-files-of-a-dependency).
- **Worlds stay.** A world that a package installed into `worlds/` is never deleted. The packs of the package are no longer active in the world named by `level-name` in `server.properties`.
- **The loader can be uninstalled, but never the game.** `lip uninstall LeviLamina` removes the loader; the game is not a package and `lip uninstall` never removes it.

## Dry run

Every command that changes the workspace accepts `--dry-run`, or `-n` for short: `lip setup`, `lip install`, `lip update`, and `lip uninstall`.

```sh
lip uninstall LegacyMoney --dry-run
```

A dry run does everything the real command does up to the point where it would change something. It reads the workspace, checks the network for versions, chooses the packages, and verifies that their files can be placed. Then it shows you the plan and stops:

```text
Dry run: would uninstall LegacyMoney <version> (<n> files)
Dry run: nothing was changed.
```

What a dry run promises:

- **It changes nothing.** It does not create, change, or delete any file in the workspace or configuration. The exceptions are the cache, where it stores what it downloads so that the real command does not download it again, and a failure report when the dry run itself fails.
- **It runs nothing.** It runs no program from a package and installs nothing on your system.
- **It asks nothing.** Where the real command would prompt you, such as for the Minecraft EULA or before a setup uninstalls mods, the dry run notes that it would ask.
- **It does not wait for other commands.** It takes no lock, so it works while another lip command is changing the workspace.
- **It still needs the network**, and may take as long as the real command up to that point.

A dry run that succeeds does not prove that the real command will: the network, the disk, or the workspace may change in between. A dry run that fails tells you why the real command would fail.

If an earlier command was interrupted, a dry run tells you so and plans with the workspace as it is. See [After a crash or a power cut](troubleshooting.md#after-a-crash-or-a-power-cut).

The interface runs a dry run for you before each change: the plan it shows before you choose Apply is this plan.

## When a command fails or you cancel

A command that modifies the workspace does all of its work or none of it.

- **It fails before it changes anything** when the problem can be detected in advance: a nonexistent package, incompatible versions, a failed download, or a file owned by another package. The workspace remains untouched.
- **It fails in the middle**, for example when a file cannot be written. lip then undoes every change it made, leaving the workspace as it was before the command.
- **You press Ctrl+C.** If lip is still preparing, it stops immediately. If it is modifying the workspace, it cancels the operation, undoes its changes, and outputs `Cancelled. Any changes to the workspace were undone.` A second Ctrl+C exits lip immediately, and the next command cleans up.

One thing cannot be undone: any actions already taken by programs that a package runs during installation.

After a failure, lip explains what went wrong and how to fix it, and saves a failure report. See [Troubleshooting](troubleshooting.md).

## Next

- [How lip works](../concepts/how_lip_works.md): what happens inside an operation.
- [Internals](../concepts/internals.md): how lip finds versions and chooses between them.
- [Publish your mod with lip](https://levimc.org/tutorials/develop/publish-a-package/): make a package of your own.
