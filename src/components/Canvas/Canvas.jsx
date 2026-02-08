import React, { useRef, useEffect } from 'react';
import useCanvasStore from '../../store/canvasStore';
import DraggableBlock from './DraggableBlock';
import TextBlock from './TextBlock';
import DrawingBlock from './DrawingBlock';
import './Canvas.css';

const Canvas = () => {
    const { blocks, addBlock, setSelectedBlockId, selectedBlockId, deleteBlock } = useCanvasStore();
    const canvasRef = useRef(null);

    // Handle global key events (Delete, etc.)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Delete' || e.key === 'Backspace') {
                if (selectedBlockId && document.activeElement.tagName !== 'INPUT' && document.activeElement.contentEditable !== 'true') {
                    deleteBlock(selectedBlockId);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedBlockId, deleteBlock]);

    const handleDoubleClick = (e) => {
        if (e.target === canvasRef.current) {
            const rect = canvasRef.current.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            addBlock({
                type: 'text',
                x,
                y,
                width: 300,
                height: 100,
                content: null // Empty initial content
            });
        }
    };

    const handleBackgroundClick = (e) => {
        if (e.target === canvasRef.current) {
            setSelectedBlockId(null);
        }
    };

    return (
        <div
            className="canvas-board"
            ref={canvasRef}
            onDoubleClick={handleDoubleClick}
            onClick={handleBackgroundClick}
        >
            {blocks.map((block) => (
                <DraggableBlock key={block.id} block={block}>
                    {block.type === 'text' && (
                        <TextBlock
                            id={block.id}
                            initialContent={block.content}
                            isSelected={selectedBlockId === block.id}
                        />
                    )}
                    {block.type === 'drawing' && (
                        <DrawingBlock
                            id={block.id}
                            initialContent={block.content}
                            width={block.width}
                            height={block.height}
                            isSelected={selectedBlockId === block.id}
                        />
                    )}
                    {/* Image block placeholder */}
                    {block.type === 'image' && (
                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#eee' }}>
                            Image Placeholder
                        </div>
                    )}
                </DraggableBlock>
            ))}

            {/* Optional: Add button overlay or toolbar */}
            <div className="canvas-toolbar">
                <button onClick={() => addBlock({ type: 'text', x: 100, y: 100, width: 300, height: 100, zIndex: 100 })}>Add Text</button>
                <button onClick={() => addBlock({ type: 'drawing', x: 150, y: 150, width: 400, height: 300, zIndex: 100, content: { strokes: [] } })}>Add Drawing</button>
            </div>
        </div>
    );
};

export default Canvas;
