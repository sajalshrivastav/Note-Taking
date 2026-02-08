import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper } from '@tiptap/react';
import React, { useState, useRef, useEffect } from 'react';
import {
    TextAlignLeftIcon,
    TextAlignCenterIcon,
    TextAlignRightIcon,
    Delete02Icon
} from 'hugeicons-react';

const ImageNodeView = (props) => {
    const { node, updateAttributes, selected, deleteNode } = props;
    const [resizing, setResizing] = useState(false);
    const [width, setWidth] = useState(node.attrs.width || '100%');
    const imgRef = useRef(null);
    const containerRef = useRef(null);

    const onMouseDown = (event) => {
        event.preventDefault();
        setResizing(true);

        const startX = event.clientX;
        const startWidth = imgRef.current.clientWidth;

        const onMouseMove = (moveEvent) => {
            const currentX = moveEvent.clientX;
            const diffX = currentX - startX;
            const newWidth = Math.max(startWidth + diffX, 100);
            setWidth(`${newWidth}px`);
        };

        const onMouseUp = () => {
            setResizing(false);
            updateAttributes({ width: width });
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };

    const handleAlignment = (align) => {
        updateAttributes({ align });
    };

    const handleDelete = (e) => {
        e.preventDefault();
        e.stopPropagation();
        deleteNode();
    };

    return (
        <NodeViewWrapper
            className={`resizable-image-container align-${node.attrs.align || 'center'} ${selected ? 'is-selected' : ''}`}
            style={{ width: '100%', display: 'flex', justifyContent: node.attrs.align === 'left' ? 'flex-start' : node.attrs.align === 'right' ? 'flex-end' : 'center' }}
        >
            <div
                ref={containerRef}
                style={{ position: 'relative', display: 'inline-block', width: width, maxWidth: '100%' }}
                className="image-resizer-wrapper"
            >
                <img
                    ref={imgRef}
                    src={node.attrs.src}
                    alt={node.attrs.alt}
                    style={{
                        width: '100%',
                        height: 'auto',
                        display: 'block',
                        borderRadius: '8px',
                        border: selected ? '2px solid var(--accent-color)' : '1px solid rgba(255,255,255,0.1)'
                    }}
                />

                {selected && (
                    <>
                        <div
                            className="resize-handle"
                            onMouseDown={onMouseDown}
                            style={{
                                position: 'absolute',
                                right: '-5px',
                                bottom: '-5px',
                                width: '12px',
                                height: '12px',
                                background: 'var(--accent-color)',
                                borderRadius: '50%',
                                cursor: 'nwse-resize',
                                zIndex: 10
                            }}
                        />
                        <div className="image-controls">
                            <button onClick={() => handleAlignment('left')} className={node.attrs.align === 'left' ? 'active' : ''} title="Align Left">
                                <TextAlignLeftIcon size={16} />
                            </button>
                            <button onClick={() => handleAlignment('center')} className={node.attrs.align === 'center' ? 'active' : ''} title="Align Center">
                                <TextAlignCenterIcon size={16} />
                            </button>
                            <button onClick={() => handleAlignment('right')} className={node.attrs.align === 'right' ? 'active' : ''} title="Align Right">
                                <TextAlignRightIcon size={16} />
                            </button>
                            <div className="control-divider" />
                            <button onClick={handleDelete} className="delete-btn" title="Delete Image">
                                <Delete02Icon size={16} />
                            </button>
                        </div>
                    </>
                )}
            </div>
        </NodeViewWrapper>
    );
};

export const ResizableImage = Node.create({
    name: 'resizableImage',
    group: 'block',
    draggable: true,
    addAttributes() {
        return {
            src: { default: null },
            alt: { default: null },
            width: { default: '100%' },
            align: { default: 'center' }, // center, left, right
        };
    },
    parseHTML() {
        return [{ tag: 'img[src]' }];
    },
    renderHTML({ HTMLAttributes }) {
        return ['img', mergeAttributes(HTMLAttributes)];
    },
    addNodeView() {
        return ReactNodeViewRenderer(ImageNodeView);
    },
});
