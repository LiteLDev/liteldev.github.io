# Content Management

LeviLauncher manages the content for each version, which is especially useful for isolated setups.

## Content areas available in the launcher

=== "Windows"

    - worlds
    - behavior packs
    - resource packs
    - skin packs
    - packages (**All Packages**)
    - servers
    - screenshots

=== "Android"

    - worlds
    - resource packs
    - behavior packs
    - skin packs
    - world tools: back up and export a world, edit it, create a custom flat world, and view and export its map
    - launcher data and backups

## Why content management matters

For many players, the launcher is most useful after installing a version because it keeps different play environments organized.

Examples:

- one version for vanilla survival worlds
- one version for testing resource packs
- one Minecraft Preview version with separate screenshots and server entries

## Common actions <Badge platform="windows" />

### Open the content hub

Open **Resource Management** on the **Launch** page to see item counts and shortcuts for worlds, behavior packs, resource packs, skin packs, all packages, servers, and screenshots. You can drag its entries into another order (or move one with Alt and the arrow keys); the content page uses the same order.

### Import content

Use the **Import** button (**Choose files…** or **Choose folders…**), drop files on the page, or open a file with LeviLauncher. It takes `.mcworld`, `.mcpack`, `.mcaddon`, `.mcmod`, `.zip`, `.toml`, `.dll`, or a folder; see [Import mods and packages](./mods-integrations#import-mods-and-packages) for how a `.zip` or folder is recognized.

### Installed packages

**All Packages**, an entry of **Resource Management**, lists the packages installed in the instance (resources from the Marketplace, and CurseForge add-ons, packs, and worlds) with the mods, packs, and worlds each one installed. **Uninstall package** removes a package together with the mods and packs it installed; the worlds it installed are kept, and you can delete them from the world list.

### Open the underlying folder

Open the underlying folder when you need to inspect or clean up files manually.

### Keep content separated with isolation

When a version is isolated, its content stays inside that version's workspace, which is ideal for testing and staying organized.

## Import, export and back up <Badge platform="android" />

On Android, you can import worlds, resource packs, behavior packs, and skin packs (`.mcworld`, `.mcpack`, and `.mcaddon` files), export worlds, and create backups before making risky changes.

- Backups are saved to the launcher-managed backup location.
- For important worlds, keep an extra copy outside app storage as well.

## Recommended organization habits

- keep test packs separate from your main survival setup
- back up important worlds before making major changes
- use clear version names so you always know which content belongs where

## Screenshots and servers <Badge platform="windows" />

Screenshots and server lists are also easier to keep track of when each version has a dedicated purpose.

## Related guides

- [Version Management](./version-management)
- [World Tools](./world-tools)
- [Settings & Personalization](./settings-personalization)
