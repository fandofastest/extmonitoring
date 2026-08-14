const INDONESIAN_MONTHS: Record<string, number> = {
  'jan': 0, 'januari': 0,
  'feb': 1, 'februari': 1,
  'mar': 2, 'maret': 2,
  'apr': 3, 'april': 3,
  'mei': 4,
  'jun': 5, 'juni': 5,
  'jul': 6, 'juli': 6,
  'agu': 7, 'agustus': 7, 'ags': 7,
  'sep': 8, 'september': 8,
  'okt': 9, 'oktober': 9,
  'nov': 10, 'november': 10,
  'des': 11, 'desember': 11
};

/**
 * Normalizes localized date string from Google Play Store pages.
 * Supports English ("Aug 5, 2026", "5 Aug 2026") and Indonesian ("5 Agu 2026", "5 Agustus 2026").
 */
export function parsePlayStoreDate(dateStr: string | null | undefined): { formatted: string | null; iso: string | null } {
  if (!dateStr) return { formatted: null, iso: null };

  let clean = dateStr.trim();
  if (!clean) return { formatted: null, iso: null };

  // Remove common prefix text e.g. "Updated on ", "Terakhir diperbarui: ", "Diperbarui pada "
  clean = clean.replace(/^(updated on|last updated|terakhir diperbarui|diperbarui pada|diperbarui)\s*:?/i, '').trim();

  // Try standard JS Date parse first
  let dateObj = new Date(clean);
  if (!isNaN(dateObj.getTime())) {
    return {
      formatted: formatDateDisplay(dateObj),
      iso: dateObj.toISOString()
    };
  }

  // Try parsing Indonesian format: "5 Agu 2026" or "5 Agustus 2026"
  const idMatch = clean.match(/^(\d{1,2})\s+([a-zA-Z]+)\s+(\d{4})$/);
  if (idMatch) {
    const day = parseInt(idMatch[1], 10);
    const monthKey = idMatch[2].toLowerCase();
    const year = parseInt(idMatch[3], 10);

    if (INDONESIAN_MONTHS[monthKey] !== undefined) {
      dateObj = new Date(year, INDONESIAN_MONTHS[monthKey], day);
      if (!isNaN(dateObj.getTime())) {
        return {
          formatted: formatDateDisplay(dateObj),
          iso: dateObj.toISOString()
        };
      }
    }
  }

  // If parsing fails, return original string safely
  return { formatted: clean, iso: null };
}

function formatDateDisplay(date: Date): string {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
