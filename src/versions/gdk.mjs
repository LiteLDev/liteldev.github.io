#!/usr/bin/env node
// Minecraft Windows GDK versions behind /api/v5/mc/gdk/versions/ (src/versions/gdk.json).
// Pure Node.js 22 Xbox Live update fetcher with ECDSA P-256 ProofOfPossession device auth and
// streaming multi-mirror MD5 verification.
//
//   GDK_REFRESH_TOKEN=... node src/versions/gdk.mjs             # fetch, verify MD5, backfill missing MD5s, write gdk.json
//   GDK_REFRESH_TOKEN=... node src/versions/gdk.mjs --dry-run   # fetch and merge without downloading MD5s or writing
//   GDK_REFRESH_TOKEN=... node src/versions/gdk.mjs --skip-md5  # fetch and merge without downloading MD5s
//
// Environment:
//   GDK_REFRESH_TOKEN    MSA OAuth2 refresh token. When unset/empty, exits 0 with a message to stderr.
//   GDK_NEXT_TOKEN_FILE  Optional file path where a rotated MSA refresh_token is written atomically (mode 0600).

import { createHash, generateKeyPairSync, randomUUID, sign } from 'node:crypto';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MD5_RE, VERSION_RE, compareDesc, formatJson } from './common.mjs';

export const FILE = join(dirname(fileURLToPath(import.meta.url)), 'gdk.json');

export const MSA_CLIENT_ID = '00000000402b5328';
export const MSA_SCOPE = 'service::user.auth.xboxlive.com::MBI_SSL';

export const CHANNELS = {
  release: '7792d9ce-355a-493c-afbd-768f4a77c3b0',
  preview: '98bd2335-9b01-4e4c-bd05-ccc01614078b',
};

const CHANNEL_IDENTITIES = {
  release: 'microsoft.minecraftuwp',
  preview: 'microsoft.minecraftwindowsbeta',
};

const EXTRA_HOSTS_BY_SOURCE_HOST = {
  'assets1.xboxlive.com': [
    'assets1.xboxlive.cn',
    'd1.xboxlive.cn',
    'd2.xboxlive.cn',
    'xvcf1.xboxlive.com',
    'xvcf2.xboxlive.com',
    'd1.xboxlive.com',
    'd2.xboxlive.com',
  ],
  'assets2.xboxlive.com': [
    'assets2.xboxlive.cn',
    'd1.xboxlive.cn',
    'd2.xboxlive.cn',
    'xvcf1.xboxlive.com',
    'xvcf2.xboxlive.com',
    'd1.xboxlive.com',
    'd2.xboxlive.com',
  ],
};

const FILETIME_EPOCH_OFFSET_SECONDS = 11644473600n;
const FILETIME_TICKS_PER_SECOND = 10000000n;

/** Newest first: version descending, then timestamp descending. */
export function compareEntries(a, b) {
  return compareDesc(a.version, b.version) || (b.timestamp ?? 0) - (a.timestamp ?? 0);
}

/**
 * Convert a GDK package version or filename (e.g. `1.26.7003.0` or
 * `Microsoft.MinecraftUWP_1.26.7003.0_x64__8wekyb3d8bbwe.msixvc`) into the 4-segment display version
 * (`1.26.70.03`).
 * @param {string} raw
 * @returns {string}
 */
export function prettifyGdkVersion(raw) {
  const match = /(\d+)\.(\d+)\.(\d+)\.(\d+)/.exec(raw);
  if (!match) throw new Error(`cannot parse GDK version from: ${raw}`);
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const packed = Number(match[3]);
  const patch = Math.floor(packed / 100);
  const revision = String(packed % 100).padStart(2, '0');
  return `${major}.${minor}.${patch}.${revision}`;
}

/**
 * Deduplicate download URLs and expand known Xbox Live CDN mirror hosts.
 * @param {string[]} urls
 * @returns {string[]}
 */
export function expandMirrorUrls(urls) {
  const result = new Set();
  for (const raw of urls) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (trimmed) result.add(trimmed);
  }
  for (const url of [...result]) {
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      continue;
    }
    const mirrors = EXTRA_HOSTS_BY_SOURCE_HOST[parsed.host];
    if (!mirrors) continue;
    for (const host of mirrors) {
      if (host === parsed.host) continue;
      const candidate = new URL(url);
      candidate.host = host;
      result.add(candidate.toString());
    }
  }
  return [...result];
}

/**
 * @typedef {{ version: string, urls: string[], timestamp?: number, md5?: string }} GdkEntry
 * @typedef {{ release: GdkEntry[], preview: GdkEntry[] }} GdkCatalog
 */

/**
 * Normalize a legacy `historical_versions.json` entry or v5 GDK entry into the canonical v5 schema.
 * Strips `"Release "` / `"Preview "` prefix, deduplicates `urls`, preserves integer `timestamp`,
 * and normalizes `md5` to lowercase 32-char hex (omitting `md5` if absent/empty).
 * @param {any} entry
 * @returns {GdkEntry}
 */
export function normalizeLegacyEntry(entry) {
  if (!entry || typeof entry !== 'object') throw new Error('invalid GDK entry');
  const rawVersion = typeof entry.version === 'string' ? entry.version.trim() : '';
  const version = rawVersion.replace(/^(?:Release|Preview)\s+/i, '').trim();
  if (!VERSION_RE.test(version)) {
    throw new Error(`invalid GDK version: ${String(entry.version)}`);
  }
  const urlSet = new Set();
  for (const raw of Array.isArray(entry.urls) ? entry.urls : []) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (trimmed) urlSet.add(trimmed);
  }
  const urls = [...urlSet];
  if (!urls.length) {
    throw new Error(`GDK entry ${version} has no download URLs`);
  }
  /** @type {GdkEntry} */
  const out = { version, urls };
  if (Number.isInteger(entry.timestamp) && entry.timestamp > 0) {
    out.timestamp = entry.timestamp;
  }
  if (typeof entry.md5 === 'string' && entry.md5.trim()) {
    const md5 = entry.md5.trim().toLowerCase();
    if (!MD5_RE.test(md5)) {
      throw new Error(`invalid md5 for GDK entry ${version}: ${entry.md5}`);
    }
    out.md5 = md5;
  }
  return out;
}

/**
 * Compute the Xbox Live ProofOfPossession `Signature` HTTP header value.
 * Wire layout (76 bytes, base64-encoded):
 *   - 4B big-endian policy version (`1`)
 *   - 8B big-endian Windows FILETIME (`(unixSeconds + 11644473600) * 10000000`)
 *   - 64B IEEE P1363 ECDSA-SHA256 signature (`r || s`) over the null-terminated fields:
 *     `policyVersion\0filetime\0METHOD\0pathAndQuery\0authHeader\0body\0`
 *
 * @param {import('node:crypto').KeyObject} privateKey
 * @param {string} method
 * @param {string} pathAndQuery
 * @param {string} authHeader
 * @param {Buffer | Uint8Array | string} bodyBytes
 * @param {Date | number} [now]
 * @returns {string}
 */
export function signDeviceRequest(privateKey, method, pathAndQuery, authHeader, bodyBytes, now = new Date()) {
  const header = Buffer.alloc(12);
  header.writeUInt32BE(1, 0);
  const ms = now instanceof Date ? now.getTime() : Number(now);
  const unixSeconds = BigInt(Math.floor(ms / 1000));
  const filetime = (unixSeconds + FILETIME_EPOCH_OFFSET_SECONDS) * FILETIME_TICKS_PER_SECOND;
  header.writeBigUInt64BE(filetime, 4);

  const zero = Buffer.from([0]);
  const body = Buffer.isBuffer(bodyBytes) ? bodyBytes : Buffer.from(bodyBytes);
  const payload = Buffer.concat([
    header.subarray(0, 4),
    zero,
    header.subarray(4, 12),
    zero,
    Buffer.from(method.toUpperCase(), 'utf8'),
    zero,
    Buffer.from(pathAndQuery, 'utf8'),
    zero,
    Buffer.from(authHeader ?? '', 'utf8'),
    zero,
    body,
    zero,
  ]);

  const signature = sign('sha256', payload, { key: privateKey, dsaEncoding: 'ieee-p1363' });
  return Buffer.concat([header, signature]).toString('base64');
}

