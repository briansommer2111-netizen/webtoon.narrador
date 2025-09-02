// src/index.ts
// Punto de entrada principal del módulo TSPM

import { SPMConnector } from './core/spm-connector';
import { ErrorHandler } from './core/error-handler';
import { CacheManager } from './core/cache-manager';
import { Logger } from './monitoring/logger';
import { Metrics } from './monitoring/metrics';

interface TSPMConfig {
  spmPath?: string;
  cacheEnabled?: boolean;
  loggingEnabled?: boolean;
  metricsEnabled?: boolean;
  retryAttempts?: number;
  retryDelay?: number;
}

class TSPM {
  private config: TSPMConfig;
  private logger: Logger;
  private errorHandler: ErrorHandler;
  private cacheManager: CacheManager;
  private spmConnector: SPMConnector;
  private metrics: Metrics;
  private isInitialized: boolean = false;

  constructor(config: TSPMConfig = {}) {
    this.config = {
      spmPath: config.spmPath || '../spm',
      cacheEnabled: config.cacheEnabled !== false,
      loggingEnabled: config.loggingEnabled !== false,
      metricsEnabled: config.metricsEnabled !== false,
      retryAttempts: config.retryAttempts || 3,
      retryDelay: config.retryDelay || 1000,
      ...config
    };
    
    // Initialize core components
    this.logger = new Logger(this.config);
    this.errorHandler = new ErrorHandler(this.logger, this.config);
    this.cacheManager = new CacheManager(this.config);
    this.spmConnector = new SPMConnector(this.config, this.logger, this.errorHandler);
    
    // Initialize monitoring
    this.metrics = new Metrics(this.config);
    
    // Track initialization state
    this.isInitialized = false;
  }

  /**
   * Inicializa el módulo TSPM
   */
  async initialize(): Promise<void> {
    try {
      // Validate config
      if (!this.config || typeof this.config !== 'object') {
        throw new Error('Configuración inválida para el módulo TSPM');
      }
      
      this.logger.info('Inicializando módulo TSPM...');
      
      await this.spmConnector.initialize();
      // CacheManager doesn't need explicit initialization
      
      this.isInitialized = true;
      this.logger.info('Módulo TSPM inicializado correctamente');
    } catch (error: any) {
      this.errorHandler.handleError(error, 'TSPM_INITIALIZATION');
      throw error;
    }
  }

  /**
   * Cierra el módulo TSPM
   */
  async close(): Promise<void> {
    try {
      this.logger.info('Cerrando módulo TSPM...');
      
      await this.spmConnector.close();
      await this.cacheManager.close();
      this.metrics.close();
      
      this.isInitialized = false;
      this.logger.info('Módulo TSPM cerrado correctamente');
    } catch (error: any) {
      this.errorHandler.handleError(error, 'TSPM_CLOSE');
      throw error;
    }
  }

  /**
   * Verifica si el módulo está inicializado
   * @returns boolean Estado de inicialización
   */
  isModuleInitialized(): boolean {
    return this.isInitialized;
  }

  /**
   * Ejecuta una operación con reintentos
   * @param operation - Operación a ejecutar
   * @param operationName - Nombre de la operación para logging
   * @param context - Contexto adicional para logging
   * @returns Promise<*> Resultado de la operación
   */
  private async _executeWithRetry<T>(operation: () => Promise<T>, operationName: string, context: any = {}): Promise<T> {
    let lastError: any;
    
    for (let attempt = 1; attempt <= this.config.retryAttempts!; attempt++) {
      try {
        this.logger.debug(`Intentando operación ${operationName} (intento ${attempt}/${this.config.retryAttempts})`, context);
        const result = await operation();
        this.logger.debug(`Operación ${operationName} completada exitosamente en intento ${attempt}`, context);
        return result;
      } catch (error: any) {
        lastError = error;
        this.logger.warn(`Intento ${attempt} de operación ${operationName} falló`, {
          error: error.message,
          attempt,
          maxAttempts: this.config.retryAttempts,
          ...context
        });
        
        // If this is the last attempt, don't wait
        if (attempt < this.config.retryAttempts!) {
          // Exponential backoff with jitter
          const delay = Math.min(
            this.config.retryDelay! * Math.pow(2, attempt - 1),
            30000 // Max 30 seconds
          ) + Math.floor(Math.random() * 1000); // Add jitter
          
          this.logger.debug(`Esperando ${delay}ms antes del próximo intento`, context);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    // If all attempts failed, throw the last error
    this.logger.error(`Todos los intentos de operación ${operationName} fallaron`, {
      error: lastError.message,
      attempts: this.config.retryAttempts,
      ...context
    });
    
    throw lastError;
  }

  /**
   * Obtiene un elemento del SPM
   * @param elementId - ID del elemento
   * @returns Promise<Object> Datos del elemento
   */
  async getElement(elementId: string): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!elementId) {
        throw new Error('El ID del elemento es requerido');
      }
      
      const startTime = Date.now();
      const operationId = this.metrics.startOperation('getElement');
      
      // Check cache first
      if (this.config.cacheEnabled) {
        const cached = this.cacheManager.get(elementId);
        if (cached) {
          this.metrics.recordCacheHit();
          this.metrics.endOperation(operationId);
          this.logger.debug(`Elemento ${elementId} encontrado en caché`);
          return cached;
        }
      }
      
      // Get from SPM with retry logic
      const element = await this._executeWithRetry(
        () => this.spmConnector.getElement(elementId),
        'getElement',
        { elementId }
      );
      
      // Cache the result
      if (this.config.cacheEnabled && element) {
        this.cacheManager.set(elementId, element);
      }
      
      this.metrics.recordCacheMiss();
      this.metrics.endOperation(operationId);
      return element;
    } catch (error: any) {
      this.metrics.recordError('spm');
      this.errorHandler.handleError(error, 'GET_ELEMENT', { elementId });
      throw error;
    }
  }

