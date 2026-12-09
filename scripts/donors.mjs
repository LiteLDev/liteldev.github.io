#!/usr/bin/env node
// The supporters /support/ lists, gathered at build time from every source:
//
//   node scripts/donors.mjs [--offline]
//
// - public/donors.csv (still served at /donors.csv): the curated list, read as it is.
// - OpenCollective's GraphQL API: the BACKERs of OPENCOLLECTIVE_SLUG (default levimc), with what
//   each gave and the message they left in public.
// - Afdian's API: the sponsors of AFDIAN_USER_ID (default liteldev's). With AFDIAN_TOKEN set, the
//   creator's open API is asked, which adds amounts, first payment dates and the messages the
//   donors left with their orders (query-sponsor has no message field: the orders' remarks do);
//   without it, the public sponsor list the Afdian page itself shows (names and links).
//
// The sources are merged (mergeDonors, src/main/data/donors.ts: a supporter in the CSV and on a
// platform is listed as the CSV spells them) and written to .cache/donors/supporters.json, which
// the Vite plugin (src/main/data/donors-plugin.ts) hands to the page. Each source is also kept in
// .cache/donors/, so a platform that cannot be asked (an outage, a rate limit) does not empty the
// page: the last copy is used. Nothing here fails the build — the CSV is always read, and an API
// that cannot be asked only warns.
//
// OPENCOLLECTIVE_TOKEN (optional) raises OpenCollective's rate limit. AFDIAN_USER_ID, AFDIAN_TOKEN
// and OPENCOLLECTIVE_SLUG come from the environment (deploy.yml passes the repository's secrets).
// Node's fetch follows HTTP(S)_PROXY when NODE_USE_ENV_PROXY=1.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeDonors, parseDonorsCsv } from '../src/main/data/donors.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(ROOT, '.cache/donors');
const OFFLINE = process.argv.includes('--offline');
const TIMEOUT = 20_000;

const OPENCOLLECTIVE_API = 'https://api.opencollective.com/graphql/v2';
const OPENCOLLECTIVE_SLUG = process.env.OPENCOLLECTIVE_SLUG || 'levimc';
const OPENCOLLECTIVE_QUERY = `query Supporters($slug: String!, $limit: Int!, $offset: Int!) {
  account(slug: $slug) {
    members(role: BACKER, limit: $limit, offset: $offset) {
      totalCount
      nodes {
        since
        totalDonations { value currency }
        publicMessage
        account { name slug website isIncognito }
      }
    }
  }
}`;

const AFDIAN_OPEN_API = 'https://afdian.com/api/open/query-sponsor';
const AFDIAN_ORDERS_API = 'https://afdian.com/api/open/query-order';
const AFDIAN_SPONSORS_API = 'https://afdian.com/api/creator/get-sponsors';
// https://afdian.com/a/liteldev's public user id (AFDIAN_USER_ID overrides it)
const AFDIAN_USER_ID = process.env.AFDIAN_USER_ID || 'fc048cc0ca6511e9b80452540025c377';

async function fetchJson(url, options, label) {
  const response = await fetch(url, {
    ...options,
    headers: {
      'User-Agent': 'levimc.org build (https://levimc.org)',
      Accept: 'application/json',
      ...options?.headers,
    },
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) throw new Error(`${label}: HTTP ${response.status}`);
  return response.json();
}

/** "20 USD", "9.5 RMB": a platform's amount with its currency, without trailing zeros. */
function formatAmount(value, currency) {
  const amount = typeof value === 'number' ? value : Number.parseFloat(String(value ?? ''));
  if (!Number.isFinite(amount) || amount <= 0) return '';
  return `${Math.round(amount * 100) / 100} ${currency || ''}`.trim();
}

/** A platform's timestamp (seconds or ISO) as YYYY-MM-DD; empty when it cannot be read. */
function formatDate(value) {
  if (!value) return '';
  const date = typeof value === 'number' ? new Date(value * 1000) : new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
}

async function fetchOpenCollective() {
  const donors = [];
  const pageSize = 100;

  for (let offset = 0; offset < 10_000; offset += pageSize) {
    const answer = await fetchJson(
      OPENCOLLECTIVE_API,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(process.env.OPENCOLLECTIVE_TOKEN ? { 'Personal-Token': process.env.OPENCOLLECTIVE_TOKEN } : {}),
        },
        body: JSON.stringify({
          query: OPENCOLLECTIVE_QUERY,
          variables: { slug: OPENCOLLECTIVE_SLUG, limit: pageSize, offset },
        }),
      },
      'OpenCollective',
    );
    if (answer.errors?.length) throw new Error(`OpenCollective: ${answer.errors[0]?.message ?? 'the query failed'}`);
    // an answer without the collective is not "no supporters": keep whatever the last build fetched
    if (!answer.data?.account) throw new Error(`OpenCollective: no collective ${OPENCOLLECTIVE_SLUG}`);

    const members = answer.data.account.members;
    const nodes = members?.nodes ?? [];
    for (const member of nodes) {
      const account = member.account ?? {};
      donors.push({
        name: account.name?.trim() || 'Anonymous',
        amount: formatAmount(member.totalDonations?.value, member.totalDonations?.currency),
        message: member.publicMessage?.trim() ?? '',
        date: formatDate(member.since),
        link: account.website?.trim() || (account.isIncognito || !account.slug ? '' : `https://opencollective.com/${account.slug}`),
      });
    }
    if (nodes.length < pageSize || offset + nodes.length >= (members?.totalCount ?? 0)) break;
  }

  // newest first, as the collective's page shows them
  return donors.sort((a, b) => b.date.localeCompare(a.date));
}

