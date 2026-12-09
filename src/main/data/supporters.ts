// The supporters /support/ lists: the CSV's rows and the donation platforms' supporters, merged
// at build time by scripts/donors.mjs and handed over by virtual:donors (donors-plugin.ts).
import * as virtualDonors from 'virtual:donors';
import type { DonorEntry } from './donors.ts';

export const DONORS: readonly DonorEntry[] = virtualDonors.donors as DonorEntry[];
