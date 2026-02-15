import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import Editor from './components/Editor/Editor';
import Notebooks from './components/Notebooks/Notebooks';
import Tags from './components/Tags/Tags';
import Trash from './components/Trash/Trash';
import Settings from './components/Settings/Settings';
import Whiteboard from './components/Whiteboard/Whiteboard';
import Modal from './components/UI/Modal';
import { AlertCircleIcon, InformationCircleIcon } from 'hugeicons-react';
import './styles/index.css';

const App = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [currentNote, setCurrentNote] = useState(null);
  const [selectedNotebookId, setSelectedNotebookId] = useState(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [modalConfig, setModalConfig] = useState({ isOpen: false });

  const [notebooks, setNotebooks] = useState(() => {
    const saved = localStorage.getItem('onyx-notebooks');
    return saved ? JSON.parse(saved) : [
      { id: 'nb-1', title: 'Personal', color: '#3b82f6' },
      { id: 'nb-2', title: 'Work', color: '#10b981' }
    ];
  });

  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('onyx-notes');
    return saved ? JSON.parse(saved) : [
      {
        id: '1',
        title: 'Project Inception',
        content: '<p>The goal is to build Onyx Notes - a clean, high-density note taking app.</p>',
        pinned: true,
        tag: 'Work',
        notebookId: 'nb-2'
      }
    ];
  });

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('onyx-tasks');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('onyx-notes', JSON.stringify(notes));
    } catch (e) {
      if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
        alert('Storage limit reached! Please try using smaller images or removing some content.');
      } else {
        console.error('Failed to save notes:', e);
      }
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem('onyx-notebooks', JSON.stringify(notebooks));
    } catch (e) {
      console.error('Failed to save notebooks:', e);
    }
  }, [notebooks]);

  useEffect(() => {
    try {
      localStorage.setItem('onyx-tasks', JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks:', e);
    }
  }, [tasks]);

  const handleExportData = () => {
    const data = {
      notes,
      notebooks,
      tasks,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `onyx-notes-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportData = (data) => {
    if (data.notes) setNotes(data.notes);
    if (data.notebooks) setNotebooks(data.notebooks);
    if (data.tasks) setTasks(data.tasks);
    alert('Data imported successfully!');
  };

  const handleClearData = () => {
    if (confirm('Are you absolutely sure? This will delete ALL your notes, notebooks, and tasks permanently!')) {
      setNotes([]);
      setNotebooks([]);
      setTasks([]);
      setCurrentNote(null);
      setSelectedNotebookId(null);
      localStorage.clear();
      alert('All data has been cleared.');
    }
  };

  const handleUpdateNote = (updatedNote) => {
    const newNotes = notes.map(n =>
      n.id === currentNote.id ? { ...n, ...updatedNote } : n
    );
    setNotes(newNotes);
    if (currentNote.id === currentNote.id) {
      setCurrentNote(prev => ({ ...prev, ...updatedNote }));
    }
  };

  const handleDeleteNotebook = (nbId, e) => {
    e.stopPropagation();
    const nb = notebooks.find(n => n.id === nbId);

    setModalConfig({
      isOpen: true,
      title: 'Delete Notebook',
      icon: <AlertCircleIcon size={24} color="#ef4444" />,
      onCancel: () => setModalConfig({ isOpen: false }),
      children: <p className="modal-message">Are you sure you want to delete <b>{nb?.title}</b>? All notes inside will be moved to Overview.</p>,
      footer: (
        <>
          <button className="modal-btn-secondary" onClick={() => setModalConfig({ isOpen: false })}>Cancel</button>
          <button className="modal-btn-primary danger" onClick={() => {
            setNotebooks(notebooks.filter(nb => nb.id !== nbId));
            setNotes(notes.map(n => n.notebookId === nbId ? { ...n, notebookId: null } : n));
            if (selectedNotebookId === nbId) setSelectedNotebookId(null);
            setModalConfig({ isOpen: false });
          }}>Delete</button>
        </>
      )
    });
  };

  const handleUpdateNotebook = (id, updates) => {
    setNotebooks(notebooks.map(nb => nb.id === id ? { ...nb, ...updates } : nb));
  };

  const handleCreateNotebook = () => {
    let notebookTitle = '';
    setModalConfig({
      isOpen: true,
      title: 'New Notebook',
      icon: <InformationCircleIcon size={24} color="var(--accent-color)" />,
      onCancel: () => setModalConfig({ isOpen: false }),
      children: (
        <div className="modal-input-wrapper">
          <p className="modal-message">Enter a name for your new workspace collection.</p>
          <input
            type="text"
            className="modal-input"
            autoFocus
            placeholder="e.g., University, Travel..."
            onChange={(e) => notebookTitle = e.target.value}
            onKeyDown={(e) => {
              if (e.key === 'Enter') confirmCreate();
            }}
          />
        </div>
      ),
      footer: (
        <>
          <button className="modal-btn-secondary" onClick={() => setModalConfig({ isOpen: false })}>Cancel</button>
          <button className="modal-btn-primary" onClick={() => confirmCreate()}>Create</button>
        </>
      )
    });

    const confirmCreate = () => {
      if (notebookTitle.trim()) {
        const newNotebook = {
          id: `nb-${Date.now()}`,
          title: notebookTitle,
          color: '#' + Math.floor(Math.random() * 16777215).toString(16)
        };
        setNotebooks(prev => [...prev, newNotebook]);
        setModalConfig({ isOpen: false });
      }
    };
  };

  const handleCreateNote = (notebookId = null) => {
    const newNote = {
      id: Date.now().toString(),
      title: '',
      content: '',
      pinned: false,
      tag: 'New',
      notebookId: notebookId || selectedNotebookId
    };
    setNotes([newNote, ...notes]);
    setCurrentNote(newNote);
    setActiveTab('editor');
  };

  const handleNoteClick = (note) => {
    setCurrentNote(note);
    setActiveTab('editor');
  };

  const handleNotebookClick = (nbId) => {
    setSelectedNotebookId(nbId);
    setActiveTab('home');
    setCurrentNote(null);
  };

  const executeDeleteNote = (noteId) => {
    setNotes(notes.map(n => n.id === noteId ? { ...n, trashed: true } : n));
    if (currentNote?.id === noteId) {
      setCurrentNote(null);
      setActiveTab('home');
    }
    setModalConfig({ isOpen: false });
  };

  const handleDeleteNote = (noteId) => {
    const noteToDelete = notes.find(n => n.id === noteId);
    setModalConfig({
      isOpen: true,
      title: 'Move to Trash',
      icon: <AlertCircleIcon size={24} color="#ef4444" />,
      onCancel: () => setModalConfig({ isOpen: false }),
      children: <p className="modal-message">Are you sure you want to move <b>{noteToDelete?.title || 'Untitled Note'}</b> to trash?</p>,
      footer: (
        <>
          <button className="modal-btn-secondary" onClick={() => setModalConfig({ isOpen: false })}>Cancel</button>
          <button className="modal-btn-primary danger" onClick={() => executeDeleteNote(noteId)}>Move to Trash</button>
        </>
      )
    });
  };

  const handleDeleteForever = (noteId) => {
    setNotes(notes.filter(n => n.id !== noteId));
  };

  const handleRestoreNote = (noteId) => {
    setNotes(notes.map(n => n.id === noteId ? { ...n, trashed: false } : n));
  };

  const filteredNotes = selectedNotebookId
    ? notes.filter(n => n.notebookId === selectedNotebookId && !n.trashed)
    : notes.filter(n => !n.trashed);

  const currentNotebook = notebooks.find(nb => nb.id === selectedNotebookId);

  return (
    <div className={`app-layout ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        activeTab={activeTab === 'editor' ? 'home' : activeTab}
        notes={notes}
        notebooks={notebooks}
        selectedNotebookId={selectedNotebookId}
        onNoteClick={handleNoteClick}
        onNotebookClick={handleNotebookClick}
        onCreateNotebook={handleCreateNotebook}
        onDeleteNotebook={handleDeleteNotebook}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab === 'home' || tab === 'focus') {
            setCurrentNote(null);
            setSelectedNotebookId(null);
          }
        }}
      />

      <main style={{ display: 'flex', width: '100%', overflow: 'hidden' }}>
        {activeTab === 'home' && (
          <Dashboard
            notes={filteredNotes}
            title={currentNotebook ? currentNotebook.title : 'Overview'}
            onNoteClick={handleNoteClick}
            onCreateNote={() => handleCreateNote(selectedNotebookId)}
            onDeleteNote={handleDeleteNote}
          />
        )}

        {activeTab === 'editor' && currentNote && (
          <Editor
            note={currentNote}
            notebooks={notebooks}
            onUpdate={handleUpdateNote}
            onDeleteNote={handleDeleteNote}
          />
        )}

        {activeTab === 'notebooks' && (
          <Notebooks
            notes={notes}
            notebooks={notebooks}
            onCreateNotebook={handleCreateNotebook}
            onDeleteNotebook={handleDeleteNotebook}
            onUpdateNotebook={handleUpdateNotebook}
            onNoteClick={handleNoteClick}
            onUpdateNote={handleUpdateNote}
          />
        )}

        {activeTab === 'tags' && (
          <Tags
            notes={notes}
            onNoteClick={handleNoteClick}
          />
        )}

        {activeTab === 'trash' && (
          <Trash
            notes={notes}
            onDeleteForever={handleDeleteForever}
            onRestore={handleRestoreNote}
          />
        )}

        {activeTab === 'settings' && (
          <Settings
            onExportData={handleExportData}
            onImportData={handleImportData}
            onClearData={handleClearData}
          />
        )}

        {activeTab === 'whiteboard' && (
          <Whiteboard />
        )}

      </main>

      <Modal
        isOpen={modalConfig.isOpen}
        title={modalConfig.title}
        icon={modalConfig.icon}
        onCancel={modalConfig.onCancel}
        footer={modalConfig.footer}
      >
        {modalConfig.children}
      </Modal>
    </div>
  );
};

export default App;
