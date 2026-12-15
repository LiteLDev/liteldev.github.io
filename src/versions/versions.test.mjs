import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { generateKeyPairSync, verify } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import * as android from './android.mjs';
import * as bds from './bds.mjs';
import { ANDROID_VERSION_RE, MD5_RE, VERSION_RE, compareDesc } from './common.mjs';
import * as gdk from './gdk.mjs';

// ---------------------------------------------------------------------------
// BDS tests
// ---------------------------------------------------------------------------

const bdsAnswer = (win, linux) => ({
  result: {
    links: [
      {
        downloadType: 'serverBedrockWindows',
        downloadUrl: `https://www.minecraft.net/bedrockdedicatedserver/bin-win/bedrock-server-${win}.zip`,
      },
      {
        downloadType: 'serverBedrockLinux',
        downloadUrl: `https://www.minecraft.net/bedrockdedicatedserver/bin-linux/bedrock-server-${linux}.zip`,
      },
      {
        downloadType: 'serverBedrockPreviewWindows',
        downloadUrl: 'https://www.minecraft.net/bedrockdedicatedserver/bin-win-preview/bedrock-server-1.26.70.24.zip',
      },
      { downloadType: 'serverJar', downloadUrl: 'https://piston-data.mojang.com/v1/objects/0/server.jar' },
    ],
  },
});

test('compareDesc orders by the numbers, newest first', () => {
  assert.deepEqual(['1.9.0.15', '1.16.100.04', '1.16.20.03', '1.26.0.2'].sort(compareDesc), [
    '1.26.0.2',
    '1.16.100.04',
    '1.16.20.03',
    '1.9.0.15',
  ]);
  assert.equal(compareDesc('1.16.1.02', '1.16.1.2'), 0);
});

test('bds.latestOf keeps releases only, keyed by side/platform', () => {
  assert.deepEqual(bds.latestOf(bdsAnswer('1.26.63.1', '1.26.63.1')), {
    'server/win-x64': '1.26.63.1',
    'server/linux-x64': '1.26.63.1',
  });
});

test('bds.latestOf refuses an answer without a release, or with a bad version', () => {
  assert.throws(() => bds.latestOf({ result: { links: [] } }), /names no server\/win-x64/);
  assert.throws(() => bds.latestOf(bdsAnswer('1.26.63', '1.26.63.1')), /no version/);
});

test('bds.merge adds new versions in order and keeps known ones once', () => {
  const have = { 'server/win-x64': ['1.26.62.1', '1.16.1.02'], 'server/linux-x64': ['1.26.62.1'] };
  const { versions, added } = bds.merge(have, { 'server/win-x64': '1.26.63.1', 'server/linux-x64': '1.26.62.1' });
  assert.deepEqual(versions, {
    'server/win-x64': ['1.26.63.1', '1.26.62.1', '1.16.1.02'],
    'server/linux-x64': ['1.26.62.1'],
  });
  assert.deepEqual(added, [['server/win-x64', '1.26.63.1']]);
  assert.deepEqual(bds.merge(have, { 'server/win-x64': '1.16.1.2' }).added, []);
  assert.deepEqual(have['server/win-x64'], ['1.26.62.1', '1.16.1.02'], 'input is not mutated');
});

test('bds.json matches published schema: known keys, release versions, newest first, no duplicates', () => {
  const text = readFileSync(bds.FILE, 'utf8');
  const versions = JSON.parse(text);
  assert.equal(text, bds.format(versions));
  assert.deepEqual(Object.keys(versions).sort(), Object.values(bds.DOWNLOADS).sort());
  for (const [key, list] of Object.entries(versions)) {
    assert.ok(list.length > 0, key);
    for (const v of list) assert.match(v, VERSION_RE, key);
    assert.deepEqual([...list].sort(compareDesc), list, `${key} is newest first`);
    for (let i = 1; i < list.length; i++) {
      assert.notEqual(compareDesc(list[i - 1], list[i]), 0, `${key}: ${list[i]} twice`);
    }
  }
});

// ---------------------------------------------------------------------------
// Android tests
// ---------------------------------------------------------------------------

test('android.parseUpstream validates rows and sorts newest first', () => {
  const parsed = android.parseUpstream([
    [943160002, '1.16.0.2', 0],
    [972700022, '1.27.0.22', 1],
    [972700020, '1.27.0.20', 1],
    [972700023, '1.27.0.22', 1],
  ]);
  assert.deepEqual(parsed, [
    { code: 972700023, version: '1.27.0.22', beta: true },
    { code: 972700022, version: '1.27.0.22', beta: true },
    { code: 972700020, version: '1.27.0.20', beta: true },
    { code: 943160002, version: '1.16.0.2', beta: false },
  ]);
});

