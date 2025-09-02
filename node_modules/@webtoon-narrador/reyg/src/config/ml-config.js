// src/config/ml-config.js
// Configuración para integración con modelos de lenguaje

const mlConfig = {
  // Configuración para LMStudio
  lmstudio: {
    baseUrl: process.env.LMSTUDIO_URL || 'http://localhost:1234',
    defaultModel: process.env.LMSTUDIO_MODEL || 'mistral-7b-instruct',
    apiEndpoint: '/v1/chat/completions',
    timeout: parseInt(process.env.LMSTUDIO_TIMEOUT) || 30000,
    defaultTemperature: parseFloat(process.env.LMSTUDIO_TEMPERATURE) || 0.3,
    defaultMaxTokens: parseInt(process.env.LMSTUDIO_MAX_TOKENS) || 2000
  },
  
  // Configuración para bibliotecas NLP locales
  localNLP: {
    useNatural: process.env.USE_NATURAL !== 'false',
    useCompromise: process.env.USE_COMPROMISE !== 'false',
    tokenizer: 'WordTokenizer',
    tagger: 'BrillPOSTagger'
  },
  
  // Configuración de fallback
  fallback: {
    useRuleBased: true,
    useLocalNLP: true,
    fallbackToBasic: true
  },
  
  // Configuración de caché
  cache: {
    enableEntityCache: process.env.ENABLE_ENTITY_CACHE !== 'false',
    cacheTTL: parseInt(process.env.CACHE_TTL) || 3600000, // 1 hora por defecto
    maxCacheSize: parseInt(process.env.MAX_CACHE_SIZE) || 1000
  },
  
  // Configuración de procesamiento
  processing: {
    maxTextLength: parseInt(process.env.MAX_TEXT_LENGTH) || 100000, // 100KB
    chunkSize: parseInt(process.env.CHUNK_SIZE) || 5000, // 5KB por chunk
    parallelProcessing: process.env.PARALLEL_PROCESSING === 'true',
    maxParallelChunks: parseInt(process.env.MAX_PARALLEL_CHUNKS) || 5
  }
};

module.exports = { mlConfig };