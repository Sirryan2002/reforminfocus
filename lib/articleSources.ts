// Sources and corrections attached to an article. Both are stored as JSON
// arrays on the articles table (see supabase/setup.sql).

// Type aliases rather than interfaces, so they can be saved as Supabase Json.
export type ArticleSource = {
  title: string;
  /** Who published it: a legislature, agency, district, newspaper... */
  publisher: string;
  /** Free text, so "March 2025" or "FY2026" both work. */
  date: string;
  url: string;
  /** Saved copy, e.g. on the Wayback Machine, in case the original moves. */
  archive_url: string;
};

export type ArticleCorrection = {
  /** YYYY-MM-DD */
  date: string;
  text: string;
};

export const emptySource = (): ArticleSource => ({
  title: '',
  publisher: '',
  date: '',
  url: '',
  archive_url: '',
});

export const emptyCorrection = (): ArticleCorrection => ({
  date: new Date().toISOString().slice(0, 10),
  text: '',
});

/** Only http(s) links are rendered, so a pasted javascript: URL can't become a link. */
export function isSafeUrl(url: string | undefined | null): url is string {
  return !!url && /^https?:\/\/\S+$/i.test(url.trim());
}

const asString = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

/**
 * Reads sources from the database (or the editor) into a clean list: trims
 * every field and drops rows with neither a title nor a link.
 */
export function cleanSources(value: unknown): ArticleSource[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    .map(item => ({
      title: asString(item.title),
      publisher: asString(item.publisher),
      date: asString(item.date),
      url: asString(item.url),
      archive_url: asString(item.archive_url),
    }))
    .filter(source => source.title || source.url);
}

/** Same for corrections: drops ones with no text, newest first. */
export function cleanCorrections(value: unknown): ArticleCorrection[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
    .map(item => ({ date: asString(item.date), text: asString(item.text) }))
    .filter(correction => correction.text)
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** "2027-01-05" -> "January 5, 2027". Read as UTC so it never shifts a day. */
export function formatCorrectionDate(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
