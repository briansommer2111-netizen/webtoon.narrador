// src/config/emv-config.js
// Configuración del módulo EmV

module.exports = {
  // Configuración general
  general: {
    moduleName: 'EmV - Ensamblador de Videos',
    version: '1.0.0',
    debug: process.env.EMV_DEBUG === 'true' || false,
    logLevel: process.env.EMV_LOG_LEVEL || 'info'
  },

  // Configuración de SPM
  spm: {
    enabled: true,
    basePath: '../SPM',
    mediaPath: '../SPM/media',
    timeout: 5000 // 5 segundos
  },

  // Configuración de FFmpeg
  ffmpeg: {
    enabled: true,
    ffmpegPath: process.env.FFMPEG_PATH || null,
    ffprobePath: process.env.FFPROBE_PATH || null,
    threads: process.env.FFMPEG_THREADS || 4,
    tempDir: './temp/ffmpeg',
    presets: {
      fast: {
        videoCodec: 'libx264',
        preset: 'ultrafast',
        tune: 'zerolatency'
      },
      balanced: {
        videoCodec: 'libx264',
        preset: 'medium',
        tune: 'film'
      },
      quality: {
        videoCodec: 'libx264',
        preset: 'slow',
        tune: 'film'
      }
    }
  },

  // Configuración de mejora de imágenes
  imageEnhancement: {
    enabled: process.env.IMAGE_ENHANCEMENT_ENABLED === 'true' || false,
    modelPath: './models/realesrgan',
    scale: 2,
    batchSize: 5,
    tempDir: './temp/enhancement'
  },

  // Configuración de video por defecto
  videoDefaults: {
    width: 1920,
    height: 1080,
    fps: 30,
    bitrate: '5000k',
    codec: 'libx264',
    pixelFormat: 'yuv420p'
  },

  // Configuración de audio por defecto
  audioDefaults: {
    codec: 'aac',
    bitrate: '192k',
    sampleRate: 44100,
    channels: 2
  },

  // Configuración de transiciones
  transitions: {
    enabled: true,
    defaultDuration: 1, // segundos
    defaultType: 'fade',
    supportedTypes: ['fade', 'slide', 'zoom']
  },

  // Configuración de procesamiento
  processing: {
    parallelLimit: 3, // Máximo número de escenas procesadas en paralelo
    tempDir: './temp',
    cleanupTempFiles: true,
    retryAttempts: 3,
    retryDelay: 1000 // 1 segundo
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