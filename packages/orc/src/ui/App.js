// src/ui/App.js
// Componente principal de la aplicación

import React, { useState, useEffect, Suspense, lazy } from 'react';
import ProjectExplorer from './components/ProjectExplorer';
import ChatBotPanel from './components/ChatBotPanel';
import { validateProjectId } from './utils/input-validation';

// Lazy load non-critical components
const DashboardView = lazy(() => import('./views/DashboardView'));
const ProjectView = lazy(() => import('./views/ProjectView'));
const ExplorerView = lazy(() => import('./views/ExplorerView'));
const SearchView = lazy(() => import('./views/SearchView'));
const GitView = lazy(() => import('./views/GitView'));
const DebugView = lazy(() => import('./views/DebugView'));
const ExtensionsView = lazy(() => import('./views/ExtensionsView'));
const MonitoringView = lazy(() => import('./views/MonitoringView'));
const ProjectManagementView = lazy(() => import('./views/ProjectManagementView'));
const WorkflowView = lazy(() => import('./views/WorkflowView'));
const MediaEditorView = lazy(() => import('./views/MediaEditorView'));
const SettingsView = lazy(() => import('./views/SettingsView'));

const { ipcRenderer } = window.electronAPI;

const App = () => {
  const [projects, setProjects] = useState([
    {
      id: '1',
      name: 'Proyecto Ejemplo',
      description: 'Un ejemplo de proyecto',
      status: 'completed',
      progress: 100
    },
    {
      id: '2',
      name: 'Mi Webtoon',
      description: 'Mi primera historia',
      status: 'processing',
      progress: 50
    }
  ]);
  const [activeProject, setActiveProject] = useState(null);
  const [activeView, setActiveView] = useState('dashboard');
  const [isConnected, setIsConnected] = useState(false);
  const [workflowStatus, setWorkflowStatus] = useState({
    activeWorkflows: 0,
    completedWorkflows: 0,
    failedWorkflows: 0,
    queueLength: 0
  });
  const [mediaItems, setMediaItems] = useState([]);
  const [settings, setSettings] = useState({
    general: {
      language: 'es',
      theme: 'dark',
      autoSave: true,
      notifications: true
    },
    performance: {
      logLevel: 'info',
      maxLogSize: 10,
      logFilesToKeep: 5,
      enableMetrics: true
    },
    ai: {
      model: 'mistral-7b',
      temperature: 0.7,
      maxTokens: 2000,
      enableChatHistory: true
    },
    storage: {
      projectsPath: './projects',
      tempPath: './temp',
      autoCleanup: true,
      tempRetentionDays: 7
    }
  });

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        console.log('Solicitando proyectos al OrC...');
        const response = await ipcRenderer.invoke('orc:get-projects');
        if (response.success) {
          setProjects(response.projects);
          setIsConnected(true);
          console.log('Proyectos cargados y OrC conectado.');
        } else {
          console.error('Error al cargar proyectos:', response.error);
          setIsConnected(false);
        }
      } catch (error) {
        console.error('Error IPC al cargar proyectos:', error);
        setIsConnected(false);
      }
    };

    fetchProjects();

    // Listen for OrC ready/error events
    ipcRenderer.on('orc-ready', (event, data) => {
      console.log('OrC ready event received:', data);
      setIsConnected(true);
    });
    ipcRenderer.on('orc-error', (event, data) => {
      console.error('OrC error event received:', data);
      setIsConnected(false);
    });

    return () => {
      ipcRenderer.removeAllListeners('orc-ready');
      ipcRenderer.removeAllListeners('orc-error');
    };
  }, []);

  const handleCreateProject = async (projectData) => {
    try {
      console.log('Solicitando creación de proyecto al OrC:', projectData.name);
      const response = await ipcRenderer.invoke('orc:create-project', projectData);
      if (response.success) {
        setProjects(prev => [...prev, response.project]);
        setActiveProject(response.project);
        setActiveView('project');
        console.log('Proyecto creado exitosamente:', response.project.name);
      } else {
        console.error('Error al crear proyecto:', response.error);
      }
    } catch (error) {
      console.error('Error IPC al crear proyecto:', error);
    }
  };

  const handleUpdateProject = async (projectId, projectData) => {
    try {
      console.log('Solicitando actualización de proyecto al OrC:', projectId);
      const response = await ipcRenderer.invoke('orc:update-project', projectId, projectData);
      if (response.success) {
        setProjects(prev => prev.map(project => 
          project.id === projectId ? { ...project, ...response.project } : project
        ));
        if (activeProject && activeProject.id === projectId) {
          setActiveProject({ ...activeProject, ...response.project });
        }
        console.log('Proyecto actualizado exitosamente:', response.project.name);
      } else {
        console.error('Error al actualizar proyecto:', response.error);
      }
    } catch (error) {
      console.error('Error IPC al actualizar proyecto:', error);
    }
  };

  const handleDeleteProject = async (projectId) => {
    try {
      console.log('Solicitando eliminación de proyecto al OrC:', projectId);
      const response = await ipcRenderer.invoke('orc:delete-project', projectId);
      if (response.success) {
        setProjects(prev => prev.filter(project => project.id !== projectId));
        if (activeProject && activeProject.id === projectId) {
          setActiveProject(null);
          setActiveView('dashboard');
        }
        console.log('Proyecto eliminado exitosamente');
      } else {
        console.error('Error al eliminar proyecto:', response.error);
      }
    } catch (error) {
      console.error('Error IPC al eliminar proyecto:', error);
    }
  };

  const handleProjectSelect = async (project) => {
    // Validar ID del proyecto
    const idValidation = validateProjectId(project.id);
    if (!idValidation.isValid) {
      console.error('Invalid project ID:', idValidation.errors.join(', '));
      return;
    }
    
    try {
      console.log('Solicitando detalles del proyecto al OrC:', idValidation.sanitized);
      const response = await ipcRenderer.invoke('orc:get-project', idValidation.sanitized);
      if (response.success) {
        setActiveProject(response.project);
        setActiveView('project');
        console.log('Detalles del proyecto cargados:', response.project.name);
      } else {
        console.error('Error al cargar detalles del proyecto:', response.error);
      }
    } catch (error) {
      console.error('Error IPC al cargar detalles del proyecto:', error);
    }
  };

  const handleProcessText = async (projectId, textContent) => {
    // Validar ID del proyecto
    const idValidation = validateProjectId(projectId);
    if (!idValidation.isValid) {
      throw new Error(`Invalid project ID: ${idValidation.errors.join(', ')}`);
    }
    
    try {
      console.log('Solicitando procesamiento de texto al OrC:', idValidation.sanitized);
      const response = await ipcRenderer.invoke('orc:process-text', idValidation.sanitized, textContent);
      if (response.success) {
        console.log('Texto procesado exitosamente:', response.result);
        return response.result;
      } else {
        console.error('Error al procesar texto:', response.error);
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Error IPC al procesar texto:', error);
      throw error;
    }
  };

  const handleExecuteWorkflow = async (projectId, textContent, editData) => {
    // Validar ID del proyecto
    const idValidation = validateProjectId(projectId);
    if (!idValidation.isValid) {
      throw new Error(`Invalid project ID: ${idValidation.errors.join(', ')}`);
    }
    
    try {
      console.log('Solicitando ejecución de flujo de trabajo al OrC:', idValidation.sanitized);
      const response = await ipcRenderer.invoke('orc:execute-workflow', idValidation.sanitized, textContent, editData);
      if (response.success) {
        console.log('Flujo de trabajo ejecutado exitosamente:', response.result);
        return response.result;
      } else {
        console.error('Error al ejecutar flujo de trabajo:', response.error);
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Error IPC al ejecutar flujo de trabajo:', error);
      throw error;
    }
  };

  const handleSaveProject = async (projectId, projectData) => {
    // Validar ID del proyecto
    const idValidation = validateProjectId(projectId);
    if (!idValidation.isValid) {
      console.error('Invalid project ID:', idValidation.errors.join(', '));
      return;
    }
    
    try {
      console.log('Solicitando guardar proyecto al OrC:', idValidation.sanitized);
      const response = await ipcRenderer.invoke('orc:save-project', idValidation.sanitized, projectData);
      if (response.success) {
        console.log('Proyecto guardado exitosamente:', response.project);
        // Opcional: actualizar el estado local de proyectos si el backend devuelve el proyecto actualizado
        // setProjects(prev => prev.map(project => project.id === projectId ? response.project : project));
      } else {
        console.error('Error al guardar proyecto:', response.error);
      }
    } catch (error) {
      console.error('Error IPC al guardar proyecto:', error);
    }
  };

  const handleEditMedia = async (mediaId, editData) => {
    try {
      console.log('Solicitando edición de medio al OrC:', mediaId);
      const response = await ipcRenderer.invoke('orc:edit-media', mediaId, editData);
      if (response.success) {
        console.log('Medio editado exitosamente:', response.result);
        return response.result;
      } else {
        console.error('Error al editar medio:', response.error);
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Error IPC al editar medio:', error);
      throw error;
    }
  };

  const handleSaveMedia = async (mediaId, saveData) => {
    try {
      console.log('Solicitando guardado de medio al OrC:', mediaId);
      const response = await ipcRenderer.invoke('orc:save-media', mediaId, saveData);
      if (response.success) {
        console.log('Medio guardado exitosamente:', response.result);
        return response.result;
      } else {
        console.error('Error al guardar medio:', response.error);
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Error IPC al guardar medio:', error);
      throw error;
    }
  };

  const handleSaveSettings = async (newSettings) => {
    try {
      console.log('Solicitando guardado de configuración al OrC');
      const response = await ipcRenderer.invoke('orc:save-settings', newSettings);
      if (response.success) {
        setSettings(newSettings);
        console.log('Configuración guardada exitosamente');
        return response.result;
      } else {
        console.error('Error al guardar configuración:', response.error);
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Error IPC al guardar configuración:', error);
      throw error;
    }
  };

  const handleResetSettings = async () => {
    try {
      console.log('Solicitando restablecimiento de configuración al OrC');
      const response = await ipcRenderer.invoke('orc:reset-settings');
      if (response.success) {
        setSettings(response.settings);
        console.log('Configuración restablecida exitosamente');
        return response.settings;
      } else {
        console.error('Error al restablecer configuración:', response.error);
        throw new Error(response.error);
      }
    } catch (error) {
      console.error('Error IPC al restablecer configuración:', error);
      throw error;
    }
  };

  const handleSendMessage = async (message) => {
    try {
      console.log('Enviando mensaje al chatbot a través de OrC:', message);
      const response = await ipcRenderer.invoke('orc-chatbot-message', message);
      if (response.success) {
        console.log('Respuesta del chatbot:', response.response);
        // Aquí podrías actualizar el estado de la UI con la respuesta del chatbot
      } else {
        console.error('Error al enviar mensaje al chatbot:', response.error);
      }
    } catch (error) {
      console.error('Error IPC al enviar mensaje al chatbot:', error);
    }
  };

  const handleViewChange = (view) => {
    setActiveView(view);
    if (view !== 'project') {
      setActiveProject(null);
    }
  };

  // Loading component for Suspense
  const LoadingComponent = () => (
    <div className="view-placeholder">
      <h2>Cargando...</h2>
      <p>Por favor espere mientras se carga el contenido.</p>
    </div>
  );

  return (
    <div className="app">
      <div className="title-bar">
        <div className="title-bar-text">Webtoon Narrador - OrC</div>
        <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
          {isConnected ? '● Conectado' : '● Desconectado'}
        </div>
      </div>
      
      <div className="main-container">
        <div className="activity-bar">
          <div 
            className={`activity-item ${activeView === 'dashboard' ? 'active' : ''}`} 
            title="Dashboard"
            onClick={() => handleViewChange('dashboard')}
          >
            🏠
          </div>
          <div 
            className={`activity-item ${activeView === 'projects' ? 'active' : ''}`} 
            title="Proyectos"
            onClick={() => handleViewChange('projects')}
          >
            📁
          </div>
          <div 
            className={`activity-item ${activeView === 'workflow' ? 'active' : ''}`} 
            title="Flujo de Trabajo"
            onClick={() => handleViewChange('workflow')}
          >
            ⚙️
          </div>
          <div 
            className={`activity-item ${activeView === 'media' ? 'active' : ''}`} 
            title="Editor Multimedia"
            onClick={() => handleViewChange('media')}
          >
            🎨
          </div>
          <div 
            className={`activity-item ${activeView === 'explorer' ? 'active' : ''}`} 
            title="Explorador"
            onClick={() => handleViewChange('explorer')}
          >
            📁
          </div>
          <div 
            className={`activity-item ${activeView === 'search' ? 'active' : ''}`} 
            title="Buscar"
            onClick={() => handleViewChange('search')}
          >
            🔍
          </div>
          <div 
            className={`activity-item ${activeView === 'git' ? 'active' : ''}`} 
            title="Git"
            onClick={() => handleViewChange('git')}
          >
            🐙
          </div>
          <div 
            className={`activity-item ${activeView === 'debug' ? 'active' : ''}`} 
            title="Depuración"
            onClick={() => handleViewChange('debug')}
          >
            🐞
          </div>
          <div 
            className={`activity-item ${activeView === 'monitoring' ? 'active' : ''}`} 
            title="Monitoreo"
            onClick={() => handleViewChange('monitoring')}
          >
            📊
          </div>
          <div 
            className={`activity-item ${activeView === 'settings' ? 'active' : ''}`} 
            title="Configuración"
            onClick={() => handleViewChange('settings')}
          >
            ⚙️
          </div>
          <div 
            className={`activity-item ${activeView === 'extensions' ? 'active' : ''}`} 
            title="Extensiones"
            onClick={() => handleViewChange('extensions')}
          >
            🧩
          </div>
        </div>
        
        <div className="content-area">
          <div className="sidebar">
            <ProjectExplorer 
              projects={projects}
              onProjectSelect={handleProjectSelect}
              onCreateProject={handleCreateProject}
            />
          </div>
          
          <div className="main-view">
            {activeView === 'dashboard' && (
              <Suspense fallback={<LoadingComponent />}>
                <DashboardView 
                  projects={projects}
                  onProjectSelect={handleProjectSelect}
                />
              </Suspense>
            )}
            {activeView === 'projects' && (
              <Suspense fallback={<LoadingComponent />}>
                <ProjectManagementView
                  projects={projects}
                  onCreateProject={handleCreateProject}
                  onUpdateProject={handleUpdateProject}
                  onDeleteProject={handleDeleteProject}
                />
              </Suspense>
            )}
            {activeView === 'project' && activeProject && (
              <Suspense fallback={<LoadingComponent />}>
                <ProjectView
                  project={activeProject}
                  onProcessText={handleProcessText}
                  onSaveProject={handleSaveProject}
                />
              </Suspense>
            )}
            {activeView === 'workflow' && (
              <Suspense fallback={<LoadingComponent />}>
                <WorkflowView
                  activeProject={activeProject}
                  workflowStatus={workflowStatus}
                  onExecuteWorkflow={handleExecuteWorkflow}
                />
              </Suspense>
            )}
            {activeView === 'media' && (
              <Suspense fallback={<LoadingComponent />}>
                <MediaEditorView
                  activeProject={activeProject}
                  mediaItems={mediaItems}
                  onEditMedia={handleEditMedia}
                  onSaveMedia={handleSaveMedia}
                />
              </Suspense>
            )}
            {activeView === 'explorer' && (
              <Suspense fallback={<LoadingComponent />}>
                <ExplorerView />
              </Suspense>
            )}
            {activeView === 'search' && (
              <Suspense fallback={<LoadingComponent />}>
                <SearchView />
              </Suspense>
            )}
            {activeView === 'git' && (
              <Suspense fallback={<LoadingComponent />}>
                <GitView />
              </Suspense>
            )}
            {activeView === 'debug' && (
              <Suspense fallback={<LoadingComponent />}>
                <DebugView />
              </Suspense>
            )}
            {activeView === 'monitoring' && (
              <Suspense fallback={<LoadingComponent />}>
                <MonitoringView />
              </Suspense>
            )}
            {activeView === 'settings' && (
              <Suspense fallback={<LoadingComponent />}>
                <SettingsView
                  currentSettings={settings}
                  onSaveSettings={handleSaveSettings}
                  onResetSettings={handleResetSettings}
                />
              </Suspense>
            )}
            {activeView === 'extensions' && (
              <Suspense fallback={<LoadingComponent />}>
                <ExtensionsView />
              </Suspense>
            )}
          </div>
        </div>
        
        <ChatBotPanel onSendMessage={handleSendMessage} />
      </div>
      
      <div className="status-bar">
        <div>OrC v1.0.0</div>
        <div>{isConnected ? 'Listo' : 'Conectando...'}</div>
      </div>
    </div>
  );
};

export default App;