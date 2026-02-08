import React, { useState } from 'react';
import {
    Settings01Icon,
    PaintBoardIcon,
    TextFontIcon,
    Download01Icon,
    Upload01Icon,
    Delete02Icon,
    KeyboardIcon,
    InformationCircleIcon,
    Moon02Icon,
    Sun03Icon,
    ComputerIcon,
    CheckmarkCircle02Icon,
    ArrowDown01Icon,
    ArrowUp01Icon
} from 'hugeicons-react';
import './Settings.css';

const Settings = ({ onExportData, onImportData, onClearData }) => {
    const [openSections, setOpenSections] = useState(['appearance']);
    const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark');
    const [fontSize, setFontSize] = useState(localStorage.getItem('fontSize') || 'medium');
    const [accentColor, setAccentColor] = useState(localStorage.getItem('accentColor') || '#6366f1');
    const [showConfirmClear, setShowConfirmClear] = useState(false);

    const toggleSection = (sectionId) => {
        setOpenSections(prev =>
            prev.includes(sectionId)
                ? prev.filter(id => id !== sectionId)
                : [...prev, sectionId]
        );
    };

    const handleThemeChange = (newTheme) => {
        setTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
    };

    const handleFontSizeChange = (size) => {
        setFontSize(size);
        localStorage.setItem('fontSize', size);
        document.documentElement.setAttribute('data-font-size', size);
    };

    const handleAccentColorChange = (color) => {
        setAccentColor(color);
        localStorage.setItem('accentColor', color);
        document.documentElement.style.setProperty('--accent-color', color);
    };

    const handleExport = () => {
        onExportData();
    };

    const handleImport = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const data = JSON.parse(event.target.result);
                        onImportData(data);
                    } catch (error) {
                        alert('Invalid file format');
                    }
                };
                reader.readAsText(file);
            }
        };
        input.click();
    };

    const handleClearData = () => {
        if (showConfirmClear) {
            onClearData();
            setShowConfirmClear(false);
        } else {
            setShowConfirmClear(true);
            setTimeout(() => setShowConfirmClear(false), 5000);
        }
    };

    const shortcuts = [
        { keys: ['Cmd/Ctrl', '/'], description: 'Open command palette' },
        { keys: ['Cmd/Ctrl', 'B'], description: 'Bold text' },
        { keys: ['Cmd/Ctrl', 'I'], description: 'Italic text' },
        { keys: ['Cmd/Ctrl', 'K'], description: 'Insert link' },
        { keys: ['Cmd/Ctrl', 'Shift', 'H'], description: 'Highlight text' },
        { keys: ['Cmd/Ctrl', 'Alt', '1-6'], description: 'Insert heading' },
        { keys: ['Cmd/Ctrl', 'Shift', 'L'], description: 'Bullet list' },
        { keys: ['Cmd/Ctrl', 'Shift', 'O'], description: 'Numbered list' },
        { keys: ['Cmd/Ctrl', 'Shift', 'X'], description: 'Task list' },
        { keys: ['Cmd/Ctrl', 'Shift', 'C'], description: 'Code block' },
        { keys: ['Tab'], description: 'Indent' },
        { keys: ['Shift', 'Tab'], description: 'Outdent' }
    ];

    const accentColors = [
        { name: 'Indigo', value: '#6366f1' },
        { name: 'Purple', value: '#a855f7' },
        { name: 'Pink', value: '#ec4899' },
        { name: 'Red', value: '#ef4444' },
        { name: 'Orange', value: '#f59e0b' },
        { name: 'Green', value: '#10b981' },
        { name: 'Teal', value: '#14b8a6' },
        { name: 'Blue', value: '#3b82f6' }
    ];

    const sections = [
        {
            id: 'appearance',
            title: 'Appearance',
            icon: <PaintBoardIcon size={18} />,
            content: (
                <div className="accordion-section-content">
                    <div className="setting-group">
                        <label className="setting-label">Theme</label>
                        <div className="theme-options">
                            <button
                                className={`theme-option ${theme === 'light' ? 'active' : ''}`}
                                onClick={() => handleThemeChange('light')}
                            >
                                <Sun03Icon size={20} />
                                <span>Light</span>
                            </button>
                            <button
                                className={`theme-option ${theme === 'dark' ? 'active' : ''}`}
                                onClick={() => handleThemeChange('dark')}
                            >
                                <Moon02Icon size={20} />
                                <span>Dark</span>
                            </button>
                            <button
                                className={`theme-option ${theme === 'auto' ? 'active' : ''}`}
                                onClick={() => handleThemeChange('auto')}
                            >
                                <ComputerIcon size={20} />
                                <span>Auto</span>
                            </button>
                        </div>
                    </div>

                    <div className="setting-group">
                        <label className="setting-label">Accent Color</label>
                        <div className="color-grid">
                            {accentColors.map(color => (
                                <button
                                    key={color.value}
                                    className={`color-option ${accentColor === color.value ? 'active' : ''}`}
                                    style={{ backgroundColor: color.value }}
                                    onClick={() => handleAccentColorChange(color.value)}
                                    title={color.name}
                                >
                                    {accentColor === color.value && <CheckmarkCircle02Icon size={16} color="white" />}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="setting-group">
                        <label className="setting-label">Font Size</label>
                        <div className="font-size-options">
                            <button
                                className={`font-size-option ${fontSize === 'small' ? 'active' : ''}`}
                                onClick={() => handleFontSizeChange('small')}
                            >
                                Small
                            </button>
                            <button
                                className={`font-size-option ${fontSize === 'medium' ? 'active' : ''}`}
                                onClick={() => handleFontSizeChange('medium')}
                            >
                                Medium
                            </button>
                            <button
                                className={`font-size-option ${fontSize === 'large' ? 'active' : ''}`}
                                onClick={() => handleFontSizeChange('large')}
                            >
                                Large
                            </button>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: 'editor',
            title: 'Editor',
            icon: <TextFontIcon size={18} />,
            content: (
                <div className="accordion-section-content">
                    <div className="setting-item">
                        <div className="setting-info">
                            <h3>Auto-save</h3>
                            <p>Automatically save changes as you type</p>
                        </div>
                        <label className="toggle-switch">
                            <input type="checkbox" defaultChecked />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>

                    <div className="setting-item">
                        <div className="setting-info">
                            <h3>Spell Check</h3>
                            <p>Check spelling as you write</p>
                        </div>
                        <label className="toggle-switch">
                            <input type="checkbox" defaultChecked />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>

                    <div className="setting-item">
                        <div className="setting-info">
                            <h3>Word Count</h3>
                            <p>Show word count in the editor</p>
                        </div>
                        <label className="toggle-switch">
                            <input type="checkbox" />
                            <span className="toggle-slider"></span>
                        </label>
                    </div>
                </div>
            )
        },
        {
            id: 'data',
            title: 'Data & Storage',
            icon: <Download01Icon size={18} />,
            content: (
                <div className="accordion-section-content">
                    <div className="data-actions">
                        <button className="data-action-btn" onClick={handleExport}>
                            <Download01Icon size={20} />
                            <div className="action-info">
                                <h3>Export All Data</h3>
                                <p>Download all your notes as JSON</p>
                            </div>
                        </button>

                        <button className="data-action-btn" onClick={handleImport}>
                            <Upload01Icon size={20} />
                            <div className="action-info">
                                <h3>Import Data</h3>
                                <p>Import notes from a JSON file</p>
                            </div>
                        </button>

                        <button
                            className={`data-action-btn danger ${showConfirmClear ? 'confirm' : ''}`}
                            onClick={handleClearData}
                        >
                            <Delete02Icon size={20} />
                            <div className="action-info">
                                <h3>{showConfirmClear ? 'Click again to confirm' : 'Clear All Data'}</h3>
                                <p>{showConfirmClear ? 'This action cannot be undone!' : 'Delete all notes and notebooks'}</p>
                            </div>
                        </button>
                    </div>
                </div>
            )
        },
        {
            id: 'shortcuts',
            title: 'Keyboard Shortcuts',
            icon: <KeyboardIcon size={18} />,
            content: (
                <div className="accordion-section-content">
                    <div className="shortcuts-list">
                        {shortcuts.map((shortcut, index) => (
                            <div key={index} className="shortcut-item">
                                <span className="shortcut-description">{shortcut.description}</span>
                                <div className="shortcut-keys">
                                    {shortcut.keys.map((key, i) => (
                                        <React.Fragment key={i}>
                                            <kbd>{key}</kbd>
                                            {i < shortcut.keys.length - 1 && <span className="key-separator">+</span>}
                                        </React.Fragment>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )
        },
        {
            id: 'about',
            title: 'About',
            icon: <InformationCircleIcon size={18} />,
            content: (
                <div className="accordion-section-content">
                    <div className="about-content">
                        <div className="about-logo">
                            <Settings01Icon size={48} />
                            <h3>Onyx Notes</h3>
                            <p className="version">Version 1.0.0</p>
                        </div>

                        <div className="about-info">
                            <p>A premium, local-first note-taking application built with React and Tiptap.</p>
                            <p>All your notes are stored locally in your browser for maximum privacy and speed.</p>
                        </div>

                        <div className="about-features">
                            <h4>Features</h4>
                            <ul>
                                <li>Rich text editing with drag-and-drop</li>
                                <li>Notebooks and tags for organization</li>
                                <li>YouTube embeds and link previews</li>
                                <li>Table of contents and search</li>
                                <li>Focus mode with task management</li>
                                <li>Fully offline-capable</li>
                            </ul>
                        </div>
                    </div>
                </div>
            )
        }
    ];

    return (
        <div className="settings-page">
            <header className="settings-header">
                <div className="header-title">
                    <Settings01Icon size={24} />
                    <h1>Settings</h1>
                </div>
                <p className="settings-subtitle">Customize your Onyx Notes experience</p>
            </header>

            <div className="settings-accordion-container">
                {sections.map(section => (
                    <div key={section.id} className="settings-accordion-item">
                        <button
                            className="accordion-header"
                            onClick={() => toggleSection(section.id)}
                        >
                            <div className="accordion-header-left">
                                {section.icon}
                                <span>{section.title}</span>
                            </div>
                            {openSections.includes(section.id) ? (
                                <ArrowUp01Icon size={18} />
                            ) : (
                                <ArrowDown01Icon size={18} />
                            )}
                        </button>
                        {openSections.includes(section.id) && section.content}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Settings;
