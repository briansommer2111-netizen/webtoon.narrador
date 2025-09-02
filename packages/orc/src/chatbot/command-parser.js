// src/chatbot/command-parser.js
// Analizador de comandos en lenguaje natural para el chatbot

class CommandParser {
  /**
   * Constructor del analizador de comandos
   * @param {Object} config - Configuración del analizador
   */
  constructor(config = {}) {
    this.config = {
      enableOptionalFeatures: config.enableOptionalFeatures !== false, // Por defecto habilitado
      ...config
    };
    
    // Comandos reconocidos por el sistema
    this.commands = {
      'create_project': {
        patterns: [
          /crear.*proyecto/i,
          /nuevo.*proyecto/i,
          /create.*project/i,
          /new.*project/i
        ],
        description: 'Crear un nuevo proyecto',
        parameters: ['name', 'description']
      },
      'process_text': {
        patterns: [
          /procesar.*texto/i,
          /analizar.*texto/i,
          /process.*text/i,
          /analyze.*text/i
        ],
        description: 'Procesar texto para extracción de entidades y segmentación de escenas',
        parameters: ['text']
      },
      'generate_content': {
        patterns: [
          /generar.*contenido/i,
          /crear.*imagenes/i,
          /generar.*imagenes/i,
          /generate.*content/i,
          /create.*images/i
        ],
        description: 'Generar contenido multimedia (imágenes, audio)',
        parameters: []
      },
      'assemble_video': {
        patterns: [
          /ensamblar.*video/i,
          /crear.*video/i,
          /ensamblaje.*video/i,
          /assemble.*video/i,
          /create.*video/i
        ],
        description: 'Ensamblar videos a partir de contenido generado',
        parameters: []
      },
      'edit_content': {
        patterns: [
          /editar.*contenido/i,
          /modificar.*video/i,
          /cortar.*video/i,
          /edit.*content/i,
          /modify.*video/i
        ],
        description: 'Editar contenido multimedia',
        parameters: ['type', 'edits']
      },
      'list_projects': {
        patterns: [
          /listar.*proyectos/i,
          /ver.*proyectos/i,
          /mostrar.*proyectos/i,
          /list.*projects/i,
          /show.*projects/i
        ],
        description: 'Listar todos los proyectos',
        parameters: []
      },
      'get_status': {
        patterns: [
          /estado.*proyecto/i,
          /estado.*actual/i,
          /progreso.*proyecto/i,
          /project.*status/i,
          /current.*status/i
        ],
        description: 'Obtener el estado actual del proyecto',
        parameters: []
      },
      'delete_project': {
        patterns: [
          /eliminar.*proyecto/i,
          /borrar.*proyecto/i,
          /delete.*project/i,
          /remove.*project/i
        ],
        description: 'Eliminar un proyecto',
        parameters: ['projectId']
      },
      'save_project': {
        patterns: [
          /guardar.*proyecto/i,
          /save.*project/i
        ],
        description: 'Guardar los cambios en un proyecto',
        parameters: ['projectId', 'data']
      }
    };
    
    this.optionalFeaturesStatus = new Map(); // Estado de características opcionales
  }

  /**
   * Analiza un mensaje de usuario para identificar comandos con manejo de errores mejorado
   * @param {string} message - Mensaje del usuario
   * @returns {Object|null} Comando identificado o null si no se reconoce
   */
  parseCommand(message) {
    try {
      // Validar entrada
      if (!message || typeof message !== 'string') {
        throw new Error('Mensaje inválido: se requiere una cadena no vacía');
      }
      
      const lowerMessage = message.toLowerCase();
      
      // Buscar coincidencias con patrones de comandos
      for (const [commandName, commandInfo] of Object.entries(this.commands)) {
        for (const pattern of commandInfo.patterns) {
          if (pattern.test(lowerMessage)) {
            return {
              name: commandName,
              description: commandInfo.description,
              parameters: this.extractParameters(message, commandInfo.parameters),
              originalMessage: message
            };
          }
        }
      }
      
      // Si no se reconoce ningún comando específico, devolver comando general
      return {
        name: 'general_query',
        description: 'Consulta general',
        parameters: { query: message },
        originalMessage: message
      };
    } catch (error) {
      console.error('Error analizando comando:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en análisis de comando: ${error.message}`);
      }
      
      // Devolver comando general en caso de error
      return {
        name: 'general_query',
        description: 'Consulta general',
        parameters: { query: message },
        originalMessage: message
      };
    }
  }

  /**
   * Extrae parámetros del mensaje basado en el contexto con manejo de errores mejorado
   * @param {string} message - Mensaje del usuario
   * @param {Array} parameterNames - Nombres de parámetros esperados
   * @returns {Object} Parámetros extraídos
   */
  extractParameters(message, parameterNames) {
    try {
      const parameters = {};
      
      // Validar entrada
      if (!message || typeof message !== 'string') {
        throw new Error('Mensaje inválido');
      }
      
      if (!Array.isArray(parameterNames)) {
        throw new Error('Lista de parámetros inválida');
      }
      
      // Esta es una implementación mejorada que usa técnicas de NLP básicas
      
      if (parameterNames.includes('name')) {
        // Buscar nombre del proyecto (palabras después de "proyecto" o "project")
        const nameMatch = message.match(/(?:proyecto|project)\s+["']?([^"'\n]+)/i);
        if (nameMatch) {
          parameters.name = nameMatch[1].trim();
        } else {
          // Buscar nombre entre comillas
          const quotedName = message.match(/["']([^"']+)["']/);
          if (quotedName) {
            parameters.name = quotedName[1].trim();
          }
        }
      }
      
      if (parameterNames.includes('description')) {
        // Buscar descripción (palabras después de "descripción" o "description")
        const descMatch = message.match(/(?:descripción|description)\s+["']?([^"'\n]+)/i);
        if (descMatch) {
          parameters.description = descMatch[1].trim();
        }
      }
      
      if (parameterNames.includes('text')) {
        // Para procesamiento de texto, usar el mensaje completo
        parameters.text = message;
      }
      
      if (parameterNames.includes('projectId')) {
        // Buscar ID de proyecto (formato UUID o similar)
        const idMatch = message.match(/([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})/i);
        if (idMatch) {
          parameters.projectId = idMatch[1];
        } else {
          // Buscar ID como palabra después de "proyecto" o "project"
          const wordIdMatch = message.match(/(?:proyecto|project)\s+(\w+)/i);
          if (wordIdMatch) {
            parameters.projectId = wordIdMatch[1];
          }
        }
      }
      
      if (parameterNames.includes('data')) {
        // Para datos, usar el mensaje completo
        parameters.data = message;
      }
      
      if (parameterNames.includes('type')) {
        // Buscar tipo de contenido (video, audio, imagen)
        if (/video/i.test(message)) {
          parameters.type = 'video';
        } else if (/audio/i.test(message)) {
          parameters.type = 'audio';
        } else if (/imagen|image/i.test(message)) {
          parameters.type = 'image';
        } else if (/metadatos|metadata/i.test(message)) {
          parameters.type = 'metadata';
        }
      }
      
      if (parameterNames.includes('edits')) {
        // Para ediciones, usar el mensaje completo
        parameters.edits = message;
      }
      
      return parameters;
    } catch (error) {
      console.error('Error extrayendo parámetros:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en extracción de parámetros: ${error.message}`);
      }
      
      return {};
    }
  }

  /**
   * Obtiene la lista de comandos disponibles con manejo de errores mejorado
   * @returns {Array} Lista de comandos
   */
  getAvailableCommands() {
    try {
      return Object.entries(this.commands).map(([name, info]) => ({
        name: name,
        description: info.description,
        parameters: info.parameters
      }));
    } catch (error) {
      console.error('Error obteniendo comandos disponibles:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('mapping')) {
        throw new Error(`Error al mapear comandos disponibles: ${error.message}`);
      }
      
      return [];
    }
  }

  /**
   * Agrega un nuevo comando al analizador con manejo de errores mejorado
   * @param {string} name - Nombre del comando
   * @param {Object} commandInfo - Información del comando
   */
  addCommand(name, commandInfo) {
    try {
      // Validar entrada
      if (!name || typeof name !== 'string') {
        throw new Error('Nombre de comando inválido');
      }
      
      if (!commandInfo || typeof commandInfo !== 'object') {
        throw new Error('Información de comando inválida');
      }
      
      if (!Array.isArray(commandInfo.patterns)) {
        throw new Error('Patrones de comando inválidos: se requiere un arreglo');
      }
      
      if (!commandInfo.description || typeof commandInfo.description !== 'string') {
        throw new Error('Descripción de comando inválida');
      }
      
      if (!Array.isArray(commandInfo.parameters)) {
        throw new Error('Parámetros de comando inválidos: se requiere un arreglo');
      }
      
      this.commands[name] = commandInfo;
    } catch (error) {
      console.error('Error agregando comando:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación al agregar comando: ${error.message}`);
      }
      
      throw new Error(`Fallo al agregar comando: ${error.message}`);
    }
  }

  /**
   * Elimina un comando del analizador con manejo de errores mejorado
   * @param {string} name - Nombre del comando
   */
  removeCommand(name) {
    try {
      // Validar entrada
      if (!name || typeof name !== 'string') {
        throw new Error('Nombre de comando inválido');
      }
      
      if (this.commands[name]) {
        delete this.commands[name];
      }
    } catch (error) {
      console.error('Error eliminando comando:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación al eliminar comando: ${error.message}`);
      }
      
      throw new Error(`Fallo al eliminar comando: ${error.message}`);
    }
  }
  
  /**
   * Verifica si un comando existe
   * @param {string} name - Nombre del comando
   * @returns {boolean} Si el comando existe
   */
  hasCommand(name) {
    return !!this.commands[name];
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

module.exports = CommandParser;