test('android.parseUpstream rejects malformed upstream rows', () => {
  assert.throws(() => android.parseUpstream({}), /must be an array/);
  assert.throws(() => android.parseUpstream([[1, '1.26.0.1']]), /expected \[code, version, beta\]/);
  assert.throws(() => android.parseUpstream([[0, '1.26.0.1', 0]]), /invalid code/);
  assert.throws(() => android.parseUpstream([[1.5, '1.26.0.1', 0]]), /invalid code/);
  assert.throws(() => android.parseUpstream([[100, '1.26', 0]]), /invalid version/);
  assert.throws(() => android.parseUpstream([[100, '1.26.0.1', 2]]), /invalid beta/);
});

test('android.merge is monotonic by code and preserves historical entries', () => {
  const current = {
    'arm64-v8a': [
      { code: 972607003, version: '1.26.70.3', beta: false },
      { code: 943146005, version: '1.14.60.5', beta: false },
    ],
  };
  const incoming = {
    'arm64-v8a': [
      // Historical 943146005 omitted upstream — must NOT be dropped.
      { code: 972700022, version: '1.27.0.22', beta: true },
      { code: 972607003, version: '1.26.70.03', beta: false },
    ],
  };
  const { versions, added } = android.merge(current, incoming);
  assert.deepEqual(added, [['arm64-v8a', { code: 972700022, version: '1.27.0.22', beta: true }]]);
  assert.deepEqual(versions['arm64-v8a'], [
    { code: 972700022, version: '1.27.0.22', beta: true },
    { code: 972607003, version: '1.26.70.03', beta: false },
    { code: 943146005, version: '1.14.60.5', beta: false },
  ]);
  assert.equal(current['arm64-v8a'].length, 2, 'input is not mutated');
});

test('android.json matches published schema: newest first, valid fields, no duplicate codes', () => {
  const text = readFileSync(android.FILE, 'utf8');
  const data = JSON.parse(text);
  assert.equal(text, android.format(data));
  assert.deepEqual(Object.keys(data), [android.ABI]);
  const list = data[android.ABI];
  assert.ok(list.length > 0);
  const seenCodes = new Set();
  for (const entry of list) {
    assert.ok(Number.isInteger(entry.code) && entry.code > 0, `valid code: ${entry.code}`);
    assert.match(entry.version, ANDROID_VERSION_RE, `valid version: ${entry.version}`);
    assert.equal(typeof entry.beta, 'boolean');
    assert.ok(!seenCodes.has(entry.code), `duplicate code: ${entry.code}`);
    seenCodes.add(entry.code);
  }
  assert.deepEqual([...list].sort(android.compareEntries), list, 'arm64-v8a is newest first');
});

// ---------------------------------------------------------------------------
// GDK tests
// ---------------------------------------------------------------------------

test('gdk.prettifyGdkVersion unpacks patch and revision segments', () => {
  assert.equal(gdk.prettifyGdkVersion('1.26.7003.0'), '1.26.70.03');
  assert.equal(gdk.prettifyGdkVersion('1.21.12004.0'), '1.21.120.04');
  assert.equal(gdk.prettifyGdkVersion('1.27.22.0'), '1.27.0.22');
  assert.equal(gdk.prettifyGdkVersion('1.26.3.0'), '1.26.0.03');
  assert.equal(
    gdk.prettifyGdkVersion('Microsoft.MinecraftUWP_1.26.6501.0_x64__8wekyb3d8bbwe.msixvc'),
    '1.26.65.01',
  );
  assert.throws(() => gdk.prettifyGdkVersion('not-a-version'), /cannot parse GDK version/);
});

test('gdk.expandMirrorUrls expands assets1/assets2 Xbox CDN hosts and deduplicates', () => {
  const path = '/14/abc/Microsoft.MinecraftUWP_1.26.7003.0_x64__8wekyb3d8bbwe.msixvc';
  const expanded = gdk.expandMirrorUrls([
    `http://assets1.xboxlive.com${path}`,
    `http://assets2.xboxlive.com${path}`,
    `http://assets1.xboxlive.com${path}`,
  ]);
  const hosts = expanded.map((u) => new URL(u).host);
  assert.equal(expanded.length, 10);
  assert.equal(new Set(expanded).size, 10);
  for (const expectedHost of [
    'assets1.xboxlive.com',
    'assets2.xboxlive.com',
    'assets1.xboxlive.cn',
    'assets2.xboxlive.cn',
    'd1.xboxlive.cn',
    'd2.xboxlive.cn',
    'xvcf1.xboxlive.com',
    'xvcf2.xboxlive.com',
    'd1.xboxlive.com',
    'd2.xboxlive.com',
  ]) {
    assert.ok(hosts.includes(expectedHost), `missing mirror host ${expectedHost}`);
  }
});

