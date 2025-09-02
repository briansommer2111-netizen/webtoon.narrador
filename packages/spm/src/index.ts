// src/index.ts
// Punto de entrada principal del Sistema de Persistencia de Memoria (SPM)

import path from 'path';
import { initializeDatabase } from './config/database';
import { ChronologicalDatabaseModule } from './modules/chronological-database';
import { MultimediaStorageModule } from './modules/multimedia-storage';
import { BusinessLogicModule } from './modules/business-logic';

class SPMModule {
  private dbModule: ChronologicalDatabaseModule | null = null;
  private mediaModule: MultimediaStorageModule | null = null;
  private businessModule: BusinessLogicModule | null = null;
  private isInitialized: boolean = false;

  constructor() {
    this.dbModule = null;
    this.mediaModule = null;
    this.businessModule = null;
    this.isInitialized = false;
  }

  /**
   * Inicializa el módulo SPM completo
   * @returns Promise<boolean> Indica si la inicialización fue exitosa
   */
  async initialize(): Promise<boolean> {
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
    } catch (error: any) {
      console.error('Error initializing SPM Module:', error);
      throw error;
    }
  }

  /**
   * Obtiene la instancia del módulo de lógica de negocio
   * @returns BusinessLogicModule El módulo de lógica de negocio
   */
  getBusinessModule(): BusinessLogicModule {
    if (!this.isInitialized) {
      throw new Error('SPM Module not initialized. Call initialize() first.');
    }
    return this.businessModule!;
  }

  /**
   * Cierra todas las conexiones y recursos del módulo
   */
  async shutdown(): Promise<void> {
    try {
      if (this.dbModule) {
        await this.dbModule.close();
      }
      if (this.mediaModule) {
        await this.mediaModule.close();
      }
      console.log('SPM Module shutdown completed');
    } catch (error: any) {
      console.error('Error during SPM Module shutdown:', error);
      throw error;
    }
  }
}

export { SPMModule };