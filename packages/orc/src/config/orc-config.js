// src/config/orc-config.js
// Configuración del módulo OrC

const defaultConfig = {
  // Configuración del servidor
  server: {
    port: process.env.ORC_PORT || 3000,
    host: process.env.ORC_HOST || 'localhost',
    cors: {
      origin: process.env.ORC_CORS_ORIGIN || '*',
      credentials: process.env.ORC_CORS_CREDENTIALS === 'true'
    }
  },
  
  // Configuración de TSPM
  tspm: {
    cacheEnabled: process.env.ORC_TSPM_CACHE_ENABLED !== 'false',
    loggingEnabled: process.env.ORC_TSPM_LOGGING_ENABLED !== 'false',
    spmPath: process.env.ORC_TSPM_SPM_PATH || '../spm'
  },
  
  // Configuración del chatbot
  chatbot: {
    lmstudio: {
      baseUrl: process.env.ORC_LMSTUDIO_BASE_URL || 'http://localhost:1234',
      model: process.env.ORC_LMSTUDIO_MODEL || 'mistral-7b-instruct',
      timeout: parseInt(process.env.ORC_LMSTUDIO_TIMEOUT) || 30000
    },
    context: {
      maxHistory: parseInt(process.env.ORC_CHATBOT_MAX_HISTORY) || 20
    }
  },
  
  // Configuración de monitoreo
  monitoring: {
    logLevel: process.env.ORC_LOG_LEVEL || 'info',
    metrics: {
      collectInterval: parseInt(process.env.ORC_METRICS_COLLECT_INTERVAL) || 60000
    }
  },
  
  // Configuración de módulos
  modules: {
    reyg: {
      timeout: parseInt(process.env.ORC_REYG_TIMEOUT) || 30000
    },
    gcm: {
      timeout: parseInt(process.env.ORC_GCM_TIMEOUT) || 60000
    },
    emv: {
      timeout: parseInt(process.env.ORC_EMV_TIMEOUT) || 120000
    },
    recm: {
      timeout: parseInt(process.env.ORC_RECM_TIMEOUT) || 60000
    }
  },
  
  // Configuración de recursos
  resources: {
    tempDir: process.env.ORC_TEMP_DIR || './temp',
    maxConcurrent: parseInt(process.env.ORC_MAX_CONCURRENT) || 4
  }
};

/**
 * Obtiene la configuración del módulo OrC
 * @param {Object} overrides - Configuración adicional para sobrescribir
 * @returns {Object} Configuración final
 */
function getConfig(overrides = {}) {
  return {
    ...defaultConfig,
    ...overrides,
    server: {
      ...defaultConfig.server,
      ...overrides.server
    },
    tspm: {
      ...defaultConfig.tspm,
      ...overrides.tspm
    },
    chatbot: {
      ...defaultConfig.chatbot,
      ...overrides.chatbot,
      lmstudio: {
        ...defaultConfig.chatbot.lmstudio,
        ...overrides.chatbot?.lmstudio
      },
      context: {
        ...defaultConfig.chatbot.context,
        ...overrides.chatbot?.context
      }
    },
    monitoring: {
      ...defaultConfig.monitoring,
      ...overrides.monitoring,
      metrics: {
        ...defaultConfig.monitoring.metrics,
        ...overrides.monitoring?.metrics
      }
    },
    modules: {
      ...defaultConfig.modules,
      ...overrides.modules,
      reyg: {
        ...defaultConfig.modules.reyg,
        ...overrides.modules?.reyg
      },
      gcm: {
        ...defaultConfig.modules.gcm,
        ...overrides.modules?.gcm
      },
      emv: {
        ...defaultConfig.modules.emv,
        ...overrides.modules?.emv
      },
      recm: {
        ...defaultConfig.modules.recm,
        ...overrides.modules?.recm
      }
    },
    resources: {
      ...defaultConfig.resources,
      ...overrides.resources
    }
  };
}

module.exports = {
  getConfig,
  defaultConfig
};