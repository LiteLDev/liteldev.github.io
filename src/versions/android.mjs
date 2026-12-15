#!/usr/bin/env node
// Minecraft Android versions behind /api/v5/mc/android/versions/ (src/versions/android.json),
// synced monotonically from minecraft-linux/mcpelauncher-versiondb.
//
//   node src/versions/android.mjs            # fetch, merge, write src/versions/android.json when it changed
//   node src/versions/android.mjs --dry-run  # fetch and merge, print what would change
//
// Keys are Android ABIs (currently `arm64-v8a`); each value lists `{ code, version, beta }` newest first.
// Prints added entries, one `<abi> <version> (<code>)` per line.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ANDROID_VERSION_RE, compareDesc, formatJson } from './common.mjs';

export const FILE = join(dirname(fileURLToPath(import.meta.url)), 'android.json');

export const SOURCE =
  'https://raw.githubusercontent.com/minecraft-linux/mcpelauncher-versiondb/master/versions.arm64-v8a.json.min';

export const ABI = 'arm64-v8a';

/** Newest first: version descending, then version code descending. */
export function compareEntries(a, b) {
  return compareDesc(a.version, b.version) || b.code - a.code;
}

/**
 * Validate and parse upstream `[code, version, beta]` rows into `{ code, version, beta }` entries.
 * @param {unknown} raw
 */
export function parseUpstream(raw) {
  if (!Array.isArray(raw)) throw new Error('upstream android versiondb must be an array');
  const byCode = new Map();
  for (let i = 0; i < raw.length; i++) {
    const row = raw[i];
    if (!Array.isArray(row) || row.length !== 3) {
      throw new Error(`invalid row at index ${i}: expected [code, version, beta]`);
    }
    const [code, version, beta] = row;
    if (!Number.isInteger(code) || code <= 0) {
      throw new Error(`invalid code at index ${i}: ${String(code)}`);
    }
    if (typeof version !== 'string' || !ANDROID_VERSION_RE.test(version)) {
      throw new Error(`invalid version at index ${i}: ${String(version)}`);
    }
    if (beta !== 0 && beta !== 1) {
      throw new Error(`invalid beta flag at index ${i}: ${String(beta)}`);
    }
    byCode.set(code, { code, version, beta: beta === 1 });
  }
  return [...byCode.values()].sort(compareEntries);
}

/** @typedef {{ code: number, version: string, beta: boolean }} AndroidEntry */

/**
 * Monotonically merge incoming ABI entries into `current` by `code`.
 * Existing historical codes are never dropped even if upstream drops them; metadata is updated cleanly if changed.
 */
export function merge(current, incoming) {
  /** @type {Record<string, AndroidEntry[]>} */
  const next = {};
  /** @type {Array<[string, AndroidEntry]>} */
  const added = [];
  for (const abi of new Set([...Object.keys(current), ...Object.keys(incoming)])) {
    const byCode = new Map();
    for (const item of current[abi] ?? []) {
      byCode.set(item.code, { code: item.code, version: item.version, beta: Boolean(item.beta) });
    }
    for (const item of incoming[abi] ?? []) {
      const clean = { code: item.code, version: item.version, beta: Boolean(item.beta) };
      const prev = byCode.get(clean.code);
      if (!prev) {
        byCode.set(clean.code, clean);
        added.push([abi, clean]);
      } else if (prev.version !== clean.version || prev.beta !== clean.beta) {
        byCode.set(clean.code, clean);
      }
    }
    next[abi] = [...byCode.values()].sort(compareEntries);
  }
  added.sort((a, b) => compareEntries(a[1], b[1]));
  return { versions: next, added };
}

export const format = formatJson;

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const res = await fetch(SOURCE, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`${SOURCE}: HTTP ${res.status}`);
  const entries = parseUpstream(await res.json());
  if (!entries.length) throw new Error(`${SOURCE}: upstream returned no versions`);

  const currentText = readFileSync(FILE, 'utf8');
  const current = JSON.parse(currentText);
  const { versions, added } = merge(current, { [ABI]: entries });
  const nextText = format(versions);

  for (const [abi, entry] of added) {
    console.log(`${abi} ${entry.version} (${entry.code})`);
  }
  if (!added.length && nextText === currentText) {
    console.error(`no new version (latest: ${versions[ABI]?.[0]?.version ?? 'none'})`);
  } else if (!dryRun && nextText !== currentText) {
    writeFileSync(FILE, nextText);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
