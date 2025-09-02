// src/ui/views/ProjectManagementView.js
// Vista de gestión de proyectos para Webtoon Narrador

import React, { useState, useEffect } from 'react';
import { validateProjectName, validateProjectDescription } from '../utils/input-validation';

const ProjectManagementView = ({ projects, onCreateProject, onUpdateProject, onDeleteProject }) => {
  const [isCreating, setIsCreating] = useState(false);
  const [isEditing, setIsEditing] = useState(null); // ID of project being edited
  const [formData, setFormData] = useState({
    name: '',
    description: ''
  });
  const [formErrors, setFormErrors] = useState({});
  const [searchTerm, setSearchTerm] = useState('');

  // Filter projects based on search term
  const filteredProjects = projects.filter(project => 
    project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    project.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateProject = () => {
    // Validate input
    const nameValidation = validateProjectName(formData.name);
    const descriptionValidation = validateProjectDescription(formData.description);
    
    if (!nameValidation.isValid || !descriptionValidation.isValid) {
      setFormErrors({
        name: nameValidation.isValid ? null : nameValidation.errors.join(', '),
        description: descriptionValidation.isValid ? null : descriptionValidation.errors.join(', ')
      });
      return;
    }
    
    // Clear errors
    setFormErrors({});
    
    // Create project
    onCreateProject({
      name: nameValidation.sanitized,
      description: descriptionValidation.sanitized
    });
    
    // Reset form
    setFormData({ name: '', description: '' });
    setIsCreating(false);
  };

  const handleUpdateProject = (projectId) => {
    // Validate input
    const nameValidation = validateProjectName(formData.name);
    const descriptionValidation = validateProjectDescription(formData.description);
    
    if (!nameValidation.isValid || !descriptionValidation.isValid) {
      setFormErrors({
        name: nameValidation.isValid ? null : nameValidation.errors.join(', '),
        description: descriptionValidation.isValid ? null : descriptionValidation.errors.join(', ')
      });
      return;
    }
    
    // Clear errors
    setFormErrors({});
    
    // Update project
    onUpdateProject(projectId, {
      name: nameValidation.sanitized,
      description: descriptionValidation.sanitized
    });
    
    // Reset form
    setFormData({ name: '', description: '' });
    setIsEditing(null);
  };

  const handleDeleteProject = (projectId, projectName) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar el proyecto "${projectName}"? Esta acción no se puede deshacer.`)) {
      onDeleteProject(projectId);
    }
  };

  const startEditing = (project) => {
    setFormData({
      name: project.name,
      description: project.description
    });
    setIsEditing(project.id);
    setIsCreating(false);
  };

  const cancelEditing = () => {
    setFormData({ name: '', description: '' });
    setFormErrors({});
    setIsEditing(null);
    setIsCreating(false);
  };

  const startCreating = () => {
    setFormData({ name: '', description: '' });
    setFormErrors({});
    setIsCreating(true);
    setIsEditing(null);
  };

  return (
    <div className="project-management-view">
      <div className="view-header">
        <h1>Gestión de Proyectos</h1>
        <div className="header-actions">
          <div className="search-box">
            <input
              type="text"
              placeholder="Buscar proyectos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
          <button 
            className="btn-primary"
            onClick={startCreating}
          >
            + Nuevo Proyecto
          </button>
        </div>
      </div>

      {/* Create/Edit Form */}
      {(isCreating || isEditing) && (
        <div className="project-form">
          <h2>{isCreating ? 'Crear Nuevo Proyecto' : 'Editar Proyecto'}</h2>
          <div className="form-group">
            <label htmlFor="project-name">Nombre del Proyecto</label>
            <input
              id="project-name"
              type="text"
              placeholder="Nombre del proyecto"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={`form-input ${formErrors.name ? 'invalid' : ''}`}
            />
            {formErrors.name && (
              <div className="validation-error">{formErrors.name}</div>
            )}
          </div>
          
          <div className="form-group">
            <label htmlFor="project-description">Descripción</label>
            <textarea
              id="project-description"
              placeholder="Descripción del proyecto"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className={`form-textarea ${formErrors.description ? 'invalid' : ''}`}
              rows="3"
            />
            {formErrors.description && (
              <div className="validation-error">{formErrors.description}</div>
            )}
          </div>
          
          <div className="form-actions">
            <button 
              className="btn-primary"
              onClick={() => isCreating ? handleCreateProject() : handleUpdateProject(isEditing)}
            >
              {isCreating ? 'Crear Proyecto' : 'Guardar Cambios'}
            </button>
            <button 
              className="btn-secondary"
              onClick={cancelEditing}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Projects List */}
      <div className="projects-list">
        <h2>Proyectos ({filteredProjects.length})</h2>
        {filteredProjects.length === 0 ? (
          <div className="no-projects">
            {searchTerm ? 'No se encontraron proyectos que coincidan con la búsqueda.' : 'No hay proyectos aún. Crea tu primer proyecto para comenzar.'}
          </div>
        ) : (
          <div className="projects-grid">
            {filteredProjects.map(project => (
              <div key={project.id} className="project-card">
                <div className="project-card-header">
                  <h3>{project.name}</h3>
                  <div className="project-actions">
                    <button 
                      className="btn-icon"
                      onClick={() => startEditing(project)}
                      title="Editar proyecto"
                    >
                      ✏️
                    </button>
                    <button 
                      className="btn-icon danger"
                      onClick={() => handleDeleteProject(project.id, project.name)}
                      title="Eliminar proyecto"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                <p className="project-description">{project.description}</p>
                <div className="project-meta">
                  <span className={`status-badge ${project.status}`}>
                    {project.status}
                  </span>
                  <span className="project-progress">{project.progress}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectManagementView;