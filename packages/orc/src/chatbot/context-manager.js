// src/chatbot/context-manager.js
// Gestor de contexto de conversación para el chatbot

class ContextManager {
  /**
   * Constructor del gestor de contexto
   * @param {Object} config - Configuración del gestor
   */
  constructor(config = {}) {
    this.config = {
      maxHistory: config.maxHistory || 20,
      maxProjectContextAge: config.maxProjectContextAge || 3600000, // 1 hora en ms
      enableOptionalFeatures: config.enableOptionalFeatures !== false, // Por defecto habilitado
      ...config
    };
    
    // Validar configuración
    if (typeof this.config.maxHistory !== 'number' || this.config.maxHistory <= 0) {
      throw new Error('Historial máximo inválido: debe ser un número positivo');
    }
    
    if (typeof this.config.maxProjectContextAge !== 'number' || this.config.maxProjectContextAge <= 0) {
      throw new Error('Edad máxima de contexto de proyecto inválida: debe ser un número positivo');
    }
    
    this.conversationHistory = [];
    this.projectContext = null;
    this.projectContextTimestamp = null;
    this.userPreferences = {};
    this.optionalFeaturesStatus = new Map(); // Estado de características opcionales
  }

  /**
   * Agrega un mensaje al historial de conversación con manejo de errores mejorado
   * @param {Object} message - Mensaje a agregar
   */
  addMessage(message) {
    try {
      // Validar entrada
      if (!message || typeof message !== 'object') {
        throw new Error('Mensaje inválido: se requiere un objeto');
      }
      
      if (!message.role || typeof message.role !== 'string') {
        throw new Error('Rol de mensaje inválido: se requiere una cadena no vacía');
      }
      
      if (!message.content || typeof message.content !== 'string') {
        throw new Error('Contenido de mensaje inválido: se requiere una cadena no vacía');
      }
      
      this.conversationHistory.push({
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString(),
        ...message
      });
      
      // Mantener el historial dentro del límite
      if (this.conversationHistory.length > this.config.maxHistory) {
        this.conversationHistory.shift();
      }
    } catch (error) {
      console.error('Error agregando mensaje al historial:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación al agregar mensaje: ${error.message}`);
      }
      
      // No lanzar error para no interrumpir el flujo principal
    }
  }

  /**
   * Obtiene el historial de conversación con manejo de errores mejorado
   * @returns {Array} Historial de conversación
   */
  getHistory() {
    try {
      return [...this.conversationHistory]; // Devolver copia para evitar modificaciones externas
    } catch (error) {
      console.error('Error obteniendo historial de conversación:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('copy')) {
        throw new Error(`Error al copiar historial de conversación: ${error.message}`);
      }
      
      return [];
    }
  }

  /**
   * Limpia el historial de conversación con manejo de errores mejorado
   */
  clearHistory() {
    try {
      this.conversationHistory = [];
    } catch (error) {
      console.error('Error limpiando historial de conversación:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('clear')) {
        throw new Error(`Error al limpiar historial de conversación: ${error.message}`);
      }
      
      // No lanzar error para no interrumpir el flujo principal
    }
  }

