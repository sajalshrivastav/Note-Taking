import React, { useRef, useEffect, useState } from 'react';

const DrawingOverlay = ({
    isDrawingMode,
    initialStrokes,
    onSave,
    currentColor = '#ef4444',
    currentSize = 3,
    currentTool = 'pen'
}) => {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [strokes, setStrokes] = useState(initialStrokes || []);
    const [currentStroke, setCurrentStroke] = useState([]);
    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    useEffect(() => {
        if (!containerRef.current) return;

        const updateSize = () => {
            const { offsetWidth, offsetHeight } = containerRef.current;
            setDimensions({ width: offsetWidth, height: offsetHeight });
        };

        updateSize();

        const ResizeObserver = window.ResizeObserver;
        if (ResizeObserver) {
            const observer = new ResizeObserver(updateSize);
            if (containerRef.current.parentElement) {
                observer.observe(containerRef.current.parentElement);
            }
            return () => observer.disconnect();
        } else {
            window.addEventListener('resize', updateSize);
            return () => window.removeEventListener('resize', updateSize);
        }
    }, []);

    useEffect(() => {
        if (initialStrokes) {
            setStrokes(initialStrokes);
        }
    }, [initialStrokes]);

    const draw = (ctx, strokesToDraw) => {
        ctx.clearRect(0, 0, dimensions.width, dimensions.height);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        strokesToDraw.forEach(stroke => {
            if (!stroke.points || stroke.points.length === 0) return;

            ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
            ctx.beginPath();
            ctx.lineWidth = stroke.size || 3;
            // For eraser, color doesn't matter as we use destination-out
            ctx.strokeStyle = stroke.tool === 'eraser' ? '#000000' : (stroke.color || '#ef4444');

            if (stroke.tool === 'rectangle') {
                if (stroke.points.length < 2) return;
                const start = stroke.points[0];
                const end = stroke.points[stroke.points.length - 1]; // Use last point for drag preview
                ctx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
            } else if (stroke.tool === 'circle') {
                if (stroke.points.length < 2) return;
                const start = stroke.points[0];
                const end = stroke.points[stroke.points.length - 1];
                const radiusX = Math.abs(end.x - start.x) / 2;
                const radiusY = Math.abs(end.y - start.y) / 2;
                const centerX = (start.x + end.x) / 2;
                const centerY = (start.y + end.y) / 2;

                ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
                ctx.stroke();
            } else if (stroke.tool === 'arrow') {
                if (stroke.points.length < 2) return;
                const start = stroke.points[0];
                const end = stroke.points[stroke.points.length - 1];

                // Draw line
                ctx.moveTo(start.x, start.y);
                ctx.lineTo(end.x, end.y);
                ctx.stroke();

                // Draw arrow head
                const angle = Math.atan2(end.y - start.y, end.x - start.x);
                const headLength = (stroke.size || 3) * 4;

                ctx.beginPath();
                ctx.moveTo(end.x, end.y);
                ctx.lineTo(end.x - headLength * Math.cos(angle - Math.PI / 6), end.y - headLength * Math.sin(angle - Math.PI / 6));
                ctx.lineTo(end.x, end.y);
                ctx.lineTo(end.x - headLength * Math.cos(angle + Math.PI / 6), end.y - headLength * Math.sin(angle + Math.PI / 6));
                ctx.stroke();
            } else {
                // Pen / Eraser (Standard Freehand)
                if (stroke.points.length < 2) return;
                ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
                for (let i = 1; i < stroke.points.length; i++) {
                    ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
                }
                ctx.stroke();
            }
        });

        ctx.globalCompositeOperation = 'source-over';
    };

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

        // Combine stored strokes with current active stroke for rendering
        const allStrokes = [...strokes];
        if (currentStroke.length > 0) {
            allStrokes.push({
                points: currentStroke,
                color: currentColor,
                size: currentSize,
                tool: currentTool
            });
        }
        draw(ctx, allStrokes);

    }, [strokes, currentStroke, dimensions, currentColor, currentSize, currentTool]);

    const handlePointerDown = (e) => {
        if (!isDrawingMode) return;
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

        // For shapes, we only need start and current end point
        if (['rectangle', 'circle', 'arrow'].includes(currentTool)) {
            // Keep start point (index 0), update end point
            setCurrentStroke(prev => [prev[0], { x, y }]);
        } else {
            // For pen, append points
            setCurrentStroke(prev => [...prev, { x, y }]);
        }
    };

    const handlePointerUp = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
        if (currentStroke.length > 1) {
            const newStrokes = [...strokes, {
                points: currentStroke,
                color: currentColor,
                size: currentSize,
                tool: currentTool
            }];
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
