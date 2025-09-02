// src/services/ffmpeg-processor.js
// Procesador de video usando FFmpeg

const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs-extra');
const path = require('path');

class FFmpegProcessor {
  constructor(config = {}) {
    this.config = {
      ffmpegPath: config.ffmpegPath || null,
      ffprobePath: config.ffprobePath || null,
      threads: config.threads || 4,
      tempDir: config.tempDir || path.join(process.cwd(), 'temp', 'emv'),
      ...config
    };
    
    // Configurar rutas de FFmpeg si se proporcionan
    if (this.config.ffmpegPath) {
      ffmpeg.setFfmpegPath(this.config.ffmpegPath);
    }
    
    if (this.config.ffprobePath) {
      ffmpeg.setFfprobePath(this.config.ffprobePath);
    }
  }

  /**
   * Inicializa el procesador FFmpeg
   */
  async initialize() {
    try {
      console.log('Inicializando procesador FFmpeg...');
      
      // Crear directorio temporal si no existe
      await fs.ensureDir(this.config.tempDir);
      
      // Verificar que FFmpeg esté disponible
      await this._checkFFmpegAvailability();
      
      console.log('Procesador FFmpeg inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando procesador FFmpeg:', error);
      throw error;
    }
  }

  /**
   * Cierra el procesador FFmpeg
   */
  async close() {
    try {
      console.log('Cerrando procesador FFmpeg...');
      
      // Limpiar archivos temporales
      await this._cleanupTempFiles();
      
      console.log('Procesador FFmpeg cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando procesador FFmpeg:', error);
      throw error;
    }
  }

  /**
   * Convierte una lista de imágenes en un video con optimización de memoria
   * @param {Array} imagePaths - Rutas de las imágenes
   * @param {string} outputPath - Ruta del video de salida
   * @param {Object} options - Opciones de conversión
   * @returns {Promise<string>} Ruta del video creado
   */
  async convertImagesToVideo(imagePaths, outputPath, options = {}) {
    try {
      console.log(`Convirtiendo ${imagePaths.length} imágenes a video: ${outputPath}`);
      
      // Validar parámetros
      if (!imagePaths || !Array.isArray(imagePaths) || imagePaths.length === 0) {
        throw new Error('Se requiere una lista no vacía de rutas de imágenes');
      }
      
      if (!outputPath) {
        throw new Error('Se requiere una ruta de salida para el video');
      }
      
      // Verificar que las imágenes existen
      for (const imagePath of imagePaths) {
        if (!await fs.pathExists(imagePath)) {
          throw new Error(`No se encontró el archivo de imagen: ${imagePath}`);
        }
      }
      
      // Opciones por defecto con optimización de memoria
      const defaultOptions = {
        duration: options.duration || 30, // segundos
        fps: options.fps || 30,
        width: options.width || 1920,
        height: options.height || 1080,
        codec: options.codec || 'libx264',
        bitrate: options.bitrate || '2000k', // Reducido para menor consumo de memoria
        threads: Math.min(options.threads || this.config.threads, 2), // Limitar hilos
        preset: options.preset || 'ultrafast', // Más rápido, menos memoria
        ...options
      };
      
      // Calcular framerate basado en duración deseada
      const totalDuration = defaultOptions.duration;
      const numImages = imagePaths.length;
      const frameDuration = totalDuration / numImages;
      const framerate = 1 / frameDuration;
      
      // Crear directorio de salida si no existe
      await fs.ensureDir(path.dirname(outputPath));
      
      return new Promise((resolve, reject) => {
        // Crear una lista de imágenes repetidas para mantener la duración
        const tempListFile = path.join(this.config.tempDir, `image_list_${Date.now()}.txt`);
        let listContent = '';
        
        // Para cada imagen, añadirla con la duración adecuada
        for (const imagePath of imagePaths) {
          listContent += `file '${imagePath.replace(/'/g, "\\'")}'\nduration ${frameDuration}\n`;
        }
        
        // Escribir archivo de lista
        fs.writeFile(tempListFile, listContent, 'utf8')
          .then(() => {
            ffmpeg()
              .input(tempListFile)
              .inputOptions([
                '-f', 'concat',
                '-safe', '0'
              ])
              .videoCodec(defaultOptions.codec)
              .size(`${defaultOptions.width}x${defaultOptions.height}`)
              .videoBitrate(defaultOptions.bitrate)
              .fps(defaultOptions.fps)
              .threads(defaultOptions.threads)
              .outputOptions([
                '-pix_fmt', 'yuv420p',
                '-preset', defaultOptions.preset, // Ultrafast para menor consumo de memoria
                '-tune', 'stillimage',
                '-profile:v', 'baseline', // Perfil más compatible y ligero
                '-level', '3.0' // Nivel más bajo para menor consumo
              ])
              .output(outputPath)
              .on('start', (commandLine) => {
                console.log('FFmpeg comando iniciado:', commandLine);
              })
              .on('progress', (progress) => {
                // Monitorear el progreso para detectar problemas de memoria
                if (progress.percent) {
                  console.log(`Progreso de conversión: ${Math.round(progress.percent)}%`);
                }
              })
              .on('end', async () => {
                console.log('Conversión de imágenes a video completada');
                // Limpiar archivo temporal
                try {
                  await fs.remove(tempListFile);
                } catch (cleanupError) {
                  console.warn('Error limpiando archivo temporal:', cleanupError.message);
                }
                resolve(outputPath);
              })
              .on('error', async (err) => {
                console.error('Error en conversión de imágenes a video:', err);
                // Limpiar archivo temporal
                try {
                  await fs.remove(tempListFile);
                } catch (cleanupError) {
                  console.warn('Error limpiando archivo temporal:', cleanupError.message);
                }
                reject(err);
              })
              .run();
          })
          .catch(reject);
      });
    } catch (error) {
      console.error('Error convirtiendo imágenes a video:', error);
      throw error;
    }
  }

