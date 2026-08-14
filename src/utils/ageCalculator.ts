export interface AppAgeResult {
  years: number;
  months: number;
  days: number;
  formatted: string;
}

export type AgeTier = 'under_1_month' | '1_to_3_months' | '3_to_6_months' | '6_to_12_months' | 'over_1_year' | 'unknown';

/**
 * Calculates application age from a first available date.
 * If date is missing, invalid, or unconfirmed, returns null (or "Age unavailable").
 */
export function calculateAppAge(firstAvailableDateStr: string | null | undefined, lang: 'en' | 'id' = 'en'): AppAgeResult | null {
  if (!firstAvailableDateStr || firstAvailableDateStr.trim() === '' || firstAvailableDateStr.toLowerCase() === 'unknown' || firstAvailableDateStr.toLowerCase() === 'n/a') {
    return null;
  }

  const parsedDate = new Date(firstAvailableDateStr);
  if (isNaN(parsedDate.getTime())) {
    return null;
  }

  const now = new Date();
  if (parsedDate > now) {
    return null; // Future dates are invalid
  }

  let years = now.getFullYear() - parsedDate.getFullYear();
  let months = now.getMonth() - parsedDate.getMonth();
  let days = now.getDate() - parsedDate.getDate();

  if (days < 0) {
    months -= 1;
    // Days in previous month
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  if (years < 0) {
    return null;
  }

  // Format age string
  const parts: string[] = [];
  if (lang === 'id') {
    if (years > 0) parts.push(`${years} thn`);
    if (months > 0) parts.push(`${months} bln`);
    if (years === 0 && months === 0) parts.push(`${days} hr`);
  } else {
    if (years > 0) parts.push(`${years} ${years === 1 ? 'year' : 'years'}`);
    if (months > 0) parts.push(`${months} ${months === 1 ? 'month' : 'months'}`);
    if (years === 0 && months === 0) parts.push(`${days} ${days === 1 ? 'day' : 'days'}`);
  }

  const formatted = parts.length > 0 ? parts.join(' ') : (lang === 'id' ? 'Baru saja' : 'Just released');

  return {
    years,
    months,
    days,
    formatted
  };
}

/**
 * Returns a user-friendly string for App Age or fallback
 */
export function getAppAgeDisplay(firstAvailableDateStr: string | null | undefined, lang: 'en' | 'id' = 'en'): string {
  const age = calculateAppAge(firstAvailableDateStr, lang);
  if (!age) {
    return lang === 'id' ? 'Umur tidak tersedia' : 'Age unavailable';
  }
  return age.formatted;
}

/**
 * Returns true if the application is under 1 month old (< 30 days)
 */
export function isAppUnderOneMonth(firstAvailableDateStr?: string | null, appAgeStr?: string | null): boolean {
  return getAppAgeTier(firstAvailableDateStr, appAgeStr) === 'under_1_month';
}

/**
 * Returns the exact AgeTier enum based on firstAvailable date or appAge string
 */
export function getAppAgeTier(firstAvailableDateStr?: string | null, appAgeStr?: string | null): AgeTier {
  let years = -1;
  let months = -1;

  if (firstAvailableDateStr) {
    const age = calculateAppAge(firstAvailableDateStr);
    if (age) {
      years = age.years;
      months = age.months;
    }
  }

  // Fallback parsing from appAgeStr if firstAvailableDateStr is missing or invalid
  if (years === -1 && appAgeStr) {
    const s = appAgeStr.toLowerCase();
    if (s.includes('year') || s.includes('thn')) {
      const match = s.match(/(\d+)\s*(?:year|thn)/);
      if (match) years = parseInt(match[1], 10);
    }
    if (s.includes('month') || s.includes('bln')) {
      const match = s.match(/(\d+)\s*(?:month|bln)/);
      if (match) months = parseInt(match[1], 10);
    }
    if (s.includes('day') || s.includes('hr') || s.includes('hari') || s.includes('baru saja') || s.includes('just released')) {
      if (months === -1 && years === -1) {
        years = 0;
        months = 0;
      }
    }
  }

  if (years > 0) return 'over_1_year';
  if (years === 0) {
    if (months === 0) return 'under_1_month';
    if (months >= 1 && months <= 3) return '1_to_3_months';
    if (months > 3 && months <= 6) return '3_to_6_months';
    if (months > 6 && months <= 12) return '6_to_12_months';
  }

  return 'unknown';
}
