# Set up a server with lip

By the end of this tutorial, you will have a Minecraft Bedrock Dedicated Server (BDS) with LeviLamina, the mod loader, running in its own folder on your computer. You will install it, start it, send it a command, and stop it, all from the interface of `lip`, the LeviMC package installer. The only command you need to type is `lip` itself.

This takes about ten minutes, mostly waiting for downloads.

## What you need

- A computer running one of these systems:
  - Windows 10, Windows 11, or Windows Server 2019 or later, on x64 or arm64.
  - macOS on Apple silicon or Intel.
  - Linux on x64.

  On macOS and Linux, `lip` runs the Windows server through Wine, which it installs automatically.
- A terminal: Windows Terminal or PowerShell on Windows, Terminal on macOS, or your desktop terminal on Linux. It should be at least 80 columns wide.
- An internet connection. `lip` downloads the game from minecraft.net and LeviLamina from GitHub.

You do not need to install anything else beforehand: no .NET, no Git, no Visual C++ runtime, and no Wine. `lip` installs everything the server needs. On a minimal Linux system, `lip` may stop and ask you to install GnuTLS or Fontconfig, which its Wine needs; its message names the missing libraries.

## 1. Install lip

Select your system below. This page has preselected the one you are browsing from.

::: tabs

== Windows

