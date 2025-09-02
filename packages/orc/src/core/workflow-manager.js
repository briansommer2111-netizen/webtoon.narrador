// src/core/workflow-manager.js
// Gestor de flujo de trabajo para el módulo OrC

const RetryUtils = require('../utils/retry-utils');
const FallbackUtils = require('../utils/fallback-utils');

class WorkflowManager {
  /**
   * Constructor del gestor de flujo de trabajo
   * @param {Object} moduleCoordinator - Coordinador de módulos
   * @param {Object} config - Configuración del gestor
   */
  constructor(moduleCoordinator, config = {}) {
    if (!moduleCoordinator) {
      throw new Error('Se requiere un coordinador de módulos para inicializar el gestor de flujo de trabajo');
    }
    
    this.moduleCoordinator = moduleCoordinator;
    this.config = {
      autoSave: config.autoSave !== false,
      maxRetries: config.maxRetries || 3,
      retryDelay: config.retryDelay || 1000,
      enableOptionalFeatures: config.enableOptionalFeatures !== false, // Por defecto habilitado
      optionalFeatureTimeout: config.optionalFeatureTimeout || 5000,
      ...config
    };
    this.currentProject = null;
    this.workflowSteps = [];
    this.currentStep = 0;
    this.initialized = false;
    this.projects = new Map(); // Cache local de proyectos
    this.optionalFeaturesStatus = new Map(); // Estado de características opcionales
  }

  /**
   * Inicializa el gestor de flujo de trabajo
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      console.log('Inicializando gestor de flujo de trabajo...');
      
      // Inicialización de recursos necesarios
      this.initialized = true;
      console.log('Gestor de flujo de trabajo inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando gestor de flujo de trabajo:', error);
      throw new Error(`Fallo en inicialización del gestor de flujo de trabajo: ${error.message}`);
    }
  }

  /**
   * Cierra el gestor de flujo de trabajo
   * @returns {Promise<void>}
   */
  async close() {
    try {
      console.log('Cerrando gestor de flujo de trabajo...');
      
      // Liberar recursos
      this.currentProject = null;
      this.workflowSteps = [];
      this.currentStep = 0;
      this.projects.clear();
      this.initialized = false;
      
      console.log('Gestor de flujo de trabajo cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando gestor de flujo de trabajo:', error);
      throw new Error(`Fallo en cierre del gestor de flujo de trabajo: ${error.message}`);
    }
  }

  /**
   * Crea un nuevo proyecto con manejo de errores mejorado
   * @param {Object} projectData - Datos del proyecto
   * @returns {Promise<Object>} Proyecto creado
   */
  async createProject(projectData) {
    // Validar entrada
    if (!projectData || typeof projectData !== 'object') {
      throw new Error('Datos de proyecto inválidos: se requiere un objeto');
    }
    
    if (!projectData.name || typeof projectData.name !== 'string') {
      throw new Error('Nombre de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!this.initialized) {
      throw new Error('Gestor de flujo de trabajo no inicializado');
    }
    
    try {
      console.log('Creando nuevo proyecto:', projectData.name);
      
      // Crear proyecto en SPM a través del coordinador
      const project = await this._retryOperation(
        () => this.moduleCoordinator.createProject(projectData),
        'crear proyecto'
      );
      
      this.currentProject = project;
      
      // Almacenar en caché local
      if (project && project.id) {
        this.projects.set(project.id, project);
      }
      
      // Inicializar pasos de flujo de trabajo
      this.workflowSteps = [
        { name: 'text_processing', completed: false },
        { name: 'content_generation', completed: false },
        { name: 'video_assembly', completed: false },
        { name: 'content_editing', completed: false }
      ];
      this.currentStep = 0;
      
      console.log('Proyecto creado correctamente');
      return project;
    } catch (error) {
      console.error('Error creando proyecto:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('duplicate')) {
        throw new Error(`Proyecto con nombre "${projectData.name}" ya existe: ${error.message}`);
      } else if (error.message.includes('validation')) {
        throw new Error(`Error de validación en datos del proyecto: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al crear proyecto: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Tiempo de espera agotado al crear proyecto: ${error.message}`);
      }
      
      throw new Error(`Fallo al crear proyecto: ${error.message}`);
    }
  }

  /**
   * Procesa el texto del proyecto con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @param {string} textContent - Contenido de texto
   * @returns {Promise<Object>} Resultado del procesamiento
   */
  async processText(projectId, textContent) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!textContent || typeof textContent !== 'string') {
      throw new Error('Contenido de texto inválido: se requiere una cadena no vacía');
    }
    
