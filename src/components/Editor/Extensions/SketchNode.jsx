import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper } from '@tiptap/react';
import React, { useCallback, useState, useRef, useEffect } from 'react';
import { Tldraw } from 'tldraw';
import 'tldraw/tldraw.css';
import { Delete02Icon, PaintBrush01Icon } from 'hugeicons-react';

const SketchComponent = (props) => {
    const { node, updateAttributes, deleteNode, selected } = props;
    const [isLocked, setIsLocked] = useState(false); // Default to unlocked
    const editorRef = useRef(null);
    const isUpdatingRef = useRef(false);

    const handleMount = useCallback((editor) => {
        editorRef.current = editor;

        // Remove the preference update that caused the crash
        // and just use theme-aware Tldraw defaults

        if (node.attrs.data) {
            try {
                const snapshot = JSON.parse(node.attrs.data);
                isUpdatingRef.current = true;
                editor.loadSnapshot(snapshot);
                isUpdatingRef.current = false;
            } catch (e) {
                console.error('Failed to load sketch data', e);
            }
        }

        const dispose = editor.store.listen(() => {
            if (isUpdatingRef.current) return;
            const snapshot = editor.getSnapshot();
            updateAttributes({ data: JSON.stringify(snapshot) });
        }, { source: 'user', scope: 'document' });

        return () => {
            dispose();
            editorRef.current = null;
        };
    }, [updateAttributes]);

    return (
        <NodeViewWrapper
            className={`sketch-node-wrapper ${selected ? 'is-selected' : ''}`}
            contentEditable={false}
        >
            <div
                className="sketch-container"
                style={{
                    height: node.attrs.height || '450px',
                    width: '100%',
                    position: 'relative',
                    border: '1px solid rgba(255,255,255,0.05)',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    background: 'transparent',
                    zIndex: 1
                }}
            >
                <div style={{ position: 'absolute', inset: 0 }}>
                    <Tldraw
                        onMount={handleMount}
                        autoFocus={selected}
                    />
                </div>

                {selected && (
                    <div className="sketch-controls">
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                deleteNode();
                            }}
                            className="delete-btn"
                            title="Delete Sketch"
                        >
                            <Delete02Icon size={16} />
                        </button>
                    </div>
                )}
            </div>
        </NodeViewWrapper>
    );
};

export const SketchNode = Node.create({
    name: 'sketch',
    group: 'block',
    atom: true,
    draggable: true,
    selectable: true,

    addAttributes() {
        return {
            id: {
                default: () => Math.random().toString(36).substring(7),
            },
            data: {
                default: null,
            },
            height: {
                default: '450px',
            },
        };
    },

    parseHTML() {
        return [{ tag: 'div[data-type="sketch"]' }];
    },

    renderHTML({ HTMLAttributes }) {
        return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'sketch' })];
    },

    addNodeView() {
        return ReactNodeViewRenderer(SketchComponent);
    },
});
