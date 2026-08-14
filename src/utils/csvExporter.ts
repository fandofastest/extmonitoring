import { PlayStoreApp } from '../types/app';

/**
 * Escapes a single CSV field properly for RFC 4180
 */
function escapeCsvField(val: string | number | boolean | null | undefined): string {
  if (val === null || val === undefined) return '""';
  const str = String(val);
  if (str.includes('"') || str.includes(',') || str.includes('\n') || str.includes('\r')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return `"${str}"`;
}

/**
 * Generates UTF-8 BOM CSV content for an array of PlayStoreApp objects
 */
export function generateCsvContent(apps: PlayStoreApp[], searchQuery: string = ''): string {
  const headers = [
    'rank',
    'app_name',
    'package_name',
    'developer',
    'category',
    'install_range',
    'minimum_install',
    'rating',
    'review_count',
    'first_available',
    'app_age',
    'last_updated',
    'version',
    'size',
    'price',
    'contains_ads',
    'in_app_purchases',
    'app_url',
    'search_query',
    'scanned_at'
  ];

  const rows: string[] = [];
  rows.push(headers.map(h => `"${h}"`).join(','));

  apps.forEach((app, index) => {
    const row = [
      escapeCsvField(app.rank ?? (index + 1)),
      escapeCsvField(app.name ?? 'N/A'),
      escapeCsvField(app.packageName ?? 'N/A'),
      escapeCsvField(app.developer ?? 'N/A'),
      escapeCsvField(app.category ?? 'N/A'),
      escapeCsvField(app.installRange ?? 'N/A'),
      escapeCsvField(app.minimumInstall ?? 'N/A'),
      escapeCsvField(app.rating ?? 'N/A'),
      escapeCsvField(app.reviewCount ?? 'N/A'),
      escapeCsvField(app.firstAvailable ?? 'N/A'),
      escapeCsvField(app.appAge ?? 'Unknown'),
      escapeCsvField(app.lastUpdated ?? 'N/A'),
      escapeCsvField(app.version ?? 'N/A'),
      escapeCsvField(app.size ?? 'N/A'),
      escapeCsvField(app.price ?? 'N/A'),
      escapeCsvField(app.containsAds === null ? 'N/A' : (app.containsAds ? 'Yes' : 'No')),
      escapeCsvField(app.inAppPurchases === null ? 'N/A' : (app.inAppPurchases ? 'Yes' : 'No')),
      escapeCsvField(app.appUrl ?? 'N/A'),
      escapeCsvField(searchQuery),
      escapeCsvField(app.scannedAt)
    ];
    rows.push(row.join(','));
  });

  // Include UTF-8 BOM (\uFEFF) to ensure Microsoft Excel opens UTF-8 characters correctly
  return '\uFEFF' + rows.join('\r\n');
}

/**
 * Triggers a browser file download of the generated CSV file
 */
export function exportAppsToCsv(apps: PlayStoreApp[], searchQuery: string = 'apps'): void {
  const csvData = generateCsvContent(apps, searchQuery);
  const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const cleanQuery = searchQuery.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'search';
  const dateStr = new Date().toISOString().split('T')[0];
  const fileName = `play-store-analysis-${cleanQuery}-${dateStr}.csv`;

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
