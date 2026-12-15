#!/usr/bin/env node
// Minecraft Bedrock Dedicated Server release versions behind /api/v5/mc/bds/versions/ (and legacy
// /api/v4/mc/versions/), sourced from src/versions/bds.json. Mojang's download API names only the latest
// release of each download, so the history is this file: every run adds the version Mojang names now,
// if it is new.
//
//   node src/versions/bds.mjs            # fetch, merge, write src/versions/bds.json when it changed
//   node src/versions/bds.mjs --dry-run  # fetch and merge, print what would change
//
// Keys are lip's `<side>/<platform>` (platform: a .NET RID); each value lists the release versions, newest first,
// exactly as Mojang spells them (`1.16.1.02` keeps its zero: it is part of the download's file name). Previews and
// the Java server are not listed. Prints the added versions, one `<key> <version>` per line.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VERSION_RE, compareDesc, formatJson } from './common.mjs';

export { compareDesc };

export const FILE = join(dirname(fileURLToPath(import.meta.url)), 'bds.json');

export const SOURCE = 'https://net-secondary.web.minecraft-services.net/api/v1.0/download/links';

/** Mojang's `downloadType` → our key. A new download is one line here. */
export const DOWNLOADS = {
  serverBedrockWindows: 'server/win-x64',
  serverBedrockLinux: 'server/linux-x64',
};

/** The latest release per key, from the download API's answer: `{ "server/win-x64": "1.26.63.1", … }`. */
export function latestOf(answer) {
  const out = {};
  for (const { downloadType, downloadUrl } of answer?.result?.links ?? []) {
    const key = DOWNLOADS[downloadType];
    if (!key) continue;
    const version = /bedrock-server-([\d.]+)\.zip$/.exec(downloadUrl ?? '')?.[1];
    if (!version || !VERSION_RE.test(version)) throw new Error(`${downloadType}: no version in ${downloadUrl}`);
    out[key] = version;
  }
  for (const key of Object.values(DOWNLOADS)) {
    if (!out[key]) throw new Error(`the download API names no ${key}`);
  }
  return out;
}

/** `versions` with each latest version added (unless the same version is there already); returns what was added. */
export function merge(versions, latest) {
  /** @type {Record<string, string[]>} */
  const next = {};
  /** @type {Array<[string, string]>} */
  const added = [];
  for (const key of new Set([...Object.keys(versions), ...Object.keys(latest)])) {
    const list = [...(versions[key] ?? [])];
    const v = latest[key];
    if (v && !list.some((have) => compareDesc(have, v) === 0)) {
      list.push(v);
      added.push([key, v]);
    }
    next[key] = list.sort(compareDesc);
  }
  return { versions: next, added };
}

export const format = formatJson;

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const res = await fetch(SOURCE, {
    // The API answers browsers only.
    headers: {
      'user-agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36',
    },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`${SOURCE}: HTTP ${res.status}`);
  const latest = latestOf(await res.json());
  const { versions, added } = merge(JSON.parse(readFileSync(FILE, 'utf8')), latest);
  for (const [key, v] of added) console.log(`${key} ${v}`);
  if (!added.length) console.error(`no new version (latest: ${JSON.stringify(latest)})`);
  else if (!dryRun) writeFileSync(FILE, format(versions));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
