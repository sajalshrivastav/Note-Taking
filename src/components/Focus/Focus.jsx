import React, { useState, useMemo } from 'react';
import {
    Search01Icon,
    Note01Icon,
    Book02Icon,
    Calendar03Icon,
    CheckmarkCircle02Icon,
    Cancel01Icon,
    Add01Icon,
    Task01Icon,
    ArrowRight01Icon,
    ZapIcon
} from 'hugeicons-react';
import '../Search/Search.css';
import './Focus.css';

const Focus = ({ notes, notebooks, tasks, setTasks, onNoteClick }) => {
    const [query, setQuery] = useState('');
    const [newTask, setNewTask] = useState('');

    // Search Logic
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
    const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

    // Greeting based on time
    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good morning';
        if (hour < 18) return 'Good afternoon';
        return 'Good evening';
    };

    return (
        <div className="focus-page">
            <div className="focus-sidebar">
                <div className="planner-header">
                    <div className="header-top">
                        <Calendar03Icon size={20} />
                        <h3>Plan Your Day</h3>
                    </div>
                    <p className="planner-date">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
                </div>

                <div className="task-section-header">
                    <span>Tasks ({tasks.length - completedCount})</span>
                </div>

                <div className="task-input-wrapper">
                    <Add01Icon size={16} />
                    <input
                        type="text"
                        placeholder="Add a new task..."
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
                                        {task.completed ? <CheckmarkCircle02Icon size={18} variant="solid" color="#10b981" /> : <div className="check-ring" />}
                                    </button>
                                    <span className="task-text">{task.text}</span>
                                    <button className="task-delete" onClick={() => deleteTask(task.id)}>
                                        <Cancel01Icon size={14} />
                                    </button>
                                </div>
                            )).sort((a, b) => (a.props.className.includes('completed') === b.props.className.includes('completed')) ? 0 : a.props.className.includes('completed') ? 1 : -1)}
                        </div>
                    ) : (
                        <div className="tasks-empty">
                            <Task01Icon size={32} strokeWidth={1} />
                            <p>No tasks yet.</p>
                        </div>
                    )}
                </div>

                {tasks.length > 0 && (
                    <div className="planner-progress-mini">
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                )}
            </div>

            <div className="focus-content">
                <div className="search-header-glass mini">
                    <div className="search-container-inner">
                        <div className="search-box-premium small focus-search">
                            <Search01Icon size={18} className="premium-search-icon" />
                            <input
                                type="text"
                                placeholder="Search across all notes..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                autoFocus
                            />
                            {query && <button onClick={() => setQuery('')} className="clear-search">✕</button>}
                        </div>
                    </div>
                </div>

                <div className="search-results-viewport">
                    {query.length === 0 && (
                        <div className="focus-welcome">
                            <div className="welcome-hero">
                                <span className="welcome-greeting">{getGreeting()}, John</span>
                                <h1>Ready to get in the zone?</h1>
                                <p>Select a recent note to continue your work or manage your daily tasks.</p>
                            </div>

                            <div className="focus-grid">
                                <div className="section-title">
                                    <ZapIcon size={16} color="#f59e0b" variant="solid" />
                                    <span>Jump back in</span>
                                </div>
                                <div className="recent-cards-grid">
                                    {notes.slice(0, 3).map(note => {
                                        const notebook = notebooks.find(nb => nb.id === note.notebookId);
                                        return (
                                            <div key={note.id} className="recent-card" onClick={() => onNoteClick(note)}>
                                                <div className="recent-card-icon">
                                                    <Note01Icon size={24} />
                                                </div>
                                                <div className="recent-card-info">
                                                    <h4>{note.title || 'Untitled Note'}</h4>
                                                    <div className="recent-card-meta">
                                                        {notebook && <span className="meta-tag" style={{ backgroundColor: notebook.color + '20', color: notebook.color }}>{notebook.title}</span>}
                                                        <span className="meta-date">Edited recently</span>
                                                    </div>
                                                </div>
                                                <ArrowRight01Icon size={16} className="arrow-icon" />
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="stats-row">
                                    <div className="stat-pill">
                                        <div className="stat-value">{notes.length}</div>
                                        <div className="stat-lable">Notes</div>
                                    </div>
                                    <div className="stat-divider" />
                                    <div className="stat-pill">
                                        <div className="stat-value">{notebooks.length}</div>
                                        <div className="stat-lable">Notebooks</div>
                                    </div>
                                    <div className="stat-divider" />
                                    <div className="stat-pill">
                                        <div className="stat-value">{tasks.filter(t => t.completed).length}</div>
                                        <div className="stat-lable">Tasks Done</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {query.length > 0 && (
                        <div className="results-stack">
                            {searchResults.length > 0 ? (
                                searchResults.map(result => {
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
                                })
                            ) : (
                                query.length >= 2 && (
                                    <div className="search-feedback-state no-hits">
                                        <h3>No matches found</h3>
                                    </div>
                                )
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Focus;
