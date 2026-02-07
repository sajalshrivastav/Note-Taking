import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import Editor from './components/Editor/Editor';
import Modal from './components/UI/Modal';
import './styles/index.css';

const App = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [currentNote, setCurrentNote] = useState(null);
  const [selectedNotebookId, setSelectedNotebookId] = useState(null);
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

  useEffect(() => {
    localStorage.setItem('onyx-notes', JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('onyx-notebooks', JSON.stringify(notebooks));
  }, [notebooks]);

  const handleUpdateNote = (updatedNote) => {
    const newNotes = notes.map(n =>
      n.id === currentNote.id ? { ...n, ...updatedNote } : n
    );
    setNotes(newNotes);

    // Update currentNote state so Editor UI (like notebook selector) stays in sync
    if (currentNote.id === currentNote.id) {
      setCurrentNote(prev => ({ ...prev, ...updatedNote }));
    }
  };

  const handleDeleteNotebook = (nbId, e) => {
    e.stopPropagation();
    setModalConfig({
      isOpen: true,
      title: 'Delete Notebook',
      message: 'Are you sure you want to delete this notebook? All notes inside will be moved to Overview.',
      type: 'danger',
      confirmLabel: 'Delete',
      onConfirm: () => {
        setNotebooks(notebooks.filter(nb => nb.id !== nbId));
        setNotes(notes.map(n => n.notebookId === nbId ? { ...n, notebookId: null } : n));
        if (selectedNotebookId === nbId) setSelectedNotebookId(null);
        setModalConfig({ isOpen: false });
      },
      onCancel: () => setModalConfig({ isOpen: false })
    });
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

  const handleCreateNotebook = () => {
    const title = prompt('Enter notebook name:');
    if (title) {
      const newNotebook = {
        id: `nb-${Date.now()}`,
        title,
        color: '#' + Math.floor(Math.random() * 16777215).toString(16)
      };
      setNotebooks([...notebooks, newNotebook]);
    }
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

  const filteredNotes = selectedNotebookId
    ? notes.filter(n => n.notebookId === selectedNotebookId)
    : notes;

  const currentNotebook = notebooks.find(nb => nb.id === selectedNotebookId);

  return (
    <div className="app-layout">
      <Sidebar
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
          if (tab === 'home') {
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
          />
        )}

        {activeTab === 'editor' && currentNote && (
          <Editor
            note={currentNote}
            notebooks={notebooks}
            onUpdate={handleUpdateNote}
          />
        )}
      </main>

      <Modal
        {...modalConfig}
      />
    </div>
  );
};

export default App;
