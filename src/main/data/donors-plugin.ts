// Vite plugin: the supporters /support/ lists as scripts/donors.mjs merged them at build time
// (public/donors.csv + OpenCollective + Afdian) into .cache/donors/supporters.json, through
// virtual:donors. Without that file — a fresh checkout, `npm run dev` before any build — the CSV
// alone, so the page always has something to show.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin as VitePlugin, ViteDevServer } from 'vite';
import { parseDonorsCsv, type DonorEntry } from './donors.ts';

const ID = 'virtual:donors';
const RESOLVED = '\0donors';
const CACHE = '.cache/donors/supporters.json';
const CSV = 'public/donors.csv';

function isDonorEntry(value: unknown): value is DonorEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Record<string, unknown>;
  return ['name', 'amount', 'message', 'date', 'link'].every((key) => typeof entry[key] === 'string');
}

function readDonors(root: string, warn: (message: string) => void): DonorEntry[] {
  const cache = join(root, CACHE);
  if (existsSync(cache)) {
    try {
      const parsed: unknown = JSON.parse(readFileSync(cache, 'utf8'));
      const donors = (parsed as { donors?: unknown }).donors;
      if (Array.isArray(donors) && donors.every(isDonorEntry)) return donors;
      warn(`${CACHE}: no list of supporters in it; reading ${CSV}`);
    } catch (error) {
      warn(`${CACHE}: ${String(error).split('\n')[0]}; reading ${CSV}`);
    }
  }
  return parseDonorsCsv(readFileSync(join(root, CSV), 'utf8'));
}

export function levimcDonors(): VitePlugin {
  // the repository root (public/, .cache/), where every build runs; Vite's root is src/main
  const root = process.cwd();
  let donors: DonorEntry[] | null = null;

  return {
    name: 'levimc-donors',
    resolveId(id) {
      return id === ID ? RESOLVED : null;
    },
    load(id) {
      if (id !== RESOLVED) return null;
      donors ??= readDonors(root, (message) => this.warn(message));
      return `export const donors = ${JSON.stringify(donors)};`;
    },
    configureServer(server: ViteDevServer) {
      // `npm run dev` does not fetch the platforms; editing the CSV still updates the page
      const csv = join(root, CSV);
      server.watcher.add(csv);
      server.watcher.on('change', (file) => {
        if (file !== csv) return;
        donors = null;
        const module = server.moduleGraph.getModuleById(RESOLVED);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}
