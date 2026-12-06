import { useI18n, type Locale } from "../i18n";
import { useHydrated } from "../page-store";

const intlLocale = (locale: Locale) => (locale === "en" ? "en-US" : locale);

/** "Mar 5, 2026" / "2026年3月5日": the absolute dates of every Marketplace client. */
const DATE_FORMAT: Intl.DateTimeFormatOptions = { year: "numeric", month: "short", day: "numeric" };

/** A date as the build prints it: UTC, so every visitor's browser hydrates the same text. */
export function formatUtcDate(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(intlLocale(locale), { ...DATE_FORMAT, timeZone: "UTC" });
}

/** A date in the visitor's time zone. */
export function formatLocalDate(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(intlLocale(locale), DATE_FORMAT);
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 3600],
  ["month", 30 * 24 * 3600],
  ["week", 7 * 24 * 3600],
  ["day", 24 * 3600],
  ["hour", 3600],
  ["minute", 60],
];

/** "3 days ago" / "3天前" relative to `now`. */
export function formatRelative(iso: string, locale: Locale, now = Date.now()): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso;
  const seconds = Math.round((t - now) / 1000);
  const rtf = new Intl.RelativeTimeFormat(intlLocale(locale), { numeric: "auto" });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.trunc(seconds / size), unit);
  }
  return rtf.format(0, "minute");
}

/**
 * A date in the page's language and the visitor's time zone (detail pages and
 * the sidebar). The prerendered HTML cannot know the time zone, so it carries
 * the UTC date, and the browser swaps in the local one right after hydrating.
 * `format` wraps the date in a sentence ("Updated {date}").
 */
export function LocalDate({ value, format }: { value: string; format?: (date: string) => string }) {
  const hydrated = useHydrated();
  const { locale } = useI18n();
  const date = hydrated ? formatLocalDate(value, locale) : formatUtcDate(value, locale);
  return <time dateTime={value}>{format ? format(date) : date}</time>;
}

/** "3 days ago" after hydration (list rows); the UTC date in the page's language before. */
export function RelativeDate({ value }: { value: string }) {
  const hydrated = useHydrated();
  const { locale } = useI18n();
  return <time dateTime={value}>{hydrated ? formatRelative(value, locale) : formatUtcDate(value, locale)}</time>;
}
