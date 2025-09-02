// src/core/module-coordinator.js
// Coordinador de módulos para el módulo OrC

const RetryUtils = require('../utils/retry-utils');
const FallbackUtils = require('../utils/fallback-utils');
const ValidationUtils = require('../utils/validation-utils');

class ModuleCoordinator {
  /**
   * Constructor del coordinador de módulos
   * @param {Object} adapters - Adaptadores de módulos ya inicializados
   * @param {Object} config - Configuración del coordinador
   */
  constructor(adapters, config = {}) {
    // Validar que se hayan proporcionado los adaptadores requeridos
    if (!adapters) {
      throw new Error('Se requieren adaptadores para inicializar el coordinador de módulos');
    }
    
    // Adaptadores ya inicializados
    this.tspmAdapter = adapters.tspmAdapter;
    this.spmModuleAdapter = adapters.spmModuleAdapter;
    this.reygAdapter = adapters.reygAdapter;
    this.gcmAdapter = adapters.gcmAdapter;
    this.emvAdapter = adapters.emvAdapter;
    this.recmAdapter = adapters.recmAdapter;
    
    // Validar que todos los adaptadores requeridos estén presentes
    this._validateAdapters();
    
    this.config = {
      moduleTimeout: config.moduleTimeout || 30000,
      retryAttempts: config.retryAttempts || 3,
      enableOptionalFeatures: config.enableOptionalFeatures !== false, // Por defecto habilitado
      optionalFeatureTimeout: config.optionalFeatureTimeout || 5000,
      ...config
    };
    
    // Estado del coordinador
    this.isInitialized = false;
    this.activeProjects = new Map();
    this.optionalFeaturesStatus = new Map(); // Estado de características opcionales
  }

  /**
   * Valida que todos los adaptadores requeridos estén presentes
   * @private
   */
  _validateAdapters() {
    const requiredAdapters = [
      'tspmAdapter', 
      'spmModuleAdapter', 
      'reygAdapter', 
      'gcmAdapter', 
      'emvAdapter', 
      'recmAdapter'
    ];
    
    for (const adapterName of requiredAdapters) {
      if (!this[adapterName]) {
        throw new Error(`Adapter ${adapterName} es requerido pero no fue proporcionado`);
      }
    }
  }

  /**
   * Inicializa el coordinador de módulos
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      console.log('Inicializando coordinador de módulos...');
      
      // Los adaptadores ya están inicializados, solo verificamos que existan
      this._validateAdapters();
      
      // Verificar que todos los adaptadores estén inicializados
      const adapters = [
        this.tspmAdapter,
        this.spmModuleAdapter,
        this.reygAdapter,
        this.gcmAdapter,
        this.emvAdapter,
        this.recmAdapter
      ];
      
      // Verificar que cada adaptador tenga un método initialize y esté inicializado
      for (const adapter of adapters) {
        if (adapter && typeof adapter.isInitialized === 'function' && !adapter.isInitialized()) {
          console.warn('Adaptador no inicializado completamente:', adapter.constructor.name);
        }
      }
      
      this.isInitialized = true;
      console.log('Coordinador de módulos inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando coordinador de módulos:', error);
      throw new Error(`Fallo en inicialización del coordinador: ${error.message}`);
    }
  }

  /**
   * Cierra el coordinador de módulos
   * @returns {Promise<void>}
   */
  async close() {
    try {
      console.log('Cerrando coordinador de módulos...');
      
      // Cerrar adaptadores de módulos en orden inverso
      const adapters = [
        this.recmAdapter,
        this.emvAdapter,
        this.gcmAdapter,
        this.reygAdapter,
        this.spmModuleAdapter,
        this.tspmAdapter
      ];
      
      for (const adapter of adapters) {
        if (adapter && typeof adapter.close === 'function') {
          try {
            await adapter.close();
          } catch (closeError) {
            console.warn('Error al cerrar adaptador (continuando con el cierre):', closeError);
          }
        }
      }
      
      // Limpiar referencias
      this.reygAdapter = null;
      this.gcmAdapter = null;
      this.emvAdapter = null;
      this.recmAdapter = null;
      this.spmModuleAdapter = null;
      this.tspmAdapter = null;
      
      // Limpiar estado
      this.activeProjects.clear();
      this.isInitialized = false;
      
      console.log('Coordinador de módulos cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando coordinador de módulos:', error);
      throw new Error(`Fallo en cierre del coordinador: ${error.message}`);
    }
  }

