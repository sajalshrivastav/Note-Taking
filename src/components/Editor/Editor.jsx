import React, { useState, useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Image from '@tiptap/extension-image';
import Modal from '../UI/Modal';
import {
    TextBoldIcon,
    TextItalicIcon,
    LeftToRightListBulletIcon,
    LeftToRightListNumberIcon,
    LeftToRightBlockQuoteIcon,
    CodeIcon,
    Heading01Icon,
    Heading02Icon,
    AiMagicIcon,
    Book02Icon,
    Image01Icon,
    Camera01Icon,
    Link01Icon,
    Upload01Icon,
    Search01Icon,
    ZapIcon,
    Note01Icon as TextIcon,
    Edit02Icon as HandIcon,
    Task01Icon as MultiIcon,
    Menu01Icon,
    ArrowRight01Icon
} from 'hugeicons-react';
import './Editor.css';

const Editor = ({ note, notebooks, onUpdate }) => {
    const [title, setTitle] = useState(note?.title || '');
    const [isNBSelectorOpen, setIsNBSelectorOpen] = useState(false);
    const [showCoverModal, setShowCoverModal] = useState(false);
    const [showCommandPalette, setShowCommandPalette] = useState(false);
    const [showOutline, setShowOutline] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [coverTab, setCoverTab] = useState('link');
    const [tempCoverLink, setTempCoverLink] = useState('');
    const fileInputRef = useRef(null);
    const paletteInputRef = useRef(null);

    const editor = useEditor({
        extensions: [
            StarterKit,
            Placeholder.configure({
                placeholder: ({ node }) => {
                    if (node.type.name === 'heading') return `Heading ${node.attrs.level}`;
                    return "Start writing... (Cmd + / for actions)";
                },
                includeChildren: true,
            }),
            Image.configure({
                HTMLAttributes: { class: 'editor-image' },
            }),
        ],
        content: note?.content || '',
        onUpdate: ({ editor }) => {
            onUpdate({ title, content: editor.getHTML() });
        },
        editorProps: {
            handleKeyDown: (view, e) => {
                if ((e.metaKey || e.ctrlKey) && (e.key === '/' || e.code === 'Slash')) {
                    setShowCommandPalette(true);
                    return true;
                }
                return false;
            }
        }
    });

    useEffect(() => {
        setTitle(note?.title || '');
    }, [note?.id]);

    // Handle Command Palette Trigger (Global fallback for non-editor areas)
    useEffect(() => {
        const handleGlobalKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && (e.key === '/' || e.code === 'Slash')) {
                // Trigger if focus is on title
                if (document.activeElement.tagName === 'INPUT' && document.activeElement.className === 'editor-title') {
                    e.preventDefault();
                    setShowCommandPalette(true);
                }
            }
        };
        window.addEventListener('keydown', handleGlobalKeyDown);
        return () => window.removeEventListener('keydown', handleGlobalKeyDown);
    }, []);

    useEffect(() => {
        if (showCommandPalette && paletteInputRef.current) {
            paletteInputRef.current.focus();
        }
    }, [showCommandPalette]);

    const activeNotebook = notebooks.find(nb => nb.id === note.notebookId);

    const commandItems = [
        { title: 'Text', icon: <TextIcon size={18} />, action: () => editor.chain().focus().setParagraph().run() },
        { title: 'Heading 1', icon: <Heading01Icon size={18} />, action: () => editor.chain().focus().setNode('heading', { level: 1 }).run() },
        { title: 'Heading 2', icon: <Heading02Icon size={18} />, action: () => editor.chain().focus().setNode('heading', { level: 2 }).run() },
        { title: 'Bullet List', icon: <LeftToRightListBulletIcon size={18} />, action: () => editor.chain().focus().toggleBulletList().run() },
        { title: 'Numbered List', icon: <LeftToRightListNumberIcon size={18} />, action: () => editor.chain().focus().toggleOrderedList().run() },
        { title: 'Quote', icon: <LeftToRightBlockQuoteIcon size={18} />, action: () => editor.chain().focus().toggleBlockquote().run() },
        { title: 'Handwritten Note', icon: <HandIcon size={18} />, action: () => editor.chain().focus().toggleBlockquote().run() }, // Placeholder action for now
        { title: 'Code Block', icon: <CodeIcon size={18} />, action: () => editor.chain().focus().toggleCodeBlock().run() },
        { title: 'Image', icon: <Image01Icon size={18} />, action: () => addImage() },
    ];

    const filteredCommands = commandItems.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const addImage = () => {
        const url = window.prompt('Enter image URL');
        if (url) editor.chain().focus().setImage({ src: url }).run();
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                onUpdate({ coverImage: event.target.result });
                setShowCoverModal(false);
            };
            reader.readAsDataURL(file);
        }
    };

    const runCommand = (action) => {
        action();
        setShowCommandPalette(false);
        setSearchQuery('');
    };

    const getOutline = () => {
        if (!editor) return [];
        const headings = [];
        editor.state.doc.descendants((node, pos) => {
            if (node.type.name === 'heading') {
                headings.push({
                    level: node.attrs.level,
                    text: node.textContent,
                    pos
                });
            }
        });
        return headings;
    };

    const scrollToHeading = (pos) => {
        editor.commands.focus();
        editor.commands.setTextSelection(pos);
        const element = editor.view.nodeDOM(pos);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        setShowOutline(false);
    };

    if (!editor) return null;

    return (
        <div className="editor-container">
            <div className="editor-nav">
                <div className="nb-selector-container">
                    <button className="nb-selector-btn" onClick={() => setIsNBSelectorOpen(!isNBSelectorOpen)}>
                        <Book02Icon size={14} color={activeNotebook?.color || 'var(--text-muted)'} />
                        <span>{activeNotebook?.title || 'Unassigned'}</span>
                    </button>

                    <div className="nav-divider" />

                    <button className={`nav-icon-btn ${showOutline ? 'active' : ''}`} onClick={() => setShowOutline(!showOutline)}>
                        <Menu01Icon size={16} />
                        <span className="btn-label">Outline</span>
                    </button>
                    {isNBSelectorOpen && (
                        <div className="nb-dropdown">
                            <button
                                className="nb-option"
                                onClick={() => { onUpdate({ notebookId: null }); setIsNBSelectorOpen(false); }}
                            >
                                <Book02Icon size={14} color="var(--text-muted)" />
                                <span>Unassigned</span>
                            </button>
                            {notebooks.map(nb => (
                                <button
                                    key={nb.id}
                                    className="nb-option"
                                    onClick={() => { onUpdate({ notebookId: nb.id }); setIsNBSelectorOpen(false); }}
                                >
                                    <Book02Icon size={14} color={nb.color} />
                                    <span>{nb.title}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="editor-scroll-area">
                {note.coverImage && (
                    <div className="cover-image-wrapper">
                        <img src={note.coverImage} alt="Cover" className="cover-image" />
                        <button className="add-cover-btn" onClick={() => setShowCoverModal(true)}>Change Cover</button>
                    </div>
                )}
                <div className="editor-content-wrapper">
                    {!note.coverImage && (
                        <button
                            className="add-cover-init-btn"
                            onClick={() => setShowCoverModal(true)}
                        >
                            <Image01Icon size={14} /> Add Cover
                        </button>
                    )}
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
            </div>

            <div className="editor-toolbar">
                <button onClick={() => editor.chain().focus().toggleBold().run()} className={`toolbar-btn ${editor.isActive('bold') ? 'is-active' : ''}`}><TextBoldIcon size={18} /></button>
                <button onClick={() => editor.chain().focus().toggleItalic().run()} className={`toolbar-btn ${editor.isActive('italic') ? 'is-active' : ''}`}><TextItalicIcon size={18} /></button>
                <div className="divider" />
                <button onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={`toolbar-btn ${editor.isActive('heading', { level: 1 }) ? 'is-active' : ''}`}><Heading01Icon size={18} /></button>
                <button onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={`toolbar-btn ${editor.isActive('heading', { level: 2 }) ? 'is-active' : ''}`}><Heading02Icon size={18} /></button>
                <div className="divider" />
                <button onClick={() => editor.chain().focus().toggleBulletList().run()} className={`toolbar-btn ${editor.isActive('bulletList') ? 'is-active' : ''}`}><LeftToRightListBulletIcon size={18} /></button>
                <button onClick={() => editor.chain().focus().toggleOrderedList().run()} className={`toolbar-btn ${editor.isActive('orderedList') ? 'is-active' : ''}`}><LeftToRightListNumberIcon size={18} /></button>
                <button onClick={addImage} className="toolbar-btn"><Camera01Icon size={18} /></button>
                <div className="divider" />
                <button className="toolbar-btn ai-btn" onClick={() => setShowCommandPalette(true)}><ZapIcon size={18} color="var(--accent-color)" /></button>
            </div>

            {/* Command Palette Modal */}
            <Modal
                isOpen={showCommandPalette}
                onCancel={() => { setShowCommandPalette(false); setSearchQuery(''); }}
                maxWidth="500px"
            >
                <div className="palette-search-container">
                    <Search01Icon size={18} color="var(--text-muted)" />
                    <input
                        ref={paletteInputRef}
                        type="text"
                        className="palette-search-input"
                        placeholder="Search commands..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div className="palette-items-list">
                    <div className="palette-group-label">Quick Actions</div>
                    {filteredCommands.length > 0 ? filteredCommands.map((cmd, idx) => (
                        <button key={idx} className="palette-item" onClick={() => runCommand(cmd.action)}>
                            <div className="palette-icon">{cmd.icon}</div>
                            <span className="palette-title">{cmd.title}</span>
                        </button>
                    )) : (
                        <div className="palette-no-results">No actions found for "{searchQuery}"</div>
                    )}
                </div>
            </Modal>

            {/* Cover Modal */}
            <Modal isOpen={showCoverModal} title="Change Cover" onCancel={() => setShowCoverModal(false)}>
                <div className="cover-modal-tabs">
                    <button className={`cover-tab-btn ${coverTab === 'link' ? 'active' : ''}`} onClick={() => setCoverTab('link')}><Link01Icon size={16} /> Link</button>
                    <button className={`cover-tab-btn ${coverTab === 'upload' ? 'active' : ''}`} onClick={() => setCoverTab('upload')}><Upload01Icon size={16} /> Upload</button>
                </div>
                <div className="cover-modal-content">
                    {coverTab === 'link' ? (
                        <input type="text" className="modal-input" placeholder="Paste link..." value={tempCoverLink} onChange={(e) => setTempCoverLink(e.target.value)} autoFocus />
                    ) : (
                        <div className="cover-upload-area" onClick={() => fileInputRef.current.click()}>
                            <input type="file" hidden ref={fileInputRef} accept="image/*" onChange={handleFileUpload} />
                            <Upload01Icon size={32} color="#444" />
                            <p>Click to upload cover</p>
                        </div>
                    )}
                </div>
            </Modal>

            {/* Hierarchical Outline Sidebar/Overlay */}
            {showOutline && (
                <div className="outline-overlay" onClick={() => setShowOutline(false)}>
                    <div className="outline-panel" onClick={e => e.stopPropagation()}>
                        <div className="outline-header">
                            <h3>Document Outline</h3>
                            <button className="close-outline" onClick={() => setShowOutline(false)}>✕</button>
                        </div>
                        <div className="outline-list">
                            {getOutline().length > 0 ? getOutline().map((h, i) => (
                                <button
                                    key={i}
                                    className={`outline-item level-${h.level}`}
                                    onClick={() => scrollToHeading(h.pos)}
                                >
                                    <ArrowRight01Icon size={12} className="outline-icon" />
                                    <span>{h.text || 'Untitled Section'}</span>
                                </button>
                            )) : (
                                <div className="no-outline">No headings found. Add some H1 or H2 tags!</div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Editor;
