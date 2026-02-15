import React, { useState } from 'react';
import {
    Book02Icon,
    Add01Icon,
    MoreHorizontalIcon,
    Delete02Icon,
    PencilEdit01Icon,
    Note01Icon,
    ArrowRight01Icon,
    Search01Icon,
    Folder01Icon
} from 'hugeicons-react';
import './Notebooks.css';

const Notebooks = ({ notebooks, notes, onCreateNotebook, onDeleteNotebook, onUpdateNotebook, onNoteClick, onUpdateNote }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [editingNotebook, setEditingNotebook] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editColor, setEditColor] = useState('');

    const filteredNotebooks = notebooks.filter(nb =>
        nb.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleStartEdit = (nb) => {
        setEditingNotebook(nb.id);
        setEditTitle(nb.title);
        setEditColor(nb.color || '#3b82f6');
    };

    const handleSaveEdit = (id) => {
        if (editTitle.trim()) {
            onUpdateNotebook(id, { title: editTitle, color: editColor });
            setEditingNotebook(null);
        }
    };

    return (
        <div className="notebooks-page">
            <header className="notebooks-header">
                <div className="header-info">
                    <h1>Notebooks</h1>
                    <p>Manage your workspaces and organize your thoughts.</p>
                </div>
                <div className="header-actions">
                    <div className="search-bar">
                        <Search01Icon size={18} />
                        <input
                            type="text"
                            placeholder="Search notebooks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button className="create-nb-large-btn" onClick={onCreateNotebook}>
                        <Add01Icon size={20} />
                        <span>New Notebook</span>
                    </button>
                </div>
            </header>

            <div className="notebooks-grid">
                {filteredNotebooks.map(nb => {
                    const nbNotes = notes.filter(n => n.notebookId === nb.id && !n.trashed);
                    const isEditing = editingNotebook === nb.id;

                    return (
                        <div key={nb.id} className="notebook-card-premium">
                            <div className="card-header" style={{ borderLeftColor: nb.color }}>
                                {isEditing ? (
                                    <div className="edit-nb-form">
                                        <input
                                            type="text"
                                            value={editTitle}
                                            onChange={(e) => setEditTitle(e.target.value)}
                                            autoFocus
                                        />
                                        <div className="color-picker-mini">
                                            {['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'].map(c => (
                                                <button
                                                    key={c}
                                                    className={`color-dot ${editColor === c ? 'active' : ''}`}
                                                    style={{ backgroundColor: c }}
                                                    onClick={() => setEditColor(c)}
                                                />
                                            ))}
                                        </div>
                                        <div className="edit-actions">
                                            <button onClick={() => handleSaveEdit(nb.id)} className="save-btn">Save</button>
                                            <button onClick={() => setEditingNotebook(null)} className="cancel-btn">Cancel</button>
                                        </div>
                                    </div>
                                ) : (
                                    <>
                                        <div className="title-section">
                                            <Book02Icon size={24} style={{ color: nb.color }} />
                                            <h3>{nb.title}</h3>
                                        </div>
                                        <div className="card-actions">
                                            <button className="action-icon-btn" onClick={() => handleStartEdit(nb)} title="Edit">
                                                <PencilEdit01Icon size={16} />
                                            </button>
                                            <button className="action-icon-btn danger" onClick={(e) => onDeleteNotebook(nb.id, e)} title="Delete">
                                                <Delete02Icon size={16} />
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>

                            <div className="card-content">
                                <div className="stats">
                                    <span className="count">{nbNotes.length}</span>
                                    <span className="label">Notes attached</span>
                                </div>

                                <div className="notes-preview">
                                    {nbNotes.length > 0 ? (
                                        nbNotes.slice(0, 3).map(note => (
                                            <div key={note.id} className="mini-note-item" onClick={() => onNoteClick(note)}>
                                                <Note01Icon size={14} />
                                                <span>{note.title || 'Untitled'}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="empty-preview">No notes in this notebook yet.</p>
                                    )}
                                    {nbNotes.length > 3 && (
                                        <div className="more-notes">+{nbNotes.length - 3} more notes</div>
                                    )}
                                </div>
                            </div>

                            <div className="card-footer">
                                <button className="view-notebook-btn" onClick={() => onNoteClick(nbNotes[0] || { id: 'new', notebookId: nb.id, isNew: true })}>
                                    <span>{nbNotes.length > 0 ? 'Open Notebook' : 'Create first note'}</span>
                                    <ArrowRight01Icon size={16} />
                                </button>
                            </div>
                        </div>
                    );
                })}

                {filteredNotebooks.length === 0 && searchQuery && (
                    <div className="no-notebooks">
                        <Folder01Icon size={48} />
                        <p>No notebooks found matching "{searchQuery}"</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notebooks;
