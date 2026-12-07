# Run a server from a modpack

By the end of this tutorial, you will have a Minecraft Bedrock Dedicated Server set up from a modpack in an empty folder, with `lip` installing the game, LeviLamina, and every mod, pack, world, and configuration file the modpack brings. You will also learn how to start, stop, and update the server, and how to export an existing server as a modpack ZIP to copy or move it to another machine.

::: warning lip 0.47.0 or later needed
Modpacks that carry their own worlds, packs, and configuration files require `lip` 0.47.0 or later.
:::

## What you need

- `lip` 0.47.0 or later installed: see [Install lip](https://levimc.org/lip/install.html). `lip -v` must print a version.
- Windows 10, Windows 11, or Windows Server 2019 or later; or Linux on x64 or macOS, where `lip` runs the Windows server through its own copy of Wine.
- A server modpack: a package ID from the [Marketplace](https://levimc.org/mods/), an `https://` URL to a modpack ZIP archive, or a local modpack ZIP file or directory (for example, one made with `lip pkg export` or written by hand; see [Make a modpack](../develop/make-a-modpack.md)).
- An internet connection.

## 1. Make an empty folder for the server

Every `lip` command operates on the current folder, which `lip` calls the **workspace**. Create a new, empty folder for the modpack server and change into it:

::: code-group

```powershell [Windows]
mkdir D:\servers\modpack
cd D:\servers\modpack
```

```bash [Linux and macOS]
mkdir -p ~/servers/modpack
cd ~/servers/modpack
```

:::

Start in an empty folder so nothing conflicts with the game version, loader, mods, or files that the modpack installs.

## 2. Find a modpack and preview the install

A server modpack is a `lip` package whose `deps` include `"@modpack" = "*"` and `github.com/LiteLDev/bds`, and optionally `github.com/LiteLDev/LeviLamina`. You can get one from:

- The [Marketplace](https://levimc.org/mods/): filter by **Category** → **Modpacks**, open a server modpack's page, and copy its package ID (such as `github.com/user/repo` or `github.com/user/repo@1.0.0`).
- A local modpack ZIP file (or directory) on your machine, such as one made with `lip pkg export` or written by hand (see [Make a modpack](../develop/make-a-modpack.md)).
- An `https://` URL pointing to a modpack ZIP archive.

Before making any changes, run a dry run with `--dry-run` (or `-n`) to see what `lip` will install:

::: code-group

```powershell [Windows]
# From the Marketplace or a Git repository
lip install github.com/user/modpack --dry-run

# Or from a local modpack ZIP file
lip install C:\Downloads\my-server-1.0.0.zip --dry-run
```

```bash [Linux and macOS]
# From the Marketplace or a Git repository
lip install github.com/user/modpack --dry-run

# Or from a local modpack ZIP file
lip install ./my-server-1.0.0.zip --dry-run
```

:::

You should see dry-run messages listing the packages that would be installed—including `github.com/LiteLDev/bds`, `github.com/LiteLDev/LeviLamina` (if the modpack depends on it), the modpack itself, and its dependencies—without changing any files in your folder.

![A terminal after "lip install ./my-server-1.0.0.zip --dry-run": lip picks game 1.26.60 (windows) with LeviLamina 26.60.13, lists bds 1.26.60, LeviLamina 26.60.13, the mods and the modpack github.com/steve-example/my-server 1.0.0, and ends with "Dry run: nothing was changed."](./images/en/use-a-modpack-01-dry-run.svg)

If the dry run fails, nothing is changed. Common reasons:

- **No entry for `server` and `win-x64`**: the package does not support servers (for example, it is a client-only modpack).
- **Missing `github.com/LiteLDev/bds` dependency, or unsupported `bds` variant**: a server modpack must depend on `github.com/LiteLDev/bds` (with no variant, `#windows`, or `#linux`).
- **No matching LeviLamina and game version**: no version of LeviLamina in the modpack's range supports a game version in its range. Check the modpack's page for a newer version or report the issue to its author.
- **Conflicting packages**: two mods share the same mod name, or you passed more than one modpack (or a modpack together with `bds` or `LeviLamina`) in the same command.

## 3. Install the modpack

Run the same command without `--dry-run`, replacing `<modpack>` with your package ID, ZIP path, or `https://` URL:

```bash
lip install <modpack>
```

1. Because the package is a modpack, `lip install` runs as `lip setup`:
   - It chooses the `linux` server build if the modpack depends on `github.com/LiteLDev/bds#linux`, or the `windows` build if it depends on `github.com/LiteLDev/bds` (or `bds#windows`).
   - If the modpack depends on LeviLamina, `lip` selects the highest LeviLamina within the modpack's range that supports a game version in its range, along with the highest such game version. If the modpack does not depend on LeviLamina, `lip` installs no loader and the highest game version in the modpack's range.
2. `lip` displays the Minecraft End User License Agreement and the Microsoft Privacy Policy and asks you to accept them. Read them, then type `yes` and press `Enter`. Any other answer cancels the command without making any changes.
3. Wait for the downloads to finish. On the first run, `lip` may also download the Visual C++ runtime on Windows (for your user only, with no administrator prompt), or its own Wine on Linux and macOS.
4. `lip` installs the game, LeviLamina (if required), the modpack's mods, and any bundled content:
   - Bedrock packs are placed in `behavior_packs/` and `resource_packs/` and activated in `world_behavior_packs.json` and `world_resource_packs.json` for the world in `server.properties` (`level-name`, defaulting to `Bedrock level`) and for each world the modpack installs.
   - Bundled worlds are written to `worlds/<world name>/` only when that directory does not exist yet.
   - Bundled mod configuration files override the default files of mods the modpack depends on.

When the installation finishes, run `lip list` to verify that the modpack, the game, LeviLamina (if included), and the modpack's dependencies are listed. If an installation fails partway through, `lip` undoes its file changes and exits with a non-zero status; check the error message or [Troubleshooting](https://levimc.org/lip/guides/troubleshooting.html).

::: details In a script or a container
In non-interactive environments, `lip` cannot prompt for input, so the command fails unless you accept the license on the command line:

```bash
lip install <modpack> --accept-eula
```

On a Mac with Apple silicon where Rosetta 2 is not installed yet, `lip` also needs to install Rosetta 2, which accepts its license. Add `--accept-rosetta-license` if you accept that license too:

```bash
lip install <modpack> --accept-eula --accept-rosetta-license
```
:::

## 4. Start and stop the server

1. Start the server from your workspace folder:

   ```bash
   lip run
   ```

   Wait for the line `Server started.` If the modpack includes LeviLamina, `[LeviLamina]` lines show the loader starting and loading each mod (`Loading <mod>` and `<mod> loaded`, followed by a total such as `5 mod(s) loaded`).

   If a mod fails to load, the output explains why. Error codes such as 126 and 127 are covered in [LeviLamina troubleshooting](https://levimc.org/faq/server/levilamina/errors/).

2. Test the server console by typing a command without a leading `/`:

   ```text
   list
   ```

   You should see `There are 0/10 players online:`.

3. Stop the server by pressing `Ctrl+C`. `lip` sends `stop` to the server, the server saves the world and exits, and then `lip` exits. If the server does not exit, press `Ctrl+C` again at least 10 seconds after the first: `lip` then ends the server at once, without letting it save. A second `Ctrl+C` within those 10 seconds only makes `lip` say that it is waiting.

Closing the terminal window also stops a server started with a plain `lip run`.

::: tip Keep the server running after you close the terminal
Start it as a managed background server with `lip run --managed --detach`, and reattach later from the same folder with `lip run --managed`. Closing the terminal leaves a managed server running; `Ctrl+C` stops it. To restart automatically 5 seconds after a crash, run `lip config set restart on-failure --workspace`. See [A server from the command line](./command-line.md) for details.
:::

## 5. Update the modpack

When a modpack installed from a repository publishes a new version, stop the server first, then preview the update:

```bash
lip update --dry-run
```

If the plan looks right, apply it:

```bash
lip update
```

You can also target just the modpack with `lip update <modpack>`.

Unlike updating individual mods—which never changes the game or LeviLamina—updating a modpack **can** update the game and LeviLamina to match the new version of the modpack. If the update fails, `lip` undoes the changes and leaves your previous setup intact.

## 6. Copy or move a server with `lip pkg export`

You can turn any existing `lip` server workspace into a modpack ZIP archive with `lip pkg export`, then install that ZIP in a new folder or on another machine. The archive pins the game, LeviLamina, and every remote package by exact version without bundling game files, and packs your worlds, behavior and resource packs, bundled mods, and mod configuration files (`.json` and `.toml` files under `mods/<mod>/config/`, plus `mods/<mod>/config.json` and `mods/<mod>/config.toml`).

1. Stop the server on the old machine and open a terminal in its workspace folder.

2. Preview what will be exported without writing a file:

   ```bash
   lip pkg export --dry-run
   ```

   `lip` prints every pinned package with its version, along with each pack, world, bundled mod, bundled file, and configuration file it would include.

3. Export the modpack ZIP:

   ```bash
   lip pkg export
   ```

   By default, `lip` creates `<name>-<version>.zip` in the current folder (using the folder name and version `1.0.0`). To choose the output path, set custom metadata, or leave world saves out, pass options:

   ```bash
   lip pkg export ../survival-2.0.0.zip --id github.com/example/survival --version 2.0.0 --name "Survival" --no-worlds
   ```

   If `lip pkg export` fails, no file is written. Check that the target ZIP file does not already exist, that the folder is a `server` workspace with the game installed, and that no interrupted operation left a `.lip/journal` file (run any workspace operation first to recover it).

4. Copy the ZIP file to the new machine, create an empty folder there, and install it:

   ::: code-group

   ```powershell [Windows]
   mkdir D:\servers\new-server
   cd D:\servers\new-server
   lip install C:\path\to\my-server-1.0.0.zip
   ```

   ```bash [Linux and macOS]
   mkdir -p ~/servers/new-server
   cd ~/servers/new-server
   lip install /path/to/my-server-1.0.0.zip
   ```

   :::

   Accept the EULA when prompted (or pass `--accept-eula`). `lip` recreates the server with the same game, LeviLamina, pinned packages, packs, worlds (unless exported with `--no-worlds`), bundled mods, and configuration files.

## What you have now

- A server workspace set up from a modpack, with the game, LeviLamina (if required), mods, packs, worlds, and config files installed in one step.
- Commands to preview (`--dry-run`), run (`lip run`), update (`lip update`), and export (`lip pkg export`) your modpack server.

## Next steps

- Let other players connect: [Let friends join your server](./let-friends-join.md).
- Add, update, or remove individual mods on top of your server: [Install mods on your server](./install-mods.md).
- Build and publish your own modpack: [Make a modpack](../develop/make-a-modpack.md).
- Learn more `lip` server commands and options: [`lip setup`](https://levimc.org/lip/reference/commands/setup.html), [`lip run`](https://levimc.org/lip/reference/commands/run.html), and [Managing packages](https://levimc.org/lip/guides/managing_packages.html).
