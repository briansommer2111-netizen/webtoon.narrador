// src/services/tspm-adapter.js
// Adaptador para TSPM (Telecomunicacion al SPM) en el módulo RECM

const { TSPM } = require('@webtoon-narrador/tspm');

class TSPMAdapter {
  constructor(config = {}) {
    this.config = {
      cacheEnabled: config.cacheEnabled !== false,
      loggingEnabled: config.loggingEnabled !== false,
      spmPath: config.spmPath || '../spm',
      ...config
    };
    this.tspmInstance = null;
  }

  /**
   * Inicializa el adaptador TSPM
   */
  async initialize() {
    try {
      console.log('Inicializando adaptador TSPM para RECM...');
      
      this.tspmInstance = new TSPM(this.config);
      await this.tspmInstance.initialize();
      
      console.log('Adaptador TSPM inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando adaptador TSPM:', error);
      throw error;
    }
  }

  /**
   * Cierra el adaptador TSPM
   */
  async close() {
    try {
      console.log('Cerrando adaptador TSPM...');
      
      if (this.tspmInstance) {
        await this.tspmInstance.close();
      }
      
      this.tspmInstance = null;
      console.log('Adaptador TSPM cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando adaptador TSPM:', error);
      throw error;
    }
  }

  /**
   * Obtiene un elemento del SPM
   * @param {string} elementId - ID del elemento
   * @returns {Promise<Object>} Datos del elemento
   */
  async getElement(elementId) {
    try {
      if (!this.tspmInstance) {
        throw new Error('TSPM no inicializado');
      }
      
      return await this.tspmInstance.getElement(elementId);
    } catch (error) {
      console.error(`Error obteniendo elemento ${elementId}:`, error);
      throw error;
    }
  }

  /**
   * Actualiza un elemento en el SPM
   * @param {string} elementId - ID del elemento
   * @param {Object} data - Datos a actualizar
   * @returns {Promise<Object>} Resultado de la actualización
   */
  async updateElement(elementId, data) {
    try {
      if (!this.tspmInstance) {
        throw new Error('TSPM no inicializado');
      }
      
      return await this.tspmInstance.updateElement(elementId, data);
    } catch (error) {
      console.error(`Error actualizando elemento ${elementId}:`, error);
      throw error;
    }
  }

  /**
   * Crea un nuevo elemento en el SPM
   * @param {Object} data - Datos del nuevo elemento
   * @returns {Promise<Object>} Resultado de la creación
   */
  async createElement(data) {
    try {
      if (!this.tspmInstance) {
        throw new Error('TSPM no inicializado');
      }
      
      return await this.tspmInstance.createElement(data);
    } catch (error) {
      console.error('Error creando elemento:', error);
      throw error;
    }
  }

  /**
   * Elimina un elemento del SPM
   * @param {string} elementId - ID del elemento
   * @returns {Promise<Object>} Resultado de la eliminación
   */
  async deleteElement(elementId) {
    try {
      if (!this.tspmInstance) {
        throw new Error('TSPM no inicializado');
      }
      
      return await this.tspmInstance.deleteElement(elementId);
    } catch (error) {
      console.error(`Error eliminando elemento ${elementId}:`, error);
      throw error;
    }
  }

  /**
   * Busca elementos en el SPM
   * @param {Object} query - Criterios de búsqueda
   * @returns {Promise<Array>} Lista de elementos encontrados
   */
  async findElements(query) {
    try {
      if (!this.tspmInstance) {
        throw new Error('TSPM no inicializado');
      }
      
      return await this.tspmInstance.findElements(query);
    } catch (error) {
      console.error('Error buscando elementos:', error);
      throw error;
    }
  }
}

module.exports = { TSPMAdapter };