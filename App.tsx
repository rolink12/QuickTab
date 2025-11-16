import React, { useState, useEffect, useRef } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Tab, LinkItem, ModalState, FaviconSize, Theme, SearchEngine, LayoutView, BackgroundSetting, BackupData, TodoItem, NoteItem } from './types';
import { Sidebar } from './components/Sidebar';
import { ContentArea } from './components/ContentArea';
import { SettingsPage } from './components/SettingsPage';
import { Modal } from './components/Modal';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { MenuIcon } from './components/Icons';

const defaultTabs: Tab[] = [
  {
    id: 'home',
    name: 'Home',
    links: [
      { id: '1', title: 'Google', url: 'https://google.com' },
      { id: '2', title: 'Wikipedia', url: 'https://wikipedia.org' },
      { id: '3', title: 'DuckDuckGo', url: 'https://duckduckgo.com' },
      { id: '4', title: 'Weather', url: 'https://www.google.com/search?q=weather' },
    ],
    isPinned: false,
  },
  {
    id: 'tools',
    name: 'Tools',
    links: [],
    isPinned: false,
  },
];

// Helper function to sort tabs correctly
const sortTabs = (tabs: Tab[]): Tab[] => {
    const defaultOrder = ['home', 'tools'];
    const defaultTabs = tabs.filter(t => defaultOrder.includes(t.id))
                           .sort((a, b) => defaultOrder.indexOf(a.id) - defaultOrder.indexOf(b.id));

    const otherTabs = tabs.filter(t => !defaultOrder.includes(t.id));
    const pinned = otherTabs.filter(t => t.isPinned);
    const unpinned = otherTabs.filter(t => !t.isPinned);

    return [...defaultTabs, ...pinned, ...unpinned];
};


