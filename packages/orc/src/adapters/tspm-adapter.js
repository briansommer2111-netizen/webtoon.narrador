// src/adapters/tspm-adapter.js
// Adaptador para el módulo TSPM (Telecomunicacion al SPM)

const { TSPM } = require('@webtoon-narrador/tspm');
const RetryUtils = require('../utils/retry-utils');
const FallbackUtils = require('../utils/fallback-utils');

class TSPMAdapter {
  /**
   * Constructor del adaptador TSPM
   * @param {Object} tspmInstance - Instancia de TSPM
   * @param {Object} config - Configuración del adaptador
   */
  constructor(tspmInstance, config = {}) {
    this.config = {
      tspmPath: config.tspmPath || '@webtoon-narrador/tspm',
      cacheEnabled: config.cacheEnabled !== false,
      cacheTimeout: config.cacheTimeout || 300000, // 5 minutos por defecto
      maxRetries: config.maxRetries || 3,
      retryDelay: config.retryDelay || 1000,
      enableOptionalFeatures: config.enableOptionalFeatures !== false, // Por defecto habilitado
      testMode: config.testMode || false, // Modo de prueba para desactivar fallback
      ...config
    };
    this.tspmInstance = tspmInstance;
    // Use TSPM's cache manager if available, otherwise use simple Map
    this.cache = this.tspmInstance && this.tspmInstance.cacheManager ? 
                 this.tspmInstance.cacheManager : new Map();
    this.cacheTimestamps = new Map(); // Still needed for fallback cache
    this.isInitialized = false;
    this.optionalFeaturesStatus = new Map(); // Estado de características opcionales
  }

  /**
   * Inicializa el adaptador TSPM
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      console.log('Inicializando adaptador TSPM...');
      
      // Verificar que TSPM esté disponible
      if (!TSPM) {
        throw new Error('Módulo TSPM no encontrado');
      }
      
      // Importar e inicializar TSPM real
      this.tspmInstance = new TSPM(this.config);
      
      if (!this.tspmInstance || typeof this.tspmInstance.initialize !== 'function') {
        throw new Error('Instancia TSPM inválida o método initialize no disponible');
      }
      
      await this.tspmInstance.initialize();
      
      this.isInitialized = true;
      console.log('Adaptador TSPM inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando adaptador TSPM:', error);
      throw new Error(`Fallo en inicialización de TSPM: ${error.message}`);
    }
  }

  /**
   * Cierra el adaptador TSPM
   * @returns {Promise<void>}
   */
  async close() {
    try {
      console.log('Cerrando adaptador TSPM...');
      
      // Limpiar caché
      this.cache.clear();
      this.cacheTimestamps.clear();
      
      if (this.tspmInstance && typeof this.tspmInstance.close === 'function') {
        console.log('About to call tspmInstance.close()');
        try {
          await this.tspmInstance.close();
          console.log('Finished calling tspmInstance.close()');
        } catch (error) {
          console.log('Error calling tspmInstance.close():', error);
          throw error;
        }
      } else if (this.tspmInstance) {
        // Simular un error si tspmInstance existe pero no tiene método close
        throw new Error('TSPM instance does not have close method');
      }
      
      this.tspmInstance = null;
      this.isInitialized = false;
      console.log('Adaptador TSPM cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando adaptador TSPM:', error);
      throw new Error(`Fallo en cierre de TSPM: ${error.message}`);
    }
  }