  /**
   * Añade audio a un video
   * @param {string} videoPath - Ruta del video
   * @param {string} audioPath - Ruta del audio
   * @param {string} outputPath - Ruta del video de salida
   * @param {Object} options - Opciones de procesamiento
   * @returns {Promise<string>} Ruta del video con audio
   */
  async addAudioToVideo(videoPath, audioPath, outputPath, options = {}) {
    try {
      console.log(`Añadiendo audio ${audioPath} al video ${videoPath}`);
      
      // Validar parámetros
      if (!videoPath) {
        throw new Error('Se requiere la ruta del video');
      }
      
      if (!audioPath) {
        throw new Error('Se requiere la ruta del audio');
      }
      
      if (!outputPath) {
        throw new Error('Se requiere una ruta de salida para el video');
      }
      
      // Verificar que los archivos existen
      if (!await fs.pathExists(videoPath)) {
        throw new Error(`No se encontró el archivo de video: ${videoPath}`);
      }
      
      if (!await fs.pathExists(audioPath)) {
        throw new Error(`No se encontró el archivo de audio: ${audioPath}`);
      }
      
      // Opciones por defecto
      const defaultOptions = {
        audioCodec: options.audioCodec || 'aac',
        audioBitrate: options.audioBitrate || '192k',
        ...options
      };
      
      // Crear directorio de salida si no existe
      await fs.ensureDir(path.dirname(outputPath));
      
      return new Promise((resolve, reject) => {
        ffmpeg()
          .input(videoPath)
          .input(audioPath)
          .videoCodec('copy') // Copiar el video sin recompresión
          .audioCodec(defaultOptions.audioCodec)
          .audioBitrate(defaultOptions.audioBitrate)
          .outputOptions([
            '-shortest' // Duración basada en el archivo más corto
          ])
          .output(outputPath)
          .on('start', (commandLine) => {
            console.log('FFmpeg comando iniciado:', commandLine);
          })
          .on('end', () => {
            console.log('Audio añadido al video completado');
            resolve(outputPath);
          })
          .on('error', (err) => {
            console.error('Error añadiendo audio al video:', err);
            reject(err);
          })
          .run();
      });
    } catch (error) {
      console.error('Error añadiendo audio al video:', error);
      throw error;
    }
  }

