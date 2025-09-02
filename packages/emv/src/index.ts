// src/index.ts
// Punto de entrada principal del módulo EmV (Ensamblador de Videos)

import { VideoAssembler } from './core/video-assembler';
import { TSPM } from '@webtoon-narrador/tspm';
import { FFmpegProcessor } from './services/ffmpeg-processor';
import { ImageEnhancer } from './services/image-enhancer';

interface EmVConfig {
  ffmpegConfig?: any;
  enhancerConfig?: any;
  enableImageEnhancement?: boolean;
}

class EmVModule {
  private tspm: TSPM | null = null;
  private ffmpegProcessor: FFmpegProcessor | null = null;
  private imageEnhancer: ImageEnhancer | null = null;
  private videoAssembler: VideoAssembler | null = null;
  private isInitialized: boolean = false;

  constructor() {
    this.tspm = null;
    this.ffmpegProcessor = null;
    this.imageEnhancer = null;
    this.videoAssembler = null;
    this.isInitialized = false;
  }

  /**
   * Inicializa el módulo EmV
   * @param config - Configuración del módulo
   */
  async initialize(config: EmVConfig = {}): Promise<void> {
    try {
      console.log('Inicializando módulo EmV (Ensamblador de Videos)...');
      
      // Validar configuración
      if (typeof config !== 'object') {
        throw new Error('La configuración debe ser un objeto');
      }
      
      // Initialize TSPM
      this.tspm = new TSPM();
      await this.tspm.initialize();
      
      // Inicializar adaptadores y servicios
      this.ffmpegProcessor = new FFmpegProcessor(config.ffmpegConfig);
      this.imageEnhancer = new ImageEnhancer(config.enhancerConfig);
      this.videoAssembler = new VideoAssembler(
        this.tspm,
        this.ffmpegProcessor,
        this.imageEnhancer
      );
      
      // Inicializar conexiones
      await this.ffmpegProcessor.initialize();
      
      if (config.enableImageEnhancement) {
        await this.imageEnhancer.initialize();
      }
      
      this.isInitialized = true;
      console.log('Módulo EmV inicializado correctamente');
    } catch (error: any) {
      console.error('Error inicializando módulo EmV:', error);
      throw error;
    }
  }

  /**
   * Cierra las conexiones y recursos del módulo
   */
  async close(): Promise<void> {
    try {
      console.log('Cerrando módulo EmV...');
      
      // Close TSPM connection
      if (this.tspm) {
        await this.tspm.close();
      }
      
      if (this.ffmpegProcessor) {
        await this.ffmpegProcessor.close();
      }
      
      if (this.imageEnhancer) {
        await this.imageEnhancer.close();
      }
      
      this.isInitialized = false;
      console.log('Módulo EmV cerrado correctamente');
    } catch (error: any) {
      console.error('Error cerrando módulo EmV:', error);
      throw error;
    }
  }

  /**
   * Procesa una escena para crear un video con audio sincronizado
   * @param sceneId - ID de la escena
   * @param options - Opciones de procesamiento
   * @returns Promise<Object> Resultado del procesamiento
   */
  async processScene(sceneId: string, options: any = {}): Promise<any> {
    try {
      // Validar que el módulo esté inicializado
      if (!this.isInitialized) {
        throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
      }
      
      // Validar parámetros
      if (!sceneId) {
        throw new Error('El ID de la escena es requerido');
      }
      
      if (typeof options !== 'object') {
        throw new Error('Las opciones deben ser un objeto');
      }
      
      return await this.videoAssembler!.processScene(sceneId, options);
    } catch (error: any) {
      console.error(`Error procesando escena ${sceneId}:`, error);
      throw error;
    }
  }

  /**
   * Crea un video de capítulo completo a partir de videos de escenas
   * @param chapterId - ID del capítulo
   * @param sceneIds - IDs de las escenas
   * @param options - Opciones de procesamiento
   * @returns Promise<Object> Resultado del procesamiento
   */
  async createChapterVideo(chapterId: string, sceneIds: string[], options: any = {}): Promise<any> {
    try {
      // Validar que el módulo esté inicializado
      if (!this.isInitialized) {
        throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
      }
      
      // Validar parámetros
      if (!chapterId) {
        throw new Error('El ID del capítulo es requerido');
      }
      
      if (!sceneIds || !Array.isArray(sceneIds)) {
        throw new Error('Se requiere una lista de IDs de escenas');
      }
      
      if (typeof options !== 'object') {
        throw new Error('Las opciones deben ser un objeto');
      }
      
      return await this.videoAssembler!.createChapterVideo(chapterId, sceneIds, options);
    } catch (error: any) {
      console.error(`Error creando video de capítulo ${chapterId}:`, error);
      throw error;
    }
  }

