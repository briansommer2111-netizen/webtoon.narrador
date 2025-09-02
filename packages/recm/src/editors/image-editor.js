// src/editors/image-editor.js
// Editor de imágenes para el módulo RECM

const fs = require('fs-extra');
const path = require('path');
const sharp = require('sharp');
const ValidationUtils = require('../utils/validation-utils');

class ImageEditor {
  constructor(spmAdapter, versionManager, config = {}) {
    this.spmAdapter = spmAdapter;
    this.versionManager = versionManager;
    this.config = {
      tempDir: config.tempDir || './temp/image',
      ...config
    };
  }

  /**
   * Inicializa el editor de imágenes
   */
  async initialize() {
    try {
      console.log('Inicializando editor de imágenes...');
      
      // Crear directorio temporal si no existe
      await fs.ensureDir(this.config.tempDir);
      
      console.log('Editor de imágenes inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando editor de imágenes:', error);
      throw error;
    }
  }

  /**
   * Cierra el editor de imágenes
   */
  async close() {
    try {
      console.log('Cerrando editor de imágenes...');
      
      // Limpiar archivos temporales
      await fs.emptyDir(this.config.tempDir);
      
      console.log('Editor de imágenes cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando editor de imágenes:', error);
      throw error;
    }
  }

  /**
   * Recorta una imagen según coordenadas
   * @param {string} imageId - ID de la imagen
   * @param {Object} coordinates - Coordenadas de recorte {x, y, width, height}
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<Object>} Resultado de la operación
   */
  async cropImage(imageId, coordinates, options = {}) {
    try {
      console.log(`Recortando imagen ${imageId} con coordenadas`, coordinates);
      
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(imageId)) {
        throw new Error('ID de imagen inválido: se requiere un UUID válido');
      }
      
      const coordinatesValidation = ValidationUtils.validateImageCropCoordinates(coordinates);
      if (!coordinatesValidation.isValid) {
        throw new Error(`Coordenadas de recorte inválidas: ${coordinatesValidation.errors.join(', ')}`);
      }
      
      // Obtener información de la imagen desde SPM
      const imageData = await this.spmAdapter.getElement(imageId);
      const imagePath = imageData.path;
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(imageId, {
          description: `Recorte de imagen en coordenadas (${coordinates.x}, ${coordinates.y}, ${coordinates.width}, ${coordinates.height})`,
          operation: 'crop'
        });
      }
      
      // Generar ruta de salida
      const outputFileName = `cropped_${imageId}_${Date.now()}.jpg`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Realizar el recorte con Sharp
      await sharp(imagePath)
        .extract({
          left: Math.max(0, coordinates.x),
          top: Math.max(0, coordinates.y),
          width: coordinates.width,
          height: coordinates.height
        })
        .toFile(outputPath);
      
      // Actualizar información en SPM
      const updateResult = await this.spmAdapter.updateElement(imageId, {
        path: outputPath,
        metadata: {
          ...imageData.metadata,
          width: coordinates.width,
          height: coordinates.height
        }
      });
      