/**
 * Parse a `packagespc.xboxlive.com/GetBasePackage/<channelId>` JSON response into a v5 GDK entry.
 * @param {any} response
 * @param {'release' | 'preview'} [channel]
 * @param {number} [nowMs]
 * @returns {GdkEntry}
 */
export function parsePackageResponse(response, channel, nowMs = Date.now()) {
  if (response?.PackageFound === false) {
    throw new Error('package not found');
  }
  const files = Array.isArray(response?.PackageFiles) ? response.PackageFiles : [];
  const expectedIdentity = channel ? CHANNEL_IDENTITIES[channel] : undefined;

  for (const file of files) {
    if (!file || typeof file.FileName !== 'string') continue;
    if (!file.FileName.toLowerCase().endsWith('.msixvc')) continue;

    const parts = file.FileName.split('_');
    if (parts.length !== 5) continue;
    if (expectedIdentity && parts[0].toLowerCase() !== expectedIdentity) continue;
    if (parts[2].toLowerCase() !== 'x64') continue;
    if (parts[4].toLowerCase() !== '8wekyb3d8bbwe.msixvc') continue;

    const relativeUrl = typeof file.RelativeUrl === 'string' ? file.RelativeUrl.trim() : '';
    if (!relativeUrl || /^[a-z][a-z0-9+.-]*:/i.test(relativeUrl) || relativeUrl.startsWith('//')) {
      continue;
    }
    if (relativeUrl.includes('?') || relativeUrl.includes('#')) continue;
    const relativeBase = relativeUrl.split('/').pop();
    if (relativeBase !== file.FileName) continue;

    const rawUrls = [];
    for (const root of Array.isArray(file.CdnRootPaths) ? file.CdnRootPaths : []) {
      if (typeof root !== 'string') continue;
      let parsedRoot;
      try {
        parsedRoot = new URL(root.trim());
      } catch {
        continue;
      }
      if ((parsedRoot.protocol !== 'http:' && parsedRoot.protocol !== 'https:') || parsedRoot.username || parsedRoot.password) {
        continue;
      }
      if (parsedRoot.search || parsedRoot.hash) continue;
      const joined = `${parsedRoot.toString().replace(/\/+$/, '')}/${relativeUrl.replace(/^\/+/, '')}`;
      rawUrls.push(joined);
    }
    if (!rawUrls.length) continue;

    const version = prettifyGdkVersion(parts[1]);
    return {
      version,
      urls: expandMirrorUrls(rawUrls),
      timestamp: Math.floor(nowMs / 1000),
    };
  }

  throw new Error('no downloadable x64 Minecraft MSIXVC package found');
}

/**
 * Merge incoming GDK entries into `current` (`{ release: [...], preview: [...] }`).
 * Existing entries keep their original timestamp and verified MD5 (backfilling MD5 if newly provided).
 */
export function merge(current, incoming) {
  /** @type {Record<string, GdkEntry[]>} */
  const next = {};
  /** @type {Array<[string, GdkEntry]>} */
  const added = [];
  const channelKeys = new Set([...Object.keys(current), ...Object.keys(incoming)]);

  for (const channel of channelKeys) {
    const list = (current[channel] ?? []).map((entry) => normalizeLegacyEntry(entry));
    const rawIncoming = incoming[channel];
    const items = Array.isArray(rawIncoming) ? rawIncoming : rawIncoming ? [rawIncoming] : [];

    for (const rawItem of items) {
      const item = normalizeLegacyEntry(rawItem);
      const existingIndex = list.findIndex((have) => compareDesc(have.version, item.version) === 0);
      if (existingIndex === -1) {
        list.push(item);
        added.push([channel, item]);
      } else {
        const existing = list[existingIndex];
        const mergedUrls = [...new Set([...existing.urls, ...item.urls])];
        const updated = { ...existing, urls: mergedUrls };
        if (!updated.md5 && item.md5) updated.md5 = item.md5;
        list[existingIndex] = updated;
      }
    }

    next[channel] = list.sort(compareEntries);
  }

  return { versions: next, added };
}

