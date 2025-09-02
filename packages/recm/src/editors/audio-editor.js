// src/editors/audio-editor.js
// Editor de audio para el módulo RECM

const ffmpeg = require('fluent-ffmpeg');
const fs = require('fs-extra');
const path = require('path');
const ValidationUtils = require('../utils/validation-utils');

class AudioEditor {
  constructor(spmAdapter, versionManager, config = {}) {
    this.spmAdapter = spmAdapter;
    this.versionManager = versionManager;
    this.config = {
      tempDir: config.tempDir || './temp/audio',
      threads: config.threads || 4,
      ...config
    };
  }

  /**
   * Inicializa el editor de audio
   */
  async initialize() {
    try {
      console.log('Inicializando editor de audio...');
      
      // Crear directorio temporal si no existe
      await fs.ensureDir(this.config.tempDir);
      
      console.log('Editor de audio inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando editor de audio:', error);
      throw error;
    }
  }

  /**
   * Cierra el editor de audio
   */
  async close() {
    try {
      console.log('Cerrando editor de audio...');
      
      // Limpiar archivos temporales
      await fs.emptyDir(this.config.tempDir);
      
      console.log('Editor de audio cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando editor de audio:', error);
      throw error;
    }
  }

  /**
   * Recorta un archivo de audio entre dos puntos de tiempo
   * @param {string} audioId - ID del audio
   * @param {number} startTime - Tiempo de inicio en segundos
   * @param {number} endTime - Tiempo de fin en segundos
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Resultado de la operación
   */
  async trimAudio(audioId, startTime, endTime, options = {}) {
    try {
      console.log(`Recortando audio ${audioId} de ${startTime}s a ${endTime}s`);
      
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(audioId)) {
        throw new Error('ID de audio inválido: se requiere un UUID válido');
      }
      
      const editParams = { startTime, endTime };
      const editValidation = ValidationUtils.validateAudioEditParams(editParams);
      if (!editValidation.isValid) {
        throw new Error(`Parámetros de edición inválidos: ${editValidation.errors.join(', ')}`);
      }
      
      // Obtener información del audio desde SPM
      const audioData = await this.spmAdapter.getElement(audioId);
      const audioPath = audioData.path;
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(audioId, {
          description: `Recorte de audio de ${startTime}s a ${endTime}s`,
          operation: 'trim'
        });
      }
      
