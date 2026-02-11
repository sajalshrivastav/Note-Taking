import React, { useState, useRef } from 'react';
import Draggable from 'react-draggable';
import { ResizableBox } from 'react-resizable';
import { X, Maximize2, Minimize2, GripHorizontal, Youtube } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const FloatingYouTube = ({ url, onClose }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const [size, setSize] = useState({ width: 480, height: 270 });
    const nodeRef = useRef(null);

    const getEmbedUrl = (link) => {
        try {
            const urlObj = new URL(link);
            let videoId = '';

            // Handle Playlist
            if (urlObj.searchParams.has('list')) {
                const listId = urlObj.searchParams.get('list');
                return `https://www.youtube.com/embed/videoseries?list=${listId}`;
            }

            // Handle Single Video
            if (urlObj.hostname === 'youtu.be') {
                videoId = urlObj.pathname.slice(1);
            } else {
                videoId = urlObj.searchParams.get('v');
            }

            return `https://www.youtube.com/embed/${videoId}`;
        } catch (e) {
            return null;
        }
    };

    const embedUrl = getEmbedUrl(url);

    if (!embedUrl) return null;

    return (
        <Draggable handle=".yt-drag-handle" nodeRef={nodeRef} bounds="parent">
            <div
                ref={nodeRef}
                style={{
                    position: 'fixed',
                    bottom: '80px',
                    right: '40px',
                    zIndex: 9999,
                }}
            >
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="floating-yt-container"
                    style={{
                        background: '#1a1a1a',
                        borderRadius: '12px',
                        overflow: 'hidden',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                        border: '1px solid rgba(255,255,255,0.1)',
                    }}
                >
                    <div className="yt-drag-handle" style={{
                        padding: '8px 12px',
                        background: '#222',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'grab',
                        borderBottom: '1px solid rgba(255,255,255,0.05)'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <GripHorizontal size={14} color="#666" />
                            <Youtube size={14} color="#ff0000" />
                            <span style={{ fontSize: '11px', color: '#999', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em' }}>YouTube Player</span>
                        </div>
                        <div style={{ display: 'flex', gap: '4px' }}>
                            <button
                                onClick={() => setIsExpanded(!isExpanded)}
                                style={{ background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', padding: '4px' }}
                            >
                                {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                            </button>
                            <button
                                onClick={onClose}
                                style={{ background: 'transparent', border: 'none', color: '#999', cursor: 'pointer', padding: '4px' }}
                            >
                                <X size={14} />
                            </button>
                        </div>
                    </div>

                    <AnimatePresence>
                        {isExpanded && (
                            <motion.div
                                initial={{ height: 0 }}
                                animate={{ height: 'auto' }}
                                exit={{ height: 0 }}
                                style={{ width: '100%', overflow: 'hidden' }}
                            >
                                <ResizableBox
                                    width={size.width}
                                    height={size.height}
                                    minConstraints={[320, 180]}
                                    maxConstraints={[1280, 720]}
                                    onResizeStop={(e, data) => setSize({ width: data.size.width, height: data.size.height })}
                                    lockAspectRatio={true}
                                >
                                    <iframe
                                        width="100%"
                                        height="100%"
                                        src={embedUrl}
                                        title="YouTube video player"
                                        frameBorder="0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        allowFullScreen
                                        style={{ display: 'block' }}
                                    ></iframe>
                                </ResizableBox>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </Draggable>
    );
};

export default FloatingYouTube;