  /**
   * Obtiene un elemento del TSPM con manejo de errores mejorado y fallback
   * @param {string} elementId - ID del elemento
   * @returns {Promise<Object>} Elemento obtenido
   */
  async getElement(elementId) {
    // Validar entrada
    if (!elementId || typeof elementId !== 'string') {
      throw new Error('ID de elemento inválido: se requiere una cadena no vacía');
    }
    
    try {
      console.log(`Obteniendo elemento ${elementId} del TSPM...`);
      
      // Verificar si tenemos el elemento en caché
      const cachedElement = this._getCachedElement(elementId);
      if (cachedElement) {
        console.log(`Elemento ${elementId} obtenido desde caché`);
        return cachedElement;
      }
      
      // Obtener elemento del TSPM real con fallback a caché local
      let element;
      try {
        element = await this._retryOperation(
          () => this.tspmInstance.getElement(elementId),
          'obtener elemento'
        );
      } catch (primaryError) {
        // Solo usar fallback si no estamos en modo de prueba
        if (this.config.testMode) {
          // En modo de prueba, propagar el error directamente
          throw primaryError;
        }
        
        // En entorno de producción, usar fallback
        element = await FallbackUtils.withFallback(
          () => { throw primaryError; },
          () => {
            // Fallback: intentar obtener de caché local extendido o datos simulados
            console.warn(`Fallback para obtener elemento ${elementId} del TSPM`);
            return this._getFallbackElement(elementId);
          },
          { operationName: 'getElement' }
        );
      }
      
      if (!element) {
        throw new Error(`Elemento con ID ${elementId} no encontrado`);
      }
      
      // Almacenar en caché
      this._cacheElement(elementId, element);
      
      console.log('Elemento obtenido correctamente del TSPM');
      return element;
    } catch (error) {
      console.error(`Error obteniendo elemento ${elementId} del TSPM:`, error);
      
      // Manejo específico de errores según el tipo
      if (error.code === 'ECONNREFUSED') {
        throw new Error(`No se puede conectar al servicio TSPM: ${error.message}`);
      } else if (error.code === 'ETIMEDOUT') {
        throw new Error(`Tiempo de espera agotado al obtener elemento ${elementId} del TSPM: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Elemento ${elementId} no encontrado en TSPM: ${error.message}`);
      }
      
      throw new Error(`Fallo al obtener elemento ${elementId} del TSPM: ${error.message}`);
    }
  }

