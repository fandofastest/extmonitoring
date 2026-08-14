import { handleExtensionMessage } from './messageHandler';
import { clearAllAppCache } from '../storage/appCache';

console.log('[PS Analyzer] Service Worker initialized');

chrome.runtime.onInstalled.addListener(async () => {
  console.log('[PS Analyzer] Extension installed/updated, purging old cache...');
  await clearAllAppCache();
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  return handleExtensionMessage(message, sender, sendResponse);
});
