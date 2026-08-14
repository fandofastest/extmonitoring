import { PlayStoreApp } from '../types/app';
import { extractPackageName, buildCanonicalAppUrl } from '../utils/urlUtils';
import { parseRating, parseReviewCount } from '../utils/numberParser';
import { parseInstallRange } from '../utils/installParser';

export interface ExtractedCard {
  element: HTMLElement;
  app: PlayStoreApp;
}

/**
 * Safely travels UP the DOM tree from an app anchor to find the top-most card wrapper container
 */
function findCardContainer(anchor: HTMLElement): HTMLElement {
  let curr: HTMLElement | null = anchor;
  let bestContainer: HTMLElement = anchor;

  for (let i = 0; i < 8; i++) {
    if (!curr || curr === document.body || curr.tagName.toLowerCase() === 'main') {
      break;
    }

    const role = curr.getAttribute('role') || '';
    if (role === 'list' || role === 'grid') {
      break; // Stop before reaching the parent list/grid container
    }

    const cls = curr.className || '';
    if (
      role === 'listitem' ||
      cls.includes('ULe23b') ||
      cls.includes('VfPpkd-ESg21b') ||
      cls.includes('VfPpkd-WsjYwc') ||
      cls.includes('Xv4vjd') ||
      cls.includes('j2v2ad') ||
      cls.includes('cz3wbc')
    ) {
      return curr;
    }

    // If parent element has image and title text, keep it as candidate
    if (curr.querySelector('img') && (curr.querySelector('h2, h3, .title, .DdE45c, .DdA48b, .vE855') || (curr.textContent && curr.textContent.length > 15))) {
      bestContainer = curr;
    }

    curr = curr.parentElement;
  }

  return bestContainer;
}

/**
 * Finds all visible app result cards on Google Play search page
 */
export function getSearchResults(): ExtractedCard[] {
  const cards: ExtractedCard[] = [];
  const processedUrls = new Set<string>();

  // Find candidate app links / store detail links
  const appAnchors = Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href*="/store/apps/details?id="]'));

  let rankCounter = 1;

  appAnchors.forEach(anchor => {
    const href = anchor.getAttribute('href') || '';
    const pkgName = extractPackageName(href);
    if (!pkgName || processedUrls.has(pkgName)) return;

    const cardContainer = findCardContainer(anchor);
    processedUrls.add(pkgName);

    const cardText = cardContainer.innerText || cardContainer.textContent || '';

    // Extract App Name (multiple fallbacks)
    let name: string | null = null;
    const nameEl = cardContainer.querySelector('.DdE45c, .DdA48b, .vE855, [itemprop="name"], h2, h3, .name, .title') ||
                   anchor.querySelector('.DdE45c, .DdA48b, .vE855, span');
    if (nameEl && nameEl.textContent) {
      name = nameEl.textContent.trim();
    }
    if (!name && anchor.title) {
      name = anchor.title.trim();
    }
    if (!name && anchor.getAttribute('aria-label')) {
      name = anchor.getAttribute('aria-label') || null;
    }

    // Extract Icon
    let icon: string | null = null;
    const imgEl = cardContainer.querySelector<HTMLImageElement>('img[src*="ggpht"], img[src*="googleusercontent"], img[src*="play-lh"]');
    if (imgEl) {
      icon = imgEl.src || imgEl.getAttribute('data-src') || null;
    }

    // Extract Developer
    let developer: string | null = null;
    const devEl = cardContainer.querySelector('.E84wif, .ubtB2f, .w2vffd, a[href*="/store/apps/developer"], a[href*="dev?id="], .sub-title, .wXAuF, .N4r87e');
    if (devEl && devEl.textContent) {
      const txt = devEl.textContent.trim();
      if (txt && txt !== name && !txt.includes('★')) {
        developer = txt;
      }
    }

    // Fallback: look for developer name in card text elements
    if (!developer) {
      const allSpans = Array.from(cardContainer.querySelectorAll('span, div, a'));
      for (const span of allSpans) {
        const txt = span.textContent?.trim() || '';
        if (txt && txt !== name && !txt.includes('★') && !txt.includes('http') && txt.length > 2 && txt.length < 40) {
          // Exclude price/rating strings
          if (!/^\d+[.,]\d+$/.test(txt) && !/download/i.test(txt)) {
            developer = txt;
            break;
          }
        }
      }
    }

    // Extract Rating & Reviews (Handles English e.g. "4.8 ★" and Indonesian e.g. "4,8 ★" / "Bintang 4,8")
    let rating: number | null = null;
    let reviewCount: number | null = null;

    const starMatch = cardText.match(/(\d+[.,]\d+|\d+)\s*★/) ||
                      cardText.match(/aria-label=".*?(?:bintang|star|rated)\s*(\d+[.,]\d+|\d+)/i);
    if (starMatch) {
      rating = parseRating(starMatch[1]);
    } else {
      const ratingEl = cardContainer.querySelector('[aria-label*="star" i], [aria-label*="bintang" i], [aria-label*="Rated" i], .w2vffd, .i83Ftd, .Pq9wzc');
      if (ratingEl) {
        const ariaText = ratingEl.getAttribute('aria-label') || ratingEl.textContent || '';
        rating = parseRating(ariaText);
        reviewCount = parseReviewCount(ariaText).count;
      }
    }

    // Extract Review Count if present in card text (e.g. "12rb ulasan" / "12K reviews")
    if (!reviewCount) {
      const revMatch = cardText.match(/([\d.,]+\s*[KkMmBb]?)\s*(?:reviews|ulasan)/i);
      if (revMatch) {
        reviewCount = parseReviewCount(revMatch[1]).count;
      }
    }

    // Extract Install Range if present in card text
    let installRange: string | null = null;
    let minimumInstall: number | null = null;
    const installMatch = cardText.match(/([\d.,]+\s*(?:[KkMmBb]|rb|ribu|jt|juta|m|miliar)\+?)/i);
    if (installMatch) {
      const parsed = parseInstallRange(installMatch[1]);
      installRange = parsed.range;
      minimumInstall = parsed.minInstall;
    }

    const app: PlayStoreApp = {
      name: name || pkgName,
      packageName: pkgName,
      developer: developer || 'N/A',
      category: 'N/A',
      icon,
      appUrl: buildCanonicalAppUrl(pkgName),
      installRange: installRange || 'N/A',
      minimumInstall,
      rating,
      reviewCount,
      firstAvailable: null,
      appAge: 'Unknown',
      lastUpdated: null,
      version: null,
      size: null,
      price: 'Free',
      containsAds: null,
      inAppPurchases: null,
      scannedAt: new Date().toISOString(),
      source: 'search_card',
      rank: rankCounter++
    };

    cards.push({ element: cardContainer, app });
  });

  return cards;
}
