import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer } from '@tiptap/react';
import LinkCardComponent from './LinkCardComponent';

export const LinkCard = Node.create({
    name: 'linkCard',

    group: 'block',

    atom: true,

    draggable: true,

    addAttributes() {
        return {
            href: {
                default: null, // Allow no href
            },
            title: {
                default: null,
            }
        };
    },

    parseHTML() {
        return [
            {
                tag: 'div[data-type="link-card"]',
            },
        ];
    },

    renderHTML({ HTMLAttributes }) {
        return ['div', mergeAttributes(HTMLAttributes, { 'data-type': 'link-card' })];
    },

    addNodeView() {
        return ReactNodeViewRenderer(LinkCardComponent);
    },
});
