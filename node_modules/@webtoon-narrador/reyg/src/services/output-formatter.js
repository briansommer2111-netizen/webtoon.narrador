// src/services/output-formatter.js
// Formateador de salida para resultados del módulo REyG

class OutputFormatter {
  constructor() {
    // Configuración de formato
    this.formatConfig = {
      json: {
        indent: 2,
        includeMetadata: true
      },
      xml: {
        includeDeclaration: true,
        indent: '  '
      },
      csv: {
        delimiter: ',',
        includeHeaders: true
      }
    };
  }

  /**
   * Formatea los resultados según la configuración
   * @param {Object} results - Resultados a formatear
   * @param {string} format - Formato de salida (json, xml, csv)
   * @returns {Object|string} Resultados formateados
   */
  format(results, format = 'json') {
    try {
      switch (format.toLowerCase()) {
        case 'json':
          return this.formatAsJSON(results);
        case 'xml':
          return this.formatAsXML(results);
        case 'csv':
          return this.formatAsCSV(results);
        default:
          return this.formatAsJSON(results);
      }
    } catch (error) {
      console.error('Error formatting output:', error);
      // Retornar resultados sin formato en caso de error
      return results;
    }
  }

  /**
   * Formatea los resultados como JSON
   * @param {Object} results - Resultados a formatear
   * @returns {string} JSON formateado
   */
  formatAsJSON(results) {
    try {
      const formattedResults = {
        ...results,
        metadata: {
          formattedAt: new Date().toISOString(),
          format: 'json',
          version: '1.0'
        }
      };
      
      return JSON.stringify(formattedResults, null, this.formatConfig.json.indent);
    } catch (error) {
      console.error('Error formatting as JSON:', error);
      throw error;
    }
  }

  /**
   * Formatea los resultados como XML
   * @param {Object} results - Resultados a formatear
   * @returns {string} XML formateado
   */
  formatAsXML(results) {
    try {
      let xml = '';
      
      // Declaración XML si está configurada
      if (this.formatConfig.xml.includeDeclaration) {
        xml += '<?xml version="1.0" encoding="UTF-8"?>\n';
      }
      
      xml += this.objectToXML(results, 'results');
      return xml;
    } catch (error) {
      console.error('Error formatting as XML:', error);
      throw error;
    }
  }

  /**
   * Convierte un objeto a XML
   * @param {Object} obj - Objeto a convertir
   * @param {string} rootName - Nombre del elemento raíz
   * @returns {string} Representación XML
   */
  objectToXML(obj, rootName) {
    let xml = '';
    const indent = this.formatConfig.xml.indent;
    
    // Abrir elemento raíz
    xml += `<${rootName}>\n`;
    
    // Procesar propiedades del objeto
    for (const [key, value] of Object.entries(obj)) {
      xml += `${indent}<${key}>`;
      
      if (value === null || value === undefined) {
        xml += 'null';
      } else if (typeof value === 'object' && !Array.isArray(value)) {
        // Objeto anidado
        xml = xml.slice(0, -1); // Remover >
        xml += `\n${this.objectToXML(value, key)}${indent}`;
      } else if (Array.isArray(value)) {
        // Array
        xml = xml.slice(0, -1); // Remover >
        xml += '\n';
        value.forEach((item, index) => {
          if (typeof item === 'object') {
            xml += `${indent}${indent}${this.objectToXML(item, `${key}_${index}`)}\n`;
          } else {
            xml += `${indent}${indent}<item>${this.escapeXML(String(item))}</item>\n`;
          }
        });
        xml += `${indent}`;
      } else {
        // Valor simple
        xml += this.escapeXML(String(value));
      }
      
      xml += `</${key}>\n`;
    }
    
    // Cerrar elemento raíz
    xml += `</${rootName}>\n`;
    
    return xml;
  }

