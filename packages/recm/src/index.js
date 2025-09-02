// src/index.js
// Punto de entrada principal del módulo RECM (Reensamblador y Editor de Contenido Multimedia)

const { VideoEditor } = require('./editors/video-editor');
const { AudioEditor } = require('./editors/audio-editor');
const { ImageEditor } = require('./editors/image-editor');
const { MetadataEditor } = require('./editors/metadata-editor');
const { TSPMAdapter } = require('./services/tspm-adapter');
const { VersionManager } = require('./services/version-manager');

class RECMModule {
  constructor() {
    this.spmAdapter = null;
    this.versionManager = null;
    this.videoEditor = null;
    this.audioEditor = null;
    this.imageEditor = null;
    this.metadataEditor = null;
  }

  /**
   * Inicializa el módulo RECM
   * @param {Object} config - Configuración del módulo
   */
  async initialize(config = {}) {
    try {
      console.log('Inicializando módulo RECM (Reensamblador y Editor de Contenido Multimedia)...');
      
      // Inicializar adaptadores y servicios
      this.spmAdapter = new TSPMAdapter(config.spmConfig);
      this.versionManager = new VersionManager(this.spmAdapter, config.versionConfig);
      
      // Inicializar editores
      this.videoEditor = new VideoEditor(this.spmAdapter, this.versionManager, config.videoConfig);
      this.audioEditor = new AudioEditor(this.spmAdapter, this.versionManager, config.audioConfig);
      this.imageEditor = new ImageEditor(this.spmAdapter, this.versionManager, config.imageConfig);
      this.metadataEditor = new MetadataEditor(this.spmAdapter, this.versionManager, config.metadataConfig);
      
      // Inicializar conexiones
      await this.spmAdapter.initialize();
      await this.versionManager.initialize();
      await this.videoEditor.initialize();
      await this.audioEditor.initialize();
      await this.imageEditor.initialize();
      await this.metadataEditor.initialize();
      
      console.log('Módulo RECM inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando módulo RECM:', error);
      throw error;
    }
  }

  /**
   * Cierra las conexiones y recursos del módulo
   */
  async close() {
    try {
      console.log('Cerrando módulo RECM...');
      
      if (this.metadataEditor) {
        await this.metadataEditor.close();
      }
      
      if (this.imageEditor) {
        await this.imageEditor.close();
      }
      
      if (this.audioEditor) {
        await this.audioEditor.close();
      }
      
      if (this.videoEditor) {
        await this.videoEditor.close();
      }
      
      if (this.versionManager) {
        await this.versionManager.close();
      }
      
      if (this.spmAdapter) {
        await this.spmAdapter.close();
      }
      
      console.log('Módulo RECM cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando módulo RECM:', error);
      throw error;
    }
  }

  // Getters para acceder a los componentes
  getVideoEditor() {
    return this.videoEditor;
  }

  getAudioEditor() {
    return this.audioEditor;
  }

  getImageEditor() {
    return this.imageEditor;
  }

  getMetadataEditor() {
    return this.metadataEditor;
  }

  getSPMAdapter() {
    return this.spmAdapter;
  }

  getVersionManager() {
    return this.versionManager;
  }
}

module.exports = { RECMModule };