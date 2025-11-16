import React, { useState, useMemo } from 'react';
import type { TodoItem } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { TrashIcon, CheckIcon } from './Icons';

interface TodoProps {
    hasBackground: boolean;
}

const TodoListItem: React.FC<{
    todo: TodoItem;
    onToggle: (id: string) => void;
    onDelete: (id: string) => void;
    onUpdate: (id: string, text: string) => void;
}> = ({ todo, onToggle, onDelete, onUpdate }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(todo.text);

    const handleUpdate = () => {
        if (editText.trim()) {
            onUpdate(todo.id, editText.trim());
        } else {
            setEditText(todo.text); // Reset if empty
        }
        setIsEditing(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleUpdate();
        } else if (e.key === 'Escape') {
            setEditText(todo.text);
            setIsEditing(false);
        }
    };

    return (
        <li className="group flex items-center p-3 border-b border-gray-200/80 dark:border-gray-700/60 last:border-b-0 transition-colors duration-200">
            <button 
                onClick={() => onToggle(todo.id)}
                className={`w-6 h-6 rounded-full border-2 flex-shrink-0 mr-4 flex items-center justify-center transition-all duration-200 ${
                    todo.completed 
                    ? 'border-[var(--accent-color)] bg-[var(--accent-color)]' 
                    : 'border-gray-400 dark:border-gray-500 hover:border-[var(--accent-color)]'
                }`}
            >
                {todo.completed && <CheckIcon className="w-4 h-4 text-white" />}
            </button>
            <div className="flex-1">
                {isEditing ? (
                    <input
                        type="text"
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        onBlur={handleUpdate}
                        onKeyDown={handleKeyDown}
                        className="w-full bg-transparent focus:outline-none text-gray-800 dark:text-gray-100"
                        autoFocus
                    />
                ) : (
                    <span 
                        onClick={() => setIsEditing(true)}
                        className={`cursor-pointer transition-colors duration-200 ${
                            todo.completed 
                            ? 'line-through text-gray-400 dark:text-gray-500' 
                            : 'text-gray-800 dark:text-gray-100'
                        }`}
                    >
                        {todo.text}
                    </span>
                )}
            </div>
            <button onClick={() => onDelete(todo.id)} className="ml-4 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity duration-200">
                <TrashIcon className="w-5 h-5" />
            </button>
        </li>
    );
};


export const Todo: React.FC<TodoProps> = ({ hasBackground }) => {
    const [todos, setTodos] = useLocalStorage<TodoItem[]>('quickdash-todos', []);
    const [newTodoText, setNewTodoText] = useState('');
    const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

    const handleAddTodo = (e: React.FormEvent) => {
        e.preventDefault();
        if (newTodoText.trim()) {
            setTodos([...todos, { id: crypto.randomUUID(), text: newTodoText.trim(), completed: false }]);
            setNewTodoText('');
        }
    };

    const handleToggleTodo = (id: string) => {
        setTodos(todos.map(todo => todo.id === id ? { ...todo, completed: !todo.completed } : todo));
    };

    const handleDeleteTodo = (id: string) => {
        setTodos(todos.filter(todo => todo.id !== id));
    };

    const handleUpdateTodo = (id: string, text: string) => {
        setTodos(todos.map(todo => todo.id === id ? { ...todo, text } : todo));
    };

    const handleClearCompleted = () => {
        setTodos(todos.filter(todo => !todo.completed));
    };

    const filteredTodos = useMemo(() => {
        switch (filter) {
            case 'active':
                return todos.filter(todo => !todo.completed);
            case 'completed':
                return todos.filter(todo => todo.completed);
            default:
                return todos;
        }
    }, [todos, filter]);

    const activeCount = useMemo(() => todos.filter(t => !t.completed).length, [todos]);

    const baseBg = hasBackground ? 'bg-white/60 dark:bg-gray-800/60 backdrop-blur-sm' : 'bg-white dark:bg-gray-800';
    const border = hasBackground ? 'border-gray-300/50 dark:border-gray-700/50' : 'border-gray-300 dark:border-gray-700';

    return (
        <div className={`w-full h-full flex flex-col rounded-xl shadow-lg border ${border} ${baseBg}`}>
            <div className="p-4 border-b border-gray-200/80 dark:border-gray-700/60">
                <form onSubmit={handleAddTodo}>
                    <input
                        type="text"
                        value={newTodoText}
                        onChange={(e) => setNewTodoText(e.target.value)}
                        placeholder="What needs to be done?"
                        className="w-full text-lg bg-transparent focus:outline-none placeholder-gray-400 dark:placeholder-gray-500 text-gray-800 dark:text-white"
                    />
                </form>
            </div>

            <div className="flex-1 overflow-y-auto">
                {filteredTodos.length > 0 ? (
                    <ul>
                        {filteredTodos.map(todo => (
                            <TodoListItem 
                                key={todo.id} 
                                todo={todo} 
                                onToggle={handleToggleTodo}
                                onDelete={handleDeleteTodo}
                                onUpdate={handleUpdateTodo}
                            />
                        ))}
                    </ul>
                ) : (
                    <div className="h-full flex items-center justify-center">
                        <p className="text-gray-400 dark:text-gray-500">
                            {filter === 'completed' ? 'No completed tasks.' : 'Your list is clear!'}
                        </p>
                    </div>
                )}
            </div>

            <div className={`p-3 flex justify-between items-center text-sm border-t border-gray-200/80 dark:border-gray-700/60 text-gray-500 dark:text-gray-400`}>
                <span>{activeCount} items left</span>
                <div className="flex space-x-2">
                    <button onClick={() => setFilter('all')} className={`px-2 py-1 rounded ${filter === 'all' ? 'text-[var(--accent-color)] border border-[var(--accent-color)]' : 'hover:text-gray-800 dark:hover:text-white'}`}>All</button>
                    <button onClick={() => setFilter('active')} className={`px-2 py-1 rounded ${filter === 'active' ? 'text-[var(--accent-color)] border border-[var(--accent-color)]' : 'hover:text-gray-800 dark:hover:text-white'}`}>Active</button>
                    <button onClick={() => setFilter('completed')} className={`px-2 py-1 rounded ${filter === 'completed' ? 'text-[var(--accent-color)] border border-[var(--accent-color)]' : 'hover:text-gray-800 dark:hover:text-white'}`}>Completed</button>
                </div>
                <button onClick={handleClearCompleted} className="hover:text-gray-800 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed" disabled={todos.every(t => !t.completed)}>
                    Clear completed
                </button>
            </div>
        </div>
    );
};
