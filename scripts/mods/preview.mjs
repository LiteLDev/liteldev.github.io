// Serves the built site like GitHub Pages (`node scripts/mods/run.mjs preview`, in .build/mods/): dist/ at /mods/, dist-locales/<lang>/ at
// /<lang>/mods/, dist-api/ at /api/ and src/versions/*.json at /api/v5/mc/{bds,gdk,android}/versions/ (and /api/v4/mc/versions/), as the levimc.org build puts them.
//   node scripts/mods/preview.mjs [--port 4173] [--host 127.0.0.1]
import { createServer } from "node:http";
import { createReadStream, existsSync, readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createPagesServer, resolvePagesPath } from "../../src/kit/scripts/serve-pages.mjs";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const VERSION_API_FILES = new Map([
  ["/api/v5/mc/bds/versions/", join(REPO, "src/versions/bds.json")],
  ["/api/v5/mc/bds/versions/index.json", join(REPO, "src/versions/bds.json")],
  ["/api/v4/mc/versions/", join(REPO, "src/versions/bds.json")],
  ["/api/v4/mc/versions/index.json", join(REPO, "src/versions/bds.json")],
  ["/api/v5/mc/gdk/versions/", join(REPO, "src/versions/gdk.json")],
  ["/api/v5/mc/gdk/versions/index.json", join(REPO, "src/versions/gdk.json")],
  ["/api/v5/mc/android/versions/", join(REPO, "src/versions/android.json")],
  ["/api/v5/mc/android/versions/index.json", join(REPO, "src/versions/android.json")],
]);

const args = process.argv.slice(2);
const opt = (name, fallback) => (args.includes(name) ? args[args.indexOf(name) + 1] : fallback);
const port = Number(opt("--port", "4173"));
const host = opt("--host", "127.0.0.1");

const handler = (dist, base) => createPagesServer({ dist, base }).listeners("request")[0];
const servePages = handler("dist", "/mods/");
const serveApi = handler("dist-api", "/api/");
const locales = (existsSync("dist-locales") ? readdirSync("dist-locales", { withFileTypes: true }) : [])
  .filter((d) => d.isDirectory())
  .map((d) => ({ dist: `dist-locales/${d.name}`, base: `/${d.name}/mods/` }))
  .map((l) => ({ ...l, serve: handler(l.dist, l.base) }));

const server = createServer((req, res) => {
  const path = (req.url ?? "/").replace(/^\/{2,}/, "/");
  if (path.startsWith("/api/")) {
    const url = new URL(path, "http://localhost");
    const versionFile = VERSION_API_FILES.get(url.pathname);
    if (versionFile && existsSync(versionFile)) {
      res.writeHead(200, { "content-type": "application/json; charset=utf-8", "cache-control": "no-cache" });
      if (req.method === "HEAD") return res.end();
      createReadStream(versionFile).pipe(res);
      return;
    }
    if (VERSION_API_FILES.has(`${url.pathname}/`)) {
      const location = `${url.pathname}/${url.search}`;
      res.writeHead(301, { location, "content-type": "text/html; charset=utf-8" });
      res.end(`<html><body>Moved to <a href="${location}">${location}</a></body></html>`);
      return;
    }
    return serveApi(req, res);
  }
  // /zh-Hans/mods (no slash) too: its server answers it with a redirect to /zh-Hans/mods/
  const locale = locales.find((l) => path.startsWith(l.base) || path.split(/[?#]/)[0] === l.base.slice(0, -1));
  if (!locale) return servePages(req, res);
  // a page that does not exist in another language gets the 404 page of dist/ (GitHub Pages: the site's 404.html)
  const pathname = new URL(path, "http://localhost").pathname;
  return resolvePagesPath(locale.dist, locale.base, pathname).status === 404 ? servePages(req, res) : locale.serve(req, res);
});
server.listen(port, host, () =>
  console.log(`GitHub Pages emulation: http://${host}:${port}/mods/, ${locales.map((l) => l.base).join(", ")} and /api/`),
);
