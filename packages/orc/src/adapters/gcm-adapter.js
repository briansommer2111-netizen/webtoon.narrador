// src/adapters/gcm-adapter.js
// Adaptador para el módulo GCM (Gestión de Contenido Multimedia)

const { GCMModule } = require('@webtoon-narrador/gcm');
const RetryUtils = require('../utils/retry-utils');

class GCMAdapter {
  /**
   * Constructor del adaptador GCM
   * @param {Object} tspmAdapter - Adaptador TSPM
   * @param {Object} config - Configuración del adaptador
   */
  constructor(tspmAdapter, config = {}) {
    if (!tspmAdapter) {
      throw new Error('Se requiere un adaptador TSPM para inicializar el adaptador GCM');
    }
    
    this.tspmAdapter = tspmAdapter;
    this.config = {
      maxRetries: config.maxRetries || 3,
      retryDelay: config.retryDelay || 1000,
      ...config
    };
    this.gcmInstance = null;
    this.isInitialized = false;
  }

  /**
   * Inicializa el adaptador GCM
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      console.log('Inicializando adaptador GCM...');
      
      // Verificar que GCMModule esté disponible
      if (!GCMModule) {
        throw new Error('Módulo GCM no encontrado');
      }
      
      // Inicializar el módulo GCM real
      this.gcmInstance = new GCMModule();
      
      if (!this.gcmInstance || typeof this.gcmInstance.initialize !== 'function') {
        throw new Error('Instancia GCM inválida o método initialize no disponible');
      }
      
      await this.gcmInstance.initialize({ spmConfig: this.config.spmConfig });
      
      this.isInitialized = true;
      console.log('Adaptador GCM inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando adaptador GCM:', error);
      throw new Error(`Fallo en inicialización de GCM: ${error.message}`);
    }
  }

  /**
   * Cierra el adaptador GCM
   * @returns {Promise<void>}
   */
  async close() {
    try {
      console.log('Cerrando adaptador GCM...');
      
      if (this.gcmInstance && typeof this.gcmInstance.close === 'function') {
        await this.gcmInstance.close();
      }
      
      this.gcmInstance = null;
      this.isInitialized = false;
      console.log('Adaptador GCM cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando adaptador GCM:', error);
      throw new Error(`Fallo en cierre de GCM: ${error.message}`);
    }
  }

  /**
   * Genera contenido multimedia (imágenes, audio) para las escenas con manejo de errores mejorado
   * @param {Array} scenes - Lista de escenas
   * @returns {Promise<Object>} Resultado de la generación
   */
  async generateContent(scenes) {
    // Validar entrada
    if (!Array.isArray(scenes)) {
      throw new Error('Escenas inválidas: se requiere un arreglo');
    }
    
    if (scenes.length === 0) {
      throw new Error('No se proporcionaron escenas para generar contenido');
    }
    
    try {
      if (!this.gcmInstance) {
        throw new Error('GCM no inicializado');
      }
      
      // Validar que cada escena tenga los datos requeridos
      for (const scene of scenes) {
        if (!scene.id || !scene.content) {
          throw new Error('Escena inválida: cada escena debe tener id y content');
        }
      }
      
      // Generar contenido para cada escena
      const results = [];
      
      for (const scene of scenes) {
        try {
          // Generar imágenes para la escena
          const imageResult = await this._retryOperation(
            () => this.gcmInstance.sendAutomaticRequest(scene.id, 'image'),
            'generar imagen'
          );
          results.push(imageResult);
          
          // Generar audio para la escena
          const audioResult = await this._retryOperation(
            () => this.gcmInstance.sendAutomaticRequest(scene.id, 'tts'),
            'generar audio'
          );
          results.push(audioResult);
        } catch (sceneError) {
          console.warn(`Error generando contenido para escena ${scene.id}:`, sceneError.message);
          // Continuar con otras escenas en lugar de fallar completamente
        }
      }
      
      console.log('Contenido generado correctamente con GCM');
      return {
        mediaAssets: results,
        generatedAt: new Date().toISOString(),
        totalScenes: scenes.length,
        processedScenes: results.length / 2 // Cada escena genera 2 elementos (imagen y audio)
      };
    } catch (error) {
      console.error('Error generando contenido con GCM:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`GCM no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al GCM: ${error.message}`);
      } else if (error.message.includes('generation')) {
        throw new Error(`Error durante la generación de contenido: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Tiempo de espera agotado en generación de contenido: ${error.message}`);
      }
      
      throw new Error(`Fallo al generar contenido con GCM: ${error.message}`);
    }
  }

  /**
   * Genera prompts para la creación de contenido con manejo de errores mejorado
   * @param {string} sceneId - ID de la escena
   * @param {string} contentType - Tipo de contenido (image, audio)
   * @returns {Promise<Object>} Prompts generados
   */
  async generatePrompts(sceneId, contentType) {
    // Validar entrada
    if (!sceneId || typeof sceneId !== 'string') {
      throw new Error('ID de escena inválido: se requiere una cadena no vacía');
    }
    
    if (!contentType || typeof contentType !== 'string') {
      throw new Error('Tipo de contenido inválido: se requiere una cadena no vacía');
    }
    
    try {
      if (!this.gcmInstance) {
        throw new Error('GCM no inicializado');
      }
      
      // Generar prompts usando el módulo GCM real
      const prompts = await this._retryOperation(
        () => this.gcmInstance.generatePrompts(sceneId, contentType),
        'generar prompts'
      );
      
      console.log('Prompts generados correctamente');
      return prompts;
    } catch (error) {
      console.error('Error generando prompts:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`GCM no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Escena ${sceneId} no encontrada: ${error.message}`);
      } else if (error.message.includes('generation')) {
        throw new Error(`Error durante la generación de prompts: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al GCM: ${error.message}`);
      }
      
      throw new Error(`Fallo al generar prompts: ${error.message}`);
    }
  }

  /**
   * Almacena contenido generado en SPM con manejo de errores mejorado
   * @param {Object} mediaData - Datos del contenido multimedia
   * @param {Object} sceneContext - Contexto de la escena
   * @returns {Promise<Object>} Resultado del almacenamiento
   */
  async storeMediaInSPM(mediaData, sceneContext) {
    // Validar entrada
    if (!mediaData || typeof mediaData !== 'object') {
      throw new Error('Datos de contenido multimedia inválidos: se requiere un objeto');
    }
    
    if (!sceneContext || typeof sceneContext !== 'object') {
      throw new Error('Contexto de escena inválido: se requiere un objeto');
    }
    
    try {
      if (!this.gcmInstance) {
        throw new Error('GCM no inicializado');
      }
      
      // Almacenar contenido en SPM usando el módulo GCM real
      const result = await this._retryOperation(
        () => this.gcmInstance.storeInSPM(mediaData, sceneContext),
        'almacenar contenido en SPM'
      );
      
      console.log('Contenido almacenado en SPM correctamente');
      return result;
    } catch (error) {
      console.error('Error almacenando contenido en SPM:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`GCM no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('storage')) {
        throw new Error(`Error durante el almacenamiento en SPM: ${error.message}`);
      } else if (error.message.includes('validation')) {
        throw new Error(`Error de validación en datos multimedia: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al GCM: ${error.message}`);
      }
      
      throw new Error(`Fallo al almacenar contenido en SPM: ${error.message}`);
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

module.exports = GCMAdapter;