    if (!this.initialized) {
      throw new Error('Gestor de flujo de trabajo no inicializado');
    }
    
    try {
      console.log(`Procesando texto para proyecto ${projectId}`);
      
      // Procesar texto a través del coordinador
      const result = await this._retryOperation(
        () => this.moduleCoordinator.processText(projectId, textContent),
        'procesar texto'
      );
      
      // Marcar paso como completado
      if (this.workflowSteps[0]) {
        this.workflowSteps[0].completed = true;
      }
      
      // Actualizar proyecto en caché
      if (this.currentProject && this.currentProject.id === projectId) {
        this.currentProject = { ...this.currentProject, ...result };
        this.projects.set(projectId, this.currentProject);
      }
      
      console.log('Texto procesado correctamente');
      return result;
    } catch (error) {
      console.error('Error procesando texto:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`Módulo no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('processing')) {
        throw new Error(`Error durante el procesamiento de texto: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al procesar texto: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Tiempo de espera agotado al procesar texto: ${error.message}`);
      }
      
      throw new Error(`Fallo al procesar texto: ${error.message}`);
    }
  }

  /**
   * Genera contenido multimedia con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Resultado de la generación
   */
  async generateContent(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!this.initialized) {
      throw new Error('Gestor de flujo de trabajo no inicializado');
    }
    
    try {
      console.log(`Generando contenido para proyecto ${projectId}`);
      
      // Generar contenido a través del coordinador
      const result = await this._retryOperation(
        () => this.moduleCoordinator.generateContent(projectId),
        'generar contenido'
      );
      
      // Marcar paso como completado
      if (this.workflowSteps[1]) {
        this.workflowSteps[1].completed = true;
      }
      
      // Actualizar proyecto en caché
      if (this.currentProject && this.currentProject.id === projectId) {
        this.currentProject = { ...this.currentProject, ...result };
        this.projects.set(projectId, this.currentProject);
      }
      
      console.log('Contenido generado correctamente');
      return result;
    } catch (error) {
      console.error('Error generando contenido:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`Módulo no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('generation')) {
        throw new Error(`Error durante la generación de contenido: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al generar contenido: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Tiempo de espera agotado al generar contenido: ${error.message}`);
      }
      
      throw new Error(`Fallo al generar contenido: ${error.message}`);
    }
  }

  /**
   * Ensambla videos con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Resultado del ensamblaje
   */
  async assembleVideo(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!this.initialized) {
      throw new Error('Gestor de flujo de trabajo no inicializado');
    }
    
    try {
      console.log(`Ensamblando video para proyecto ${projectId}`);
      
      // Ensamblar video a través del coordinador
      const result = await this._retryOperation(
        () => this.moduleCoordinator.assembleVideo(projectId),
        'ensamblar video'
      );
      
      // Marcar paso como completado
      if (this.workflowSteps[2]) {
        this.workflowSteps[2].completed = true;
      }
      
      // Actualizar proyecto en caché
      if (this.currentProject && this.currentProject.id === projectId) {
        this.currentProject = { ...this.currentProject, ...result };
        this.projects.set(projectId, this.currentProject);
      }
      
      console.log('Video ensamblado correctamente');
      return result;
    } catch (error) {
      console.error('Error ensamblando video:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`Módulo no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('assembly')) {
        throw new Error(`Error durante el ensamblaje de video: ${error.message}`);
      } else if (error.message.includes('ffmpeg')) {
        throw new Error(`Error en FFmpeg durante ensamblaje: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al ensamblar video: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Tiempo de espera agotado al ensamblar video: ${error.message}`);
      }
      
      throw new Error(`Fallo al ensamblar video: ${error.message}`);
    }
  }

  /**
   * Edita contenido con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @param {Object} editData - Datos de edición
   * @returns {Promise<Object>} Resultado de la edición
   */
  async editContent(projectId, editData) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!editData || typeof editData !== 'object') {
      throw new Error('Datos de edición inválidos: se requiere un objeto');
    }
    
    if (!this.initialized) {
      throw new Error('Gestor de flujo de trabajo no inicializado');
    }
    
    try {
      console.log(`Editando contenido para proyecto ${projectId}`);
      
      // Editar contenido a través del coordinador
      const result = await this._retryOperation(
        () => this.moduleCoordinator.editContent(projectId, editData),
        'editar contenido'
      );
      
      // Marcar paso como completado
      if (this.workflowSteps[3]) {
        this.workflowSteps[3].completed = true;
      }
      
      // Actualizar proyecto en caché
      if (this.currentProject && this.currentProject.id === projectId) {
        this.currentProject = { ...this.currentProject, ...result };
        this.projects.set(projectId, this.currentProject);
      }
      
      console.log('Contenido editado correctamente');
      return result;
    } catch (error) {
      console.error('Error editando contenido:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`Módulo no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('editing')) {
        throw new Error(`Error durante la edición de contenido: ${error.message}`);
      } else if (error.message.includes('validation')) {
        throw new Error(`Error de validación en datos de edición: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al editar contenido: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Tiempo de espera agotado al editar contenido: ${error.message}`);
      }
      
      throw new Error(`Fallo al editar contenido: ${error.message}`);
    }
  }

  /**
   * Ejecuta el flujo de trabajo completo para un proyecto con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @param {string} textContent - Contenido de texto
   * @param {Object} editData - Datos de edición
   * @returns {Promise<Object>} Resultado final del flujo de trabajo
   */
  async executeWorkflow(projectId, textContent, editData) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!textContent || typeof textContent !== 'string') {
      throw new Error('Contenido de texto inválido: se requiere una cadena no vacía');
    }
    
    if (!editData || typeof editData !== 'object') {
      throw new Error('Datos de edición inválidos: se requiere un objeto');
    }
    
    if (!this.initialized) {
      throw new Error('Gestor de flujo de trabajo no inicializado');
    }
    
    try {
      console.log(`Ejecutando flujo de trabajo completo para proyecto ${projectId}`);
      
      // Paso 1: Procesar texto
      await this.processText(projectId, textContent);
      
      // Paso 2: Generar contenido
      await this.generateContent(projectId);
      
      // Paso 3: Ensamblar video
      await this.assembleVideo(projectId);
      
      // Paso 4: Editar contenido
      const result = await this.editContent(projectId, editData);
      
      console.log('Flujo de trabajo ejecutado correctamente');
      return result;
    } catch (error) {
      console.error('Error ejecutando flujo de trabajo:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`Módulo no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('workflow')) {
        throw new Error(`Error durante la ejecución del flujo de trabajo: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al ejecutar flujo de trabajo: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Tiempo de espera agotado al ejecutar flujo de trabajo: ${error.message}`);
      }
      
      throw new Error(`Fallo al ejecutar flujo de trabajo: ${error.message}`);
    }
  }

  /**
   * Guarda los datos de un proyecto existente con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto a guardar
   * @param {Object} projectData - Datos a actualizar del proyecto
   * @returns {Promise<Object>} El proyecto actualizado
   */
  async saveProject(projectId, projectData) {
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    if (!projectData || typeof projectData !== 'object') {
      throw new Error('Datos de proyecto inválidos: se requiere un objeto');
    }
    if (!this.initialized) {
      throw new Error('Gestor de flujo de trabajo no inicializado');
    }

    try {
      console.log(`Guardando proyecto ${projectId}...`);
      // Actualizar el proyecto en SPM a través del coordinador
      const updatedProject = await this._retryOperation(
        () => this.moduleCoordinator.spmModuleAdapter.updateProject(projectId, projectData),
        'guardar proyecto'
      );
      
      // Actualizar el proyecto en la memoria local
      this.projects.set(updatedProject.id, updatedProject);
      
      // Si es el proyecto actual, actualizar también
      if (this.currentProject && this.currentProject.id === projectId) {
        this.currentProject = updatedProject;
      }

      console.log(`Proyecto ${projectId} guardado correctamente.`);
      return updatedProject;
    } catch (error) {
      console.error(`Error guardando proyecto ${projectId}:`, error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('validation')) {
        throw new Error(`Error de validación en datos del proyecto: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al guardar proyecto: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Tiempo de espera agotado al guardar proyecto: ${error.message}`);
      }
      
      throw new Error(`Fallo al guardar proyecto: ${error.message}`);
    }
  }

  /**
   * Lista todos los proyectos con manejo de errores mejorado
   * @returns {Promise<Array>} Lista de proyectos
   */
  async listProjects() {
    if (!this.initialized) {
      throw new Error('Gestor de flujo de trabajo no inicializado');
    }
    
    try {
      // Obtener lista de proyectos a través del coordinador
      console.log('Obteniendo lista de proyectos...');
      
      const projects = await this._retryOperation(
        () => this.moduleCoordinator.spmModuleAdapter.listProjects(),
        'listar proyectos'
      );
      
      // Actualizar caché local
      this.projects.clear();
      projects.forEach(project => {
        this.projects.set(project.id, project);
      });
      
      return projects;
    } catch (error) {
      console.error('Error obteniendo lista de proyectos:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al listar proyectos: ${error.message}`);
      } else if (error.message.includes('query')) {
        throw new Error(`Error en consulta de proyectos: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Tiempo de espera agotado al listar proyectos: ${error.message}`);
      }
      
      throw new Error(`Fallo al obtener lista de proyectos: ${error.message}`);
    }
  }

  /**
   * Obtiene un proyecto específico con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Datos del proyecto
   */
  async getProject(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!this.initialized) {
      throw new Error('Gestor de flujo de trabajo no inicializado');
    }
    
    try {
      console.log(`Obteniendo proyecto ${projectId}`);
      
      // Verificar primero en caché
      if (this.projects.has(projectId)) {
        console.log(`Proyecto ${projectId} obtenido desde caché`);
        return this.projects.get(projectId);
      }
      
      const project = await this._retryOperation(
        () => this.moduleCoordinator.spmModuleAdapter.getProject(projectId),
        'obtener proyecto'
      );
      
      if (!project) {
        throw new Error(`Proyecto ${projectId} no encontrado en SPM`);
      }
      
      // Almacenar en caché
      this.projects.set(projectId, project);
      
      return project;
    } catch (error) {
      console.error('Error obteniendo proyecto:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al obtener proyecto: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Tiempo de espera agotado al obtener proyecto: ${error.message}`);
      }
      
      throw new Error(`Fallo al obtener proyecto: ${error.message}`);
    }
  }

  /**
   * Elimina un proyecto con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Resultado de la eliminación
   */
  async deleteProject(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!this.initialized) {
      throw new Error('Gestor de flujo de trabajo no inicializado');
    }
    
    try {
      console.log(`Eliminando proyecto ${projectId}`);
      
      const result = await this._retryOperation(
        () => this.moduleCoordinator.spmModuleAdapter.deleteProject(projectId),
        'eliminar proyecto'
      );
      
      // Eliminar del caché
      this.projects.delete(projectId);
      
      // Si es el proyecto actual, limpiar
      if (this.currentProject && this.currentProject.id === projectId) {
        this.currentProject = null;
        this.workflowSteps = [];
        this.currentStep = 0;
      }
      
      console.log(`Proyecto ${projectId} eliminado correctamente`);
      return result;
    } catch (error) {
      console.error('Error eliminando proyecto:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al eliminar proyecto: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Tiempo de espera agotado al eliminar proyecto: ${error.message}`);
      }
      
      throw new Error(`Fallo al eliminar proyecto: ${error.message}`);
    }
  }

  /**
   * Obtiene el estado actual del flujo de trabajo
   * @returns {Object} Estado del flujo de trabajo
   */
  getWorkflowStatus() {
    return {
      currentProject: this.currentProject,
      steps: this.workflowSteps,
      currentStep: this.currentStep,
      progress: this.calculateProgress(),
      initialized: this.initialized
    };
  }

  /**
   * Calcula el progreso del flujo de trabajo
   * @returns {number} Porcentaje de progreso
   */
  calculateProgress() {
    if (!this.workflowSteps.length) return 0;
    
    const completedSteps = this.workflowSteps.filter(step => step.completed).length;
    return Math.round((completedSteps / this.workflowSteps.length) * 100);
  }

  /**
   * Reinicia el flujo de trabajo para un proyecto
   * @param {string} projectId - ID del proyecto
   */
  resetWorkflow(projectId) {
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    // Reiniciar pasos de flujo de trabajo
    this.workflowSteps = [
      { name: 'text_processing', completed: false },
      { name: 'content_generation', completed: false },
      { name: 'video_assembly', completed: false },
      { name: 'content_editing', completed: false }
    ];
    this.currentStep = 0;
    
    console.log(`Flujo de trabajo reiniciado para proyecto ${projectId}`);
  }

  /**
   * Ejecuta una operación con reintentos en caso de fallo usando utilidades mejoradas
   * @private
   * @param {Function} operation - Función a ejecutar
   * @param {string} operationName - Nombre de la operación para logging
   * @param {number} maxRetries - Número máximo de reintentos
   * @returns {Promise<any>} Resultado de la operación
   */
  async _retryOperation(operation, operationName, maxRetries = this.config.maxRetries) {
    return await RetryUtils.retryWithBackoff(operation, {
      maxRetries: maxRetries,
      initialDelay: this.config.retryDelay,
      maxDelay: this.config.retryDelay * 10,
      shouldRetry: RetryUtils.isRecoverableError
    }, { operationName });
  }
  
  /**
   * Verifica si el gestor está inicializado
   * @returns {boolean} Estado de inicialización
   */
  isInitialized() {
    return this.initialized;
  }

  /**
   * Ejecuta una operación opcional con degradación elegante
   * @param {Function} operation - Operación opcional
   * @param {string} featureName - Nombre de la característica opcional
   * @param {any} defaultValue - Valor por defecto si la operación falla
   * @param {number} timeoutMs - Tiempo máximo de espera en ms
   * @returns {Promise<any>} Resultado de la operación o valor por defecto
   */
  async executeOptionalFeature(operation, featureName, defaultValue = null, timeoutMs = this.config.optionalFeatureTimeout) {
    // Verificar si las características opcionales están habilitadas
    if (!this.config.enableOptionalFeatures) {
      console.debug(`Característica opcional ${featureName} deshabilitada, usando valor por defecto`);
      return defaultValue;
    }
    
    // Verificar si esta característica específica está deshabilitada
    if (this.optionalFeaturesStatus.has(featureName) && 
        this.optionalFeaturesStatus.get(featureName) === 'disabled') {
      console.debug(`Característica opcional ${featureName} específicamente deshabilitada, usando valor por defecto`);
      return defaultValue;
    }
    
    try {
      // Ejecutar con timeout y degradación silenciosa
      const result = await FallbackUtils.withTimeoutAndFallback(
        () => operation(),
        () => defaultValue,
        timeoutMs,
        { operationName: featureName }
      );
      
      // Marcar característica como disponible
      this.optionalFeaturesStatus.set(featureName, 'available');
      return result;
    } catch (error) {
      // Marcar característica como fallida
      this.optionalFeaturesStatus.set(featureName, 'failed');
      console.warn(`Característica opcional ${featureName} fallida, usando valor por defecto: ${error.message}`);
      return defaultValue;
    }
  }

  /**
   * Deshabilita una característica opcional específica
   * @param {string} featureName - Nombre de la característica a deshabilitar
   */
  disableOptionalFeature(featureName) {
    this.optionalFeaturesStatus.set(featureName, 'disabled');
    console.log(`Característica opcional ${featureName} deshabilitada`);
  }

  /**
   * Habilita una característica opcional específica
   * @param {string} featureName - Nombre de la característica a habilitar
   */
  enableOptionalFeature(featureName) {
    this.optionalFeaturesStatus.set(featureName, 'available');
    console.log(`Característica opcional ${featureName} habilitada`);
  }

  /**
   * Obtiene el estado de las características opcionales
   * @returns {Map} Estado de las características opcionales
   */
  getOptionalFeaturesStatus() {
    return new Map(this.optionalFeaturesStatus);
  }
}

module.exports = WorkflowManager;