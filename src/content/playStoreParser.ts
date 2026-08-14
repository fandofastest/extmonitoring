import { PlayStoreApp } from '../types/app';
import { parseInstallRange, formatInstallRange } from '../utils/installParser';
import { getAppAgeDisplay } from '../utils/ageCalculator';
import { parsePlayStoreDate } from '../utils/dateParser';
import { parseRating, parseReviewCount } from '../utils/numberParser';
import { buildCanonicalAppUrl } from '../utils/urlUtils';

/**
 * Strategy 0: Parse internal Google Play JS data block (`ds:5` AF_initDataCallback)
 * Implements CSP-Safe dual parsing (Function constructor + CSP-safe Regex fallback)
 */
export function parseDs5Data(html: string, pkgName: string): Partial<PlayStoreApp> | null {
  try {
    // 1. Try Function eval (works in Service Worker)
    const afMatches = html.match(/AF_initDataCallback\s*\(\s*\{[\s\S]*?\}\s*\)\s*;/g) || [];
    for (const af of afMatches) {
      if (af.includes('ds:5')) {
        const jsonMatch = af.match(/data:\s*([\s\S]*?)\,\s*sideChannel:/) || af.match(/data:\s*([\s\S]*?)\}\s*\)\s*;/);
        if (jsonMatch) {
          try {
            const fn = new Function(`return ${jsonMatch[1]};`);
            const arr = fn();
            const sub = arr && arr[1] && arr[1][2];
            if (sub) {
              const name = sub[0]?.[0] || null;
              const developer = sub[68]?.[0] || null;
              
              let category: string | null = null;
              if (typeof sub[79]?.[0]?.[0]?.[0] === 'string') {
                category = sub[79][0][0][0];
              } else if (typeof sub[79]?.[0]?.[0] === 'string') {
                category = sub[79][0][0];
              }

              const installStr = sub[13]?.[0] || sub[13]?.[3] || null;
              const parsedInstalls = parseInstallRange(installStr);
              let minInstall = typeof sub[13]?.[1] === 'number' ? sub[13][1] : parsedInstalls.minInstall;
              let displayInstallRange = parsedInstalls.range || (minInstall ? formatInstallRange(minInstall) : installStr);

              const ratingVal = typeof sub[51]?.[0]?.[1] === 'number' ? parseRating(sub[51][0][1]) : null;
              const reviewCnt = typeof sub[51]?.[2]?.[1] === 'number' ? sub[51][2][1] : null;

              const date1Raw = sub[10]?.[0] || null;
              let date2Raw: string | null = null;
              let versionVal: string | null = null;

              const obj112 = sub[112];
              if (obj112 && typeof obj112 === 'object') {
                if (obj112['146'] && obj112['146'][0] && obj112['146'][0][0]) {
                  date2Raw = obj112['146'][0][0];
                }
                if (obj112['141'] && obj112['141'][0] && obj112['141'][0][0] && obj112['141'][0][0][0]) {
                  versionVal = obj112['141'][0][0][0];
                }
              }

              let firstAvailableRaw: string | null = null;
              let lastUpdatedRaw: string | null = null;

              if (date1Raw && date2Raw) {
                const d1 = new Date(date1Raw).getTime();
                const d2 = new Date(date2Raw).getTime();
                if (!isNaN(d1) && !isNaN(d2)) {
                  if (d1 <= d2) {
                    firstAvailableRaw = date1Raw; // Earlier is First Available (Release Date: Mar 19, 2026)
                    lastUpdatedRaw = date2Raw;    // Later is Last Updated (Jul 28, 2026)
                  } else {
                    firstAvailableRaw = date2Raw;
                    lastUpdatedRaw = date1Raw;
                  }
                } else {
                  firstAvailableRaw = date1Raw;
                  lastUpdatedRaw = date2Raw;
                }
              } else {
                firstAvailableRaw = date1Raw || date2Raw;
                lastUpdatedRaw = date2Raw || date1Raw;
              }

              const firstAvailObj = parsePlayStoreDate(firstAvailableRaw);
              const lastUpdateObj = parsePlayStoreDate(lastUpdatedRaw);
              const ageDisplay = firstAvailObj.formatted ? getAppAgeDisplay(firstAvailObj.formatted) : 'Unknown';

              if (displayInstallRange && displayInstallRange !== '0+') {
                return {
                  name,
                  packageName: pkgName,
                  developer,
                  category,
                  appUrl: buildCanonicalAppUrl(pkgName),
                  installRange: displayInstallRange,
                  minimumInstall: minInstall,
                  rating: ratingVal,
                  reviewCount: reviewCnt,
                  firstAvailable: firstAvailObj.formatted,
                  appAge: ageDisplay === 'Age unavailable' ? 'Unknown' : ageDisplay,
                  lastUpdated: lastUpdateObj.formatted,
                  version: versionVal,
                  source: 'ds_5_data'
                };
              }
            }
          } catch {
            // Function eval blocked by CSP -> fall through to CSP-safe regex parser below
          }
        }
      }
    }

    // 2. CSP-Safe Regex fallback (works inside Content Scripts without CSP eval error)
    let installRange: string | null = null;
    let minInstall: number | null = null;
    let firstAvailableRaw: string | null = null;
    let lastUpdatedRaw: string | null = null;
    let developer: string | null = null;

    const installMatch = html.match(/\["([\d.,]+(?:\s*(?:[KkMmBb]|rb|ribu|jt|juta|m|miliar))?\+)"\s*,\s*(\d+)/i) ||
                         html.match(/"numDownloads":"([^"]+)"/i);
    if (installMatch) {
      installRange = installMatch[1];
      if (installMatch[2]) {
        minInstall = parseInt(installMatch[2], 10);
      }
    }

    const devMatch = html.match(/\/store\/apps\/dev(?:eloper)?\?id=[^">]+">([^<]+)<\/a>/i) ||
                     html.match(/itemprop="author"[^>]*>[\s\S]*?<span[^>]*>([^<]+)<\/span>/i) ||
                     html.match(/"author":\s*\{\s*"@type":\s*"Organization",\s*"name":\s*"([^"]+)"/i);
    if (devMatch) {
      developer = devMatch[1];
    }

    const dateMatches: string[] = [];
    const regexDate = /"([A-Za-z]{3,9}\s+\d{1,2},\s+\d{4})"/g;
    let match: RegExpExecArray | null;
    while ((match = regexDate.exec(html)) !== null) {
      const dStr = match[1];
      if (dStr && !dateMatches.includes(dStr) && !dStr.includes('Google')) {
        dateMatches.push(dStr);
      }
    }

    if (dateMatches.length >= 2) {
      const d1 = new Date(dateMatches[0]).getTime();
      const d2 = new Date(dateMatches[1]).getTime();
      if (!isNaN(d1) && !isNaN(d2)) {
        if (d1 <= d2) {
          firstAvailableRaw = dateMatches[0];
          lastUpdatedRaw = dateMatches[1];
        } else {
          firstAvailableRaw = dateMatches[1];
          lastUpdatedRaw = dateMatches[0];
        }
      }
    } else if (dateMatches.length === 1) {
      lastUpdatedRaw = dateMatches[0];
    }

    const firstAvailObj = parsePlayStoreDate(firstAvailableRaw);
    const lastUpdateObj = parsePlayStoreDate(lastUpdatedRaw);
    const ageDisplay = firstAvailObj.formatted ? getAppAgeDisplay(firstAvailObj.formatted) : 'Unknown';

    const parsedInstalls = parseInstallRange(installRange);

    return {
      packageName: pkgName,
      developer,
      installRange: parsedInstalls.range || installRange,
      minimumInstall: minInstall || parsedInstalls.minInstall,
      firstAvailable: firstAvailObj.formatted,
      appAge: ageDisplay === 'Age unavailable' ? 'Unknown' : ageDisplay,
      lastUpdated: lastUpdateObj.formatted,
      source: 'csp_safe_regex'
    };
  } catch (err) {
    console.warn('[PS Analyzer] DS:5 parse error:', err);
  }

  return null;
}

