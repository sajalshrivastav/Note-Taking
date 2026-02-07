import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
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
    Search01Icon
} from 'hugeicons-react';

const CommandList = forwardRef((props, ref) => {
    const [selectedIndex, setSelectedIndex] = useState(0);

    const selectItem = (index) => {
        const item = props.items[index];
        if (item) {
            props.command(item);
        }
    };

    const upHandler = () => {
        setSelectedIndex((selectedIndex + props.items.length - 1) % props.items.length);
    };

    const downHandler = () => {
        setSelectedIndex((selectedIndex + 1) % props.items.length);
    };

    const enterHandler = () => {
        selectItem(selectedIndex);
    };

    useEffect(() => setSelectedIndex(0), [props.items]);

    useImperativeHandle(ref, () => ({
        onKeyDown: ({ event }) => {
            if (event.key === 'ArrowUp') {
                upHandler();
                return true;
            }
            if (event.key === 'ArrowDown') {
                downHandler();
                return true;
            }
            if (event.key === 'Enter') {
                enterHandler();
                return true;
            }
            return false;
        },
    }));

    const getShortcut = (title) => {
        switch (title) {
            case 'Text': return 'p';
            case 'Heading 1': return '#';
            case 'Heading 2': return '##';
            case 'Bullet List': return '-';
            case 'Numbered List': return '1.';
            default: return '';
        }
    }

    return (
        <div className="slash-command-list">
            <div
                className="slash-command-search"
                onClick={() => props.editor.commands.focus()}
            >
                <Search01Icon size={14} color="var(--text-muted)" />
                <input
                    type="text"
                    placeholder="Type to search..."
                    value={props.query || ''}
                    className="slash-search-input"
                    onChange={() => { }} /* Mirrors editor query */
                    autoFocus
                />
            </div>

            <div className="slash-command-header">Basic blocks</div>

            <div className="slash-command-items-container">
                {props.items.length ? (
                    props.items.map((item, index) => (
                        <button
                            className={`slash-command-item ${index === selectedIndex ? 'is-selected' : ''}`}
                            key={index}
                            onClick={() => selectItem(index)}
                        >
                            <div className="slash-command-icon">
                                {item.icon}
                            </div>
                            <div className="slash-command-text">
                                <span className="slash-command-title">{item.title}</span>
                            </div>
                            <div className="slash-command-shortcut">
                                {getShortcut(item.title)}
                            </div>
                        </button>
                    ))
                ) : (
                    <div className="slash-command-no-result">No blocks found</div>
                )}
            </div>

            <div className="slash-command-footer">
                <span>Select with <span className="key">⏎</span></span>
                <span className="shortcut">esc</span>
            </div>
        </div>
    );
});

export default CommandList;
