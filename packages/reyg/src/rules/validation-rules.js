// src/rules/validation-rules.js
// Reglas generales de validación para el módulo REyG

class ValidationRules {
  constructor() {
    // Umbrales de validación
    this.thresholds = {
      entityConfidence: 0.5,
      sceneQuality: 0.6,
      narrativeConsistency: 0.7,
      dataIntegrity: 0.9
    };
    
    // Reglas de integridad de datos
    this.dataIntegrityRules = {
      requiredFields: {
        entity: ['id', 'name', 'type'],
        scene: ['id', 'number', 'content', 'start', 'end'],
        project: ['id', 'name', 'createdAt']
      },
      idFormat: /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      nameMinLength: 1,
      nameMaxLength: 100
    };
    
    // Reglas de consistencia narrativa
    this.consistencyRules = {
      characterPersistence: 0.8, // 80% de escenas donde aparece un personaje importante
      locationConsistency: 0.9,  // 90% de consistencia en descripciones de lugares
      timelineConsistency: 0.95  // 95% de consistencia temporal
    };
  }

  /**
   * Valida una entidad completa
   * @param {Object} entity - Entidad a validar
   * @returns {Object} Resultado de validación
   */
  validateEntity(entity) {
    const result = {
      isValid: true,
      errors: [],
      warnings: [],
      score: 1.0
    };
    
    // Verificar campos requeridos
    const requiredFields = this.dataIntegrityRules.requiredFields.entity;
    for (const field of requiredFields) {
      if (!entity.hasOwnProperty(field) || entity[field] === null || entity[field] === undefined) {
        result.errors.push(`Campo requerido faltante: ${field}`);
        result.isValid = false;
      }
    }
    
    // Validar formato de ID
    if (entity.id && !this.dataIntegrityRules.idFormat.test(entity.id)) {
      result.warnings.push('Formato de ID no estándar');
      result.score -= 0.1;
    }
    
    // Validar nombre
    if (entity.name) {
      if (entity.name.length < this.dataIntegrityRules.nameMinLength) {
        result.errors.push('Nombre demasiado corto');
        result.isValid = false;
      }
      if (entity.name.length > this.dataIntegrityRules.nameMaxLength) {
        result.errors.push('Nombre demasiado largo');
        result.isValid = false;
      }
    }
    
    // Validar tipo
    const validTypes = ['character', 'location', 'object', 'concept'];
    if (entity.type && !validTypes.includes(entity.type)) {
      result.warnings.push(`Tipo de entidad no reconocido: ${entity.type}`);
      result.score -= 0.1;
    }
    
    // Validar confianza
    if (entity.confidence !== undefined && entity.confidence < this.thresholds.entityConfidence) {
      result.warnings.push(`Confianza baja: ${entity.confidence}`);
      result.score -= 0.2;
    }
    
    // Asegurar que la puntuación esté entre 0 y 1
    result.score = Math.max(0, Math.min(1, result.score));
    
    return result;
  }

  /**
   * Valida una escena completa
   * @param {Object} scene - Escena a validar
   * @returns {Object} Resultado de validación
   */
  validateScene(scene) {
    const result = {
      isValid: true,
      errors: [],
      warnings: [],
      score: 1.0
    };
    
    // Verificar campos requeridos
    const requiredFields = this.dataIntegrityRules.requiredFields.scene;
    for (const field of requiredFields) {
      if (!scene.hasOwnProperty(field) || scene[field] === null || scene[field] === undefined) {
        result.errors.push(`Campo requerido faltante: ${field}`);
        result.isValid = false;
      }
    }
    
    // Validar formato de ID
    if (scene.id && !this.dataIntegrityRules.idFormat.test(scene.id)) {
      result.warnings.push('Formato de ID no estándar');
      result.score -= 0.1;
    }
    
    // Validar posición
    if (typeof scene.start !== 'number' || typeof scene.end !== 'number') {
      result.errors.push('Posición inválida (start y end deben ser números)');
      result.isValid = false;
    } else if (scene.start < 0 || scene.end < 0) {
      result.errors.push('Posición inválida (valores negativos)');
      result.isValid = false;
    } else if (scene.start >= scene.end) {
      result.errors.push('Posición inválida (start debe ser menor que end)');
      result.isValid = false;
    }
    
    // Validar contenido
    if (scene.content && scene.content.length > 100000) {
      result.warnings.push('Contenido de escena muy largo');
      result.score -= 0.1;
    }
    
    // Validar calidad si hay metadatos
    if (scene.metadata && scene.metadata.qualityScore !== undefined) {
      if (scene.metadata.qualityScore < this.thresholds.sceneQuality) {
        result.warnings.push(`Calidad de escena baja: ${scene.metadata.qualityScore}`);
        result.score -= 0.2;
      }
    }
    
    // Asegurar que la puntuación esté entre 0 y 1
    result.score = Math.max(0, Math.min(1, result.score));
    
    return result;
  }

  /**
   * Valida la consistencia narrativa
   * @param {Array} entities - Entidades
   * @param {Array} scenes - Escenas
   * @returns {Object} Resultado de validación de consistencia
   */
  validateNarrativeConsistency(entities, scenes) {
    const result = {
      isConsistent: true,
      issues: [],
      score: 1.0
    };
    
    // Validar persistencia de personajes
    const characters = entities.filter(e => e.type === 'character');
    if (characters.length > 0 && scenes.length > 0) {
      const consistencyScore = this.calculateCharacterPersistence(characters, scenes);
      if (consistencyScore < this.consistencyRules.characterPersistence) {
        result.issues.push(`Persistencia de personajes baja: ${consistencyScore}`);
        result.isConsistent = false;
        result.score -= 0.3;
      }
    }
    
    // Validar consistencia de lugares
    const locations = entities.filter(e => e.type === 'location');
    if (locations.length > 0) {
      const consistencyScore = this.calculateLocationConsistency(locations);
      if (consistencyScore < this.consistencyRules.locationConsistency) {
        result.issues.push(`Consistencia de lugares baja: ${consistencyScore}`);
        result.isConsistent = false;
        result.score -= 0.2;
      }
    }
    
    // Asegurar que la puntuación esté entre 0 y 1
    result.score = Math.max(0, Math.min(1, result.score));
    
    return result;
  }