      return {
        success: true,
        image_id: imageId,
        output_path: outputPath,
        coordinates: coordinates,
        updated_element: updateResult
      };
    } catch (error) {
      console.error(`Error recortando imagen ${imageId}:`, error);
      throw error;
    }
  }

  /**
   * Redimensiona una imagen
   * @param {string} imageId - ID de la imagen
   * @param {number} width - Nuevo ancho
   * @param {number} height - Nuevo alto
   * @param {Object} options - Opciones de redimensionamiento
   * @returns {Promise<Object>} Resultado de la operación
   */
  async resizeImage(imageId, width, height, options = {}) {
    try {
      console.log(`Redimensionando imagen ${imageId} a ${width}x${height}`);
      
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(imageId)) {
        throw new Error('ID de imagen inválido: se requiere un UUID válido');
      }
      
      const resizeValidation = ValidationUtils.validateImageResizeParams(width, height, options);
      if (!resizeValidation.isValid) {
        throw new Error(`Parámetros de redimensionamiento inválidos: ${resizeValidation.errors.join(', ')}`);
      }
      
      // Obtener información de la imagen desde SPM
      const imageData = await this.spmAdapter.getElement(imageId);
      const imagePath = imageData.path;
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(imageId, {
          description: `Redimensionamiento a ${width}x${height}`,
          operation: 'resize'
        });
      }
      
      // Generar ruta de salida
      const outputFileName = `resized_${imageId}_${width}x${height}_${Date.now()}.jpg`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Realizar el redimensionamiento con Sharp
      await sharp(imagePath)
        .resize(width, height, {
          fit: options.fit || 'inside',
          withoutEnlargement: options.withoutEnlargement || false
        })
        .toFile(outputPath);
      
      // Actualizar información en SPM
      const updateResult = await this.spmAdapter.updateElement(imageId, {
        path: outputPath,
        metadata: {
          ...imageData.metadata,
          width: width,
          height: height
        }
      });
      
      return {
        success: true,
        image_id: imageId,
        output_path: outputPath,
        width: width,
        height: height,
        updated_element: updateResult
      };
    } catch (error) {
      console.error(`Error redimensionando imagen ${imageId}:`, error);
      throw error;
    }
  }

  /**
   * Aplica un filtro a una imagen
   * @param {string} imageId - ID de la imagen
   * @param {string} filterType - Tipo de filtro
   * @param {Object} options - Opciones del filtro
   * @returns {Promise<Object>} Resultado de la operación
   */
  async applyFilter(imageId, filterType, options = {}) {
    try {
      console.log(`Aplicando filtro ${filterType} a la imagen ${imageId}`);
      
      // Obtener información de la imagen desde SPM
      const imageData = await this.spmAdapter.getElement(imageId);
      const imagePath = imageData.path;
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(imageId, {
          description: `Aplicación de filtro ${filterType}`,
          operation: 'filter'
        });
      }
      
      // Generar ruta de salida
      const outputFileName = `filtered_${imageId}_${filterType}_${Date.now()}.jpg`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Crear instancia de Sharp
      const sharpInstance = sharp(imagePath);
      
      // Aplicar diferentes filtros según el tipo
      switch (filterType) {
        case 'grayscale':
          sharpInstance.grayscale();
          break;
        case 'blur':
          sharpInstance.blur(options.blurSigma || 1);
          break;
        case 'sharpen':
          sharpInstance.sharpen(options.sharpenSigma || 1);
          break;
        case 'negate':
          sharpInstance.negate();
          break;
        case 'tint':
          sharpInstance.tint(options.tintColor || '#0000FF');
          break;
        case 'gamma':
          sharpInstance.gamma(options.gammaValue || 2.2);
          break;
        default:
          console.log(`Filtro ${filterType} no reconocido, aplicando filtro por defecto (grayscale)`);
          sharpInstance.grayscale();
      }
      
      // Guardar la imagen procesada
      await sharpInstance.toFile(outputPath);
      
      // Actualizar información en SPM
      const updateResult = await this.spmAdapter.updateElement(imageId, {
        path: outputPath
      });
      
      return {
        success: true,
        image_id: imageId,
        output_path: outputPath,
        filter_type: filterType,
        updated_element: updateResult
      };
    } catch (error) {
      console.error(`Error aplicando filtro a la imagen ${imageId}:`, error);
      throw error;
    }
  }

  /**
   * Combina múltiples imágenes
   * @param {Array} imageIds - IDs de las imágenes a combinar
   * @param {Object} options - Opciones de combinación
   * @returns {Promise<Object>} Resultado de la operación
   */
  async combineImages(imageIds, options = {}) {
    try {
      console.log(`Combinando ${imageIds.length} imágenes`);
      
      // Obtener información de todas las imágenes
      const imageDataList = await Promise.all(
        imageIds.map(id => this.spmAdapter.getElement(id))
      );
      
      const imagePaths = imageDataList.map(data => data.path);
      
      // Generar ruta de salida
      const outputFileName = `combined_${Date.now()}.jpg`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Combinar imágenes usando Sharp
      const compositeImages = [];
      for (let i = 1; i < imagePaths.length; i++) {
        compositeImages.push({
          input: imagePaths[i],
          top: options.top || 0,
          left: options.left || 0
        });
      }
      
      // Usar la primera imagen como base y combinar las demás
      await sharp(imagePaths[0])
        .composite(compositeImages)
        .toFile(outputPath);
      
      return {
        success: true,
        output_path: outputPath,
        image_count: imageIds.length,
        image_ids: imageIds
      };
    } catch (error) {
      console.error('Error combinando imágenes:', error);
      throw error;
    }
  }

  /**
   * Convierte una imagen a otro formato
   * @param {string} imageId - ID de la imagen
   * @param {string} targetFormat - Formato de destino (jpg, png, webp, etc.)
   * @param {Object} options - Opciones de conversión
   * @returns {Promise<Object>} Resultado de la operación
   */
  async convertFormat(imageId, targetFormat, options = {}) {
    try {
      console.log(`Convirtiendo imagen ${imageId} a formato ${targetFormat}`);
      
      // Obtener información de la imagen desde SPM
      const imageData = await this.spmAdapter.getElement(imageId);
      const imagePath = imageData.path;
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(imageId, {
          description: `Conversión a formato ${targetFormat}`,
          operation: 'convert'
        });
      }
      
      // Generar ruta de salida
      const outputFileName = `converted_${imageId}_${Date.now()}.${targetFormat}`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Convertir el formato con Sharp
      await sharp(imagePath)
        .toFormat(targetFormat, {
          quality: options.quality || 80,
          compression: options.compression || 'medium'
        })
        .toFile(outputPath);
      
      // Actualizar información en SPM
      const updateResult = await this.spmAdapter.updateElement(imageId, {
        path: outputPath,
        metadata: {
          ...imageData.metadata,
          format: targetFormat
        }
      });
      
      return {
        success: true,
        image_id: imageId,
        output_path: outputPath,
        target_format: targetFormat,
        updated_element: updateResult
      };
    } catch (error) {
      console.error(`Error convirtiendo imagen ${imageId}:`, error);
      throw error;
    }
  }

  /**
   * Rota una imagen
   * @param {string} imageId - ID de la imagen
   * @param {number} angle - Ángulo de rotación en grados
   * @param {Object} options - Opciones de rotación
   * @returns {Promise<Object>} Resultado de la operación
   */
  async rotateImage(imageId, angle, options = {}) {
    try {
      console.log(`Rotando imagen ${imageId} ${angle} grados`);
      
      // Obtener información de la imagen desde SPM
      const imageData = await this.spmAdapter.getElement(imageId);
      const imagePath = imageData.path;
      
      // Crear nueva versión
      if (this.config.autoVersioning !== false) {
        await this.versionManager.createVersion(imageId, {
          description: `Rotación de ${angle} grados`,
          operation: 'rotate'
        });
      }
      
      // Generar ruta de salida
      const outputFileName = `rotated_${imageId}_${angle}_${Date.now()}.jpg`;
      const outputPath = path.join(this.config.tempDir, outputFileName);
      
      // Rotar la imagen con Sharp
      await sharp(imagePath)
        .rotate(angle, {
          background: options.background || { r: 255, g: 255, b: 255, alpha: 1 }
        })
        .toFile(outputPath);
      
      // Actualizar información en SPM
      const updateResult = await this.spmAdapter.updateElement(imageId, {
        path: outputPath
      });
      
      return {
        success: true,
        image_id: imageId,
        output_path: outputPath,
        angle: angle,
        updated_element: updateResult
      };
    } catch (error) {
      console.error(`Error rotando imagen ${imageId}:`, error);
      throw error;
    }
  }
}

module.exports = { ImageEditor };