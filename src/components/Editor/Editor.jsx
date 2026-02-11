import React, { useState, useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import { BubbleMenu as BubbleMenuComponent } from '@tiptap/react/menus';
import BubbleMenu from '@tiptap/extension-bubble-menu';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Modal from '../UI/Modal';
import TableOfContents from './TableOfContents';
import TableMenu from './TableMenu';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableHeader } from '@tiptap/extension-table-header';
import { TableCell } from '@tiptap/extension-table-cell';
import { TaskList } from '@tiptap/extension-task-list';
import { TaskItem } from '@tiptap/extension-task-item';
import { CodeBlockLowlight } from '@tiptap/extension-code-block-lowlight';
import { HorizontalRule } from '@tiptap/extension-horizontal-rule';
import { Highlight } from '@tiptap/extension-highlight';
import { FontFamily } from '@tiptap/extension-font-family';
import { TextStyle } from '@tiptap/extension-text-style';
import { common, createLowlight } from 'lowlight';
import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import { ResizableImage } from './Extensions/ResizableImage';
import GlobalDragHandle from 'tiptap-extension-global-drag-handle';
import { LinkCard } from './Extensions/LinkCard';
import Details from '@tiptap/extension-details';
import DetailsSummary from '@tiptap/extension-details-summary';
import DetailsContent from '@tiptap/extension-details-content';
// SketchNode removed for Global Drawing Mode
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
    Task01Icon as ChecklistIcon,
    Menu01Icon,
    ArrowRight01Icon,
    LayoutGridIcon as TableIcon,
    MoreHorizontalIcon as RuleIcon,
    AiMagicIcon as HighlightIcon,
    InformationCircleIcon as CalloutIcon,
    Calendar03Icon,
    Delete02Icon,
    PaintBrush01Icon,
    Download01Icon,
    File02Icon,
    CdIcon,
    Note01Icon,
    Copy01Icon,
    Add01Icon
} from 'hugeicons-react';

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';

const lowlight = createLowlight(common);
import './Editor.css';
import FloatingYouTube from './FloatingYouTube';
import FloatingVideo from './FloatingVideo';
import DrawingOverlay from './DrawingOverlay';
import { Youtube, MousePointer2, Eraser, Pen, Trash2, Palette, Square, Circle, ArrowUpRight, Video, X } from 'lucide-react';

const SearchHighlighter = Extension.create({
    name: 'searchHighlighter',
    addOptions() {
        return {
            searchQuery: '',
        }
    },
    addProseMirrorPlugins() {
        return [
            new Plugin({
                key: new PluginKey('searchHighlighter'),
                props: {
                    decorations: (state) => {
                        const { searchQuery } = this.options
                        if (!searchQuery || searchQuery.length < 2) return DecorationSet.empty

                        const decorations = []
                        state.doc.descendants((node, pos) => {
                            if (node.isText) {
                                const nodeText = node.text.toLowerCase()
                                const query = searchQuery.toLowerCase()
                                let index = nodeText.indexOf(query)
                                while (index !== -1) {
                                    decorations.push(
                                        Decoration.inline(pos + index, pos + index + query.length, {
                                            class: 'search-highlight',
                                        })
                                    )
                                    index = nodeText.indexOf(query, index + 1)
                                }
                            }
                        })
                        return DecorationSet.create(state.doc, decorations)
                    },
                },
            }),
        ]
    },
})

const compressImage = (dataUrl, maxWidth = 1200, quality = 0.7) => {
    return new Promise((resolve) => {
        const img = new Image();
        img.src = dataUrl;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;

            if (width > maxWidth) {
                height = (maxWidth / width) * height;
                width = maxWidth;
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', quality));
        };
    });
};

