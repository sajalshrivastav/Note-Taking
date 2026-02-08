import React, { useState, useMemo } from 'react';
import { Search01Icon, Note01Icon, Book02Icon, Calendar03Icon, File01Icon } from 'hugeicons-react';
import './Search.css';

const Search = ({ notes, notebooks, onNoteClick }) => {
    const [query, setQuery] = useState('');

    const searchResults = useMemo(() => {
        if (!query.trim() || query.length < 2) return [];

        const lowerQuery = query.toLowerCase();
        return notes.filter(note =>
            (note.title || '').toLowerCase().includes(lowerQuery) ||
            (note.content || '').toLowerCase().includes(lowerQuery)
        ).map(note => {
            // Create a snippet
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

            // Highlight the query in title and snippet
            return { ...note, snippet, displayTitle: note.title || 'Untitled' };
        });
    }, [notes, query]);

    const highlightText = (text, highlight) => {
        if (!highlight.trim()) return text;
        const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
        return (
            <span>
                {parts.map((part, i) =>
                    part.toLowerCase() === highlight.toLowerCase() ? (
                        <mark key={i} className="search-mark">{part}</mark>
                    ) : (
                        part
                    )
                )}
            </span>
        );
    };

    return (
        <div className="search-page">
            <div className="search-header-glass">
                <div className="search-container-inner">
                    <div className="search-box-premium">
                        <Search01Icon size={22} className="premium-search-icon" />
                        <input
                            type="text"
                            placeholder="Search anything in Onyx..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            autoFocus
                        />
                        {query && (
                            <button className="clear-search-btn" onClick={() => setQuery('')}>✕</button>
                        )}
                    </div>
                    <div className="search-stats">
                        {query.length >= 2 && (
                            <span>Found {searchResults.length} {searchResults.length === 1 ? 'result' : 'results'}</span>
                        )}
                    </div>
                </div>
            </div>

            <div className="search-results-viewport">
                {query.length > 0 && query.length < 2 && (
                    <div className="search-feedback-state prompt">
                        <div className="feedback-pulsar" />
                        <p>Keep typing to search across all notes...</p>
                    </div>
                )}

                {query.length === 0 && (
                    <div className="search-feedback-state empty-start">
                        <div className="ghost-icon-wrapper">
                            <File01Icon size={48} strokeWidth={1} />
                        </div>
                        <h3>Search Onyx</h3>
                        <p>Enter a title, keyword, or sentence to find your notes instantly.</p>
                    </div>
                )}

                {query.length >= 2 && searchResults.length === 0 && (
                    <div className="search-feedback-state no-hits">
                        <div className="ghost-icon-wrapper danger">
                            <Search01Icon size={48} strokeWidth={1} />
                        </div>
                        <h3>No matches found</h3>
                        <p>We couldn't find anything matching "<b>{query}</b>".</p>
                    </div>
                )}

                {searchResults.length > 0 && (
                    <div className="results-stack">
                        {searchResults.map(result => {
                            const notebook = notebooks.find(nb => nb.id === result.notebookId);
                            return (
                                <div key={result.id} className="search-result-row" onClick={() => onNoteClick(result)}>
                                    <div className="result-icon-box">
                                        <Note01Icon size={20} />
                                    </div>
                                    <div className="result-content-box">
                                        <div className="result-top-line">
                                            <h4 className="result-title">{highlightText(result.displayTitle, query)}</h4>
                                            {notebook && (
                                                <div className="result-notebook-tag">
                                                    <Book02Icon size={12} color={notebook.color} />
                                                    <span>{notebook.title}</span>
                                                </div>
                                            )}
                                        </div>
                                        <p className="result-body-snippet">
                                            {highlightText(result.snippet, query)}
                                        </p>
                                    </div>
                                    <div className="result-action-hint">
                                        <kbd>Jump to note</kbd>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Search;
