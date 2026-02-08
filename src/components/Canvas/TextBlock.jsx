import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle } from '@tiptap/extension-text-style';
import { FontFamily } from '@tiptap/extension-font-family';
import React, { useEffect, useRef } from 'react';
import useCanvasStore from '../../store/canvasStore';

const TextBlock = ({ id, initialContent }) => {
    const { updateBlock } = useCanvasStore();
    const updateTimeoutRef = useRef(null);

    const editor = useEditor({
        extensions: [
            StarterKit,
            TextStyle,
            FontFamily
        ],
        content: initialContent || '',
        onUpdate: ({ editor }) => {
            if (updateTimeoutRef.current) clearTimeout(updateTimeoutRef.current);

            updateTimeoutRef.current = setTimeout(() => {
                updateBlock(id, { content: editor.getJSON() });
            }, 500);
        },
    });

    // Cleanup timeout
    useEffect(() => {
        return () => {
            if (updateTimeoutRef.current) clearTimeout(updateTimeoutRef.current);
        };
    }, []);

    if (!editor) return null;

    return (
        <div
            className="text-block-content"
            style={{
                cursor: 'text',
                height: '100%',
                overflowY: 'auto',
                padding: '8px',
                outline: 'none'
            }}
            onMouseDown={e => e.stopPropagation()} // Prevent drag when clicking text
            onKeyDown={e => e.stopPropagation()}   // Prevent canvas hotkeys
        >
            <EditorContent editor={editor} />
        </div>
    );
};

export default TextBlock;