/**
 * Strategy 1: Parse JSON-LD metadata embedded in Google Play HTML scripts
 */
export function parseJsonLd(htmlOrDoc: string | Document, pkgName: string): Partial<PlayStoreApp> | null {
  try {
    let scripts: string[] = [];

    if (typeof htmlOrDoc === 'string') {
      const matches = htmlOrDoc.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi);
      if (matches) {
        scripts = matches.map(m => m.replace(/<\/?script[^>]*>/gi, ''));
      }
    } else {
      const scriptElements = htmlOrDoc.querySelectorAll('script[type="application/ld+json"]');
      scriptElements.forEach(s => {
        if (s.textContent) scripts.push(s.textContent);
      });
    }

    for (const jsonText of scripts) {
      try {
        const data = JSON.parse(jsonText);
        if (data && (data['@type'] === 'SoftwareApplication' || data['@type'] === 'MobileApplication')) {
          const ratingVal = data.aggregateRating ? parseRating(data.aggregateRating.ratingValue) : null;
          const reviewCnt = data.aggregateRating ? parseReviewCount(data.aggregateRating.ratingCount).count : null;
          const { range, minInstall } = parseInstallRange(data.numDownloads);

          const firstAvailObj = parsePlayStoreDate(data.datePublished);
          const lastUpdateObj = parsePlayStoreDate(data.dateModified);
          const ageDisplay = firstAvailObj.formatted ? getAppAgeDisplay(firstAvailObj.formatted) : 'Unknown';

          return {
            name: data.name || null,
            packageName: pkgName,
            developer: data.author ? (data.author.name || null) : null,
            category: data.applicationCategory || null,
            icon: data.image || null,
            appUrl: buildCanonicalAppUrl(pkgName),
            installRange: range,
            minimumInstall: minInstall,
            rating: ratingVal,
            reviewCount: reviewCnt,
            firstAvailable: firstAvailObj.formatted,
            appAge: ageDisplay === 'Age unavailable' ? 'Unknown' : ageDisplay,
            lastUpdated: lastUpdateObj.formatted,
            version: data.softwareVersion || null,
            size: data.fileSize || null,
            price: data.offers ? (data.offers.price == 0 ? 'Free' : `${data.offers.priceCurrency || ''} ${data.offers.price}`) : 'Free',
            source: 'json_ld'
          };
        }
      } catch {
        // Continue checking other script tags
      }
    }
  } catch (err) {
    console.warn('[PS Analyzer] JSON-LD parse error:', err);
  }

  return null;
}

/**
 * Strategy 2: Parse App detail page HTML string fetched via background RequestQueue
 */
export function parseAppDetailHtml(html: string, pkgName: string): PlayStoreApp {
  const ds5Result = parseDs5Data(html, pkgName);
  const jsonLdResult = parseJsonLd(html, pkgName);

  // Combine DS5 and JSON-LD
  const baseData = { ...jsonLdResult, ...ds5Result };

  // Extract fallback meta tags from HTML
  const ogTitleMatch = html.match(/<meta property="og:title" content="([^"]+)"/i);
  const ogImageMatch = html.match(/<meta property="og:image" content="([^"]+)"/i);

  let name = baseData?.name || (ogTitleMatch ? ogTitleMatch[1].replace(/ - Apps on Google Play$/i, '').trim() : null);
  let icon = baseData?.icon || (ogImageMatch ? ogImageMatch[1] : null);
  let developer = baseData?.developer || null;
  let category = baseData?.category || null;
  let rating = baseData?.rating ?? null;
  let reviewCount = baseData?.reviewCount ?? null;
  let installRange = (baseData?.installRange && baseData.installRange !== '0+') ? baseData.installRange : null;
  let minimumInstall = (baseData?.minimumInstall && baseData.minimumInstall > 0) ? baseData.minimumInstall : null;
  let firstAvailable = baseData?.firstAvailable ?? null;
  let appAge = baseData?.appAge ?? 'Unknown';
  let lastUpdated = baseData?.lastUpdated ?? null;
  let version = baseData?.version ?? null;
  let size = baseData?.size ?? null;
  let price = baseData?.price ?? 'Free';

  // Fallback regex parsers for Developer Name
  if (!developer) {
    const devMatch = html.match(/"author":\s*\{\s*"@type":\s*"Organization",\s*"name":\s*"([^"]+)"/i) ||
                     html.match(/\/store\/apps\/dev(?:eloper)?\?id=[^">]+">([^<]+)<\/a>/i) ||
                     html.match(/itemprop="author"[^>]*>[\s\S]*?<span[^>]*>([^<]+)<\/span>/i) ||
                     html.match(/\[\[\["([^"]+)",\s*"https?:\/\/play\.google\.com\/store\/apps\/dev/i) ||
                     html.match(/"developer":"([^"]+)"/i);
    if (devMatch) developer = devMatch[1].trim();
  }

  // Fallback regex parsers for Install Range
  if (!installRange || installRange === '0+') {
    const installMatch = html.match(/"numDownloads":"([^"]+)"/i) ||
                         html.match(/\["([\d.,]+\s*(?:[KkMmBb]|rb|ribu|jt|juta|m|miliar)?\+)"\]/i) ||
                         html.match(/\["([\d.,]+)\+"\]/) ||
                         html.match(/([\d.,]+\s*(?:[KkMmBb]|rb|ribu|jt|juta|m|miliar)\+)/i) ||
                         html.match(/([\d.,]+\+)\s*(?:downloads|unduhan|installs)/i);
    if (installMatch) {
      const parsed = parseInstallRange(installMatch[1]);
      installRange = parsed.range;
      minimumInstall = parsed.minInstall;
    }
  }

  // Fallback regex parsers for Rating
  if (!rating) {
    const ratingMatch = html.match(/"starRating":([\d.]+)/i) ||
                        html.match(/aria-label=".*?(?:bintang|star|rated)\s*([\d.,]+)/i) ||
                        html.match(/([\d.,]+)\s*<i class="google-material-icons[^"]*">star<\/i>/i) ||
                        html.match(/\[\[([\d\.]+),[\d\.]+,[\d\.]+\]/);
    if (ratingMatch) {
      rating = parseRating(ratingMatch[1]);
    }
  }

  // Fallback regex parsers for Review Count
  if (!reviewCount) {
    const reviewMatch = html.match(/"ratingCount":"(\d+)"/i) ||
                        html.match(/([\d.,]+\s*[KkMmBb]?)\s*(?:reviews|ulasan)/i);
    if (reviewMatch) {
      reviewCount = parseReviewCount(reviewMatch[1]).count;
    }
  }

  // Global Chronological Date Disambiguation across entire HTML
  const allParsedDates: Array<{ raw: string; timestamp: number; formatted: string }> = [];
  const regexDateGlobal = /"(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2}),\s+(\d{4})"/gi;
  let dMatch: RegExpExecArray | null;
  while ((dMatch = regexDateGlobal.exec(html)) !== null) {
    const rawDate = `${dMatch[1]} ${dMatch[2]}, ${dMatch[3]}`;
    const dateObj = parsePlayStoreDate(rawDate);
    if (dateObj.formatted) {
      const ts = new Date(rawDate).getTime();
      if (!isNaN(ts) && !allParsedDates.some(d => d.formatted === dateObj.formatted)) {
        allParsedDates.push({ raw: rawDate, timestamp: ts, formatted: dateObj.formatted });
      }
    }
  }

  // Sort dates chronologically: earliest to latest
  allParsedDates.sort((a, b) => a.timestamp - b.timestamp);

  if (allParsedDates.length >= 2) {
    firstAvailable = allParsedDates[0].formatted; // Earliest date is Release Date (Mar 19, 2026)
    lastUpdated = allParsedDates[allParsedDates.length - 1].formatted; // Latest date is Last Updated (Jul 28, 2026)
  } else if (allParsedDates.length === 1) {
    if (!firstAvailable) firstAvailable = allParsedDates[0].formatted;
    if (!lastUpdated) lastUpdated = allParsedDates[0].formatted;
  }

  if (firstAvailable) {
    appAge = getAppAgeDisplay(firstAvailable);
  }

  // Fallback regex parsers for Version & Size
  if (!version) {
    const verMatch = html.match(/"softwareVersion":"([^"]+)"/i);
    if (verMatch) version = verMatch[1];
  }

  if (!size) {
    const sizeMatch = html.match(/"fileSize":"([^"]+)"/i) ||
                      html.match(/([\d.]+\s*(?:MB|GB|KB|M))/i);
    if (sizeMatch) size = sizeMatch[1];
  }

  // Fallback for Category
  if (!category || category === 'N/A') {
    const catMatch = html.match(/"applicationCategory":"([^"]+)"/i) ||
                     html.match(/\/store\/apps\/category\/([^"?]+)"/i);
    if (catMatch) category = catMatch[1].replace(/_/g, ' ');
  }

  // Check Ads & IAP
  const containsAds = /contains ads|mengandung iklan/i.test(html) ? true : (/no ads/i.test(html) ? false : null);
  const inAppPurchases = /in-app purchases|pembelian dalam aplikasi/i.test(html) ? true : null;

  return {
    name,
    packageName: pkgName,
    developer,
    category: category || 'N/A',
    icon,
    appUrl: buildCanonicalAppUrl(pkgName),
    installRange: installRange || 'N/A',
    minimumInstall,
    rating,
    reviewCount,
    firstAvailable,
    appAge,
    lastUpdated,
    version,
    size,
    price,
    containsAds,
    inAppPurchases,
    scannedAt: new Date().toISOString(),
    source: 'background_fetch'
  };
}
