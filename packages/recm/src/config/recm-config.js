// src/config/recm-config.js
// Configuración del módulo RECM

module.exports = {
  // Configuración general
  general: {
    moduleName: 'RECM - Reensamblador y Editor de Contenido Multimedia',
    version: '1.0.0',
    debug: process.env.RECM_DEBUG === 'true' || false,
    logLevel: process.env.RECM_LOG_LEVEL || 'info'
  },

  // Configuración de SPM
  spm: {
    enabled: true,
    basePath: '../SPM',
    mediaPath: '../SPM/media',
    timeout: 5000 // 5 segundos
  },

  // Configuración de versionado
  versioning: {
    autoVersioning: true,
    maxVersions: 10,
    cleanupOldVersions: true,
    versionNamingPattern: 'v{version_number}_{timestamp}'
  },

  // Configuración del editor de video
  videoEditor: {
    enabled: true,
    tempDir: './temp/video',
    threads: 4,
    presets: {
      fast: {
        videoCodec: 'libx264',
        preset: 'ultrafast'
      },
      balanced: {
        videoCodec: 'libx264',
        preset: 'medium'
      },
      quality: {
        videoCodec: 'libx264',
        preset: 'slow'
      }
    },
    supportedTransitions: ['fade', 'slide', 'zoom', 'wipe'],
    maxConcurrentOperations: 3
  },

  // Configuración del editor de audio
  audioEditor: {
    enabled: true,
    tempDir: './temp/audio',
    threads: 2,
    supportedEffects: ['echo', 'bass_boost', 'treble_boost', 'reverb', 'normalize'],
    maxConcurrentOperations: 5
  },

  // Configuración del editor de imágenes
  imageEditor: {
    enabled: true,
    tempDir: './temp/image',
    supportedFilters: ['blur', 'sharpen', 'grayscale', 'sepia', 'brightness', 'contrast'],
    maxConcurrentOperations: 10
  },

  // Configuración del editor de metadatos
  metadataEditor: {
    enabled: true,
    autoSave: true,
    backupBeforeEdit: true,
    supportedEntityTypes: ['character', 'location', 'object', 'scene', 'chapter'],
    maxSearchResults: 100
  },

  // Configuración de procesamiento
  processing: {
    tempDir: './temp',
    cleanupTempFiles: true,
    maxRetries: 3,
    retryDelay: 1000, // 1 segundo
    timeout: 30000 // 30 segundos
  },

  // Configuración de optimización para hardware limitado
  optimization: {
    lowMemoryMode: true,
    batchSize: 5, // Tamaño de lotes para procesamiento
    threadLimit: 4, // Límite de hilos
    memoryLimit: '8GB', // Límite de memoria
    useHardwareAcceleration: false // Deshabilitado para compatibilidad
  },

  // Configuración de almacenamiento
  storage: {
    tempDir: './temp',
    maxTempSize: '10GB',
    cleanupInterval: 3600000 // 1 hora
  }
};