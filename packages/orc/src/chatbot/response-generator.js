// src/chatbot/response-generator.js
// Generador de respuestas formateadas para el chatbot

class ResponseGenerator {
  /**
   * Constructor del generador de respuestas
   * @param {Object} config - Configuración del generador
   */
  constructor(config = {}) {
    this.config = {
      enableOptionalFeatures: config.enableOptionalFeatures !== false, // Por defecto habilitado
      ...config
    };
    
    this.templates = {
      greeting: [
        "¡Hola! Soy tu asistente para Webtoon Narrador. ¿En qué puedo ayudarte?",
        "¡Bienvenido al sistema Webtoon Narrador! Estoy aquí para ayudarte a crear webtoons narrados.",
        "¡Hola! ¿Listo para crear tu webtoon narrado? Puedo ayudarte con todo el proceso."
      ],
      project_created: [
        "¡Proyecto '{name}' creado exitosamente! Ahora puedes procesar tu texto.",
        "Tu proyecto '{name}' está listo. El siguiente paso es procesar el contenido textual.",
        "Proyecto '{name}' creado con éxito. ¿Te gustaría procesar el texto ahora?"
      ],
      text_processed: [
        "Texto procesado exitosamente. Se han identificado {entities} entidades y {scenes} escenas.",
        "Análisis de texto completado. Se encontraron {entities} entidades y se segmentaron {scenes} escenas.",
        "Procesamiento de texto finalizado. Listo para generar contenido multimedia."
      ],
      content_generated: [
        "Contenido multimedia generado exitosamente. Se crearon {assets} archivos.",
        "Generación de contenido completada. Se han generado {assets} elementos multimedia.",
        "Contenido generado con éxito. Ahora puedes ensamblar los videos."
      ],
      video_assembled: [
        "Video ensamblado exitosamente. Puedes encontrar el archivo en {path}",
        "Ensamblaje de video completado. El video final está disponible en {path}",
        "Video creado con éxito. ¿Te gustaría editarlo ahora?"
      ],
      content_edited: [
        "Contenido editado exitosamente. Los cambios se han aplicado correctamente.",
        "Edición completada. El contenido ha sido modificado según tus instrucciones.",
        "Modificaciones aplicadas con éxito al contenido."
      ],
      project_list: [
        "Tienes {count} proyectos:\n{projects}",
        "Lista de proyectos:\n{projects}",
        "Proyectos disponibles:\n{projects}"
      ],
      project_status: [
        "Estado del proyecto '{name}': {status} ({progress}%)",
        "Proyecto '{name}' está en estado {status} con {progress}% de progreso",
        "Avance del proyecto '{name}': {progress}% - {status}"
      ],
      project_deleted: [
        "Proyecto '{name}' eliminado exitosamente.",
        "El proyecto '{name}' ha sido eliminado correctamente.",
        "Proyecto '{name}' borrado con éxito."
      ],
      project_saved: [
        "Proyecto '{name}' guardado exitosamente.",
        "Los cambios en el proyecto '{name}' se han guardado correctamente.",
        "Proyecto '{name}' actualizado con éxito."
      ],
      error: [
        "Lo siento, ocurrió un error: {message}",
        "Ha habido un problema: {message}. ¿Te gustaría intentarlo de nuevo?",
        "Error encontrado: {message}. Por favor, verifica los detalles."
      ],
      help: [
        "Puedo ayudarte con las siguientes acciones:\n{commands}",
        "Comandos disponibles:\n{commands}",
        "Estas son las operaciones que puedo realizar:\n{commands}"
      ],
      confirmation: [
        "¿Estás seguro de que quieres realizar esta acción? Responde 'sí' para confirmar.",
        "Por favor confirma esta acción escribiendo 'sí'.",
        "¿Confirmas esta operación? Escribe 'sí' para proceder."
      ]
    };
    
    this.optionalFeaturesStatus = new Map(); // Estado de características opcionales
  }

  /**
   * Genera una respuesta de saludo con manejo de errores mejorado
   * @returns {string} Respuesta de saludo
   */
  generateGreeting() {
    try {
      const greetings = this.templates.greeting;
      if (!Array.isArray(greetings) || greetings.length === 0) {
        throw new Error('Plantillas de saludo no disponibles');
      }
      return greetings[Math.floor(Math.random() * greetings.length)];
    } catch (error) {
      console.error('Error generando saludo:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de saludo: ${error.message}`);
      }
      
      return "¡Hola! ¿En qué puedo ayudarte hoy?";
    }
  }

