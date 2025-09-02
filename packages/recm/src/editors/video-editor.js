// src/editors/video-editor.js
// Editor de video para el módulo RECM

const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs-extra');
const path = require('path');
const ValidationUtils = require('../utils/validation-utils');

class VideoEditor {
  constructor(spmAdapter, versionManager, config = {}) {
    this.spmAdapter = spmAdapter;
    this.versionManager = versionManager;
    this.config = {
      tempDir: config.tempDir || './temp/video',
      threads: config.threads || 4,
      ...config
    };
  }

  /**
   * Inicializa el editor de video
   */
  async initialize() {
    try {
      console.log('Inicializando editor de video...');
      
      // Crear directorio temporal si no existe
      await fs.ensureDir(this.config.tempDir);
      
      console.log('Editor de video inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando editor de video:', error);
      throw error;
    }
  }

  /**
   * Cierra el editor de video
   */
  async close() {
    try {
      console.log('Cerrando editor de video...');
      
      // Limpiar archivos temporales
      await fs.emptyDir(this.config.tempDir);
      
      console.log('Editor de video cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando editor de video:', error);
      throw error;
    }
  }

  /**
   * Recorta un video entre dos puntos de tiempo
   * @param {string} videoId - ID del video
   * @param {number} startTime - Tiempo de inicio en segundos
   * @param {number} endTime - Tiempo de fin en segundos
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Resultado de la operación
   */
  async trimVideo(videoId, startTime, endTime, options = {}) {
    try {
      console.log(`Recortando video ${videoId} de ${startTime}s a ${endTime}s`);
      
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(videoId)) {
        throw new Error('ID de video inválido: se requiere un UUID válido');
      }
      
      const editParams = { startTime, endTime };
      const editValidation = ValidationUtils.validateVideoEditParams(editParams);
      if (!editValidation.isValid) {
        throw new Error(`Parámetros de edición inválidos: ${editValidation.errors.join(', ')}`);
      }
      
      // Obtener información del video desde SPM
      const videoData = await this.spmAdapter.getElement(videoId);
      const videoPath = videoData.path;
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(videoId, {
          description: `Recorte de video de ${startTime}s a ${endTime}s`,
          operation: 'trim'
        });
      }
      
