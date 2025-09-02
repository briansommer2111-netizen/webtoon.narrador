// src/ui/views/WorkflowView.js
// Vista de visualización y monitoreo de flujos de trabajo para Webtoon Narrador

import React, { useState, useEffect } from 'react';

const WorkflowView = ({ activeProject, workflowStatus, onExecuteWorkflow }) => {
  const [selectedStep, setSelectedStep] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState(null);
  const [textContent, setTextContent] = useState('');
  const [editData, setEditData] = useState({});

  // Mock workflow steps for demonstration
  const workflowSteps = [
    { id: 'step1', name: 'Reconocimiento de Entidades', status: 'completed', duration: '2.5s' },
    { id: 'step2', name: 'Generación de Guion', status: 'completed', duration: '1.8s' },
    { id: 'step3', name: 'Creación de Personajes', status: 'completed', duration: '3.2s' },
    { id: 'step4', name: 'Generación de Escenas', status: 'completed', duration: '4.1s' },
    { id: 'step5', name: 'Creación de Contenido Multimedia', status: 'processing', duration: '0s' },
    { id: 'step6', name: 'Ensamblaje de Video', status: 'pending', duration: '0s' },
    { id: 'step7', name: 'Edición Final', status: 'pending', duration: '0s' }
  ];

  const handleExecuteWorkflow = async () => {
    if (!activeProject || !textContent.trim()) return;
    
    setIsExecuting(true);
    setExecutionResult(null);
    
    try {
      const result = await onExecuteWorkflow(activeProject.id, textContent, editData);
      setExecutionResult(result);
    } catch (error) {
      setExecutionResult({ error: error.message });
    } finally {
      setIsExecuting(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#4ec9b0';
      case 'processing': return '#d7ba7d';
      case 'pending': return '#888888';
      case 'error': return '#f48771';
      default: return '#888888';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return '✓';
      case 'processing': return '⏳';
      case 'pending': return '○';
      case 'error': return '✗';
      default: return '○';
    }
  };

  return (
    <div className="workflow-view">
      <div className="view-header">
        <h1>Flujo de Trabajo</h1>
        <div className="project-info">
          {activeProject ? (
            <>
              <span className="project-name">{activeProject.name}</span>
              <span className="project-status">{activeProject.status}</span>
            </>
          ) : (
            <span>Selecciona un proyecto para ver su flujo de trabajo</span>
          )}
        </div>
      </div>

      {activeProject ? (
        <div className="workflow-content">
          {/* Workflow Visualization */}
          <div className="workflow-visualization">
            <h2>Visualización del Flujo</h2>
            <div className="workflow-steps">
              {workflowSteps.map((step, index) => (
                <div 
                  key={step.id} 
                  className={`workflow-step ${selectedStep === step.id ? 'selected' : ''}`}
                  onClick={() => setSelectedStep(step.id)}
                >
                  <div className="step-indicator">
                    <span 
                      className="step-status" 
                      style={{ color: getStatusColor(step.status) }}
                    >
                      {getStatusIcon(step.status)}
                    </span>
                    <div className="step-connector" />
                  </div>
                  <div className="step-content">
                    <div className="step-name">{step.name}</div>
                    <div className="step-duration">{step.duration}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Workflow Controls */}
          <div className="workflow-controls">
            <h2>Controles de Ejecución</h2>
            <div className="control-group">
              <label>Texto de Entrada</label>
              <textarea
                placeholder="Ingresa el texto para procesar..."
                value={textContent}
                onChange={(e) => setTextContent(e.target.value)}
                className="text-input"
                rows="6"
              />
            </div>
            
            <div className="control-group">
              <label>Datos de Edición (Opcional)</label>
              <textarea
                placeholder="Datos de edición en formato JSON..."
                value={JSON.stringify(editData, null, 2)}
                onChange={(e) => {
                  try {
                    setEditData(JSON.parse(e.target.value));
                  } catch (error) {
                    // Ignore invalid JSON
                  }
                }}
                className="json-input"
                rows="4"
              />
            </div>
            
            <div className="control-actions">
              <button 
                className="btn-primary"
                onClick={handleExecuteWorkflow}
                disabled={isExecuting || !textContent.trim()}
              >
                {isExecuting ? 'Ejecutando...' : 'Ejecutar Flujo de Trabajo'}
              </button>
            </div>
            
            {executionResult && (
              <div className={`execution-result ${executionResult.error ? 'error' : 'success'}`}>
                <h3>Resultado de Ejecución</h3>
                {executionResult.error ? (
                  <div className="error-message">
                    <p>{executionResult.error}</p>
                  </div>
                ) : (
                  <div className="success-message">
                    <pre>{JSON.stringify(executionResult, null, 2)}</pre>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Workflow Status */}
          <div className="workflow-status">
            <h2>Estado del Sistema</h2>
            <div className="status-grid">
              <div className="status-card">
                <div className="status-value">{workflowStatus.activeWorkflows || 0}</div>
                <div className="status-label">Flujos Activos</div>
              </div>
              <div className="status-card">
                <div className="status-value">{workflowStatus.completedWorkflows || 0}</div>
                <div className="status-label">Flujos Completados</div>
              </div>
              <div className="status-card">
                <div className="status-value">{workflowStatus.failedWorkflows || 0}</div>
                <div className="status-label">Flujos Fallidos</div>
              </div>
              <div className="status-card">
                <div className="status-value">{workflowStatus.queueLength || 0}</div>
                <div className="status-label">En Cola</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="no-project-selected">
          <p>Selecciona un proyecto del explorador para ver y gestionar su flujo de trabajo.</p>
        </div>
      )}
    </div>
  );
};

export default WorkflowView;