/**
 * Parses Google Play install range strings into numeric minimum install count.
 * Examples:
 * "1K+" -> 1000
 * "5K+" -> 5000
 * "10K+" -> 10000
 * "50K+" -> 50000
 * "100K+" -> 100000
 * "500K+" -> 500000
 * "1M+" -> 1000000
 * "5M+" -> 5000000
 * "10M+" -> 10000000
 * "50M+" -> 50000000
 * "100M+" -> 100000000
 * "500M+" -> 500000000
 * "1B+" -> 1000000000
 * "10,000,000+" -> 10000000
 * "1,000,000+" -> 1000000
 * "100,000+" -> 100000
 */
export function parseInstallRange(value: string | null | undefined): { range: string | null; minInstall: number | null } {
  if (!value) return { range: null, minInstall: null };

  const clean = value.trim();
  if (!clean) return { range: null, minInstall: null };

  // 1. Check pure digit formatting with commas/dots e.g. "10,000,000+", "1,000,000+", "100.000+"
  if (/^[\d.,]+\+?$/.test(clean)) {
    const rawDigits = clean.replace(/[^0-9]/g, '');
    const num = parseInt(rawDigits, 10);
    if (!isNaN(num) && num > 0) {
      return { range: formatInstallRange(num), minInstall: num };
    } else {
      return { range: null, minInstall: null };
    }
  }

  // 2. Standard English K/M/B (e.g. 100K+, 10M+, 1B+)
  const stdMatch = clean.match(/^([\d.,]+)\s*([KkMmBb])\+?$/);
  if (stdMatch) {
    const num = parseFloat(stdMatch[1].replace(/,/g, ''));
    const unit = stdMatch[2].toUpperCase();
    let multiplier = 1;
    if (unit === 'K') multiplier = 1_000;
    else if (unit === 'M') multiplier = 1_000_000;
    else if (unit === 'B') multiplier = 1_000_000_000;

    const minInstall = Math.round(num * multiplier);
    return { range: formatInstallRange(minInstall), minInstall };
  }

  // 3. Indonesian / Localized unit formats (e.g. "10 rb+", "1 Jt+")
  const idMatch = clean.match(/^([\d.,]+)\s*(rb|ribu|jt|juta|m|miliar)\+?$/i);
  if (idMatch) {
    const numStr = idMatch[1].replace(/,/g, '');
    const num = parseFloat(numStr);
    const unit = idMatch[2].toLowerCase();
    let multiplier = 1;
    if (unit === 'rb' || unit === 'ribu') multiplier = 1_000;
    else if (unit === 'jt' || unit === 'juta') multiplier = 1_000_000;
    else if (unit === 'm' || unit === 'miliar') multiplier = 1_000_000_000;

    const minInstall = Math.round(num * multiplier);
    return { range: formatInstallRange(minInstall), minInstall };
  }

  // 4. Any string containing digits e.g. "10,000,000 downloads"
  const anyDigitsMatch = clean.match(/([\d.,]+)\+?/);
  if (anyDigitsMatch) {
    const rawDigits = anyDigitsMatch[1].replace(/[^0-9]/g, '');
    const num = parseInt(rawDigits, 10);
    if (!isNaN(num) && num >= 100) {
      return { range: formatInstallRange(num), minInstall: num };
    }
  }

  return { range: clean, minInstall: null };
}

/**
 * Formats a minimum install count into standard Play Store display format (e.g. 100K+, 1M+, 50M+)
 */
export function formatInstallRange(num: number): string {
  if (num >= 1_000_000_000) {
    const val = (num / 1_000_000_000).toFixed(0);
    return `${val}B+`;
  }
  if (num >= 1_000_000) {
    const val = (num / 1_000_000).toFixed(0);
    return `${val}M+`;
  }
  if (num >= 1_000) {
    const val = (num / 1_000).toFixed(0);
    return `${val}K+`;
  }
  return `${num}+`;
}

/**
 * Formats minimum install number with commas for display (e.g. 1,000,000+)
 */
export function formatMinInstallNumber(num: number | null): string {
  if (num === null || num === undefined) return 'N/A';
  return `${num.toLocaleString('en-US')}+`;
}
