import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import {
    Heading01Icon,
    Heading02Icon,
    LeftToRightListBulletIcon,
    LeftToRightListNumberIcon,
    LeftToRightBlockQuoteIcon,
    CodeIcon,
    TextIcon,
    Task01Icon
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

    return (
        <div className="slash-command-list">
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
                            <span className="slash-command-description">{item.description}</span>
                        </div>
                    </button>
                ))
            ) : (
                <div className="slash-command-no-result">No results</div>
            )}
        </div>
    );
});

export default CommandList;