  /**
   * Concatena videos con optimización de memoria
   * @param {Array} videoPaths - Rutas de los videos
   * @param {string} outputPath - Ruta del video de salida
   * @param {Object} options - Opciones de concatenación
   * @returns {Promise<string>} Ruta del video concatenado
   */
  async concatenateVideos(videoPaths, outputPath, options = {}) {
    try {
      console.log(`Concatenando ${videoPaths.length} videos: ${outputPath}`);
      
      // Validar parámetros
      if (!videoPaths || !Array.isArray(videoPaths) || videoPaths.length === 0) {
        throw new Error('Se requiere una lista no vacía de rutas de videos');
      }
      
      if (!outputPath) {
        throw new Error('Se requiere una ruta de salida para el video');
      }
      
      // Verificar que los videos existen
      for (const videoPath of videoPaths) {
        if (!await fs.pathExists(videoPath)) {
          throw new Error(`No se encontró el archivo de video: ${videoPath}`);
        }
      }
      
      // Opciones por defecto con optimización de memoria
      const defaultOptions = {
        codec: options.codec || 'libx264',
        bitrate: options.bitrate || '2000k', // Reducido para menor consumo de memoria
        threads: Math.min(options.threads || this.config.threads, 2), // Limitar hilos
        preset: options.preset || 'ultrafast', // Más rápido, menos memoria
        ...options
      };
      
      // Crear archivo de lista de videos
      const listFile = path.join(this.config.tempDir, `video_list_${Date.now()}.txt`);
      let listContent = '';
      
      for (const videoPath of videoPaths) {
        listContent += `file '${videoPath.replace(/'/g, "\\'")}'\n`;
      }
      
      await fs.writeFile(listFile, listContent, 'utf8');
      
      // Crear directorio de salida si no existe
      await fs.ensureDir(path.dirname(outputPath));
      
      return new Promise((resolve, reject) => {
        ffmpeg()
          .input(listFile)
          .inputOptions([
            '-f', 'concat',
            '-safe', '0'
          ])
          .videoCodec(defaultOptions.codec)
          .videoBitrate(defaultOptions.bitrate)
          .audioCodec('aac')
          .audioBitrate('128k')
          .threads(defaultOptions.threads)
          .outputOptions([
            '-preset', defaultOptions.preset, // Ultrafast para menor consumo de memoria
            '-profile:v', 'baseline', // Perfil más compatible y ligero
            '-level', '3.0', // Nivel más bajo para menor consumo
            '-movflags', '+faststart' // Optimizar para streaming
          ])
          .output(outputPath)
          .on('start', (commandLine) => {
            console.log('FFmpeg comando de concatenación iniciado:', commandLine);
          })
          .on('progress', (progress) => {
            // Monitorear el progreso para detectar problemas de memoria
            if (progress.percent) {
              console.log(`Progreso de concatenación: ${Math.round(progress.percent)}%`);
            }
          })
          .on('end', async () => {
            console.log('Concatenación de videos completada');
            // Limpiar archivo temporal
            try {
              await fs.remove(listFile);
            } catch (cleanupError) {
              console.warn('Error limpiando archivo temporal:', cleanupError.message);
            }
            resolve(outputPath);
          })
          .on('error', async (err) => {
            console.error('Error en concatenación de videos:', err);
            // Limpiar archivo temporal
            try {
              await fs.remove(listFile);
            } catch (cleanupError) {
              console.warn('Error limpiando archivo temporal:', cleanupError.message);
            }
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
   * Añade una transición simple entre videos
   * @param {Array} videoPaths - Rutas de los videos
   * @param {string} outputPath - Ruta del video de salida
   * @param {Object} options - Opciones de transición
   * @returns {Promise<string>} Ruta del video con transiciones
   */
  async addTransitions(videoPaths, outputPath, options = {}) {
    try {
      console.log(`Añadiendo transiciones a ${videoPaths.length} videos: ${outputPath}`);
      
      // Validar parámetros
      if (!videoPaths || !Array.isArray(videoPaths) || videoPaths.length === 0) {
        throw new Error('Se requiere una lista no vacía de rutas de videos');
      }
      
      if (!outputPath) {
        throw new Error('Se requiere una ruta de salida para el video');
      }
      
      // Verificar que los videos existen
      for (const videoPath of videoPaths) {
        if (!await fs.pathExists(videoPath)) {
          throw new Error(`No se encontró el archivo de video: ${videoPath}`);
        }
      }
      
      // Opciones por defecto
      const defaultOptions = {
        transitionDuration: options.transitionDuration || 1, // segundos
        transitionType: options.transitionType || 'fade',
        ...options
      };
      
      // Para una implementación básica, concatenamos los videos con transiciones
      // Una implementación más avanzada incluiría transiciones reales
      
      // Crear directorio de salida si no existe
      await fs.ensureDir(path.dirname(outputPath));
      
      // Para simplificar, usaremos concatenación básica por ahora
      // Una implementación completa de transiciones requeriría técnicas más avanzadas de FFmpeg
      return await this.concatenateVideos(videoPaths, outputPath);
    } catch (error) {
      console.error('Error añadiendo transiciones:', error);
      throw error;
    }
  }

  /**
   * Obtiene la información de un video
   * @param {string} videoPath - Ruta del video
   * @returns {Promise<Object>} Información del video
   */
  async getVideoInfo(videoPath) {
    try {
      console.log(`Obteniendo información del video: ${videoPath}`);
      
      // Validar parámetros
      if (!videoPath) {
        throw new Error('Se requiere la ruta del video');
      }
      
      // Verificar que el video existe
      if (!await fs.pathExists(videoPath)) {
        throw new Error(`No se encontró el archivo de video: ${videoPath}`);
      }
      
      return new Promise((resolve, reject) => {
        ffmpeg.ffprobe(videoPath, (err, metadata) => {
          if (err) {
            console.error('Error obteniendo información del video:', err);
            reject(err);
            return;
          }
          
          resolve(metadata);
        });
      });
    } catch (error) {
      console.error('Error obteniendo información del video:', error);
      throw error;
    }
  }

  /**
   * Verifica la disponibilidad de FFmpeg
   * @private
   */
  async _checkFFmpegAvailability() {
    try {
      return new Promise((resolve, reject) => {
        ffmpeg.getAvailableCodecs((err, codecs) => {
          if (err) {
            reject(new Error('FFmpeg no está disponible: ' + err.message));
            return;
          }
          
          console.log('FFmpeg está disponible');
          resolve(true);
        });
      });
    } catch (error) {
      console.error('Error verificando disponibilidad de FFmpeg:', error);
      throw error;
    }
  }

  /**
   * Limpia los archivos temporales
   * @private
   */
  async _cleanupTempFiles() {
    try {
      // Solo limpiar archivos temporales, no el directorio completo
      const tempFiles = await fs.readdir(this.config.tempDir).catch(() => []);
      for (const file of tempFiles) {
        const filePath = path.join(this.config.tempDir, file);
        try {
          await fs.remove(filePath);
        } catch (error) {
          console.warn(`Error eliminando archivo temporal ${filePath}:`, error.message);
        }
      }
      console.log('Archivos temporales limpiados');
    } catch (error) {
      console.error('Error limpiando archivos temporales:', error);
      throw error;
    }
  }
}

module.exports = { FFmpegProcessor };