      // Generar ruta de salida
      const outputFileName = `trimmed_${audioId}_${Date.now()}.mp3`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Ejecutar recorte con FFmpeg
      return new Promise((resolve, reject) => {
        ffmpeg(audioPath)
          .setFfmpegPath(this.config.ffmpegPath || 'ffmpeg')
          .inputOptions([
            `-ss ${startTime}`,
            `-to ${endTime}`
          ])
          .outputOptions([
            '-c:a', 'libmp3lame',
            '-q:a', '2'
          ])
          .output(outputPath)
          .on('start', (commandLine) => {
            console.log('Comando FFmpeg iniciado:', commandLine);
          })
          .on('end', async () => {
            console.log('Recorte de audio completado');
            
            // Actualizar información en SPM
            const updateResult = await this.spmAdapter.updateElement(audioId, {
              path: outputPath,
              metadata: {
                ...audioData.metadata,
                duration: endTime - startTime
              }
            });
            
            resolve({
              success: true,
              audio_id: audioId,
              output_path: outputPath,
              duration: endTime - startTime,
              updated_element: updateResult
            });
          })
          .on('error', (err) => {
            console.error('Error en recorte de audio:', err);
            reject(err);
          })
          .run();
      });
    } catch (error) {
      console.error(`Error recortando audio ${audioId}:`, error);
      throw error;
    }
  }

  /**
   * Ajusta el volumen de un archivo de audio
   * @param {string} audioId - ID del audio
   * @param {number} volumeLevel - Nivel de volumen (0.0 = silencio, 1.0 = volumen original, >1.0 = aumento)
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Resultado de la operación
   */
  async adjustVolume(audioId, volumeLevel, options = {}) {
    try {
      console.log(`Ajustando volumen del audio ${audioId} a nivel ${volumeLevel}`);
      
      // Obtener información del audio desde SPM
      const audioData = await this.spmAdapter.getElement(audioId);
      const audioPath = audioData.path;
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(audioId, {
          description: `Ajuste de volumen a nivel ${volumeLevel}`,
          operation: 'volume'
        });
      }
      
      // Generar ruta de salida
      const outputFileName = `volume_adjusted_${audioId}_${Date.now()}.mp3`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Ejecutar ajuste de volumen con FFmpeg
      return new Promise((resolve, reject) => {
        ffmpeg(audioPath)
          .setFfmpegPath(this.config.ffmpegPath || 'ffmpeg')
          .audioFilters(`volume=${volumeLevel}`)
          .audioCodec('libmp3lame')
          .audioQuality(2)
          .output(outputPath)
          .on('start', (commandLine) => {
            console.log('Comando FFmpeg iniciado:', commandLine);
          })
          .on('end', async () => {
            console.log('Ajuste de volumen completado');
            
            // Actualizar información en SPM
            const updateResult = await this.spmAdapter.updateElement(audioId, {
              path: outputPath
            });
            
            resolve({
              success: true,
              audio_id: audioId,
              output_path: outputPath,
              volume_level: volumeLevel,
              updated_element: updateResult
            });
          })
          .on('error', (err) => {
            console.error('Error ajustando volumen:', err);
            reject(err);
          })
          .run();
      });
    } catch (error) {
      console.error(`Error ajustando volumen del audio ${audioId}:`, error);
      throw error;
    }
  }

  /**
   * Mezcla múltiples archivos de audio
   * @param {Array} audioIds - IDs de los audios a mezclar
   * @param {Object} options - Opciones de mezcla
   * @returns {Promise<Object>} Resultado de la operación
   */
  async mixAudios(audioIds, options = {}) {
    try {
      console.log(`Mezclando ${audioIds.length} archivos de audio`);
      
      // Obtener información de todos los audios
      const audioDataList = await Promise.all(
        audioIds.map(id => this.spmAdapter.getElement(id))
      );
      
      const audioPaths = audioDataList.map(data => data.path);
      
      // Generar ruta de salida
      const outputFileName = `mixed_${Date.now()}.mp3`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Crear filtro complejo para mezcla
      let complexFilter = '';
      let inputs = '';
      
      for (let i = 0; i < audioPaths.length; i++) {
        inputs += `[${i}:a]`;
      }
      
      complexFilter = `${inputs}amix=inputs=${audioPaths.length}:duration=longest[aout]`;
      
      // Ejecutar mezcla con FFmpeg
      return new Promise((resolve, reject) => {
        const command = ffmpeg();
        
        // Agregar todas las entradas
        audioPaths.forEach(path => {
          command.input(path);
        });
        
        command
          .setFfmpegPath(this.config.ffmpegPath || 'ffmpeg')
          .complexFilter(complexFilter)
          .outputOptions(['-map', '[aout]'])
          .audioCodec('libmp3lame')
          .audioQuality(2)
          .output(outputPath)
          .on('start', (commandLine) => {
            console.log('Comando FFmpeg iniciado:', commandLine);
          })
          .on('end', () => {
            console.log('Mezcla de audios completada');
            
            resolve({
              success: true,
              output_path: outputPath,
              audio_count: audioIds.length,
              audio_ids: audioIds
            });
          })
          .on('error', (err) => {
            console.error('Error en mezcla de audios:', err);
            reject(err);
          })
          .run();
      });
    } catch (error) {
      console.error('Error mezclando audios:', error);
      throw error;
    }
  }

  /**
   * Aplica un efecto de audio
   * @param {string} audioId - ID del audio
   * @param {string} effectType - Tipo de efecto
   * @param {Object} options - Opciones del efecto
   * @returns {Promise<Object>} Resultado de la operación
   */
  async applyEffect(audioId, effectType, options = {}) {
    try {
      console.log(`Aplicando efecto ${effectType} al audio ${audioId}`);
      
      // Obtener información del audio desde SPM
      const audioData = await this.spmAdapter.getElement(audioId);
      const audioPath = audioData.path;
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(audioId, {
          description: `Aplicación de efecto ${effectType}`,
          operation: 'effect'
        });
      }
      
      // Generar ruta de salida
      const outputFileName = `effected_${audioId}_${effectType}_${Date.now()}.mp3`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Ejecutar efecto con FFmpeg
      return new Promise((resolve, reject) => {
        const command = ffmpeg(audioPath)
          .setFfmpegPath(this.config.ffmpegPath || 'ffmpeg');
        
        // Aplicar diferentes efectos según el tipo
        switch (effectType) {
          case 'echo':
            command.audioFilters('aecho=0.8:0.9:1000:0.3');
            break;
          case 'bass_boost':
            command.audioFilters('bass=g=10');
            break;
          case 'treble_boost':
            command.audioFilters('treble=g=10');
            break;
          case 'reverb':
            command.audioFilters('aecho=0.8:0.9:1000:0.3');
            break;
          case 'normalize':
            command.audioFilters('loudnorm');
            break;
          default:
            console.log(`Efecto ${effectType} no reconocido, aplicando normalización por defecto`);
            command.audioFilters('loudnorm');
        }
        
        command
          .audioCodec('libmp3lame')
          .audioQuality(2)
          .output(outputPath)
          .on('start', (commandLine) => {
            console.log('Comando FFmpeg iniciado:', commandLine);
          })
          .on('end', async () => {
            console.log('Aplicación de efecto completada');
            
            // Actualizar información en SPM
            const updateResult = await this.spmAdapter.updateElement(audioId, {
              path: outputPath
            });
            
            resolve({
              success: true,
              audio_id: audioId,
              output_path: outputPath,
              effect_type: effectType,
              updated_element: updateResult
            });
          })
          .on('error', (err) => {
            console.error('Error aplicando efecto:', err);
            reject(err);
          })
          .run();
      });
    } catch (error) {
      console.error(`Error aplicando efecto al audio ${audioId}:`, error);
      throw error;
    }
  }

  /**
   * Convierte un archivo de audio a otro formato
   * @param {string} audioId - ID del audio
   * @param {string} targetFormat - Formato de destino (mp3, wav, ogg, etc.)
   * @param {Object} options - Opciones de conversión
   * @returns {Promise<Object>} Resultado de la operación
   */
  async convertFormat(audioId, targetFormat, options = {}) {
    try {
      console.log(`Convirtiendo audio ${audioId} a formato ${targetFormat}`);
      
      // Obtener información del audio desde SPM
      const audioData = await this.spmAdapter.getElement(audioId);
      const audioPath = audioData.path;
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(audioId, {
          description: `Conversión a formato ${targetFormat}`,
          operation: 'convert'
        });
      }
      
      // Generar ruta de salida
      const outputFileName = `converted_${audioId}_${Date.now()}.${targetFormat}`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Determinar codec según el formato
      let audioCodec = 'libmp3lame';
      if (targetFormat === 'wav') {
        audioCodec = 'pcm_s16le';
      } else if (targetFormat === 'ogg') {
        audioCodec = 'libvorbis';
      }
      
      // Ejecutar conversión con FFmpeg
      return new Promise((resolve, reject) => {
        ffmpeg(audioPath)
          .setFfmpegPath(this.config.ffmpegPath || 'ffmpeg')
          .audioCodec(audioCodec)
          .output(outputPath)
          .on('start', (commandLine) => {
            console.log('Comando FFmpeg iniciado:', commandLine);
          })
          .on('end', async () => {
            console.log('Conversión de formato completada');
            
            // Actualizar información en SPM
            const updateResult = await this.spmAdapter.updateElement(audioId, {
              path: outputPath,
              metadata: {
                ...audioData.metadata,
                format: targetFormat
              }
            });
            
            resolve({
              success: true,
              audio_id: audioId,
              output_path: outputPath,
              target_format: targetFormat,
              updated_element: updateResult
            });
          })
          .on('error', (err) => {
            console.error('Error en conversión de formato:', err);
            reject(err);
          })
          .run();
      });
    } catch (error) {
      console.error(`Error convirtiendo audio ${audioId}:`, error);
      throw error;
    }
  }
}

module.exports = { AudioEditor };