import React, { useEffect } from 'react';
import {
    Cancel01Icon
} from 'hugeicons-react';
import './Modal.css';

/**
 * Highly versatile Modal supporting "content projection" via children.
 */
const Modal = ({
    isOpen,
    onCancel,
    title,
    icon,
    children,
    footer,
    maxWidth = '450px'
}) => {
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape' && isOpen) onCancel();
        };
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, onCancel]);

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onCancel}>
            <div
                className="modal-content animate-in"
                style={{ maxWidth }}
                onClick={e => e.stopPropagation()}
            >
                {(title || icon) && (
                    <div className="modal-header">
                        <div className="modal-title-row">
                            {icon}
                            <h3>{title}</h3>
                        </div>
                        <button className="modal-close" onClick={onCancel}>
                            <Cancel01Icon size={18} />
                        </button>
                    </div>
                )}

                <div className="modal-body">
                    {children}
                </div>

                {footer && (
                    <div className="modal-footer">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Modal;
