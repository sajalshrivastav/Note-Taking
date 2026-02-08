import React, { useRef, useEffect, useState } from 'react';
import useCanvasStore from '../../store/canvasStore';

const DrawingBlock = ({ id, initialContent, width, height, isSelected }) => {
    const canvasRef = useRef(null);
    const { updateBlock } = useCanvasStore();
    const [isDrawing, setIsDrawing] = useState(false);

    // Content structure: { strokes: [{ points: [{x,y}], color, size }] }
    // We use a local state for drawing to avoid store spam, sync on mouse up
    const [localStrokes, setLocalStrokes] = useState(initialContent?.strokes || []);
    const [currentStroke, setCurrentStroke] = useState([]);

    // Draw function
    const draw = (ctx, strokes) => {
        ctx.clearRect(0, 0, width, height);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        strokes.forEach(stroke => {
            if (stroke.points.length < 2) return;
            ctx.beginPath();
            ctx.lineWidth = stroke.size || 2;
            ctx.strokeStyle = stroke.color || '#000';
            ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
            for (let i = 1; i < stroke.points.length; i++) {
                ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
            }
            ctx.stroke();
        });
    }

    // Effect to redraw when strokes change or resize
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        // Handle HIDPI
        const ratio = window.devicePixelRatio || 1;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        const ctx = canvas.getContext('2d');
        ctx.scale(ratio, ratio);

        draw(ctx, [...localStrokes, ...(currentStroke.length ? [{ points: currentStroke, color: '#000', size: 2 }] : [])]);

    }, [localStrokes, currentStroke, width, height]);


    const handlePointerDown = (e) => {
        if (!isSelected) return; // Only draw when selected? Or maybe always draw? 
        // User logic: "Drawing (whiteboard canvas)". Probably drag to select / move, but draw inside.
        // If we want to draw, we usually need a specific mode or just draw if not dragging handle.
        // Draggable wrapper handles drag. Inner content handles draw.
        // We need to stop propagation to prevent drag start if we are drawing.
        e.stopPropagation();

        setIsDrawing(true);
        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setCurrentStroke([{ x, y }]);
    };

    const handlePointerMove = (e) => {
        if (!isDrawing) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        setCurrentStroke(prev => [...prev, { x, y }]);
    };

    const handlePointerUp = () => {
        if (!isDrawing) return;
        setIsDrawing(false);
        const newStrokes = [...localStrokes, { points: currentStroke, color: '#000', size: 2 }];
        setLocalStrokes(newStrokes);
        setCurrentStroke([]);
        updateBlock(id, { content: { strokes: newStrokes } });
    };

    return (
        <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{ touchAction: 'none', cursor: 'crosshair', pointerEvents: 'auto' }}
        />
    );
};

export default DrawingBlock;
