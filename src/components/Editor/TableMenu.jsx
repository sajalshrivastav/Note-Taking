import React from 'react';
import {
    Add01Icon,
    Delete02Icon,
    ArrowUp01Icon,
    ArrowDown01Icon,
    ArrowLeft01Icon,
    ArrowRight01Icon,
    Table01Icon,
    Layers01Icon as MergeIcon,
    LayoutGridIcon as SplitIcon,
    LayoutGridIcon as ColumnsIcon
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
    const toggleHeaderColumn = () => editor.chain().focus().toggleHeaderColumn().run();
    const mergeCells = () => editor.chain().focus().mergeCells().run();
    const splitCell = () => editor.chain().focus().splitCell().run();

    return (
        <div className="table-menu">
            <div className="table-menu-section">
                <span className="table-menu-label">Column</span>
                <div className="table-menu-buttons">
                    <button onClick={addColumnBefore} title="Add column before">
                        <ArrowLeft01Icon size={14} />
                    </button>
                    <button onClick={addColumnAfter} title="Add column after">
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
                    </button>
                    <button onClick={addRowAfter} title="Add row after">
                        <ArrowDown01Icon size={14} />
                    </button>
                    <button onClick={deleteRow} title="Delete row" className="danger">
                        <Delete02Icon size={14} />
                    </button>
                </div>
            </div>

            <div className="table-menu-divider" />

            <div className="table-menu-section">
                <span className="table-menu-label">Cells</span>
                <div className="table-menu-buttons">
                    <button onClick={mergeCells} title="Merge Selected Cells">
                        <MergeIcon size={14} />
                    </button>
                    <button onClick={splitCell} title="Split Cell">
                        <SplitIcon size={14} />
                    </button>
                </div>
            </div>

            <div className="table-menu-divider" />

            <div className="table-menu-section">
                <span className="table-menu-label">Header</span>
                <div className="table-menu-buttons">
                    <button
                        onClick={toggleHeaderRow}
                        title="Toggle header row"
                        className={editor.isActive('table', { headerRow: true }) ? 'active' : ''}
                    >
                        <Table01Icon size={14} />
                    </button>
                    <button
                        onClick={toggleHeaderColumn}
                        title="Toggle header column"
                        className={editor.isActive('table', { headerColumn: true }) ? 'active' : ''}
                    >
                        <ColumnsIcon size={14} />
                    </button>
                </div>
            </div>

            <div className="table-menu-divider" />

            <div className="table-menu-section">
                <span className="table-menu-label">Actions</span>
                <div className="table-menu-buttons">
                    <button onClick={deleteTable} title="Delete table" className="danger">
                        <Delete02Icon size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default TableMenu;