  /**
   * Calcula la persistencia de personajes
   * @param {Array} characters - Personajes
   * @param {Array} scenes - Escenas
   * @returns {number} Puntuación de persistencia
   */
  calculateCharacterPersistence(characters, scenes) {
    if (characters.length === 0 || scenes.length === 0) return 1;
    
    let totalAppearances = 0;
    let expectedAppearances = 0;
    
    characters.forEach(character => {
      // Contar apariciones reales
      const actualAppearances = scenes.filter(scene => 
        scene.characters && scene.characters.some(c => c.id === character.id)
      ).length;
      
      totalAppearances += actualAppearances;
      expectedAppearances += scenes.length; // Cada personaje podría aparecer en cada escena
    });
    
    return expectedAppearances > 0 ? totalAppearances / expectedAppearances : 1;
  }

  /**
   * Calcula la consistencia de lugares
   * @param {Array} locations - Lugares
   * @returns {number} Puntuación de consistencia
   */
  calculateLocationConsistency(locations) {
    // Esta es una implementación simplificada
    // En una implementación completa, se compararían descripciones
    // a lo largo de diferentes menciones del mismo lugar
    return 0.9; // Valor por defecto
  }

  /**
   * Valida la integridad general de los datos
   * @param {Object} data - Datos a validar
   * @returns {Object} Resultado de validación
   */
  validateDataIntegrity(data) {
    const result = {
      isIntegrityValid: true,
      issues: [],
      score: 1.0
    };
    
    // Verificar estructura general
    if (!data.entities || !Array.isArray(data.entities)) {
      result.issues.push('Estructura de entidades inválida');
      result.isIntegrityValid = false;
      result.score -= 0.5;
    }
    
    if (!data.scenes || !Array.isArray(data.scenes)) {
      result.issues.push('Estructura de escenas inválida');
      result.isIntegrityValid = false;
      result.score -= 0.5;
    }
    
    // Validar entidades individuales
    if (data.entities) {
      let validEntities = 0;
      data.entities.forEach(entity => {
        const entityValidation = this.validateEntity(entity);
        if (entityValidation.isValid) {
          validEntities++;
        }
      });
      
      const entityIntegrity = data.entities.length > 0 ? validEntities / data.entities.length : 1;
      if (entityIntegrity < this.thresholds.dataIntegrity) {
        result.issues.push(`Integridad de entidades baja: ${entityIntegrity}`);
        result.isIntegrityValid = false;
        result.score -= 0.3;
      }
    }
    
    // Validar escenas individuales
    if (data.scenes) {
      let validScenes = 0;
      data.scenes.forEach(scene => {
        const sceneValidation = this.validateScene(scene);
        if (sceneValidation.isValid) {
          validScenes++;
        }
      });
      
      const sceneIntegrity = data.scenes.length > 0 ? validScenes / data.scenes.length : 1;
      if (sceneIntegrity < this.thresholds.dataIntegrity) {
        result.issues.push(`Integridad de escenas baja: ${sceneIntegrity}`);
        result.isIntegrityValid = false;
        result.score -= 0.3;
      }
    }
    
    // Asegurar que la puntuación esté entre 0 y 1
    result.score = Math.max(0, Math.min(1, result.score));
    
    return result;
  }

  /**
   * Valida que los resultados sean compatibles con SPM
   * @param {Object} results - Resultados a validar
   * @returns {Object} Resultado de validación
   */
  validateSPMCompatibility(results) {
    const result = {
      isCompatible: true,
      issues: [],
      recommendations: []
    };
    
    // Verificar estructura esperada por SPM
    const expectedStructure = {
      entities: 'array',
      scenes: 'array',
      narrativeAnalysis: 'object'
    };
    
    for (const [key, expectedType] of Object.entries(expectedStructure)) {
      if (!results.hasOwnProperty(key)) {
        result.issues.push(`Propiedad requerida faltante: ${key}`);
        result.isCompatible = false;
      } else if (typeof results[key] !== expectedType && 
                 !(expectedType === 'array' && Array.isArray(results[key])) &&
                 !(expectedType === 'object' && typeof results[key] === 'object')) {
        result.issues.push(`Tipo incorrecto para ${key}: esperado ${expectedType}, obtenido ${typeof results[key]}`);
        result.isCompatible = false;
      }
    }
    
    // Verificar que las entidades tengan los campos necesarios para SPM
    if (results.entities && Array.isArray(results.entities)) {
      results.entities.forEach((entity, index) => {
        if (!entity.id) {
          result.recommendations.push(`Entidad[${index}] debería tener un ID único`);
        }
        if (!entity.createdAt) {
          result.recommendations.push(`Entidad[${index}] debería tener fecha de creación`);
        }
      });
    }
    
    // Verificar que las escenas tengan los campos necesarios para SPM
    if (results.scenes && Array.isArray(results.scenes)) {
      results.scenes.forEach((scene, index) => {
        if (!scene.id) {
          result.recommendations.push(`Escena[${index}] debería tener un ID único`);
        }
        if (!scene.createdAt) {
          result.recommendations.push(`Escena[${index}] debería tener fecha de creación`);
        }
      });
    }
    
    return result;
  }
}

module.exports = { ValidationRules };