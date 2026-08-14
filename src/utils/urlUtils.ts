/**
 * Extracts package ID from Google Play app URLs or text.
 * Example:
 * /store/apps/details?id=com.example.mp3juice -> com.example.mp3juice
 * https://play.google.com/store/apps/details?id=com.spotify.music&hl=en -> com.spotify.music
 */
export function extractPackageName(url: string | null | undefined): string | null {
  if (!url) return null;

  try {
    // Check URL query param 'id'
    if (url.includes('id=')) {
      const match = url.match(/[?&]id=([a-zA-Z0-9._]+)/);
      if (match && match[1]) {
        return match[1];
      }
    }

    // Direct package name regex (e.g. com.example.app)
    const directMatch = url.match(/([a-zA-Z0-9_]+\.[a-zA-Z0-9_]+(?:\.[a-zA-Z0-9_]+)+)/);
    if (directMatch && directMatch[1]) {
      return directMatch[1];
    }
  } catch {
    // Ignore URL parse errors
  }

  return null;
}

/**
 * Builds canonical Google Play detail URL without extraneous parameters
 */
export function buildCanonicalAppUrl(packageName: string | null): string | null {
  if (!packageName) return null;
  return `https://play.google.com/store/apps/details?id=${encodeURIComponent(packageName)}`;
}

/**
 * Sanitizes URL and strips extraneous parameters except id, hl, gl
 */
export function sanitizePlayUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const pkg = extractPackageName(url);
  if (pkg) {
    return buildCanonicalAppUrl(pkg);
  }
  return url;
}