const Editor = ({ note, notebooks, onUpdate, onDeleteNote }) => {
    const [title, setTitle] = useState(note?.title || '');
    const [isNBSelectorOpen, setIsNBSelectorOpen] = useState(false);
    const [showCoverModal, setShowCoverModal] = useState(false);
    const [showCommandPalette, setShowCommandPalette] = useState(false);
    const [showOutline, setShowOutline] = useState(false);
    const [showTableMenu, setShowTableMenu] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [docSearchQuery, setDocSearchQuery] = useState('');
    const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
    const [coverTab, setCoverTab] = useState('link');
    const [tempCoverLink, setTempCoverLink] = useState('');
    const [youtubeUrl, setYoutubeUrl] = useState(null);
    const [activeTool, setActiveTool] = useState('select'); // 'select', 'pen', 'eraser'
    const isDrawingMode = activeTool !== 'select';
    const [drawingColor, setDrawingColor] = useState('#ef4444');
    const [drawingSize, setDrawingSize] = useState(3);
    const [isExportOpen, setIsExportOpen] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [showVideoLibrary, setShowVideoLibrary] = useState(false);
    const exportDropdownRef = useRef(null);

    const [localVideo, setLocalVideo] = useState(null);
    const videoInputRef = useRef(null);
    const fileInputRef = useRef(null);
    const paletteInputRef = useRef(null);

    const editor = useEditor({
        extensions: [
            StarterKit,
            TextStyle,
            FontFamily,
            GlobalDragHandle.configure({
                dragHandleWidth: 20,
                scrollTreshold: 100,
            }),
            LinkCard.configure({
                HTMLAttributes: { class: 'link-card-block' },
            }),
            Placeholder.configure({
                placeholder: ({ node }) => {
                    if (node.type.name === 'heading') return `Heading ${node.attrs.level}`;
                    return "Start writing... (Cmd + / for actions)";
                },
                includeChildren: true,
            }),
            ResizableImage.configure({
                HTMLAttributes: { class: 'resizable-image' },
            }),
            SearchHighlighter.configure({
                searchQuery: docSearchQuery,
            }),
            Table.configure({
                resizable: true,
            }),
            TableRow,
            TableHeader,
            TableCell,
            TaskList,
            TaskItem.configure({
                nested: true,
            }),
            Details.configure({
                persist: true,
                HTMLAttributes: {
                    class: 'details',
                },
            }),
            DetailsSummary,
            DetailsContent,
            BubbleMenu.configure({
                element: null, // We'll provide it in the React component
            }),
            CodeBlockLowlight.configure({
                lowlight,
            }),
            HorizontalRule,
            Highlight,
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
            },
            handlePaste: (view, event) => {
                const items = Array.from(event.clipboardData?.items || []);
                const item = items.find(item => item.type.indexOf('image') === 0);

                if (item) {
                    event.preventDefault();
                    const file = item.getAsFile();
                    const reader = new FileReader();

                    reader.onload = async (e) => {
                        const compressed = await compressImage(e.target.result, 800, 0.6);
                        const { schema } = view.state;
                        // Use the default image node structure which ResizableImage relies on
                        const node = schema.nodes.resizableImage.create({ src: compressed });
                        const transaction = view.state.tr.replaceSelectionWith(node);
                        view.dispatch(transaction);
                    };

                    reader.readAsDataURL(file);
                    return true;
                }
                return false;
            }
        }
    });

    useEffect(() => {
        setTitle(note?.title || '');
        if (editor && note) {
            editor.commands.setContent(note.content || '');
        }
    }, [note?.id]);

    // Detect if cursor is in a table
    useEffect(() => {
        if (!editor) return;

        const updateTableMenu = () => {
            const isInTable = editor.isActive('table');
            setShowTableMenu(isInTable);
        };

        editor.on('selectionUpdate', updateTableMenu);
        editor.on('transaction', updateTableMenu);

        return () => {
            editor.off('selectionUpdate', updateTableMenu);
            editor.off('transaction', updateTableMenu);
        };
    }, [editor]);

    // Handle Command Palette Trigger (Global fallback for non-editor areas)
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (exportDropdownRef.current && !exportDropdownRef.current.contains(event.target)) {
                setIsExportOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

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

    const addLinkCard = () => {
        const url = window.prompt('Enter link URL');
        if (url) editor.chain().focus().insertContent({ type: 'linkCard', attrs: { href: url } }).run();
    };

    const commandItems = [
        { title: 'Text', icon: <TextIcon size={18} />, action: () => editor.chain().focus().setParagraph().run() },
        { title: 'Heading 1', icon: <Heading01Icon size={18} />, action: () => editor.chain().focus().setNode('heading', { level: 1 }).run() },
        { title: 'Heading 2', icon: <Heading02Icon size={18} />, action: () => editor.chain().focus().setNode('heading', { level: 2 }).run() },
        { title: 'Bullet List', icon: <LeftToRightListBulletIcon size={18} />, action: () => editor.chain().focus().toggleBulletList().run() },
        { title: 'Numbered List', icon: <LeftToRightListNumberIcon size={18} />, action: () => editor.chain().focus().toggleOrderedList().run() },
        { title: 'Checklist', icon: <ChecklistIcon size={18} />, action: () => editor.chain().focus().toggleTaskList().run() },
        { title: 'Quote', icon: <LeftToRightBlockQuoteIcon size={18} />, action: () => editor.chain().focus().toggleBlockquote().run() },
        { title: 'Callout', icon: <CalloutIcon size={18} />, action: () => editor.chain().focus().toggleBlockquote().run() },
        { title: 'Code Block', icon: <CodeIcon size={18} />, action: () => editor.chain().focus().toggleCodeBlock().run() },
        { title: 'Insert Table', icon: <TableIcon size={18} />, action: () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
        { title: 'Divider', icon: <RuleIcon size={18} />, action: () => editor.chain().focus().setHorizontalRule().run() },
        { title: 'Highlight', icon: <HighlightIcon size={18} />, action: () => editor.chain().focus().toggleHighlight().run() },
        { title: 'Insert Date', icon: <Calendar03Icon size={18} />, action: () => editor.chain().focus().insertContent(new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })).run() },
        { title: 'Handwritten Note', icon: <HandIcon size={18} />, action: () => editor.chain().focus().toggleBlockquote().run() },
        { title: 'Toggle List', icon: <ArrowRight01Icon size={18} />, action: () => editor.chain().focus().setDetails().run() },
        { title: 'Image', icon: <Image01Icon size={18} />, action: () => addImage() },
        { title: 'Link Card', icon: <Link01Icon size={18} />, action: () => addLinkCard() },
        { title: 'Video Lecture (Local)', icon: <Video size={18} />, action: () => videoInputRef.current?.click() },
        {
            title: 'Save Current Video to Library',
            icon: <Book02Icon size={18} />,
            action: () => {
                const url = youtubeUrl || (localVideo ? localVideo.url : null);
                if (!url) {
                    alert('No video is currently playing.');
                    return;
                }
                const name = prompt('Enter a name for this video:', localVideo ? localVideo.name : 'YouTube Video');
                if (name) {
                    const library = note.videoLibrary || [];
                    onUpdate({ videoLibrary: [...library, { name, url, type: youtubeUrl ? 'youtube' : 'local', date: new Date().toISOString() }] });
                    setShowVideoLibrary(true);
                }
            }
        },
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
            reader.onload = async (event) => {
                const compressed = await compressImage(event.target.result, 1200, 0.7);
                onUpdate({ coverImage: compressed });
                setShowCoverModal(false);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleVideoSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Revoke old URL if exists to save memory
            if (localVideo) URL.revokeObjectURL(localVideo.url);
            const url = URL.createObjectURL(file);
            setLocalVideo({ url, name: file.name });
        }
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
        editor.commands.setTextSelection(pos);
        editor.view.focus();
        const element = editor.view.nodeDOM(pos);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        setShowOutline(false);
    };

    const findNextMatch = () => {
        if (!docSearchQuery || docSearchQuery.length < 2) return;

        const matches = [];
        editor.state.doc.descendants((node, pos) => {
            if (node.isText) {
                const nodeText = node.text.toLowerCase();
                const query = docSearchQuery.toLowerCase();
                let index = nodeText.indexOf(query);
                while (index !== -1) {
                    matches.push(pos + index);
                    index = nodeText.indexOf(query, index + 1);
                }
            }
        });

        if (matches.length > 0) {
            const nextIdx = (currentMatchIndex + 1) % matches.length;
            setCurrentMatchIndex(nextIdx);
            const pos = matches[nextIdx];
            editor.commands.setTextSelection(pos);
            const element = editor.view.nodeDOM(pos);
            if (element) {
                element.parentElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }
    };

    const exportToMarkdown = () => {
        const turndownService = new TurndownService({
            headingStyle: 'atx',
            codeBlockStyle: 'fenced'
        });
        turndownService.use(gfm);

        const markdown = turndownService.turndown(editor.getHTML());
        const blob = new Blob([markdown], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title || 'Untitled'}.md`;
        a.click();
        URL.revokeObjectURL(url);
        setIsExportOpen(false);
    };

    const copyAsMarkdown = () => {
        const turndownService = new TurndownService({
            headingStyle: 'atx',
            codeBlockStyle: 'fenced'
        });
        turndownService.use(gfm);
        const markdown = turndownService.turndown(editor.getHTML());

        navigator.clipboard.writeText(markdown).then(() => {
            alert('Markdown copied to clipboard!');
        });
        setIsExportOpen(false);
    };

    const exportToPlainText = () => {
        const text = editor.getText();
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title || 'Untitled'}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        setIsExportOpen(false);
    };

    const exportToImage = async () => {
        const element = document.querySelector('.editor-content-wrapper');
        if (!element) return;

        setIsExporting(true);
        setIsExportOpen(false);

        try {
            const canvas = await html2canvas(element, {
                useCORS: true,
                scale: 2,
                backgroundColor: '#121212',
                logging: false,
                imageTimeout: 30000,
                height: element.scrollHeight,
                windowHeight: element.scrollHeight,
                onclone: (clonedDoc) => {
                    const clonedWrapper = clonedDoc.querySelector('.editor-content-wrapper');
                    if (clonedWrapper) {
                        clonedWrapper.style.height = 'auto';
                        clonedWrapper.style.overflow = 'visible';
                        clonedWrapper.style.padding = '40px';
                        clonedDoc.querySelectorAll('.image-controls, .resize-handle, .add-cover-btn, .remove-cover-btn-inline, .add-cover-init-btn, .drawing-main-toolbar, .drawing-style-panel, .nav-kbd').forEach(el => el.style.display = 'none');
                    }
                }
            });

            const imgData = canvas.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = imgData;
            a.download = `${title || 'Untitled'}.png`;
            a.click();
        } catch (error) {
            console.error('Export failed:', error);
            alert('Failed to generate image. Try again or check your content size.');
        } finally {
            setIsExporting(false);
        }
    };

    const exportToPDF = async () => {
        const element = document.querySelector('.editor-content-wrapper');
        if (!element) return;

        setIsExporting(true);
        setIsExportOpen(false);

        try {
            const canvas = await html2canvas(element, {
                useCORS: true,
                scale: 1.5,
                backgroundColor: '#0c0c0c',
                logging: false,
                imageTimeout: 30000,
                height: element.scrollHeight,
                windowHeight: element.scrollHeight,
                y: 0, // Reset scan position
                scrollX: 0,
                scrollY: 0,
                onclone: (clonedDoc) => {
                    const clonedWrapper = clonedDoc.querySelector('.editor-content-wrapper');
                    if (clonedWrapper) {
                        clonedWrapper.style.height = 'auto';
                        clonedWrapper.style.overflow = 'visible';
                        clonedWrapper.style.padding = '60px 40px';
                        clonedWrapper.style.background = '#0c0c0c';
                        clonedWrapper.style.color = 'rgba(255, 255, 255, 0.9)';

                        const titleEl = clonedWrapper.querySelector('.editor-title');
                        if (titleEl) {
                            titleEl.style.color = '#ffffff';
                            titleEl.style.marginTop = '20px';
                        }

                        const pm = clonedWrapper.querySelector('.ProseMirror');
                        if (pm) pm.style.color = 'rgba(255, 255, 255, 0.85)';

                        // Hide interactive elements
                        clonedDoc.querySelectorAll('.image-controls, .resize-handle, .add-cover-btn, .remove-cover-btn-inline, .add-cover-init-btn, .drawing-main-toolbar, .drawing-style-panel').forEach(el => el.style.display = 'none');
                    }
                }
            });

            const imgData = canvas.toDataURL('image/jpeg', 0.7);
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const imgHeightInPdf = (canvas.height * pdfWidth) / canvas.width;

            let heightLeft = imgHeightInPdf;
            let position = 0;

            // Page 1
            pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeightInPdf, undefined, 'FAST');
            heightLeft -= pdfHeight;

            // Subsequent pages
            while (heightLeft > 0) {
                position = heightLeft - imgHeightInPdf;
                if (heightLeft > 2) {
                    pdf.addPage();
                    pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, imgHeightInPdf, undefined, 'FAST');
                }
                heightLeft -= pdfHeight;
            }

            pdf.save(`${title || 'Untitled'}.pdf`);
        } catch (error) {
            console.error('PDF Export failed:', error);
            alert('Failed to generate PDF. If your note is very long, it may take some time.');
        } finally {
            setIsExporting(false);
        }
    };

    const exportToHTML = () => {
        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <title>${title || 'Untitled'}</title>
                <style>
                    body { 
                        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                        line-height: 1.6; 
                        max-width: 800px; 
                        margin: 40px auto; 
                        padding: 0 20px;
                        color: #333;
                    }
                    h1 { border-bottom: 1px solid #eee; padding-bottom: 10px; }
                    pre { background: #f6f8fa; padding: 16px; border-radius: 6px; overflow-x: auto; }
                    table { border-collapse: collapse; width: 100%; margin: 20px 0; }
                    th, td { border: 1px solid #dfe2e5; padding: 8px 12px; text-align: left; }
                    th { background-color: #f6f8fa; }
                    img { max-width: 100%; height: auto; border-radius: 4px; }
                    blockquote { border-left: 4px solid #dfe2e5; color: #6a737d; margin: 0; padding-left: 16px; }
                    .task-list-item { list-style-type: none; display: flex; align-items: flex-start; gap: 8px; }
                </style>
            </head>
            <body>
                <h1>${title || 'Untitled'}</h1>
                ${editor.getHTML()}
            </body>
            </html>
        `;
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title || 'Untitled'}.html`;
        a.click();
        URL.revokeObjectURL(url);
        setIsExportOpen(false);
    };

    return (
        <div className="editor-container">
            {/* Navbar */}
            <nav className="editor-navbar">
                <div className="nav-left">
                    <div className="notebook-selector-wrapper">
                        <button
                            className="notebook-selector"
                            onClick={() => setIsNBSelectorOpen(!isNBSelectorOpen)}
                        >
                            <Book02Icon size={16} color={activeNotebook?.color || 'var(--text-muted)'} />
                            <span>{activeNotebook?.title || 'Overview'}</span>
                            <ArrowRight01Icon size={14} className={isNBSelectorOpen ? 'rotate-90' : ''} />
                        </button>

                        {isNBSelectorOpen && (
                            <div className="nb-dropdown">
                                <button className="nb-option" onClick={() => { onUpdate({ notebookId: null }); setIsNBSelectorOpen(false); }}>
                                    <Book02Icon size={14} />
                                    <span>Overview</span>
                                </button>
                                {notebooks.map(nb => (
                                    <button
                                        key={nb.id}
                                        className="nb-option"
                                        onClick={() => {
                                            onUpdate({ notebookId: nb.id });
                                            setIsNBSelectorOpen(false);
                                        }}
                                    >
                                        <Book02Icon size={14} color={nb.color} />
                                        <span>{nb.title}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="nav-center">
                    <div className="nav-search-container">
                        <Search01Icon size={16} className="nav-search-icon" />
                        <input
                            type="text"
                            placeholder="Find in document..."
                            value={docSearchQuery}
                            onChange={(e) => {
                                setDocSearchQuery(e.target.value);
                                setCurrentMatchIndex(0);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') findNextMatch();
                            }}
                        />
                        {docSearchQuery && (
                            <button className="nav-search-clear" onClick={() => setDocSearchQuery('')}>✕</button>
                        )}
                        <kbd className="nav-kbd">Enter ↵</kbd>
                    </div>
                </div>

                <div className="nav-right">
                    <button
                        className={`nav-action-btn ${youtubeUrl ? 'active' : ''}`}
                        onClick={() => {
                            if (youtubeUrl) {
                                setYoutubeUrl(null);
                            } else {
                                const url = prompt('Enter YouTube URL:');
                                if (url) setYoutubeUrl(url);
                            }
                        }}
                        title="Open Floating YouTube"
                    >
                        <Youtube size={20} />
                    </button>
                    <button
                        className={`nav-action-btn ${showOutline ? 'active' : ''}`}
                        onClick={() => setShowOutline(!showOutline)}
                        title="Document Outline"
                    >
                        <Menu01Icon size={20} />
                    </button>
                    <button
                        className={`nav-action-btn ${showVideoLibrary ? 'active' : ''}`}
                        onClick={() => setShowVideoLibrary(!showVideoLibrary)}
                        title="Video Library"
                    >
                        <Video size={20} />
                    </button>
                    <button className="nav-action-btn" onClick={() => setShowCommandPalette(true)} title="Command Palette">
                        <ZapIcon size={20} />
                    </button>
                    <div className="export-wrapper" ref={exportDropdownRef}>
                        <button
                            className={`nav-action-btn ${isExportOpen ? 'active' : ''}`}
                            onClick={() => setIsExportOpen(!isExportOpen)}
                            title="Export Note"
                        >
                            <Download01Icon size={20} />
                        </button>
                        {isExportOpen && (
                            <div className="export-dropdown">
                                <div className="export-dropdown-header">Export As</div>
                                <button className="export-option" onClick={exportToPDF}>
                                    <File02Icon size={18} />
                                    <div className="export-option-info">
                                        <span>PDF Document</span>
                                        <small>Perfect for printing & sharing</small>
                                    </div>
                                </button>
                                <button className="export-option" onClick={exportToMarkdown}>
                                    <File02Icon size={18} />
                                    <div className="export-option-info">
                                        <span>Markdown (.md)</span>
                                        <small>Perfect for GitHub & dev notes</small>
                                    </div>
                                </button>
                                <button className="export-option" onClick={copyAsMarkdown}>
                                    <Copy01Icon size={18} />
                                    <div className="export-option-info">
                                        <span>Copy as MD</span>
                                        <small>Paste directly into MD editors</small>
                                    </div>
                                </button>
                                <button className="export-option" onClick={exportToHTML}>
                                    <CdIcon size={18} />
                                    <div className="export-option-info">
                                        <span>HTML Web Page</span>
                                        <small>Self-contained web file</small>
                                    </div>
                                </button>
                                <button className="export-option" onClick={exportToPlainText}>
                                    <Note01Icon size={18} />
                                    <div className="export-option-info">
                                        <span>Plain Text (.txt)</span>
                                        <small>Standard text file</small>
                                    </div>
                                </button>
                                <button className="export-option" onClick={exportToImage}>
                                    <Image01Icon size={18} />
                                    <div className="export-option-info">
                                        <span>Image (.png)</span>
                                        <small>High resolution screenshot</small>
                                    </div>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            {/* Export Loading State */}
            {isExporting && (
                <div className="export-loading-overlay">
                    <div className="export-loader-content">
                        <div className="spinner"></div>
                        <span>Preparing your document...</span>
                        <small>This might take a moment based on your content</small>
                    </div>
                </div>
            )}

            {/* Floating Table of Contents */}
            {/* The TableOfContents and TableMenu are now rendered inside editor-wrapper */}

            <div className="editor-scrollable">
                <div className="editor-content-wrapper">
                    {/* Cover Image Section */}
                    {note?.coverImage ? (
                        <div className="cover-image-wrapper">
                            <img src={note.coverImage} alt="Cover" className="cover-image" />
                            <div className="cover-actions">
                                <button className="add-cover-btn" onClick={() => setShowCoverModal(true)}>
                                    <Camera01Icon size={14} />
                                    Change Cover
                                </button>
                                <button className="remove-cover-btn-inline" onClick={() => onUpdate({ coverImage: null })}>
                                    <Delete02Icon size={14} />
                                    Remove
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button className="add-cover-init-btn" onClick={() => setShowCoverModal(true)}>
                            <Image01Icon size={16} />
                            Add Cover
                        </button>
                    )}

                    <input
                        type="text"
                        className="editor-title"
                        placeholder="Untitled Note"
                        value={title}
                        onChange={(e) => {
                            setTitle(e.target.value);
                            onUpdate({ title: e.target.value });
                        }}
                    />
                    <div style={{ position: 'relative', minHeight: '80vh' }}>
                        <EditorContent editor={editor} />

                        <DrawingOverlay
                            isDrawingMode={isDrawingMode}
                            initialStrokes={note?.drawing}
                            currentColor={drawingColor}
                            currentSize={drawingSize}
                            currentTool={activeTool}
                            onSave={(strokes) => onUpdate({ ...note, drawing: strokes })}
                        />

                        {/* Drawing Toolbar UI */}
                        {isDrawingMode && (
                            <>
                                {/* Floating Style Panel (Top Right, fixed) */}
                                {activeTool === 'pen' && (
                                    <div className="drawing-style-panel" style={{
                                        position: 'fixed',
                                        top: '100px',
                                        right: '25px',
                                        zIndex: 1000,
                                        background: '#2c2c2e',
                                        border: '1px solid #444',
                                        borderRadius: '12px',
                                        padding: '16px',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '16px',
                                        boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                                        width: '160px'
                                    }}>
                                        {/* Colors Grid */}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                                            {['#ffffff', '#9ca3af', '#c084fc', '#3b82f6', '#fcd34d', '#fb923c', '#4ade80', '#f87171'].map(color => (
                                                <button
                                                    key={color}
                                                    onClick={() => setDrawingColor(color)}
                                                    style={{
                                                        width: '24px',
                                                        height: '24px',
                                                        borderRadius: '50%',
                                                        background: color,
                                                        border: drawingColor === color ? '2px solid white' : 'none',
                                                        boxShadow: drawingColor === color ? '0 0 0 2px #2c2c2e, 0 0 0 4px white' : 'none',
                                                        cursor: 'pointer',
                                                        padding: 0
                                                    }}
                                                    title={color}
                                                />
                                            ))}
                                        </div>

                                        <div style={{ height: '1px', background: '#444', width: '100%' }} />

                                        {/* Sizes */}
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            {[2, 4, 8, 12].map((size, index) => (
                                                <button
                                                    key={size}
                                                    onClick={() => setDrawingSize(size)}
                                                    style={{
                                                        width: '32px',
                                                        height: '32px',
                                                        borderRadius: '8px',
                                                        background: drawingSize === size ? '#444' : 'transparent',
                                                        color: drawingSize === size ? '#fff' : '#9ca3af',
                                                        border: 'none',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        cursor: 'pointer',
                                                        fontSize: '14px',
                                                        fontWeight: 500
                                                    }}
                                                    title={`Size ${size}`}
                                                >
                                                    {['S', 'M', 'L', 'XL'][index]}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Main Toolbar (Bottom Center, fixed) */}
                                <div className="drawing-main-toolbar" style={{
                                    position: 'fixed',
                                    bottom: '14%',
                                    left: '50%',
                                    transform: 'translateX(-50%)',
                                    zIndex: 1000,
                                    background: '#2c2c2e',
                                    border: '1px solid #444',
                                    borderRadius: '16px',
                                    padding: '8px 12px',
                                    display: 'flex',
                                    gap: '8px',
                                    boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
                                    alignItems: 'center'
                                }}>
                                    <button
                                        onClick={() => setActiveTool('select')}
                                        className={`toolbar-btn`}
                                        title="Select / Interact"
                                        style={{
                                            background: activeTool === 'select' ? '#3b82f6' : 'transparent',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '8px',
                                            color: activeTool === 'select' ? '#fff' : '#9ca3af',
                                            cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >
                                        <MousePointer2 size={20} />
                                    </button>

                                    <button
                                        onClick={() => setActiveTool('pen')}
                                        className={`toolbar-btn`}
                                        title="Pen"
                                        style={{
                                            background: activeTool === 'pen' ? '#3b82f6' : 'transparent',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '8px',
                                            color: activeTool === 'pen' ? '#fff' : '#9ca3af',
                                            cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >
                                        <Pen size={20} />
                                    </button>

                                    <button
                                        onClick={() => setActiveTool('eraser')}
                                        className={`toolbar-btn`}
                                        title="Eraser"
                                        style={{
                                            background: activeTool === 'eraser' ? '#3b82f6' : 'transparent',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '8px',
                                            color: activeTool === 'eraser' ? '#fff' : '#9ca3af',
                                            cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >
                                        <Eraser size={20} />
                                    </button>

                                    <div style={{ width: '1px', height: '24px', background: '#444', margin: '0 4px' }} />

                                    <button
                                        onClick={() => setActiveTool('rectangle')}
                                        className={`toolbar-btn`}
                                        title="Rectangle"
                                        style={{
                                            background: activeTool === 'rectangle' ? '#3b82f6' : 'transparent',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '8px',
                                            color: activeTool === 'rectangle' ? '#fff' : '#9ca3af',
                                            cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >
                                        <Square size={20} />
                                    </button>
                                    <button
                                        onClick={() => setActiveTool('circle')}
                                        className={`toolbar-btn`}
                                        title="Circle"
                                        style={{
                                            background: activeTool === 'circle' ? '#3b82f6' : 'transparent',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '8px',
                                            color: activeTool === 'circle' ? '#fff' : '#9ca3af',
                                            cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >
                                        <Circle size={20} />
                                    </button>
                                    <button
                                        onClick={() => setActiveTool('arrow')}
                                        className={`toolbar-btn`}
                                        title="Arrow"
                                        style={{
                                            background: activeTool === 'arrow' ? '#3b82f6' : 'transparent',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '8px',
                                            color: activeTool === 'arrow' ? '#fff' : '#9ca3af',
                                            cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >
                                        <ArrowUpRight size={20} />
                                    </button>

                                    <button
                                        onClick={() => {
                                            if (window.confirm('Clear all drawings?')) {
                                                onUpdate({ ...note, drawing: [] });
                                            }
                                        }}
                                        className="toolbar-btn"
                                        title="Clear All"
                                        style={{
                                            background: 'transparent',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '8px',
                                            color: '#ef4444',
                                            cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </>
                        )}

                        {showOutline && <TableOfContents editor={editor} />}

                        {editor && (
                            <BubbleMenuComponent
                                editor={editor}
                                tippyOptions={{ duration: 100, zIndex: 999, maxWidth: 'none' }}
                                shouldShow={({ editor }) => editor.isActive('table')}
                            >
                                <TableMenu editor={editor} />
                            </BubbleMenuComponent>
                        )}
                    </div>
                </div>
            </div>

            {/* Floating Quick Access Toolbar */}
            {
                editor && (
                    <div className="editor-toolbar">
                        <select
                            className="font-selector"
                            onChange={(e) => {
                                if (e.target.value === 'Inter') {
                                    editor.chain().focus().unsetFontFamily().run();
                                } else {
                                    editor.chain().focus().setFontFamily(e.target.value).run();
                                }
                            }}
                            value={editor.getAttributes('textStyle').fontFamily || 'Inter'}
                        >
                            <option value="Inter">Default</option>
                            <option value="Caveat">Handwriting</option>
                            <option value="Shadows Into Light">Journal</option>
                            <option value="Permanent Marker">Marker</option>
                            <option value="Dancing Script">Cursive</option>
                            <option value="Courier Prime">Typewriter</option>
                            <option value="Fira Code">Monospace</option>
                        </select>
                        <div className="divider" />
                        <button
                            className={`toolbar-btn ${editor.isActive('bold') ? 'is-active' : ''}`}
                            onClick={() => editor.chain().focus().toggleBold().run()}
                            title="Bold"
                        >
                            <TextBoldIcon size={18} />
                        </button>
                        <button
                            className={`toolbar-btn ${editor.isActive('italic') ? 'is-active' : ''}`}
                            onClick={() => editor.chain().focus().toggleItalic().run()}
                            title="Italic"
                        >
                            <TextItalicIcon size={18} />
                        </button>

                        <div className="divider" />

                        <button
                            className={`toolbar-btn ${editor.isActive('heading', { level: 1 }) ? 'is-active' : ''}`}
                            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                            title="Heading 1"
                        >
                            <Heading01Icon size={18} />
                        </button>
                        <button
                            className={`toolbar-btn ${editor.isActive('heading', { level: 2 }) ? 'is-active' : ''}`}
                            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                            title="Heading 2"
                        >
                            <Heading02Icon size={18} />
                        </button>

                        <div className="divider" />

                        <button
                            className={`toolbar-btn ${editor.isActive('bulletList') ? 'is-active' : ''}`}
                            onClick={() => editor.chain().focus().toggleBulletList().run()}
                            title="Bullet List"
                        >
                            <LeftToRightListBulletIcon size={18} />
                        </button>
                        <button
                            className={`toolbar-btn ${editor.isActive('taskList') ? 'is-active' : ''}`}
                            onClick={() => editor.chain().focus().toggleTaskList().run()}
                            title="Checklist"
                        >
                            <ChecklistIcon size={18} />
                        </button>

                        <div className="divider" />

                        <button
                            className={`toolbar-btn ${editor.isActive('codeBlock') ? 'is-active' : ''}`}
                            onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                            title="Code Block"
                        >
                            <CodeIcon size={18} />
                        </button>
                        <button
                            className="toolbar-btn"
                            onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
                            title="Insert Table"
                        >
                            <TableIcon size={18} />
                        </button>
                        <button
                            className={`toolbar-btn ${editor.isActive('highlight') ? 'is-active' : ''}`}
                            onClick={() => editor.chain().focus().toggleHighlight().run()}
                            title="Highlight"
                        >
                            <HighlightIcon size={18} />
                        </button>


                        <div className="divider" />

                        <button
                            className={`toolbar-btn ${isDrawingMode ? 'is-active' : ''}`}
                            onClick={() => setActiveTool(isDrawingMode ? 'select' : 'pen')}
                            title="Toggle Drawing Mode"
                        >
                            <PaintBrush01Icon size={18} />
                        </button>

                        <div className="divider" />

                        <button
                            className="toolbar-btn ai-btn"
                            onClick={() => setShowCommandPalette(true)}
                            title="Quick Actions"
                        >
                            <AiMagicIcon size={18} />
                        </button>

                        <div className="divider" />

                        <button
                            className="toolbar-btn danger"
                            onClick={() => onDeleteNote(note.id)}
                            title="Delete Note"
                        >
                            <Delete02Icon size={18} color="#ef4444" />
                        </button>
                    </div>
                )
            }

            {/* Cover Modal */}
            <Modal
                isOpen={showCoverModal}
                onCancel={() => setShowCoverModal(false)}
                title="Update Cover"
            >
                <div className="cover-modal-content">
                    <div className="cover-modal-tabs">
                        <button
                            className={`cover-tab ${coverTab === 'link' ? 'active' : ''}`}
                            onClick={() => setCoverTab('link')}
                        >
                            <Link01Icon size={16} /> Link
                        </button>
                        <button
                            className={`cover-tab ${coverTab === 'upload' ? 'active' : ''}`}
                            onClick={() => setCoverTab('upload')}
                        >
                            <Upload01Icon size={16} /> Upload
                        </button>
                    </div>

                    {coverTab === 'link' ? (
                        <div className="cover-tab-content">
                            <input
                                type="text"
                                placeholder="Paste image URL here..."
                                className="cover-link-input"
                                value={tempCoverLink}
                                onChange={(e) => setTempCoverLink(e.target.value)}
                            />
                            <button
                                className="cover-submit-btn"
                                onClick={() => {
                                    onUpdate({ coverImage: tempCoverLink });
                                    setShowCoverModal(false);
                                    setTempCoverLink('');
                                }}
                            >
                                Apply Cover
                            </button>
                        </div>
                    ) : (
                        <div className="cover-tab-content upload-tab">
                            <div
                                className="cover-drop-area"
                                onClick={() => fileInputRef.current.click()}
                            >
                                <Upload01Icon size={32} />
                                <p>Click to upload an image</p>
                                <span>Supports PNG, JPG, WEBP</span>
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                style={{ display: 'none' }}
                                onChange={handleFileUpload}
                                accept="image/*"
                            />
                        </div>
                    )}

                    {note.coverImage && (
                        <button
                            className="remove-cover-btn"
                            onClick={() => {
                                onUpdate({ coverImage: null });
                                setShowCoverModal(false);
                            }}
                        >
                            Remove Cover
                        </button>
                    )}
                </div>
            </Modal>

            {/* ... existing code ... */}
            {/* Command Palette Modal */}
            {
                showCommandPalette && (
                    <div className="palette-overlay" onClick={() => setShowCommandPalette(false)}>
                        <div className="palette-panel" onClick={e => e.stopPropagation()}>
                            <div className="palette-search">
                                <Search01Icon size={20} />
                                <input
                                    ref={paletteInputRef}
                                    type="text"
                                    placeholder="Search actions..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                                <kbd>ESC</kbd>
                            </div>
                            <div className="palette-items">
                                {filteredCommands.length > 0 ? (
                                    filteredCommands.map((item, idx) => (
                                        <button
                                            key={idx}
                                            className="palette-item"
                                            onClick={() => {
                                                item.action();
                                                setShowCommandPalette(false);
                                                setSearchQuery('');
                                            }}
                                        >
                                            <div className="palette-icon">{item.icon}</div>
                                            <span className="palette-title">{item.title}</span>
                                        </button>
                                    ))
                                ) : (
                                    <div className="palette-no-results">No actions found for "{searchQuery}"</div>
                                )}
                            </div>
                        </div>
                    </div>
                )
            }

            {/* Floating YouTube Player */}
            {
                youtubeUrl && (
                    <FloatingYouTube
                        url={youtubeUrl}
                        onClose={() => setYoutubeUrl(null)}
                    />
                )
            }

            {/* Floating Local Video Player */}
            {
                localVideo && (
                    <FloatingVideo
                        src={localVideo.url}
                        title={localVideo.name}
                        onClose={() => {
                            URL.revokeObjectURL(localVideo.url);
                            setLocalVideo(null);
                        }}
                    />
                )
            }

            {/* Video Library Panel */}
            {showVideoLibrary && (
                <div className={`video-library-panel ${showVideoLibrary ? 'open' : ''}`}>
                    <div className="library-header">
                        <h3>VIDEO LIBRARY</h3>
                        <button onClick={() => setShowVideoLibrary(false)}><X size={16} /></button>
                    </div>
                    <div className="library-content">
                        <button className="add-video-btn" onClick={() => {
                            const url = prompt('Enter YouTube or Video URL:');
                            if (url) {
                                const name = prompt('Video Name:');
                                if (name) {
                                    const library = note.videoLibrary || [];
                                    onUpdate({ videoLibrary: [...library, { name, url, type: url.includes('youtube') || url.includes('youtu.be') ? 'youtube' : 'other', date: new Date().toISOString() }] });
                                }
                            }
                        }}>
                            <Add01Icon size={14} />
                            <span>Add New Video</span>
                        </button>

                        <div className="video-list">
                            {note.videoLibrary?.length > 0 ? (
                                note.videoLibrary.map((vid, idx) => (
                                    <div key={idx} className="video-item">
                                        <div className="video-item-info" onClick={() => {
                                            if (vid.type === 'youtube') setYoutubeUrl(vid.url);
                                            else setLocalVideo({ url: vid.url, name: vid.name });
                                        }}>
                                            <div className="video-type-icon">
                                                {vid.type === 'youtube' ? <Youtube size={14} color="#ff0000" /> : <Video size={14} color="var(--accent-color)" />}
                                            </div>
                                            <div className="video-text">
                                                <span className="video-name">{vid.name}</span>
                                                <small className="video-date">{new Date(vid.date).toLocaleDateString()}</small>
                                            </div>
                                        </div>
                                        <button className="delete-video-btn" onClick={() => {
                                            const library = note.videoLibrary.filter((_, i) => i !== idx);
                                            onUpdate({ videoLibrary: library });
                                        }}>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <div className="library-empty">
                                    <Video size={32} />
                                    <p>No videos saved for this note</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Hidden File Inputs */}
            <input
                ref={videoInputRef}
                type="file"
                accept="video/*,.mkv"
                style={{ display: 'none' }}
                onChange={handleVideoSelect}
            />
        </div >
    );
};

export default Editor;
