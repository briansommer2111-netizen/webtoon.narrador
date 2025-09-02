// src/adapters/recm-adapter.js
// Adaptador para el módulo RECM (Reensamblador y Editor de Contenido Multimedia)

const { RECMModule } = require('@webtoon-narrador/recm');
const RetryUtils = require('../utils/retry-utils');

class RECMAdapter {
  /**
   * Constructor del adaptador RECM
   * @param {Object} tspmAdapter - Adaptador TSPM
   * @param {Object} config - Configuración del adaptador
   */
  constructor(tspmAdapter, config = {}) {
    if (!tspmAdapter) {
      throw new Error('Se requiere un adaptador TSPM para inicializar el adaptador RECM');
    }
    
    this.tspmAdapter = tspmAdapter;
    this.config = {
      maxRetries: config.maxRetries || 3,
      retryDelay: config.retryDelay || 1000,
      ...config
    };
    this.recmInstance = null;
    this.isInitialized = false;
  }

  /**
   * Inicializa el adaptador RECM
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      console.log('Inicializando adaptador RECM...');
      
      // Verificar que RECMModule esté disponible
      if (!RECMModule) {
        throw new Error('Módulo RECM no encontrado');
      }
      
      // Inicializar el módulo RECM real
      this.recmInstance = new RECMModule();
      
      if (!this.recmInstance || typeof this.recmInstance.initialize !== 'function') {
        throw new Error('Instancia RECM inválida o método initialize no disponible');
      }
      
      await this.recmInstance.initialize({ spmConfig: this.config.spmConfig });
      
      this.isInitialized = true;
      console.log('Adaptador RECM inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando adaptador RECM:', error);
      throw new Error(`Fallo en inicialización de RECM: ${error.message}`);
    }
  }

  /**
   * Cierra el adaptador RECM
   * @returns {Promise<void>}
   */
  async close() {
    try {
      console.log('Cerrando adaptador RECM...');
      
      if (this.recmInstance && typeof this.recmInstance.close === 'function') {
        await this.recmInstance.close();
      }
      
      this.recmInstance = null;
      this.isInitialized = false;
      console.log('Adaptador RECM cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando adaptador RECM:', error);
      throw new Error(`Fallo en cierre de RECM: ${error.message}`);
    }
  }

