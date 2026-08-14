import { PlayStoreApp } from '../types/app';
import { formatMinInstallNumber } from './installParser';

export function formatAppDataForClipboard(app: PlayStoreApp): string {
  const lines: string[] = [
    `App Name: ${app.name ?? 'N/A'}`,
    `Package: ${app.packageName ?? 'N/A'}`,
    `Developer: ${app.developer ?? 'N/A'}`,
    `Category: ${app.category ?? 'N/A'}`,
    `Installs: ${app.installRange ?? 'N/A'}`,
    `Minimum Installs: ${app.minimumInstall !== null ? formatMinInstallNumber(app.minimumInstall) : 'N/A'}`,
    `Rating: ${app.rating !== null ? app.rating : 'N/A'}`,
    `Reviews: ${app.reviewCount !== null ? app.reviewCount.toLocaleString('en-US') : 'N/A'}`,
    `App Age: ${app.appAge ?? 'Unknown'}`,
    `First Available: ${app.firstAvailable ?? 'Unknown'}`,
    `Last Updated: ${app.lastUpdated ?? 'N/A'}`,
    `Version: ${app.version ?? 'N/A'}`,
    `Size: ${app.size ?? 'N/A'}`,
    `URL: ${app.appUrl ?? 'N/A'}`
  ];

  return lines.join('\n');
}

export async function copyAppDataToClipboard(app: PlayStoreApp): Promise<boolean> {
  const text = formatAppDataForClipboard(app);
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback if clipboard API is blocked
  }

  try {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    return successful;
  } catch (err) {
    console.error('Copy to clipboard failed', err);
    return false;
  }
}
