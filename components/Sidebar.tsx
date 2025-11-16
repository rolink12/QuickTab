import React, { useRef, useState } from 'react';
import { useDrag, useDrop } from 'react-dnd';
import type { XYCoord } from 'dnd-core';
import type { Tab, TabDragItem, LinkDragItem } from '../types';
import { ItemTypes } from '../types';
import { PlusIcon, PencilIcon, TrashIcon, HomeIcon, GearIcon, FolderIcon, DotsVerticalIcon, PinIcon, XIcon } from './Icons';

interface TabItemProps {
  tab: Tab;
  index: number;
  isActive: boolean;
  onClick: () => void;
  onEdit: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  onPin: (e: React.MouseEvent) => void;
  moveTab: (dragIndex: number, hoverIndex: number) => void;
  onMoveLink: (sourceTabId: string, linkId: string, destinationTabId: string) => void;
}

const TabItem: React.FC<TabItemProps> = ({ tab, index, isActive, onClick, onEdit, onDelete, onPin, moveTab, onMoveLink }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const isDefaultTab = tab.id === 'home' || tab.id === 'tools';

  const [{ handlerId, isOver, canDrop, draggedItemType }, drop] = useDrop<TabDragItem | LinkDragItem, void, { handlerId: any; isOver: boolean; canDrop: boolean; draggedItemType: string | symbol | null; }>({
    accept: [ItemTypes.TAB, ItemTypes.CARD],
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
        isOver: monitor.isOver(),
        canDrop: monitor.canDrop(),
        draggedItemType: monitor.getItemType(),
      };
    },
    canDrop(item, monitor) {
      const itemType = monitor.getItemType();
      
      if (itemType === ItemTypes.CARD) { // A link is being dragged
        // Prevent dropping on the 'Tools' tab.
        if (tab.id === 'tools') {
          return false;
        }
        // Prevent dropping on the source tab.
        const linkItem = item as LinkDragItem;
        return linkItem.sourceTabId !== tab.id;
      }

      if (itemType === ItemTypes.TAB) { // A tab is being dragged
        // Prevent dropping a tab onto a default tab (Home, Tools).
        if (isDefaultTab) {
          return false;
        }
        // Prevent dropping tabs between pinned and unpinned sections.
        const tabItem = item as TabDragItem;
        if (tabItem.isPinned !== tab.isPinned) {
          return false;
        }
        return true;
      }
      
      return false;
    },
    hover(item, monitor) {
      if (!ref.current || monitor.getItemType() !== ItemTypes.TAB) {
        return; // Only perform hover reordering for tabs
      }
      
      const tabItem = item as TabDragItem;
      const dragIndex = tabItem.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) {
        return;
      }
      
      if (tabItem.isPinned !== tab.isPinned) {
        return;
      }

      const hoverBoundingRect = ref.current?.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }
      moveTab(dragIndex, hoverIndex);
      tabItem.index = hoverIndex;
    },
    drop(item, monitor) {
        if (monitor.getItemType() === ItemTypes.CARD) {
            const linkItem = item as LinkDragItem;
            onMoveLink(linkItem.sourceTabId, linkItem.id, tab.id);
        }
    }
  });

  const [{ isDragging }, drag] = useDrag({
    type: ItemTypes.TAB,
    item: (): TabDragItem => ({ id: tab.id, index, isPinned: tab.isPinned }),
    canDrag: !isDefaultTab,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  drag(drop(ref));

  const getIcon = () => {
    switch (tab.name.toLowerCase()) {
      case 'home':
        return <HomeIcon className="w-5 h-5 mr-3 flex-shrink-0" />;
      case 'tools':
        return <GearIcon className="w-5 h-5 mr-3 flex-shrink-0" />;
      default:
        if (tab.isPinned) {
            return <PinIcon className="w-5 h-5 mr-3 flex-shrink-0" />;
        }
        return <FolderIcon className="w-5 h-5 mr-3 flex-shrink-0" />;
    }
  };

  const getDropHighlightClass = () => {
    if (isOver && canDrop && draggedItemType === ItemTypes.CARD) {
        return 'bg-blue-200 dark:bg-blue-900 ring-2 ring-blue-500';
    }
    return '';
  };

  return (
    <div
      ref={ref}
      data-handler-id={handlerId}
      style={{ opacity: isDragging ? 0.5 : 1 }}
      className={`relative group rounded-lg transition-all ${getDropHighlightClass()}`}
    >
      <button
        onClick={onClick}
        className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between transition-colors ${
          isActive ? 'bg-[var(--accent-color)] text-white' : 'hover:bg-gray-200/60 dark:hover:bg-gray-700/60 text-gray-600 dark:text-gray-300'
        }`}
      >
        <span className="flex items-center truncate">
          {getIcon()}
          <span className="truncate">{tab.name}</span>
        </span>
        {!isDefaultTab && (
            <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                <button
                    onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
                    onBlur={() => setTimeout(() => setMenuOpen(false), 150)}
                    className="p-1 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600"
                >
                    <DotsVerticalIcon className="w-5 h-5" />
                </button>
            </div>
        )}
      </button>

      {menuOpen && !isDefaultTab && (
            <div 
                className="absolute right-4 top-10 w-40 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg z-20 py-1"
            >
                <button
                    onClick={(e) => { onPin(e); setMenuOpen(false); }}
                    className="w-full text-left flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                    <PinIcon className="w-4 h-4 mr-3" />
                    <span>{tab.isPinned ? 'Unpin' : 'Pin'}</span>
                </button>
                <button
                    onClick={(e) => { if (tab.isPinned) return; onEdit(e); setMenuOpen(false); }}
                    disabled={tab.isPinned}
                    title={tab.isPinned ? 'Unpin to rename' : 'Rename tab'}
                    className={`w-full text-left flex items-center px-3 py-2 text-sm transition-colors ${
                        tab.isPinned 
                        ? 'text-gray-400 dark:text-gray-500 cursor-not-allowed' 
                        : 'text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                >
                    <PencilIcon className="w-4 h-4 mr-3" />
                    <span>Rename</span>
                </button>
                <button
                    onClick={(e) => { if (tab.isPinned) return; onDelete(e); setMenuOpen(false); }}
                    disabled={tab.isPinned}
                    title={tab.isPinned ? 'Unpin to delete' : 'Delete tab'}
                    className={`w-full text-left flex items-center px-3 py-2 text-sm transition-colors ${
                        tab.isPinned 
                        ? 'text-gray-400 dark:text-gray-500 cursor-not-allowed' 
                        : 'text-red-600 dark:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                >
                    <TrashIcon className="w-4 h-4 mr-3" />
                    <span>Delete</span>
                </button>
            </div>
        )}
    </div>
  );
};


interface SidebarProps {
  tabs: Tab[];
  activeTabId: string | null;
  setActiveTabId: (id: string) => void;
  onAddTab: () => void;
  onEditTab: (tab: Tab) => void;
  onDeleteTab: (tab: Tab) => void;
  onOpenSettings: () => void;
  moveTab: (dragIndex: number, hoverIndex: number) => void;
  onPinTab: (id: string) => void;
  onMoveLink: (sourceTabId: string, linkId: string, destinationTabId: string) => void;
  isOpen: boolean;
  onClose: () => void;
  hasBackground: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({ tabs, activeTabId, setActiveTabId, onAddTab, onEditTab, onDeleteTab, onOpenSettings, moveTab, onPinTab, onMoveLink, isOpen, onClose, hasBackground }) => {
  const isSettingsActive = activeTabId === 'settings';
  
  const defaultTabs = tabs.filter(t => t.id === 'home' || t.id === 'tools');
  const pinnedTabs = tabs.filter(t => t.isPinned && t.id !== 'home' && t.id !== 'tools');
  const regularTabs = tabs.filter(t => !t.isPinned && t.id !== 'home' && t.id !== 'tools');

  const renderTab = (tab: Tab) => {
    const index = tabs.findIndex(t => t.id === tab.id);
    return (
        <TabItem
            key={tab.id}
            index={index}
            tab={tab}
            isActive={tab.id === activeTabId}
            onClick={() => { setActiveTabId(tab.id); onClose(); }}
            onEdit={(e) => { e.stopPropagation(); onEditTab(tab); }}
            onDelete={(e) => { e.stopPropagation(); onDeleteTab(tab); }}
            onPin={(e) => { e.stopPropagation(); onPinTab(tab.id); }}
            moveTab={moveTab}
            onMoveLink={onMoveLink}
        />
    );
  };

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden" onClick={onClose} aria-hidden="true"></div>}
      <aside className={`fixed inset-y-0 left-0 z-30 w-64 p-4 flex flex-col h-screen overflow-y-auto border-r border-gray-200 dark:border-gray-700 transition-transform duration-300 ease-in-out transform md:relative md:translate-x-0 flex-shrink-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'} ${hasBackground ? 'bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-opacity-30' : 'bg-white dark:bg-gray-800'}`}>
        <div className="flex justify-between items-center mb-8 px-2">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white tracking-wider">QuickDash</h1>
            <button onClick={onClose} className="md:hidden p-1 text-gray-600 dark:text-gray-300" aria-label="Close menu">
                <XIcon className="w-6 h-6" />
            </button>
        </div>
        <nav className="flex-1">
            <div className="space-y-1">
              {defaultTabs.map(renderTab)}
            </div>

            {(pinnedTabs.length > 0 || regularTabs.length > 0) && defaultTabs.length > 0 && (
                <div className="py-2">
                    <hr className="border-gray-300 dark:border-gray-600" />
                </div>
            )}

            {pinnedTabs.length > 0 && (
                <div>
                    <h3 className="px-4 pt-2 pb-1 text-xs font-bold uppercase text-gray-400 dark:text-gray-500 tracking-wider">PINNED</h3>
                    <div className="space-y-1">
                        {pinnedTabs.map(renderTab)}
                    </div>
                </div>
            )}

            {pinnedTabs.length > 0 && regularTabs.length > 0 && (
                <div className="py-2">
                    <hr className="border-gray-300 dark:border-gray-600" />
                </div>
            )}

            {regularTabs.length > 0 && (
                <div>
                    <h3 className="px-4 pt-2 pb-1 text-xs font-bold uppercase text-gray-400 dark:text-gray-500 tracking-wider">TABS</h3>
                    <div className="space-y-1">
                        {regularTabs.map(renderTab)}
                    </div>
                </div>
            )}
        </nav>
        <div className="mt-4 space-y-2">
            <button
            onClick={() => { onAddTab(); onClose(); }}
            className="w-full flex items-center justify-center px-4 py-2 bg-gray-200/80 dark:bg-gray-700/80 hover:bg-gray-300/80 dark:hover:bg-gray-600/80 rounded-md text-gray-600 dark:text-gray-300 transition-colors"
            >
            <PlusIcon className="w-5 h-5 mr-2" />
            Add New Tab
            </button>
            <button
            onClick={() => { onOpenSettings(); onClose(); }}
            className={`w-full flex items-center justify-center px-4 py-2 rounded-md transition-colors ${
                isSettingsActive
                  ? 'bg-[var(--accent-color)] text-white'
                  : 'bg-gray-200/80 dark:bg-gray-700/80 hover:bg-gray-300/80 dark:hover:bg-gray-600/80 text-gray-600 dark:text-gray-300'
            }`}
            >
            <GearIcon className="w-5 h-5 mr-2" />
            Settings
            </button>
        </div>
      </aside>
    </>
  );
};
