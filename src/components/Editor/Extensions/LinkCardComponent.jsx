import React from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { Link01Icon, Copy01Icon, Delete02Icon } from 'hugeicons-react';
import './LinkCard.css';

const LinkCardComponent = (props) => {
    const { node, deleteNode } = props;
    const url = node.attrs.href;

    // Simple helper to extract domain
    const getDomain = (href) => {
        try {
            return new URL(href).hostname;
        } catch {
            return href;
        }
    };

    const domain = getDomain(url);
    const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;

    const copyToClipboard = () => {
        navigator.clipboard.writeText(url);
    };

    return (
        <NodeViewWrapper className="link-card-wrapper">
            <div className="link-card" contentEditable={false}>
                <div className="link-card-left">
                    <div className="link-favicon">
                        <img
                            src={faviconUrl}
                            alt="icon"
                            onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block' }}
                        />
                        <Link01Icon size={20} style={{ display: 'none' }} />
                    </div>
                    <div className="link-info">
                        <div className="link-title">{domain}</div>
                        <a href={url} target="_blank" rel="noopener noreferrer" className="link-url">
                            {url}
                        </a>
                    </div>
                </div>
                <div className="link-actions">
                    <button onClick={copyToClipboard} title="Copy Link">
                        <Copy01Icon size={16} />
                    </button>
                    <button onClick={deleteNode} title="Remove">
                        <Delete02Icon size={16} />
                    </button>
                </div>
            </div>
        </NodeViewWrapper>
    );
};

export default LinkCardComponent;