/** One page of the creator's open API: the signed request every endpoint takes. */
async function afdianOpen(token, url, params) {
  const paramsText = JSON.stringify(params);
  const ts = Math.floor(Date.now() / 1000);
  const sign = createHash('md5').update(`${token}params${paramsText}ts${ts}user_id${AFDIAN_USER_ID}`).digest('hex');
  const answer = await fetchJson(
    url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: AFDIAN_USER_ID, params: paramsText, ts, sign }),
    },
    'Afdian',
  );
  if (answer.ec !== 200) throw new Error(`Afdian: ${answer.em || `ec ${answer.ec}`}`);
  return answer.data ?? {};
}

/**
 * Each sponsor's latest message. query-sponsor has none; every paid order carries the remark its
 * donor left, so the newest non-empty one is the message to show beside their name.
 */
async function fetchAfdianMessages(token) {
  const messages = new Map();

  for (let page = 1; page <= 50; page += 1) {
    const data = await afdianOpen(token, AFDIAN_ORDERS_API, { page });
    const list = data.list ?? [];
    for (const order of list) {
      const message = order.remark?.trim();
      // only paid orders (status 2) left a message; an unpaid or refunded one is not shown
      if (!order.user_id || !message || Number(order.status) !== 2) continue;
      const time = Number(order.create_time) || 0;
      const previous = messages.get(order.user_id);
      if (!previous || time >= previous.time) messages.set(order.user_id, { time, message });
    }
    if (!list.length || page >= (Number(data.total_page) || page)) break;
  }

  return new Map([...messages].map(([userId, { message }]) => [userId, message]));
}

async function fetchAfdianOpen(token) {
  // a failed order read keeps the sponsors and their amounts; only the messages are missing
  let messages = new Map();
  try {
    messages = await fetchAfdianMessages(token);
  } catch (error) {
    console.warn(`[donors] afdian: could not read the messages (${String(error).split('\n')[0]}); listing the sponsors without them`);
  }

  const donors = [];

  for (let page = 1; page <= 50; page += 1) {
    const data = await afdianOpen(token, AFDIAN_OPEN_API, { page });
    for (const sponsor of data.list ?? []) {
      const user = sponsor.user ?? {};
      donors.push({
        name: user.name?.trim() || 'Anonymous',
        amount: formatAmount(sponsor.all_sum_amount, 'RMB'),
        message: messages.get(user.user_id) ?? '',
        date: formatDate(sponsor.first_pay_time),
        link: user.user_id ? `https://afdian.com/u/${user.user_id}` : '',
      });
    }
    if (page >= (Number(data.total_page) || page)) break;
  }

  return donors;
}

/** The public list behind https://afdian.com/a/<slug>: what the page itself shows, names only. */
async function fetchAfdianPublic() {
  const donors = [];
  const seen = new Set();

  for (let page = 1; page <= 50; page += 1) {
    const query = `user_id=${encodeURIComponent(AFDIAN_USER_ID)}&type=amount&page=${page}`;
    const answer = await fetchJson(`${AFDIAN_SPONSORS_API}?${query}`, undefined, 'Afdian');
    if (answer.ec !== 200) throw new Error(`Afdian: ${answer.em || `ec ${answer.ec}`}`);

    const list = answer.data?.list ?? [];
    if (!list.length) break;
    for (const user of list) {
      if (!user?.user_id || seen.has(user.user_id)) continue;
      seen.add(user.user_id);
      donors.push({
        name: user.name?.trim() || 'Anonymous',
        amount: '',
        message: '',
        date: '',
        link: user.url_slug ? `https://afdian.com/a/${user.url_slug}` : `https://afdian.com/u/${user.user_id}`,
      });
    }
  }

  return donors;
}

/** A source's supporters from the API, or the last copy when it cannot be asked. */
async function source(name, fetchDonors) {
  const cache = join(CACHE, `${name}.json`);
  const cached = () => {
    if (!existsSync(cache)) return [];
    try {
      const parsed = JSON.parse(readFileSync(cache, 'utf8'));
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  if (OFFLINE) {
    const donors = cached();
    console.log(`[donors] ${name}: ${donors.length} from the last copy (offline)`);
    return donors;
  }

  try {
    const donors = await fetchDonors();
    mkdirSync(CACHE, { recursive: true });
    writeFileSync(cache, JSON.stringify(donors, null, 2) + '\n');
    console.log(`[donors] ${name}: ${donors.length}`);
    return donors;
  } catch (error) {
    const donors = cached();
    const fallback = donors.length ? `using the last copy (${donors.length})` : 'skipped';
    console.warn(`[donors] ${name}: ${String(error).split('\n')[0]}; ${fallback}`);
    return donors;
  }
}

const csv = parseDonorsCsv(readFileSync(join(ROOT, 'public/donors.csv'), 'utf8'));
const opencollective = await source('opencollective', fetchOpenCollective);
const afdian = await source('afdian', async () => {
  if (!process.env.AFDIAN_TOKEN) return fetchAfdianPublic();
  try {
    return await fetchAfdianOpen(process.env.AFDIAN_TOKEN);
  } catch (error) {
    console.warn(`[donors] afdian: the open API failed (${String(error).split('\n')[0]}); asking the public list`);
    return fetchAfdianPublic();
  }
});

const donors = mergeDonors(csv, opencollective, afdian);
mkdirSync(CACHE, { recursive: true });
writeFileSync(
  join(CACHE, 'supporters.json'),
  JSON.stringify(
    { sources: { csv: csv.length, opencollective: opencollective.length, afdian: afdian.length }, donors },
    null,
    2,
  ) + '\n',
);
console.log(`[donors] ${donors.length} supporters (${csv.length} CSV + ${opencollective.length} OpenCollective + ${afdian.length} Afdian)`);
