const https = require('https');

function parseCspSafeDs5(html) {
  let installRange = null;
  let minInstall = null;
  let firstAvailable = null;
  let lastUpdated = null;
  let developer = null;

  // 1. Safe Regex for Installs
  const installMatch = html.match(/\["([\d.,]+(?:\s*(?:[KkMmBb]|rb|ribu|jt|juta|m|miliar))?\+)"\s*,\s*(\d+)/i) ||
                       html.match(/"numDownloads":"([^"]+)"/i);
  if (installMatch) {
    installRange = installMatch[1];
    if (installMatch[2]) {
      minInstall = parseInt(installMatch[2], 10);
    }
  }

  // 2. Safe Regex for Developer
  const devMatch = html.match(/\/store\/apps\/dev(?:eloper)?\?id=[^">]+">([^<]+)<\/a>/i) ||
                   html.match(/itemprop="author"[^>]*>[\s\S]*?<span[^>]*>([^<]+)<\/span>/i);
  if (devMatch) {
    developer = devMatch[1];
  }

  // 3. Safe Regex for Dates
  const dateMatches = [];
  const regexDate = /"([A-Za-z]{3}\s+\d{1,2},\s+\d{4})"/g;
  let match;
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
        firstAvailable = dateMatches[0];
        lastUpdated = dateMatches[1];
      } else {
        firstAvailable = dateMatches[1];
        lastUpdated = dateMatches[0];
      }
    }
  } else if (dateMatches.length === 1) {
    lastUpdated = dateMatches[0];
  }

  return { installRange, minInstall, developer, firstAvailable, lastUpdated, dateMatches };
}

https.get('https://play.google.com/store/apps/details?id=com.mp3juices.juicesmusic&hl=en', {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept-Language': 'en-US,en;q=0.9'
  }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('CSP Safe Parse Result:', parseCspSafeDs5(data));
  });
});
