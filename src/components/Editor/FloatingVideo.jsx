import React, { useState, useRef, useEffect } from 'react';
import Draggable from 'react-draggable';
import { ResizableBox } from 'react-resizable';
import { X, Maximize2, Minimize2, GripHorizontal, Video, Zap, FastForward, Play, Pause, ChevronRight, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './FloatingVideo.css';

const FloatingVideo = ({ src, title, onClose }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const [playbackRate, setPlaybackRate] = useState(1);
    const [isPlaying, setIsPlaying] = useState(true);
    const [showControls, setShowControls] = useState(false);
    const [size, setSize] = useState({ width: 480, height: 270 });
    const videoRef = useRef(null);
    const nodeRef = useRef(null);

    const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.playbackRate = playbackRate;
        }
    }, [playbackRate]);

    const handlePlayPause = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const changeRate = (delta) => {
        const currentIndex = playbackRates.indexOf(playbackRate);
        const nextIndex = Math.min(Math.max(currentIndex + delta, 0), playbackRates.length - 1);
        setPlaybackRate(playbackRates[nextIndex]);
    };

    if (!src) return null;

    return (
        <Draggable handle=".video-drag-handle" nodeRef={nodeRef} bounds="parent">
            <div
                ref={nodeRef}
                className="floating-video-wrapper"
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
                    className="floating-video-container"
                >
                    <div className="video-drag-handle">
                        <div className="handle-left">
                            <GripHorizontal size={14} color="#666" />
                            <Video size={14} color="var(--accent-color)" />
                            <span className="video-title">{title || 'Local Lecture'}</span>
                        </div>
                        <div className="handle-actions">
                            <div className="playback-badge">
                                <Zap size={10} />
                                {playbackRate}x
                            </div>
                            <button onClick={() => setIsExpanded(!isExpanded)} className="action-btn">
                                {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                            </button>
                            <button onClick={onClose} className="action-btn close">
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
                                className="video-content"
                                onMouseEnter={() => setShowControls(true)}
                                onMouseLeave={() => setShowControls(false)}
                            >
                                <ResizableBox
                                    width={size.width}
                                    height={size.height}
                                    minConstraints={[320, 180]}
                                    maxConstraints={[1280, 720]}
                                    onResizeStop={(e, data) => setSize({ width: data.size.width, height: data.size.height })}
                                    lockAspectRatio={true}
                                >
                                    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
                                        <video
                                            ref={videoRef}
                                            src={src}
                                            autoPlay
                                            className="main-video-player"
                                            onClick={handlePlayPause}
                                            onPlay={() => setIsPlaying(true)}
                                            onPause={() => setIsPlaying(false)}
                                        />

                                        <AnimatePresence>
                                            {showControls && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: 10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: 10 }}
                                                    className="video-custom-controls"
                                                >
                                                    <div className="controls-row">
                                                        <button onClick={handlePlayPause} className="control-icon-btn">
                                                            {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
                                                        </button>

                                                        <div className="playback-controls">
                                                            <button onClick={() => changeRate(-1)} className="control-icon-btn">
                                                                <ChevronLeft size={18} />
                                                            </button>
                                                            <span className="rate-display">{playbackRate}x</span>
                                                            <button onClick={() => changeRate(1)} className="control-icon-btn">
                                                                <ChevronRight size={18} />
                                                            </button>
                                                        </div>

                                                        <div className="skip-controls">
                                                            <button onClick={() => videoRef.current.currentTime -= 10} className="skip-btn">-10s</button>
                                                            <button onClick={() => videoRef.current.currentTime += 10} className="skip-btn">+10s</button>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </ResizableBox>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </Draggable>
    );
};

export default FloatingVideo;
