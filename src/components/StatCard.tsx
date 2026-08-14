import React from 'react';
import { PlayStoreApp } from '../types/app';
import { Translations } from '../i18n/en';
import { Trophy, Star, MessageSquare, Clock, Calendar } from 'lucide-react';

interface StatCardProps {
  t: Translations;
  highestInstallApp?: PlayStoreApp | null;
  highestRatingApp?: PlayStoreApp | null;
  mostReviewedApp?: PlayStoreApp | null;
  newestApp?: PlayStoreApp | null;
  oldestApp?: PlayStoreApp | null;
}

export const StatCard: React.FC<StatCardProps> = ({
  t,
  highestInstallApp,
  highestRatingApp,
  mostReviewedApp,
  newestApp,
  oldestApp
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-2 my-2 text-xs font-sans">
      {/* Highest Installs */}
      <div className="bg-white dark:bg-[#202124] p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between">
        <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-semibold mb-1">
          <Trophy className="w-3.5 h-3.5" />
          <span>{t.highestInstalls}</span>
        </div>
        <div className="text-sm font-bold text-gray-900 dark:text-gray-100">
          {highestInstallApp?.installRange || 'N/A'}
        </div>
        <div className="text-[10px] text-gray-400 truncate" title={highestInstallApp?.name || ''}>
          {highestInstallApp?.name || ''}
        </div>
      </div>

      {/* Highest Rating */}
      <div className="bg-white dark:bg-[#202124] p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between">
        <div className="flex items-center gap-1 text-amber-500 font-semibold mb-1">
          <Star className="w-3.5 h-3.5 fill-amber-400" />
          <span>{t.highestRating}</span>
        </div>
        <div className="text-sm font-bold text-gray-900 dark:text-gray-100">
          {highestRatingApp?.rating ? `${highestRatingApp.rating} ★` : 'N/A'}
        </div>
        <div className="text-[10px] text-gray-400 truncate" title={highestRatingApp?.name || ''}>
          {highestRatingApp?.name || ''}
        </div>
      </div>

      {/* Most Reviewed */}
      <div className="bg-white dark:bg-[#202124] p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between">
        <div className="flex items-center gap-1 text-teal-600 dark:text-teal-400 font-semibold mb-1">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>{t.mostReviews}</span>
        </div>
        <div className="text-sm font-bold text-gray-900 dark:text-gray-100">
          {mostReviewedApp?.reviewCount ? mostReviewedApp.reviewCount.toLocaleString('en-US') : 'N/A'}
        </div>
        <div className="text-[10px] text-gray-400 truncate" title={mostReviewedApp?.name || ''}>
          {mostReviewedApp?.name || ''}
        </div>
      </div>

      {/* Newest Update */}
      <div className="bg-white dark:bg-[#202124] p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between">
        <div className="flex items-center gap-1 text-purple-600 dark:text-purple-400 font-semibold mb-1">
          <Clock className="w-3.5 h-3.5" />
          <span>{t.newestApp}</span>
        </div>
        <div className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate" title={newestApp?.lastUpdated || ''}>
          {newestApp?.lastUpdated || 'N/A'}
        </div>
        <div className="text-[10px] text-gray-400 truncate" title={newestApp?.name || ''}>
          {newestApp?.name || ''}
        </div>
      </div>

      {/* Oldest Known */}
      <div className="bg-white dark:bg-[#202124] p-2.5 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm flex flex-col justify-between">
        <div className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold mb-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>{t.oldestApp}</span>
        </div>
        <div className="text-sm font-bold text-gray-900 dark:text-gray-100 truncate" title={oldestApp?.firstAvailable || oldestApp?.appAge || ''}>
          {oldestApp?.firstAvailable || oldestApp?.appAge || 'N/A'}
        </div>
        <div className="text-[10px] text-gray-400 truncate" title={oldestApp?.name || ''}>
          {oldestApp?.name || ''}
        </div>
      </div>
    </div>
  );
};
