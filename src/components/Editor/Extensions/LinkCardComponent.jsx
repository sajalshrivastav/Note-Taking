import React, { useState, useEffect } from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import { Link01Icon, Copy01Icon, Delete02Icon, Video01Icon } from 'hugeicons-react';
import './LinkCard.css';

const LinkCardComponent = (props) => {
    const { node, deleteNode } = props;
    const url = node.attrs.href;
    const [isYouTube, setIsYouTube] = useState(false);
    const [videoId, setVideoId] = useState('');

    // Extract YouTube video ID
    const getYouTubeId = (url) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    // Check if URL is YouTube and extract ID
    useEffect(() => {
        const id = getYouTubeId(url);
        if (id) {
            setIsYouTube(true);
            setVideoId(id);
        }
    }, [url]);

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

    // Render YouTube embed
    if (isYouTube && videoId) {
        return (
            <NodeViewWrapper className="link-card-wrapper">
                <div className="link-card youtube-embed" contentEditable={false}>
                    <div className="youtube-container">
                        <iframe
                            src={`https://www.youtube.com/embed/${videoId}`}
                            title="YouTube video player"
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        ></iframe>
                    </div>
                    <div className="link-card-footer">
                        <div className="link-info-compact">
                            <Video01Icon size={16} color="#ff0000" variant="solid" />
                            <a href={url} target="_blank" rel="noopener noreferrer" className="link-url-compact">
                                {url}
                            </a>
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
                </div>
            </NodeViewWrapper>
        );
    }

    // Render regular link card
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
