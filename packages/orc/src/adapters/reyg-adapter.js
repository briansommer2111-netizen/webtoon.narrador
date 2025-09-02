// src/adapters/reyg-adapter.js
// Adaptador para el módulo REyG (Reconocimiento de Entidades y Guionizado)

const { REyGModule } = require('@webtoon-narrador/reyg');
const RetryUtils = require('../utils/retry-utils');

class REyGAdapter {
  /**
   * Constructor del adaptador REyG
   * @param {Object} tspmAdapter - Adaptador TSPM
   * @param {Object} config - Configuración del adaptador
   */
  constructor(tspmAdapter, config = {}) {
    if (!tspmAdapter) {
      throw new Error('Se requiere un adaptador TSPM para inicializar el adaptador REyG');
    }
    
    this.tspmAdapter = tspmAdapter;
    this.config = {
      maxRetries: config.maxRetries || 3,
      retryDelay: config.retryDelay || 1000,
      ...config
    };
    this.reygInstance = null;
    this.isInitialized = false;
  }

  /**
   * Inicializa el adaptador REyG
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      console.log('Inicializando adaptador REyG...');
      
      // Verificar que REyGModule esté disponible
      if (!REyGModule) {
        throw new Error('Módulo REyG no encontrado');
      }
      
      // Inicializar el módulo REyG real
      this.reygInstance = new REyGModule();
      
      if (!this.reygInstance || typeof this.reygInstance.initialize !== 'function') {
        throw new Error('Instancia REyG inválida o método initialize no disponible');
      }
      
      await this.reygInstance.initialize({ spmConfig: this.config.spmConfig });
      
      this.isInitialized = true;
      console.log('Adaptador REyG inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando adaptador REyG:', error);
      throw new Error(`Fallo en inicialización de REyG: ${error.message}`);
    }
  }

  /**
   * Cierra el adaptador REyG
   * @returns {Promise<void>}
   */
  async close() {
    try {
      console.log('Cerrando adaptador REyG...');
      
      if (this.reygInstance && typeof this.reygInstance.close === 'function') {
        await this.reygInstance.close();
      }
      
      this.reygInstance = null;
      this.isInitialized = false;
      console.log('Adaptador REyG cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando adaptador REyG:', error);
      throw new Error(`Fallo en cierre de REyG: ${error.message}`);
    }
  }

  /**
   * Procesa texto para extracción de entidades y segmentación de escenas con manejo de errores mejorado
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
    
    try {
      if (!this.reygInstance) {
        throw new Error('REyG no inicializado');
      }
      
      // Procesar texto usando el módulo REyG real
      const result = await this._retryOperation(
        () => this.reygInstance.processText(textContent),
        'procesar texto'
      );
      
      // Validar resultado
      if (!result || typeof result !== 'object') {
        throw new Error('Resultado de procesamiento de texto inválido');
      }
      
      // Actualizar proyecto en SPM
      await this.tspmAdapter.updateElement(projectId, {
        status: 'processing',
        progress: 25,
        content: result
      });
      
      console.log('Texto procesado correctamente con REyG');
      return result;
    } catch (error) {
      console.error('Error procesando texto con REyG:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`REyG no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('empty')) {
        throw new Error(`Texto de entrada vacío: ${error.message}`);
      } else if (error.message.includes('processing')) {
        throw new Error(`Error durante el procesamiento de texto: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al REyG: ${error.message}`);
      }
      
      throw new Error(`Fallo al procesar texto con REyG: ${error.message}`);
    }
  }

  /**
   * Extrae entidades del contenido procesado con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Array>} Lista de entidades
   */
  async extractEntities(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    try {
      if (!this.reygInstance) {
        throw new Error('REyG no inicializado');
      }
      
      // Obtener proyecto de SPM y extraer entidades usando el módulo REyG real
      const project = await this.tspmAdapter.getElement(projectId);
      
      if (!project || !project.content) {
        throw new Error(`Proyecto ${projectId} no encontrado o sin contenido`);
      }
      
      const entities = await this._retryOperation(
        () => this.reygInstance.extractEntities(project.content),
        'extraer entidades'
      );
      
      console.log('Entidades extraídas correctamente');
      return entities;
    } catch (error) {
      console.error('Error extrayendo entidades:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`REyG no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('extraction')) {
        throw new Error(`Error durante la extracción de entidades: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al REyG: ${error.message}`);
      }
      
      throw new Error(`Fallo al extraer entidades: ${error.message}`);
    }
  }

  /**
   * Segmenta escenas del contenido procesado con manejo de errores mejorado
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Array>} Lista de escenas
   */
  async segmentScenes(projectId) {
    // Validar entrada
    if (!projectId || typeof projectId !== 'string') {
      throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
    }
    
    try {
      if (!this.reygInstance) {
        throw new Error('REyG no inicializado');
      }
      
      // Obtener proyecto de SPM y segmentar escenas usando el módulo REyG real
      const project = await this.tspmAdapter.getElement(projectId);
      
      if (!project || !project.content) {
        throw new Error(`Proyecto ${projectId} no encontrado o sin contenido`);
      }
      
      const scenes = await this._retryOperation(
        () => this.reygInstance.segmentScenes(project.content),
        'segmentar escenas'
      );
      
      console.log('Escenas segmentadas correctamente');
      return scenes;
    } catch (error) {
      console.error('Error segmentando escenas:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('initialization')) {
        throw new Error(`REyG no inicializado correctamente: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Proyecto ${projectId} no encontrado: ${error.message}`);
      } else if (error.message.includes('segmentation')) {
        throw new Error(`Error durante la segmentación de escenas: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al REyG: ${error.message}`);
      }
      
      throw new Error(`Fallo al segmentar escenas: ${error.message}`);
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

module.exports = REyGAdapter;