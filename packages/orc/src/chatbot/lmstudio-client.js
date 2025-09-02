// src/chatbot/lmstudio-client.js
// Cliente API para LMStudio con modelo Mistral 7B Instruct

const axios = require('axios');

class LMStudioClient {
  /**
   * Constructor del cliente LMStudio
   * @param {Object} config - Configuración del cliente
   */
  constructor(config = {}) {
    this.config = {
      baseUrl: config.baseUrl || 'http://localhost:1234',
      model: config.model || 'mistral-7b-instruct',
      timeout: config.timeout || 30000,
      maxRetries: config.maxRetries || 3,
      retryDelay: config.retryDelay || 1000,
      enableOptionalFeatures: config.enableOptionalFeatures !== false, // Por defecto habilitado
      optionalFeatureTimeout: config.optionalFeatureTimeout || 5000,
      ...config
    };
    
    // Validar configuración
    if (!this.config.baseUrl || typeof this.config.baseUrl !== 'string') {
      throw new Error('URL base inválida: se requiere una cadena no vacía');
    }
    
    if (!this.config.model || typeof this.config.model !== 'string') {
      throw new Error('Modelo inválido: se requiere una cadena no vacía');
    }
    
    if (typeof this.config.timeout !== 'number' || this.config.timeout <= 0) {
      throw new Error('Timeout inválido: debe ser un número positivo');
    }
    
    if (typeof this.config.maxRetries !== 'number' || this.config.maxRetries < 0) {
      throw new Error('Número máximo de reintentos inválido: debe ser un número no negativo');
    }
    
    if (typeof this.config.retryDelay !== 'number' || this.config.retryDelay < 0) {
      throw new Error('Retraso de reintento inválido: debe ser un número no negativo');
    }
    
    this.client = axios.create({
      baseURL: this.config.baseUrl,
      timeout: this.config.timeout,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    this.isInitialized = false;
    this.optionalFeaturesStatus = new Map(); // Estado de características opcionales
  }

  /**
   * Inicializa el cliente LMStudio con manejo de errores mejorado
   * @returns {Promise<void>}
   */
  async initialize() {
    try {
      console.log('Inicializando cliente LMStudio...');
      
      // Verificar disponibilidad del servicio
      const available = await this.isAvailable();
      if (!available) {
        throw new Error('Servicio LMStudio no disponible');
      }
      
      this.isInitialized = true;
      console.log('Cliente LMStudio inicializado correctamente');
    } catch (error) {
      console.error('Error inicializando cliente LMStudio:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('available')) {
        throw new Error(`Servicio LMStudio no disponible: ${error.message}`);
      } else if (error.message.includes('connection')) {
        throw new Error(`Error de conexión al inicializar LMStudio: ${error.message}`);
      } else if (error.message.includes('timeout')) {
        throw new Error(`Tiempo de espera agotado al inicializar LMStudio: ${error.message}`);
      }
      
      throw new Error(`Fallo en inicialización del cliente LMStudio: ${error.message}`);
    }
  }

  /**
   * Cierra el cliente LMStudio con manejo de errores mejorado
   * @returns {Promise<void>}
   */
  async close() {
    try {
      console.log('Cerrando cliente LMStudio...');
      
      // Limpiar recursos si es necesario
      this.isInitialized = false;
      console.log('Cliente LMStudio cerrado correctamente');
    } catch (error) {
      console.error('Error cerrando cliente LMStudio:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('close')) {
        throw new Error(`Error al cerrar cliente LMStudio: ${error.message}`);
      }
      
      throw new Error(`Fallo en cierre del cliente LMStudio: ${error.message}`);
    }
  }

  /**
   * Envía un mensaje al modelo Mistral 7B con manejo de errores mejorado
   * @param {string} prompt - Prompt para el modelo
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<string>} Respuesta del modelo
   */
  async sendMessage(prompt, options = {}) {
    // Validar entrada
    if (!prompt || typeof prompt !== 'string') {
      throw new Error('Prompt inválido: se requiere una cadena no vacía');
    }
    
    if (typeof options !== 'object') {
      throw new Error('Opciones inválidas: se requiere un objeto');
    }
    
    if (!this.isInitialized) {
      throw new Error('Cliente LMStudio no inicializado');
    }
    
    let lastError;
    
    // Intentar con reintentos
    for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
      try {
        const requestBody = {
          model: this.config.model,
          messages: [
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: options.temperature || 0.7,
          max_tokens: options.maxTokens || 2048,
          stream: false
        };

        const response = await this.client.post('/v1/chat/completions', requestBody);
        
        if (response.data && response.data.choices && response.data.choices.length > 0) {
          return response.data.choices[0].message.content;
        } else {
          throw new Error('Respuesta inválida del modelo: no se encontraron opciones');
        }
      } catch (error) {
        lastError = error;
        console.warn(`Intento ${attempt} de enviar mensaje a LMStudio fallido:`, error.message);
        
        // Manejo específico de errores según el tipo
        if (error.code === 'ECONNREFUSED') {
          console.warn(`Conexión rechusada al enviar mensaje a LMStudio: ${error.message}`);
        } else if (error.code === 'ETIMEDOUT') {
          console.warn(`Tiempo de espera agotado al enviar mensaje a LMStudio: ${error.message}`);
        } else if (error.response && error.response.status === 429) {
          console.warn(`Límite de tasa excedido al enviar mensaje a LMStudio: ${error.message}`);
          // Esperar más tiempo antes de reintentar
          const delay = Math.pow(2, attempt) * this.config.retryDelay * 2;
          console.log(`Reintentando en ${delay}ms debido a límite de tasa...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        if (attempt < this.config.maxRetries) {
          // Esperar antes de reintentar (exponential backoff)
          const delay = Math.pow(2, attempt - 1) * this.config.retryDelay;
          console.log(`Reintentando en ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    console.error('Error enviando mensaje a LMStudio:', lastError.message);
    
    // Manejo específico de errores según el tipo
    if (lastError.code === 'ECONNREFUSED') {
      throw new Error(`No se puede conectar al servicio LMStudio: ${lastError.message}`);
    } else if (lastError.code === 'ETIMEDOUT') {
      throw new Error(`Tiempo de espera agotado al enviar mensaje a LMStudio: ${lastError.message}`);
    } else if (lastError.response && lastError.response.status === 429) {
      throw new Error(`Límite de tasa excedido al enviar mensaje a LMStudio: ${lastError.message}`);
    }
    
    throw new Error(`Fallo al enviar mensaje a LMStudio después de ${this.config.maxRetries} intentos: ${lastError.message}`);
  }

  /**
   * Envía un mensaje con contexto al modelo con manejo de errores mejorado
   * @param {string} systemPrompt - Prompt del sistema
   * @param {string} userPrompt - Prompt del usuario
   * @param {Object} options - Opciones adicionales
   * @returns {Promise<string>} Respuesta del modelo
   */
  async sendMessageWithContext(systemPrompt, userPrompt, options = {}) {
    // Validar entrada
    if (!systemPrompt || typeof systemPrompt !== 'string') {
      throw new Error('Prompt del sistema inválido: se requiere una cadena no vacía');
    }
    
    if (!userPrompt || typeof userPrompt !== 'string') {
      throw new Error('Prompt del usuario inválido: se requiere una cadena no vacía');
    }
    
    if (typeof options !== 'object') {
      throw new Error('Opciones inválidas: se requiere un objeto');
    }
    
    if (!this.isInitialized) {
      throw new Error('Cliente LMStudio no inicializado');
    }
    
    let lastError;
    
    // Intentar con reintentos
    for (let attempt = 1; attempt <= this.config.maxRetries; attempt++) {
      try {
        const requestBody = {
          model: this.config.model,
          messages: [
            {
              role: "system",
              content: systemPrompt
            },
            {
              role: "user",
              content: userPrompt
            }
          ],
          temperature: options.temperature || 0.7,
          max_tokens: options.maxTokens || 2048,
          stream: false
        };

        const response = await this.client.post('/v1/chat/completions', requestBody);
        
        if (response.data && response.data.choices && response.data.choices.length > 0) {
          return response.data.choices[0].message.content;
        } else {
          throw new Error('Respuesta inválida del modelo: no se encontraron opciones');
        }
      } catch (error) {
        lastError = error;
        console.warn(`Intento ${attempt} de enviar mensaje con contexto a LMStudio fallido:`, error.message);
        
        // Manejo específico de errores según el tipo
        if (error.code === 'ECONNREFUSED') {
          console.warn(`Conexión rechusada al enviar mensaje con contexto a LMStudio: ${error.message}`);
        } else if (error.code === 'ETIMEDOUT') {
          console.warn(`Tiempo de espera agotado al enviar mensaje con contexto a LMStudio: ${error.message}`);
        } else if (error.response && error.response.status === 429) {
          console.warn(`Límite de tasa excedido al enviar mensaje con contexto a LMStudio: ${error.message}`);
          // Esperar más tiempo antes de reintentar
          const delay = Math.pow(2, attempt) * this.config.retryDelay * 2;
          console.log(`Reintentando en ${delay}ms debido a límite de tasa...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          continue;
        }
        
        if (attempt < this.config.maxRetries) {
          // Esperar antes de reintentar (exponential backoff)
          const delay = Math.pow(2, attempt - 1) * this.config.retryDelay;
          console.log(`Reintentando en ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }
    
    console.error('Error enviando mensaje con contexto a LMStudio:', lastError.message);
    
    // Manejo específico de errores según el tipo
    if (lastError.code === 'ECONNREFUSED') {
      throw new Error(`No se puede conectar al servicio LMStudio: ${lastError.message}`);
    } else if (lastError.code === 'ETIMEDOUT') {
      throw new Error(`Tiempo de espera agotado al enviar mensaje con contexto a LMStudio: ${lastError.message}`);
    } else if (lastError.response && lastError.response.status === 429) {
      throw new Error(`Límite de tasa excedido al enviar mensaje con contexto a LMStudio: ${lastError.message}`);
    }
    
    throw new Error(`Fallo al enviar mensaje con contexto a LMStudio después de ${this.config.maxRetries} intentos: ${lastError.message}`);
  }

  /**
   * Verifica si el servicio LMStudio está disponible con manejo de errores mejorado
   * @returns {Promise<boolean>} Estado de disponibilidad
   */
  async isAvailable() {
    try {
      await this.client.get('/v1/models', { timeout: 5000 });
      return true;
    } catch (error) {
      console.error('LMStudio no disponible:', error.message);
      
      // Manejo específico de errores según el tipo
      if (error.code === 'ECONNREFUSED') {
        console.warn(`Conexión rechusada al verificar disponibilidad de LMStudio: ${error.message}`);
      } else if (error.code === 'ETIMEDOUT') {
        console.warn(`Tiempo de espera agotado al verificar disponibilidad de LMStudio: ${error.message}`);
      }
      
      return false;
    }
  }

  /**
   * Obtiene la lista de modelos disponibles con manejo de errores mejorado
   * @returns {Promise<Array>} Lista de modelos
   */
  async getModels() {
    try {
      const response = await this.client.get('/v1/models');
      return response.data.data || [];
    } catch (error) {
      console.error('Error obteniendo modelos de LMStudio:', error.message);
      
      // Manejo específico de errores según el tipo
      if (error.code === 'ECONNREFUSED') {
        throw new Error(`No se puede conectar al servicio LMStudio: ${error.message}`);
      } else if (error.code === 'ETIMEDOUT') {
        throw new Error(`Tiempo de espera agotado al obtener modelos: ${error.message}`);
      }
      
      return [];
    }
  }

  /**
   * Actualiza la configuración del cliente con manejo de errores mejorado
   * @param {Object} newConfig - Nueva configuración
   */
  updateConfig(newConfig) {
    if (!newConfig || typeof newConfig !== 'object') {
      throw new Error('Configuración inválida: se requiere un objeto');
    }
    
    try {
      this.config = {
        ...this.config,
        ...newConfig
      };
      
      // Validar nueva configuración
      if (!this.config.baseUrl || typeof this.config.baseUrl !== 'string') {
        throw new Error('URL base inválida: se requiere una cadena no vacía');
      }
      
      if (!this.config.model || typeof this.config.model !== 'string') {
        throw new Error('Modelo inválido: se requiere una cadena no vacía');
      }
      
      if (typeof this.config.timeout !== 'number' || this.config.timeout <= 0) {
        throw new Error('Timeout inválido: debe ser un número positivo');
      }
      
      if (typeof this.config.maxRetries !== 'number' || this.config.maxRetries < 0) {
        throw new Error('Número máximo de reintentos inválido: debe ser un número no negativo');
      }
      
      if (typeof this.config.retryDelay !== 'number' || this.config.retryDelay < 0) {
        throw new Error('Retraso de reintento inválido: debe ser un número no negativo');
      }
      
      // Actualizar cliente axios con nueva configuración
      this.client = axios.create({
        baseURL: this.config.baseUrl,
        timeout: this.config.timeout,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    } catch (error) {
      console.error('Error actualizando configuración:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación al actualizar configuración: ${error.message}`);
      }
      
      throw new Error(`Fallo al actualizar configuración: ${error.message}`);
    }
  }
  
  /**
   * Verifica si el cliente está inicializado
   * @returns {boolean} Estado de inicialización
   */
  isClientInitialized() {
    return this.isInitialized;
  }

  /**
   * Ejecuta una operación opcional con degradación elegante
   * @param {Function} operation - Operación opcional
   * @param {string} featureName - Nombre de la característica opcional
   * @param {any} defaultValue - Valor por defecto si la operación falla
   * @param {number} timeoutMs - Tiempo máximo de espera en ms
   * @returns {Promise<any>} Resultado de la operación o valor por defecto
   */
  async executeOptionalFeature(operation, featureName, defaultValue = null, timeoutMs = this.config.optionalFeatureTimeout) {
    // Verificar si las características opcionales están habilitadas
    if (!this.config.enableOptionalFeatures) {
      console.debug(`Característica opcional ${featureName} deshabilitada, usando valor por defecto`);
      return defaultValue;
    }
    
    // Verificar si esta característica específica está deshabilitada
    if (this.optionalFeaturesStatus.has(featureName) && 
        this.optionalFeaturesStatus.get(featureName) === 'disabled') {
      console.debug(`Característica opcional ${featureName} específicamente deshabilitada, usando valor por defecto`);
      return defaultValue;
    }
    
    try {
      // Ejecutar con timeout
      const result = await Promise.race([
        operation(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), timeoutMs)
        )
      ]).catch(() => defaultValue);
      
      // Marcar característica como disponible
      this.optionalFeaturesStatus.set(featureName, 'available');
      return result;
    } catch (error) {
      // Marcar característica como fallida
      this.optionalFeaturesStatus.set(featureName, 'failed');
      console.warn(`Característica opcional ${featureName} fallida, usando valor por defecto: ${error.message}`);
      return defaultValue;
    }
  }

  /**
   * Deshabilita una característica opcional específica
   * @param {string} featureName - Nombre de la característica a deshabilitar
   */
  disableOptionalFeature(featureName) {
    this.optionalFeaturesStatus.set(featureName, 'disabled');
    console.log(`Característica opcional ${featureName} deshabilitada`);
  }

  /**
   * Habilita una característica opcional específica
   * @param {string} featureName - Nombre de la característica a habilitar
   */
  enableOptionalFeature(featureName) {
    this.optionalFeaturesStatus.set(featureName, 'available');
    console.log(`Característica opcional ${featureName} habilitada`);
  }

  /**
   * Obtiene el estado de las características opcionales
   * @returns {Map} Estado de las características opcionales
   */
  getOptionalFeaturesStatus() {
    return new Map(this.optionalFeaturesStatus);
  }
}

module.exports = LMStudioClient;