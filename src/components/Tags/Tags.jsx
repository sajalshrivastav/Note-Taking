import React, { useState, useMemo } from 'react';
import {
    Tag01Icon,
    Note01Icon,
    Search01Icon
} from 'hugeicons-react';
import './Tags.css';

const Tags = ({ notes, onNoteClick }) => {
    const [selectedTag, setSelectedTag] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    // Extract unique tags
    const tags = useMemo(() => {
        const allTags = notes
            .filter(n => !n.trashed && n.tag)
            .map(n => n.tag);
        return [...new Set(allTags)];
    }, [notes]);

    // Filter notes based on selection and search
    const filteredNotes = useMemo(() => {
        return notes.filter(note => {
            if (note.trashed) return false;
            if (selectedTag && note.tag !== selectedTag) return false;
            if (searchQuery && !note.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
            return true;
        });
    }, [notes, selectedTag, searchQuery]);

    return (
        <div className="tags-page">
            <div className="tags-sidebar">
                <div className="tags-header">
                    <Tag01Icon size={20} className="header-icon" />
                    <h2>Tags</h2>
                </div>

                <div className="tags-list">
                    <button
                        className={`tag-item ${!selectedTag ? 'active' : ''}`}
                        onClick={() => setSelectedTag(null)}
                    >
                        <span className="tag-name">All Tags</span>
                        <span className="tag-count">{notes.filter(n => !n.trashed).length}</span>
                    </button>
                    {tags.map(tag => (
                        <button
                            key={tag}
                            className={`tag-item ${selectedTag === tag ? 'active' : ''}`}
                            onClick={() => setSelectedTag(tag)}
                        >
                            <span className="tag-name">#{tag}</span>
                            <span className="tag-count">
                                {notes.filter(n => !n.trashed && n.tag === tag).length}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="tags-content">
                <div className="tags-search-bar">
                    <Search01Icon size={18} />
                    <input
                        type="text"
                        placeholder={`Search in ${selectedTag || 'all tags'}...`}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="notes-grid">
                    {filteredNotes.length > 0 ? (
                        filteredNotes.map(note => (
                            <div key={note.id} className="note-card" onClick={() => onNoteClick(note)}>
                                <div className="note-card-header">
                                    <h3>{note.title || 'Untitled'}</h3>
                                    {note.tag && <span className="note-tag">#{note.tag}</span>}
                                </div>
                                <p className="note-preview">
                                    {(note.content || '').replace(/<[^>]*>/g, ' ').substring(0, 120)}...
                                </p>
                                <div className="note-footer">
                                    <span className="note-date">
                                        {new Date(parseInt(note.id)).toLocaleDateString()}
                                    </span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="empty-state">
                            <Note01Icon size={48} strokeWidth={1} style={{ opacity: 0.5 }} />
                            <p>No notes found in this tag.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Tags;
