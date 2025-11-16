import React, { useRef, useState, useEffect } from 'react';
import type { Tab, LinkItem, FaviconSize, SearchEngine, LayoutView } from '../types';
import { QuickLinkCard } from './QuickLinkCard';
import { PlusIcon, SearchIcon } from './Icons';
import { getFaviconUrl } from '../utils';
import { Todo } from './Todo';
import { Notes } from './Notes';

interface ContentAreaProps {
  activeTab: Tab | undefined;
  faviconSize: FaviconSize;
  searchEngine: SearchEngine;
  setSearchEngine: (engine: SearchEngine) => void;
  onAddLink: () => void;
  onEditLink: (link: LinkItem) => void;
  onDeleteLink: (link: LinkItem) => void;
  onMoveLink: (link: LinkItem) => void;
  moveLink: (tabId: string, dragIndex: number, hoverIndex: number) => void;
  layoutView: LayoutView;
  hasBackground: boolean;
}

const searchEngines: Record<SearchEngine, { name: string; searchUrl: string; domain: string }> = {
  google: { name: 'Google', searchUrl: 'https://www.google.com/search?q=', domain: 'https://google.com' },
  duckduckgo: { name: 'DuckDuckGo', searchUrl: 'https://duckduckgo.com/?q=', domain: 'https://duckduckgo.com' },
  bing: { name: 'Bing', searchUrl: 'https://www.bing.com/search?q=', domain: 'https://bing.com' },
};

const WelcomeScreen: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 dark:text-gray-400 p-4">
    <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-700 dark:text-gray-200">Welcome to QuickDash</h2>
    <p className="text-base md:text-lg">Create a new tab or select one to get started.</p>
  </div>
);

const FaviconDisplay: React.FC<{ domain: string; className?: string }> = ({ domain, className }) => {
  const [error, setError] = useState(false);
  const faviconUrl = getFaviconUrl(domain, 32);

  useEffect(() => {
    setError(false);
  }, [domain]);

  if (error || !faviconUrl) {
    return <SearchIcon className={className} />;
  }

  return (
    <img
      src={faviconUrl}
      alt={`${domain} favicon`}
      className={className}
      onError={() => setError(true)}
    />
  );
};


