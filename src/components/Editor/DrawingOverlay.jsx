import React, { useRef, useEffect, useState } from 'react';

const DrawingOverlay = ({ isDrawingMode, initialStrokes, onSave }) => {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [strokes, setStrokes] = useState(initialStrokes || []);
    const [currentStroke, setCurrentStroke] = useState([]);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    // Handle resizing to match parent editor size
    useEffect(() => {
        if (!containerRef.current) return;

        const updateSize = () => {
            const { offsetWidth, offsetHeight } = containerRef.current;
            setDimensions({ width: offsetWidth, height: offsetHeight });
        };

        updateSize();

        const ResizeObserver = window.ResizeObserver;
        if (ResizeObserver) {
            // ResizeObserver needs to observe the parent of the absolute overlay
            // Ideally observe the `editor-content-wrapper` or document body height
            // But observing container itself while absolute: 100% works if parent changes.
            // But parent (Editor wrapper) changes height on content change.
            const observer = new ResizeObserver(updateSize);
            // We observe the parent element if possible, or just the container.
            if (containerRef.current.parentElement) {
                observer.observe(containerRef.current.parentElement);
            }
            return () => observer.disconnect();
        } else {
            window.addEventListener('resize', updateSize);
            return () => window.removeEventListener('resize', updateSize);
        }
    }, []);

    // Also update strokes if initialStrokes changes externally (e.g. loading note)
    useEffect(() => {
        if (initialStrokes) {
            setStrokes(initialStrokes);
        }
    }, [initialStrokes]);

    // Draw function
    const draw = (ctx, strokesToDraw) => {
        ctx.clearRect(0, 0, dimensions.width, dimensions.height);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        strokesToDraw.forEach(stroke => {
            if (!stroke.points || stroke.points.length < 2) return;
            ctx.beginPath();
            ctx.lineWidth = stroke.size || 3;
            ctx.strokeStyle = stroke.color || '#ef4444'; // Red pen
            ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
            for (let i = 1; i < stroke.points.length; i++) {
                ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
            }
            ctx.stroke();
        });
    };

    // Render loop
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || dimensions.width === 0) return;

        const ratio = window.devicePixelRatio || 1;
        canvas.width = dimensions.width * ratio;
        canvas.height = dimensions.height * ratio;
        canvas.style.width = `${dimensions.width}px`;
        canvas.style.height = `${dimensions.height}px`;

        const ctx = canvas.getContext('2d');
        ctx.scale(ratio, ratio);

        const allStrokes = [...strokes];
        if (currentStroke.length > 0) {
            allStrokes.push({ points: currentStroke, color: '#ef4444', size: 3 });
        }
        draw(ctx, allStrokes);

    }, [strokes, currentStroke, dimensions]);

    const handlePointerDown = (e) => {
        if (!isDrawingMode) return;
        // e.preventDefault(); // Might break scrolling if not careful, but required for drawing
        // Only prevent default if we are in drawing mode to stop text selection/scrolling
        e.stopPropagation();

        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        setIsDrawing(true);
        setCurrentStroke([{ x, y }]);
    };

    const handlePointerMove = (e) => {
        if (!isDrawingMode || !isDrawing) return;

        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        setCurrentStroke(prev => [...prev, { x, y }]);
    };

    const handlePointerUp = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
        if (currentStroke.length > 1) {
            const newStrokes = [...strokes, { points: currentStroke, color: '#ef4444', size: 3 }];
            setStrokes(newStrokes);
            onSave(newStrokes);
        }
        setCurrentStroke([]);
    };

    return (
        <div
            ref={containerRef}
            style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                pointerEvents: 'none',
                zIndex: 5
            }}
        >
            <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                style={{
                    display: 'block',
                    touchAction: 'none',
                    pointerEvents: isDrawingMode ? 'auto' : 'none',
                    cursor: isDrawingMode ? 'crosshair' : 'default'
                }}
            />
        </div>
    );
};

export default DrawingOverlay;
