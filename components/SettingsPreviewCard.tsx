import React from 'react';
import type { FaviconSize, LayoutView } from '../types';
import { DefaultFavicon } from './Icons';

interface SettingsPreviewCardProps {
  faviconSize: FaviconSize;
  layoutView: LayoutView;
  hasBackground: boolean;
}

const sizeClasses: Record<FaviconSize, { container: string, image: string, default: string }> = {
    32: { container: 'w-10 h-10', image: 'w-6 h-6', default: 'w-6 h-6' },
    64: { container: 'w-12 h-12', image: 'w-8 h-8', default: 'w-8 h-8' },
    128: { container: 'w-20 h-20', image: 'w-16 h-16', default: 'w-16 h-16' },
};

export const SettingsPreviewCard: React.FC<SettingsPreviewCardProps> = ({ faviconSize, layoutView, hasBackground }) => {
  const isListView = layoutView === 'list';
  const { container, default: defaultIcon } = isListView ? sizeClasses[32] : sizeClasses[faviconSize];
  
  const cardClasses = isListView
    ? `transition-all duration-200 rounded-lg flex items-center p-2 w-full max-w-xs shadow-md ${
        hasBackground 
        ? 'bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm' 
        : 'bg-white dark:bg-gray-800'
      }`
    : `rounded-xl transition-all duration-200 flex flex-col items-center justify-center p-4 min-h-[120px] w-32 shadow-md ${
        hasBackground 
        ? 'bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm' 
        : 'bg-white dark:bg-gray-800'
      }`;

  return (
    <div className={cardClasses}>
        <div className={`flex-shrink-0 flex items-center justify-center bg-gray-200 dark:bg-gray-700 rounded-full ${isListView ? 'mr-3' : 'mb-3'} ${container}`}>
            <DefaultFavicon className={`${defaultIcon} text-gray-400 dark:text-gray-400`} />
        </div>
        
        {isListView ? (
             <div className="flex-1 truncate">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-200 truncate block">Example Link</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 truncate block">example.com</span>
            </div>
        ) : (
            <span className="text-sm font-medium text-center text-gray-700 dark:text-gray-200 break-words w-full px-1">Example Link</span>
        )}
    </div>
  );
};