  /**
   * Escapa caracteres especiales para XML
   * @param {string} str - Cadena a escapar
   * @returns {string} Cadena escapada
   */
  escapeXML(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  /**
   * Formatea los resultados como CSV
   * @param {Object} results - Resultados a formatear
   * @returns {string} CSV formateado
   */
  formatAsCSV(results) {
    try {
      let csv = '';
      
      // Formatear entidades como CSV
      if (results.entities && Array.isArray(results.entities)) {
        csv += 'ENTITIES\n';
        csv += this.arrayToCSV(results.entities);
        csv += '\n\n';
      }
      
      // Formatear escenas como CSV
      if (results.scenes && Array.isArray(results.scenes)) {
        csv += 'SCENES\n';
        csv += this.arrayToCSV(results.scenes);
        csv += '\n\n';
      }
      
      // Formatear análisis narrativo como CSV
      if (results.narrativeAnalysis) {
        csv += 'NARRATIVE_ANALYSIS\n';
        csv += this.objectToCSV(results.narrativeAnalysis);
      }
      
      return csv;
    } catch (error) {
      console.error('Error formatting as CSV:', error);
      throw error;
    }
  }

  /**
   * Convierte un array a CSV
   * @param {Array} array - Array a convertir
   * @returns {string} Representación CSV
   */
  arrayToCSV(array) {
    if (array.length === 0) return '';
    
    let csv = '';
    const delimiter = this.formatConfig.csv.delimiter;
    
    // Encabezados
    if (this.formatConfig.csv.includeHeaders) {
      const headers = Object.keys(array[0]);
      csv += headers.join(delimiter) + '\n';
    }
    
    // Filas de datos
    array.forEach(row => {
      const values = Object.values(row).map(value => {
        // Escapar valores que contienen el delimitador o nuevas líneas
        if (typeof value === 'string' && (value.includes(delimiter) || value.includes('\n'))) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return String(value);
      });
      csv += values.join(delimiter) + '\n';
    });
    
    return csv;
  }

  /**
   * Convierte un objeto a CSV
   * @param {Object} obj - Objeto a convertir
   * @returns {string} Representación CSV
   */
  objectToCSV(obj) {
    let csv = '';
    const delimiter = this.formatConfig.csv.delimiter;
    
    // Convertir propiedades del objeto a filas CSV
    for (const [key, value] of Object.entries(obj)) {
      if (typeof value === 'object' && !Array.isArray(value)) {
        // Objeto anidado - crear una fila para cada propiedad
        csv += `${key}${delimiter}${JSON.stringify(value)}\n`;
      } else if (Array.isArray(value)) {
        // Array - convertir a cadena
        csv += `${key}${delimiter}${JSON.stringify(value)}\n`;
      } else {
        // Valor simple
        csv += `${key}${delimiter}${String(value)}\n`;
      }
    }
    
    return csv;
  }

  /**
   * Formatea resultados para visualización en consola
   * @param {Object} results - Resultados a formatear
   * @returns {string} Representación legible en consola
   */
  formatForConsole(results) {
    try {
      let output = '';
      
      // Resumen de entidades
      if (results.entities && Array.isArray(results.entities)) {
        output += '=== ENTITIES ===\n';
        output += `Total: ${results.entities.length}\n`;
        
        // Agrupar por tipo
        const entitiesByType = {};
        results.entities.forEach(entity => {
          const type = entity.type || 'unknown';
          if (!entitiesByType[type]) entitiesByType[type] = [];
          entitiesByType[type].push(entity);
        });
        
        for (const [type, entities] of Object.entries(entitiesByType)) {
          output += `  ${type}: ${entities.length}\n`;
        }
        output += '\n';
      }
      
      // Resumen de escenas
      if (results.scenes && Array.isArray(results.scenes)) {
        output += '=== SCENES ===\n';
        output += `Total: ${results.scenes.length}\n`;
        
        // Estadísticas de escenas
        const totalDuration = results.scenes.reduce((sum, scene) => 
          sum + (scene.metadata?.estimatedDuration || 0), 0);
        output += `Total duration: ~${Math.round(totalDuration / 60)} minutes\n`;
        
        // Tipos de escenas
        const sceneTypes = {};
        results.scenes.forEach(scene => {
          const type = scene.metadata?.sceneType || 'unknown';
          sceneTypes[type] = (sceneTypes[type] || 0) + 1;
        });
        
        for (const [type, count] of Object.entries(sceneTypes)) {
          output += `  ${type}: ${count}\n`;
        }
        output += '\n';
      }
      
      // Resumen de análisis narrativo
      if (results.narrativeAnalysis) {
        output += '=== NARRATIVE ANALYSIS ===\n';
        
        if (results.narrativeAnalysis.themes) {
          output += `Themes: ${Object.keys(results.narrativeAnalysis.themes).join(', ')}\n`;
        }
        
        if (results.narrativeAnalysis.characterDevelopment) {
          output += `Characters analyzed: ${results.narrativeAnalysis.characterDevelopment.length}\n`;
        }
      }
      
      return output;
    } catch (error) {
      console.error('Error formatting for console:', error);
      return 'Error formatting output for console';
    }
  }

  /**
   * Formatea resultados como objeto plano para fácil consumo
   * @param {Object} results - Resultados a formatear
   * @returns {Object} Objeto plano formateado
   */
  formatAsFlatObject(results) {
    try {
      const flatResults = {
        entities: [],
        scenes: [],
        narrativeAnalysis: {},
        metadata: {
          processedAt: new Date().toISOString(),
          entityCount: 0,
          sceneCount: 0
        }
      };
      
      // Procesar entidades
      if (results.entities && Array.isArray(results.entities)) {
        flatResults.entities = results.entities.map(entity => ({
          id: entity.id,
          name: entity.name,
          type: entity.type,
          subtype: entity.subtype,
          confidence: entity.confidence,
          position: entity.position
        }));
        flatResults.metadata.entityCount = results.entities.length;
      }
      
      // Procesar escenas
      if (results.scenes && Array.isArray(results.scenes)) {
        flatResults.scenes = results.scenes.map(scene => ({
          id: scene.id,
          number: scene.number,
          start: scene.start,
          end: scene.end,
          sceneType: scene.metadata?.sceneType,
          emotionalTone: scene.metadata?.emotionalTone,
          duration: scene.metadata?.estimatedDuration
        }));
        flatResults.metadata.sceneCount = results.scenes.length;
      }
      
      // Procesar análisis narrativo
      if (results.narrativeAnalysis) {
        flatResults.narrativeAnalysis = {
          themes: results.narrativeAnalysis.themes || {},
          keyScenes: results.narrativeAnalysis.narrativeStructure?.keyScenes || [],
          dominantTheme: results.narrativeAnalysis.themesAndMotifs?.dominantTheme
        };
      }
      
      return flatResults;
    } catch (error) {
      console.error('Error formatting as flat object:', error);
      return results; // Retornar resultados originales en caso de error
    }
  }
}

module.exports = { OutputFormatter };