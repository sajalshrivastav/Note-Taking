import React from 'react';
import {
    Add01Icon,
    Note01Icon,
    StarIcon,
    Clock01Icon,
    Ticket01Icon,
    MoreHorizontalIcon,
    Delete02Icon
} from 'hugeicons-react';
import './Dashboard.css';

const Dashboard = ({ notes, title, onCreateNote, onNoteClick, onDeleteNote }) => {
    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <div className="header-left">
                    <h1>{title || 'Overview'}</h1>
                    <p>You have {notes.length} notes in your onyx library.</p>
                </div>
                <button className="create-note-btn" onClick={onCreateNote}>
                    <Add01Icon size={18} />
                    <span>New Note</span>
                </button>
            </header>

            <div className="dashboard-content">
                <table className="notes-table">
                    <thead>
                        <tr>
                            <th className="th-star"></th>
                            <th className="th-title">TITLE</th>
                            <th className="th-tags">TAGS</th>
                            <th className="th-date">LAST EDITED</th>
                            <th className="th-actions"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {notes.map((note) => (
                            <tr key={note.id} className="note-row" onClick={() => onNoteClick(note)}>
                                <td className="td-star">
                                    <button className="row-star-btn" onClick={(e) => {
                                        e.stopPropagation();
                                        // TODO: Toggle favorite
                                    }}>
                                        <StarIcon size={14} variant={note.favorite ? "solid" : "stroke"} />
                                    </button>
                                </td>
                                <td className="td-title">
                                    <div className="title-cell">
                                        <Note01Icon size={16} color="var(--text-muted)" />
                                        <span className="note-title-text">{note.title || 'Untitled Note'}</span>
                                        {note.content && (
                                            <span className="note-preview-text">
                                                {note.content.replace(/<[^>]*>/g, '').substring(0, 40)}...
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="td-tags">
                                    <div className="tags-container">
                                        {(note.tags || ['#New']).map(tag => (
                                            <span key={tag} className="table-tag">
                                                <Ticket01Icon size={10} />
                                                {tag.replace('#', '')}
                                            </span>
                                        ))}
                                    </div>
                                </td>
                                <td className="td-date">
                                    <div className="date-cell">
                                        <Clock01Icon size={14} />
                                        <span>2m ago</span>
                                    </div>
                                </td>
                                <td className="td-actions">
                                    <button
                                        className="row-action-btn delete-btn"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onDeleteNote(note.id);
                                        }}
                                        title="Move to Trash"
                                    >
                                        <Delete02Icon size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {notes.length === 0 && (
                    <div className="empty-state">
                        <div className="empty-icon">
                            <Note01Icon size={48} strokeWidth={1} />
                        </div>
                        <h3>No notes yet</h3>
                        <p>Create your first note to get started with Onyx.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
