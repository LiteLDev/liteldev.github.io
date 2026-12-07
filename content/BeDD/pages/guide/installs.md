# Installs and clones

To install Be.D.D., see the [Install](/install) page. To set up the first game on a PC, see the tutorial [Drive the game client with Be.D.D.](https://levimc.org/tutorials/automate/bedd/). This page covers what comes after: upgrades, CI, instances, clones, and folders.

## Upgrading

Run the newer installer; it closes any open manager window and its games. Each `launch` then installs the clone's mod if it is missing, or replaces it (keeping `config.json`) if it differs from its source:

- default, for a clone of the game line `<line>` (such as `1.26.40`): `BEDD_MOD_DIR` (its `versions\<line>\BeDD` or `<line>\BeDD` when one holds a build, otherwise the folder itself); otherwise `mod\versions\<line>\BeDD` next to `BeDD.exe`, then `mod\BeDD` (default line only); otherwise, in the checkout containing the current folder, `bin\versions\<line>\BeDD`, then `bin\BeDD` (default line only). With none of them, it fails with `ERR_MOD_SOURCE` ([Other game versions](#other-game-versions));
- after `mod install <instance> --from <dir>`: that folder (pinned in `mods\BeDD\source.pin`); if it no longer contains a build, `launch` warns and leaves the mod alone. Running `mod install` without `--from` removes the pin.

The mod is not replaced when you pass `launch --keep-mod`, or while a game in that clone is running.

## Uninstalling

Uninstalling **BeDD** from Settings > Apps > Installed apps removes the app, its Start menu entry, and its `PATH` entry. To also remove `%LOCALAPPDATA%\BeDD` (clones, worlds, and logs), run `BeDD.exe instance remove --slot N --yes` for each clone, then delete the folder.

## Let the harness fetch it

`BEDD_DIR` points to an unpacked copy. Pin a version in CI (`releases/download/v<version>/...`).

```powershell
curl.exe -L -o "$env:TEMP\bedd.zip" https://github.com/LiteLDev/BeDD/releases/latest/download/bedd-windows-x64.zip
mkdir "$env:LOCALAPPDATA\BeDD\app" -Force; tar.exe -xf "$env:TEMP\bedd.zip" -C "$env:LOCALAPPDATA\BeDD\app"
```

## Which instance

`BeDD.exe` picks the **base** from `LeviLauncher.exe instance list --json`. It never writes to or starts this instance. A base is usable when it is a GDK release build of a [supported game line](#other-game-versions) with that line's LeviLamina (for example, 26.60.x for 1.26.60) and its folder exists. In this order:

1. the named base: `--base <name>` (`launch`, `instance clone`), otherwise `BEDD_INSTANCE`; it must be usable;
2. LeviLauncher's default instance, if it is usable for the line `--mc-version` asks for (or for any supported line when none is asked for);
3. without `--mc-version`, the first usable instance of the default line;
4. the first usable instance (of the `--mc-version` line, if given).

| Override | |
|---|---|
| `BEDD_LEVILAUNCHER` | the `LeviLauncher.exe` to query (default: on `PATH`, otherwise installed, otherwise the one in `tools`) |
| `BEDD_INSTANCE` / `--base <name>` | the base instance, when several usable instances exist |
| `--mc-version <ver>` | the game line, for example `1.26.40` or `26.40` (`launch`, `instance list`, `instance clone`; `instance show`, `refresh`, and `remove` with `--slot`) |

## Clones

Every game runs in a clone named `<gameVersion>-<slot>` (for example, `1.26.60.05-2`, including slot 1) with its own `mods\`, logs, worlds, and options. Game files are hardlinked to the base.

```powershell
BeDD.exe instance list                      # clones and their LeviLauncher bases
BeDD.exe instance list --bases --all        # the LeviLauncher instances, and why one cannot be cloned
BeDD.exe instance show 1.26.60.05-2         # folder, base, game/loader version, mod, running games, status
BeDD.exe instance clone --slot 2            # make or update
BeDD.exe instance refresh 1.26.60.05-2      # re-link after the base changed
BeDD.exe instance path 1.26.60.05-2         # its folder
BeDD.exe instance remove 1.26.60.05-2       # delete (never the base)
```

`launch --slot N` creates the clone if it is missing and refreshes it if the base has changed. Clones of different game lines can share a slot number, since each is named after its game version; without `--mc-version`, a slot means its clone of the default line first. Naming a clone of another game line than `--mc-version` fails with `ERR_VERSION_MISMATCH`. Hardlinks require a single volume: if `%LOCALAPPDATA%\LeviLauncher\Instances` and `instances` are on different drives, each clone becomes a full copy (taking gigabytes and minutes). To avoid this, set `BEDD_INSTANCES_DIR` to a path on the base's volume.

## Other game versions

The release's mods (`mod\BeDD`, `mod\BeDD-server`) are built for the **default** game line (`game` in the output of `BeDD.exe version`, which also lists the supported lines). Be.D.D. also supports these game lines, each with its own LeviLamina version; for them, build the mods from source:

| Game line | LeviLamina |
|---|---|
| 1.26.60 (default) | 26.60.7 |
| 1.26.51 | 26.51.9 |
| 1.26.40 | 26.40.5 |
| 1.26.32 | 26.32.2 |
| 1.26.20 | 26.20.7 |
| 1.26.10 | 26.10.14 |

1. In a checkout of [BeDD](https://github.com/LiteLDev/BeDD), run `xmake f -y --mc_version=26.40 && xmake -y` (add `--target_type=server` for the server mod; [Building](https://github.com/LiteLDev/BeDD/blob/main/CONTRIBUTING.md#building)). The build lands in `bin\versions\1.26.40\BeDD` (and `BeDD-server`).
2. Copy that folder to `mod\versions\1.26.40\` next to `BeDD.exe`, or run `BeDD.exe` from inside the checkout.
3. Name the line: `BeDD.exe launch --slot 2 --mc-version 1.26.40` (also `instance clone`, `server init`). The base must be a 1.26.40 instance with LeviLamina 26.40.x.

A line without a build of the mod fails with `ERR_MOD_SOURCE` ("found no build of the BeDD mod for Minecraft 1.26.40"), with the `xmake` command as its hint. Some ops depend on the line: before 1.26.51, setting `renderDistance` answers `unavailable` and `action swing` ignores `hand`; on 1.26.20 builds, `world` and `settings` have no `renderDistance` ([bedboo ops](/reference/websocket#bedboo-ops)).

## Folders

`%LOCALAPPDATA%\BeDD` (use `BEDD_HOME` to move it):

| | |
|---|---|
| `instances` | clones (`BEDD_INSTANCES_DIR`) |
| `run` | `<pid>.json` per running game or server: URL and token ([Which game](/guide/usage#which-game)) |
| `locks` | slot and signaling locks |
| `servers` | dedicated servers ([client + server](/guide/modes); `BEDD_SERVERS_DIR`) |
| `tools` | downloaded LeviLauncher and lip |
| `sdk` | the Android SDK `BeDD.exe` installs ([Android](/guide/android)) |
| `avd` | Android virtual devices (`BEDD_ANDROID_AVD_HOME`) |
| `logs` | the app's logs (`manager.log`, …) |
