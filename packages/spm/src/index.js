// src/index.js
// Punto de entrada principal del Sistema de Persistencia de Memoria (SPM)

const path = require('path');
const { initializeDatabase } = require('./config/database');
const { ChronologicalDatabaseModule } = require('./modules/chronological-database');
const { MultimediaStorageModule } = require('./modules/multimedia-storage');
const { BusinessLogicModule } = require('./modules/business-logic');

class SPMModule {
  constructor() {
    this.dbModule = null;
    this.mediaModule = null;
    this.businessModule = null;
    this.isInitialized = false;
  }

  /**
   * Inicializa el módulo SPM completo
   * @returns {Promise<boolean>} Indica si la inicialización fue exitosa
   */
  async initialize() {
    try {
      // Inicializar la base de datos
      await initializeDatabase();
      
      // Inicializar submódulos
      this.dbModule = new ChronologicalDatabaseModule();
      await this.dbModule.initialize();
      
      this.mediaModule = new MultimediaStorageModule();
      await this.mediaModule.initialize();
      
      this.businessModule = new BusinessLogicModule(this.dbModule, this.mediaModule);
      await this.businessModule.initialize();
      
      this.isInitialized = true;
      console.log('SPM Module initialized successfully');
      return true;
    } catch (error) {
      console.error('Error initializing SPM Module:', error);
      throw error;
    }
  }

  /**
   * Obtiene la instancia del módulo de lógica de negocio
   * @returns {BusinessLogicModule} El módulo de lógica de negocio
   */
  getBusinessModule() {
    if (!this.isInitialized) {
      throw new Error('SPM Module not initialized. Call initialize() first.');
    }
    return this.businessModule;
  }

  /**
   * Cierra todas las conexiones y recursos del módulo
   */
  async shutdown() {
    try {
      if (this.dbModule) {
        await this.dbModule.close();
      }
      if (this.mediaModule) {
        await this.mediaModule.close();
      }
      console.log('SPM Module shutdown completed');
    } catch (error) {
      console.error('Error during SPM Module shutdown:', error);
      throw error;
    }
  }
}

module.exports = { SPMModule };