export const ContentArea: React.FC<ContentAreaProps> = ({ activeTab, faviconSize, searchEngine, setSearchEngine, onAddLink, onEditLink, onDeleteLink, onMoveLink, moveLink, layoutView, hasBackground }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [activeTool, setActiveTool] = useState<'todo' | 'notes'>('todo');

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const query = formData.get('search');
    if (typeof query === 'string' && query.trim()) {
        try {
            // Check if it's a valid URL, if so, navigate directly
            const url = new URL(query.includes('://') ? query : `https://${query}`);
            window.location.href = url.href;
        } catch (_) {
            // Otherwise, perform a search with the selected engine
            const searchUrl = searchEngines[searchEngine].searchUrl;
            window.location.href = `${searchUrl}${encodeURIComponent(query)}`;
        }
    }
  };
  
  if (!activeTab) {
    return <WelcomeScreen />;
  }

  const isToolsTab = activeTab.id === 'tools';

  return (
    <div className={`p-4 md:p-8 flex-1 flex flex-col`}>
      <div className={`w-full max-w-2xl mx-auto mb-6 md:mb-10`}>
        <form onSubmit={handleSearch} className="relative">
          <div ref={dropdownRef} className="absolute inset-y-0 left-0 flex items-center z-10">
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="h-full px-4 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:bg-gray-200/60 dark:hover:bg-gray-700/60 rounded-l-full focus:outline-none"
              aria-haspopup="true"
              aria-expanded={isDropdownOpen}
            >
              <FaviconDisplay domain={searchEngines[searchEngine].domain} className="w-5 h-5" />
            </button>
            {isDropdownOpen && (
              <div className="absolute left-0 top-full mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-20">
                {Object.entries(searchEngines).map(([key, { name, domain }]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setSearchEngine(key as SearchEngine);
                      setIsDropdownOpen(false);
                    }}
                    className="w-full flex items-center px-4 py-2 text-sm text-left text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <FaviconDisplay domain={domain} className="w-5 h-5 mr-3" />
                    <span>{name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <input
            type="text"
            name="search"
            placeholder={`Search with ${searchEngines[searchEngine].name}...`}
            className={`w-full py-3 pl-14 pr-12 border rounded-full focus:outline-none focus:ring-2 focus:ring-[var(--accent-color)] text-gray-800 dark:text-white ${
                hasBackground 
                ? 'bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm placeholder-gray-600 dark:placeholder-gray-300 border-gray-300/50 dark:border-gray-700/50' 
                : 'bg-gray-200 dark:bg-gray-800 border-gray-300 dark:border-gray-700'
            }`}
          />
          <button
            type="submit"
            aria-label="Search"
            className="absolute inset-y-0 right-0 flex items-center justify-center px-4 text-gray-500 dark:text-gray-400 hover:text-[var(--accent-color)] dark:hover:text-[var(--accent-color)] focus:outline-none"
          >
            <SearchIcon className="w-5 h-5" />
          </button>
        </form>
      </div>

      {isToolsTab ? (
        <div className="flex-1 flex flex-col items-center w-full">
          <div className="mb-8">
            <div className="inline-flex rounded-lg shadow-sm">
                <button
                    onClick={() => setActiveTool('todo')}
                    className={`px-8 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 ring-inset focus:ring-[var(--accent-color)] focus:z-10 rounded-l-lg border border-r-0 border-gray-300 dark:border-gray-600 ${
                    activeTool === 'todo'
                        ? 'bg-[var(--accent-color)] text-white'
                        : `text-gray-600 dark:text-gray-300 ${hasBackground ? 'bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm hover:bg-white/80 dark:hover:bg-gray-800/80' : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'}`
                    }`}
                >
                    To-Do
                </button>
                <button
                    onClick={() => setActiveTool('notes')}
                    className={`px-8 py-2 text-sm font-semibold transition-colors focus:outline-none focus:ring-2 ring-inset focus:ring-[var(--accent-color)] focus:z-10 rounded-r-lg border border-gray-300 dark:border-gray-600 ${
                    activeTool === 'notes'
                        ? 'bg-[var(--accent-color)] text-white'
                        : `text-gray-600 dark:text-gray-300 ${hasBackground ? 'bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm hover:bg-white/80 dark:hover:bg-gray-800/80' : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700'}`
                    }`}
                >
                    Notes
                </button>
            </div>
          </div>
          <div className="w-full max-w-5xl flex-1 pb-8">
            {activeTool === 'todo' && (
              <Todo hasBackground={hasBackground} />
            )}
            {activeTool === 'notes' && (
              <Notes hasBackground={hasBackground} />
            )}
          </div>
        </div>
      ) : (
        <>
          <h2 className="hidden md:block text-3xl font-bold text-gray-800 dark:text-white mb-6">{activeTab.name}</h2>
          <div className={
              layoutView === 'grid'
              ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 md:gap-6"
              : "max-w-4xl mx-auto w-full space-y-2"
          }>
            {activeTab.links.map((link, index) => (
              <QuickLinkCard
                key={link.id}
                index={index}
                link={link}
                faviconSize={faviconSize}
                onEdit={() => onEditLink(link)}
                onDelete={() => onDeleteLink(link)}
                onMove={() => onMoveLink(link)}
                sourceTabId={activeTab.id}
                moveLink={(dragIndex, hoverIndex) => moveLink(activeTab.id, dragIndex, hoverIndex)}
                layoutView={layoutView}
                hasBackground={hasBackground}
              />
            ))}
            {layoutView === 'grid' ? (
                <button
                onClick={onAddLink}
                className={`group flex flex-col items-center justify-center p-4 border-2 border-dashed rounded-xl transition-all duration-200 min-h-[120px] ${
                    hasBackground
                    ? 'bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm border-gray-400/80 dark:border-gray-600/80 hover:border-[var(--accent-color)]'
                    : 'bg-white/50 dark:bg-gray-800/50 border-gray-400 dark:border-gray-600 hover:border-[var(--accent-color)] hover:bg-gray-200 dark:hover:bg-gray-800'
                }`}
                >
                <PlusIcon className="w-8 h-8 text-gray-500 group-hover:text-[var(--accent-color)] transition-colors" />
                <span className="mt-2 text-sm font-medium text-gray-500 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-white">Add Link</span>
                </button>
            ) : (
                <button
                    onClick={onAddLink}
                    className={`group w-full flex items-center p-3 border-2 border-dashed rounded-lg transition-all duration-200 ${
                        hasBackground
                        ? 'bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm border-gray-400/80 dark:border-gray-600/80 hover:border-[var(--accent-color)]'
                        : 'bg-gray-100 dark:bg-gray-700/50 border-gray-300 dark:border-gray-600 hover:border-[var(--accent-color)] hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                >
                    <PlusIcon className="w-5 h-5 mr-3 text-gray-500 group-hover:text-[var(--accent-color)] transition-colors" />
                    <span className="text-sm font-medium text-gray-500 dark:text-gray-400 group-hover:text-gray-800 dark:group-hover:text-white">Add Link</span>
                </button>
            )}
          </div>
        </>
      )}
    </div>
  );
};
