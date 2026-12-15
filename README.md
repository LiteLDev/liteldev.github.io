# levimc.org

[![standard-readme compliant](https://img.shields.io/badge/readme%20style-standard-brightgreen.svg?style=flat-square)](https://github.com/RichardLitt/standard-readme)

Source of the LeviMC website at [levimc.org](https://levimc.org/), including Resources and the project docs.

It is one static site, built by one package into `dist/`:

| Folder | What |
| --- | --- |
| `src/main/` | levimc.org itself: home, about, community, support and the blog |
| `src/mods/` | Resources (`/mods/`) |
| `src/kit/` | the shared design system and the docs engine ([README](src/kit/README.md)) |
| `src/versions/` | Minecraft's version APIs (`/api/v5/mc/{bds,gdk,android}/versions/` and compatibility copy `/api/v4/mc/versions/`) |
| `content/` | what the site says: the blog, the list of mods, the tutorials, the FAQ and every project's docs ([README](content/README.md)) |
| `public/` | static files of levimc.org itself |
| `doxygen/` | LeviLamina's API reference (`/LeviLamina/api/`), made by Doxygen after the build |
| `scripts/` | the build and its checks |

## Install

This project needs Node.js 22.22 or later.

```sh
npm ci
```

## Usage

```sh
# Start a development server
npm run dev                  # levimc.org itself
npm run dev:mods             # Resources
npm run dev:docs -- lip      # one docs site (node scripts/docs-sites.mjs list)

# Build the whole static site into dist/
npm run build

# Check the sources
npm run typecheck            # TypeScript and JavaScript
npm run lint                 # ESLint, no warnings allowed
npm test                     # unit tests

# Check the built site
npm run linkcheck            # every link
npm run budget               # size budgets of Resources
npm run smoke                # the browser checks (npx playwright install chromium, once)

# Serve dist/ at http://127.0.0.1:4173/
npm run preview
```

`npm run build -- main docs` builds only those parts (`main`, `mods`, `docs`, `search`). The Mods build reads each
repository from GitHub: set `GITHUB_TOKEN` to avoid its rate limits. `npm run smoke -- docs mods` runs only those
checks (`main`, `chrome`, `docs`, `mods`, `prefs`).

The Supporters section of `/support/` is gathered at build time — `npm run build` runs `scripts/donors.mjs` before
the site's build — from three sources: `public/donors.csv` (still served at `/donors.csv`),
OpenCollective (`OPENCOLLECTIVE_SLUG`, default `levimc`; `OPENCOLLECTIVE_TOKEN` optionally raises its rate
limit) and Afdian (`AFDIAN_USER_ID`, default the public id behind `afdian.com/a/liteldev`; it and
`AFDIAN_TOKEN` come from `afdian.com/dashboard/dev`). With `AFDIAN_TOKEN` set, Afdian's creator API is asked,
which adds amounts, first payment dates and the messages donors left with their orders; without it, the
public sponsor list Afdian's page shows is used (names and links only). The sources are merged — a supporter who is in the CSV and on a platform is listed as
the CSV spells them — into `.cache/donors/supporters.json`. `deploy.yml` passes `AFDIAN_USER_ID`,
`AFDIAN_TOKEN` and `OPENCOLLECTIVE_TOKEN` from the repository's secrets. `node scripts/donors.mjs --offline`
merges the last fetched copies instead of asking the platforms, and `npm run dev` shows the CSV (or the last
build's cache) without fetching anything.

LeviLamina's API reference is made after the build, when Doxygen is installed: `bash doxygen/build.sh`.

Workflows (`.github/workflows/`):

- `ci.yml`, on every pull request: lint, the unit tests and the build. The other checks above are run by hand before
  a pull request.
- `deploy.yml`, on every push to `main` and when `discover.yml` or `versions-gdk.yml` starts it: builds the site and publishes it.
- `discover.yml`, every hour: adds new Minecraft BDS releases to `src/versions/bds.json` (`src/versions/bds.mjs`), syncs
  Android versions to `src/versions/android.json` (`src/versions/android.mjs`), takes the mod repositories GitHub no
  longer serves out of `content/mods/repos.txt` and commits them; starts a deploy when it committed or when a mod's
  version tags, LeviLamina or BeDD changed (`scripts/sources.mjs`); proposes newly found mod repositories in pull
  requests (`scripts/mods/discover.mjs`).
- `versions-gdk.yml`, on Mojang's release-window schedule (and `workflow_dispatch`): queries Xbox Live for Minecraft
  Windows GDK `release` and `preview` packages, verifies `.msixvc` MD5 across mirrors, updates `src/versions/gdk.json`
  (`src/versions/gdk.mjs`), and starts a deploy when it changed. Needs the repository secrets `GDK_REFRESH_TOKEN` (MSA
  OAuth2 refresh token; skips gracefully when unset) and `GDK_SECRET_TOKEN` (token with `secrets: write` to rotate
  `GDK_REFRESH_TOKEN`).

What the workflows keep in the Actions cache, each under a key made from everything it depends on: `node_modules`
(`.github/actions/setup-node/`, by `package-lock.json`), what the Mods build read from the mods' repositories
(`.cache/mods/`), what `/support/` fetched from OpenCollective and Afdian (`.cache/donors/`) and, in `deploy.yml`,
LeviLamina's API reference (by LeviLamina's commit, Doxygen's version, `doxygen/` and the docs' navigation).

## Contributing

PRs accepted. Open an issue at [LiteLDev/liteldev.github.io](https://github.com/LiteLDev/liteldev.github.io/issues) for anything else.

## License

[MIT](LICENSE) © LeviMC
