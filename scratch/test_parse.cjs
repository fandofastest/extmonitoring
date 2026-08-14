const https = require('https');

https.get('https://play.google.com/store/apps/details?id=com.mp3juices.juicesmusic&hl=en', {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Accept-Language': 'en-US,en;q=0.9'
  }
}, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    // Find all occurrences of Jul or 2026 in data
    const matches = data.match(/[^>]{0,50}(?:Jul|Mar|2026)[^<]{0,50}/gi) || [];
    console.log('Jul / Mar / 2026 HTML snippets count:', matches.length);
    matches.forEach(m => console.log('Snippet:', m.trim()));

    // Check dateModified / datePublished in JSON
    const modMatch = data.match(/"dateModified":"([^"]+)"/i);
    const pubMatch = data.match(/"datePublished":"([^"]+)"/i);
    console.log('dateModified:', modMatch ? modMatch[1] : 'null');
    console.log('datePublished:', pubMatch ? pubMatch[1] : 'null');
  });
});
