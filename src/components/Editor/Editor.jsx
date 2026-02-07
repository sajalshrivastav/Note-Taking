import React, { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import SlashCommand from './SlashCommand/index.jsx';
import {
    TextBoldIcon,
    TextItalicIcon,
    LeftToRightListBulletIcon,
    LeftToRightListNumberIcon,
    LeftToRightBlockQuoteIcon,
    CodeIcon,
    Heading01Icon,
    Heading02Icon,
    AiMagicIcon
} from 'hugeicons-react';
import './Editor.css';

const Editor = ({ note, onUpdate }) => {
    const [title, setTitle] = useState(note?.title || '');

    const editor = useEditor({
        extensions: [
            StarterKit,
            Placeholder.configure({
                placeholder: 'Start writing...',
            }),
            SlashCommand,
        ],
        content: note?.content || '',
        onUpdate: ({ editor }) => {
            onUpdate({ title, content: editor.getHTML() });
        },
    });

    if (!editor) return null;

    return (
        <div className="editor-container">
            <div className="editor-content">
                <input
                    type="text"
                    className="editor-title"
                    placeholder="Untitled"
                    value={title}
                    onChange={(e) => {
                        setTitle(e.target.value);
                        onUpdate({ title: e.target.value, content: editor.getHTML() });
                    }}
                />

                <EditorContent editor={editor} />
            </div>

            <div className="editor-toolbar">
                <button
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={`toolbar-btn ${editor.isActive('bold') ? 'is-active' : ''}`}
                >
                    <TextBoldIcon size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={`toolbar-btn ${editor.isActive('italic') ? 'is-active' : ''}`}
                >
                    <TextItalicIcon size={18} />
                </button>
                <div style={{ width: 1, background: '#333', margin: '6px 4px' }} />
                <button
                    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                    className={`toolbar-btn ${editor.isActive('heading', { level: 1 }) ? 'is-active' : ''}`}
                >
                    <Heading01Icon size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                    className={`toolbar-btn ${editor.isActive('heading', { level: 2 }) ? 'is-active' : ''}`}
                >
                    <Heading02Icon size={18} />
                </button>
                <div style={{ width: 1, background: '#333', margin: '6px 4px' }} />
                <button
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={`toolbar-btn ${editor.isActive('bulletList') ? 'is-active' : ''}`}
                >
                    <LeftToRightListBulletIcon size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={`toolbar-btn ${editor.isActive('orderedList') ? 'is-active' : ''}`}
                >
                    <LeftToRightListNumberIcon size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                    className={`toolbar-btn ${editor.isActive('blockquote') ? 'is-active' : ''}`}
                >
                    <LeftToRightBlockQuoteIcon size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                    className={`toolbar-btn ${editor.isActive('codeBlock') ? 'is-active' : ''}`}
                >
                    <CodeIcon size={18} />
                </button>
                <div style={{ width: 1, background: '#333', margin: '6px 4px' }} />
                <button className="toolbar-btn ai-btn">
                    <AiMagicIcon size={18} color="var(--accent-color)" />
                </button>
            </div>
        </div>
    );
};

export default Editor;
