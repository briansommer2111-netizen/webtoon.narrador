// src/ui/components/TextEditor.js
// Componente de editor de texto con Monaco Editor

import React, { useState, useRef, useEffect } from 'react';
import Editor from '@monaco-editor/react';

const TextEditor = ({ 
  value = '', 
  onChange, 
  language = 'plaintext',
  theme = 'vs-dark',
  height = '400px',
  onMount
}) => {
  const [code, setCode] = useState(value);
  const editorRef = useRef(null);

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    if (onMount) {
      onMount(editor, monaco);
    }
  };

  const handleEditorChange = (value, event) => {
    setCode(value);
    if (onChange) {
      onChange(value, event);
    }
  };

  return (
    <div className="text-editor">
      <Editor
        height={height}
        language={language}
        theme={theme}
        value={code}
        onChange={handleEditorChange}
        onMount={handleEditorDidMount}
        options={{
          minimap: { enabled: true },
          fontSize: 14,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          wordWrap: 'on',
          wrappingIndent: 'indent',
          suggestOnTriggerCharacters: true,
          quickSuggestions: true,
          tabSize: 2,
          insertSpaces: true
        }}
      />
    </div>
  );
};

export default TextEditor;