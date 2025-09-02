// src/core/video-assembler.js
// Ensamblador de videos principal del módulo EmV

const path = require('path');
const fs = require('fs-extra');
const { v4: uuidv4 } = require('uuid');
const ValidationUtils = require('../utils/validation-utils');

class VideoAssembler {
  constructor(spmAdapter, ffmpegProcessor, imageEnhancer) {
    this.spmAdapter = spmAdapter;
    this.ffmpegProcessor = ffmpegProcessor;
    this.imageEnhancer = imageEnhancer;
    
    // Directorio temporal para procesamiento
    this.tempDir = path.join(process.cwd(), 'temp', 'emv');
  }

  /**
   * Procesa una escena para crear un video con audio sincronizado
   * @param {string} sceneId - ID de la escena
   * @param {Object} options - Opciones de procesamiento
   * @returns {Promise<Object>} Resultado del procesamiento
   */
  async processScene(sceneId, options = {}) {
    try {
      console.log(`Procesando escena ${sceneId} para crear video`);
      
      // Validar parámetros usando utilidades de validación
      if (!ValidationUtils.isValidUUID(sceneId)) {
        throw new Error('El ID de la escena debe ser un UUID válido');
      }
      
      // Obtener datos de la escena desde SPM
      const sceneData = await this.spmAdapter.getSceneData(sceneId);
      if (!sceneData) {
        throw new Error(`No se encontraron datos para la escena ${sceneId}`);
      }
      
      const sceneImages = await this.spmAdapter.getSceneImages(sceneId);
      if (!sceneImages || sceneImages.length === 0) {
        throw new Error(`No se encontraron imágenes para la escena ${sceneId}`);
      }
      
      const sceneAudio = await this.spmAdapter.getSceneAudio(sceneId);
      if (!sceneAudio) {
        throw new Error(`No se encontró audio para la escena ${sceneId}`);
      }
      
      // Verificar que los archivos existen
      for (const imagePath of sceneImages) {
        if (!await fs.pathExists(imagePath)) {
          throw new Error(`No se encontró el archivo de imagen: ${imagePath}`);
        }
      }
      
      if (!await fs.pathExists(sceneAudio)) {
        throw new Error(`No se encontró el archivo de audio: ${sceneAudio}`);
      }
      
      // Crear directorio temporal para esta escena
      const sceneTempDir = path.join(this.tempDir, `scene_${sceneId}_${Date.now()}`);
      await fs.ensureDir(sceneTempDir);
      
      try {
        // 1. Mejorar imágenes si está habilitado
        let enhancedImages = sceneImages;
        if (this.imageEnhancer.isReady() && options.enhanceImages !== false) {
          console.log('Mejorando imágenes de la escena');
          enhancedImages = await this._enhanceSceneImages(sceneImages, sceneTempDir, options);
        }
        
        // 2. Convertir imágenes a video
        console.log('Convirtiendo imágenes a video');
        const sceneVideoPath = path.join(sceneTempDir, `scene_${sceneId}_raw.mp4`);
        const duration = sceneData.metadata?.estimatedDuration || 30;
        
        await this.ffmpegProcessor.convertImagesToVideo(
          enhancedImages,
          sceneVideoPath,
          { duration, ...options.videoOptions }
        );
        
        // 3. Añadir audio al video
        console.log('Añadiendo audio al video de la escena');
        const finalVideoPath = path.join(sceneTempDir, `scene_${sceneId}_final.mp4`);
        
        await this.ffmpegProcessor.addAudioToVideo(
          sceneVideoPath,
          sceneAudio,
          finalVideoPath,
          options.audioOptions
        );
        
        // 4. Almacenar video en SPM
        console.log('Almacenando video de escena en SPM');
        const videoData = {
          scene_id: sceneId,
          chapter_id: sceneData.chapter_id,
          project_id: sceneData.project_id,
          duration: duration,
          resolution: options.videoOptions?.width ? 
            `${options.videoOptions.width}x${options.videoOptions.height}` : '1920x1080',
          created_at: new Date().toISOString()
        };
        
        const storageResult = await this.spmAdapter.storeVideo(videoData, finalVideoPath);
        
        return {
          success: true,
          scene_id: sceneId,
          video_path: finalVideoPath,
          storage_result: storageResult,
          duration: duration,
          processed_at: new Date().toISOString()
        };
      } finally {
        // 5. Limpiar archivos temporales (siempre se ejecuta, incluso si hay error)
        try {
          await fs.remove(sceneTempDir);
          console.log(`Directorio temporal ${sceneTempDir} limpiado`);
        } catch (cleanupError) {
          console.warn(`Error limpiando directorio temporal ${sceneTempDir}:`, cleanupError.message);
        }
      }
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
      console.log(`Creando video de capítulo ${chapterId} con ${sceneIds.length} escenas`);
      
      // Validar parámetros usando utilidades de validación
      if (!ValidationUtils.isValidUUID(chapterId)) {
        throw new Error('El ID del capítulo debe ser un UUID válido');
      }
      
      const sceneIdsValidation = ValidationUtils.validateSceneIds(sceneIds);
      if (!sceneIdsValidation.isValid) {
        throw new Error(`IDs de escenas inválidos: ${sceneIdsValidation.errors.join(', ')}`);
      }
      
      // Crear directorio temporal para este capítulo
      const chapterTempDir = path.join(this.tempDir, `chapter_${chapterId}_${Date.now()}`);
      await fs.ensureDir(chapterTempDir);
      
      // 1. Obtener videos de escenas desde SPM
      console.log('Obteniendo videos de escenas desde SPM');
      const sceneVideos = await this.spmAdapter.getSceneVideos(sceneIds);
      
      if (!sceneVideos || sceneVideos.length === 0) {
        throw new Error(`No se encontraron videos para las escenas especificadas`);
      }
      
      // Verificar que los archivos existen
      for (const videoPath of sceneVideos) {
        if (!await fs.pathExists(videoPath)) {
          throw new Error(`No se encontró el archivo de video: ${videoPath}`);
        }
      }
      
      // 2. Añadir transiciones si está habilitado
      let processedVideos = sceneVideos;
      if (options.addTransitions !== false) {
        console.log('Añadiendo transiciones entre escenas');
        const transitionedVideoPath = path.join(chapterTempDir, `chapter_${chapterId}_transitioned.mp4`);
        
        processedVideos = [transitionedVideoPath];
        await this.ffmpegProcessor.addTransitions(
          sceneVideos,
          transitionedVideoPath,
          options.transitionOptions
        );
      }
      
      // 3. Concatenar videos de escenas
      console.log('Concatenando videos de escenas');
      const chapterVideoPath = path.join(chapterTempDir, `chapter_${chapterId}_final.mp4`);
      
      await this.ffmpegProcessor.concatenateVideos(processedVideos, chapterVideoPath);
      
      // 4. Almacenar video del capítulo en SPM
      console.log('Almacenando video de capítulo en SPM');
      const videoData = {
        chapter_id: chapterId,
        scene_ids: sceneIds,
        project_id: options.projectId,
        total_scenes: sceneIds.length,
        created_at: new Date().toISOString()
      };
      
      const storageResult = await this.spmAdapter.storeVideo(videoData, chapterVideoPath);
      
      // 5. Limpiar archivos temporales
      await fs.remove(chapterTempDir);
      
      return {
        success: true,
        chapter_id: chapterId,
        video_path: chapterVideoPath,
        storage_result: storageResult,
        scene_count: sceneIds.length,
        processed_at: new Date().toISOString()
      };
    } catch (error) {
      console.error(`Error creando video de capítulo ${chapterId}:`, error);
      throw error;
    }
  }

  /**
   * Mejora las imágenes de una escena con optimización de memoria
   * @param {Array} imagePaths - Rutas de las imágenes
   * @param {string} tempDir - Directorio temporal
   * @param {Object} options - Opciones de mejora
   * @returns {Promise<Array>} Rutas de imágenes mejoradas
   * @private
   */
  async _enhanceSceneImages(imagePaths, tempDir, options = {}) {
    try {
      console.log(`Mejorando ${imagePaths.length} imágenes de escena`);
      
      const enhancedImagePaths = [];
      
      // Procesar imágenes en lotes pequeños para evitar sobrecarga de memoria
      const batchSize = Math.min(options.enhanceBatchSize || 3, imagePaths.length);
      
      for (let i = 0; i < imagePaths.length; i += batchSize) {
        const batch = imagePaths.slice(i, i + batchSize);
        const batchEnhancedPaths = [];
        
        for (const imagePath of batch) {
          const enhancedImagePath = path.join(tempDir, `enhanced_${path.basename(imagePath)}`);
          
          try {
            // Leer imagen
            const imageBuffer = await fs.readFile(imagePath);
            
            // Mejorar imagen con opciones de bajo consumo de memoria
            const enhancedBuffer = await this.imageEnhancer.enhanceImage(imageBuffer, {
              ...options.enhanceOptions,
              streaming: true // Usar procesamiento en streaming
            });
            
            // Guardar imagen mejorada
            await fs.writeFile(enhancedImagePath, enhancedBuffer);
            
            batchEnhancedPaths.push(enhancedImagePath);
            
            // Liberar memoria explícitamente
            imageBuffer.fill(0);
            enhancedBuffer.fill(0);
          } catch (enhanceError) {
            console.warn(`Error mejorando imagen ${imagePath}, usando imagen original:`, enhanceError.message);
            // Si falla la mejora, usar la imagen original
            batchEnhancedPaths.push(imagePath);
          }
        }
        
        enhancedImagePaths.push(...batchEnhancedPaths);
        
        // Pequeña pausa para permitir la liberación de memoria
        await this._sleep(50);
      }
      
      return enhancedImagePaths;
    } catch (error) {
      console.error('Error mejorando imágenes de escena:', error);
      throw error;
    }
  }

  /**
   * Procesa múltiples escenas en paralelo con control de memoria
   * @param {Array} sceneIds - IDs de las escenas
   * @param {Object} options - Opciones de procesamiento
   * @returns {Promise<Array>} Resultados del procesamiento
   */
  async processScenesParallel(sceneIds, options = {}) {
    try {
      console.log(`Procesando ${sceneIds.length} escenas en paralelo`);
      
      // Validar parámetros
      if (!sceneIds || !Array.isArray(sceneIds) || sceneIds.length === 0) {
        throw new Error('Se requiere una lista no vacía de IDs de escenas');
      }
      
      // Limitar el número de escenas procesadas en paralelo para evitar sobrecarga de memoria
      const parallelLimit = Math.min(options.parallelLimit || 2, sceneIds.length); // Reducido a 2 por defecto
      const results = [];
      
      console.log(`Procesando escenas en lotes de ${parallelLimit} en paralelo`);
      
      for (let i = 0; i < sceneIds.length; i += parallelLimit) {
        const batch = sceneIds.slice(i, i + parallelLimit);
        console.log(`Procesando lote de ${batch.length} escenas`);
        
        const batchPromises = batch.map(sceneId => 
          this.processScene(sceneId, {
            ...options,
            // Ajustar opciones para reducir consumo de memoria
            enhanceBatchSize: 1, // Procesar una imagen a la vez en cada escena
            parallelLimit: 1 // No paralelizar dentro de cada escena
          })
        );
        
        try {
          const batchResults = await Promise.all(batchPromises);
          results.push(...batchResults);
          console.log(`Completado lote de ${batch.length} escenas`);
        } catch (batchError) {
          console.error(`Error procesando lote de escenas:`, batchError);
          // Continuar con el siguiente lote incluso si uno falla
          throw batchError;
        }
        
        // Pausa entre lotes para permitir liberación de memoria
        if (i + parallelLimit < sceneIds.length) {
          console.log('Pausando entre lotes para liberar memoria...');
          await this._sleep(200);
        }
      }
      
      return results;
    } catch (error) {
      console.error('Error procesando escenas en paralelo:', error);
      throw error;
    }
  }

  /**
   * Función de utilidad para pausas
   * @param {number} ms - Milisegundos a esperar
   * @returns {Promise<void>}
   * @private
   */
  _sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Obtiene el progreso del procesamiento
   * @returns {Object} Información de progreso
   */
  getProgressInfo() {
    // En una implementación real, esto devolvería información detallada del progreso
    return {
      status: 'ready',
      processed_scenes: 0,
      total_scenes: 0,
      estimated_time_remaining: 0
    };
  }
}

module.exports = { VideoAssembler };