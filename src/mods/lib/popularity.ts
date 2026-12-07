// The "Popularity" sort and the heat value rows show: how widely a mod is used,
// from the two counts GitHub gives — how many times its release files were
// downloaded (lip and the launchers install from them, so these are installs,
// players' and servers' alike) and its stars (mostly developers'). Neither
// alone is enough: a library everything needs is downloaded tens of thousands
// of times with a dozen stars, and a mod installed some other way has no
// release files to count.
//
// The rule is lip's, shared by the site, lip and LeviLauncher so they agree
// to the integer (LeviLauncher-Android v1.7.2 has no popularity: it sorts by
// stars); the fixture `testdata/heat.json` pins it. Over the whole listing
// (`index.json`, not a search's or a filter's result), with N mods:
//
//   aboveS = how many mods have more stars, aboveD = more downloads (missing = 0)
//   k = max(aboveS, aboveD)          a mod is as popular as its weaker count
//   percentile p = k / N             lower is more popular (the sort's key)
//   heat = round(sqrt((S[k] + 1) * (D[k] + 1))) - 1
//
// where S and D are every mod's stars and downloads sorted from most to least:
// the geometric mean of the counts at the mod's rank, so it grows with the
// rank and never exceeds the mod's own counts' mean.

/** One mod as the rule sees it. */
export interface PopularityRow {
  stars: number;
  /** Release downloads; undefined when unknown (counted as 0). */
  downloads?: number;
}

export interface Popularity {
  /** How many mods have more stars or more downloads, whichever is more. */
  k: number;
  /** `k / N`: lower is more popular. */
  percentile: number;
  /** The value rows show. */
  heat: number;
}

/** How many of `sortedDesc` are greater than `x`. */
function countAbove(sortedDesc: readonly number[], x: number): number {
  let lo = 0;
  let hi = sortedDesc.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (sortedDesc[mid]! > x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** The popularity of every row, over the rows given (the whole listing). */
export function popularity(rows: readonly PopularityRow[]): Popularity[] {
  const n = rows.length;
  const stars = rows.map((row) => row.stars).sort((a, b) => b - a);
  const downloads = rows.map((row) => row.downloads ?? 0).sort((a, b) => b - a);
  return rows.map((row) => {
    const k = Math.max(countAbove(stars, row.stars), countAbove(downloads, row.downloads ?? 0));
    const heat = Math.round(Math.sqrt((stars[k]! + 1) * (downloads[k]! + 1))) - 1;
    return { k, percentile: k / n, heat };
  });
}
