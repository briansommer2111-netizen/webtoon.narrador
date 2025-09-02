// src/ui/views/ProjectView.js
// Vista detallada de un proyecto

import React, { useState, Suspense, lazy } from 'react';
import { validateLongText, validateProjectId } from '../utils/input-validation';

// Lazy load the TextEditor component since it's heavy (uses Monaco Editor)
const TextEditor = lazy(() => import('../components/TextEditor'));

const ProjectView = ({ project, onProcessText, onSaveProject }) => {
  const [textContent, setTextContent] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingResult, setProcessingResult] = useState(null);
  const [validationError, setValidationError] = useState('');

  const handleProcessText = async () => {
    // Validar entrada
    const textValidation = validateLongText(textContent);
    const idValidation = validateProjectId(project.id);
    
    if (!textValidation.isValid) {
      setValidationError(textValidation.errors.join(', '));
      return;
    }
    
    if (!idValidation.isValid) {
      setValidationError(`Invalid project ID: ${idValidation.errors.join(', ')}`);
      return;
    }
    
    // Limpiar error de validación
    setValidationError('');
    
    if (!textContent.trim()) return;
    
    setIsProcessing(true);
    try {
      const result = await onProcessText(idValidation.sanitized, textValidation.sanitized);
      setProcessingResult(result);
    } catch (error) {
      console.error('Error procesando texto:', error);
      setProcessingResult({ error: error.message });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSaveProject = () => {
    // Validar ID del proyecto
    const idValidation = validateProjectId(project.id);
    if (!idValidation.isValid) {
      setValidationError(`Invalid project ID: ${idValidation.errors.join(', ')}`);
      return;
    }
    
    // Limpiar error de validación
    setValidationError('');
    
    onSaveProject(idValidation.sanitized, { textContent });
  };

  // Loading component for Suspense
  const LoadingComponent = () => (
    <div className="view-placeholder">
      <h2>Cargando editor de texto...</h2>
      <p>Por favor espere mientras se carga el editor.</p>
    </div>
  );

  return (
    <div className="project-view">
      <div className="project-header">
        <h1>{project.name}</h1>
        <p>{project.description}</p>
        <div className="project-status-bar">
          <span className={`status-badge ${project.status}`}>
            {project.status}
          </span>
          <span className="progress-text">{project.progress}% completado</span>
        </div>
      </div>

      <div className="project-content">
        {validationError && (
          <div className="validation-error-banner">
            {validationError}
          </div>
        )}
        
        <div className="editor-section">
          <div className="section-header">
            <h2>Editor de Texto</h2>
            <div className="editor-actions">
              <button 
                onClick={handleProcessText} 
                disabled={isProcessing || !textContent.trim()}
                className="btn-primary"
              >
                {isProcessing ? 'Procesando...' : 'Procesar Texto'}
              </button>
              <button onClick={handleSaveProject} className="btn-secondary">
                Guardar
              </button>
            </div>
          </div>
          
          <Suspense fallback={<LoadingComponent />}>
            <TextEditor
              value={textContent}
              onChange={setTextContent}
              language="plaintext"
              height="300px"
            />
          </Suspense>
        </div>

        {processingResult && (
          <div className="results-section">
            <div className="section-header">
              <h2>Resultados del Procesamiento</h2>
            </div>
            
            {processingResult.error ? (
              <div className="error-message">
                <h3>Error</h3>
                <p>{processingResult.error}</p>
              </div>
            ) : (
              <div className="processing-results">
                <h3>Entidades Extraídas</h3>
                <pre>{JSON.stringify(processingResult, null, 2)}</pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectView;