import { ReactRenderer } from '@tiptap/react';
import tippy from 'tippy.js';
import React from 'react';
import CommandList from './CommandList';
import {
    Heading01Icon,
    Heading02Icon,
    LeftToRightListBulletIcon,
    LeftToRightListNumberIcon,
    LeftToRightBlockQuoteIcon,
    CodeIcon,
    TextIcon,
    Task01Icon,
    Image01Icon,
    PaintBrush01Icon,
    TableIcon
} from 'hugeicons-react';

export default {
    items: ({ query }) => {
        return [
            {
                title: 'Text',
                description: 'Just start typing with plain text.',
                icon: <TextIcon size={18} />,
                command: ({ editor, range }) => {
                    editor.chain().focus().deleteRange(range).setParagraph().run();
                },
            },
            {
                title: 'Table',
                description: 'Insert a 3x3 table.',
                icon: <TableIcon size={18} />,
                command: ({ editor, range }) => {
                    editor.chain().focus().deleteRange(range).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
                },
            },
            {
                title: 'Heading 1',
                description: 'Big section heading.',
                icon: <Heading01Icon size={18} />,
                command: ({ editor, range }) => {
                    editor.chain().focus().deleteRange(range).setNode('heading', { level: 1 }).run();
                },
            },
            {
                title: 'Heading 2',
                description: 'Medium section heading.',
                icon: <Heading02Icon size={18} />,
                command: ({ editor, range }) => {
                    editor.chain().focus().deleteRange(range).setNode('heading', { level: 2 }).run();
                },
            },
            {
                title: 'Bullet List',
                description: 'Create a simple bulleted list.',
                icon: <LeftToRightListBulletIcon size={18} />,
                command: ({ editor, range }) => {
                    editor.chain().focus().deleteRange(range).toggleBulletList().run();
                },
            },
            {
                title: 'Numbered List',
                description: 'Create a list with numbering.',
                icon: <LeftToRightListNumberIcon size={18} />,
                command: ({ editor, range }) => {
                    editor.chain().focus().deleteRange(range).toggleOrderedList().run();
                },
            },
            {
                title: 'Quote',
                description: 'Capture a quotation.',
                icon: <LeftToRightBlockQuoteIcon size={18} />,
                command: ({ editor, range }) => {
                    editor.chain().focus().deleteRange(range).toggleBlockquote().run();
                },
            },
            {
                title: 'Code',
                description: 'Add a code block.',
                icon: <CodeIcon size={18} />,
                command: ({ editor, range }) => {
                    editor.chain().focus().deleteRange(range).toggleCodeBlock().run();
                },
            },
            {
                title: 'Image',
                description: 'Insert an image from a URL.',
                icon: <Image01Icon size={18} />,
                command: ({ editor, range }) => {
                    const url = window.prompt('Enter image URL');
                    if (url) {
                        editor.chain().focus().deleteRange(range).setImage({ src: url }).run();
                    }
                },
            },
        ].filter(item => item.title.toLowerCase().startsWith(query.toLowerCase()));
    },

    render: () => {
        let component;
        let popup;

        return {
            onStart: props => {
                component = new ReactRenderer(CommandList, {
                    props,
                    editor: props.editor,
                });

                if (!props.clientRect) {
                    return;
                }

                popup = tippy('body', {
                    getReferenceClientRect: props.clientRect,
                    appendTo: () => document.body,
                    content: component.element,
                    showOnCreate: true,
                    interactive: true,
                    trigger: 'manual',
                    placement: 'bottom-start',
                    popperOptions: {
                        modifiers: [
                            {
                                name: 'flip',
                                options: {
                                    fallbackPlacements: ['top-start'],
                                },
                            },
                        ],
                    },
                });
            },

            onUpdate(props) {
                component.updateProps(props);

                if (!props.clientRect) {
                    return;
                }

                popup[0].setProps({
                    getReferenceClientRect: props.clientRect,
                });
            },

            onKeyDown(props) {
                if (props.event.key === 'Escape') {
                    popup[0].hide();
                    return true;
                }
                return component.ref?.onKeyDown(props);
            },

            onExit() {
                if (popup && popup[0]) {
                    popup[0].destroy();
                }
                if (component) {
                    component.destroy();
                }
            },
        };
    },
};
