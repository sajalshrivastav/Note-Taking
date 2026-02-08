import React, { useState, useMemo } from 'react';
import {
    Search01Icon,
    Note01Icon,
    Book02Icon,
    Calendar03Icon,
    File01Icon,
    CheckmarkCircle02Icon,
    Cancel01Icon,
    Add01Icon,
    Task01Icon,
    Clock01Icon
} from 'hugeicons-react';
import '../Search/Search.css';
import './Focus.css';

const Focus = ({ notes, notebooks, tasks, setTasks, onNoteClick }) => {
    const [query, setQuery] = useState('');
    const [newTask, setNewTask] = useState('');

    const searchResults = useMemo(() => {
        if (!query.trim() || query.length < 2) return [];

        const lowerQuery = query.toLowerCase();
        return notes.filter(note =>
            (note.title || '').toLowerCase().includes(lowerQuery) ||
            (note.content || '').toLowerCase().includes(lowerQuery)
        ).map(note => {
            const contentText = (note.content || '').replace(/<[^>]*>/g, ' ');
            const index = contentText.toLowerCase().indexOf(lowerQuery);
            let snippet = '';

            if (index !== -1) {
                const start = Math.max(0, index - 60);
                const end = Math.min(contentText.length, index + lowerQuery.length + 100);
                snippet = (start > 0 ? '...' : '') + contentText.substring(start, end) + (end < contentText.length ? '...' : '');
            } else {
                snippet = contentText.substring(0, 160) + (contentText.length > 160 ? '...' : '');
            }

            return { ...note, snippet, displayTitle: note.title || 'Untitled' };
        });
    }, [notes, query]);

    const handleAddTask = (e) => {
        if (e.key === 'Enter' && newTask.trim()) {
            const task = {
                id: Date.now(),
                text: newTask,
                completed: false,
                createdAt: new Date().toISOString()
            };
            setTasks([task, ...tasks]);
            setNewTask('');
        }
    };

    const toggleTask = (id) => {
        setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    };

    const deleteTask = (id) => {
        setTasks(tasks.filter(t => t.id !== id));
    };

    const highlightText = (text, highlight) => {
        if (!highlight.trim()) return text;
        const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
        return (parts.map((part, i) =>
            part.toLowerCase() === highlight.toLowerCase() ? (
                <mark key={i} className="search-mark">{part}</mark>
            ) : part
        ));
    };

    const completedCount = tasks.filter(t => t.completed).length;

    return (
        <div className="focus-page">
            <div className="focus-sidebar">
                <div className="planner-header">
                    <div className="header-top">
                        <Calendar03Icon size={20} />
                        <h3>Plan Your Day</h3>
                    </div>
                    <p className="planner-date">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>

                    <div className="planner-progress">
                        <div className="progress-label">
                            <span>Progress</span>
                            <span>{tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0}%</span>
                        </div>
                        <div className="progress-track">
                            <div
                                className="progress-fill"
                                style={{ width: `${tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0}%` }}
                            />
                        </div>
                    </div>
                </div>

                <div className="task-input-wrapper">
                    <Add01Icon size={16} />
                    <input
                        type="text"
                        placeholder="Add a priority for today..."
                        value={newTask}
                        onChange={(e) => setNewTask(e.target.value)}
                        onKeyDown={handleAddTask}
                    />
                </div>

                <div className="tasks-scroll-area">
                    {tasks.length > 0 ? (
                        <div className="tasks-list">
                            {tasks.map(task => (
                                <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                                    <button className="task-check" onClick={() => toggleTask(task.id)}>
                                        {task.completed ? <CheckmarkCircle02Icon size={18} variant="solid" /> : <div className="check-ring" />}
                                    </button>
                                    <span className="task-text">{task.text}</span>
                                    <button className="task-delete" onClick={() => deleteTask(task.id)}>
                                        <Cancel01Icon size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="tasks-empty">
                            <Task01Icon size={32} strokeWidth={1} />
                            <p>No tasks yet. Start planning!</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="focus-content">
                <div className="search-header-glass mini">
                    <div className="search-container-inner">
                        <div className="search-box-premium small">
                            <Search01Icon size={18} className="premium-search-icon" />
                            <input
                                type="text"
                                placeholder="Search across all notes..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div className="search-results-viewport">
                    {query.length === 0 && (
                        <div className="focus-welcome">
                            <div className="welcome-hero">
                                <h1>Ready to focus?</h1>
                                <p>Plan your priorities on the left and search your knowledge base on the right.</p>
                            </div>
                            <div className="quick-stats-grid">
                                <div className="stat-card">
                                    <div className="stat-icon"><Note01Icon size={20} /></div>
                                    <div className="stat-info">
                                        <span className="stat-val">{notes.length}</span>
                                        <span className="stat-lab">Total Notes</span>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon"><Book02Icon size={20} /></div>
                                    <div className="stat-info">
                                        <span className="stat-val">{notebooks.length}</span>
                                        <span className="stat-lab">Workspaces</span>
                                    </div>
                                </div>
                                <div className="stat-card">
                                    <div className="stat-icon"><Clock01Icon size={20} /></div>
                                    <div className="stat-info">
                                        <span className="stat-val">{completedCount}</span>
                                        <span className="stat-lab">Tasks Done</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {query.length > 0 && query.length < 2 && (
                        <div className="search-feedback-state prompt">
                            <div className="feedback-pulsar" />
                            <p>Searching knowledge base...</p>
                        </div>
                    )}

                    {query.length >= 2 && searchResults.length === 0 && (
                        <div className="search-feedback-state no-hits">
                            <div className="ghost-icon-wrapper danger">
                                <Search01Icon size={48} strokeWidth={1} />
                            </div>
                            <h3>No matches found</h3>
                            <p>No content matching "<b>{query}</b>" across all workspace notes.</p>
                        </div>
                    )}

                    {searchResults.length > 0 && (
                        <div className="results-stack">
                            {searchResults.map(result => {
                                const notebook = notebooks.find(nb => nb.id === result.notebookId);
                                return (
                                    <div key={result.id} className="search-result-row" onClick={() => onNoteClick(result)}>
                                        <div className="result-icon-box small">
                                            <Note01Icon size={18} />
                                        </div>
                                        <div className="result-content-box">
                                            <div className="result-top-line">
                                                <h4 className="result-title small">{highlightText(result.displayTitle, query)}</h4>
                                                {notebook && (
                                                    <div className="result-notebook-tag mini">
                                                        <Book02Icon size={10} color={notebook.color} />
                                                        <span>{notebook.title}</span>
                                                    </div>
                                                )}
                                            </div>
                                            <p className="result-body-snippet small">
                                                {highlightText(result.snippet, query)}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Focus;
