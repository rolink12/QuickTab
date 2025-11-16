import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { NoteItem } from '../types';
import { PlusIcon, TrashIcon } from './Icons';

interface NotesProps {
    hasBackground: boolean;
}

export const Notes: React.FC<NotesProps> = ({ hasBackground }) => {
    const [notes, setNotes] = useLocalStorage<NoteItem[]>('quickdash-notes', []);
    const [activeNoteId, setActiveNoteId] = useState<string | null>(null);

    const sortedNotes = notes.sort((a, b) => b.lastModified - a.lastModified);
    const activeNote = sortedNotes.find(note => note.id === activeNoteId);

    const handleAddNote = () => {
        const newNote: NoteItem = {
            id: crypto.randomUUID(),
            title: 'New Note',
            content: '',
            lastModified: Date.now(),
        };
        setNotes([newNote, ...notes]);
        setActiveNoteId(newNote.id);
    };

    const handleDeleteNote = (id: string) => {
        const newNotes = notes.filter(note => note.id !== id);
        setNotes(newNotes);
        if (activeNoteId === id) {
            const newSortedNotes = newNotes.sort((a, b) => b.lastModified - a.lastModified);
            setActiveNoteId(newSortedNotes.length > 0 ? newSortedNotes[0].id : null);
        }
    };

    const handleUpdateNote = (id: string, newTitle: string, newContent: string) => {
        const now = Date.now();
        const updatedNotes = notes.map(note =>
            note.id === id
                ? { ...note, title: newTitle, content: newContent, lastModified: now }
                : note
        );
        setNotes(updatedNotes);
    };

    useEffect(() => {
        if (!activeNoteId && sortedNotes.length > 0) {
            setActiveNoteId(sortedNotes[0].id);
        }
        if (sortedNotes.length === 0) {
            setActiveNoteId(null);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeNoteId, notes.length]);
    
    const [title, setTitle] = useState(activeNote?.title ?? '');
    const [content, setContent] = useState(activeNote?.content ?? '');

    useEffect(() => {
        setTitle(activeNote?.title ?? '');
        setContent(activeNote?.content ?? '');
    }, [activeNote]);

    useEffect(() => {
        if (!activeNote) return;

        const handler = setTimeout(() => {
            if (title !== activeNote.title || content !== activeNote.content) {
                handleUpdateNote(activeNote.id, title, content);
            }
        }, 500);

        return () => {
            clearTimeout(handler);
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [title, content, activeNote?.id]);


    const baseBg = hasBackground ? 'bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm' : 'bg-white dark:bg-gray-800';
    const border = hasBackground ? 'border-gray-300/50 dark:border-gray-700/50' : 'border-gray-300 dark:border-gray-700';

    return (
        <div className={`w-full h-full flex rounded-xl shadow-lg border ${border} ${baseBg} overflow-hidden`}>
            {/* Note List Sidebar */}
            <div className="w-1/3 border-r border-gray-200/80 dark:border-gray-700/60 flex flex-col">
                <div className="p-3 border-b border-gray-200/80 dark:border-gray-700/60 flex-shrink-0">
                    <button onClick={handleAddNote} className="w-full flex items-center justify-center px-3 py-2 bg-gray-200/80 dark:bg-gray-700/80 hover:bg-gray-300/80 dark:hover:bg-gray-600/80 rounded-md text-gray-600 dark:text-gray-300 transition-colors text-sm">
                        <PlusIcon className="w-4 h-4 mr-2" />
                        New Note
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {sortedNotes.length > 0 ? (
                        sortedNotes.map(note => (
                            <button key={note.id} onClick={() => setActiveNoteId(note.id)} className={`w-full text-left p-3 border-b border-gray-200/60 dark:border-gray-700/40 last:border-b-0 transition-colors ${activeNoteId === note.id ? 'bg-[var(--accent-color)] text-white' : 'hover:bg-gray-200/60 dark:hover:bg-gray-700/60'}`}>
                                <h3 className="font-semibold truncate">{note.title || 'Untitled Note'}</h3>
                                <p className="text-xs opacity-70 truncate">{note.content || 'No additional text'}</p>
                            </button>
                        ))
                    ) : (
                        <div className="p-4 text-center text-sm text-gray-400 dark:text-gray-500">
                           No notes yet.
                        </div>
                    )}
                </div>
            </div>

            {/* Note Editor */}
            <div className="w-2/3 flex flex-col">
                {activeNote ? (
                    <>
                        <div className="p-3 border-b border-gray-200/80 dark:border-gray-700/60 flex items-center justify-between flex-shrink-0">
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="Note Title"
                                className="w-full text-lg font-bold bg-transparent focus:outline-none placeholder-gray-400 dark:placeholder-gray-500 text-gray-800 dark:text-white"
                            />
                            <button onClick={() => handleDeleteNote(activeNote.id)} className="ml-4 text-gray-400 hover:text-red-500 transition-colors flex-shrink-0">
                                <TrashIcon className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="flex-1 p-4">
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                placeholder="Start writing..."
                                className="w-full h-full bg-transparent resize-none focus:outline-none text-gray-700 dark:text-gray-200"
                            />
                        </div>
                    </>
                ) : (
                    <div className="h-full flex items-center justify-center text-center">
                        <div>
                            <p className="text-gray-400 dark:text-gray-500">
                                {notes.length > 0 ? 'Select a note to view' : 'Create your first note!'}
                            </p>
                            <button onClick={handleAddNote} className="mt-4 px-4 py-2 text-sm bg-gray-200/80 dark:bg-gray-700/80 hover:bg-gray-300/80 dark:hover:bg-gray-600/80 rounded-md text-gray-600 dark:text-gray-300 transition-colors">
                                Create Note
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