      // Generar ruta de salida
      const outputFileName = `trimmed_${videoId}_${Date.now()}.mp4`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Ejecutar recorte con FFmpeg
      return new Promise((resolve, reject) => {
        ffmpeg(videoPath)
          .setFfmpegPath(this.config.ffmpegPath || 'ffmpeg')
          .inputOptions([
            `-ss ${startTime}`,
            `-to ${endTime}`
          ])
          .outputOptions([
            '-c:v', 'libx264',
            '-c:a', 'aac',
            '-preset', 'medium'
          ])
          .output(outputPath)
          .on('start', (commandLine) => {
            console.log('Comando FFmpeg iniciado:', commandLine);
          })
          .on('end', async () => {
            console.log('Recorte de video completado');
            
            // Actualizar información en SPM
            const updateResult = await this.spmAdapter.updateElement(videoId, {
              path: outputPath,
              metadata: {
                ...videoData.metadata,
                duration: endTime - startTime
              }
            });
            
            resolve({
              success: true,
              video_id: videoId,
              output_path: outputPath,
              duration: endTime - startTime,
              updated_element: updateResult
            });
          })
          .on('error', (err) => {
            console.error('Error en recorte de video:', err);
            reject(err);
          })
          .run();
      });
    } catch (error) {
      console.error(`Error recortando video ${videoId}:`, error);
      throw error;
    }
  }

  /**
   * Concatena una lista de videos
   * @param {Array} videoIds - IDs de los videos a concatenar
   * @param {Object} options - Opciones de concatenación
   * @returns {Promise<Object>} Resultado de la operación
   */
  async concatenateVideos(videoIds, options = {}) {
    try {
      console.log(`Concatenando ${videoIds.length} videos`);
      
      // Obtener información de todos los videos
      const videoDataList = await Promise.all(
        videoIds.map(id => this.spmAdapter.getElement(id))
      );
      
      const videoPaths = videoDataList.map(data => data.path);
      
      // Generar ruta de salida
      const outputFileName = `concatenated_${Date.now()}.mp4`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Crear archivo de lista para concatenación
      const listFilePath = path.join(this.config.tempDir, `video_list_${Date.now()}.txt`);
      let listContent = '';
      
      for (const videoPath of videoPaths) {
        listContent += `file '${videoPath}'\n`;
      }
      
      await fs.writeFile(listFilePath, listContent);
      
      // Ejecutar concatenación con FFmpeg
      return new Promise((resolve, reject) => {
        ffmpeg()
          .setFfmpegPath(this.config.ffmpegPath || 'ffmpeg')
          .input(listFilePath)
          .inputOptions(['-f', 'concat', '-safe', '0'])
          .videoCodec('libx264')
          .audioCodec('aac')
          .outputOptions(['-fflags', '+genpts'])
          .output(outputPath)
          .on('start', (commandLine) => {
            console.log('Comando FFmpeg iniciado:', commandLine);
          })
          .on('end', async () => {
            console.log('Concatenación de videos completada');
            
            // Limpiar archivo de lista
            await fs.remove(listFilePath);
            
            resolve({
              success: true,
              output_path: outputPath,
              video_count: videoIds.length,
              video_ids: videoIds
            });
          })
          .on('error', async (err) => {
            console.error('Error en concatenación de videos:', err);
            // Limpiar archivo de lista
            await fs.remove(listFilePath);
            reject(err);
          })
          .run();
      });
    } catch (error) {
      console.error('Error concatenando videos:', error);
      throw error;
    }
  }

  /**
   * Aplica una transición entre dos videos
   * @param {string} videoId1 - ID del primer video
   * @param {string} videoId2 - ID del segundo video
   * @param {string} transitionType - Tipo de transición
   * @param {number} duration - Duración de la transición en segundos
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Resultado de la operación
   */
  async applyTransition(videoId1, videoId2, transitionType = 'fade', duration = 1, options = {}) {
    try {
      console.log(`Aplicando transición ${transitionType} entre videos ${videoId1} y ${videoId2}`);
      
      // Obtener información de los videos
      const videoData1 = await this.spmAdapter.getElement(videoId1);
      const videoData2 = await this.spmAdapter.getElement(videoId2);
      
      const videoPath1 = videoData1.path;
      const videoPath2 = videoData2.path;
      
      // Generar ruta de salida
      const outputFileName = `transitioned_${videoId1}_${videoId2}_${Date.now()}.mp4`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Ejecutar transición con FFmpeg (ejemplo para transición de fundido)
      return new Promise((resolve, reject) => {
        if (transitionType === 'fade') {
          // Para una transición de fundido simple
          ffmpeg()
            .setFfmpegPath(this.config.ffmpegPath || 'ffmpeg')
            .input(videoPath1)
            .input(videoPath2)
            .complexFilter([
              `[0:v]fade=out:st=${videoData1.metadata.duration - duration}:d=${duration}[v0]`,
              `[1:v]fade=in:d=${duration}[v1]`,
              `[v0][v1]concat=n=2:v=1:a=0`
            ])
            .videoCodec('libx264')
            .audioCodec('aac')
            .output(outputPath)
            .on('start', (commandLine) => {
              console.log('Comando FFmpeg iniciado:', commandLine);
            })
            .on('end', async () => {
              console.log('Aplicación de transición completada');
              
              resolve({
                success: true,
                output_path: outputPath,
                transition_type: transitionType,
                duration: duration
              });
            })
            .on('error', (err) => {
              console.error('Error aplicando transición:', err);
              reject(err);
            })
            .run();
        } else {
          // Para otros tipos de transiciones, simplemente concatenar
          console.log(`Tipo de transición ${transitionType} no implementado, concatenando videos`);
          
          const videoPaths = [videoPath1, videoPath2];
          const listFilePath = path.join(this.config.tempDir, `transition_list_${Date.now()}.txt`);
          let listContent = '';
          
          for (const videoPath of videoPaths) {
            listContent += `file '${videoPath}'\n`;
          }
          
          fs.writeFile(listFilePath, listContent).then(() => {
            ffmpeg()
              .setFfmpegPath(this.config.ffmpegPath || 'ffmpeg')
              .input(listFilePath)
              .inputOptions(['-f', 'concat', '-safe', '0'])
              .videoCodec('libx264')
              .audioCodec('aac')
              .outputOptions(['-fflags', '+genpts'])
              .output(outputPath)
              .on('start', (commandLine) => {
                console.log('Comando FFmpeg iniciado:', commandLine);
              })
              .on('end', async () => {
                console.log('Concatenación de videos completada');
                await fs.remove(listFilePath);
                
                resolve({
                  success: true,
                  output_path: outputPath,
                  transition_type: 'concat',
                  duration: 0
                });
              })
              .on('error', async (err) => {
                console.error('Error en concatenación:', err);
                await fs.remove(listFilePath);
                reject(err);
              })
              .run();
          });
        }
      });
    } catch (error) {
      console.error(`Error aplicando transición entre videos ${videoId1} y ${videoId2}:`, error);
      throw error;
    }
  }

  /**
   * Extrae un frame de un video en un tiempo específico
   * @param {string} videoId - ID del video
   * @param {number} time - Tiempo en segundos
   * @param {Object} options - Opciones de extracción
   * @returns {Promise<Object>} Resultado de la operación
   */
  async extractFrame(videoId, time, options = {}) {
    try {
      console.log(`Extrayendo frame del video ${videoId} en el segundo ${time}`);
      
      // Obtener información del video
      const videoData = await this.spmAdapter.getElement(videoId);
      const videoPath = videoData.path;
      
      // Generar ruta de salida
      const outputFileName = `frame_${videoId}_${time}_${Date.now()}.jpg`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Ejecutar extracción de frame con FFmpeg
      return new Promise((resolve, reject) => {
        ffmpeg(videoPath)
          .setFfmpegPath(this.config.ffmpegPath || 'ffmpeg')
          .screenshots({
            timestamps: [time],
            filename: outputFileName,
            folder: this.config.tempDir,
            size: options.size || '1920x1080'
          })
          .on('end', async () => {
            console.log('Extracción de frame completada');
            
            resolve({
              success: true,
              video_id: videoId,
              output_path: outputPath,
              time: time,
              size: options.size || '1920x1080'
            });
          })
          .on('error', (err) => {
            console.error('Error extrayendo frame:', err);
            reject(err);
          });
      });
    } catch (error) {
      console.error(`Error extrayendo frame del video ${videoId}:`, error);
      throw error;
    }
  }

  /**
   * Ajusta la velocidad de un video
   * @param {string} videoId - ID del video
   * @param {number} speedFactor - Factor de velocidad (0.5 = mitad de velocidad, 2 = doble velocidad)
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Resultado de la operación
   */
  async adjustSpeed(videoId, speedFactor, options = {}) {
    try {
      console.log(`Ajustando velocidad del video ${videoId} a factor ${speedFactor}`);
      
      // Obtener información del video
      const videoData = await this.spmAdapter.getElement(videoId);
      const videoPath = videoData.path;
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(videoId, {
          description: `Ajuste de velocidad a factor ${speedFactor}`,
          operation: 'speed'
        });
      }
      
      // Generar ruta de salida
      const outputFileName = `speed_adjusted_${videoId}_${Date.now()}.mp4`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Calcular nueva duración
      const originalDuration = videoData.metadata.duration;
      const newDuration = originalDuration / speedFactor;
      
      // Ejecutar ajuste de velocidad con FFmpeg
      return new Promise((resolve, reject) => {
        ffmpeg(videoPath)
          .setFfmpegPath(this.config.ffmpegPath || 'ffmpeg')
          .videoFilters(`setpts=${1/speedFactor}*PTS`)
          .audioFilters(`atempo=${speedFactor}`)
          .videoCodec('libx264')
          .audioCodec('aac')
          .output(outputPath)
          .on('start', (commandLine) => {
            console.log('Comando FFmpeg iniciado:', commandLine);
          })
          .on('end', async () => {
            console.log('Ajuste de velocidad completado');
            
            // Actualizar información en SPM
            const updateResult = await this.spmAdapter.updateElement(videoId, {
              path: outputPath,
              metadata: {
                ...videoData.metadata,
                duration: newDuration
              }
            });
            
            resolve({
              success: true,
              video_id: videoId,
              output_path: outputPath,
              speed_factor: speedFactor,
              original_duration: originalDuration,
              new_duration: newDuration,
              updated_element: updateResult
            });
          })
          .on('error', (err) => {
            console.error('Error ajustando velocidad:', err);
            reject(err);
          })
          .run();
      });
    } catch (error) {
      console.error(`Error ajustando velocidad del video ${videoId}:`, error);
      throw error;
    }
  }
}

module.exports = { VideoEditor };