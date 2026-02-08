import React, { useEffect, useState } from 'react';
import './TableOfContents.css';

const TableOfContents = ({ editor }) => {
    const [items, setItems] = useState([]);

    useEffect(() => {
        if (!editor) return;

        const updateTableOfContents = () => {
            const headings = [];
            editor.state.doc.descendants((node, pos) => {
                if (node.type.name === 'heading') {
                    headings.push({
                        level: node.attrs.level,
                        text: node.textContent,
                        id: `heading-${pos}`,
                        pos
                    });
                }
            });
            setItems(headings);
        };

        updateTableOfContents();
        editor.on('update', updateTableOfContents);

        return () => {
            editor.off('update', updateTableOfContents);
        };
    }, [editor]);

    if (items.length === 0) return null;

    const handleItemClick = (pos) => {
        editor.chain().focus().setTextSelection(pos).run();
        const domElement = editor.view.dom.querySelector(`[data-toc-id="heading-${pos}"]`);
        // We might need to implement ID attribute in heading nodes for smooth scroll, 
        // but setTextSelection moves cursor which often scrolls. 
        // For now, simpler approach.
    };

    return (
        <div className="toc-container">
            <h4 className="toc-header">Table of Contents</h4>
            <ul className="toc-list">
                {items.map((item, index) => (
                    <li
                        key={index}
                        className={`toc-item level-${item.level}`}
                        onClick={() => handleItemClick(item.pos)}
                    >
                        {item.text}
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default TableOfContents;