test('gdk.normalizeLegacyEntry strips channel prefix, lowercases md5, deduplicates urls', () => {
  assert.deepEqual(
    gdk.normalizeLegacyEntry({
      version: 'Release 1.21.120.04',
      urls: ['http://a.example/x.msixvc', ' http://a.example/x.msixvc ', 'http://b.example/x.msixvc'],
      timestamp: 1761667200,
      md5: 'D1A1C8526374596BE545B046DB3F6E47',
    }),
    {
      version: '1.21.120.04',
      urls: ['http://a.example/x.msixvc', 'http://b.example/x.msixvc'],
      timestamp: 1761667200,
      md5: 'd1a1c8526374596be545b046db3f6e47',
    },
  );

  const withoutMd5 = gdk.normalizeLegacyEntry({
    version: 'Preview 1.27.0.22',
    urls: ['http://a.example/y.msixvc'],
    md5: '',
  });
  assert.deepEqual(withoutMd5, { version: '1.27.0.22', urls: ['http://a.example/y.msixvc'] });
  assert.ok(!('md5' in withoutMd5));
  assert.throws(
    () => gdk.normalizeLegacyEntry({ version: '1.26.0.01', urls: ['http://a/x'], md5: 'bad-md5' }),
    /invalid md5/,
  );
});

test('gdk.parsePackageResponse extracts x64 msixvc and rejects invalid responses', () => {
  const filename = 'Microsoft.MinecraftUWP_1.26.7003.0_x64__8wekyb3d8bbwe.msixvc';
  const entry = gdk.parsePackageResponse(
    {
      PackageFound: true,
      PackageFiles: [
        {
          FileName: 'dependency.appx',
          CdnRootPaths: ['http://assets1.xboxlive.com/14'],
          RelativeUrl: '/content/dependency.appx',
        },
        {
          FileName: filename,
          CdnRootPaths: ['http://assets1.xboxlive.com/14/', 'http://assets2.xboxlive.com/14'],
          RelativeUrl: `/content/${filename}`,
        },
      ],
    },
    'release',
    1796752016_000,
  );
  assert.equal(entry.version, '1.26.70.03');
  assert.equal(entry.timestamp, 1796752016);
  assert.equal(entry.urls.length, 10);
  assert.ok(entry.urls[0].endsWith(`/14/content/${filename}`));

  assert.throws(() => gdk.parsePackageResponse({ PackageFound: false }, 'release'), /package not found/);
  assert.throws(
    () =>
      gdk.parsePackageResponse(
        {
          PackageFound: true,
          PackageFiles: [
            {
              FileName: filename,
              CdnRootPaths: ['http://assets1.xboxlive.com/14'],
              RelativeUrl: `/content/${filename}`,
            },
          ],
        },
        'preview',
      ),
    /no downloadable x64 Minecraft MSIXVC/,
  );
  assert.throws(
    () =>
      gdk.parsePackageResponse(
        {
          PackageFound: true,
          PackageFiles: [
            {
              FileName: filename,
              CdnRootPaths: ['file:///C:/'],
              RelativeUrl: `/content/${filename}`,
            },
          ],
        },
        'release',
      ),
    /no downloadable x64 Minecraft MSIXVC/,
  );
});

