// src/index.js
// Punto de entrada principal del módulo GCM (Gestión de Contenido Multimedia)

const { ContentManager } = require('./core/content-manager');
const { TSPM } = require('@webtoon-narrador/tspm');
const { DriveService } = require('./services/drive-service');
const { PromptGenerator } = require('./core/prompt-generator');
const { FileManager } = require('./core/file-manager');

class GCMModule {
  constructor() {
    this.spmAdapter = null;
    this.driveService = null;
    this.promptGenerator = null;
    this.contentManager = null;
    this.fileManager = null;
  }

  /**
   * Inicializa el módulo GCM
   * @param {Object} config - Configuración del módulo
   */
  async initialize(config = {}) {
    try {
      console.log('Inicializando módulo GCM...');
      
      // Inicializar adaptadores y servicios
      this.spmAdapter = new TSPM(config.spmConfig);
      this.driveService = new DriveService(config.driveConfig);
      this.promptGenerator = new PromptGenerator();
      this.fileManager = new FileManager();
      this.contentManager = new ContentManager(
        this.spmAdapter,
        this.driveService,
        this.promptGenerator,
        this.fileManager
      );
      
      // Inicializar conexiones
      await this.spmAdapter.initialize();
      
      if (config.enableDriveIntegration) {
        await this.driveService.initialize();
      }
      
      console.log('Módulo GCM inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando módulo GCM:', error);
      throw error;
    }
  }

  /**
   * Cierra las conexiones y recursos del módulo
   */
  async close() {
    try {
      console.log('Cerrando módulo GCM...');
      
      if (this.spmAdapter) {
        await this.spmAdapter.close();
      }
      
      if (this.driveService) {
        await this.driveService.close();
      }
      
      console.log('Módulo GCM cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando módulo GCM:', error);
      throw error;
    }
  }

  /**
   * Genera prompts para contenido multimedia
   * @param {string} sceneId - ID de la escena
   * @param {string} contentType - Tipo de contenido (tts, image)
   * @returns {Promise<Object>} Prompts generados
   */
  async generatePrompts(sceneId, contentType) {
    try {
      return await this.contentManager.generatePrompts(sceneId, contentType);
    } catch (error) {
      console.error('Error generando prompts:', error);
      throw error;
    }
  }

  /**
   * Procesa la carga manual de archivos
   * @param {Buffer} fileBuffer - Buffer del archivo
   * @param {string} sceneId - ID de la escena
   * @param {string} contentType - Tipo de contenido
   * @param {Object} metadata - Metadatos adicionales
   * @returns {Promise<Object>} Resultado del procesamiento
   */
  async processManualUpload(fileBuffer, sceneId, contentType, metadata = {}) {
    try {
      return await this.contentManager.processManualUpload(fileBuffer, sceneId, contentType, metadata);
    } catch (error) {
      console.error('Error procesando carga manual:', error);
      throw error;
    }
  }

  /**
   * Envía una solicitud automática
   * @param {string} sceneId - ID de la escena
   * @param {string} contentType - Tipo de contenido
   * @returns {Promise<Object>} Resultado del envío
   */
  async sendAutomaticRequest(sceneId, contentType) {
    try {
      return await this.contentManager.sendAutomaticRequest(sceneId, contentType);
    } catch (error) {
      console.error('Error enviando solicitud automática:', error);
      throw error;
    }
  }

  /**
   * Verifica los resultados procesados
   * @returns {Promise<Array>} Lista de resultados procesados
   */
  async checkProcessedResults() {
    try {
      return await this.contentManager.checkProcessedResults();
    } catch (error) {
      console.error('Error verificando resultados procesados:', error);
      throw error;
    }
  }

  /**
   * Almacena contenido en SPM
   * @param {Object} fileData - Datos del archivo
   * @param {Object} sceneContext - Contexto de la escena
   * @returns {Promise<Object>} Resultado del almacenamiento
   */
  async storeInSPM(fileData, sceneContext) {
    try {
      return await this.contentManager.storeInSPM(fileData, sceneContext);
    } catch (error) {
      console.error('Error almacenando en SPM:', error);
      throw error;
    }
  }

  // Getters para acceder a los componentes
  getContentManager() {
    return this.contentManager;
  }

  getSPMAdapter() {
    return this.spmAdapter;
  }

  getDriveService() {
    return this.driveService;
  }

  getPromptGenerator() {
    return this.promptGenerator;
  }

  getFileManager() {
    return this.fileManager;
  }
}

module.exports = { GCMModule };