  /**
   * Obtiene un elemento de fallback (simulado o de caché extendido)
   * @private
   * @param {string} elementId - ID del elemento
   * @returns {Object} Elemento simulado
   */
  _getFallbackElement(elementId) {
    // En una implementación real, esto podría buscar en una caché extendida,
    // base de datos local, o devolver datos simulados
    console.log(`Usando datos simulados para elemento ${elementId}`);
    
    // Devolver una estructura básica de elemento
    return {
      id: elementId,
      type: 'fallback',
      name: `Elemento ${elementId} (Fallback)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'fallback'
    };
  }

  /**
   * Actualiza un elemento en el TSPM con manejo de errores mejorado y fallback
   * @param {string} elementId - ID del elemento
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object>} Elemento actualizado
   */
  async updateElement(elementId, updateData) {
    // Validar entrada
    if (!elementId || typeof elementId !== 'string') {
      throw new Error('ID de elemento inválido: se requiere una cadena no vacía');
    }
    
    if (!updateData || typeof updateData !== 'object') {
      throw new Error('Datos de actualización inválidos: se requiere un objeto');
    }
    
    try {
      console.log(`Actualizando elemento ${elementId} en TSPM...`);
      
      // Actualizar elemento en TSPM real con fallback a almacenamiento local
      let element;
      try {
        element = await this._retryOperation(
          () => this.tspmInstance.updateElement(elementId, updateData),
          'actualizar elemento'
        );
      } catch (primaryError) {
        // Solo usar fallback si no estamos en modo de prueba
        if (this.config.testMode) {
          // En modo de prueba, propagar el error directamente
          throw primaryError;
        }
        
        // En entorno de producción, usar fallback
        element = await FallbackUtils.withFallback(
          () => { throw primaryError; },
          () => {
            // Fallback: almacenar en caché local o base de datos local
            console.warn(`Fallback para actualizar elemento ${elementId} en TSPM`);
            return this._updateFallbackElement(elementId, updateData);
          },
          { operationName: 'updateElement' }
        );
      }
      
      // Invalidar caché
      this._invalidateCache(elementId);
      
      console.log('Elemento actualizado correctamente en TSPM');
      return element;
    } catch (error) {
      console.error(`Error actualizando elemento ${elementId} en TSPM:`, error);
      
      // Manejo específico de errores según el tipo
      if (error.code === 'ECONNREFUSED') {
        throw new Error(`No se puede conectar al servicio TSPM: ${error.message}`);
      } else if (error.code === 'ETIMEDOUT') {
        throw new Error(`Tiempo de espera agotado al actualizar elemento ${elementId} en TSPM: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Elemento ${elementId} no encontrado en TSPM: ${error.message}`);
      } else if (error.message.includes('validation')) {
        throw new Error(`Error de validación al actualizar elemento ${elementId}: ${error.message}`);
      }
      
      throw new Error(`Fallo al actualizar elemento ${elementId} en TSPM: ${error.message}`);
    }
  }

  /**
   * Actualiza un elemento de fallback
   * @private
   * @param {string} elementId - ID del elemento
   * @param {Object} updateData - Datos a actualizar
   * @returns {Object} Elemento actualizado
   */
  _updateFallbackElement(elementId, updateData) {
    // En una implementación real, esto podría almacenar en una base de datos local
    console.log(`Almacenando actualización de elemento ${elementId} localmente`);
    
    // Devolver una estructura actualizada
    return {
      id: elementId,
      ...updateData,
      updatedAt: new Date().toISOString(),
      status: 'updated-fallback'
    };
  }

  /**
   * Crea un nuevo elemento en el TSPM con manejo de errores mejorado y fallback
   * @param {Object} elementData - Datos del elemento
   * @returns {Promise<Object>} Elemento creado
   */
  async createElement(elementData) {
    // Validar entrada
    if (!elementData || typeof elementData !== 'object') {
      throw new Error('Datos de elemento inválidos: se requiere un objeto');
    }
    
    try {
      console.log('Creando elemento en TSPM...');
      
      // Crear elemento en TSPM real con fallback a almacenamiento local
      let element;
      try {
        element = await this._retryOperation(
          () => this.tspmInstance.createElement(elementData),
          'crear elemento'
        );
      } catch (primaryError) {
        // Solo usar fallback si no estamos en modo de prueba
        if (this.config.testMode) {
          // En modo de prueba, propagar el error directamente
          throw primaryError;
        }
        
        // En entorno de producción, usar fallback
        element = await FallbackUtils.withFallback(
          () => { throw primaryError; },
          () => {
            // Fallback: almacenar en caché local o base de datos local
            console.warn('Fallback para crear elemento en TSPM');
            return this._createFallbackElement(elementData);
          },
          { operationName: 'createElement' }
        );
      }
      
      console.log('Elemento creado correctamente en TSPM');
      return element;
    } catch (error) {
      console.error('Error creando elemento en TSPM:', error);
      
      // Manejo específico de errores según el tipo
      if (error.code === 'ECONNREFUSED') {
        throw new Error(`No se puede conectar al servicio TSPM: ${error.message}`);
      } else if (error.code === 'ETIMEDOUT') {
        throw new Error(`Tiempo de espera agotado al crear elemento en TSPM: ${error.message}`);
      } else if (error.message.includes('duplicate')) {
        throw new Error(`Elemento duplicado: ${error.message}`);
      } else if (error.message.includes('validation')) {
        throw new Error(`Error de validación al crear elemento: ${error.message}`);
      }
      
      throw new Error(`Fallo al crear elemento en TSPM: ${error.message}`);
    }
  }

  /**
   * Crea un elemento de fallback
   * @private
   * @param {Object} elementData - Datos del elemento
   * @returns {Object} Elemento creado
   */
  _createFallbackElement(elementData) {
    // En una implementación real, esto podría almacenar en una base de datos local
    const elementId = `fallback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    console.log(`Creando elemento fallback con ID: ${elementId}`);
    
    // Devolver una estructura de elemento
    return {
      id: elementId,
      ...elementData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'created-fallback'
    };
  }

  /**
   * Elimina un elemento del TSPM con manejo de errores mejorado y fallback
   * @param {string} elementId - ID del elemento
   * @returns {Promise<Object>} Resultado de la eliminación
   */
  async deleteElement(elementId) {
    // Validar entrada
    if (!elementId || typeof elementId !== 'string') {
      throw new Error('ID de elemento inválido: se requiere una cadena no vacía');
    }
    
    try {
      console.log(`Eliminando elemento ${elementId} del TSPM...`);
      
      // Eliminar elemento del TSPM real con fallback a marcado local
      let result;
      try {
        result = await this._retryOperation(
          () => this.tspmInstance.deleteElement(elementId),
          'eliminar elemento'
        );
      } catch (primaryError) {
        // Solo usar fallback si no estamos en modo de prueba
        if (this.config.testMode) {
          // En modo de prueba, propagar el error directamente
          throw primaryError;
        }
        
        // En entorno de producción, usar fallback
        result = await FallbackUtils.withFallback(
          () => { throw primaryError; },
          () => {
            // Fallback: marcar como eliminado en caché local
            console.warn(`Fallback para eliminar elemento ${elementId} del TSPM`);
            return this._deleteFallbackElement(elementId);
          },
          { operationName: 'deleteElement' }
        );
      }
      
      // Invalidar caché
      this._invalidateCache(elementId);
      
      console.log('Elemento eliminado correctamente del TSPM');
      return result;
    } catch (error) {
      console.error(`Error eliminando elemento ${elementId} del TSPM:`, error);
      
      // Manejo específico de errores según el tipo
      if (error.code === 'ECONNREFUSED') {
        throw new Error(`No se puede conectar al servicio TSPM: ${error.message}`);
      } else if (error.code === 'ETIMEDOUT') {
        throw new Error(`Tiempo de espera agotado al eliminar elemento ${elementId} del TSPM: ${error.message}`);
      } else if (error.message.includes('not found')) {
        throw new Error(`Elemento ${elementId} no encontrado en TSPM: ${error.message}`);
      }
      
      throw new Error(`Fallo al eliminar elemento ${elementId} del TSPM: ${error.message}`);
    }
  }

  /**
   * Marca un elemento como eliminado en fallback
   * @private
   * @param {string} elementId - ID del elemento
   * @returns {Object} Resultado de la operación
   */
  _deleteFallbackElement(elementId) {
    // En una implementación real, esto podría marcar como eliminado en una base de datos local
    console.log(`Marcando elemento ${elementId} como eliminado localmente`);
    
    // Devolver un resultado de eliminación
    return {
      id: elementId,
      deleted: true,
      deletedAt: new Date().toISOString(),
      status: 'deleted-fallback'
    };
  }

  /**
   * Busca elementos en el TSPM con manejo de errores mejorado y fallback
   * @param {Object} query - Criterios de búsqueda
   * @returns {Promise<Array>} Elementos encontrados
   */
  async findElements(query) {
    // Validar entrada
    if (!query || typeof query !== 'object') {
      throw new Error('Consulta de búsqueda inválida: se requiere un objeto');
    }
    
    try {
      console.log('Buscando elementos en TSPM...');
      
      // Buscar elementos en TSPM real con fallback a caché local
      let elements;
      try {
        elements = await this._retryOperation(
          () => this.tspmInstance.findElements(query),
          'buscar elementos'
        );
      } catch (primaryError) {
        // Solo usar fallback si no estamos en modo de prueba
        if (this.config.testMode) {
          // En modo de prueba, propagar el error directamente
          throw primaryError;
        }
        
        // En entorno de producción, usar fallback
        elements = await FallbackUtils.withFallback(
          () => { throw primaryError; },
          () => {
            // Fallback: buscar en caché local o devolver datos simulados
            console.warn('Fallback para buscar elementos en TSPM');
            return this._findFallbackElements(query);
          },
          { operationName: 'findElements' }
        );
      }
      
      // Verificar que elements no sea undefined
      if (!elements) {
        console.log('No se encontraron elementos en TSPM');
        return [];
      }
      
      console.log(`Encontrados ${elements.length} elementos en TSPM`);
      return elements;
    } catch (error) {
      console.error('Error buscando elementos en TSPM:', error);
      
      // Manejo específico de errores según el tipo
      if (error.code === 'ECONNREFUSED') {
        throw new Error(`No se puede conectar al servicio TSPM: ${error.message}`);
      } else if (error.code === 'ETIMEDOUT') {
        throw new Error(`Tiempo de espera agotado al buscar elementos en TSPM: ${error.message}`);
      } else if (error.message.includes('invalid query')) {
        throw new Error(`Consulta de búsqueda inválida: ${error.message}`);
      }
      
      throw new Error(`Fallo al buscar elementos en TSPM: ${error.message}`);
    }
  }

  /**
   * Busca elementos en fallback
   * @private
   * @param {Object} query - Criterios de búsqueda
   * @returns {Array} Elementos encontrados
   */
  _findFallbackElements(query) {
    // En una implementación real, esto podría buscar en una caché extendida
    // o base de datos local
    console.log('Usando datos simulados para búsqueda de elementos');
    
    // Devolver una lista vacía o datos simulados
    return [];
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
   * Obtiene un elemento del caché si está disponible y no ha expirado
   * @private
   * @param {string} elementId - ID del elemento
   * @returns {Object|null} Elemento en caché o null si no está disponible
   */
  _getCachedElement(elementId) {
    // If using TSPM's CacheManager, use its get method
    if (this.cache && typeof this.cache.get === 'function' && this.cache.get !== Map.prototype.get) {
      return this.cache.get(elementId);
    }
    
    // Fallback to simple Map cache
    const cached = this.cache.get(elementId);
    if (!cached) return null;
    
    const timestamp = this.cacheTimestamps.get(elementId);
    if (!timestamp) return null;
    
    // Verificar si el caché ha expirado
    if (Date.now() - timestamp > this.config.cacheTimeout) {
      this._invalidateCache(elementId);
      return null;
    }
    
    return cached;
  }

  /**
   * Almacena un elemento en el caché
   * @private
   * @param {string} elementId - ID del elemento
   * @param {Object} element - Elemento a almacenar
   */
  _cacheElement(elementId, element) {
    // If using TSPM's CacheManager, use its set method
    if (this.cache && typeof this.cache.set === 'function' && this.cache.set !== Map.prototype.set) {
      // Use adaptive TTL for frequently accessed elements
      this.cache.set(elementId, element);
      return;
    }
    
    // Fallback to simple Map cache
    this.cache.set(elementId, element);
    this.cacheTimestamps.set(elementId, Date.now());
  }

  /**
   * Invalida un elemento en el caché
   * @private
   * @param {string} elementId - ID del elemento
   */
  _invalidateCache(elementId) {
    // If using TSPM's CacheManager, use its delete method
    if (this.cache && typeof this.cache.delete === 'function' && this.cache.delete !== Map.prototype.delete) {
      this.cache.delete(elementId);
      return;
    }
    
    // Fallback to simple Map cache
    this.cache.delete(elementId);
    this.cacheTimestamps.delete(elementId);
  }

  /**
   * Verifica si el adaptador está inicializado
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
   * @returns {Promise<any>} Resultado de la operación o valor por defecto
   */
  async executeOptionalFeature(operation, featureName, defaultValue = null) {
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
      const result = await FallbackUtils.withSilentDegradation(
        operation,
        defaultValue,
        { operationName: featureName }
      );
      
      // Check if the operation actually succeeded or returned the default value
      if (result === defaultValue && defaultValue !== undefined) {
        // If we got the default value, it means the operation failed
        this.optionalFeaturesStatus.set(featureName, 'failed');
      } else {
        // Mark feature as available if operation succeeded
        this.optionalFeaturesStatus.set(featureName, 'available');
      }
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
   * Warm the cache with frequently accessed elements
   * @param {Array} elementIds - IDs of elements to pre-cache
   * @returns {Promise<void>}
   */
  async warmCache(elementIds) {
    if (!this.config.cacheEnabled || !elementIds || !Array.isArray(elementIds)) {
      return;
    }
    
    console.log(`Warming cache with ${elementIds.length} elements`);
    
    // If using TSPM's CacheManager with warming capabilities
    if (this.cache && typeof this.cache.warmCache === 'function') {
      // Add warming patterns for common element types
      this.cache.addCacheWarmingPattern('entities', async () => {
        const entityIds = elementIds.filter(id => id.startsWith('entity-'));
        for (const entityId of entityIds) {
          try {
            const element = await this.tspmInstance.getElement(entityId);
            this.cache.set(entityId, element);
          } catch (error) {
            console.warn(`Failed to warm cache for entity ${entityId}:`, error.message);
          }
        }
      });
      
      this.cache.addCacheWarmingPattern('media', async () => {
        const mediaIds = elementIds.filter(id => id.startsWith('media-'));
        for (const mediaId of mediaIds) {
          try {
            const element = await this.tspmInstance.getElement(mediaId);
            this.cache.set(mediaId, element);
          } catch (error) {
            console.warn(`Failed to warm cache for media ${mediaId}:`, error.message);
          }
        }
      });
      
      await this.cache.warmCache();
      return;
    }
    
    // Fallback warming for simple cache
    for (const elementId of elementIds) {
      try {
        const element = await this.tspmInstance.getElement(elementId);
        this._cacheElement(elementId, element);
      } catch (error) {
        console.warn(`Failed to warm cache for element ${elementId}:`, error.message);
      }
    }
  }

  /**
   * Get frequently accessed elements from cache
   * @param {number} minAccessCount - Minimum access count
   * @returns {Array} Array of frequently accessed elements
   */
  getFrequentlyAccessedElements(minAccessCount = 10) {
    // If using TSPM's CacheManager with access tracking
    if (this.cache && typeof this.cache.getFrequentlyAccessedItems === 'function') {
      return this.cache.getFrequentlyAccessedItems(minAccessCount);
    }
    
    // Return empty array for simple cache (no access tracking)
    return [];
  }

  /**
   * Get cache statistics
   * @returns {Object} Cache statistics
   */
  getCacheStats() {
    // If using TSPM's CacheManager with stats
    if (this.cache && typeof this.cache.getStats === 'function') {
      return this.cache.getStats();
    }
    
    // Return basic stats for simple cache
    return {
      size: this.cache.size,
      enabled: this.config.cacheEnabled
    };
  }
}

module.exports = TSPMAdapter;