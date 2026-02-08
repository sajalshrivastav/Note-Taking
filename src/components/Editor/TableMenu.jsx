import React from 'react';
import {
    Add01Icon,
    Delete02Icon,
    ArrowUp01Icon,
    ArrowDown01Icon,
    ArrowLeft01Icon,
    ArrowRight01Icon,
    Table01Icon
} from 'hugeicons-react';
import './TableMenu.css';

const TableMenu = ({ editor }) => {
    if (!editor) return null;

    const addColumnBefore = () => editor.chain().focus().addColumnBefore().run();
    const addColumnAfter = () => editor.chain().focus().addColumnAfter().run();
    const deleteColumn = () => editor.chain().focus().deleteColumn().run();
    const addRowBefore = () => editor.chain().focus().addRowBefore().run();
    const addRowAfter = () => editor.chain().focus().addRowAfter().run();
    const deleteRow = () => editor.chain().focus().deleteRow().run();
    const deleteTable = () => editor.chain().focus().deleteTable().run();
    const toggleHeaderRow = () => editor.chain().focus().toggleHeaderRow().run();

    return (
        <div className="table-menu">
            <div className="table-menu-section">
                <span className="table-menu-label">Column</span>
                <div className="table-menu-buttons">
                    <button onClick={addColumnBefore} title="Add column before">
                        <ArrowLeft01Icon size={14} />
                        <Add01Icon size={12} />
                    </button>
                    <button onClick={addColumnAfter} title="Add column after">
                        <Add01Icon size={12} />
                        <ArrowRight01Icon size={14} />
                    </button>
                    <button onClick={deleteColumn} title="Delete column" className="danger">
                        <Delete02Icon size={14} />
                    </button>
                </div>
            </div>

            <div className="table-menu-divider" />

            <div className="table-menu-section">
                <span className="table-menu-label">Row</span>
                <div className="table-menu-buttons">
                    <button onClick={addRowBefore} title="Add row before">
                        <ArrowUp01Icon size={14} />
                        <Add01Icon size={12} />
                    </button>
                    <button onClick={addRowAfter} title="Add row after">
                        <Add01Icon size={12} />
                        <ArrowDown01Icon size={14} />
                    </button>
                    <button onClick={deleteRow} title="Delete row" className="danger">
                        <Delete02Icon size={14} />
                    </button>
                </div>
            </div>

            <div className="table-menu-divider" />

            <div className="table-menu-section">
                <span className="table-menu-label">Table</span>
                <div className="table-menu-buttons">
                    <button onClick={toggleHeaderRow} title="Toggle header row">
                        <Table01Icon size={14} />
                    </button>
                    <button onClick={deleteTable} title="Delete table" className="danger">
                        <Delete02Icon size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TableMenu;
