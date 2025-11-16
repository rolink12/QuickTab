import React, { useState, useEffect } from 'react';
import type { ModalState, Tab, BackupData } from '../types';
import { isValidUrl } from '../utils';

interface ModalProps {
  modalState: ModalState;
  tabs: Tab[];
  onClose: () => void;
  onAddTab: (name: string) => void;
  onEditTab: (id: string, name: string) => void;
  onAddLink: (tabId: string, title: string, url: string) => void;
  onEditLink: (tabId: string, linkId: string, title: string, url: string) => void;
  onConfirmDeleteTab: (tabId: string) => void;
  onConfirmDeleteLink: (tabId: string, linkId: string) => void;
  onMoveLinkToTab: (sourceTabId: string, linkId: string, destinationTabId: string) => void;
  onConfirmResetSettings: () => void;
  onConfirmImportSettings: (data: BackupData) => void;
}

export const Modal: React.FC<ModalProps> = ({ modalState, tabs, onClose, onAddTab, onEditTab, onAddLink, onEditLink, onConfirmDeleteTab, onConfirmDeleteLink, onMoveLinkToTab, onConfirmResetSettings, onConfirmImportSettings }) => {
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [urlError, setUrlError] = useState<string | null>(null);

  useEffect(() => {
    setUrlError(null); // Reset error on modal change
    if (modalState?.type === 'EDIT_TAB') {
      setName(modalState.tab.name);
    } else if (modalState?.type === 'EDIT_LINK') {
      setName(modalState.link.title);
      setUrl(modalState.link.url);
    } else {
      setName('');
      setUrl('');
    }
  }, [modalState]);
  
  if (!modalState) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    switch (modalState.type) {
      case 'ADD_TAB':
        if (name) onAddTab(name);
        break;
      case 'EDIT_TAB':
        if (name) onEditTab(modalState.tab.id, name);
        break;
      case 'ADD_LINK':
        if (name && url) {
            if (!isValidUrl(url)) {
                setUrlError('Please enter a valid URL.');
                return;
            }
            onAddLink(modalState.tabId, name, url.startsWith('http') ? url : `https://${url}`);
        }
        break;
      case 'EDIT_LINK':
        if (name && url) {
            if (!isValidUrl(url)) {
                setUrlError('Please enter a valid URL.');
                return;
            }
            onEditLink(modalState.tabId, modalState.link.id, name, url.startsWith('http') ? url : `https://${url}`);
        }
        break;
    }
    onClose();
  };

  const getTitle = () => {
    switch (modalState.type) {
      case 'ADD_TAB': return 'Add New Tab';
      case 'EDIT_TAB': return 'Rename Tab';
      case 'ADD_LINK': return 'Add New Link';
      case 'EDIT_LINK': return 'Edit Link';
      case 'CONFIRM_DELETE_TAB': return 'Delete Tab';
      case 'CONFIRM_DELETE_LINK': return 'Delete Link';
      case 'MOVE_LINK': return 'Move Link';
      case 'CONFIRM_RESET_SETTINGS': return 'Reset All Settings';
      case 'CONFIRM_IMPORT_SETTINGS': return 'Import Settings';
      default: return '';
    }
  };

  const isConfirmation = modalState.type === 'CONFIRM_DELETE_TAB' 
    || modalState.type === 'CONFIRM_DELETE_LINK'
    || modalState.type === 'CONFIRM_RESET_SETTINGS'
    || modalState.type === 'CONFIRM_IMPORT_SETTINGS';
  const isMoveLink = modalState.type === 'MOVE_LINK';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">{getTitle()}</h2>
        
        {isConfirmation ? (
            <div className="text-gray-600 dark:text-gray-300">
                {modalState.type === 'CONFIRM_DELETE_TAB' && (
                    <p>Are you sure you want to delete the tab "<strong>{modalState.tab.name}</strong>"? All of its links will be permanently removed. This action cannot be undone.</p>
                )}
                {modalState.type === 'CONFIRM_DELETE_LINK' && (
                    <p>Are you sure you want to delete the link "<strong>{modalState.link.title}</strong>"? This action cannot be undone.</p>
                )}
                {modalState.type === 'CONFIRM_RESET_SETTINGS' && (
                    <p>Are you sure you want to reset all settings? <strong>All your tabs, links, and customizations will be permanently deleted.</strong> This action cannot be undone.</p>
                )}
                {modalState.type === 'CONFIRM_IMPORT_SETTINGS' && (
                    <p>Are you sure you want to import settings from this file? <strong>This will overwrite all your current tabs, links, and customizations.</strong> This action cannot be undone.</p>
                )}
            </div>
        ) : isMoveLink ? (
            <div>
                <div className="text-gray-600 dark:text-gray-300 mb-4">
                  <p>Move "<strong>{modalState.link.title}</strong>" to another tab:</p>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {tabs
                    .filter(tab => tab.id !== modalState.sourceTabId && tab.id !== 'tools')
                    .map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => onMoveLinkToTab(modalState.sourceTabId, modalState.link.id, tab.id)}
                        className="w-full text-left px-4 py-2 rounded-lg flex items-center transition-colors bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200"
                      >
                        <span className="truncate">{tab.name}</span>
                      </button>
                    ))}
                </div>
              </div>
        ) : (
            <form id="modal-form" onSubmit={handleSubmit}>
              <div className="space-y-4">
                {(modalState.type === 'ADD_TAB' || modalState.type === 'EDIT_TAB') && (
                  <input
                    type="text"
                    placeholder="Tab Name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--accent-color)]"
                    autoFocus
                  />
                )}
                {(modalState.type === 'ADD_LINK' || modalState.type === 'EDIT_LINK') && (
                  <>
                    <input
                      type="text"
                      placeholder="Title"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--accent-color)]"
                      autoFocus
                    />
                    <div>
                      <input
                        type="text"
                        placeholder="URL"
                        value={url}
                        onChange={e => {
                            setUrl(e.target.value);
                            if (urlError) setUrlError(null);
                        }}
                        className={`w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white rounded-md focus:outline-none focus:ring-2 ${
                            urlError ? 'ring-red-500' : 'focus:ring-[var(--accent-color)]'
                        }`}
                      />
                      {urlError && <p className="text-sm text-red-500 mt-1">{urlError}</p>}
                    </div>
                  </>
                )}
              </div>
            </form>
        )}

        <div className="mt-6 flex justify-end space-x-3">
            <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-white rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
            >
                Cancel
            </button>
            {isConfirmation ? (
                <button
                    onClick={() => {
                        if (modalState.type === 'CONFIRM_DELETE_TAB') {
                            onConfirmDeleteTab(modalState.tab.id);
                        } else if (modalState.type === 'CONFIRM_DELETE_LINK') {
                            onConfirmDeleteLink(modalState.tabId, modalState.link.id);
                        } else if (modalState.type === 'CONFIRM_RESET_SETTINGS') {
                            onConfirmResetSettings();
                        } else if (modalState.type === 'CONFIRM_IMPORT_SETTINGS') {
                            onConfirmImportSettings(modalState.data);
                        }
                    }}
                    className={`px-4 py-2 text-white rounded-md transition-colors ${
                        modalState.type === 'CONFIRM_IMPORT_SETTINGS' 
                            ? 'bg-[var(--accent-color)] hover:brightness-95'
                            : 'bg-red-600 hover:bg-red-500'
                    }`}
                >
                    {(() => {
                        switch (modalState.type) {
                            case 'CONFIRM_IMPORT_SETTINGS': return 'Import & Overwrite';
                            case 'CONFIRM_RESET_SETTINGS': return 'Reset';
                            default: return 'Delete';
                        }
                    })()}
                </button>
            ) : !isMoveLink && (
                <button
                    type="submit"
                    form="modal-form"
                    className="px-4 py-2 bg-[var(--accent-color)] text-white rounded-md hover:brightness-95 transition-all"
                >
                    Save
                </button>
            )}
        </div>
      </div>
    </div>
  );
};