Go to the [latest release of lip](https://github.com/LiteLDev/lip/releases/latest), download `lip-<version>-win-x64.msi` (or `lip-<version>-win-arm64.msi` on a PC with an ARM processor), and run it. The installer sets up `lip` and adds it to your `PATH`.

![The GitHub release page for lip v0.47.0, showing the "Assets" list with "lip-0.47.0-win-x64.msi" and "lip-0.47.0-win-arm64.msi" among the downloads.](./images/en/first-server-01-release.svg)

== macOS

Open **Terminal** (in **Applications** › **Utilities**) and run:

```shell
curl -fsSL https://levimc.org/lip/install.sh | sh
```

The script installs `lip` in `~/.local/bin` without requiring an administrator password or root access. If that folder is not in your `PATH` yet, the script asks whether to add it; answer yes.

On a Mac with Apple silicon, `lip` prompts you to install Rosetta 2 the first time it sets up or starts a server. Installing it accepts Apple's license for Rosetta 2.

![Terminal on macOS after running the lip install script: lip 0.47.0 is installed to "/Users/steve/.local/bin/lip", the prompt to add it to PATH in "/Users/steve/.zshrc" is answered "y", and it tells you to open a new terminal.](./images/en/first-server-02-install-macos.svg)

== Linux

Open a terminal and run:

```shell
curl -fsSL https://levimc.org/lip/install.sh | sh
```

![GNOME Terminal on Ubuntu after running the lip install script: lip 0.47.0 is installed to "/home/steve/.local/bin/lip", and a message notes that "/home/steve/.profile" adds it to PATH in new shells and advises opening a new terminal.](./images/en/first-server-03-install-linux.svg)

The script installs `lip` in `~/.local/bin` without requiring an administrator password or root access. If that folder is not in your `PATH` yet, the script asks whether to add it; answer yes.


:::

Next, open a **new** terminal window (any terminal opened earlier will not have the updated `PATH` yet) and check the `lip` version:

```shell
lip -v
```

You should see the version number of `lip`. If the terminal does not recognize `lip`, close the window and open a new one.

To install manually from the archive, install a different version, or troubleshoot a failed installation, see [Install lip](https://levimc.org/lip/install.html).

## 2. Start lip

1. Create a folder for your servers, navigate into it, and start `lip`. This tutorial uses `D:\servers`:

   ::: tabs

   == Windows

   ```powershell
   mkdir D:\servers
   cd D:\servers
   lip
   ```

   ![Windows Terminal running Windows PowerShell: after "mkdir D:\servers" and "cd D:\servers", the prompt is "PS D:\servers>" with "lip" typed, about to start lip.](./images/en/first-server-00-start-windows.svg)

   == macOS

   ```shell
   mkdir -p ~/servers
   cd ~/servers
   lip
   ```

   ![Terminal on macOS (zsh): after "mkdir -p ~/servers" and "cd ~/servers", the prompt is "steve@Steves-Mac servers %" with "lip" typed, about to start lip.](./images/en/first-server-00-start-macos.svg)

   == Linux

   ```shell
   mkdir -p ~/servers
   cd ~/servers
   lip
   ```

   ![GNOME Terminal on Ubuntu (bash): after "mkdir -p ~/servers" and "cd ~/servers", the prompt is "steve@ubuntu:~/servers$" with "lip" typed, about to start lip.](./images/en/first-server-00-start-linux.svg)

   :::

2. You should now see the **Workspace** page of `lip`. The top bar shows `lip`'s working folder, `D:\servers`. On the left is the sidebar listing the pages in `lip`. In the middle is the list of folders that `lip` knows, with **Add folder…** above it; `D:\servers` is marked with a **●** because `lip` works in the folder you started it in. On the right are the details of that folder: no game is installed in it yet.

   ![The Workspace page of lip in the empty folder D:\servers. The sidebar lists the pages, the list holds "Add folder…" and D:\servers with a dot, and the details say that no game is installed.](https://levimc.org/lip/screenshots/en/first-server-01-workspace.svg)

   You only need a few keys to navigate: `↑` and `↓` to move, `Enter` to open or confirm, and `Esc` to go back. The bottom bar always shows the keys available for the current screen.

::: details lip says "GitHub unreachable"
LeviLamina is hosted on GitHub. If `lip` cannot reach GitHub, it asks how to proceed. Choose **Use a proxy** if you have a GitHub proxy address, **Connect directly** if your network can reach GitHub after all, or **Later** to be asked again next time. Without access to GitHub, `lip` cannot download LeviLamina. You can change this setting later on the **Settings** page.
:::

## 3. Create the server

1. Each server needs its own folder, so create one first. Press `↑` to select **Add folder…**, above `D:\servers`, then press `Enter`.

   ![The workspace list of the Workspace page: the row "Add folder…" is selected, above D:\servers with a dot.](https://levimc.org/lip/screenshots/en/first-server-02-where.svg)

2. The folder browser opens at `D:\servers`. Press `Tab` to reach the buttons, `→` to reach **New folder…**, and `Enter`. Type `survival` and press `Enter`. `lip` creates `D:\servers\survival` and opens it.

   ![The folder browser "Add folder" at D:\servers, which holds only "..". Below are the buttons "Select this folder", "New folder…" and "Cancel".](https://levimc.org/lip/screenshots/en/first-server-03-folder.svg)

3. Press `←` to reach **Select this folder**, then press `Enter`. `lip` adds the folder to the list and uses it from now on: the **●** moves to `D:\servers\survival`, the top bar shows that folder, and its details say that no game is installed yet.

   ![The Workspace page in D:\servers\survival: the top bar names the folder, and the details say that no game is installed.](https://levimc.org/lip/screenshots/en/first-server-04-workspace-folder.svg)

4. The **Server** page, the next one in the sidebar, sets up the server. Press `Esc` to move to the sidebar, `↓` to select **Server**, and `Enter`. Press `Enter` on **Set up server…**. `lip` prompts for the **Game version**, with the newest version at the top. Select the newest version marked **LeviLamina ✓** (versions marked **No LeviLamina** cannot run mods) and press `Enter`.

   ![The dialog "Game version" over the Server page lists eight versions; most are marked "LeviLamina ✓". The first, the newest, is selected.](https://levimc.org/lip/screenshots/en/first-server-05-game-version.svg)

   On Linux, if the selected version also has a Linux server build, `lip` prompts for the **Build**: choose **windows**, which is required to run LeviLamina.

5. Choose the **Loader**: keep the newest LeviLamina selected and press `Enter`.
6. Before making any changes, `lip` shows its plan: lines starting with `Dry run:` indicate that it will install the game (`bds`) and LeviLamina. Press `Enter` on **Apply**.

   ![The dialog "Set up server" with three "Dry run:" lines and the buttons "Apply" and "Cancel".](https://levimc.org/lip/screenshots/en/first-server-07-plan.svg)

7. Read the Minecraft End User License Agreement and the Microsoft Privacy Policy at the addresses shown. Press `Enter` on **Accept** to agree to them. If you decline, nothing is installed.
8. Wait while `lip` downloads and installs the files. On the first run, it may also download the Visual C++ runtime on Windows (for your user only, with no administrator prompt), or its own Wine on Linux and macOS.
9. When you see **✓ Done.** press `Enter` on **OK**. The **Server** page now shows **○ Stopped**: the server is set up, and you can start it with the **Start** button.

   ![The Server page after the setup: "○ Stopped", the button "Start", the box "Auto restart", the button "Change versions…", and no output yet. The top bar names D:\servers\survival.](https://levimc.org/lip/screenshots/en/first-server-11-workspace.svg)

## 4. Start the server

1. To see what the folder holds now, go back to the **Workspace** page: press `Esc` to move to the sidebar, `↑` to select **Workspace**, and `Enter`. The details now list the game and LeviLamina.

   ![The Workspace page in D:\servers\survival: the details list the game and LeviLamina with their versions.](https://levimc.org/lip/screenshots/en/first-server-12-workspace-server.svg)

2. Mods come later, from the **Marketplace** page. For now, start the server: press `Esc`, `↓` to select **Server**, and `Enter`, then press `Enter` on **Start**.
3. `lip` starts the server. Wait for `Server started.` to appear in the output. Lines marked `[LeviLamina]` confirm that the loader is running.

   ![The Server page while the server runs. The output shows LeviLamina loading, the ports 19132 and 19133, and "Server started.". Below it is the input line.](https://levimc.org/lip/screenshots/en/first-server-21-running.svg)

   On Windows, the firewall may ask for permission to allow the server on your network. Allow it on private networks if you want other devices to join; see [Let friends join your server](let-friends-join.md).

4. Send a command to the server: type `list` in the input line at the bottom and press `Enter`. The server should respond with `There are 0/10 players online:`. Enter server commands here without a leading `/`.

To connect from Minecraft on the same PC, add a server with the address `127.0.0.1` and port `19132`.

## 5. Stop the server

1. Press `Ctrl+C` on the Server page. `lip` sends the `stop` command to the server and waits for it to save the world. If the server does not exit, press `Ctrl+C` again at least 10 seconds after the first: `lip` then ends the server at once, without letting it save.
2. You should see **Exited with code 0** on the first line, meaning the server ended normally. The **Start** button starts it again.

   ![The "Server" page of lip after the server stops: the status reads "○ Exited with code 0", the "Start" button is shown, and the output ends with "Server stop requested.", "Stopping server..." and "Quit correctly".](https://levimc.org/lip/screenshots/en/first-server-24-stopped.svg)

3. To leave `lip`, press `Esc` until you reach the sidebar, press `Esc` once more, and confirm **Quit**.

Next time, start `lip` in `D:\servers\survival`. If you start it in another folder, `lip` still remembers your server: on the **Workspace** page, press `Enter` on `D:\servers\survival` in the list and choose **Switch**.

## What you have now

- The folder `D:\servers\survival`, which holds the game and LeviLamina. It is an ordinary folder that you can back up or move.
- A server that you can start and stop from the **Server** page in `lip`.

::: warning Stop the server before you change it
While the server is running, `lip` will not install, update, or remove anything in its folder, nor will it save changes to `server.properties`, the allowlist, or the permissions.
:::

## Next steps

- Add mods to the server: [Install mods on your server](install-mods.md).
- Let other players connect: [Let friends join your server](let-friends-join.md).
- Do the same from the command line, for scripts and remote machines: [A server from the command line](command-line.md).
- Change the server name, game mode, or number of players: [Config](https://levimc.org/lip/interface/config.html).
- Automatically restart the server after a crash: [Server](https://levimc.org/lip/interface/server.html).
- Add a second server: [Workspace](https://levimc.org/lip/interface/workspace.html). Change the game or LeviLamina version: **Change versions…** on the [Server](https://levimc.org/lip/interface/server.html) page.
- Explore every page of the interface: [A tour of the interface](https://levimc.org/lip/interface/tour.html).
- See how `lip` runs the Windows server on Linux and macOS: [Linux and macOS](https://levimc.org/lip/guides/linux_macos.html).
- Fix problems: [lip troubleshooting](https://levimc.org/lip/guides/troubleshooting.html) and [LeviLamina troubleshooting](https://levimc.org/faq/server/levilamina/errors/).
