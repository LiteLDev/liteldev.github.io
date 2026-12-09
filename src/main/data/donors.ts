// One supporter on /support/. The list comes from three places, gathered at build time by
// scripts/donors.mjs: public/donors.csv (still served at /donors.csv), OpenCollective's API and
// Afdian's API. The build merges them into .cache/donors/supporters.json (see donors-plugin.ts),
// so the page is prerendered with every supporter instead of fetching anything later.

export interface DonorEntry {
  name: string;
  amount: string;
  message: string;
  date: string;
  link: string;
}

function splitCsvRow(row: string) {
  const values: string[] = [];
  let currentValue = '';
  let inQuotes = false;

  for (let index = 0; index < row.length; index += 1) {
    const character = row[index];

    if (character === '"') {
      if (inQuotes && row[index + 1] === '"') {
        currentValue += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (character === ',' && !inQuotes) {
      values.push(currentValue.trim());
      currentValue = '';
      continue;
    }

    currentValue += character;
  }

  values.push(currentValue.trim());
  return values;
}

export function parseDonorsCsv(csvText: string): DonorEntry[] {
  const rows = csvText
    .split(/\r?\n/)
    .map((row) => row.trim())
    .filter((row) => row.length > 0);

  if (rows.length < 2) {
    return [];
  }

  const headers = splitCsvRow(rows[0]!).map((header) => header.trim().toLowerCase());

  return rows
    .slice(1)
    .map((row) => {
      const values = splitCsvRow(row);
      const record = headers.reduce<Record<string, string>>((accumulator, header, index) => {
        accumulator[header] = values[index] ?? '';
        return accumulator;
      }, {});

      return {
        name: record.name || record.nickname || 'Anonymous',
        amount: record.amount || record.value || '',
        message: record.message || record.note || '',
        date: record.date || record.time || '',
        link: record.link || record.url || '',
      };
    })
    .filter((donor) => donor.name.length > 0);
}

/** How a name is compared across sources: trimmed, one space between words, case-insensitive. */
export function donorKey(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * The sources' supporters, in the sources' order, each name once: a supporter who is in
 * donors.csv and also on a donation platform is listed as the CSV spells them (the CSV comes
 * first), and a platform whose entry is already there adds nothing. Within one source duplicate
 * names are folded too — OpenCollective can hold the same display name twice.
 */
export function mergeDonors(...sources: readonly (readonly DonorEntry[])[]): DonorEntry[] {
  const seen = new Set<string>();
  const merged: DonorEntry[] = [];

  for (const source of sources) {
    for (const donor of source) {
      const name = donor.name.trim();
      const key = donorKey(name);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      merged.push({ ...donor, name });
    }
  }

  return merged;
}
