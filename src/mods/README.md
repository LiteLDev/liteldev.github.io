# Resources

Resources (资源 / 資源; it was the Marketplace, 资源市场 / 資源市場, LeviMC Mods before that, and pkg.levimc.org before both) is the catalogue of
resources for Minecraft Bedrock — LeviLamina mods and plugins, script engines and their plugins — served at
<https://levimc.org/mods/>. Every resource in it can be installed with [lip](https://github.com/LiteLDev/lip), and
lip, LeviLauncher and LeviLauncher-Android browse the same catalogue. The site, lip and LeviLauncher follow one set
of rules — the words (a "resource", 资源 / 資源, never a "project"; "By {name}" / "作者：{name}"), the sorts, the
popularity value, the pre-release rule, and how rows show numbers and dates — see
[Popularity](#popularity-and-what-rows-show). Where they still differ: lip v0.46.0 names the license families
宽松许可 / 弱 Copyleft / Copyleft (寬鬆授權 / 弱 Copyleft / Copyleft) where the site says 宽松 / 弱著佐权 / 著佐权, and lip
and LeviLauncher still count a few common tags as a featured one (see [Tags](#tags)). LeviLauncher-Android (v1.7.2)
keeps the older rules: its page is LeviMC Mods (LeviMC 模组), it sorts by relevance, stars, updated and newest, with
no popularity or heat, and its featured tags are the former ones (Library / API, Server management, Visual & HUD,
Teleport, Anti-cheat, Bug fixes, Protocol & multi-version …).

It is a static site built from the mods' own repositories — the ones
[`content/mods/repos.txt`](../../content/mods/repos.txt) names, see [Registry](#registry) — with the LeviMC web
stack — [Vite](https://vite.dev), React 19, [React Router](https://reactrouter.com) 8, TypeScript and Tailwind CSS
v4 — and the shared LeviMC design system, the kit, beside it in `src/kit/` (see [Design system](#design-system)).
It is one part of levimc.org's one package and one build (the [root README](../../README.md)), built with Vite
`base: '/mods/'`: every page and file is under `/mods/`, except the pages in the other languages
(`/<lang>/mods/`) and the JSON (`/api/v5/mods/`, and the frozen `/api/v4/mods/`).

- **The listing** (`/mods/`) has the whole catalogue baked in: search as you type,
  filters, sort (relevance — when nothing is searched, the default order below — popularity,
  updated, newest), list or grid view and pagination all run in the browser and read the
  query string (see [Filters](#filters)). Results come 20 to a page.
- **Mod pages** (`/mods/<id>/`, e.g. `/mods/github.com/LiteLDev/LegacyScriptEngine/`) are prerendered with the README and
  package file of the default variant's latest version; other variants and
  versions (`?variant=&version=`) are fetched in the browser: the package file's data from the mod's
  JSON, the README from GitHub. A README is read at the version's tag, never the default branch, as
  `README.md`, `README.zh-Hans.md`, `README.zh-Hant.md`, or `README.zh.md` (its script told from its text; an explicit
  one wins), and as the READMEs in English or Chinese that these link to, whatever their names (`README_EN.md`,
  `README.zh-CN.md`, `docs/README_zh.md`), one per site language (`src/mods/lib/readme-language.ts`). The page shows
  the one in its language, with no menu of its own: a README's link to itself in another language ("English | 简体中文")
  leads to this page in that language, as the language menu does, and one in a language the site has no pages in
  still leads to GitHub. Tabs: Description, Gallery (`?tab=gallery`, when the mod has one, see
  [Galleries](#galleries)), Versions (`?tab=versions`), Dependencies
  (`?tab=dependencies`). The sidebar shows the sides, platforms and LeviLamina range of the selection, the
  license's family and SPDX id, when it was first published (`created`, see [JSON](#json)) and last updated, the
  links (the selection's release among them), the author (the repository owner, with "More by …" setting
  `?author=`) and the tags.
- **Installing**: a mod page has one selection, the variant and version in its URL (`?variant=&version=`; the bare
  page is the default variant's latest version: its newest release, else — only pre-releases — its newest version, the
  same one marked "Latest"), and each thing is in one place. The variant (a mod with several) is
  picked with the one menu button beside the mod's name
  (it names the selected variant; the list opens from it, however many there are); the version in the Versions tab and nowhere else, by a click
  anywhere on its row, which stays in the tab (the version itself is a link, its permalink; the selected row is highlighted and checked,
  each variant's latest release marked). The header states the selection among the mod's facts; a version that is
  not the variant's latest gets a notice under the header, with "Back to latest". It is installed with the
  header's one "Install" button, whose menu asks where to, by the sides the version runs on: "Client" (a deep
  link, "Install with LeviLauncher") and/or "Server" ("Install with lip", and under it the `lip install` command,
  for the server that is another machine); the menu stays open after a link was followed, for the hint below. The
  sidebar only informs: it has no control.
- **Deep links**, agreed with lip, LeviLauncher and LeviLauncher-Android (`lib/mods.ts` `deepLink`):
  `levimc://install/<id>[?version=<semver>][&variant=<variant>]&side=<client|server>`, one per side the selection
  runs on: `side=client` is LeviLauncher's (on a phone, LeviLauncher-Android's), `side=server` lip's; whichever of
  them opens a link of the other's side hands it on. The id keeps its case, the version has no `v`, the default
  variant is left out, and the variant is the one the page shows (legacy client variants folded: each app finds a
  `tooth.json` version's client build itself). A page cannot tell whether the app is installed, so a followed link
  shows only a hint in the Install menu, for the side followed: "Nothing happened?" with a link to get LeviLauncher
  (client) or install lip (server).
- **JSON**: every page has its data under `/api/v5/mods/` (linked from the page as `rel="alternate"`), see
  [JSON](#json).
- Pages hydrate into a single-page app: following a link fetches the target's
  prerendered HTML and reads its embedded data, so a page looks the same
  however it was reached.
- The interface is in English, 简体中文 and 繁體中文, each at its own URLs: the
  locale segment comes first, as everywhere on levimc.org — `/mods/…`, `/zh-Hans/mods/…`,
  `/zh-Hant/mods/…` (`src/mods/locales.ts`) — and every page is prerendered in each language, with
  hreflang alternates. `/mods/` alone redirects to the visitor's language preference
  shared by every LeviMC site (else the browser's); the LeviMC bar's language menu
  links to the same page in another language and stores the choice. The theme
  (Auto, Light, Dark) is shared the same way. Mod data is shown as published.

### Filters

The listing's state is its query string, written in this order:

| Key | Filter | Matches |
| --- | ------ | ------- |
| `q` | search | every word, anywhere: the name (weighs most), the id and owner, the featured tags' names in every language and the tags, the description |
| `category` | Category: `mod`, `modpack`, `addon`, `world` (the first group of the sidebar) | any of them (OR), on `kinds`; a resource is only a `modpack` when its latest version is one (an entry's `deps` has `"@modpack" = "*"`, lip's virtual dependency), else any of `mod`, `addon` and `world` (see [What is listed](#what-is-listed)) |
| `gv` | Game version | any of them (OR), on the versions a mod runs on: on the sides filtered (`side=client`: its `games.client`), else on any (`games` and `gameVersions`); compared as `major.minor.patch` |
| `side` | Side: `server`, `client` | any of them (OR) |
| `platform` | Platform: .NET RIDs such as `win-x64`, `linux-arm64`, `android-arm64` | any of them (OR); only RIDs some mod has |
| `tags` | Tags | every one (AND); `-tag` excludes. A featured tag matches only that very tag (see [Tags](#tags)) |
| `license` | License: a family (`permissive`, `weak-copyleft`, `copyleft`, `other`, `none`) or an SPDX id | any of them (OR), e.g. `license=permissive,GPL-3.0` |
| `dep` | Dependencies (no sidebar group: only links and the active filter's chip) | every one (AND), on the ids the latest version depends on, in any case |
| `author` | author (set by "More by …" on a mod page) | any owner (OR), in any case |
| `sort` | `relevance` (default), `popularity`, `updated`, `newest` | |
| `page` | page | |

Lists are comma-separated (`tags=economy,-library`); the groups combine with AND. Unknown keys and values are
ignored, and a filter's count says how many mods it would leave. Older links keep working where they still mean
something: `env=` is read as `side=`, `sort=stars` and `sort=downloads` sort by popularity, and `tags=` matches the normalised tags;
`cat=`, `license=oss`, loader platforms (`platform=lse`) and `per=` are ignored. `src/mods/lib/catalog-query.ts` is the
reference LeviLauncher follows (it forces `side=client` and its own platform).

## JSON

Every page has its data under `/api/v5/mods/` (version 5: lip v0.40's keys). Both are written by
`src/mods/server/api.ts`; the shapes are `CatalogJson` and `ModJson` in `src/mods/types.ts`. GitHub Pages also serves a
folder's `index.json`, so `/api/v5/mods/` is the listing too (and `/api/v5/mods` redirects there). Keys whose value is unknown are left out (marked `?`). Ids are
`github.com/<owner>/<repo>`; a variant's name is `""` for the default one.

Version 5 shows a `tooth.json` version's variants as the page does: its legacy client variants are folded
(`src/mods/lib/legacy-variants.ts`). `client` (or `client_<y>`) with a client entry is part of `""` (or `<y>`): its
client entries take the place of the base's on their platforms, its server entries are left out. A launcher installing
such a version on a client asks for the legacy variant itself (`<id>#client`, `<id>#client_<y>`), which is where the
`tooth.json` keeps that build (a deep link names the folded variant, and the launcher does the same). A `lip.toml` version (`format: 4`) has no legacy client variants and is as published.
Version 4 (`/api/v4/mods/`) is frozen: the same files with every variant as published, for launchers released
before version 5; it goes away once they are no longer used.

[`/api/v5/mods/index.json`](https://levimc.org/api/v5/mods/index.json) is the listing as `/mods/` shows it, unfiltered and in the
default order, which is drawn anew each day and is the same as the page's that day (see **Default order** below; a
query string does not reach the host, so filtering is left to the reader, by the rules of [Filters](#filters)):

```
{ url, stats: { projects, authors, versions }, sort: "relevance",
  mods: [ { id, name, description, owner, logo, tags, side, platform, gameVersions, games: { server?, client? }, deps,
            modpack?, kinds, stars, downloads?, license?, updated, created?, url, json, requiredBy } ] }
```

- `games`: the game versions any version runs on, per side, newest first, each `major.minor.patch` (a range's
  exact version or lower bound, without a build: `1.21.132-patch.3` and a client's `1.26.60.05` are `1.21.132` and
  `1.26.60`); a side with none known is left out. Followed along the dependencies, each side through the entries of
  that side: `server` to the `github.com/LiteLDev/bds` ranges (LeviLamina's server entries name one), `client` to the
  `github.com/LiteLDev/minecraft` ranges (for a LeviLamina version whose client entries name none, derived directly
  from its client entries' `github.com/LiteLDev/bedrock-runtime-data` dependency for 26.x+ and a frozen historical map
  for the 12 pre-26.x client releases `1.8.0-rc.1..2` and `1.9.0..9`). A `#client` dependency on a package without that
  variant is on its default variant's client entries, as lip reads it.
- `gameVersions`: the older form, for readers released before `games`: the `bds` versions of every LeviLamina version
  any version's ranges reach, whichever side depends on it.

- `tags`: the latest version's `info.tags`, as published (normalising and grouping them is left to the reader).
- `side` (`"server"`, `"client"`, server first) and `platform` (RIDs): what any entry of the latest version runs on.
- `deps`: what the latest version depends on, by bare id (without `#variant`) → range; ranges of one id that
  differ are joined with ` || `. A virtual dependency (a key starting with `@`, see lip.toml(5)) names no package
  and is left out.
- `modpack`: `true` when the latest version is a modpack (an entry's `deps` has `"@modpack" = "*"`); absent
  otherwise. Kept for readers that know only it.
- `kinds`: what the latest version installs, in this order: `["modpack"]` alone for a modpack, else any of `mod`,
  `addon` (behavior or resource packs, not told apart) and `world`; never empty. The Category filter (`category=`)
  reads it. Not in `/api/v4/`. A mod's own JSON (`/api/v5/mods/<id>/index.json`) has it too.
- `logo`: the mod's logo, else the one drawn for it (see [Drawn logos](#drawn-logos)). `owner` is the author.
- `license`: the SPDX id GitHub reports (`NOASSERTION` when it cannot tell); absent without one.
- `requiredBy`: how many listed mods' latest versions depend on it.
- `downloads`: how many times the files of its GitHub releases were downloaded, over every release; absent when
  no release has a file or the build had no GitHub data. With `stars`, what a reader works the popularity out from
  (see [Popularity](#popularity-and-what-rows-show); over every mod of this file).
- `created`: the first GitHub release's date (drafts never count), else the repository's creation: what "Newest"
  sorts by, and the mod page's "Published".

`/api/v5/mods/<id>/index.json` is the mod page, every version included:

```
{ url, id, canonical?, name, description, owner, logo, repository, issues?, releases, stars, downloads?, updated,
  published?,
  created?, license?, side, platform, gameVersions, games: { server?, client? }, tags,
  latest: { variant, version, install, deeplinks: { server?, client? } },
  readmes: [ { file, lang, text } ], gallery: [ … ],
  versions: [ { version, prerelease, released?, releaseUrl, manifestUrl, format?, info: { name, description, tags, logo? },
                variants: { "<name>": [ { side, platform, deps } ] }, games: { server?, client? },
                builds?: { server?, client? }, deeplinks: { "<name>": { server?, client? } } } ],
  dependencies: { "<lower-case id>": { id, name, owner, url? } }, requiredBy: [ { id, name, owner, url? } ] }
```

- `canonical`: the page of the repository's current id, when this is an old one.
- `latest`: what the page shows by default: the default variant (see [Data](#data)), its latest version, the `lip install` command for it
  and its `deeplinks`: `levimc://install/…&side=<side>` under each side its entries run on (see Deep links above).
  Each version's `deeplinks` has them for each of its `variants`, under the same names. `games` (the mod's, as in the
  listing; and each version's, over its variants) is described above.
- `versions`: newest first. `prerelease`: the version has a `-` (a semver pre-release; GitHub's pre-release flag is
  not asked). `manifestUrl` is the version's `lip.toml`, or its `tooth.json` when it has none;
  `format` is `4` when it is a `lip.toml` (lip v0.40's format 4), left out otherwise (the same as `manifestUrl`
  ending in `/lip.toml`, which launchers read); a variant's entries are lip v0.40's: one per side and platform it installs on, with the entry's `deps`
  (`<id>[#variant]` → range), as published (a `#client_<y>` dependency too): a modpack's keep `"@modpack": "*"` first.
  `builds` (only in v5, left out when none are known) holds exact 4-segment game builds per side, newest first (e.g.
  `1.26.60.05` on client, `1.21.132.3` on server), derived from exact 4-segment / `-patch.N` `bds` and `minecraft`
  ranges plus LeviLamina's 26.x+ `bedrock-runtime-data` dependency and frozen pre-26.x map; `games` stays 3-segment
  `major.minor.patch` for backward compatibility. Companion Minecraft version lists live alongside `/api/v5/mods/` at
  `/api/v5/mc/{bds,gdk,android}/versions/index.json`.
- `dependencies` names the ids the versions' `deps` use (virtual dependencies left out); `requiredBy` lists the listed mods whose latest version
  depends on this one.

## Registry

[`content/mods/repos.txt`](../../content/mods/repos.txt) lists the GitHub repositories the catalogue is built from, one `owner/repo` per line. It
replaces [lipr](https://github.com/LiteLDev/lipr) (lip's registry, which the site used to read): it started as the
repositories of every package lipr had.

- **Versions.** `src/mods/server/registry.ts` lists each repository's tags (`git ls-remote`); every `v<semver>` tag is a
  version, read the way lip v0.46 reads a package: the `lip.toml` at that tag (`src/mods/lib/lipfile.ts`: format 4, its
  Scriban templates rendered, checked like lip's lip.toml(5) as far as the site uses the file — info, each entry's side,
  platform and dependencies, and its assets of every type: `self`, `zip`, `mcmod`, and `mcpack`, `mcaddon` and
  `mcworld` (lip v0.45 and later), which write into the pack directories and `worlds/` — one that lip cannot read
  makes the tag no version), else, only when the tag has none, its `tooth.json`, read as lip reads one
  (`src/mods/lib/manifest.ts` `toothToV4`: each
  variant's entries for the sides its LeviLamina dependency implies, followed through the mods it depends on, and
  for every platform a launcher can force when it names none). It also makes the repairs lipr's maintainers made by
  hand: the tag is the version (a manifest saying `v1.2.0`, or not bumped), and a `tooth.json` is filed under the
  tooth it names only when GitHub serves that address from where it serves the repository, a former name or owner (an
  old release keeps its old address, whether `repos.txt` has the old name or the new one); any other tooth (`CFSP`, a
  template's `my-mod`, another repository's) is the repository's address as `repos.txt` spells it. A `lip.toml` whose
  `id` is another package's is not read. The files are otherwise taken as the repositories have them, so a
  dependency on a host that no longer exists stays.
- **Cache.** What was read is kept in `.cache/mods/registry.json` (git-ignored; the deploy keeps it in the Actions
  cache, saved when it changed): a tag whose commit is unchanged is not read again, so a build reads only
  new tags. Where GitHub serves each address a manifest names is looked up on every build (a repository can move
  again); the cached answer is used only when the lookup fails. It is only a cache: without it every tag is read
  anew (about a minute). `MODS_REGISTRY_CACHE` moves it.
- **Discovery.** `scripts/mods/discover.mjs` (`.github/workflows/discover.yml`, every hour) searches GitHub's
  code for a top-level `lip.toml` or `tooth.json` (lipr searched for the latter) and opens a pull request adding each
  repository that is not in `repos.txt` (under its name or a former one), not a fork and has a version tag whose
  package file lip can read (its `lip.toml`, else its `tooth.json`). Whether it is a LeviLamina mod is left to the
  build (see the listing rules below). Merging lists it at the next deploy; closing it keeps it out, since a repository that ever had a pull request
  (branch `mods/add/<owner>/<repo>`) is not proposed again. To take a mod off, close its pull request or delete its line.
  A repository GitHub no longer serves (deleted, or made private) is taken out of `repos.txt` by the same workflow
  (`scripts/sources.mjs`); a renamed or transferred one stays.
  `node scripts/mods/discover.mjs --dry-run` shows what it would propose (needs `GH_TOKEN`). The workflow token's code
  search limit is shared and often exhausted (HTTP 429): the script waits as GitHub asks for up to ten minutes, then
  skips the run with a warning. A `MODS_SEARCH_TOKEN` secret (a personal token, no scopes; the script reads it as
  `SEARCH_TOKEN`) gives it a limit of its own.

## Data

At build time (`src/mods/server/catalog.ts`) the registry is enriched with:

| Source | Used for | Without it |
| ------ | -------- | ---------- |
| the latest version's package file | tags (shown as published; see [Tags](#tags)), sides and platforms (any entry's), dependencies, the default variant (among those with a `server` entry, else a `client` one: for a `lip.toml` version the default `""`, then `client`, then the others by name; for a `tooth.json` version `client`, then `""`, then the others — rule A2, which LeviLauncher and LeviLauncher-Android use for the client) | — |
| every version's package file | "Required by", Game Version, `games`, and v5 `builds` (every version's dependency ranges, followed per side to `bds` and `minecraft` versions, plus LeviLamina's 26.x+ `bedrock-runtime-data` dependency and frozen pre-26.x historical map), each version's sides, platforms and LeviLamina range | — |
| GitHub GraphQL (`GITHUB_TOKEN`) | where renamed repositories live, stars, release dates, creation date, license (SPDX id; `src/mods/data/licenses.ts` overrides the few GitHub cannot tell), organization owner | links keep the id's path, no stars, dates are when the build first saw a version, no "Newest" sort and no License filter |
| GitHub REST releases (`GITHUB_TOKEN`; one request per repository, as GraphQL refuses release files for a batch) | downloads: release files' download counts, over every release | no downloads (they count as 0 in the popularity) |
| `docs/showcase/showcase.json` at the tag of the version a mod's page shows (its default variant's latest version) | the Gallery tab (`src/mods/server/showcase.ts`) | no Gallery tab |
| each mod's logo (`info.logo`, a `tooth.json`'s `avatar_url`; `https://` only) | the icon in rows and on pages, downloaded once and scaled with [sharp](https://sharp.pixelplumbing.com) (a devDependency) to 96/144/288 px WebP under `/mods/icons/` (`src/mods/server/icons.ts`), served with `srcset` | no logo, or one that does not load: a drawn one (see [Drawn logos](#drawn-logos)); one sharp cannot read: the original file |

### Drawn logos

A mod without a logo that loads gets one drawn at build time (`src/mods/server/logo-art.ts`), scaled like any other,
in the manner of the logos mods ship: a small vector scene of textured isometric blocks under a sky, with an emblem
for what the mod is about, and the owner's GitHub avatar as a round badge in the bottom-right corner. There is no
text: the name is next to the logo wherever it is shown.

- **Topic**: words in the name (and repository name) weigh most, then the tags, then the description; Latin words
  match whole words (camelCase split, plurals and `-ing`/`-er`/`-ed` forms), Chinese anywhere. A topic gives the
  emblem's icon (a [Lucide](https://lucide.dev) icon, `lucide-static`, a devDependency) and the materials that suit
  it (an economy mod: gold, quartz or planks; a script engine: circuitry, obsidian or quartz); a mod that matches
  none gets a general icon and any material.
- **Everything else** is one choice per dimension, seeded by the id, so a mod keeps its logo from build to build:
  the block that carries the emblem and what the others are made of (17 materials, each drawn with its own
  texture: grass, stone, ore, planks, bricks, gold, crystal, obsidian, copper, ice, quartz, leaves, iron, circuitry,
  magma, lamps, explosives); the layout (one block, two side by side, a tower, steps, a corner or a platform, on the
  ground or floating over hanging rock); the emblem (on a plate on the block's face, in a coin floating above it, or
  as a hologram over it); the sky (day, dusk, night, a studio light or pastel); and what is in the air (sparkles,
  motes, small cubes, or nothing).
- **No two alike**: in id order, a mod whose icon, material and emblem an earlier mod already has is planned
  again (another seed, or its second topic) — up to a dozen times.
- The API's `logo` for such a mod is the drawn logo's 288 px WebP (the owner's avatar only in a build without sharp).

### Galleries

A mod gets a Gallery tab by committing `docs/showcase/showcase.json` and the files it lists to its
repository and tagging a version. Like the README, the gallery is read at the tag of the version the mod's page shows (its default
variant's latest version), never the default branch, so it changes with the next release (a new version tag starts a build).

```json
{
  "items": [
    {
      "kind": "video",
      "src": "teleport.mp4",
      "poster": "teleport.webp",
      "width": 1280,
      "height": 720,
      "title": { "en": "Teleport between waystones", "zh-CN": "在传送石之间传送" },
      "caption": { "en": "One sentence a player cares about." }
    }
  ]
}
```

- `kind`: `image` (WebP, PNG, JPEG), `video` (MP4, WebM; `poster` is an image) or `svg`; `src` is a file
  name in `docs/showcase/`. `title` is required, `caption` optional; each is a string or
  `{ "en", "zh-CN", "zh-Hant" }` (`zh-Hans` is read as `zh-CN`, `zh-HK` and `zh-TW` as `zh-Hant`; Traditional Chinese
  falls back to Simplified, then English). The first item is
  shown large. At most 24 items, 8 MB per file, 30 MB per mod.
- The build copies the files into the site (`/mods/showcase/<owner>/<repo>/`), so they are served with the right
  types. Files that are missing, too large or not what their extension says are left out, and so are SVGs that
  could run script or load anything when opened on their own (scripts, event handlers, links, external
  references; embedded `data:image/png|webp|jpeg` sprites and `#id` references are fine). The build log says
  what it left out (`showcase: …`).

**Default order** (relevance without a search, and the JSON's order; `src/mods/lib/ranking.ts`), worked out over the
whole catalogue at every build, one row per repository: two orders take turns, quality first — places 1, 3, 5 … go
to the best quality not shown yet, places 2, 4, 6 … to the best trend not shown yet — so the first page always
shows what is being installed right now, mostly new mods, next to the catalogue's best.

- **Quality**: negative-binomial GLMs give the stars and dependents a mod like it would get (stars: covariates fixed
  before anyone could star it, chosen by BIC — age (from the repository's creation), owner, logo, license, a
  featured tag, sides; dependents: age only); a Poisson–Gamma model gives the posterior of its quality θ from its
  actual stars and dependents against those; and each game version it is behind the newest costs ln q, q being how
  often the catalogue's mods keep supporting the next version.
- **Trend**: how many times a day the mod is installed now — the downloads of its releases from the last 30 days
  over the days since the oldest of them — with a Poisson–Gamma posterior of that rate λ fitted over the
  catalogue. A mod without a release in that time has none. (GitHub does not say who starred most repositories
  when, so stars cannot make a trend.)
- Neither uses its posterior's mean but one draw from it, seeded by the build's day (UTC) and the repository
  (Thompson sampling): a mod known from many stars or installs keeps its place, a young or little-known one comes
  up some days, and the order changes every day (Discover starts a deploy on the first run of each day).

The build log prints both models and the day.

### Popularity, and what rows show

**Popularity** (the Popularity sort and the heat value, `src/mods/lib/popularity.ts`) is lip's rule, the same on
the site, in lip and in LeviLauncher (LeviLauncher-Android v1.7.2 has none), worked out over the whole listing
(`index.json`, never a search's or filter's result), N mods: `aboveS` and `aboveD` are how many mods have more stars and more release downloads (unknown downloads
count as 0), `k = max(aboveS, aboveD)`, and the percentile `p = k / N` (lower is more popular). The **heat** rows
show is `round(sqrt((S[k] + 1) × (D[k] + 1))) − 1`, S and D being every mod's stars and downloads from most to
least. [`src/mods/lib/testdata/heat.json`](lib/testdata/heat.json) is the fixture lip and LeviLauncher check
themselves against.

The sorts (no ascending toggle; the last tie-break is the lower-case id):

| Sort | Order |
| ---- | ----- |
| Relevance | the search score, else the default order below; then as Popularity |
| Popularity | `p` ascending, then the latest update |
| Updated | the latest update, then `p` |
| Newest | `created` (the first release, else the repository's creation), then `p` |

A row's stats, as on the mod page's header: heat (Minecraft's fire) · updated, a zero heat left out; downloads,
stars and "Required by" are not shown (downloads and stars make the heat; the dependents are in the Dependencies
tab). Rows give numbers in the
language's compact form (`Intl.NumberFormat` `notation: "compact"`, one decimal at most: 1.7K, 1.7万, 1.7萬) and
the update relative ("3 days ago"), the tooltip both exactly; the mod page gives full numbers and dates
("Mar 5, 2026", "2026年3月5日").

### Tags

Nothing is curated by hand beyond `repos.txt`: a mod's tags are its package file's `info.tags`, and the JSON carries
them untouched. The pages read them through `src/mods/data/featured-tags.ts`:

- a tag is compared in lower case (`Utility` is `utility`); a `namespace:` prefix stays part of it (`category:utility` is a
  tag of its own);
- tags that say what the side and platform already say, or that nearly every mod has, are never shown: `platform:*`,
  `type:*`, `levilamina`, `ll`, `mod`, `plugin`, `native`, `client`, `server`, `minecraft-bedrock`;
- the featured tags below come first, with an icon, a translated name and the tag itself in grey beside it. A mod is
  under one only when it has that very tag: there are no aliases, so `tp` or `money` is a plain tag of its own.

lip v0.46.0 (`CatalogQuery.FeaturedTags`) and LeviLauncher v1.2.0-beta.5 (`internal/modindex/featured.go`) read tags
the older way: they still count aliases as a featured tag (`money` as `economy`; `teleport`, `tp` and `waystones` as
`transportation`; `chat` as `social`; `visual`, `hud`, `bugfix`, `protocol` … as `utility`; `land`, `anticheat` …
as `management`), and LeviLauncher still drops a `category:` prefix. So a mod with only such a tag is under a
featured tag there and not here.

To be found under a featured tag, give the mod that tag — lip's [recommended tags](https://levimc.org/lip/concepts/lip_toml.html#recommended-tags)
are the same list. They are [Modrinth's mod categories](https://api.modrinth.com/v2/tag/category), with its ids and in its
order.

| Tag | Name |
| --- | ---- |
| `adventure` | Adventure |
| `cursed` | Cursed |
| `decoration` | Decoration |
| `economy` | Economy |
| `equipment` | Equipment |
| `food` | Food |
| `game-mechanics` | Game mechanics |
| `library` | Library |
| `magic` | Magic |
| `management` | Management |
| `minigame` | Minigame |
| `mobs` | Mobs |
| `optimization` | Optimization |
| `social` | Social |
| `storage` | Storage |
| `technology` | Technology |
| `transportation` | Transportation |
| `utility` | Utility |
| `worldgen` | World generation |

Every other tag follows, most used first. `lse`, `quickjs` and `nodejs` are ordinary tags: LegacyScriptEngine plugins
rarely declare their dependency on it, so these are how they are found.

### What is listed

The registry has every package lip installs, so it also holds what is not a mod. The listing
(search, filters, counts, sitemap) has only mods; `src/mods/lib/listing.ts` decides,
from each package's latest manifest and its repository, again on every build:

| Package | Shown as | Why |
| ------- | -------- | --- |
| places files, but none under `plugins/` or `mods/` nor where the game loads packs and worlds from (`behavior_packs/`, `resource_packs/`, `worlds/`, `world_templates/`, … at any depth, or `.mcpack`/`.mcaddon`/`.mcworld`/`.mctemplate` files): images, scripts, programs, skin packs (lip installs them nowhere) | excluded: no page | not a mod |
| a GitHub template, or a repository named `…-template`, `-example`, `-demo`, `-sample`, `-test` | excluded: no page | not a mod |
| LeviLamina and everything it depends on | unlisted: its page stays for dependency cards | the platform |
| another id of a repository the index already has (renamed, transferred, differing in case) | unlisted: its page points to the listed one as canonical | listed once, under the name GitHub serves it as, else the latest version |

A package whose manifest places nothing (older manifests often list no files) is
listed. Whether it depends on LeviLamina does not matter. The build log prints every package left out and why (`listing: …`).

What a listed package is (`kinds`, `lib/listing.ts` kindsOf) is read from its latest version's entries, together:

- an entry with `"@modpack" = "*"`: the package is a `modpack`, and nothing else;
- else each entry's assets that say what they hold: `mcmod` a `mod`, `mcpack` and `mcaddon` an `addon`, `mcworld`
  a `world`; an entry with any of them is judged by them alone;
- else where the entry's `place` puts files: `plugins/` or `mods/` a `mod`; pack folders or `.mcpack`/`.mcaddon`
  an `addon`; `worlds/`, `world_templates/`, `minecraftWorlds/` or `.mcworld`/`.mctemplate` a `world`;
- nothing to tell by (no package file, nothing placed): a `mod`.

## Development

It is part of levimc.org's one package: `npm ci` at the repository root (Node.js 22.22 or later), and every command
from there. Set `GITHUB_TOKEN` for the build to get the GitHub data, as CI does.

```bash
npm run dev:mods     # http://localhost:5173/mods/, every page rendered on request
```

The app writes its build into its working directory, so `scripts/mods/run.mjs` runs it in `.build/mods/` (Vite's
root is `src/mods/`), with `MODS_REPOS_FILE` naming `content/mods/repos.txt` and the registry cache in
`.cache/mods/registry.json`.

| Command | What it does |
| --- | --- |
| `node scripts/mods/run.mjs build` | client build, SSR build, then `prerender.mjs` writes every page, the hero paintings and `sitemap.xml` to `.build/mods/dist/` (the site's `/mods/`), the pages in the other languages to `dist-locales/<lang>/` (the site's `/<lang>/mods/`; the files they load stay under `/mods/`), and the JSON to `dist-api/` (the site's `/api/`). `npm run build -- mods` does this and copies them into the site's `dist/` (which `npm run build -- main` made) |
| `node scripts/mods/run.mjs preview` | serves that build the way GitHub Pages does, on <http://127.0.0.1:4173/mods/> (`--port` for another port) |
| `node scripts/mods/run.mjs linkcheck` | checks every internal link and anchor in the build |
| `npm run budget` | `node scripts/mods/run.mjs budget`: checks the size budgets of the built home page, JavaScript and CSS |
| `npm run smoke -- mods` | browser test of the build, every mod page included (`scripts/mods/smoke.mjs`). It starts the preview itself, on a free port; `node scripts/mods/run.mjs smoke` runs it against a preview that is running on port 4173. Playwright is a devDependency: `npx playwright install chromium` once per machine |
| `npm run typecheck` | `tsc --noEmit` over the TypeScript and the JavaScript of the whole repository |
| `npm run lint` | ESLint (typescript-eslint, React hooks) over the whole repository, no warnings allowed |
| `npm test` | unit tests (`node:test`; the whole repository's). This app's: package files (against lip's golden data), query parsing and filters, tags, licenses, search, URLs, README rendering, prerendering |

## Layout

```
src/mods/
  index.html          page template (the kit's pre-paint script and fonts, the listing's view/pending script)
  vite.config.ts      base /mods/, the head scripts, the dev server that renders every page like the build
  prerender.mjs       renders /mods/, /mods/<id>/ and 404.html into dist/ (and /<lang>/mods/… into dist-locales/<lang>/), plus the JSON
                      (dist-api/), the hero paintings and sitemap.xml
  entry-client.tsx    hydrates a prerendered page
  entry-server.tsx    renders one page (prerender and dev server)
  App.tsx             shell: LeviMC bar, page, footer
  base-path.ts        BASE, the site's path on levimc.org (`/mods/`)
  i18n.ts             interface strings (en, zh-CN, zh-Hant); locales.ts lists the languages and their URL segments
  kit-ui.ts           the kit components the site uses
  types.ts            the shapes of the catalogue, a mod and the JSON
  page-data.ts        the data embedded in a prerendered page; page-store.ts fetches it as the reader navigates
  styles.css          the app's styles, on the kit's theme
  data/               featured tags (with their groups), license families, sides, sprite names
  pages/              home, mod and 404 pages
  components/         listing (search, toolbar, filters, rows), mod page (header, tabs, versions,
                      dependencies, sidebar, install buttons and panel), README renderer
  lib/                catalogue query (parse/serialize/run), search, package files (lip.toml, tooth.json), URLs, markdown helpers
  server/             build-time data: registry, catalogue, GitHub, JSON, icons, galleries, hero paintings
  public/             icon.png
  **/*.test.ts        unit tests, beside what they test
content/mods/repos.txt  the repositories the catalogue is built from (see Registry)
scripts/mods/           run.mjs (dev, build, preview, checks), discover.mjs (proposes new repositories in pull requests),
                        preview.mjs, smoke.mjs, budget.mjs
```

The build's output (`.build/mods/`) and the registry cache (`.cache/mods/`) are git-ignored.

## Design system

Colours, fonts, components and the whole LeviMC chrome (the bar on top, the footer) come from the kit, which is
beside this app in [`src/kit`](../kit/README.md) and imported by relative path (`../kit/components/…`). The bar and
footer links into the rest of levimc.org (Home, Blog, …) load in full (`KitRouterLink`,
`src/mods/components/router-link.tsx`): only `/mods/` and `/<lang>/mods/` are this app.

## Deployment

levimc.org's build (`npm run build`, `scripts/build.mjs`) builds this app after the site itself and copies its
`dist/` to the site's `/mods/`, each `dist-locales/<lang>/` to `/<lang>/mods/` and `dist-api/` to `/api/`;
`.github/workflows/deploy.yml` runs it on every push to `main` (a merged discovery pull request among them) and
whenever `.github/workflows/discover.yml` (hourly) sees a repository in `repos.txt` gain, lose or move a version tag,
so the site picks up new versions. `.github/workflows/ci.yml` lints, tests and builds it with the rest of the site on
every pull request.
