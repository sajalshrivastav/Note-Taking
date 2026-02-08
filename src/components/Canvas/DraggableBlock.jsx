import React, { useRef, useState, useEffect } from 'react';
import Draggable from 'react-draggable';
import { ResizableBox } from 'react-resizable';
import 'react-resizable/css/styles.css'; // Add this if missing
import useCanvasStore from '../../store/canvasStore';
import { X, CornerRightDown } from 'lucide-react'; // Example icons

const DraggableBlock = ({ block, children }) => {
    // Optimization: Select specific state to prevent re-renders of all blocks on selection change
    const updateBlock = useCanvasStore(state => state.updateBlock);
    const setSelectedBlockId = useCanvasStore(state => state.setSelectedBlockId);
    const bringToFront = useCanvasStore(state => state.bringToFront);
    const deleteBlock = useCanvasStore(state => state.deleteBlock);
    const isSelected = useCanvasStore(state => state.selectedBlockId === block.id);

    // Use internal state for smooth dragging experience
    const [position, setPosition] = useState({ x: block.x, y: block.y });
    const [dimensions, setDimensions] = useState({ width: block.width, height: block.height });
    const nodeRef = useRef(null);

    // Sync if block prop changes externally (e.g. undo/redo)
    useEffect(() => {
        setPosition({ x: block.x, y: block.y });
        setDimensions({ width: block.width, height: block.height });
    }, [block.x, block.y, block.width, block.height]);

    const handleStart = () => {
        setSelectedBlockId(block.id);
        bringToFront(block.id);
    };

    const handleStop = (e, data) => {
        updateBlock(block.id, { x: data.x, y: data.y });
        setPosition({ x: data.x, y: data.y });
    };

    const handleResizeStop = (e, { size }) => {
        updateBlock(block.id, { width: size.width, height: size.height });
        setDimensions(size);
    };

    return (
        <Draggable
            position={position}
            onStart={handleStart}
            onStop={handleStop}
            bounds="parent"
            handle=".drag-handle"
            nodeRef={nodeRef}
        >
            <div
                ref={nodeRef}
                className={`canvas-block-wrapper ${isSelected ? 'selected' : ''}`}
                style={{ zIndex: block.zIndex, position: 'absolute', pointerEvents: 'auto' }}
                onClick={(e) => {
                    e.stopPropagation();
                    setSelectedBlockId(block.id);
                }}
            >
                <ResizableBox
                    width={dimensions.width}
                    height={dimensions.height}
                    onResizeStop={handleResizeStop}
                    resizeHandles={['se']}
                    handle={
                        <span className="react-resizable-handle react-resizable-handle-se" />
                    }
                    minConstraints={[100, 50]}
                >
                    <div className="block-content-container" style={{ width: '100%', height: '100%' }}>
                        {/* Header/Handle for dragging */}
                        {isSelected && (
                            <div className="block-header drag-handle">
                                <div className="drag-indicator">⋮⋮</div>
                                <button className="delete-btn" onClick={() => deleteBlock(block.id)}>
                                    <X size={14} />
                                </button>
                            </div>
                        )}

                        {/* Actual Block Content */}
                        <div className="block-inner-content">
                            {children}
                        </div>
                    </div>
                </ResizableBox>
            </div>
        </Draggable>
    );
};

export default React.memo(DraggableBlock, (prevProps, nextProps) => {
    // Custom comparison to prevent re-renders of non-selected blocks when other blocks change
    // We only re-render if:
    // 1. The block's own data changed (x, y, w, h, zIndex, content)
    // 2. The selection state of THIS block changed

    // Check if selection changed for this specific block
    const wasSelected = prevProps.block.id === useCanvasStore.getState().selectedBlockId;
    const isSelected = nextProps.block.id === useCanvasStore.getState().selectedBlockId; // Access store directly or pass as prop?
    // DraggableBlock reads selectedBlockId from store via hook.
    // React.memo only compares PROPS.
    // If DraggableBlock uses `useCanvasStore()` inside, it submits to ALL store updates by default unless using selectors.

    // Correct approach using selectors inside component:
    // The component subscribes to the store. `React.memo` stops parent re-renders from propagating.
    // But if store updates, the component re-renders anyway.
    // So React.memo is useful if Parent (Canvas) re-renders due to list change.

    return prevProps.block === nextProps.block;
});
