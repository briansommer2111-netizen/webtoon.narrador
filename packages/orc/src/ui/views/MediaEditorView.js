// src/ui/views/MediaEditorView.js
// Vista de edición de contenido multimedia para Webtoon Narrador

import React, { useState, useEffect } from 'react';

const MediaEditorView = ({ activeProject, mediaItems, onEditMedia, onSaveMedia }) => {
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [editMode, setEditMode] = useState(null); // 'image', 'audio', 'video', 'metadata'
  const [editData, setEditData] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveResult, setSaveResult] = useState(null);

  // Filter media items for the active project
  const projectMediaItems = activeProject && mediaItems 
    ? mediaItems.filter(item => item.projectId === activeProject.id)
    : [];

  const handleSelectMedia = (mediaItem) => {
    setSelectedMedia(mediaItem);
    setEditData({
      ...mediaItem,
      metadata: mediaItem.metadata || {}
    });
    setEditMode(null);
    setSaveResult(null);
  };

  const handleEditChange = (field, value) => {
    setEditData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleMetadataChange = (key, value) => {
    setEditData(prev => ({
      ...prev,
      metadata: {
        ...prev.metadata,
        [key]: value
      }
    }));
  };

  const handleSaveChanges = async () => {
    if (!selectedMedia || !activeProject) return;
    
    setIsSaving(true);
    setSaveResult(null);
    
    try {
      await onSaveMedia(selectedMedia.id, editData);
      setSaveResult({ success: true, message: 'Cambios guardados exitosamente' });
    } catch (error) {
      setSaveResult({ success: false, message: error.message });
    } finally {
      setIsSaving(false);
    }
  };

  const renderMediaPreview = (mediaItem) => {
    switch (mediaItem.type) {
      case 'image':
        return (
          <div className="media-preview image-preview">
            <img 
              src={mediaItem.url} 
              alt={mediaItem.name} 
              onError={(e) => {
                e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iIzMzMyIvPjx0ZXh0IHg9IjUwIiB5PSI1NSIgZm9udC1mYW1pbHk9IkFyaWFsIiBmb250LXNpemU9IjEyIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBmaWxsPSIjOTk5Ij5JbWFnZTwvdGV4dD48L3N2Zz4=';
              }}
            />
          </div>
        );
      case 'audio':
        return (
          <div className="media-preview audio-preview">
            <div className="audio-icon">🎵</div>
            <audio controls>
              <source src={mediaItem.url} type={mediaItem.mimeType} />
              Tu navegador no soporta el elemento de audio.
            </audio>
          </div>
        );
      case 'video':
        return (
          <div className="media-preview video-preview">
            <div className="video-icon">🎬</div>
            <video controls width="100%">
              <source src={mediaItem.url} type={mediaItem.mimeType} />
              Tu navegador no soporta el elemento de video.
            </video>
          </div>
        );
      default:
        return (
          <div className="media-preview default-preview">
            <div className="file-icon">📁</div>
            <div className="file-name">{mediaItem.name}</div>
          </div>
        );
    }
  };

  return (
    <div className="media-editor-view">
      <div className="view-header">
        <h1>Editor de Contenido Multimedia</h1>
        <div className="project-info">
          {activeProject ? (
            <>
              <span className="project-name">{activeProject.name}</span>
              <span className="media-count">{projectMediaItems.length} elementos</span>
            </>
          ) : (
            <span>Selecciona un proyecto para editar su contenido multimedia</span>
          )}
        </div>
      </div>

      {activeProject ? (
        <div className="media-editor-content">
          {/* Media Library */}
          <div className="media-library">
            <h2>Biblioteca de Medios</h2>
            {projectMediaItems.length === 0 ? (
              <div className="no-media">
                <p>No hay elementos multimedia en este proyecto aún.</p>
              </div>
            ) : (
              <div className="media-grid">
                {projectMediaItems.map(item => (
                  <div 
                    key={item.id} 
                    className={`media-item ${selectedMedia?.id === item.id ? 'selected' : ''}`}
                    onClick={() => handleSelectMedia(item)}
                  >
                    <div className="media-thumbnail">
                      {renderMediaPreview(item)}
                    </div>
                    <div className="media-info">
                      <div className="media-name">{item.name}</div>
                      <div className="media-type">{item.type}</div>
                      <div className="media-size">{item.size}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Media Editor */}
          {selectedMedia && (
            <div className="media-editor">
              <div className="editor-header">
                <h2>Editando: {selectedMedia.name}</h2>
                <div className="editor-tabs">
                  <button 
                    className={editMode === null ? 'active' : ''}
                    onClick={() => setEditMode(null)}
                  >
                    General
                  </button>
                  <button 
                    className={editMode === 'metadata' ? 'active' : ''}
                    onClick={() => setEditMode('metadata')}
                  >
                    Metadatos
                  </button>
                  <button 
                    className={editMode === 'effects' ? 'active' : ''}
                    onClick={() => setEditMode('effects')}
                  >
                    Efectos
                  </button>
                </div>
              </div>

              <div className="editor-content">
                {editMode === null && (
                  <div className="general-edit">
                    <div className="form-group">
                      <label>Nombre</label>
                      <input
                        type="text"
                        value={editData.name || ''}
                        onChange={(e) => handleEditChange('name', e.target.value)}
                        className="form-input"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Descripción</label>
                      <textarea
                        value={editData.description || ''}
                        onChange={(e) => handleEditChange('description', e.target.value)}
                        className="form-textarea"
                        rows="3"
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Tipo</label>
                      <select
                        value={editData.type || ''}
                        onChange={(e) => handleEditChange('type', e.target.value)}
                        className="form-select"
                      >
                        <option value="image">Imagen</option>
                        <option value="audio">Audio</option>
                        <option value="video">Video</option>
                        <option value="document">Documento</option>
                      </select>
                    </div>
                  </div>
                )}

                {editMode === 'metadata' && (
                  <div className="metadata-edit">
                    <h3>Metadatos</h3>
                    <div className="metadata-grid">
                      <div className="form-group">
                        <label>Autor</label>
                        <input
                          type="text"
                          value={editData.metadata?.author || ''}
                          onChange={(e) => handleMetadataChange('author', e.target.value)}
                          className="form-input"
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Fecha de Creación</label>
                        <input
                          type="date"
                          value={editData.metadata?.createdDate || ''}
                          onChange={(e) => handleMetadataChange('createdDate', e.target.value)}
                          className="form-input"
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Etiquetas</label>
                        <input
                          type="text"
                          value={editData.metadata?.tags?.join(', ') || ''}
                          onChange={(e) => handleMetadataChange('tags', e.target.value.split(',').map(tag => tag.trim()))}
                          className="form-input"
                          placeholder="Separadas por comas"
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>Licencia</label>
                        <input
                          type="text"
                          value={editData.metadata?.license || ''}
                          onChange={(e) => handleMetadataChange('license', e.target.value)}
                          className="form-input"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {editMode === 'effects' && (
                  <div className="effects-edit">
                    <h3>Efectos y Filtros</h3>
                    <div className="effects-grid">
                      <div className="effect-group">
                        <label>
                          <input 
                            type="checkbox" 
                            checked={editData.effects?.blur || false}
                            onChange={(e) => handleEditChange('effects', { 
                              ...editData.effects, 
                              blur: e.target.checked 
                            })}
                          />
                          Desenfoque
                        </label>
                      </div>
                      
                      <div className="effect-group">
                        <label>
                          <input 
                            type="checkbox" 
                            checked={editData.effects?.grayscale || false}
                            onChange={(e) => handleEditChange('effects', { 
                              ...editData.effects, 
                              grayscale: e.target.checked 
                            })}
                          />
                          Escala de Grises
                        </label>
                      </div>
                      
                      <div className="effect-group">
                        <label>
                          Brillo: {editData.effects?.brightness || 100}%
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="200"
                          value={editData.effects?.brightness || 100}
                          onChange={(e) => handleEditChange('effects', { 
                            ...editData.effects, 
                            brightness: parseInt(e.target.value) 
                          })}
                          className="effect-slider"
                        />
                      </div>
                      
                      <div className="effect-group">
                        <label>
                          Contraste: {editData.effects?.contrast || 100}%
                        </label>
                        <input
                          type="range"
                          min="0"
                          max="200"
                          value={editData.effects?.contrast || 100}
                          onChange={(e) => handleEditChange('effects', { 
                            ...editData.effects, 
                            contrast: parseInt(e.target.value) 
                          })}
                          className="effect-slider"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="editor-actions">
                  <button 
                    className="btn-primary"
                    onClick={handleSaveChanges}
                    disabled={isSaving}
                  >
                    {isSaving ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                  <button 
                    className="btn-secondary"
                    onClick={() => {
                      setSelectedMedia(null);
                      setEditMode(null);
                      setSaveResult(null);
                    }}
                  >
                    Cerrar
                  </button>
                </div>

                {saveResult && (
                  <div className={`save-result ${saveResult.success ? 'success' : 'error'}`}>
                    {saveResult.message}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="no-project-selected">
          <p>Selecciona un proyecto del explorador para editar su contenido multimedia.</p>
        </div>
      )}
    </div>
  );
};

export default MediaEditorView;