test('gdk.merge inserts newest-first, preserves existing timestamps, and backfills md5', () => {
  const current = {
    release: [
      {
        version: '1.26.65.01',
        urls: ['http://a.example/65.msixvc'],
        timestamp: 1000,
      },
    ],
    preview: [],
  };
  const { versions, added } = gdk.merge(current, {
    release: [
      {
        version: '1.26.70.03',
        urls: ['http://a.example/70.msixvc'],
        timestamp: 2000,
        md5: 'AE3CDD0356E0D87F1ECD25AE143005E5',
      },
      {
        version: '1.26.65.1',
        urls: ['http://b.example/65.msixvc'],
        timestamp: 9999,
        md5: '252fa99c2e9795728da32bdc1ffe7780',
      },
    ],
  });
  assert.equal(added.length, 1);
  assert.equal(added[0][0], 'release');
  assert.equal(added[0][1].version, '1.26.70.03');
  assert.equal(versions.release.length, 2);
  assert.equal(versions.release[0].version, '1.26.70.03');
  assert.equal(versions.release[0].md5, 'ae3cdd0356e0d87f1ecd25ae143005e5');
  assert.equal(versions.release[1].version, '1.26.65.01');
  assert.equal(versions.release[1].timestamp, 1000, 'existing timestamp preserved');
  assert.equal(versions.release[1].md5, '252fa99c2e9795728da32bdc1ffe7780', 'missing md5 backfilled');
  assert.deepEqual(versions.release[1].urls, ['http://a.example/65.msixvc', 'http://b.example/65.msixvc']);
  assert.equal(current.release.length, 1, 'input is not mutated');
});

test('gdk.signDeviceRequest produces a verifiable 76-byte Xbox ProofOfPossession signature', () => {
  const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'P-256' });
  const body = Buffer.from('{"RelyingParty":"http://auth.xboxlive.com"}', 'utf8');
  const now = new Date('2026-12-15T00:00:00Z');
  const auth = '';

  const sigB64 = gdk.signDeviceRequest(privateKey, 'POST', '/device/authenticate', auth, body, now);
  const raw = Buffer.from(sigB64, 'base64');

  assert.equal(raw.length, 76, '4B policy + 8B FILETIME + 64B IEEE P1363 ECDSA signature');
  assert.equal(raw.readUInt32BE(0), 1, 'policy version is 1');

  const expectedFiletime = (BigInt(Math.floor(now.getTime() / 1000)) + 11644473600n) * 10000000n;
  assert.equal(raw.readBigUInt64BE(4), expectedFiletime, 'FILETIME big-endian matches');

  const zero = Buffer.from([0]);
  const expectedPayload = Buffer.concat([
    raw.subarray(0, 4),
    zero,
    raw.subarray(4, 12),
    zero,
    Buffer.from('POST', 'utf8'),
    zero,
    Buffer.from('/device/authenticate', 'utf8'),
    zero,
    Buffer.from(auth, 'utf8'),
    zero,
    body,
    zero,
  ]);
  const sigBytes = raw.subarray(12);
  assert.equal(sigBytes.length, 64);
  assert.equal(
    verify('sha256', expectedPayload, { key: publicKey, dsaEncoding: 'ieee-p1363' }, sigBytes),
    true,
    'signature verifies with the matching P-256 public key',
  );
});

test('gdk.mjs exits 0 cleanly when GDK_REFRESH_TOKEN is unset', () => {
  const gdkScript = fileURLToPath(new URL('./gdk.mjs', import.meta.url));
  const env = { ...process.env };
  delete env.GDK_REFRESH_TOKEN;
  const output = execFileSync(process.execPath, [gdkScript, '--dry-run'], {
    env,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  assert.equal(output, '');
});

test('gdk.json matches published schema: newest first, no channel prefixes, lowercase md5, no duplicates', () => {
  const text = readFileSync(gdk.FILE, 'utf8');
  const data = JSON.parse(text);
  assert.equal(text, gdk.format(data));
  assert.deepEqual(Object.keys(data).sort(), ['preview', 'release']);
  for (const [channel, list] of Object.entries(data)) {
    assert.ok(list.length > 0, channel);
    for (const entry of list) {
      assert.match(entry.version, VERSION_RE, `${channel}: ${entry.version}`);
      assert.ok(Array.isArray(entry.urls) && entry.urls.length > 0, `${channel} ${entry.version} urls`);
      assert.equal(new Set(entry.urls).size, entry.urls.length, `${channel} ${entry.version} unique urls`);
      if ('timestamp' in entry) {
        assert.ok(Number.isInteger(entry.timestamp) && entry.timestamp > 0, `${channel} ${entry.version} timestamp`);
      }
      if ('md5' in entry) {
        assert.match(entry.md5, MD5_RE, `${channel} ${entry.version} lowercase md5`);
      }
    }
    assert.deepEqual([...list].sort(gdk.compareEntries), list, `${channel} is newest first`);
    for (let i = 1; i < list.length; i++) {
      assert.notEqual(
        compareDesc(list[i - 1].version, list[i].version),
        0,
        `${channel}: duplicate version ${list[i].version}`,
      );
    }
  }
});