  /**
   * Actualiza un elemento en el SPM
   * @param elementId - ID del elemento
   * @param data - Datos a actualizar
   * @returns Promise<Object> Resultado de la actualización
   */
  async updateElement(elementId: string, data: any): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!elementId) {
        throw new Error('El ID del elemento es requerido');
      }
      
      if (!data || typeof data !== 'object') {
        throw new Error('Los datos a actualizar deben ser un objeto válido');
      }
      
      const startTime = Date.now();
      const operationId = this.metrics.startOperation('updateElement');
      
      // Update in SPM with retry logic
      const result = await this._executeWithRetry(
        () => this.spmConnector.updateElement(elementId, data),
        'updateElement',
        { elementId, data }
      );
      
      // Invalidate cache
      if (this.config.cacheEnabled) {
        this.cacheManager.delete(elementId);
      }
      
      this.metrics.endOperation(operationId);
      return result;
    } catch (error: any) {
      this.metrics.recordError('spm');
      this.errorHandler.handleError(error, 'UPDATE_ELEMENT', { elementId, data });
      throw error;
    }
  }

  /**
   * Crea un nuevo elemento en el SPM
   * @param data - Datos del nuevo elemento
   * @returns Promise<Object> Resultado de la creación
   */
  async createElement(data: any): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!data || typeof data !== 'object') {
        throw new Error('Los datos del elemento deben ser un objeto válido');
      }
      
      const startTime = Date.now();
      const operationId = this.metrics.startOperation('createElement');
      
      // Create in SPM with retry logic
      const result = await this._executeWithRetry(
        () => this.spmConnector.createElement(data),
        'createElement',
        { data }
      );
      
      this.metrics.endOperation(operationId);
      return result;
    } catch (error: any) {
      this.metrics.recordError('spm');
      this.errorHandler.handleError(error, 'CREATE_ELEMENT', { data });
      throw error;
    }
  }

  /**
   * Elimina un elemento del SPM
   * @param elementId - ID del elemento
   * @returns Promise<Object> Resultado de la eliminación
   */
  async deleteElement(elementId: string): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!elementId) {
        throw new Error('El ID del elemento es requerido');
      }
      
      const startTime = Date.now();
      const operationId = this.metrics.startOperation('deleteElement');
      
      // Delete from SPM with retry logic
      const result = await this._executeWithRetry(
        () => this.spmConnector.deleteElement(elementId),
        'deleteElement',
        { elementId }
      );
      
      // Invalidate cache
      if (this.config.cacheEnabled) {
        this.cacheManager.delete(elementId);
      }
      
      this.metrics.endOperation(operationId);
      return result;
    } catch (error: any) {
      this.metrics.recordError('spm');
      this.errorHandler.handleError(error, 'DELETE_ELEMENT', { elementId });
      throw error;
    }
  }

  /**
   * Busca elementos en el SPM
   * @param query - Criterios de búsqueda
   * @returns Promise<Array> Lista de elementos encontrados
   */
  async findElements(query: any): Promise<any[]> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!query || typeof query !== 'object') {
        throw new Error('Los criterios de búsqueda deben ser un objeto válido');
      }
      
      const startTime = Date.now();
      const operationId = this.metrics.startOperation('findElements');
      
      // Find elements in SPM with retry logic
      const results = await this._executeWithRetry(
        () => this.spmConnector.findElements(query),
        'findElements',
        { query }
      );
      
      this.metrics.endOperation(operationId);
      return results;
    } catch (error: any) {
      this.metrics.recordError('spm');
      this.errorHandler.handleError(error, 'FIND_ELEMENTS', { query });
      throw error;
    }
  }

  /**
   * Obtiene estadísticas del módulo
   * @returns Object Estadísticas actuales
   */
  getStats(): any {
    return {
      cache: this.cacheManager.getStats(),
      metrics: this.metrics.getMetrics(),
      uptime: process.uptime(),
      initialized: this.isInitialized
    };
  }

  // Getters for accessing individual components
  getConnector(): SPMConnector {
    if (!this.isInitialized) {
      throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
    }
    return this.spmConnector;
  }

  getCacheManager(): CacheManager {
    if (!this.isInitialized) {
      throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
    }
    return this.cacheManager;
  }

  getLogger(): Logger {
    if (!this.isInitialized) {
      throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
    }
    return this.logger;
  }

  getErrorHandler(): ErrorHandler {
    if (!this.isInitialized) {
      throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
    }
    return this.errorHandler;
  }

  getMetrics(): Metrics {
    if (!this.isInitialized) {
      throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
    }
    return this.metrics;
  }

  // Methods for GCM module compatibility
  /**
   * Obtiene datos de una escena desde SPM
   * @param sceneId - ID de la escena
   * @returns Promise<Object> Datos de la escena
   */
  async getSceneData(sceneId: string): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!sceneId) {
        throw new Error('El ID de la escena es requerido');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.getSceneData(sceneId),
        'getSceneData',
        { sceneId }
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'GET_SCENE_DATA', { sceneId });
      throw error;
    }
  }

  /**
   * Obtiene datos de un personaje desde SPM
   * @param characterId - ID del personaje
   * @returns Promise<Object> Datos del personaje
   */
  async getCharacterData(characterId: string): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!characterId) {
        throw new Error('El ID del personaje es requerido');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.getCharacterData(characterId),
        'getCharacterData',
        { characterId }
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'GET_CHARACTER_DATA', { characterId });
      throw error;
    }
  }

  /**
   * Almacena un archivo multimedia en SPM
   * @param fileData - Datos del archivo
   * @param fileBuffer - Contenido del archivo
   * @param sceneContext - Contexto de la escena
   * @param characterData - Datos del personaje
   * @returns Promise<Object> Resultado del almacenamiento
   */
  async storeMediaFile(fileData: any, fileBuffer: Buffer, sceneContext: any = null, characterData: any = null): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!fileData || typeof fileData !== 'object') {
        throw new Error('Los datos del archivo deben ser un objeto válido');
      }
      
      if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
        throw new Error('El contenido del archivo debe ser un buffer válido');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.storeMediaFile(fileData, fileBuffer, sceneContext, characterData),
        'storeMediaFile',
        { fileData }
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'STORE_MEDIA_FILE', { fileData });
      throw error;
    }
  }

  /**
   * Obtiene la configuración de almacenamiento de SPM
   * @returns Promise<Object> Configuración de almacenamiento
   */
  async getStorageConfig(): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.getStorageConfig(),
        'getStorageConfig'
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'GET_STORAGE_CONFIG');
      throw error;
    }
  }

  // Methods for REyG module compatibility
  /**
   * Obtiene el contexto del proyecto desde SPM
   * @param projectId - ID del proyecto
   * @returns Promise<Object> Contexto del proyecto
   */
  async getProjectContext(projectId: string): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!projectId) {
        throw new Error('El ID del proyecto es requerido');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.getProjectContext(projectId),
        'getProjectContext',
        { projectId }
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'GET_PROJECT_CONTEXT', { projectId });
      throw error;
    }
  }

  /**
   * Valida y sincroniza resultados con SPM
   * @param projectId - ID del proyecto
   * @param results - Resultados a validar y sincronizar
   * @returns Promise<Object> Resultados validados
   */
  async validateAndSync(projectId: string, results: any): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!projectId) {
        throw new Error('El ID del proyecto es requerido');
      }
      
      if (!results || typeof results !== 'object') {
        throw new Error('Los resultados deben ser un objeto válido');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.validateAndSync(projectId, results),
        'validateAndSync',
        { projectId, results }
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'VALIDATE_AND_SYNC', { projectId, results });
      throw error;
    }
  }

  // Methods for EMV module compatibility
  /**
   * Obtiene las imágenes de una escena desde SPM
   * @param sceneId - ID de la escena
   * @returns Promise<Array> Lista de rutas de imágenes
   */
  async getSceneImages(sceneId: string): Promise<string[]> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!sceneId) {
        throw new Error('El ID de la escena es requerido');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.getSceneImages(sceneId),
        'getSceneImages',
        { sceneId }
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'GET_SCENE_IMAGES', { sceneId });
      throw error;
    }
  }

  /**
   * Obtiene el audio de una escena desde SPM
   * @param sceneId - ID de la escena
   * @returns Promise<string> Ruta del archivo de audio
   */
  async getSceneAudio(sceneId: string): Promise<string> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!sceneId) {
        throw new Error('El ID de la escena es requerido');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.getSceneAudio(sceneId),
        'getSceneAudio',
        { sceneId }
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'GET_SCENE_AUDIO', { sceneId });
      throw error;
    }
  }

  /**
   * Obtiene los videos de escenas desde SPM
   * @param sceneIds - IDs de las escenas
   * @returns Promise<Array> Lista de rutas de videos
   */
  async getSceneVideos(sceneIds: string[]): Promise<string[]> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!sceneIds || !Array.isArray(sceneIds)) {
        throw new Error('Los IDs de las escenas deben ser un array válido');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.getSceneVideos(sceneIds),
        'getSceneVideos',
        { sceneIds }
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'GET_SCENE_VIDEOS', { sceneIds });
      throw error;
    }
  }

  /**
   * Almacena un video en SPM
   * @param videoData - Datos del video
   * @param videoPath - Ruta del video
   * @returns Promise<Object> Resultado del almacenamiento
   */
  async storeVideo(videoData: any, videoPath: string): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!videoData || typeof videoData !== 'object') {
        throw new Error('Los datos del video deben ser un objeto válido');
      }
      
      if (!videoPath) {
        throw new Error('La ruta del video es requerida');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.storeVideo(videoData, videoPath),
        'storeVideo',
        { videoData, videoPath }
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'STORE_VIDEO', { videoData, videoPath });
      throw error;
    }
  }

  // Methods for RECM module compatibility
  /**
   * Crea una nueva versión de un elemento en SPM
   * @param elementId - ID del elemento
   * @param versionData - Datos de la nueva versión
   * @returns Promise<Object> Información de la nueva versión
   */
  async createVersion(elementId: string, versionData: any): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!elementId) {
        throw new Error('El ID del elemento es requerido');
      }
      
      if (!versionData || typeof versionData !== 'object') {
        throw new Error('Los datos de la versión deben ser un objeto válido');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.createVersion(elementId, versionData),
        'createVersion',
        { elementId, versionData }
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'CREATE_VERSION', { elementId, versionData });
      throw error;
    }
  }

  /**
   * Obtiene el historial de versiones de un elemento
   * @param elementId - ID del elemento
   * @returns Promise<Array> Historial de versiones
   */
  async getVersionHistory(elementId: string): Promise<any[]> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!elementId) {
        throw new Error('El ID del elemento es requerido');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.getVersionHistory(elementId),
        'getVersionHistory',
        { elementId }
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'GET_VERSION_HISTORY', { elementId });
      throw error;
    }
  }

  /**
   * Restaura una versión específica de un elemento
   * @param elementId - ID del elemento
   * @param versionId - ID de la versión a restaurar
   * @returns Promise<Object> Resultado de la restauración
   */
  async restoreVersion(elementId: string, versionId: string): Promise<any> {
    try {
      // Validate initialization
      if (!this.isInitialized) {
        throw new Error('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      }
      
      // Validate parameters
      if (!elementId) {
        throw new Error('El ID del elemento es requerido');
      }
      
      if (!versionId) {
        throw new Error('El ID de la versión es requerido');
      }
      
      return await this._executeWithRetry(
        () => this.spmConnector.restoreVersion(elementId, versionId),
        'restoreVersion',
        { elementId, versionId }
      );
    } catch (error: any) {
      this.errorHandler.handleError(error, 'RESTORE_VERSION', { elementId, versionId });
      throw error;
    }
  }
}

export { TSPM };