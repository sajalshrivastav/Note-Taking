import React, { useEffect } from 'react';
import {
    AlertCircleIcon,
    CheckCircleIcon,
    InformationCircleIcon,
    Cancel01Icon
} from 'hugeicons-react';
import './Modal.css';

const Modal = ({
    isOpen,
    title,
    message,
    type = 'info', // info, danger, success
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    onConfirm,
    onCancel
}) => {
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') onCancel();
        };
        if (isOpen) document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, onCancel]);

    if (!isOpen) return null;

    const getIcon = () => {
        switch (type) {
            case 'danger': return <AlertCircleIcon size={24} color="#ef4444" />;
            case 'success': return <CheckCircleIcon size={24} color="#10b981" />;
            default: return <InformationCircleIcon size={24} color="#3b82f6" />;
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content animate-in">
                <div className="modal-header">
                    <div className="modal-title-row">
                        {getIcon()}
                        <h3>{title}</h3>
                    </div>
                    <button className="modal-close" onClick={onCancel}>
                        <Cancel01Icon size={18} />
                    </button>
                </div>

                <div className="modal-body">
                    <p>{message}</p>
                </div>

                <div className="modal-footer">
                    <button className="modal-btn-secondary" onClick={onCancel}>
                        {cancelLabel}
                    </button>
                    <button
                        className={`modal-btn-primary ${type === 'danger' ? 'danger' : ''}`}
                        onClick={onConfirm}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Modal;
