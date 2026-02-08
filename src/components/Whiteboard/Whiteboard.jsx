import React, { useRef } from 'react';
import { Tldraw } from 'tldraw';
import 'tldraw/tldraw.css';
import './Whiteboard.css';

const Whiteboard = () => {
    const drawingEditorRef = useRef(null);

    return (
        <div className="whiteboard-page">
            <header className="whiteboard-header">
                <div className="header-left">
                    <h1>Whiteboard</h1>
                    <p>Infinite canvas for sketches, brain-mapping and diagrams.</p>
                </div>
            </header>

            <div className="whiteboard-canvas-container">
                <Tldraw
                    persistenceKey="onyx-global-whiteboard"
                    inferDarkMode={true}
                    onMount={(editor) => {
                        drawingEditorRef.current = editor;
                        try {
                            editor.user.updateUserPreferences({ isDarkMode: true });
                        } catch (e) {
                            // Ignore validation errors
                        }
                    }}
                />
            </div>
        </div>
    );
};

export default Whiteboard;