export const format = formatJson;

function writeSecretAtomically(filePath, value) {
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  writeFileSync(tmpPath, value, { mode: 0o600 });
  renameSync(tmpPath, filePath);
}

async function refreshMsaToken(refreshToken, nextTokenFile) {
  const body = new URLSearchParams({
    client_id: MSA_CLIENT_ID,
    scope: MSA_SCOPE,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  });
  const res = await fetch('https://login.live.com/oauth20_token.srf', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`MSA token refresh failed: HTTP ${res.status}`);
  const data = await res.json();
  if (!data?.access_token) throw new Error('MSA token refresh returned no access_token');
  if (nextTokenFile && typeof data.refresh_token === 'string' && data.refresh_token.trim()) {
    writeSecretAtomically(nextTokenFile, data.refresh_token.trim());
  }
  return data.access_token;
}

async function authenticateXboxUser(accessToken) {
  const res = await fetch('https://user.auth.xboxlive.com/user/authenticate', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      'x-xbl-contract-version': '1',
    },
    body: JSON.stringify({
      RelyingParty: 'http://auth.xboxlive.com',
      TokenType: 'JWT',
      Properties: {
        AuthMethod: 'RPS',
        SiteName: 'user.auth.xboxlive.com',
        RpsTicket: accessToken,
      },
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Xbox user auth failed: HTTP ${res.status}`);
  const data = await res.json();
  if (!data?.Token) throw new Error('Xbox user auth returned no Token');
  return data.Token;
}

async function authenticateXboxDevice() {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const jwk = publicKey.export({ format: 'jwk' });
  const bodyBytes = Buffer.from(
    JSON.stringify({
      RelyingParty: 'http://auth.xboxlive.com',
      TokenType: 'JWT',
      Properties: {
        AuthMethod: 'ProofOfPossession',
        Id: randomUUID(),
        DeviceType: 'Win32',
        Version: '10.0.19042',
        ProofKey: {
          crv: 'P-256',
          alg: 'ES256',
          use: 'sig',
          kty: 'EC',
          x: jwk.x,
          y: jwk.y,
        },
      },
    }),
    'utf8',
  );
  const signature = signDeviceRequest(privateKey, 'POST', '/device/authenticate', '', bodyBytes);
  const res = await fetch('https://device.auth.xboxlive.com/device/authenticate', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      'x-xbl-contract-version': '1',
      Signature: signature,
    },
    body: bodyBytes,
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Xbox device auth failed: HTTP ${res.status}`);
  const data = await res.json();
  if (!data?.Token) throw new Error('Xbox device auth returned no Token');
  return data.Token;
}

async function authorizeXstsUpdate(userToken, deviceToken) {
  const res = await fetch('https://xsts.auth.xboxlive.com/xsts/authorize', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json',
      'x-xbl-contract-version': '1',
    },
    body: JSON.stringify({
      RelyingParty: 'http://update.xboxlive.com',
      TokenType: 'JWT',
      Properties: {
        UserTokens: [userToken],
        SandboxId: 'RETAIL',
        DeviceToken: deviceToken,
      },
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`Xbox XSTS authorize failed: HTTP ${res.status}`);
  const data = await res.json();
  const uhs = data?.DisplayClaims?.xui?.[0]?.uhs;
  if (!data?.Token || !uhs) throw new Error('Xbox XSTS authorize returned incomplete credentials');
  return `XBL3.0 x=${uhs};${data.Token}`;
}

async function fetchChannelPackage(channel, channelId, authHeader) {
  const url = `https://packagespc.xboxlive.com/GetBasePackage/${channelId}`;
  const res = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: authHeader,
      Accept: 'application/json',
      'Cache-Control': 'no-cache',
    },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`${channel} package query failed: HTTP ${res.status}`);
  return parsePackageResponse(await res.json(), channel);
}

async function calculateMd5(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(10 * 60_000) });
  if (!res.ok || !res.body) {
    throw new Error(`HTTP ${res.status}`);
  }
  const hash = createHash('md5');
  for await (const chunk of res.body) {
    hash.update(chunk);
  }
  return hash.digest('hex').toLowerCase();
}

async function verifyMd5AcrossMirrors(urls) {
  const counts = new Map();
  for (const url of urls) {
    try {
      const md5 = await calculateMd5(url);
      const count = (counts.get(md5) ?? 0) + 1;
      counts.set(md5, count);
      if (count >= 2) return md5;
    } catch (e) {
      console.error(`MD5 mirror failed (${url}): ${e.message}`);
    }
  }
  return undefined;
}

async function computeFirstAvailableMd5(urls) {
  for (const url of urls) {
    try {
      return await calculateMd5(url);
    } catch (e) {
      console.error(`MD5 backfill mirror failed (${url}): ${e.message}`);
    }
  }
  return undefined;
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const skipMd5 = dryRun || process.argv.includes('--skip-md5');

  const refreshToken = process.env.GDK_REFRESH_TOKEN?.trim();
  if (!refreshToken) {
    console.error('GDK_REFRESH_TOKEN is not set; skipping GDK version check.');
    return;
  }

  const accessToken = await refreshMsaToken(refreshToken, process.env.GDK_NEXT_TOKEN_FILE?.trim());
  const [userToken, deviceToken] = await Promise.all([
    authenticateXboxUser(accessToken),
    authenticateXboxDevice(),
  ]);
  const authHeader = await authorizeXstsUpdate(userToken, deviceToken);

  const currentText = readFileSync(FILE, 'utf8');
  const current = JSON.parse(currentText);
  const incoming = {};

  for (const [channel, channelId] of Object.entries(CHANNELS)) {
    const entry = await fetchChannelPackage(/** @type {'release' | 'preview'} */ (channel), channelId, authHeader);
    const alreadyKnown = (current[channel] ?? []).some((have) => compareDesc(have.version, entry.version) === 0);
    if (!alreadyKnown && !skipMd5) {
      console.error(`New GDK ${channel} version ${entry.version}; verifying MD5 across mirrors...`);
      const verified = await verifyMd5AcrossMirrors(entry.urls);
      if (verified) entry.md5 = verified;
      else console.error(`Could not verify MD5 for ${channel} ${entry.version} (< 2 matching mirrors).`);
    }
    incoming[channel] = [entry];
  }

  const { versions, added } = merge(current, incoming);

  // Backfill any pre-existing historical entries missing MD5 (matches fillMissingMd5.ts behavior).
  const newlyAddedKeys = new Set(added.map(([ch, e]) => `${ch}:${e.version}`));
  let backfilled = 0;
  if (!skipMd5) {
    for (const channel of Object.keys(CHANNELS)) {
      for (const entry of versions[channel] ?? []) {
        if (!entry.md5 && entry.urls.length && !newlyAddedKeys.has(`${channel}:${entry.version}`)) {
          console.error(`Backfilling missing MD5 for GDK ${channel} ${entry.version}...`);
          const md5 = await computeFirstAvailableMd5(entry.urls);
          if (md5) {
            entry.md5 = md5;
            backfilled++;
          }
        }
      }
    }
  }

  for (const [channel, entry] of added) {
    console.log(`${channel} ${entry.version}`);
  }

  const nextText = format(versions);
  if (!added.length && !backfilled && nextText === currentText) {
    console.error('no new GDK version');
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
