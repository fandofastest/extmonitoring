import React, { useState } from 'react';
import { PlayStoreApp } from '../types/app';
import { Translations } from '../i18n/en';
import { copyAppDataToClipboard } from '../utils/clipboard';
import { formatMinInstallNumber } from '../utils/installParser';
import { getAppAgeTier, AgeTier } from '../utils/ageCalculator';
import { Download, Calendar, Star, MessageSquare, Clock, Package, User, Copy, ExternalLink, Check, Tag, Sparkles, Zap, Flame, Gem, Shield } from 'lucide-react';

interface AppInsightCardProps {
  app: PlayStoreApp;
  t: Translations;
  onToggleCompare?: (app: PlayStoreApp) => void;
  isCompared?: boolean;
}

interface TierTheme {
  bg: string;
  borderColor: string;
  badgeBg: string;
  badgeLabel: string;
  ageTextColor: string;
  icon: React.ReactNode;
}

function getTierTheme(tier: AgeTier): TierTheme {
  switch (tier) {
    case 'under_1_month':
      return {
        bg: '#e6f4ea',
        borderColor: '#1e8e3e',
        badgeBg: '#1e8e3e',
        badgeLabel: 'NEW (< 1 BULAN)',
        ageTextColor: '#137333',
        icon: <Sparkles className="w-3.5 h-3.5 fill-amber-300 text-amber-300 flex-shrink-0" />
      };
    case '1_to_3_months':
      return {
        bg: '#e8f0fe',
        borderColor: '#1a73e8',
        badgeBg: '#1a73e8',
        badgeLabel: '1 - 3 BULAN',
        ageTextColor: '#185abc',
        icon: <Zap className="w-3.5 h-3.5 text-amber-300 fill-amber-300 flex-shrink-0" />
      };
    case '3_to_6_months':
      return {
        bg: '#fef7e0',
        borderColor: '#f2994a',
        badgeBg: '#f2994a',
        badgeLabel: '3 - 6 BULAN',
        ageTextColor: '#b06000',
        icon: <Flame className="w-3.5 h-3.5 text-red-500 fill-red-400 flex-shrink-0" />
      };
    case '6_to_12_months':
      return {
        bg: '#f3e8ff',
        borderColor: '#9333ea',
        badgeBg: '#9333ea',
        badgeLabel: '6 - 12 BULAN',
        ageTextColor: '#6b21a8',
        icon: <Gem className="w-3.5 h-3.5 text-pink-300 flex-shrink-0" />
      };
    case 'over_1_year':
      return {
        bg: '#f8f9fa',
        borderColor: '#dadce0',
        badgeBg: '#5f6368',
        badgeLabel: '1 TAHUN+',
        ageTextColor: '#3c4043',
        icon: <Shield className="w-3.5 h-3.5 text-gray-300 flex-shrink-0" />
      };
    default:
      return {
        bg: '#ffffff',
        borderColor: '#e5e7eb',
        badgeBg: '#4f46e5',
        badgeLabel: 'PS ANALYZER',
        ageTextColor: '#1f2937',
        icon: null
      };
  }
}

