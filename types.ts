export interface LinkItem {
  id: string;
  title: string;
  url: string;
}

export interface Tab {
  id: string;
  name:string;
  links: LinkItem[];
  isPinned?: boolean;
}

export interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  lastModified: number;
}

export const ItemTypes = {
  CARD: 'card',
  TAB: 'tab',
};

// Specific drag item types for clarity
export interface TabDragItem {
  id: string;
  index: number;
  isPinned?: boolean;
}

export interface LinkDragItem {
  id: string; // link id
  index: number;
  sourceTabId: string;
}

export type FaviconSize = 32 | 64 | 128;

export type Theme = 'light' | 'dark';

export type SearchEngine = 'google' | 'duckduckgo' | 'bing';

export type LayoutView = 'grid' | 'list';

export type BackgroundSetting =
  | { type: 'image'; value: string }
  | { type: 'color'; value: string }
  | { type: 'gradient'; value: string }
  | { type: 'none' };

export interface BackupData {
  'quickdash-tabs': Tab[];
  'quickdash-activeTab': string | null;
  'quickdash-faviconSize': FaviconSize;
  'quickdash-theme': Theme;
  'quickdash-searchEngine': SearchEngine;
  'quickdash-backgroundSetting': BackgroundSetting;
  'quickdash-accentColor': string;
  'quickdash-layoutView': LayoutView;
  'quickdash-todos': TodoItem[];
  'quickdash-notes': NoteItem[];
}

export type ModalState =
  | { type: 'ADD_TAB' }
  | { type: 'EDIT_TAB'; tab: Tab }
  | { type: 'ADD_LINK'; tabId: string }
  | { type: 'EDIT_LINK'; tabId: string; link: LinkItem }
  | { type: 'CONFIRM_DELETE_TAB'; tab: Tab }
  | { type: 'CONFIRM_DELETE_LINK'; tabId: string; link: LinkItem }
  | { type: 'MOVE_LINK'; link: LinkItem; sourceTabId: string }
  | { type: 'CONFIRM_RESET_SETTINGS' }
  | { type: 'CONFIRM_IMPORT_SETTINGS'; data: BackupData }
  | null;