# Install links

This page explains `levimc://` links: what they contain, what `lip` does when you open one, and how your system knows that `lip` handles them. You can use them by clicking an **Install with lip** button on [Resources on levimc.org](https://levimc.org/mods/), or by placing a link on your own page.

For the normative specification, see the [lip-uri(7)](https://github.com/LiteLDev/lip/blob/main/prot/lip-uri.7.scd) protocol page.

## The link

```
levimc://install/<module path>[?version=<version>][&variant=<variant>][&side=<side>]
lip --uri <link>
lip --open <file>
```

For example, this link installs version 0.26.1 of the `headless` variant of PLand:

```
levimc://install/github.com/IceBlcokMC/PLand?version=0.26.1&variant=headless&side=server
```

| Part | What it is |
| --- | --- |
| `install` | The only valid action. Case-insensitive. |
| `<module path>` | The package repository, with its case preserved, such as `github.com/LiteLDev/LegacyMoney`. It is never a URL, a local path, or a short name: `levimc://install/LeviLamina` is not a valid link. The host, `github.com`, must be lowercase. |
| `version` | A SemVer version without a leading `v`, such as `0.26.1`. If omitted, the newest version is used. Branches, tags, and commits are not allowed. |
| `variant` | The package variant. If omitted, the default variant is used. |
| `side` | The side of the game the package is for: `server` (`lip`) or `client` (LeviLauncher). Case-sensitive. If omitted, the side of the program that opens the link, for `lip` the server. |

Percent-encoded characters (`%2F`) are decoded, while `+` remains `+`. Any fragment (`#…`) or unknown parameter is ignored. A link is invalid if it exceeds 2048 characters, contains characters not allowed in a URI, specifies a different action, repeats `version`, `variant`, or `side`, has a `side` other than `server` or `client`, or has a module path, version, or variant that `lip install` would reject.

A link corresponds to the `<module path>[#<variant>][@<version>]` package argument of [`lip install`](commands/install.md): the example above is equivalent to `lip install github.com/IceBlcokMC/PLand#headless@0.26.1`.

LeviLauncher and LeviLauncher for Android read the same links. Resources on levimc.org gives each mod a link per side it runs on: **Install with lip** (`side=server`) and **Install with LeviLauncher** (`side=client`). Links of the older `lip://` scheme are no longer valid.

## Opening a link

Opening a link only launches the interface. It installs nothing until you confirm, and you choose where to install the package.

`lip --uri <link>` opens the [interface](interface.md), with these differences from running `lip` alone:

1. If the link is invalid, or if standard input or standard output is not a terminal, `lip` writes a message to standard error and exits with a non-zero code. On Windows, if `lip` is running in its own console, it waits for a key press first so you can read the message.
2. The folder where `lip` was started is not added to the workspace list. Instead, the last workspace in the list is selected, or none if the list is empty.
3. Before anything else, the **Install from a link** dialog asks whether to install the package. It shows the package, its details from [Resources](../interface/get_mods.md) (**Name**, **Author**, **Version**, **Variant**, **Needs**), and the workspace it will be installed **Into**, which you can change directly in the dialog.
4. If Resources does not list the package or cannot be read, the dialog warns you and defaults to the option that installs nothing. It also warns you if Resources does not list the requested version. You can still install the package, just as `lip install` would.
5. **Install…** runs `lip install` for the package in the selected workspace: you review the plan and choose **Apply** or **Cancel**, just as with any other operation in the interface ([Preview, then Apply](../interface/tour.md#preview-then-apply)). If the workspace has no game yet, the interface offers to set up its server instead, unless Resources lists the package as a modpack: then `lip install` runs all the same, sets up the workspace, and asks you to accept the license of the game. If no workspace is selected, **Choose folder…** lets you pick one.
6. If you decline, nothing is installed and the interface continues normally.

If the link names the side `client`, `lip --uri` does none of the above: it hands the link to LeviLauncher (`LeviLauncher --uri <link>`), which it looks for on `PATH`, then where LeviLauncher's installer puts it, and exits. If it cannot find LeviLauncher, it says the link is for the client, points you to [LeviLauncher](https://levimc.org/LeviLauncher/), and exits with a non-zero code.

`--uri` is recognized as an option only when it is the first of two arguments. `lip --uri` exits with the same status as the interface, or with a non-zero code in the cases described in step 1.

## Opening a file

`lip --open <file>` opens a local file in the interface (such as when you open a `.mcmodpack`, `.mcmod`, `.mcpack`, `.mcaddon`, or `.mcworld` file from your file manager):

1. If `<file>` does not name a regular file, or if standard input or standard output is not a terminal, `lip` writes a message to standard error and exits with a non-zero code (waiting for a key press on Windows when running in its own console).
2. As with `lip --uri`, the starting folder is not added to the workspace list; the last workspace in the list is selected (or none if empty).
3. If the file name ends with `.mcmodpack` (case-insensitive), the interface starts adding a new workspace from that modpack—you only choose the target folder.
4. Otherwise (for `.mcmod`, `.mcpack`, `.mcaddon`, `.mcworld`, or other package files), the **Install from a file** dialog shows the file path and the selected workspace (which you can change) and asks whether to install it. Confirming runs `lip install <path>` in that workspace (or offers to set up the server first if the workspace has no game).

`--open` is recognized as an option only when it is the first of two arguments, and exits with the same status as `lip --uri`.

## Registration

The `lip` Windows Installer package (the `.msi`; see [Install lip](../install.md)) registers the `levimc` scheme during installation—either for the current user or for all users, matching the installation scope of `lip` itself. It writes these keys under `Software\Classes\levimc` in `HKEY_CURRENT_USER` or `HKEY_LOCAL_MACHINE`, and removes the `Software\Classes\lip` key that earlier versions wrote:

| Key | Value | Data |
| --- | --- | --- |
| `Software\Classes\levimc` | (default) | `URL:levimc` |
| `Software\Classes\levimc` | `URL Protocol` | the empty string |
| `Software\Classes\levimc\DefaultIcon` | (default) | `"<directory>lip.exe",0` |
| `Software\Classes\levimc\shell\open\command` | (default) | `"<directory>lip.exe" --uri "%1"` |

It also registers `lip` as a program that opens `.mcmodpack`, `.mcmod`, `.mcpack`, `.mcaddon`, and `.mcworld` files under `Software\Classes\.<ext>\OpenWithProgids` (`lip.<ext>`) and `Software\Classes\lip.<ext>\shell\open\command` (`"<directory>lip.exe" --open "%1"`), matching the extensions LeviLauncher opens.

`<directory>` is the installation directory, including a trailing path separator. When you open a link or file, Windows starts `lip` in its own console. Uninstalling `lip` removes its registry keys (leaving `Software\Classes\.<ext>` keys in place for other programs).

LeviLauncher registers the same scheme. Whichever of the two was installed last opens every link, and hands those of the other side to the other program.

On Linux, `install.sh` registers the `levimc` scheme with a desktop entry (it registers no file types). On macOS it registers none: run `lip --uri '<link>'` or `lip --open '<file>'` in a terminal, or run `lip install` with the package argument.

## When nothing happens

If clicking an **Install with lip** button in your browser does nothing, `lip` is either not installed, was installed without the `.msi` (or, on Linux, `install.sh`), or is an older version that does not support `levimc://` links. [Install lip](../install.md) using the `.msi`, or copy the `lip install` command from the mod's page and run it in your server folder.

## See also

- [Interface](interface.md)
- [Command line](cli.md)
- [lip install](commands/install.md)
- [Resources](../interface/get_mods.md)