export const AppInsightCard: React.FC<AppInsightCardProps> = ({ app, t, onToggleCompare, isCompared }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const success = await copyAppDataToClipboard(app);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleOpenApp = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (app.appUrl) {
      window.open(app.appUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const ageTier = getAppAgeTier(app.firstAvailable, app.appAge);
  const theme = getTierTheme(ageTier);

  // Compute mini badges
  const badges: string[] = [];
  if (ageTier === 'under_1_month') {
    badges.push('NEW APP (< 1 MO)');
  }
  if (app.minimumInstall && app.minimumInstall >= 1_000_000) {
    badges.push(`${app.installRange || '1M+'} INSTALLS`);
  }
  if (app.rating && app.rating >= 4.5) {
    badges.push('4.5+ RATING');
  }
  if (app.reviewCount && app.reviewCount >= 100_000) {
    badges.push('HIGH REVIEWS');
  }

  // Explicit inline container style for 100% reliable rendering in Shadow DOM
  const inlineContainerStyle: React.CSSProperties = {
    backgroundColor: theme.bg,
    borderColor: theme.borderColor,
    borderWidth: ageTier !== 'unknown' && ageTier !== 'over_1_year' ? '2px' : '1px',
    borderStyle: 'solid',
    boxShadow: ageTier === 'under_1_month' ? '0 4px 12px rgba(30, 142, 62, 0.2)' : '0 2px 8px rgba(0, 0, 0, 0.05)'
  };

  return (
    <div className="psa-card-container my-2 p-3 rounded-lg font-sans text-xs text-gray-900 transition-all" style={inlineContainerStyle}>
      {/* Header Banner */}
      <div className="flex items-center justify-between border-b border-gray-300/60 dark:border-gray-700/60 pb-1.5 mb-2">
        <div className="flex items-center gap-1.5 font-semibold">
          <span
            className="text-white px-2 py-0.5 rounded text-[10px] uppercase font-extrabold tracking-wide flex items-center gap-1 shadow-sm"
            style={{ backgroundColor: theme.badgeBg }}
          >
            {theme.icon}
            {theme.badgeLabel} #{app.rank || 1}
          </span>
        </div>

        <div className="flex items-center gap-1">
          {onToggleCompare && (
            <label className="flex items-center gap-1 text-[11px] text-gray-600 dark:text-gray-300 hover:text-gray-900 cursor-pointer mr-1">
              <input
                type="checkbox"
                checked={!!isCompared}
                onChange={() => onToggleCompare(app)}
                className="rounded text-indigo-600 focus:ring-indigo-500 w-3 h-3"
              />
              <span className="font-medium">Compare</span>
            </label>
          )}

          <button
            onClick={handleCopy}
            title={t.copy}
            className="p-1 text-gray-600 dark:text-gray-300 hover:text-indigo-600 rounded hover:bg-gray-200/60 dark:hover:bg-gray-800 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={handleOpenApp}
            title={t.openApp}
            className="p-1 text-gray-600 dark:text-gray-300 hover:text-indigo-600 rounded hover:bg-gray-200/60 dark:hover:bg-gray-800 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Mini Badges */}
      {badges.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {badges.map((b, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-bold text-white shadow-xs"
              style={{ backgroundColor: theme.badgeBg }}
            >
              <Tag className="w-2.5 h-2.5 flex-shrink-0" />
              {b}
            </span>
          ))}
        </div>
      )}

      {/* Data Grid */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
        {/* Installs */}
        <div className="flex items-center gap-1.5">
          <Download className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
          <div>
            <div className="text-[10px] text-gray-500 leading-none">{t.installs}</div>
            <div className="font-semibold text-gray-900">{app.installRange || t.notAvailable}</div>
          </div>
        </div>

        {/* Min Installs */}
        <div className="flex items-center gap-1.5">
          <Download className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0" />
          <div>
            <div className="text-[10px] text-gray-500 leading-none">{t.minimumInstalls}</div>
            <div className="font-semibold text-gray-900">{formatMinInstallNumber(app.minimumInstall)}</div>
          </div>
        </div>

        {/* App Age */}
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 flex-shrink-0" style={{ color: theme.badgeBg }} />
          <div>
            <div className="text-[10px] text-gray-500 leading-none">{t.appAge}</div>
            <div className="font-semibold" style={{ color: theme.ageTextColor, fontWeight: 800 }}>
              {app.appAge || t.unknown}
            </div>
          </div>
        </div>

        {/* Last Updated */}
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
          <div>
            <div className="text-[10px] text-gray-500 leading-none">{t.lastUpdated}</div>
            <div className="font-semibold text-gray-900 truncate max-w-[110px]" title={app.lastUpdated || ''}>
              {app.lastUpdated || t.notAvailable}
            </div>
          </div>
        </div>

        {/* Rating */}
        <div className="flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 flex-shrink-0" />
          <div>
            <div className="text-[10px] text-gray-500 leading-none">{t.rating}</div>
            <div className="font-semibold text-gray-900">{app.rating !== null ? `${app.rating} ★` : t.notAvailable}</div>
          </div>
        </div>

        {/* Reviews */}
        <div className="flex items-center gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-teal-600 flex-shrink-0" />
          <div>
            <div className="text-[10px] text-gray-500 leading-none">{t.reviews}</div>
            <div className="font-semibold text-gray-900">
              {app.reviewCount !== null ? app.reviewCount.toLocaleString('en-US') : t.notAvailable}
            </div>
          </div>
        </div>

        {/* Package */}
        <div className="flex items-center gap-1.5 col-span-2">
          <Package className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
          <div className="overflow-hidden">
            <div className="text-[10px] text-gray-500 leading-none">{t.package}</div>
            <div className="font-mono text-[10px] text-gray-800 truncate" title={app.packageName || ''}>
              {app.packageName || t.notAvailable}
            </div>
          </div>
        </div>

        {/* Developer */}
        <div className="flex items-center gap-1.5 col-span-2">
          <User className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
          <div className="overflow-hidden">
            <div className="text-[10px] text-gray-500 leading-none">{t.developer}</div>
            <div className="font-medium text-gray-900 truncate" title={app.developer || ''}>
              {app.developer || t.notAvailable}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
