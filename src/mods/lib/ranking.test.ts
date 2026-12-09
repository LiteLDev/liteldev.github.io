import assert from "node:assert/strict";
import { test } from "node:test";
import {
  digamma,
  fitNegBin,
  interleave,
  lnGamma,
  random,
  rankScores,
  recentDownloads,
  sampleGamma,
  spreadAuthors,
  trendScores,
  versionsBehind,
  type RankRow,
} from "./ranking.ts";

/** A seeded uniform generator (mulberry32), so the synthetic data is the same on every run. */
function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Gamma(shape, 1) (Marsaglia–Tsang) and Poisson draws: S ~ Poisson(μ·θ), θ ~ Gamma(r, r) is NB2(μ, r). */
function sampler(seed: number) {
  const u = rng(seed);
  const normal = () => Math.sqrt(-2 * Math.log(u() || 1e-12)) * Math.cos(2 * Math.PI * u());
  const gamma = (shape: number): number => {
    if (shape < 1) return gamma(shape + 1) * Math.pow(u(), 1 / shape);
    const d = shape - 1 / 3;
    const c = 1 / Math.sqrt(9 * d);
    for (;;) {
      const x = normal();
      const v = (1 + c * x) ** 3;
      if (v > 0 && Math.log(u()) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v;
    }
  };
  const poisson = (mean: number) => {
    let k = 0;
    for (let t = -Math.log(u()); t < mean; t -= Math.log(u())) k++;
    return k;
  };
  return { u, negBin: (mu: number, r: number) => poisson((mu * gamma(r)) / r) };
}

test("lnGamma and digamma match known values", () => {
  assert.ok(Math.abs(lnGamma(1)) < 1e-12);
  assert.ok(Math.abs(lnGamma(0.5) - Math.log(Math.sqrt(Math.PI))) < 1e-12);
  assert.ok(Math.abs(lnGamma(10) - Math.log(362880)) < 1e-10);
  assert.ok(Math.abs(digamma(1) + 0.5772156649015329) < 1e-8);
  assert.ok(Math.abs(digamma(0.5) + 0.5772156649015329 + 2 * Math.log(2)) < 1e-8);
});

test("the NB fit recovers known coefficients and dispersion", () => {
  const { u, negBin } = sampler(1);
  const beta = [0.5, 1.0, -0.7];
  const r = 2;
  const X: number[][] = [];
  const y: number[] = [];
  for (let i = 0; i < 3000; i++) {
    const x = [1, u() * 2, u() < 0.4 ? 1 : 0];
    X.push(x);
    y.push(negBin(Math.exp(x.reduce((s, v, j) => s + v * beta[j]!, 0)), r));
  }
  const fit = fitNegBin(y, X);
  fit.beta.forEach((b, j) => assert.ok(Math.abs(b - beta[j]!) < 0.1, `β${j} = ${b.toFixed(3)}, want ${beta[j]}`));
  assert.ok(fit.r > 1.6 && fit.r < 2.5, `r = ${fit.r.toFixed(2)}, want 2`);
});

const DAY_AGES = [10, 30, 60, 120, 240, 400, 600, 900, 1300, 1800];

/** A catalogue where stars grow with age (μ = 0.05·age) and a few mods have dependents. */
function catalogue(): RankRow[] {
  const { negBin } = sampler(7);
  const rows: RankRow[] = [];
  for (let i = 0; i < 160; i++) {
    const ageDays = DAY_AGES[i % DAY_AGES.length]! * (1 + (i % 7) / 10);
    rows.push({
      key: `m${i}`,
      stars: negBin(0.05 * ageDays, 0.8),
      dependents: i % 12 === 0 ? negBin(0.002 * ageDays, 0.5) : 0,
      ageDays,
      covariates: { icon: i % 3 === 0 ? 1 : 0 },
      gameVersions: ["1.21.0", "1.21.1"].slice(0, 1 + (i % 2)),
    });
  }
  return rows;
}

const scoreOf = (extra: RankRow[]) => {
  const { scores } = rankScores([...catalogue(), ...extra]);
  return scores.slice(-extra.length);
};
const mod = (key: string, stars: number, ageDays: number): RankRow => ({
  key,
  stars,
  dependents: 0,
  ageDays,
  covariates: { icon: 0 },
  gameVersions: ["1.21.1"],
});

test("an old mod with many stars and a young one with proportionally fewer score about the same", () => {
  const [old, young] = scoreOf([mod("old", 400, 1600), mod("young", 50, 200)]);
  assert.ok(Math.abs(old! - young!) < 0.25, `old ${old}, young ${young}`);
});

test("one star on a 10-day-old repository does not beat an established mod well above its expectation", () => {
  const [fresh, established] = scoreOf([mod("fresh", 1, 10), mod("established", 300, 900)]);
  assert.ok(established! > fresh!, `established ${established}, fresh ${fresh}`);
});

test("each game version behind costs the same factor q", () => {
  const versions = ["1.20.0", "1.20.1", "1.21.0", "1.21.1"];
  assert.deepEqual(
    versions.map((v) => versionsBehind([v], versions)),
    [3, 2, 1, 0],
  );
  assert.equal(versionsBehind([], versions), null);
  const base = catalogue();
  const behind = (versionsList: string[]) => {
    const { scores } = rankScores([...base, { ...mod("x", 20, 400), gameVersions: versionsList }]);
    return scores.at(-1)!;
  };
  const s = [behind(["1.21.1"]), behind(["1.21.0"])];
  assert.ok(s[0]! > s[1]!, `${s}`);
});

test("a repository listed under several tooths counts once in the fit", () => {
  const rows = catalogue();
  const once = rankScores(rows);
  const twice = rankScores([...rows, { ...rows[0]! }, { ...rows[1]! }]);
  assert.equal(twice.model.rows, rows.length);
  assert.deepEqual(twice.model.stars.beta, once.model.stars.beta);
  assert.equal(twice.model.r, once.model.r);
  assert.deepEqual(twice.scores.slice(0, rows.length), once.scores);
  assert.equal(twice.scores.at(-2), once.scores[0]);
});

test("sampleGamma draws with the right mean and variance, small shapes too", () => {
  for (const shape of [0.4, 3, 150]) {
    const u = random(`gamma ${shape}`);
    const draws = Array.from({ length: 20000 }, () => sampleGamma(shape, u));
    const mean = draws.reduce((s, x) => s + x, 0) / draws.length;
    const variance = draws.reduce((s, x) => s + (x - mean) ** 2, 0) / draws.length;
    assert.ok(Math.abs(mean / shape - 1) < 0.05, `shape ${shape}: mean ${mean}`);
    assert.ok(Math.abs(variance / shape - 1) < 0.1, `shape ${shape}: variance ${variance}`);
  }
});

test("a seed draws the same scores every time, another seed others", () => {
  const rows = catalogue();
  const a = rankScores(rows, "2026-12-09").scores;
  assert.deepEqual(rankScores(rows, "2026-12-09").scores, a);
  assert.notDeepEqual(rankScores(rows, "2026-12-10").scores, a);
  const twice = rankScores([...rows, { ...rows[0]! }], "2026-12-09").scores;
  assert.equal(twice.at(-1), a[0]);
});

test("the draws average to the posterior mean, and a well-known mod moves less than an unknown one", () => {
  const rows = [...catalogue(), mod("known", 600, 900), mod("unknown", 1, 900)];
  const mean = rankScores(rows).scores;
  const days = Array.from({ length: 120 }, (_, d) => rankScores(rows, `day ${d}`).scores);
  const spread = (i: number) => {
    const xs = days.map((s) => s[i]!);
    const m = xs.reduce((s, x) => s + x, 0) / xs.length;
    return { m, sd: Math.sqrt(xs.reduce((s, x) => s + (x - m) ** 2, 0) / xs.length) };
  };
  const known = spread(rows.length - 2);
  const unknown = spread(rows.length - 1);
  assert.ok(Math.abs(known.m - mean[rows.length - 2]!) < 0.02, `known ${known.m} vs ${mean[rows.length - 2]}`);
  assert.ok(Math.abs(unknown.m - mean[rows.length - 1]!) < 0.25, `unknown ${unknown.m} vs ${mean[rows.length - 1]}`);
  assert.ok(known.sd < 0.1 && unknown.sd > 4 * known.sd, `sd known ${known.sd}, unknown ${unknown.sd}`);
});

test("recent downloads: releases of the last 30 days, over at least a day", () => {
  assert.equal(recentDownloads(undefined), null);
  assert.equal(recentDownloads([{ ageDays: 45, downloads: 900 }]), null);
  assert.deepEqual(
    recentDownloads([
      { ageDays: 45, downloads: 900 },
      { ageDays: 12, downloads: 300 },
      { ageDays: 2, downloads: 100 },
    ]),
    { downloads: 400, days: 12 },
  );
  assert.deepEqual(recentDownloads([{ ageDays: 0.1, downloads: 50 }]), { downloads: 50, days: 1 });
});

/** A catalogue where most mods released lately, installed about 20 times a day. */
const withReleases = () =>
  catalogue().map((row, i) =>
    i % 3 === 2 ? row : { ...row, releases: [{ ageDays: 2 + (i % 25), downloads: Math.round((2 + (i % 25)) * 20 * (0.3 + (i % 7) / 3)) }] },
  );

test("the trend: none without a recent release; a new mod installed a lot beats an old one installed a little", () => {
  const rows = [
    ...withReleases(),
    { ...mod("launch", 2, 5), releases: [{ ageDays: 5, downloads: 2000 }] },
    { ...mod("veteran", 400, 1500), releases: [{ ageDays: 20, downloads: 60 }, { ageDays: 400, downloads: 90000 }] },
    { ...mod("quiet", 50, 900), releases: [{ ageDays: 200, downloads: 5000 }] },
  ];
  const { trend, model } = trendScores(rows);
  const [launch, veteran, quiet] = trend.slice(-3);
  assert.equal(quiet, null);
  assert.ok(launch! > veteran!, `launch ${launch}, veteran ${veteran}`);
  assert.ok(model.m > 5 && model.m < 60, `m ${model.m}`);
  assert.deepEqual(trendScores(rows, "2026-12-09").trend, trendScores(rows, "2026-12-09").trend);
  assert.notDeepEqual(trendScores(rows, "2026-12-09").trend, trendScores(rows, "2026-12-10").trend);
});

test("interleave: quality and trend take turns, quality first, each mod once, then quality alone", () => {
  // quality order 0 1 2 3 4 5; trend order 5 0 4 (1–3 have none)
  const quality = [6, 5, 4, 3, 2, 1];
  const trend = [2, null, null, null, 1, 3];
  const rank = interleave(quality, trend);
  const order = [...rank.keys()].sort((a, b) => rank[b]! - rank[a]!);
  assert.deepEqual(order, [0, 5, 1, 4, 2, 3]);
  assert.deepEqual([...rank].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6]);
});

test("a mod launched this week reaches the first five", () => {
  const rows = [...withReleases(), { ...mod("launch", 3, 6), releases: [{ ageDays: 6, downloads: 3000 }] }];
  const rank = interleave(rankScores(rows, "2026-12-09").scores, trendScores(rows, "2026-12-09").trend);
  const place = rows.length - rank.at(-1)!;
  assert.ok(place < 5, `place ${place + 1}`);
});

test("spreadAuthors keeps the order and moves an author's fourth mod to the next block", () => {
  const items = ["a", "a", "a", "a", "b", "c"].map((owner, i) => ({ owner, i }));
  assert.deepEqual(spreadAuthors(items, 5).map((x) => x.i), [0, 1, 2, 4, 5, 3]);
  assert.deepEqual(spreadAuthors(items, 4).map((x) => x.i), [0, 1, 2, 4, 3, 5]);
});