  /**
   * Crea un nuevo proyecto con manejo de errores y reintentos mejorado
   * @param {Object} projectData - Datos del proyecto
   * @returns {Promise<Object>} Proyecto creado
   */
  async createProject(projectData) {
    // Validar entrada usando utilidades de validación
    const validation = ValidationUtils.validateProjectData(projectData);
    if (!validation.isValid) {
      throw new Error(`Datos de proyecto inválidos: ${validation.errors.join(', ')}`);
    }
    
    // Validación adicional específica
    if (!ValidationUtils.isStringLengthValid(projectData.name, 1, 100)) {
      throw new Error('Nombre de proyecto inválido: debe tener entre 1 y 100 caracteres');
    }
    
    try {
      console.log('Creando proyecto...');
      
      // Crear proyecto a través del adaptador SPM
      const project = await this._retryOperation(
        () => this.spmModuleAdapter.createProject(projectData),
        'crear proyecto'
      );
      
      // Registrar proyecto activo
      if (project && project.id) {
        this.activeProjects.set(project.id, {
          id: project.id,
          name: project.name,
          status: 'created',
          progress: 0,
          createdAt: new Date().toISOString(),
          workflow: {
            textProcessing: false,
            contentGeneration: false,
            videoAssembly: false,
            contentEditing: false
          }
        });
      }
      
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
   * Procesa texto utilizando el módulo REyG con manejo de errores y reintentos mejorado
   * @param {string} projectId - ID del proyecto
   * @param {string} textContent - Contenido de texto
   * @returns {Promise<Object>} Resultado del procesamiento
   */
  async processText(projectId, textContent) {
    // Validar entrada usando utilidades de validación
    if (!ValidationUtils.isValidUUID(projectId)) {
      throw new Error('ID de proyecto inválido: se requiere un UUID válido');
    }
    
    if (!ValidationUtils.isNonEmptyString(textContent)) {
      throw new Error('Contenido de texto inválido: se requiere una cadena no vacía');
    }
    
    // Validación adicional para longitud de texto
    if (textContent.length > 1000000) { // 1MB de texto
      throw new Error('Contenido de texto demasiado largo: máximo 1,000,000 caracteres permitidos');
    }
    
    // Verificar que el proyecto exista
    const project = this.activeProjects.get(projectId);
    if (!project) {
      throw new Error(`Proyecto ${projectId} no encontrado`);
    }
    
    try {
      console.log(`Procesando texto para proyecto ${projectId}...`);
      
      // Actualizar estado del proyecto
      project.status = 'processing';
      project.progress = 10;
      
      // Procesar texto a través del adaptador REyG
      const result = await this._retryOperation(
        () => this.reygAdapter.processText(projectId, textContent),
        'procesar texto'
      );
      
      // Actualizar estado del proyecto
      project.workflow.textProcessing = true;
      project.progress = 25;
      project.status = 'processed';
      project.lastUpdated = new Date().toISOString();
      
      console.log('Texto procesado correctamente');
      return result;
    } catch (error) {
      console.error('Error procesando texto:', error);
      
      // Actualizar estado del proyecto con error
      if (project) {
        project.status = 'error';
        project.lastUpdated = new Date().toISOString();
      }
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`REyG no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('empty')) {
        throw new Error(`Texto de entrada vacío: ${error.message}`);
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
   * Genera contenido utilizando el módulo GCM con manejo de errores y reintentos mejorado
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Resultado de la generación
   */
  async generateContent(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    // Verificar que el proyecto exista
    const project = this.activeProjects.get(projectId);
    if (!project) {
      throw new Error(`Proyecto ${projectId} no encontrado`);
    }
    
    try {
      console.log(`Generando contenido para proyecto ${projectId}...`);
      
      // Actualizar estado del proyecto
      project.status = 'generating';
      project.progress = 30;
      
      // Obtener proyecto de SPM para obtener las escenas
      const spmProject = await this._retryOperation(
        () => this.spmModuleAdapter.getProject(projectId),
        'obtener proyecto'
      );
      
      if (!spmProject || !spmProject.content || !spmProject.content.scenes) {
        throw new Error('No se encontraron escenas en el proyecto para generar contenido');
      }
      
      // Generar contenido a través del adaptador GCM
      const result = await this._retryOperation(
        () => this.gcmAdapter.generateContent(spmProject.content.scenes),
        'generar contenido'
      );
      
      // Actualizar estado del proyecto
      project.workflow.contentGeneration = true;
      project.progress = 50;
      project.status = 'generated';
      project.lastUpdated = new Date().toISOString();
      
      console.log('Contenido generado correctamente');
      return result;
    } catch (error) {
      console.error('Error generando contenido:', error);
      
      // Actualizar estado del proyecto con error
      if (project) {
        project.status = 'error';
        project.lastUpdated = new Date().toISOString();
      }
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`GCM no inicializado correctamente: ${error.message}`);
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
   * Ensambla video utilizando el módulo EmV con manejo de errores y reintentos mejorado
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Resultado del ensamblaje
   */
  async assembleVideo(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    // Verificar que el proyecto exista
    const project = this.activeProjects.get(projectId);
    if (!project) {
      throw new Error(`Proyecto ${projectId} no encontrado`);
    }
    
    try {
      console.log(`Ensamblando video para proyecto ${projectId}...`);
      
      // Actualizar estado del proyecto
      project.status = 'assembling';
      project.progress = 55;
      
      // Ensamblar video a través del adaptador EmV
      const result = await this._retryOperation(
        () => this.emvAdapter.createChapterVideos(projectId),
        'ensamblar video'
      );
      
      // Actualizar estado del proyecto
      project.workflow.videoAssembly = true;
      project.progress = 75;
      project.status = 'assembled';
      project.lastUpdated = new Date().toISOString();
      
      console.log('Video ensamblado correctamente');
      return result;
    } catch (error) {
      console.error('Error ensamblando video:', error);
      
      // Actualizar estado del proyecto con error
      if (project) {
        project.status = 'error';
        project.lastUpdated = new Date().toISOString();
      }
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`EmV no inicializado correctamente: ${error.message}`);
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
   * Edita contenido utilizando el módulo RECM con manejo de errores y validación mejorado
   * @param {string} projectId - ID del proyecto
   * @param {Object} editData - Datos de edición
   * @returns {Promise<Object>} Resultado de la edición
   */
  async editContent(projectId, editData) {
    // Validar entrada usando utilidades de validación
    if (!ValidationUtils.isValidUUID(projectId)) {
      throw new Error('ID de proyecto inválido: se requiere un UUID válido');
    }
    
    if (!editData || typeof editData !== 'object') {
      throw new Error('Datos de edición inválidos: se requiere un objeto');
    }
    
    if (!ValidationUtils.isNonEmptyString(editData.type)) {
      throw new Error('Tipo de edición inválido: se requiere una cadena no vacía');
    }
    
    // Validar datos de edición específicos por tipo
    const editValidation = ValidationUtils.validateEditData(editData, editData.type);
    if (!editValidation.isValid) {
      throw new Error(`Datos de edición inválidos: ${editValidation.errors.join(', ')}`);
    }
    
    // Verificar que el proyecto exista
    const project = this.activeProjects.get(projectId);
    if (!project) {
      throw new Error(`Proyecto ${projectId} no encontrado`);
    }
    
    try {
      console.log(`Editando contenido para proyecto ${projectId}...`);
      
      // Actualizar estado del proyecto
      project.status = 'editing';
      project.progress = 80;
      
      // Determinar tipo de edición basado en los datos
      let result;
      switch (editData.type) {
        case 'video':
          if (!editData.videoId || editData.startTime === undefined || editData.endTime === undefined) {
            throw new Error('Datos de edición de video incompletos: se requiere videoId, startTime y endTime');
          }
          result = await this._retryOperation(
            () => this.recmAdapter.editVideo(projectId, editData),
            'editar video'
          );
          break;
          
        case 'audio':
          if (!editData.audioId || editData.startTime === undefined || editData.endTime === undefined) {
            throw new Error('Datos de edición de audio incompletos: se requiere audioId, startTime y endTime');
          }
          result = await this._retryOperation(
            () => this.recmAdapter.editAudio(projectId, editData),
            'editar audio'
          );
          break;
          
        case 'image':
          if (!editData.imageId || !editData.width || !editData.height) {
            throw new Error('Datos de edición de imagen incompletos: se requiere imageId, width y height');
          }
          result = await this._retryOperation(
            () => this.recmAdapter.editImage(projectId, editData),
            'editar imagen'
          );
          break;
          
        case 'metadata':
          if (!editData.metadata || typeof editData.metadata !== 'object') {
            throw new Error('Datos de edición de metadatos inválidos: se requiere un objeto metadata');
          }
          result = await this._retryOperation(
            () => this.recmAdapter.editMetadata(projectId, editData),
            'editar metadatos'
          );
          break;
          
        default:
          throw new Error(`Tipo de edición no soportado: ${editData.type}`);
      }
      
      // Actualizar estado del proyecto
      project.workflow.contentEditing = true;
      project.progress = 100;
      project.status = 'completed';
      project.lastUpdated = new Date().toISOString();
      
      console.log('Contenido editado correctamente');
      return result;
    } catch (error) {
      console.error('Error editando contenido:', error);
      
      // Actualizar estado del proyecto con error
      if (project) {
        project.status = 'error';
        project.lastUpdated = new Date().toISOString();
      }
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`RECM no inicializado correctamente: ${error.message}`);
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
   * Ejecuta una operación con reintentos en caso de fallo usando utilidades mejoradas
   * @private
   * @param {Function} operation - Función a ejecutar
   * @param {string} operationName - Nombre de la operación para logging
   * @param {number} maxRetries - Número máximo de reintentos
   * @returns {Promise<any>} Resultado de la operación
   */
  async _retryOperation(operation, operationName, maxRetries = this.config.retryAttempts) {
    return await RetryUtils.retryWithBackoff(operation, {
      maxRetries: maxRetries,
      initialDelay: 1000,
      maxDelay: 30000,
      shouldRetry: RetryUtils.isRecoverableError
    }, { operationName });
  }
  
  /**
   * Obtiene el estado de un proyecto
   * @param {string} projectId - ID del proyecto
   * @returns {Object} Estado del proyecto
   */
  getProjectStatus(projectId) {
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    const project = this.activeProjects.get(projectId);
    if (!project) {
      throw new Error(`Proyecto ${projectId} no encontrado`);
    }
    
    return { ...project };
  }
  
  /**
   * Lista todos los proyectos activos
   * @returns {Array} Lista de proyectos activos
   */
  listActiveProjects() {
    return Array.from(this.activeProjects.values()).map(project => ({ ...project }));
  }
  
  /**
   * Verifica si el coordinador está inicializado
   * @returns {boolean} Estado de inicialización
   */
  isInitialized() {
    return this.isInitialized;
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

  /**
   * Ejecuta una operación con degradación elegante progresiva
   * @param {Function} operation - Operación principal
   * @param {Array<Object>} degradationLevels - Niveles de degradación [{operation, fallbackValue, priority}]
   * @param {string} operationName - Nombre de la operación para logging
   * @returns {Promise<any>} Resultado de la operación o valor degradado
   */
  async executeWithProgressiveDegradation(operation, degradationLevels = [], operationName = 'operación') {
    return await FallbackUtils.withProgressiveDegradation(
      operation,
      degradationLevels,
      { operationName }
    );
  }
}

module.exports = ModuleCoordinator;