const App: React.FC = () => {
  const [tabs, setTabs] = useLocalStorage<Tab[]>('quickdash-tabs', defaultTabs);
  const [activeTabId, setActiveTabId] = useLocalStorage<string | null>('quickdash-activeTab', 'home');
  const [modalState, setModalState] = useState<ModalState>(null);
  const [faviconSize, setFaviconSize] = useLocalStorage<FaviconSize>('quickdash-faviconSize', 64);
  const [theme, setTheme] = useLocalStorage<Theme>('quickdash-theme', 'dark');
  const [searchEngine, setSearchEngine] = useLocalStorage<SearchEngine>('quickdash-searchEngine', 'google');
  const [backgroundSetting, setBackgroundSetting] = useLocalStorage<BackgroundSetting>('quickdash-backgroundSetting', { type: 'none' });
  const [accentColor, setAccentColor] = useLocalStorage<string>('quickdash-accentColor', '#2563EB');
  const [layoutView, setLayoutView] = useLocalStorage<LayoutView>('quickdash-layoutView', 'grid');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const lastValidTabId = useRef('home');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light'); // Clean up legacy class if present
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);
  
  // Migration for old background image setting
  useEffect(() => {
    const oldBg = window.localStorage.getItem('quickdash-background');
    if (oldBg && oldBg !== 'null') {
      try {
        const parsedOldBg = JSON.parse(oldBg);
        if (typeof parsedOldBg === 'string' && parsedOldBg.startsWith('data:image')) {
          setBackgroundSetting({ type: 'image', value: parsedOldBg });
          window.localStorage.removeItem('quickdash-background');
        }
      } catch (e) {
        console.error("Could not migrate old background setting.", e);
      }
    }
  }, [setBackgroundSetting]);

  useEffect(() => {
    document.documentElement.style.setProperty('--accent-color', accentColor);
  }, [accentColor]);
  
  useEffect(() => {
    if (activeTabId && activeTabId !== 'settings') {
      lastValidTabId.current = activeTabId;
    }
  }, [activeTabId]);

  useEffect(() => {
    if (tabs.length > 0 && !tabs.find(t => t.id === activeTabId) && activeTabId !== 'settings') {
      setActiveTabId(tabs[0].id);
    } else if (tabs.length === 0) {
      setActiveTabId(null);
    }
  }, [tabs, activeTabId, setActiveTabId]);

  // One-time effect to migrate existing users by clearing links from the Tools tab.
  useEffect(() => {
    const toolsTabHasLinks = tabs.some(t => t.id === 'tools' && t.links.length > 0);
    if (toolsTabHasLinks) {
        setTabs(prevTabs => prevTabs.map(tab => 
            tab.id === 'tools' ? { ...tab, links: [] } : tab
        ));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeTab = tabs.find(tab => tab.id === activeTabId);
  const isSettingsView = activeTabId === 'settings';

  // Tab handlers
  const handleAddTab = (name: string) => {
    const newTab: Tab = { id: crypto.randomUUID(), name, links: [], isPinned: false };
    setTabs(prevTabs => sortTabs([...prevTabs, newTab]));
    setActiveTabId(newTab.id);
  };

  const handleEditTab = (id: string, name: string) => {
    setTabs(tabs.map(tab => tab.id === id ? { ...tab, name } : tab));
  };

  const handleDeleteTab = (tab: Tab) => {
    openModal({ type: 'CONFIRM_DELETE_TAB', tab });
  };
  
  const confirmDeleteTab = (id: string) => {
    setTabs(tabs.filter(tab => tab.id !== id));
    closeModal();
  };
  
  const handlePinTab = (id: string) => {
    setTabs(prevTabs => {
        const newTabs = prevTabs.map(tab => 
            tab.id === id ? { ...tab, isPinned: !tab.isPinned } : tab
        );
        return sortTabs(newTabs);
    });
  };

  const moveTab = (dragIndex: number, hoverIndex: number) => {
    setTabs(prevTabs => {
      const newTabs = [...prevTabs];
      const [draggedItem] = newTabs.splice(dragIndex, 1);
      newTabs.splice(hoverIndex, 0, draggedItem);
      return newTabs;
    });
  };
  
  // Link handlers
  const handleAddLink = (tabId: string, title: string, url: string) => {
    const newLink: LinkItem = { id: crypto.randomUUID(), title, url };
    setTabs(tabs.map(tab => tab.id === tabId ? { ...tab, links: [...tab.links, newLink] } : tab));
  };

  const handleEditLink = (tabId: string, linkId: string, title: string, url: string) => {
    setTabs(tabs.map(tab => {
      if (tab.id === tabId) {
        return { ...tab, links: tab.links.map(link => link.id === linkId ? { ...link, title, url } : link) };
      }
      return tab;
    }));
  };

  const handleDeleteLink = (tabId: string, link: LinkItem) => {
    openModal({ type: 'CONFIRM_DELETE_LINK', tabId, link });
  };

  const confirmDeleteLink = (tabId: string, linkId: string) => {
    setTabs(tabs.map(tab => {
      if (tab.id === tabId) {
        return { ...tab, links: tab.links.filter(link => link.id !== linkId) };
      }
      return tab;
    }));
    closeModal();
  };

  const moveLink = (tabId: string, dragIndex: number, hoverIndex: number) => {
     setTabs(prevTabs =>
      prevTabs.map(tab => {
        if (tab.id === tabId) {
          const newLinks = [...tab.links];
          const [draggedItem] = newLinks.splice(dragIndex, 1);
          newLinks.splice(hoverIndex, 0, draggedItem);
          return { ...tab, links: newLinks };
        }
        return tab;
      })
    );
  };
  
  const handleMoveLink = (sourceTabId: string, linkId: string, destinationTabId: string) => {
    const linkToMove = tabs.find(t => t.id === sourceTabId)?.links.find(l => l.id === linkId);
    if (!linkToMove || sourceTabId === destinationTabId) return;

    setTabs(prevTabs => prevTabs.map(tab => {
        if (tab.id === sourceTabId) {
            // Remove link from source
            return { ...tab, links: tab.links.filter(l => l.id !== linkId) };
        }
        if (tab.id === destinationTabId) {
            // Add link to destination
            return { ...tab, links: [...tab.links, linkToMove] };
        }
        return tab;
    }));
  };

  const handleMoveLinkToTab = (sourceTabId: string, linkId: string, destinationTabId: string) => {
    handleMoveLink(sourceTabId, linkId, destinationTabId);
    closeModal();
  };
  
  // Data Management Handlers
  const handleExportData = () => {
    try {
      const dataToExport: Partial<BackupData> = {};
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('quickdash-')) {
          // FIX: The assignment to a property of a generic Partial<T> object with a union key results in a `never` type.
          // Casting to `any` bypasses this strict type check, which is safe here as we are reconstructing the backup object.
          (dataToExport as any)[key] = JSON.parse(localStorage.getItem(key) || 'null');
        }
      });

      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
        JSON.stringify(dataToExport, null, 2)
      )}`;
      const link = document.createElement("a");
      link.href = jsonString;
      link.download = `quickdash_backup_${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
    } catch (error) {
      console.error("Failed to export data:", error);
      alert("An error occurred while exporting your data.");
    }
  };
  
  const handleImportData = (data: BackupData) => {
    openModal({ type: 'CONFIRM_IMPORT_SETTINGS', data });
  };
  
  const confirmImportData = (data: BackupData) => {
    try {
      Object.entries(data).forEach(([key, value]) => {
        if (key.startsWith('quickdash-') && value !== null && value !== undefined) {
          localStorage.setItem(key, JSON.stringify(value));
        }
      });
      closeModal();
      window.location.reload();
    } catch (error) {
      console.error("Failed to import data:", error);
      alert("An error occurred while importing the data. The file might be corrupted or in the wrong format.");
      closeModal();
    }
  };

  const handleResetSettings = () => {
    openModal({ type: 'CONFIRM_RESET_SETTINGS' });
  };
  
  const confirmResetSettings = () => {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('quickdash-')) {
        localStorage.removeItem(key);
      }
    });
    closeModal();
    window.location.reload();
  };

  const openModal = (state: ModalState) => setModalState(state);
  const closeModal = () => setModalState(null);

  const hasBackground = backgroundSetting.type !== 'none';
  const appStyle: React.CSSProperties = {};
  if (hasBackground) {
    if (backgroundSetting.type === 'image') {
      appStyle.backgroundImage = `url(${backgroundSetting.value})`;
      appStyle.backgroundSize = 'cover';
      appStyle.backgroundPosition = 'center';
    } else if (backgroundSetting.type === 'color') {
      appStyle.backgroundColor = backgroundSetting.value;
    } else if (backgroundSetting.type === 'gradient') {
      appStyle.backgroundImage = backgroundSetting.value;
    }
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div 
        className={`relative h-screen font-sans text-gray-800 dark:text-gray-100 ${!hasBackground ? 'bg-gray-100 dark:bg-gray-900' : ''}`}
        style={appStyle}
      >
        {backgroundSetting.type === 'image' && <div className="absolute inset-0 bg-black/30 z-0" />}
        <div className="relative z-10 md:flex h-screen">
            <Sidebar
                tabs={tabs}
                activeTabId={activeTabId}
                setActiveTabId={setActiveTabId}
                onAddTab={() => openModal({ type: 'ADD_TAB' })}
                onEditTab={(tab) => openModal({ type: 'EDIT_TAB', tab })}
                onDeleteTab={handleDeleteTab}
                onOpenSettings={() => setActiveTabId('settings')}
                moveTab={moveTab}
                onPinTab={handlePinTab}
                onMoveLink={handleMoveLink}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                hasBackground={hasBackground}
            />
            <main className="flex-1 flex flex-col h-screen overflow-y-auto">
                <header className={`md:hidden flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10 ${hasBackground ? 'bg-white/80 dark:bg-gray-800/80 backdrop-blur-md' : 'bg-white dark:bg-gray-800'}`}>
                    <button onClick={() => setIsSidebarOpen(true)} className="p-2 -ml-2 text-gray-600 dark:text-gray-300" aria-label="Open menu">
                        <MenuIcon className="w-6 h-6" />
                    </button>
                    <h2 className="text-lg font-bold text-gray-800 dark:text-white truncate">
                        {isSettingsView ? 'Settings' : activeTab?.name || 'QuickDash'}
                    </h2>
                    <div className="w-6"></div>
                </header>
                {isSettingsView ? (
                    <SettingsPage
                        faviconSize={faviconSize}
                        theme={theme}
                        accentColor={accentColor}
                        backgroundSetting={backgroundSetting}
                        layoutView={layoutView}
                        setFaviconSize={setFaviconSize}
                        setTheme={setTheme}
                        setAccentColor={setAccentColor}
                        setBackgroundSetting={setBackgroundSetting}
                        setLayoutView={setLayoutView}
                        onExportData={handleExportData}
                        onImportData={handleImportData}
                        onResetSettings={handleResetSettings}
                    />
                ) : (
                    <ContentArea
                        activeTab={activeTab}
                        faviconSize={faviconSize}
                        searchEngine={searchEngine}
                        setSearchEngine={setSearchEngine}
                        onAddLink={() => openModal({ type: 'ADD_LINK', tabId: activeTabId! })}
                        onEditLink={(link) => openModal({ type: 'EDIT_LINK', tabId: activeTabId!, link })}
                        onDeleteLink={(link) => handleDeleteLink(activeTabId!, link)}
                        onMoveLink={(link) => openModal({ type: 'MOVE_LINK', link, sourceTabId: activeTabId! })}
                        moveLink={moveLink}
                        layoutView={layoutView}
                        hasBackground={hasBackground}
                    />
                )}
            </main>
            {modalState && (
                <Modal
                    tabs={tabs}
                    modalState={modalState}
                    onClose={closeModal}
                    onAddTab={handleAddTab}
                    onEditTab={handleEditTab}
                    onAddLink={handleAddLink}
                    onEditLink={handleEditLink}
                    onConfirmDeleteTab={confirmDeleteTab}
                    onConfirmDeleteLink={confirmDeleteLink}
                    onMoveLinkToTab={handleMoveLinkToTab}
                    onConfirmResetSettings={confirmResetSettings}
                    onConfirmImportSettings={confirmImportData}
                />
            )}
        </div>
      </div>
    </DndProvider>
  );
};

export default App;
