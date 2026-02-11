import React, { useState } from 'react';
import {
  Home01Icon,
  Search01Icon,
  Folder01Icon,
  Settings02Icon,
  Layers01Icon,
  Ticket01Icon,
  Delete02Icon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  Note01Icon,
  Add01Icon,
  Book02Icon,
  AiMagicIcon,
  PaintBrush01Icon
} from 'hugeicons-react';
import './Sidebar.css';

const Sidebar = ({
  activeTab,
  onTabChange,
  notes,
  notebooks,
  selectedNotebookId,
  onNoteClick,
  onNotebookClick,
  onCreateNotebook,
  onDeleteNotebook
}) => {
  const [isRecentOpen, setIsRecentOpen] = useState(true);
  const [isNotebooksOpen, setIsNotebooksOpen] = useState(true);

  const mainNav = [
    { id: 'home', icon: Home01Icon, label: 'Dashboard' },
    { id: 'focus', icon: AiMagicIcon, label: 'Focus' },
  ];

  const collections = [
    { id: 'whiteboard', icon: PaintBrush01Icon, label: 'Whiteboard' },
    { id: 'folders', icon: Folder01Icon, label: 'Collections' },
    { id: 'tags', icon: Ticket01Icon, label: 'Tags' },
    { id: 'trash', icon: Delete02Icon, label: 'Trash' },
  ];

  const recentNotes = notes.slice(0, 3);

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="logo-icon">
          <Layers01Icon size={14} variant="stroke" />
        </div>
        <span className="logo-text">Onyx Notes</span>
      </div>

      <div className="sidebar-scroll-content">
        <div className="sidebar-section">
          {mainNav.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id && !selectedNotebookId ? 'active' : ''}`}
              onClick={() => onTabChange(item.id)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Notebooks Accordion */}
        <div className="sidebar-section">
          <div className="sidebar-accordion">
            <div className="accordion-header-row">
              <button
                className="accordion-trigger"
                onClick={() => setIsNotebooksOpen(!isNotebooksOpen)}
              >
                <span>NOTEBOOKS</span>
                {isNotebooksOpen ? <ArrowUp01Icon size={14} /> : <ArrowDown01Icon size={14} />}
              </button>
              <button className="add-nb-btn" onClick={onCreateNotebook}>
                <Add01Icon size={14} />
              </button>
            </div>

            {isNotebooksOpen && (
              <div className="accordion-content">
                {notebooks.map((nb) => (
                  <div key={nb.id} className="sidebar-item-wrapper">
                    <button
                      className={`sidebar-note-item ${selectedNotebookId === nb.id ? 'active' : ''}`}
                      onClick={() => onNotebookClick(nb.id)}
                    >
                      <Book02Icon size={14} color={nb.color || 'var(--text-muted)'} />
                      <span>{nb.title}</span>
                    </button>
                    <button
                      className="item-delete-btn"
                      onClick={(e) => onDeleteNotebook(nb.id, e)}
                    >
                      <Delete02Icon size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Accordion */}
        <div className="sidebar-section">
          <div className="sidebar-accordion">
            <button
              className="accordion-trigger"
              onClick={() => setIsRecentOpen(!isRecentOpen)}
            >
              <span>RECENT</span>
              {isRecentOpen ? <ArrowUp01Icon size={14} /> : <ArrowDown01Icon size={14} />}
            </button>

            {isRecentOpen && (
              <div className="accordion-content">
                {recentNotes.length > 0 ? (
                  recentNotes.map((note) => (
                    <button
                      key={note.id}
                      className="sidebar-note-item"
                      onClick={() => onNoteClick(note)}
                    >
                      <Note01Icon size={14} color="var(--text-muted)" />
                      <span>{note.title || 'Untitled'}</span>
                    </button>
                  ))
                ) : (
                  <p style={{ padding: '8px 12px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    No recent notes
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="sidebar-section">
          <p className="sidebar-section-title">Workspace</p>
          <div className="collections-list">
            {collections.map((item) => (
              <button
                key={item.id}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => onTabChange(item.id)}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="sidebar-footer">
        <button
          className="user-profile"
          onClick={() => onTabChange('settings')}
        >
          <div className="avatar">SS</div>
          <span className="user-name">Sajal Shrivastav</span>
          <Settings02Icon size={16} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
        </button>
      </div>
    </aside >
  );
};

export default Sidebar;
