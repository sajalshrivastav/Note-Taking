import React from 'react';
import { Add01Icon, Clock01Icon, StarIcon } from 'hugeicons-react';
import './Dashboard.css';

const Dashboard = ({ notes, onNoteClick, onCreateNote }) => {
    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                <h1>Overview</h1>
                <p>You have {notes.length} notes in your onyx library.</p>
            </header>

            <div className="bento-grid">
                <div className="glass-card add-note-card" onClick={onCreateNote}>
                    <div className="logo-icon" style={{ width: 32, height: 32 }}>
                        <Add01Icon size={20} />
                    </div>
                    <p style={{ fontSize: '0.85rem', marginTop: '8px' }}>New Note</p>
                </div>

                {notes.map((note, index) => (
                    <div
                        key={note.id}
                        className={`note-card ${index === 0 && notes.length > 1 ? 'note-card-large' : ''}`}
                        onClick={() => onNoteClick(note)}
                    >
                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                                <Clock01Icon size={14} color="var(--text-muted)" />
                                {note.pinned && <StarIcon size={14} variant="solid" color="var(--accent-color)" />}
                            </div>
                            <h3>{note.title || 'Untitled Note'}</h3>
                            <p>{note.content.replace(/<[^>]*>/g, '')}</p>
                        </div>

                        <div className="note-card-footer">
                            <span className="tag-badge">#{note.tag || 'Ideas'}</span>
                            <span>2m ago</span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Dashboard;
