// src/ui/components/ProjectExplorer.js
// Componente del explorador de proyectos

import React, { useState } from 'react';
import { validateProjectName, validateProjectDescription } from '../utils/input-validation';

const ProjectExplorer = ({ projects, onProjectSelect, onCreateProject }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDescription, setNewProjectDescription] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const handleCreateProject = () => {
    // Validar entrada
    const nameValidation = validateProjectName(newProjectName);
    const descriptionValidation = validateProjectDescription(newProjectDescription);
    
    if (!nameValidation.isValid || !descriptionValidation.isValid) {
      setValidationErrors({
        name: nameValidation.isValid ? null : nameValidation.errors.join(', '),
        description: descriptionValidation.isValid ? null : descriptionValidation.errors.join(', ')
      });
      return;
    }
    
    // Limpiar errores de validación
    setValidationErrors({});
    
    if (newProjectName.trim()) {
      onCreateProject({
        name: nameValidation.sanitized,
        description: descriptionValidation.sanitized
      });
      setNewProjectName('');
      setNewProjectDescription('');
      setIsCreating(false);
    }
  };

  const handleCancelCreate = () => {
    setNewProjectName('');
    setNewProjectDescription('');
    setValidationErrors({});
    setIsCreating(false);
  };

  return (
    <div className="project-explorer">
      <div className="sidebar-header">
        <span>EXPLORADOR DE PROYECTOS</span>
      </div>
      <div className="sidebar-content">
        <div className="project-actions">
          <button 
            className="create-project-btn"
            onClick={() => setIsCreating(true)}
          >
            + Nuevo Proyecto
          </button>
        </div>
        
        {isCreating && (
          <div className="create-project-form">
            <input
              type="text"
              placeholder="Nombre del proyecto"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              className={`project-input ${validationErrors.name ? 'invalid' : ''}`}
            />
            {validationErrors.name && (
              <div className="validation-error">{validationErrors.name}</div>
            )}
            <textarea
              placeholder="Descripción del proyecto"
              value={newProjectDescription}
              onChange={(e) => setNewProjectDescription(e.target.value)}
              className={`project-textarea ${validationErrors.description ? 'invalid' : ''}`}
            />
            {validationErrors.description && (
              <div className="validation-error">{validationErrors.description}</div>
            )}
            <div className="form-actions">
              <button onClick={handleCreateProject} className="btn-primary">
                Crear
              </button>
              <button onClick={handleCancelCreate} className="btn-secondary">
                Cancelar
              </button>
            </div>
          </div>
        )}
        
        <div className="project-list">
          {projects.map(project => (
            <div 
              key={project.id}
              className={`project-item ${project.status}`}
              onClick={() => onProjectSelect(project)}
            >
              <span className="project-icon">📁</span>
              <div className="project-info">
                <div className="project-name">{project.name}</div>
                <div className="project-description">{project.description}</div>
                <div className="project-meta">
                  <span className={`status-badge ${project.status}`}>
                    {project.status}
                  </span>
                  <span className="project-progress">{project.progress}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectExplorer;