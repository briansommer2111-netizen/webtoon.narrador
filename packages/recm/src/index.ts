// src/index.ts
// Punto de entrada principal del módulo RECM (Reensamblador y Editor de Contenido Multimedia)

import { VideoEditor } from './editors/video-editor';
import { AudioEditor } from './editors/audio-editor';
import { ImageEditor } from './editors/image-editor';
import { MetadataEditor } from './editors/metadata-editor';
import { TSPMAdapter } from './services/tspm-adapter';
import { VersionManager } from './services/version-manager';

interface RECMConfig {
  spmConfig?: any;
  versionConfig?: any;
  videoConfig?: any;
  audioConfig?: any;
  imageConfig?: any;
  metadataConfig?: any;
}

class RECMModule {
  private spmAdapter: TSPMAdapter | null = null;
  private versionManager: VersionManager | null = null;
  private videoEditor: VideoEditor | null = null;
  private audioEditor: AudioEditor | null = null;
  private imageEditor: ImageEditor | null = null;
  private metadataEditor: MetadataEditor | null = null;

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
   * @param config - Configuración del módulo
   */
  async initialize(config: RECMConfig = {}): Promise<void> {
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
    } catch (error: any) {
      console.error('Error inicializando módulo RECM:', error);
      throw error;
    }
  }

  /**
   * Cierra las conexiones y recursos del módulo
   */
  async close(): Promise<void> {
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
    } catch (error: any) {
      console.error('Error cerrando módulo RECM:', error);
      throw error;
    }
  }

  // Getters para acceder a los componentes
  getVideoEditor(): VideoEditor {
    return this.videoEditor!;
  }

  getAudioEditor(): AudioEditor {
    return this.audioEditor!;
  }

  getImageEditor(): ImageEditor {
    return this.imageEditor!;
  }

  getMetadataEditor(): MetadataEditor {
    return this.metadataEditor!;
  }

  getSPMAdapter(): TSPMAdapter {
    return this.spmAdapter!;
  }

  getVersionManager(): VersionManager {
    return this.versionManager!;
  }
}

export { RECMModule };