# Tutorials

Each tutorial starts from a clean PC and ends with something that works — a modded game, a modded server, a modpack, or your first mod. When you want to go further, check the project docs for guides and reference material.

## Play

- [Play Minecraft Bedrock with LeviLauncher](play/get-started.md) — install LeviLauncher on Windows, macOS, or Android, set up a game instance, and launch Minecraft Bedrock.
- [Play with mods](play/install-mods.md) — install and launch Minecraft Bedrock mods through LeviLauncher on Windows, macOS, or Android.
- [Play with shaders](play/shaders.md) — install a Java Edition shader pack from CurseForge on Windows using LeviLauncher and Arke.
- [Add behavior packs and resource packs](play/add-ons.md) — add behavior packs or resource packs to a LeviLauncher instance and enable them in a world.
- [Play a map](play/worlds.md) — import a custom world into LeviLauncher, open it in-game, and export a backup.
- [Play a modpack](play/modpacks.md) — install a modpack from the Marketplace or a .zip file into a ready-to-play LeviLauncher instance.

## Run a server

- [Your first server](server/first-server.md) — install lip, set up Bedrock Dedicated Server with LeviLamina, and start it using the lip interface.
- [A server from the command line](server/command-line.md) — set up the same server using lip commands, for scripts and remote machines.
- [A server in Docker](server/docker.md) — run LeviLamina in a container with its world in a volume, without installing lip or Wine on the host.
- [Install mods on your server](server/install-mods.md) — find mods on the Marketplace on levimc.org, and install, update, and remove them with lip.
- [Let friends join your server](server/let-friends-join.md) — connect on your home network, then over the internet, with or without a public IP.
- [Run a server from a modpack](server/use-a-modpack.md) — set up, run, and update a Bedrock Dedicated Server from a modpack using lip.

## Create

- [Your first mod](develop/first-mod.md) — create a C++ mod from an official template, build it on your PC, and run it in the game.
- [Publish your mod with lip](develop/publish-a-package.md) — turn your mod into a lip package that anyone can install with one command.
- [Make a modpack](develop/make-a-modpack.md) — write a modpack's lip.toml, bundle packs, worlds, or configs, test it locally with lip, and prepare it to publish.
- [Export a modpack from LeviLauncher](develop/export-modpack-from-levilauncher.md) — export a configured LeviLauncher instance as a shareable modpack .zip, test it, and publish it on the Marketplace.
- [A modpack with CurseForge and LeviMC content](develop/mix-curseforge-and-levimc.md) — combine LeviLamina mods from the Marketplace with add-ons, packs, or worlds from CurseForge in one modpack.

## Automate

- [Drive the game client with Be.D.D.](automate/bedd.md) — run Minecraft Bedrock in the background controlled by your own script.
- [Your first bedboo bot](automate/first-bedboo-bot.md) — write a JavaScript bot that joins your server, chats, and walks to you.
- [Test your mod automatically](automate/test-a-mod-with-bedd.md) — write a PowerShell script that installs your client mod in Be.D.D. and verifies its behavior with a bedboo script.
- [Run a survival agent](automate/survival-agent.md) — run a scripted bedboo survival agent on your Bedrock Dedicated Server and inspect its run report.