  /**
   * Establece el contexto del proyecto actual con manejo de errores mejorado
   * @param {Object} projectData - Datos del proyecto
   */
  setProjectContext(projectData) {
    try {
      // Validar entrada
      if (!projectData || typeof projectData !== 'object') {
        throw new Error('Datos de proyecto inválidos: se requiere un objeto');
      }
      
      if (!projectData.id || !projectData.name) {
        throw new Error('Datos de proyecto incompletos: se requiere id y name');
      }
      
      this.projectContext = {
        id: projectData.id,
        name: projectData.name,
        description: projectData.description || '',
        status: projectData.status || 'unknown',
        progress: projectData.progress || 0,
        createdAt: projectData.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      this.projectContextTimestamp = Date.now();
    } catch (error) {
      console.error('Error estableciendo contexto de proyecto:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación al establecer contexto de proyecto: ${error.message}`);
      }
      
      // No lanzar error para no interrumpir el flujo principal
    }
  }

  /**
   * Obtiene el contexto del proyecto actual con manejo de errores mejorado
   * @returns {Object} Contexto del proyecto
   */
  getProjectContext() {
    try {
      // Verificar si el contexto ha expirado
      if (this.projectContext && this.projectContextTimestamp) {
        const age = Date.now() - this.projectContextTimestamp;
        if (age > this.config.maxProjectContextAge) {
          console.log('Contexto de proyecto expirado, limpiando...');
          this.projectContext = null;
          this.projectContextTimestamp = null;
          return null;
        }
      }
      
      return this.projectContext ? { ...this.projectContext } : null; // Devolver copia para evitar modificaciones externas
    } catch (error) {
      console.error('Error obteniendo contexto de proyecto:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('copy')) {
        throw new Error(`Error al copiar contexto de proyecto: ${error.message}`);
      }
      
      return null;
    }
  }

  /**
   * Limpia el contexto del proyecto con manejo de errores mejorado
   */
  clearProjectContext() {
    try {
      this.projectContext = null;
      this.projectContextTimestamp = null;
    } catch (error) {
      console.error('Error limpiando contexto de proyecto:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('clear')) {
        throw new Error(`Error al limpiar contexto de proyecto: ${error.message}`);
      }
    }
  }

  /**
   * Construye el contexto completo para el modelo con manejo de errores mejorado
   * @returns {string} Contexto formateado
   */
  buildContext() {
    try {
      let context = '';
      
      // Agregar contexto del proyecto si existe
      const projectContext = this.getProjectContext();
      if (projectContext) {
        context += `Proyecto actual: ${projectContext.name}\n`;
        context += `Descripción: ${projectContext.description}\n`;
        context += `ID: ${projectContext.id}\n`;
        context += `Estado: ${projectContext.status}\n`;
        context += `Progreso: ${projectContext.progress}%\n\n`;
      }
      
      // Agregar historial de conversación
      if (this.conversationHistory.length > 0) {
        context += 'Historial de conversación:\n';
        // Limitar a los últimos 10 mensajes para no sobrecargar el contexto
        const recentHistory = this.conversationHistory.slice(-10);
        for (const message of recentHistory) {
          context += `${message.role}: ${message.content}\n`;
        }
      } else {
        context += 'No hay historial de conversación.\n';
      }
      
      return context;
    } catch (error) {
      console.error('Error construyendo contexto:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('build')) {
        throw new Error(`Error al construir contexto: ${error.message}`);
      }
      
      return 'No se pudo construir el contexto de conversación.';
    }
  }

  /**
   * Actualiza la configuración del gestor con manejo de errores mejorado
   * @param {Object} newConfig - Nueva configuración
   */
  updateConfig(newConfig) {
    try {
      if (!newConfig || typeof newConfig !== 'object') {
        throw new Error('Configuración inválida: se requiere un objeto');
      }
      
      this.config = {
        ...this.config,
        ...newConfig
      };
      
      // Validar nueva configuración
      if (typeof this.config.maxHistory !== 'number' || this.config.maxHistory <= 0) {
        throw new Error('Historial máximo inválido: debe ser un número positivo');
      }
      
      if (typeof this.config.maxProjectContextAge !== 'number' || this.config.maxProjectContextAge <= 0) {
        throw new Error('Edad máxima de contexto de proyecto inválida: debe ser un número positivo');
      }
      
      // Ajustar historial si es necesario
      while (this.conversationHistory.length > this.config.maxHistory) {
        this.conversationHistory.shift();
      }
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
   * Establece preferencias del usuario con manejo de errores mejorado
   * @param {Object} preferences - Preferencias del usuario
   */
  setUserPreferences(preferences) {
    try {
      if (!preferences || typeof preferences !== 'object') {
        throw new Error('Preferencias inválidas: se requiere un objeto');
      }
      
      this.userPreferences = {
        ...this.userPreferences,
        ...preferences
      };
    } catch (error) {
      console.error('Error estableciendo preferencias del usuario:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación al establecer preferencias: ${error.message}`);
      }
    }
  }

  /**
   * Obtiene preferencias del usuario con manejo de errores mejorado
   * @returns {Object} Preferencias del usuario
   */
  getUserPreferences() {
    try {
      return { ...this.userPreferences };
    } catch (error) {
      console.error('Error obteniendo preferencias del usuario:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('copy')) {
        throw new Error(`Error al copiar preferencias del usuario: ${error.message}`);
      }
      
      return {};
    }
  }

  /**
   * Obtiene el contexto formateado para el prompt del modelo con manejo de errores mejorado
   * @returns {Object} Contexto estructurado
   */
  getStructuredContext() {
    try {
      return {
        project: this.getProjectContext(),
        history: this.getHistory().slice(-5), // Últimos 5 mensajes
        preferences: this.getUserPreferences()
      };
    } catch (error) {
      console.error('Error obteniendo contexto estructurado:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('structure')) {
        throw new Error(`Error al estructurar contexto: ${error.message}`);
      }
      
      return {};
    }
  }

  /**
   * Ejecuta una operación opcional con degradación elegante
   * @param {Function} operation - Operación opcional
   * @param {string} featureName - Nombre de la característica opcional
   * @param {any} defaultValue - Valor por defecto si la operación falla
   * @returns {any} Resultado de la operación o valor por defecto
   */
  executeOptionalFeature(operation, featureName, defaultValue = null) {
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
      const result = operation();
      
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

module.exports = ContextManager;