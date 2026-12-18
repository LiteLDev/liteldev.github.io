# Workspace

lip starts on the Workspace page, the first page of the sidebar. After reading this page, you will be able to see what each of your server folders holds, switch between them, add a folder or create a new one, set up a new workspace from a modpack, remove a folder from the list, and answer the question that lip asks when it cannot reach GitHub.

If the keys or the parts of the screen are new to you, read [A tour of the interface](./tour.md) first.

## What a workspace is

A **workspace** is a folder that holds one server: the game, LeviLamina, the mods, the worlds, and lip's own records in `.lip/`. Every page of the interface works on one workspace at a time—the **selected workspace**, named in the top line.

lip keeps a list of the workspaces you have used, and preserves it between runs. When you start `lip`, it adds the current folder to the end of the list (if it is not already there) and selects it. Opening an [install link](../reference/links.md) works differently: it adds no folder and selects the last workspace on the list.

Selecting a workspace does not install anything in it; only [importing a modpack](#import-a-modpack) does. Use the [Server](server.md) page to set up the server in the selected workspace, or to change its game or loader version later.

## The parts of the page

![The Workspace page of a server that runs. Numbers mark the row "Add folder…" at the top of the workspace list, and the details of the workspace with the focus.](/screenshots/en/workspace-02-survival.svg)

1. **Add folder…** adds an existing folder to the list, or creates and adds a new one. Below it, **Import modpack…** sets up a new workspace from a modpack.
2. **Details** shows what the workspace with the focus holds.

The left pane, **Workspace list**, has the rows **Add folder…** and **Import modpack…**, and below them every workspace on the list. The right pane, **Details**, describes the row that has the focus. When lip starts, the focus is in the list, on the selected workspace.

| Key | Does |
| --- | --- |
| `↑` `↓` | Move through the list. `↑` on the first workspace moves to **Import modpack…**, and then to **Add folder…**. |
| `Enter` | On **Add folder…**, [adds a folder](#add-a-folder). On **Import modpack…**, [imports a modpack](#import-a-modpack). On another workspace, opens its actions. On the selected workspace, does nothing. |
| `Tab` | Moves from the list to the details, and from the details to the sidebar. `Shift+Tab` goes back. |
| `→` `←` | `→` moves from the list to the details, and `←` moves back. `←` in the list goes to the sidebar. |
| `Esc` | Returns to the sidebar. |

### In a new folder

When you start lip in an empty folder, the list holds that folder, and the details say that it has no server yet.

![The Workspace page of an empty folder. Numbers mark the name of the page, the selected workspace, "Not installed" in the details, and the keys in the bottom line.](/screenshots/en/workspace-01-empty.svg)

1. The page that is shown. The sidebar on the left lists every page.
2. The selected workspace, marked with `●`. Every page works on it.
3. What the folder holds: no game, so no server yet.
4. The keys that work right now.

To set up a server in this folder, go to the [Server](server.md#set-up-the-server) page and choose **Set up server…**. [Your first server](https://levimc.org/tutorials/server/first-server/) walks through every step. To put the server in another folder instead, [add that folder](#add-a-folder) first.

## The workspace list

Each row of the list is a folder. Long paths are trimmed at the start so the end stays visible. Marks at the start and at the end of a row show its state.

![The workspace list with three folders. The first has a dot, the second is marked "server running" and the third "missing". The details describe the first folder.](/screenshots/en/workspaces-03-marks.svg)

1. `●`: the selected workspace.
2. **server running**: this workspace's server is running, regardless of who started it.
3. **missing**: the folder was deleted, moved, or renamed. lip can only remove it from the list.
4. The details of the workspace with the focus.

Pressing `Enter` on a workspace other than the selected one opens its actions. The available actions depend on the workspace:

| Action | Offered for | Does |
| --- | --- | --- |
| **Switch** | Every workspace except missing ones. | [Selects the workspace](#switch-to-another-workspace). |
| **Remove from list** | Every workspace. | [Removes it from the list](#remove-a-workspace-from-the-list) without changing any files. |

## Details

The details describe the workspace that has the focus in the list, whichever one is selected. Move through the list to see what each of your servers holds without switching to it.

![The focus is on D:\servers\creative, which is not the selected workspace. The details show its game version and LeviLamina version.](/screenshots/en/workspace-03-other.svg)

1. The workspace with the focus. `Enter` offers to switch to it.
2. What it holds. The selected workspace stays the same.

| Row | Shows |
| --- | --- |
| Path | The full path of the folder. |
| Game | The version of the Minecraft server and its build, Windows or Linux, or "Not installed". |
| Loader | LeviLamina and its version, or "None". Mods require the loader. |
| Mods | How many mods you have installed yourself. |
| Dependencies | How many mods were installed because your mods need them. |
| Server | The state of the server, as the [Server](server.md#every-state-of-the-server) page shows it: "Stopped", or `●` and "Running" followed by how long it has been running. It shows "Starting", "Stopping" and "Restarting" as the Server page does, and "Exited with code" after the server ended. A server that another lip runs shows only "Running". |
| Auto restart | "On" or "Off": whether lip restarts this server after a crash. See [Auto restart](server.md#auto-restart). |
| World | `level-name` in the server's `server.properties`. |
| Game mode | `gamemode` in `server.properties`. |
| Port | `server-port` in `server.properties`. |
| lip.toml | "Present" when the folder has a `lip.toml`, which makes it a package (see [Develop Tools](tools.md)), "Absent" otherwise. |

While lip reads a workspace, its rows show `…`. A row of `server.properties` shows `—` when the folder has no such file or the file has no such setting. lip reads the workspace with the focus again every few seconds, so the details follow changes made by a command or by another interface.

Some workspaces have shorter details:

- A folder without a server shows "Not installed", and below the rows **No server yet: the Server page sets one up.**

  ![The focus is on D:\servers\skyblock, whose details say "Not installed".](/screenshots/en/workspace-04-no-server.svg)

- A missing folder shows its path and **This folder no longer exists.**
- When lip cannot read what the folder holds, the details say **Cannot be read**, followed by why, and the state of the server.

To read the details in full, press `Tab` or `→`. When they do not fit, the bottom line shows the keys that scroll them.

![The Details pane has the focus. The bottom line says "Tab Next" and "Esc Back".](/screenshots/en/workspace-05-details.svg)

## Switch to another workspace

1. Move to the workspace and press `Enter`.

   ![The menu of the folder creative with two rows: "Switch" and "Remove from list".](/screenshots/en/workspaces-02-menu.svg)

2. Press `Enter` on **Switch**.

   ![After switching: the top line names D:\servers\creative, the dot is now on creative in the list, and a message at the right of the bottom line names it too.](/screenshots/en/workspaces-09-switched.svg)

   1. The top line names the new workspace. Every page now shows its server, mods, and configuration.
   2. The message disappears after a few seconds.

Switching does not stop anything. A server running in the workspace you left keeps running, and the list marks it **server running**.

If the [Config](config.md) page or the `lip.toml` editor of the [Develop Tools](tools.md) page has unsaved changes, lip asks what to do with them before switching.

## Add a folder

Use this to add a server that lip does not list yet—such as one you set up with the commands or copied from another computer—or to pick a new folder for setting up a server. lip accepts any folder, whether or not it already contains a server.

1. Move to **Add folder…** and press `Enter`.

   ![The row "Add folder…" is highlighted. The details say "Adds a folder to the list, or a new one that it creates. The Server page sets it up."](/screenshots/en/workspaces-10-add-row.svg)

2. The folder browser opens in the selected workspace. Navigate to the server's folder: `←` goes up one level, `↑` and `↓` move through the list, and `Enter` or `→` opens a folder.

   ![The folder browser, titled "Add folder", shows D:\servers with the folders creative, lobby, skyblock and survival; lobby is selected.](/screenshots/en/workspaces-11-browse.svg)

   1. The folder currently shown in the list. You can also type or paste a path here.
   2. A subfolder inside it; press `Enter` or `→` to open it.

   For a new server, go to where you want to put it, choose **New folder…**, and type a name. lip creates the folder inside the current one and opens it.

3. When the browser shows the folder you want, press `Tab` to reach the buttons, then press `Enter` on **Select this folder**.

   ![The browser shows D:\servers\lobby with its folders behavior_packs, mods, resource_packs and worlds. The button "Select this folder" is marked.](/screenshots/en/workspaces-12-select-folder.svg)

4. lip adds the folder to the end of the list and selects it, and the focus moves to it.

   ![The Workspace page after adding D:\servers\lobby: it is the last row of the list, with the dot, the top line names it, and the bottom line ends with "Workspace: D:\servers\lobby".](/screenshots/en/workspaces-13-added.svg)

lip does not inspect the folder's contents; you can add any existing folder. If a folder is already on the list, lip selects it instead of adding it twice. For full details on using the browser, see [The folder and file browser](tour.md#the-folder-and-file-browser).

If the folder has no server yet, it is now the selected workspace. To install a server in it, go to the [Server](server.md#set-up-the-server) page and choose **Set up server…**.

## Import a modpack

A modpack is a `.mcmodpack` (or `.zip`) file that names a game, a loader and mods, and may hold worlds, packs and configuration files: one made by [Export modpack…](tools.md#export-modpack) or [`lip pkg export`](../reference/commands/pkg_export.md), for example. **Import modpack…** sets up a new workspace from one.

1. Move to **Import modpack…** and press `Enter`.

   ![The row "Import modpack…", below "Add folder…", is highlighted. The details say "Sets up a new workspace in an empty folder from a modpack file."](/screenshots/en/workspaces-19-import-row.svg)

2. The file browser **Import modpack** lists the folders, `.mcmodpack` files, and `.zip` files. Choose the modpack and press `Enter`.
3. The folder browser **Workspace folder** asks where to put the workspace: a folder that is empty, or a new one. **New folder…** names a folder that lip creates once you choose it, and **Select this folder** chooses the folder shown. A folder that is not empty is refused with **The folder is not empty**, and the browser opens again; `Esc` goes back to the choice of the modpack.

   ![The browser "Workspace folder" shows D:\servers with the folders creative, skyblock and survival. The button "New folder…" is marked.](/screenshots/en/workspaces-20-import-folder.svg)

4. lip adds the folder to the end of the list and selects it, then runs `lip install` of the modpack in it, in an operation named **Import** and the file name. Review the plan, which sets up the server and installs the mods, choose **Apply**, and accept the license of the game ([Preview, then Apply](tour.md#preview-then-apply)).

The folder stays on the list whether or not you apply the plan, and whether or not the install succeeds; if you cancel, the bottom line says **The folder stays in the workspace list.** To install the modpack in it later, run `lip install` with the path of the file in that folder.

## Remove a workspace from the list

Removing a workspace only takes it off the list. **No file is deleted**: the server stays on your disk, and you can add its folder again later.

1. Move to the workspace and press `Enter`. For a missing folder, **Remove from list** is the only action.

   ![The menu of the missing folder skyblock with one row, "Remove from list". The details say "This folder no longer exists."](/screenshots/en/workspaces-06-menu-missing.svg)

2. Press `Enter` on **Remove from list**. lip asks for confirmation first.

   ![The dialog of skyblock asks "Remove it from the list? No file is deleted." with the buttons "Remove from list" and "Cancel".](/screenshots/en/workspaces-07-remove.svg)

3. Press `Enter` on **Remove from list** again.

   ![The list without skyblock. The bottom line ends with "Removed from the list."](/screenshots/en/workspaces-08-removed.svg)

You cannot remove the selected workspace: pressing `Enter` on it does nothing. Switch to another workspace first.

## While a server runs

A running server does not prevent you from using the list:

- The list marks the workspace **server running**, and its details show `●` and "Running".
- **Switch** and **Remove from list** work as usual, and neither stops the server.

![The menu of the folder creative, whose server runs: "Switch" and "Remove from list". The details of creative show "Running".](/screenshots/en/workspaces-05-menu-running.svg)

To stop a server, switch to its workspace and use the [Server](server.md) page. [The interface reference](../reference/interface.md#while-the-server-runs) describes how each page behaves while a server is running.

## Narrow terminals

When the page has fewer than 72 columns, it shows only the pane that has the focus. Below the list, two lines describe the row with the focus: its full path, and one sentence such as **The selected workspace.**, **Its server is running.** or **This folder no longer exists.**

![A terminal of 60 columns. The page shows only the list, and below it the path D:\servers\survival and "The selected workspace."](/screenshots/en/narrow-01-workspace.svg)

Press `Tab` or `→` to show the details in place of the list, and `←` or `Shift+Tab` to show the list again.

![The same terminal after Tab: the page shows only the details of D:\servers\survival.](/screenshots/en/narrow-02-workspace-details.svg)

[Small terminals](tour.md#small-terminals) describes how the rest of the interface fits a small terminal.

## Several interfaces at once

You can open `lip` in several terminals at the same time. They share a single list stored in `workspaces.json` (see [Files](../reference/files.md#workspaces-json)):

- Each interface has its own selected workspace, so two terminals can show two different servers.
- When one interface adds or removes a workspace, the change appears in the others within a few seconds while their Workspace page is shown.
- Simultaneous changes from multiple interfaces are all preserved.

If lip cannot read the list, the bottom line says **Cannot read the workspace list**, followed by why.

## The workspace picker

Some steps need a workspace before they can go on. When you open an [install link](../reference/links.md) and no workspace is selected, **Choose folder…** opens the **workspace picker**: the same list, with **Add folder…**, in a dialog.

It works like the list of this page, with these differences: it has no **Import modpack…**, `Tab` moves between **Add folder…** and the list, `Enter` on the selected workspace or `Esc` closes the picker, and switching to or adding a workspace closes it too. The picker shows no details; below the list are the path of the row with the focus and one sentence about it.

## When GitHub cannot be reached

lip downloads LeviLamina and most mods from GitHub. Each time the interface starts—when `github_proxy` is unset and your system is outside mainland China (in mainland China, lip uses the automatic proxy without checking)—lip checks in the background whether it can reach GitHub. It waits up to 10 seconds for a response, and you can use the interface while it waits.

When the check fails, lip asks how it should reach GitHub. It asks only when nothing else is open, so the question never interrupts a dialog.

![The dialog "GitHub unreachable" over the Workspace page. It says why the connection failed, asks "How should lip reach GitHub?", and offers Use a proxy, Connect directly and Later.](/screenshots/en/workspace-07-github.svg)

1. Why lip could not reach GitHub.
2. The three answers. The first one is highlighted.
3. One sentence about the highlighted answer.

Choose with `↑` and `↓`, and press `Enter`. Nothing changes until you answer.

::: info
lip skips this check altogether once you have set a GitHub proxy or chosen to connect directly on the [Settings](./settings.md) page.
:::

### Use a proxy

Choose this when GitHub is slow or blocked where you are and you know the address of a GitHub proxy. lip does not suggest one.

lip opens the [Settings](./settings.md) page and asks for the address.

![The Settings page with the dialog "GitHub proxy", whose field "Proxy URL" holds an address typed by the user.](/screenshots/en/workspace-11-github-proxy.svg)

Type the address and press `Enter`. lip tests the proxy first and saves it if it works. If it does not work, you can enter another address or keep the current one anyway. The Settings page describes this in full.

Pressing `Esc` in this dialog saves nothing. lip will ask again the next time it starts.

### Connect directly

Choose this when your connection to GitHub usually works and the check failed for another reason, such as a network that was down for a moment.

![The answer "Connect directly" is highlighted. The sentence below says "Keep connecting directly, and do not ask again."](/screenshots/en/workspace-08-github-direct.svg)

lip saves the setting to connect directly and confirms it in the bottom line. It does not check or ask again.

![The Workspace page. At the right of the bottom line is the message "Direct connection saved."](/screenshots/en/workspace-10-github-direct-saved.svg)

To change this later, set or remove the GitHub proxy on the [Settings](./settings.md) page.

### Later

Choose this when you do not want to decide now. Pressing `Esc` does the same.

![The answer "Later" is highlighted. The sentence below says "Change nothing, and ask again next time."](/screenshots/en/workspace-09-github-later.svg)

lip changes nothing. It checks again the next time the interface starts, and asks again if the check fails again.

::: warning
Until GitHub can be reached, setting up a server with LeviLamina and installing most mods will fail. The failure dialog then states that lip could not reach the server. See [Troubleshooting](../guides/troubleshooting.md).
:::
