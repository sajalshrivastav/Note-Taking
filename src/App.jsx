import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import Editor from './components/Editor/Editor';
import './styles/index.css';

const App = () => {
  const [activeTab, setActiveTab] = useState('home');
  const [currentNote, setCurrentNote] = useState(null);
  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('onyx-notes');
    return saved ? JSON.parse(saved) : [
      {
        id: '1',
        title: 'Project Inception',
        content: '<p>The goal is to build Onyx Notes - a clean, high-density note taking app.</p>',
        pinned: true,
        tag: 'Work'
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem('onyx-notes', JSON.stringify(notes));
  }, [notes]);

  const handleUpdateNote = (updatedNote) => {
    const newNotes = notes.map(n =>
      n.id === currentNote.id ? { ...n, ...updatedNote } : n
    );
    setNotes(newNotes);
  };

  const handleCreateNote = () => {
    const newNote = {
      id: Date.now().toString(),
      title: '',
      content: '',
      pinned: false,
      tag: 'New'
    };
    setNotes([newNote, ...notes]);
    setCurrentNote(newNote);
    setActiveTab('editor');
  };

  const handleNoteClick = (note) => {
    setCurrentNote(note);
    setActiveTab('editor');
  };

  return (
    <div className="app-layout">
      <Sidebar
        activeTab={activeTab === 'editor' ? 'home' : activeTab}
        notes={notes}
        onNoteClick={handleNoteClick}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab === 'home') setCurrentNote(null);
        }}
      />

      <main style={{ display: 'flex', width: '100%', overflow: 'hidden' }}>
        {activeTab === 'home' && (
          <Dashboard
            notes={notes}
            onNoteClick={handleNoteClick}
            onCreateNote={handleCreateNote}
          />
        )}

        {activeTab === 'editor' && currentNote && (
          <Editor
            note={currentNote}
            onUpdate={handleUpdateNote}
          />
        )}
      </main>
    </div>
  );
};

export default App;
