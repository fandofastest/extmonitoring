/**
 * Normalizes star rating float (e.g. 4.2)
 */
export function parseRating(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number') return isNaN(value) ? null : Math.round(value * 10) / 10;

  const str = value.toString().trim();
  // Match number like 4.2 or 4,2
  const match = str.match(/(\d+[.,]\d+|\d+)/);
  if (match) {
    const num = parseFloat(match[1].replace(',', '.'));
    if (!isNaN(num) && num >= 0 && num <= 5) {
      return Math.round(num * 10) / 10;
    }
  }
  return null;
}

/**
 * Normalizes review counts e.g. "12,483" -> 12483, "12K" -> 12000, "1.2M" -> 1200000, "12rb" -> 12000
 */
export function parseReviewCount(value: string | number | null | undefined): { count: number | null; formatted: string | null } {
  if (value === null || value === undefined) return { count: null, formatted: null };
  if (typeof value === 'number') return { count: value, formatted: formatNumberHuman(value) };

  const str = value.toString().trim();
  if (!str) return { count: null, formatted: null };

  // Match English K/M/B or pure numbers
  const stdMatch = str.match(/^([\d.,]+)\s*([KkMmBb])?/);
  if (stdMatch) {
    const num = parseFloat(stdMatch[1].replace(/,/g, ''));
    const unit = (stdMatch[2] || '').toUpperCase();
    let multiplier = 1;
    if (unit === 'K') multiplier = 1_000;
    else if (unit === 'M') multiplier = 1_000_000;
    else if (unit === 'B') multiplier = 1_000_000_000;

    const count = Math.round(num * multiplier);
    return { count, formatted: formatNumberHuman(count) };
  }

  // Match Indonesian "rb" / "jt"
  const idMatch = str.match(/^([\d.,]+)\s*(rb|ribu|jt|juta)?/i);
  if (idMatch) {
    const numStr = idMatch[1].replace(/\./g, '').replace(',', '.');
    const num = parseFloat(numStr);
    const unit = (idMatch[2] || '').toLowerCase();
    let multiplier = 1;
    if (unit === 'rb' || unit === 'ribu') multiplier = 1_000;
    else if (unit === 'jt' || unit === 'juta') multiplier = 1_000_000;

    const count = Math.round(num * multiplier);
    return { count, formatted: formatNumberHuman(count) };
  }

  return { count: null, formatted: str };
}

/**
 * Formats a number into human readable string e.g. 12483 -> 12.4K
 */
export function formatNumberHuman(num: number | null | undefined): string {
  if (num === null || num === undefined) return 'N/A';
  if (num >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B`;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return num.toLocaleString('en-US');
}
