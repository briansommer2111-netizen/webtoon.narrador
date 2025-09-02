// src/config/gcm-config.js
// Configuración del módulo GCM

module.exports = {
  // Configuración general
  general: {
    moduleName: 'GCM - Gestión de Contenido Multimedia',
    version: '1.0.0',
    debug: process.env.GCM_DEBUG === 'true' || false,
    logLevel: process.env.GCM_LOG_LEVEL || 'info'
  },

  // Configuración de SPM
  spm: {
    enabled: true,
    basePath: '../SPM',
    mediaPath: '../SPM/media',
    timeout: 5000 // 5 segundos
  },

  // Configuración de Google Drive
  drive: {
    enabled: process.env.GCM_DRIVE_ENABLED === 'true' || false,
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/oauth2callback',
    inputFolderId: process.env.GOOGLE_INPUT_FOLDER_ID || 'input-folder-id',
    outputFolderId: process.env.GOOGLE_OUTPUT_FOLDER_ID || 'output-folder-id',
    checkInterval: 5 * 60 * 1000 // 5 minutos
  },

  // Configuración de tipos de contenido
  contentTypes: {
    tts: {
      name: 'Texto a Voz',
      description: 'Generación de audio a partir de texto',
      enabled: true,
      maxSize: 100 * 1024 * 1024, // 100MB
      allowedMimeTypes: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
      allowedExtensions: ['mp3', 'wav', 'ogg']
    },
    image: {
      name: 'Generación de Imágenes',
      description: 'Generación de imágenes a partir de texto',
      enabled: true,
      maxSize: 20 * 1024 * 1024, // 20MB
      allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif'],
      allowedExtensions: ['jpg', 'jpeg', 'png', 'gif']
    }
  },

  // Configuración de validación
  validation: {
    maxFileNameLength: 255,
    allowedPathChars: /^[a-zA-Z0-9_\-\.\/]+$/,
    tempDir: './temp',
    cleanupTempFiles: true
  },

  // Configuración de renombrado
  renaming: {
    useSPMStructure: true,
    maxLength: 100,
    replaceSpaces: true,
    spaceReplacement: '_',
    toLowerCase: true
  },

  // Configuración de integración con LLM
  llm: {
    enabled: true,
    provider: 'local', // 'local' para Mistral 7B, 'openai' para OpenAI, etc.
    local: {
      baseUrl: process.env.LLM_BASE_URL || 'http://localhost:1234',
      model: process.env.LLM_MODEL || 'mistral-7b-instruct',
      timeout: 30000, // 30 segundos
      maxTokens: 2048,
      temperature: 0.7
    },
    openai: {
      apiKey: process.env.OPENAI_API_KEY || '',
      model: 'gpt-3.5-turbo',
      timeout: 30000,
      maxTokens: 2048
    }
  },

  // Configuración de categorización
  categorization: {
    useNLP: true,
    confidenceThreshold: 0.7,
    fallbackToRules: true,
    maxTags: 10
  },

  // Configuración de almacenamiento
  storage: {
    tempDir: './temp',
    maxTempFiles: 100,
    cleanupInterval: 60 * 60 * 1000 // 1 hora
  },

  // Configuración de monitoreo
  monitoring: {
    checkDriveInterval: 5 * 60 * 1000, // 5 minutos
    maxRetries: 3,
    retryDelay: 5000 // 5 segundos
  }
};