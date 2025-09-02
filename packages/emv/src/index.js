// src/index.js
// Punto de entrada principal del módulo EmV (Ensamblador de Videos)

const { VideoAssembler } = require('./core/video-assembler');
const { TSPM } = require('@webtoon-narrador/tspm');
const { FFmpegProcessor } = require('./services/ffmpeg-processor');
const { ImageEnhancer } = require('./services/image-enhancer');

class EmVModule {
  constructor() {
    this.tspm = null; // Changed from spmAdapter to tspm
    this.ffmpegProcessor = null;
    this.imageEnhancer = null;
    this.videoAssembler = null;
    this.isInitialized = false;
  }

  /**
   * Inicializa el módulo EmV
   * @param {Object} config - Configuración del módulo
   */
  async initialize(config = {}) {
    try {
      console.log('Inicializando módulo EmV (Ensamblador de Videos)...');
      
      // Validar configuración
      if (typeof config !== 'object') {
        throw new Error('La configuración debe ser un objeto');
      }
      
      // Initialize TSPM
      this.tspm = new TSPM(); // Create TSPM instance
      await this.tspm.initialize(); // Initialize TSPM
      
      // Inicializar adaptadores y servicios
      this.ffmpegProcessor = new FFmpegProcessor(config.ffmpegConfig);
      this.imageEnhancer = new ImageEnhancer(config.enhancerConfig);
      this.videoAssembler = new VideoAssembler(
        this.tspm, // Use TSPM instead of SPMAdapter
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
    } catch (error) {
      console.error('Error inicializando módulo EmV:', error);
      throw error;
    }
  }

  /**
   * Cierra las conexiones y recursos del módulo
   */
  async close() {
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
    } catch (error) {
      console.error('Error cerrando módulo EmV:', error);
      throw error;
    }
  }

  /**
   * Procesa una escena para crear un video con audio sincronizado
   * @param {string} sceneId - ID de la escena
   * @param {Object} options - Opciones de procesamiento
   * @returns {Promise<Object>} Resultado del procesamiento
   */
  async processScene(sceneId, options = {}) {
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
      
      return await this.videoAssembler.processScene(sceneId, options);
    } catch (error) {
      console.error(`Error procesando escena ${sceneId}:`, error);
      throw error;
    }
  }

  /**
   * Crea un video de capítulo completo a partir de videos de escenas
   * @param {string} chapterId - ID del capítulo
   * @param {Array} sceneIds - IDs de las escenas
   * @param {Object} options - Opciones de procesamiento
   * @returns {Promise<Object>} Resultado del procesamiento
   */
  async createChapterVideo(chapterId, sceneIds, options = {}) {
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
      
      return await this.videoAssembler.createChapterVideo(chapterId, sceneIds, options);
    } catch (error) {
      console.error(`Error creando video de capítulo ${chapterId}:`, error);
      throw error;
    }
  }

  /**
   * Mejora una imagen usando IA ligera
   * @param {Buffer} imageBuffer - Buffer de la imagen
   * @param {Object} options - Opciones de mejora
   * @returns {Promise<Buffer>} Imagen mejorada
   */
  async enhanceImage(imageBuffer, options = {}) {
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
      
      return await this.imageEnhancer.enhanceImage(imageBuffer, options);
    } catch (error) {
      console.error('Error mejorando imagen:', error);
      throw error;
    }
  }

  /**
   * Convierte imágenes a video
   * @param {Array} imagePaths - Rutas de las imágenes
   * @param {string} outputPath - Ruta del video de salida
   * @param {Object} options - Opciones de conversión
   * @returns {Promise<string>} Ruta del video creado
   */
  async convertImagesToVideo(imagePaths, outputPath, options = {}) {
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
      
      return await this.ffmpegProcessor.convertImagesToVideo(imagePaths, outputPath, options);
    } catch (error) {
      console.error('Error convirtiendo imágenes a video:', error);
      throw error;
    }
  }

  /**
   * Concatena videos
   * @param {Array} videoPaths - Rutas de los videos
   * @param {string} outputPath - Ruta del video de salida
   * @returns {Promise<string>} Ruta del video concatenado
   */
  async concatenateVideos(videoPaths, outputPath) {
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
      
      return await this.ffmpegProcessor.concatenateVideos(videoPaths, outputPath);
    } catch (error) {
      console.error('Error concatenando videos:', error);
      throw error;
    }
  }

  /**
   * Procesa múltiples escenas en paralelo
   * @param {Array} sceneIds - IDs de las escenas
   * @param {Object} options - Opciones de procesamiento
   * @returns {Promise<Array>} Resultados del procesamiento
   */
  async processScenesParallel(sceneIds, options = {}) {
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
      
      return await this.videoAssembler.processScenesParallel(sceneIds, options);
    } catch (error) {
      console.error('Error procesando escenas en paralelo:', error);
      throw error;
    }
  }

  // Getters para acceder a los componentes
  getVideoAssembler() {
    if (!this.isInitialized) {
      throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
    }
    return this.videoAssembler;
  }

  getSPMAdapter() {
    if (!this.isInitialized) {
      throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
    }
    return this.tspm; // Changed to return TSPM instance
  }

  getFFmpegProcessor() {
    if (!this.isInitialized) {
      throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
    }
    return this.ffmpegProcessor;
  }

  getImageEnhancer() {
    if (!this.isInitialized) {
      throw new Error('El módulo EmV no está inicializado. Llame a initialize() primero.');
    }
    return this.imageEnhancer;
  }
  
  /**
   * Verifica si el módulo está inicializado
   * @returns {boolean} Estado de inicialización
   */
  isModuleInitialized() {
    return this.isInitialized;
  }
}

module.exports = { EmVModule };