# Privacy Policy - Play Store Intelligence Analyzer (PS Analyzer)

**Last Updated**: August 12, 2026

**Play Store Intelligence Analyzer ("PS Analyzer")** is committed to protecting user privacy and ensuring full transparency regarding data handling.

## 1. Data Collection
PS Analyzer **does NOT collect, store, transmit, or share any personal user data**.
Specifically:
- **No Google Account Information**: We do not access or collect Google account credentials, names, or emails.
- **No Passwords or Financial Info**: We do not access or record passwords, payment details, or personal data.
- **No Cookies or Browsing History**: We do not collect browser history, cookies, or tracking identifiers.
- **No Telemetry or Analytics**: We do not use third-party analytics (Google Analytics, Mixpanel, Sentry, etc.).

## 2. Public Data Processing
PS Analyzer only parses publicly visible application metadata available on standard Google Play Store pages (`https://play.google.com/store/*`).
All data analysis, install range parsing, app age calculation, sorting, filtering, and CSV export are executed **locally within the user's browser**.

## 3. Storage
Application metadata and user extension preferences (such as language, theme, cache duration) are stored locally in your browser using the standard `chrome.storage.local` API. This data never leaves your computer and can be cleared at any time via the extension settings.

## 4. Network Requests
PS Analyzer only makes background `fetch()` requests directly to Google Play Store pages (`https://play.google.com/store/*`) when fetching public app metadata. No data is sent to external servers or third-party backends.

## 5. Contact & Source
PS Analyzer is built strictly in accordance with Google Chrome Web Store Developer Program Policies and Manifest V3 security requirements.
