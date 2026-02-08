import React, { useState } from 'react';
import {
    Delete02Icon,
    RefreshIcon,
    AlertCircleIcon
} from 'hugeicons-react';
import './Trash.css';
import Modal from '../UI/Modal';

const Trash = ({ notes, onDeleteForever, onRestore }) => {
    const [confirmModal, setConfirmModal] = useState({ isOpen: false, noteId: null });

    // Filter only trashed notes
    const trashedNotes = notes.filter(note => note.trashed);

    const handleDeleteClick = (noteId) => {
        setConfirmModal({ isOpen: true, noteId });
    };

    const confirmDelete = () => {
        if (confirmModal.noteId) {
            onDeleteForever(confirmModal.noteId);
            setConfirmModal({ isOpen: false, noteId: null });
        }
    };

    return (
        <div className="trash-page">
            <header className="trash-header">
                <div className="header-title">
                    <Delete02Icon size={24} className="folder-icon" />
                    <h1>Trash</h1>
                </div>
                <p className="trash-subtitle">Items in trash are deleted permanently after 30 days.</p>
            </header>

            <div className="trash-content">
                {trashedNotes.length > 0 ? (
                    <div className="trash-grid">
                        {trashedNotes.map(note => (
                            <div key={note.id} className="trash-card">
                                <div className="trash-card-content">
                                    <h3>{note.title || 'Untitled'}</h3>
                                    <p className="trash-snippet">
                                        {note.content.replace(/<[^>]*>/g, '').substring(0, 100)}...
                                    </p>
                                    <span className="deleted-date">Deleted just now</span>
                                </div>
                                <div className="trash-actions">
                                    <button
                                        className="action-btn restore"
                                        onClick={() => onRestore(note.id)}
                                        title="Restore Note"
                                    >
                                        <RefreshIcon size={16} />
                                        Restore
                                    </button>
                                    <button
                                        className="action-btn delete"
                                        onClick={() => handleDeleteClick(note.id)}
                                        title="Delete Permanently"
                                    >
                                        <Delete02Icon size={16} />
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <Delete02Icon size={48} strokeWidth={1} />
                        <p>Trash is empty</p>
                    </div>
                )}
            </div>

            <Modal
                isOpen={confirmModal.isOpen}
                onCancel={() => setConfirmModal({ isOpen: false, noteId: null })}
                title="Permanently Delete Note?"
                icon={<AlertCircleIcon size={24} color="#ef4444" />}
                footer={
                    <>
                        <button className="modal-btn-secondary" onClick={() => setConfirmModal({ isOpen: false, noteId: null })}>Cancel</button>
                        <button className="modal-btn-primary danger" onClick={confirmDelete}>Delete Forever</button>
                    </>
                }
            >
                <p>This action cannot be undone.</p>
            </Modal>
        </div>
    );
};

export default Trash;
