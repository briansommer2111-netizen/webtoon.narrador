// src/index.ts
// Punto de entrada principal del módulo GCM (Gestión de Contenido Multimedia)

import { ContentManager } from './core/content-manager';
import { TSPM } from '@webtoon-narrador/tspm';
import { DriveService } from './services/drive-service';
import { PromptGenerator } from './core/prompt-generator';
import { FileManager } from './core/file-manager';

interface GCMConfig {
  spmConfig?: any;
  driveConfig?: any;
  enableDriveIntegration?: boolean;
}

class GCMModule {
  private spmAdapter: TSPM | null = null;
  private driveService: DriveService | null = null;
  private promptGenerator: PromptGenerator | null = null;
  private contentManager: ContentManager | null = null;
  private fileManager: FileManager | null = null;

  constructor() {
    this.spmAdapter = null;
    this.driveService = null;
    this.promptGenerator = null;
    this.contentManager = null;
    this.fileManager = null;
  }

  /**
   * Inicializa el módulo GCM
   * @param config - Configuración del módulo
   */
  async initialize(config: GCMConfig = {}): Promise<void> {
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
    } catch (error: any) {
      console.error('Error inicializando módulo GCM:', error);
      throw error;
    }
  }

  /**
   * Cierra las conexiones y recursos del módulo
   */
  async close(): Promise<void> {
    try {
      console.log('Cerrando módulo GCM...');
      
      if (this.spmAdapter) {
        await this.spmAdapter.close();
      }
      
      if (this.driveService) {
        await this.driveService.close();
      }
      
      console.log('Módulo GCM cerrado correctamente');
    } catch (error: any) {
      console.error('Error cerrando módulo GCM:', error);
      throw error;
    }
  }

  /**
   * Genera prompts para contenido multimedia
   * @param sceneId - ID de la escena
   * @param contentType - Tipo de contenido (tts, image)
   * @returns Promise<Object> Prompts generados
   */
  async generatePrompts(sceneId: string, contentType: string): Promise<any> {
    try {
      return await this.contentManager!.generatePrompts(sceneId, contentType);
    } catch (error: any) {
      console.error('Error generando prompts:', error);
      throw error;
    }
  }

  /**
   * Procesa la carga manual de archivos
   * @param fileBuffer - Buffer del archivo
   * @param sceneId - ID de la escena
   * @param contentType - Tipo de contenido
   * @param metadata - Metadatos adicionales
   * @returns Promise<Object> Resultado del procesamiento
   */
  async processManualUpload(fileBuffer: Buffer, sceneId: string, contentType: string, metadata: any = {}): Promise<any> {
    try {
      return await this.contentManager!.processManualUpload(fileBuffer, sceneId, contentType, metadata);
    } catch (error: any) {
      console.error('Error procesando carga manual:', error);
      throw error;
    }
  }

  /**
   * Envía una solicitud automática
   * @param sceneId - ID de la escena
   * @param contentType - Tipo de contenido
   * @returns Promise<Object> Resultado del envío
   */
  async sendAutomaticRequest(sceneId: string, contentType: string): Promise<any> {
    try {
      return await this.contentManager!.sendAutomaticRequest(sceneId, contentType);
    } catch (error: any) {
      console.error('Error enviando solicitud automática:', error);
      throw error;
    }
  }

  /**
   * Verifica los resultados procesados
   * @returns Promise<Array> Lista de resultados procesados
   */
  async checkProcessedResults(): Promise<any[]> {
    try {
      return await this.contentManager!.checkProcessedResults();
    } catch (error: any) {
      console.error('Error verificando resultados procesados:', error);
      throw error;
    }
  }

  /**
   * Almacena contenido en SPM
   * @param fileData - Datos del archivo
   * @param sceneContext - Contexto de la escena
   * @returns Promise<Object> Resultado del almacenamiento
   */
  async storeInSPM(fileData: any, sceneContext: any): Promise<any> {
    try {
      return await this.contentManager!.storeInSPM(fileData, sceneContext);
    } catch (error: any) {
      console.error('Error almacenando en SPM:', error);
      throw error;
    }
  }

  // Getters para acceder a los componentes
  getContentManager(): ContentManager {
    return this.contentManager!;
  }

  getSPMAdapter(): TSPM {
    return this.spmAdapter!;
  }

  getDriveService(): DriveService {
    return this.driveService!;
  }

  getPromptGenerator(): PromptGenerator {
    return this.promptGenerator!;
  }

  getFileManager(): FileManager {
    return this.fileManager!;
  }
}

export { GCMModule };