  /**
   * Edita contenido de video con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @param {Object} editData - Datos de edición
   * @returns {Promise<Object>} Resultado de la edición
   */
  async editVideo(projectId, editData) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!editData || typeof editData !== 'object') {
      throw new Error('Datos de edición inválidos: se requiere un objeto');
    }
    
    if (!editData.videoId || typeof editData.videoId !== 'string') {
      throw new Error('ID de video inválido: se requiere una cadena no vacía');
    }
    
    if (typeof editData.startTime !== 'number' || typeof editData.endTime !== 'number') {
      throw new Error('Tiempo de inicio y fin inválidos: se requieren números');
    }
    
    try {
      if (!this.recmInstance) {
        throw new Error('RECM no inicializado');
      }
      
      // Validar que el tiempo de inicio sea menor que el tiempo de fin
      if (editData.startTime >= editData.endTime) {
        throw new Error('El tiempo de inicio debe ser menor que el tiempo de fin');
      }
      
      // Editar video usando el editor de video real
      const result = await this._retryOperation(
        () => this.recmInstance.getVideoEditor().trimVideo(
          editData.videoId, 
          editData.startTime, 
          editData.endTime
        ),
        'editar video'
      );
      
      console.log('Video editado correctamente con RECM');
      return result;
    } catch (error) {
      console.error('Error editando video con RECM:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`RECM no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Video ${editData.videoId} no encontrado: ${error.message}`);
      } else if (error.message.includes('editing')) {
        throw new Error(`Error durante la edición de video: ${error.message}`);
      } else if (error.message.includes('validation')) {
        throw new Error(`Error de validación en datos de edición: ${error.message}`);
      } else if (error.message.includes('ffmpeg')) {
        throw new Error(`Error en FFmpeg durante edición: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al RECM: ${error.message}`);
      }
      
      throw new Error(`Fallo al editar video con RECM: ${error.message}`);
    }
  }

  /**
   * Edita contenido de audio con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @param {Object} editData - Datos de edición
   * @returns {Promise<Object>} Resultado de la edición
   */
  async editAudio(projectId, editData) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!editData || typeof editData !== 'object') {
      throw new Error('Datos de edición inválidos: se requiere un objeto');
    }
    
    if (!editData.audioId || typeof editData.audioId !== 'string') {
      throw new Error('ID de audio inválido: se requiere una cadena no vacía');
    }
    
    if (typeof editData.startTime !== 'number' || typeof editData.endTime !== 'number') {
      throw new Error('Tiempo de inicio y fin inválidos: se requieren números');
    }
    
    try {
      if (!this.recmInstance) {
        throw new Error('RECM no inicializado');
      }
      
      // Validar que el tiempo de inicio sea menor que el tiempo de fin
      if (editData.startTime >= editData.endTime) {
        throw new Error('El tiempo de inicio debe ser menor que el tiempo de fin');
      }
      
      // Editar audio usando el editor de audio real
      const result = await this._retryOperation(
        () => this.recmInstance.getAudioEditor().trimAudio(
          editData.audioId, 
          editData.startTime, 
          editData.endTime
        ),
        'editar audio'
      );
      
      console.log('Audio editado correctamente con RECM');
      return result;
    } catch (error) {
      console.error('Error editando audio con RECM:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`RECM no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Audio ${editData.audioId} no encontrado: ${error.message}`);
      } else if (error.message.includes('editing')) {
        throw new Error(`Error durante la edición de audio: ${error.message}`);
      } else if (error.message.includes('validation')) {
        throw new Error(`Error de validación en datos de edición: ${error.message}`);
      } else if (error.message.includes('ffmpeg')) {
        throw new Error(`Error en FFmpeg durante edición: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al RECM: ${error.message}`);
      }
      
      throw new Error(`Fallo al editar audio con RECM: ${error.message}`);
    }
  }

  /**
   * Edita contenido de imagen con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @param {Object} editData - Datos de edición
   * @returns {Promise<Object>} Resultado de la edición
   */
  async editImage(projectId, editData) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!editData || typeof editData !== 'object') {
      throw new Error('Datos de edición inválidos: se requiere un objeto');
    }
    
    if (!editData.imageId || typeof editData.imageId !== 'string') {
      throw new Error('ID de imagen inválido: se requiere una cadena no vacía');
    }
    
    if (!editData.width || !editData.height || typeof editData.width !== 'number' || typeof editData.height !== 'number') {
      throw new Error('Dimensiones de imagen inválidas: se requieren números para width y height');
    }
    
    try {
      if (!this.recmInstance) {
        throw new Error('RECM no inicializado');
      }
      
      // Validar que las dimensiones sean positivas
      if (editData.width <= 0 || editData.height <= 0) {
        throw new Error('Las dimensiones de imagen deben ser números positivos');
      }
      
      // Editar imagen usando el editor de imagen real
      const result = await this._retryOperation(
        () => this.recmInstance.getImageEditor().resizeImage(
          editData.imageId, 
          editData.width, 
          editData.height
        ),
        'editar imagen'
      );
      
      console.log('Imagen editada correctamente con RECM');
      return result;
    } catch (error) {
      console.error('Error editando imagen con RECM:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`RECM no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Imagen ${editData.imageId} no encontrada: ${error.message}`);
      } else if (error.message.includes('editing')) {
        throw new Error(`Error durante la edición de imagen: ${error.message}`);
      } else if (error.message.includes('validation')) {
        throw new Error(`Error de validación en datos de edición: ${error.message}`);
      } else if (error.message.includes('sharp')) {
        throw new Error(`Error en Sharp durante edición: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al RECM: ${error.message}`);
      }
      
      throw new Error(`Fallo al editar imagen con RECM: ${error.message}`);
    }
  }

  /**
   * Edita metadatos con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @param {Object} metadata - Metadatos a actualizar
   * @returns {Promise<Object>} Resultado de la edición
   */
  async editMetadata(projectId, metadata) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    if (!metadata || typeof metadata !== 'object') {
      throw new Error('Metadatos inválidos: se requiere un objeto');
    }
    
    try {
      if (!this.recmInstance) {
        throw new Error('RECM no inicializado');
      }
      
      // Editar metadatos usando el editor de metadatos real
      const result = await this._retryOperation(
        () => this.recmInstance.getMetadataEditor().updateMetadata(
          projectId, 
          metadata
        ),
        'editar metadatos'
      );
      
      console.log('Metadatos editados correctamente con RECM');
      return result;
    } catch (error) {
      console.error('Error editando metadatos con RECM:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`RECM no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('editing')) {
        throw new Error(`Error durante la edición de metadatos: ${error.message}`);
      } else if (error.message.includes('validation')) {
        throw new Error(`Error de validación en metadatos: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al RECM: ${error.message}`);
      }
      
      throw new Error(`Fallo al editar metadatos con RECM: ${error.message}`);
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
  async _retryOperation(operation, operationName, maxRetries = this.config.maxRetries) {
    return await RetryUtils.retryWithBackoff(operation, {
      maxRetries: maxRetries,
      initialDelay: this.config.retryDelay,
      maxDelay: this.config.retryDelay * 10,
      shouldRetry: RetryUtils.isRecoverableError
    }, { operationName });
  }

  /**
   * Verifica si el adaptador está inicializado
   * @returns {boolean} Estado de inicialización
   */
  isInitialized() {
    return this.isInitialized;
  }
}

module.exports = RECMAdapter;