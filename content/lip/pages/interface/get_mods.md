# Resources

The Resources page shows the resources of [Resources on levimc.org](https://levimc.org/mods/) inside lip: mods, and the other packages that it lists. It can show add-ons, worlds and packs from [CurseForge](https://www.curseforge.com/minecraft-bedrock) instead. After reading this page, you will know how to find a resource by searching, sorting, and filtering, read about it, and install the version that fits your server.

If the keys or the parts of the screen are new to you, read [A tour of the interface](./tour.md) first.

## The page

![The Resources page. Numbers mark the search, sort and filter rows, the list of resources, and the details of the highlighted resource.](/screenshots/en/get-mods-01-list.svg)

1. **Search**, **Sort**, and **Filters** control which resources are listed and in what order.
2. **The list** of resources. The page opens with the focus here.
3. **The details** of the highlighted resource.

Pressing `↑` on the first resource moves up to Filters, Sort, and Search. Pressing `↓` from there, or `Enter` in the search box, returns to the list. `Tab` cycles through these parts too.

Because lip manages servers, the list contains only resources that can run on a server. lip reads the list from levimc.org the first time it is needed and caches it in the cache directory for ten minutes, shared by every page that shows it; after that, it revalidates the cached copy with levimc.org (falling back to the cached copy if offline).

### CurseForge

The list shows one source at a time: **LeviMC**, the resources of levimc.org, which is where the page starts, or **CurseForge**. Choose the source in the **Source** section of the [filters](#filtering). The two are never listed together.

With CurseForge chosen, the list holds the projects from CurseForge that a server can use: add-ons, worlds, texture packs and scripts with a `.mcaddon`, `.mcpack` or `.mcworld` file. They install as `curseforge.com/<project id>`, like any [package of CurseForge](../concepts/lip_toml.md#packages-of-curseforge).

The projects come in CurseForge's own order: CurseForge searches them and sorts them, by popularity for **Relevance** and **Popularity**, by the date of the last update for **Updated**, and by the release date for **Newest**. CurseForge has many thousands of projects, so lip reads them 50 at a time, as you scroll toward the end of the list. While it reads, the line above the list says "Reading CurseForge…", and the list grows as you scroll.

A project from CurseForge has no popularity on levimc.org and no license that lip knows of, and Resources does not list its dependencies: with CurseForge chosen, the list has no `♨` column, and the filters have no License or Depends on section.

The releases of lip can read CurseForge. A build of lip without a CurseForge key lists only the resources of levimc.org, and its filters have no Source section.

## The list

![The list of resources in a server that has mods. Numbers mark the check marks, the name and author, the downloads, the popularity, how long ago each was updated, and the count.](/screenshots/en/get-mods-06-columns.svg)

1. `✓` marks a resource that is installed in this workspace.
2. The name of the resource, followed by a dot and its author.
3. `↓` is the number of downloads, in short: `186.2K` is about 186,200, and `1.2M` about 1,200,000.
4. `♨` is the popularity of the resource on levimc.org: the higher, the more popular. [Sorting](#sorting) explains where it comes from.
5. How long ago the resource was last updated, such as "last week" or "3 weeks ago".
6. The line above the list shows how many resources are currently listed.

If a resource has no downloads or no popularity, that cell is left blank, and a column that no listed resource has a value in is left out: a project from CurseForge has no popularity, so the list of CurseForge has no `♨` column. In a narrow terminal, the dates are hidden first, then the downloads.

### The details

The details update as you move through the list. They show the resource's description, followed by:

| Row | Shows |
| --- | --- |
| Author | Who publishes the resource. |
| Source | CurseForge, for a project from CurseForge. |
| Downloads | The exact number of downloads. |
| Popularity | The exact popularity, the number after `♨` in the list. A project from CurseForge has none. |
| Resource ID | The address of the resource's repository, or `curseforge.com/<project id>`. This is the name of the mod on the [Mods](./mods.md) page. |
| Latest | The newest version that is not a prerelease, and its variant after `#` when the resource has variants. |
| Platform | The systems the resource is built for. |
| Game | The game versions it supports. |
| Category | **Modpack** for a modpack, a resource whose latest version depends on `@modpack`. Left out for any other resource. |
| Tags | What kind of resource it is. |
| License | The license of the resource. A project from CurseForge has none that lip knows of, so the row is left out. |
| Depends | What the resource needs, along with the versions it accepts. lip installs these for you. |
| Updated | The date of the last update, such as Oct 19, 2026. |

When the details are too long for their box, a `▼` appears at the right edge. Press `Tab` to focus the details, then scroll.

![The details have the focus and are scrolled. Marks at the right edge show that there is more above and below.](/screenshots/en/get-mods-07-details-scroll.svg)

1. The title of the details is bright while focused.
2. `▲` and `▼` show that there are more lines above and below.
3. The keys that scroll.

Press `Esc` to return to the list.

In a terminal of about 106 columns or wider, the details appear to the right of the list and show more rows at once:

![The Resources page in a wide terminal. The details are at the right of the list.](/screenshots/en/get-mods-08-wide.svg)

## Searching

Press `↑` until **Search** is highlighted, then type. The list updates as you type each letter.

![The word "legacy" is typed into the search. The list holds the three resources that match.](/screenshots/en/get-mods-02-search.svg)

The search checks each resource's name, its ID and author, its tags, and its description, as Resources on levimc.org does. If you type several words, separated by spaces or commas, a resource must match all of them. Under the **Relevance** order, the best match comes first: a word in the name counts the most and a word in the description the least, and a whole word counts more than part of one. A resource whose name is exactly what you typed comes first of all.

Common tags can be searched in every language of lip, whatever the language of the interface: `经济` finds resources with the Economy tag, just as `economy` does.

![The search holds the word "economy". One resource is listed, and its details show the tag Economy.](/screenshots/en/get-mods-09-search-language.svg)

With CurseForge chosen as the source, CurseForge does the searching, its own way.

Press `Enter` to move to the matching resources. To see all resources again, delete what you typed.

When nothing matches, the list says so:

![The search holds "dynmap". The list says "No resources match."](/screenshots/en/get-mods-10-no-match.svg)

## Sorting

Press `↑` until **Sort** is highlighted. Use `←` and `→` to change the sort order.

![The sort order is "Popularity". A mod with many downloads but few stars is listed last.](/screenshots/en/get-mods-11-sort.svg)

| Order | The resources come |
| --- | --- |
| Relevance | Without a search, in the order of Resources on levimc.org. When you search, the best match first, then in that order. |
| Popularity | Most popular first; among equally popular ones, the most recently updated first. |
| Updated | Most recently updated first; then the most popular first. |
| Newest | Most recently first released first; then the most popular first. |

These are the orders of Resources on levimc.org, and popularity is counted as it counts it, among every resource that it lists. lip ranks the resources by stars on GitHub and by downloads, and each resource takes the lower of its two ranks: a resource is only as popular as its weaker count. The popularity after `♨` is a number that follows this rank, drawn from the stars and the downloads at that place among all resources: the higher it is, the more popular the resource. In the screenshot, a mod with 171,200 downloads but 61 stars is last, below mods with far fewer downloads but more stars.

With CurseForge chosen as the source, the projects come in CurseForge's own order (see [CurseForge](#curseforge)).

## Filtering

Filters choose the source of the list and narrow it to resources that have—or do not have—certain attributes.

1. Press `↑` until **Filters** is highlighted, then press `Enter`.

   ![The row "Filters" is highlighted. Its value is "None".](/screenshots/en/get-mods-12-filters-row.svg)

2. The filter panel opens with its sections collapsed.

   ![The filter panel: Clear filters, then the sections Category, Game version, Tags, License and Depends on, each with a number.](/screenshots/en/get-mods-13-filter-sections.svg)

   1. **Clear filters** removes every filter and goes back to the LeviMC source.
   2. The sections. The number shows how many values each section contains.
   3. How many resources match the filters. The list behind the panel updates immediately.

3. Press `Enter` on a section to open or close it, and press `Space` on a value to select it.

   ![The section Tags is open. One tag is marked [+], another [-], and the bottom of the panel says "Excluded" and "1 resource".](/screenshots/en/get-mods-14-filter-exclude.svg)

   1. `[+]` **included**: lists only resources with this value.
   2. `[-]` **excluded**: leaves out resources with this value.
   3. The state of the highlighted value, in words.

4. Press `Esc` to close the panel. The Filters row shows how many filters are active.

   ![The row "Filters" says "1 active", and the list holds two resources.](/screenshots/en/get-mods-16-filters-active.svg)

`Space` cycles through the states in turn: not chosen, included, and, where a section allows it, excluded.

| Section | Filters by | Include | Exclude |
| --- | --- | --- | --- |
| Source | Where the resources come from: LeviMC or CurseForge. Shown when lip can read CurseForge. | One of the two | No |
| Category | What the resource installs from the catalogue's `kinds`: **Mods**, **Libraries** (`@library`), **Modpacks** (`@modpack`), as well as add-ons and worlds when listed. With none chosen, all are listed. LeviMC only. | Yes | No |
| Game version | The game versions that a resource supports. | Yes | No |
| Tags | The kind of resource. Common tags come first, in your language. | Yes | Yes |
| License | The kind of license: permissive, weak copyleft, copyleft, other, or none. LeviMC only. | Yes | No |
| Depends on | What a resource requires, such as a library. LeviMC only. | Yes | Yes |

The Source section always has one source chosen, marked `(•)`: `Space` on the other one chooses it instead. The heading of the section names the chosen source. LeviMC, where the page starts, does not count as an active filter; CurseForge does.

The number to the right of a value shows how many resources have it. A value that you chose stays chosen when no listed resource has it any more, with the number 0: for example, after you switch the source.

![The sections License and Depends on are open. "iListenAttentively" is included, and two mods are left.](/screenshots/en/get-mods-15-filter-depends.svg)

1. License lists license categories rather than individual licenses.
2. Only resources that require iListenAttentively are listed.
3. Two resources remain.

Filters stay active until you clear them or quit lip, and they work together with search.

## The menu of a resource

Press `Enter` on a resource to open its menu.

![The menu of a mod: Install…, README, Open in browser.](/screenshots/en/get-mods-04-menu.svg)

| Action | Does |
| --- | --- |
| Install… | Prompts for a version, then installs the resource. |
| README | Shows the text that the author wrote about the resource. For a project from CurseForge, its description on CurseForge. |
| Open in browser | Opens the resource's page on levimc.org, or on CurseForge for a project from CurseForge, in your web browser. |

### README

The README opens in a full-screen window. Scroll with the arrow keys, `PgUp`, and `PgDn`. Press `Esc` or `Enter` to close it.

![The README of a mod in a window that fills the screen.](/screenshots/en/get-mods-17-readme.svg)

The README appears as plain text, just as the author wrote it. When the author wrote it in several languages, it is the one in the language of the interface, as Resources on levimc.org picks it: in Chinese, the other script when there is none in yours, then any other Chinese one; otherwise the first. A resource without one says "No README."

### Open in browser

![The menu of a mod with "Open in browser" highlighted.](/screenshots/en/get-mods-18-open-in-browser.svg)

lip asks your system to open the page. On a server without a desktop environment, nothing may happen; use the README instead to read about the resource. For a resource without a page, the action is grayed out and says "This resource has no page."

## Installing a mod

Installing a mod always involves choosing a version. lip shows only the versions that fit your server, so you cannot pick an incompatible one.

1. Highlight the mod, press `Enter`, and choose **Install…**.
2. Choose a version. The newest compatible version that is not a prerelease is highlighted by default, so pressing `Enter` is usually all you need.

   ![The versions of PLand, with its variants as tabs at the top: "[default]" and "headless". Below them, the versions, newest first, then "Custom…". The last line shows the mod and version that would be installed: github.com/IceBlcokMC/PLand@0.26.1.](/screenshots/en/get-mods-25-versions-simple.svg)

   1. The compatible versions, newest first, each with its date. A version with a `-` in it, such as `1.0.0-rc.1`, is a prerelease and is marked "prerelease"; it is highlighted only when every compatible version is one.
   2. What lip installs when you press `Enter`.

3. Review the plan. It lists the mod and every other mod it requires.

   ![The plan: "would install iListenAttentively" and "would install github.com/IceBlcokMC/PLand", each with its version.](/screenshots/en/get-mods-26-install-plan.svg)

   1. A mod that PLand requires. lip installs it too.
   2. **Apply** installs both. **Cancel** installs nothing.

4. Choose **Apply**. When finished, lip shows what it did.

   ![The result: two lines that start with "Installing", then "✓ Done."](/screenshots/en/get-mods-27-install-result.svg)

5. Press `Enter`. The mod and anything installed alongside it now have a `✓` in the list.

   ![The list after the install. PLand and iListenAttentively have a check mark.](/screenshots/en/get-mods-28-installed.svg)

The mod loads the next time the server starts. [Preview, then Apply](./tour.md#preview-then-apply) describes the plan, the progress, and what happens when something fails.

## Choosing a version

### Variants

Some mods come in several variants—separate builds of the same mod for different uses. Variants appear as tabs at the top of the dialog. Press `←` and `→` to switch variants, and the version list below updates to match.

![The versions of LegacyScriptEngine. The tabs are lua, quickjs, nodejs and python, and quickjs is chosen.](/screenshots/en/get-mods-05-versions.svg)

1. The variants, with the selected one in brackets.
2. The versions of the selected variant that are compatible with your server.
3. What lip installs: the mod, `#` and the variant, `@` and the version.

Check the mod's README to see which variant you need. A mod with only one variant has no tabs.

A version of a mod that still has a `tooth.json` (a package of lip v0.x) may keep the build for the game client in a variant `client` or `client_…`. lip never offers it: lip installs server builds, and the server build of such a version is the variant `""` (or the one after `client_`).

If a mod has too many variants to fit in one row, the row scrolls horizontally as you move through them. `‹` and `›` at either end show that more variants lie in that direction.

![A mod with ten variants. The row of tabs shows some of them, with "‹" at its left end and "›" at its right end.](/screenshots/en/get-mods-23-variants-overflow.svg)

1. More variants to the left.
2. The selected variant.
3. More variants to the right.

### Only versions that fit

The list shows only the versions that work with the game and LeviLamina in your workspace. Older or newer versions that require a different LeviLamina are left out, even if they appear on levimc.org.

If no version of the selected variant is compatible, a message explains what rules them out:

![The version dialog of LeviOptimize in a server with an older LeviLamina. A line says that no version fits that LeviLamina, and the only row is "Custom…".](/screenshots/en/get-mods-21-none-fits.svg)

1. The LeviLamina or game version that no version supports.
2. **Custom…** is still available.

From here you have three options: try another variant, look for another mod, or change the server's game and LeviLamina versions with **Change versions…** on the [Server](./server.md) page.

### Custom…

The last row, **Custom…**, lets you specify what to install yourself. Use it to install from a branch, tag, or commit—for example, to test an unreleased fix.

![The dialog "Custom version". The label is the mod followed by "@", and the gray text "branch:main" is an example.](/screenshots/en/get-mods-22-custom.svg)

Type what goes after the `@`: a version such as `0.17.1`, `branch:main`, `tag:` followed by a tag, or `rev:` followed by a commit. Press `Enter` to view the plan, or `Esc` to return to the version list.

lip does not check in advance whether the version you enter is compatible with your server. If it is not, the plan fails, explains why, and leaves everything unchanged.

## In a folder without a server

You can browse mods from any folder, but installing one requires a server so that lip knows which game version to match. In a folder without a server, **Install…** offers to set one up first:

![A dialog says "This folder has no server yet. Set one up first.", with the buttons Set up server… and Cancel.](/screenshots/en/get-mods-20-no-server.svg)

**Set up server…** opens the [Server](./server.md) page and starts the server setup there.

A modpack is the exception: it names its game and loader, and installing it [sets up the server](../reference/commands/install.md#packs). In a folder without a server, **Install…** on a modpack lists every version of the variant that can set up a server, whatever its game, and the plan sets up the server and installs the modpack; lip asks you to accept the license of the game first, as for any [setup](./tour.md#_2-the-license-of-the-game). To set up a new workspace from a modpack file on your disk, use **Import modpack…** on the [Workspace](./workspace.md#import-a-modpack) page.

## While the server runs

You cannot install mods while the workspace server is running. **Install…** is dimmed, and the menu explains why. README and Open in browser still work as usual.

![The menu of a mod while the server runs. "Install…" is gray, and a line says "Stop the server first."](/screenshots/en/get-mods-19-server-running.svg)

Stop the server on the [Server](./server.md) page first.

## When the list cannot be read

If lip cannot read the list from levimc.org, the page shows an error instead of the list.

![The Resources page says "Cannot read Resources.", then why, and has a Retry button.](/screenshots/en/get-mods-24-unreachable.svg)

1. The list could not be read.
2. The reason reported by lip.
3. **Retry** tries reading the list again.

Check your connection, then press `Enter`. The GitHub proxy on the [Settings](./settings.md) page is not used for levimc.org, so it will not help here.

If CurseForge is the source and cannot be read, the line above the list says "CurseForge unavailable", and the list keeps the projects that lip had already read. lip tries again when you change the search or the order, or open the page again. The LeviMC source is not affected.

If you already know the mod's name, you can still install it with **Install from source…** on the [Mods](./mods.md#installing-from-a-source) page.
