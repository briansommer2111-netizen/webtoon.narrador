// src/adapters/emv-adapter.js
// Adaptador para el módulo EmV (Ensamblador de Videos)

const { EmVModule } = require('@webtoon-narrador/emv');
const RetryUtils = require('../utils/retry-utils');

class EmVAdapter {
  /**
   * Constructor del adaptador EmV
   * @param {Object} tspmAdapter - Adaptador TSPM
   * @param {Object} config - Configuración del adaptador
   */
  constructor(tspmAdapter, config = {}) {
    if (!tspmAdapter) {
      throw new Error('Se requiere un adaptador TSPM para inicializar el adaptador EmV');
    }
    
    this.tspmAdapter = tspmAdapter;
    this.config = {
      maxRetries: config.maxRetries || 3,
      retryDelay: config.retryDelay || 1000,
      ...config
    };
    this.emvInstance = null;
    this.isInitialized = false;
  }

  /**
   * Inicializa el adaptador EmV
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      console.log('Inicializando adaptador EmV...');
      
      // Verificar que EmVModule esté disponible
      if (!EmVModule) {
        throw new Error('Módulo EmV no encontrado');
      }
      
      // Inicializar el módulo EmV real
      this.emvInstance = new EmVModule();
      
      if (!this.emvInstance || typeof this.emvInstance.initialize !== 'function') {
        throw new Error('Instancia EmV inválida o método initialize no disponible');
      }
      
      await this.emvInstance.initialize({ spmConfig: this.config.spmConfig });
      
      this.isInitialized = true;
      console.log('Adaptador EmV inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando adaptador EmV:', error);
      throw new Error(`Fallo en inicialización de EmV: ${error.message}`);
    }
  }

  /**
   * Cierra el adaptador EmV
   * @returns {Promise<void>}
   */
  async close() {
    try {
      console.log('Cerrando adaptador EmV...');
      
      if (this.emvInstance && typeof this.emvInstance.close === 'function') {
        await this.emvInstance.close();
      }
      
      this.emvInstance = null;
      this.isInitialized = false;
      console.log('Adaptador EmV cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando adaptador EmV:', error);
      throw new Error(`Fallo en cierre de EmV: ${error.message}`);
    }
  }

  /**
   * Procesa videos para escenas individuales con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Resultado del procesamiento
   */
  async processSceneVideos(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    try {
      if (!this.emvInstance) {
        throw new Error('EmV no inicializado');
      }
      
      // Obtener proyecto y medios de SPM
      const project = await this.tspmAdapter.getElement(projectId);
      
      if (!project || !project.mediaAssets) {
        throw new Error(`Proyecto ${projectId} no encontrado o sin activos multimedia`);
      }
      
      // Procesar videos de escenas usando el módulo EmV real
      const result = await this._retryOperation(
        () => this.emvInstance.processSceneVideos(project.mediaAssets),
        'procesar videos de escenas'
      );
      
      console.log('Videos de escenas procesados correctamente con EmV');
      return result;
    } catch (error) {
      console.error('Error procesando videos de escenas con EmV:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`EmV no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('processing')) {
        throw new Error(`Error durante el procesamiento de videos: ${error.message}`);
      } else if (error.message.includes('ffmpeg')) {
        throw new Error(`Error en FFmpeg durante procesamiento: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al EmV: ${error.message}`);
      }
      
      throw new Error(`Fallo al procesar videos de escenas con EmV: ${error.message}`);
    }
  }

  /**
   * Crea videos de capítulos combinando escenas con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Resultado del ensamblaje
   */
  async createChapterVideos(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    try {
      if (!this.emvInstance) {
        throw new Error('EmV no inicializado');
      }
      
      // Obtener proyecto y videos de escenas de SPM
      const project = await this.tspmAdapter.getElement(projectId);
      
      if (!project || !project.sceneVideos) {
        throw new Error(`Proyecto ${projectId} no encontrado o sin videos de escenas`);
      }
      
      // Crear videos de capítulos usando el módulo EmV real
      const result = await this._retryOperation(
        () => this.emvInstance.createChapterVideos(project.sceneVideos),
        'crear videos de capítulos'
      );
      
      // Asegurarse de que result tenga la propiedad chapterVideos para evitar errores
      if (!result || !result.chapterVideos) {
        throw new Error('Invalid result from createChapterVideos');
      }
      
      // Actualizar proyecto en SPM
      await this.tspmAdapter.updateElement(projectId, {
        status: 'processing',
        progress: 75,
        chapterVideos: result.chapterVideos
      });
      
      console.log('Videos de capítulos creados correctamente con EmV');
      return result;
    } catch (error) {
      console.error('Error creando videos de capítulos con EmV:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`EmV no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('assembly')) {
        throw new Error(`Error durante el ensamblaje de videos: ${error.message}`);
      } else if (error.message.includes('ffmpeg')) {
        throw new Error(`Error en FFmpeg durante ensamblaje: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al EmV: ${error.message}`);
      }
      
      throw new Error(`Fallo al crear videos de capítulos con EmV: ${error.message}`);
    }
  }

  /**
   * Mejora la calidad de imágenes con manejo de errores mejorado
   * @param {Array} imagePaths - Rutas de las imágenes a mejorar
   * @returns {Promise<Object>} Resultado de la mejora
   */
  async enhanceImages(imagePaths) {
    // Validar entrada
    if (!Array.isArray(imagePaths)) {
      throw new Error('Rutas de imágenes inválidas: se requiere un arreglo');
    }
    
    if (imagePaths.length === 0) {
      throw new Error('No se proporcionaron rutas de imágenes para mejorar');
    }
    
    try {
      if (!this.emvInstance) {
        throw new Error('EmV no inicializado');
      }
      
      // Validar que cada ruta sea una cadena no vacía
      for (const path of imagePaths) {
        if (!path || typeof path !== 'string') {
          throw new Error('Ruta de imagen inválida: cada ruta debe ser una cadena no vacía');
        }
      }
      
      // Mejorar imágenes usando el módulo EmV real
      const result = await this._retryOperation(
        () => this.emvInstance.enhanceImages(imagePaths),
        'mejorar imágenes'
      );
      
      console.log('Imágenes mejoradas correctamente');
      return result;
    } catch (error) {
      console.error('Error mejorando imágenes:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`EmV no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('enhancement')) {
        throw new Error(`Error durante la mejora de imágenes: ${error.message}`);
      } else if (error.message.includes('file')) {
        throw new Error(`Error de archivo al mejorar imágenes: ${error.message}`);
      } else if (error.message.includes('ffmpeg')) {
        throw new Error(`Error en FFmpeg durante mejora: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al EmV: ${error.message}`);
      }
      
      throw new Error(`Fallo al mejorar imágenes: ${error.message}`);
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
    // For testing purposes, we can bypass retries by setting maxRetries to 0
    if (maxRetries === 0) {
      return await operation();
    }
    
    return await RetryUtils.retryWithBackoff(operation, {
      maxRetries: maxRetries,
      initialDelay: 10, // Reduced for testing
      maxDelay: 100, // Reduced for testing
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

module.exports = EmVAdapter;