  /**
   * Mejora una imagen usando IA ligera
   * @param imageBuffer - Buffer de la imagen
   * @param options - Opciones de mejora
   * @returns Promise<Buffer> Imagen mejorada
   */
  async enhanceImage(imageBuffer: Buffer, options: any = {}): Promise<Buffer> {
    try {
      // Validar que el módulo esté inicializado
      if (!this.isInitialized) {
        throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
      }
      
      // Validar parámetros
      if (!imageBuffer || !Buffer.isBuffer(imageBuffer)) {
        throw new Error('Se requiere un buffer de imagen válido');
      }
      
      if (typeof options !== 'object') {
        throw new Error('Las opciones deben ser un objeto');
      }
      
      return await this.imageEnhancer!.enhanceImage(imageBuffer, options);
    } catch (error: any) {
      console.error('Error mejorando imagen:', error);
      throw error;
    }
  }

  /**
   * Convierte imágenes a video
   * @param imagePaths - Rutas de las imágenes
   * @param outputPath - Ruta del video de salida
   * @param options - Opciones de conversión
   * @returns Promise<string> Ruta del video creado
   */
  async convertImagesToVideo(imagePaths: string[], outputPath: string, options: any = {}): Promise<string> {
    try {
      // Validar que el módulo esté inicializado
      if (!this.isInitialized) {
        throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
      }
      
      // Validar parámetros
      if (!imagePaths || !Array.isArray(imagePaths)) {
        throw new Error('Se requiere una lista de rutas de imágenes');
      }
      
      if (!outputPath) {
        throw new Error('Se requiere una ruta de salida para el video');
      }
      
      if (typeof options !== 'object') {
        throw new Error('Las opciones deben ser un objeto');
      }
      
      return await this.ffmpegProcessor!.convertImagesToVideo(imagePaths, outputPath, options);
    } catch (error: any) {
      console.error('Error convirtiendo imágenes a video:', error);
      throw error;
    }
  }

  /**
   * Concatena videos
   * @param videoPaths - Rutas de los videos
   * @param outputPath - Ruta del video de salida
   * @returns Promise<string> Ruta del video concatenado
   */
  async concatenateVideos(videoPaths: string[], outputPath: string): Promise<string> {
    try {
      // Validar que el módulo esté inicializado
      if (!this.isInitialized) {
        throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
      }
      
      // Validar parámetros
      if (!videoPaths || !Array.isArray(videoPaths)) {
        throw new Error('Se requiere una lista de rutas de videos');
      }
      
      if (!outputPath) {
        throw new Error('Se requiere una ruta de salida para el video');
      }
      
      return await this.ffmpegProcessor!.concatenateVideos(videoPaths, outputPath);
    } catch (error: any) {
      console.error('Error concatenando videos:', error);
      throw error;
    }
  }

  /**
   * Procesa múltiples escenas en paralelo
   * @param sceneIds - IDs de las escenas
   * @param options - Opciones de procesamiento
   * @returns Promise<Array> Resultados del procesamiento
   */
  async processScenesParallel(sceneIds: string[], options: any = {}): Promise<any[]> {
    try {
      // Validar que el módulo esté inicializado
      if (!this.isInitialized) {
        throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
      }
      
      // Validar parámetros
      if (!sceneIds || !Array.isArray(sceneIds)) {
        throw new Error('Se requiere una lista de IDs de escenas');
      }
      
      if (typeof options !== 'object') {
        throw new Error('Las opciones deben ser un objeto');
      }
      
      return await this.videoAssembler!.processScenesParallel(sceneIds, options);
    } catch (error: any) {
      console.error('Error procesando escenas en paralelo:', error);
      throw error;
    }
  }

  // Getters para acceder a los componentes
  getVideoAssembler(): VideoAssembler {
    if (!this.isInitialized) {
      throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
    }
    return this.videoAssembler!;
  }

  getSPMAdapter(): TSPM {
    if (!this.isInitialized) {
      throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
    }
    return this.tspm!;
  }

  getFFmpegProcessor(): FFmpegProcessor {
    if (!this.isInitialized) {
      throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
    }
    return this.ffmpegProcessor!;
  }

  getImageEnhancer(): ImageEnhancer {
    if (!this.isInitialized) {
      throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
    }
    return this.imageEnhancer!;
  }
  
  /**
   * Verifica si el módulo está inicializado
   * @returns boolean Estado de inicialización
   */
  isModuleInitialized(): boolean {
    return this.isInitialized;
  }
}

export { EmVModule };