  /**
   * Genera una respuesta para proyecto creado con manejo de errores mejorado
   * @param {Object} project - Datos del proyecto
   * @returns {string} Respuesta formateada
   */
  generateProjectCreatedResponse(project) {
    try {
      // Validar entrada
      if (!project || typeof project !== 'object') {
        throw new Error('Datos de proyecto inválidos');
      }
      
      if (!project.name || typeof project.name !== 'string') {
        throw new Error('Nombre de proyecto inválido');
      }
      
      const templates = this.templates.project_created;
      if (!Array.isArray(templates) || templates.length === 0) {
        throw new Error('Plantillas de proyecto creado no disponibles');
      }
      
      const template = templates[Math.floor(Math.random() * templates.length)];
      return template.replace('{name}', project.name);
    } catch (error) {
      console.error('Error generando respuesta de proyecto creado:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en datos de proyecto: ${error.message}`);
      } else if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de proyecto creado: ${error.message}`);
      }
      
      return "¡Proyecto creado exitosamente!";
    }
  }

  /**
   * Genera una respuesta para texto procesado con manejo de errores mejorado
   * @param {Object} result - Resultado del procesamiento
   * @returns {string} Respuesta formateada
   */
  generateTextProcessedResponse(result) {
    try {
      // Validar entrada
      if (!result || typeof result !== 'object') {
        throw new Error('Resultado de procesamiento inválido');
      }
      
      const templates = this.templates.text_processed;
      if (!Array.isArray(templates) || templates.length === 0) {
        throw new Error('Plantillas de texto procesado no disponibles');
      }
      
      const template = templates[Math.floor(Math.random() * templates.length)];
      const entitiesCount = result.entities?.length || 0;
      const scenesCount = result.scenes?.length || 0;
      
      return template
        .replace('{entities}', entitiesCount)
        .replace('{scenes}', scenesCount);
    } catch (error) {
      console.error('Error generando respuesta de texto procesado:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en resultado de procesamiento: ${error.message}`);
      } else if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de texto procesado: ${error.message}`);
      }
      
      return "Texto procesado exitosamente.";
    }
  }

  /**
   * Genera una respuesta para contenido generado con manejo de errores mejorado
   * @param {Object} result - Resultado de la generación
   * @returns {string} Respuesta formateada
   */
  generateContentGeneratedResponse(result) {
    try {
      // Validar entrada
      if (!result || typeof result !== 'object') {
        throw new Error('Resultado de generación inválido');
      }
      
      const templates = this.templates.content_generated;
      if (!Array.isArray(templates) || templates.length === 0) {
        throw new Error('Plantillas de contenido generado no disponibles');
      }
      
      const template = templates[Math.floor(Math.random() * templates.length)];
      const assetsCount = result.mediaAssets?.length || 0;
      
      return template.replace('{assets}', assetsCount);
    } catch (error) {
      console.error('Error generando respuesta de contenido generado:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en resultado de generación: ${error.message}`);
      } else if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de contenido generado: ${error.message}`);
      }
      
      return "Contenido multimedia generado exitosamente.";
    }
  }

  /**
   * Genera una respuesta para video ensamblado con manejo de errores mejorado
   * @param {Object} result - Resultado del ensamblaje
   * @returns {string} Respuesta formateada
   */
  generateVideoAssembledResponse(result) {
    try {
      // Validar entrada
      if (!result || typeof result !== 'object') {
        throw new Error('Resultado de ensamblaje inválido');
      }
      
      const templates = this.templates.video_assembled;
      if (!Array.isArray(templates) || templates.length === 0) {
        throw new Error('Plantillas de video ensamblado no disponibles');
      }
      
      const template = templates[Math.floor(Math.random() * templates.length)];
      const videoPath = result.videoPath || result.chapterVideos?.[0]?.path || 'ruta/del/video';
      
      return template.replace('{path}', videoPath);
    } catch (error) {
      console.error('Error generando respuesta de video ensamblado:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en resultado de ensamblaje: ${error.message}`);
      } else if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de video ensamblado: ${error.message}`);
      }
      
      return "Video ensamblado exitosamente.";
    }
  }

  /**
   * Genera una respuesta para contenido editado con manejo de errores mejorado
   * @param {Object} result - Resultado de la edición
   * @returns {string} Respuesta formateada
   */
  generateContentEditedResponse(result) {
    try {
      // Validar entrada
      if (!result || typeof result !== 'object') {
        throw new Error('Resultado de edición inválido');
      }
      
      const templates = this.templates.content_edited;
      if (!Array.isArray(templates) || templates.length === 0) {
        throw new Error('Plantillas de contenido editado no disponibles');
      }
      
      const template = templates[Math.floor(Math.random() * templates.length)];
      return template;
    } catch (error) {
      console.error('Error generando respuesta de contenido editado:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en resultado de edición: ${error.message}`);
      } else if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de contenido editado: ${error.message}`);
      }
      
      return "Contenido editado exitosamente.";
    }
  }

  /**
   * Genera una respuesta con la lista de proyectos con manejo de errores mejorado
   * @param {Array} projects - Lista de proyectos
   * @returns {string} Respuesta formateada
   */
  generateProjectListResponse(projects) {
    try {
      // Validar entrada
      if (!Array.isArray(projects)) {
        throw new Error('Lista de proyectos inválida');
      }
      
      const templates = this.templates.project_list;
      if (!Array.isArray(templates) || templates.length === 0) {
        throw new Error('Plantillas de lista de proyectos no disponibles');
      }
      
      const template = templates[Math.floor(Math.random() * templates.length)];
      
      const projectList = projects.map(p => {
        if (p && typeof p === 'object' && p.name && p.status) {
          return `- ${p.name}: ${p.status} (${p.progress || 0}%)`;
        }
        return '- Proyecto desconocido';
      }).join('\n');
      
      return template
        .replace('{count}', projects.length)
        .replace('{projects}', projectList);
    } catch (error) {
      console.error('Error generando respuesta de lista de proyectos:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en lista de proyectos: ${error.message}`);
      } else if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de lista de proyectos: ${error.message}`);
      }
      
      return "No se pudieron obtener los proyectos.";
    }
  }

  /**
   * Genera una respuesta con el estado del proyecto con manejo de errores mejorado
   * @param {Object} project - Datos del proyecto
   * @returns {string} Respuesta formateada
   */
  generateProjectStatusResponse(project) {
    try {
      // Validar entrada
      if (!project || typeof project !== 'object') {
        throw new Error('Datos de proyecto inválidos');
      }
      
      if (!project.name || typeof project.name !== 'string') {
        throw new Error('Nombre de proyecto inválido');
      }
      
      const templates = this.templates.project_status;
      if (!Array.isArray(templates) || templates.length === 0) {
        throw new Error('Plantillas de estado de proyecto no disponibles');
      }
      
      const template = templates[Math.floor(Math.random() * templates.length)];
      const status = project.status || 'desconocido';
      const progress = project.progress || 0;
      
      return template
        .replace('{name}', project.name)
        .replace('{status}', status)
        .replace('{progress}', progress);
    } catch (error) {
      console.error('Error generando respuesta de estado de proyecto:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en datos de proyecto: ${error.message}`);
      } else if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de estado de proyecto: ${error.message}`);
      }
      
      return "No se pudo obtener el estado del proyecto.";
    }
  }

  /**
   * Genera una respuesta para proyecto eliminado con manejo de errores mejorado
   * @param {Object} project - Datos del proyecto
   * @returns {string} Respuesta formateada
   */
  generateProjectDeletedResponse(project) {
    try {
      // Validar entrada
      if (!project || typeof project !== 'object') {
        throw new Error('Datos de proyecto inválidos');
      }
      
      if (!project.name || typeof project.name !== 'string') {
        throw new Error('Nombre de proyecto inválido');
      }
      
      const templates = this.templates.project_deleted;
      if (!Array.isArray(templates) || templates.length === 0) {
        throw new Error('Plantillas de proyecto eliminado no disponibles');
      }
      
      const template = templates[Math.floor(Math.random() * templates.length)];
      return template.replace('{name}', project.name);
    } catch (error) {
      console.error('Error generando respuesta de proyecto eliminado:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en datos de proyecto: ${error.message}`);
      } else if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de proyecto eliminado: ${error.message}`);
      }
      
      return "Proyecto eliminado exitosamente.";
    }
  }

  /**
   * Genera una respuesta para proyecto guardado con manejo de errores mejorado
   * @param {Object} project - Datos del proyecto
   * @returns {string} Respuesta formateada
   */
  generateProjectSavedResponse(project) {
    try {
      // Validar entrada
      if (!project || typeof project !== 'object') {
        throw new Error('Datos de proyecto inválidos');
      }
      
      if (!project.name || typeof project.name !== 'string') {
        throw new Error('Nombre de proyecto inválido');
      }
      
      const templates = this.templates.project_saved;
      if (!Array.isArray(templates) || templates.length === 0) {
        throw new Error('Plantillas de proyecto guardado no disponibles');
      }
      
      const template = templates[Math.floor(Math.random() * templates.length)];
      return template.replace('{name}', project.name);
    } catch (error) {
      console.error('Error generando respuesta de proyecto guardado:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en datos de proyecto: ${error.message}`);
      } else if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de proyecto guardado: ${error.message}`);
      }
      
      return "Proyecto guardado exitosamente.";
    }
  }

  /**
   * Genera una respuesta de error con manejo de errores mejorado
   * @param {string} errorMessage - Mensaje de error
   * @returns {string} Respuesta formateada
   */
  generateErrorResponse(errorMessage) {
    try {
      // Validar entrada
      if (!errorMessage || typeof errorMessage !== 'string') {
        throw new Error('Mensaje de error inválido');
      }
      
      const templates = this.templates.error;
      if (!Array.isArray(templates) || templates.length === 0) {
        throw new Error('Plantillas de error no disponibles');
      }
      
      const template = templates[Math.floor(Math.random() * templates.length)];
      return template.replace('{message}', errorMessage);
    } catch (error) {
      console.error('Error generando respuesta de error:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en mensaje de error: ${error.message}`);
      } else if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de error: ${error.message}`);
      }
      
      return "Lo siento, ocurrió un error.";
    }
  }

  /**
   * Genera una respuesta de ayuda con comandos disponibles con manejo de errores mejorado
   * @param {Array} commands - Lista de comandos
   * @returns {string} Respuesta formateada
   */
  generateHelpResponse(commands) {
    try {
      // Validar entrada
      if (!Array.isArray(commands)) {
        throw new Error('Lista de comandos inválida');
      }
      
      const templates = this.templates.help;
      if (!Array.isArray(templates) || templates.length === 0) {
        throw new Error('Plantillas de ayuda no disponibles');
      }
      
      const template = templates[Math.floor(Math.random() * templates.length)];
      
      const commandList = commands.map(cmd => {
        if (cmd && typeof cmd === 'object' && cmd.name && cmd.description) {
          const params = cmd.parameters && cmd.parameters.length > 0 
            ? ` (parámetros: ${cmd.parameters.join(', ')})` 
            : '';
          return `- ${cmd.name}: ${cmd.description}${params}`;
        }
        return '- Comando desconocido';
      }).join('\n');
      
      return template.replace('{commands}', commandList);
    } catch (error) {
      console.error('Error generando respuesta de ayuda:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en lista de comandos: ${error.message}`);
      } else if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de ayuda: ${error.message}`);
      }
      
      return "No se pudieron obtener los comandos disponibles.";
    }
  }

  /**
   * Genera una respuesta de confirmación con manejo de errores mejorado
   * @returns {string} Respuesta formateada
   */
  generateConfirmationResponse() {
    try {
      const templates = this.templates.confirmation;
      if (!Array.isArray(templates) || templates.length === 0) {
        throw new Error('Plantillas de confirmación no disponibles');
      }
      
      const template = templates[Math.floor(Math.random() * templates.length)];
      return template;
    } catch (error) {
      console.error('Error generando respuesta de confirmación:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('template')) {
        throw new Error(`Error en plantillas de confirmación: ${error.message}`);
      }
      
      return "¿Estás seguro de que quieres realizar esta acción?";
    }
  }

  /**
   * Genera una respuesta general usando el modelo LLM con manejo de errores mejorado
   * @param {string} llmResponse - Respuesta del modelo LLM
   * @returns {string} Respuesta formateada
   */
  generateGeneralResponse(llmResponse) {
    try {
      // Validar entrada
      if (!llmResponse || typeof llmResponse !== 'string') {
        throw new Error('Respuesta del LLM inválida');
      }
      
      return llmResponse;
    } catch (error) {
      console.error('Error generando respuesta general:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación en respuesta del LLM: ${error.message}`);
      }
      
      return "Lo siento, no puedo procesar esa solicitud en este momento.";
    }
  }

  /**
   * Agrega nuevas plantillas de respuesta con manejo de errores mejorado
   * @param {string} category - Categoría de la plantilla
   * @param {Array} templates - Arreglo de plantillas
   */
  addTemplates(category, templates) {
    try {
      if (!category || typeof category !== 'string') {
        throw new Error('Categoría inválida');
      }
      
      if (!Array.isArray(templates)) {
        throw new Error('Plantillas inválidas: se requiere un arreglo');
      }
      
      if (templates.length === 0) {
        throw new Error('Plantillas vacías');
      }
      
      this.templates[category] = templates;
    } catch (error) {
      console.error('Error agregando plantillas:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('invalid')) {
        throw new Error(`Error de validación al agregar plantillas: ${error.message}`);
      }
      
      throw new Error(`Fallo al agregar plantillas: ${error.message}`);
    }
  }

  /**
   * Obtiene todas las plantillas disponibles con manejo de errores mejorado
   * @returns {Object} Todas las plantillas
   */
  getAllTemplates() {
    try {
      return { ...this.templates };
    } catch (error) {
      console.error('Error obteniendo todas las plantillas:', error);
      
      // Manejo específico de errores según el tipo
      if (error.message.includes('copy')) {
        throw new Error(`Error al copiar plantillas: ${error.message}`);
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

module.exports = ResponseGenerator;