// examples/basic-usage.js
// Ejemplo básico de uso del módulo REyG

const path = require('path');
const { SPMModule } = require('../../SPM/src/index');
const { REyGModule } = require('../src/index');

async function main() {
  try {
    console.log('=== Ejemplo básico de uso del módulo REyG ===\n');
    
    // Texto de ejemplo
    const sampleText = `
      Capítulo 1: El bosque encantado

      María era una joven valiente que vivía en un pequeño pueblo rodeado de bosques. 
      Un día, mientras caminaba por el sendero del bosque, se encontró con un lobo herido.
      
      "¡Ayuda!" gemía el lobo. "Me he caído en una trampa y no puedo salir."
      
      María, compadecida, decidió ayudar al lobo. Usando una rama como palanca, logró 
      liberarlo de la trampa. El lobo, agradecido, le dijo:
      
      "Gracias, María. Algún día te lo pagaré."
      
      Capítulo 2: La recompensa

      Meses después, María se había olvidado del incidente. Pero un día, mientras 
      regresaba del mercado, fue atacada por un grupo de bandidos.
      
      "¡Dame todo tu dinero!" gritó el líder de los bandidos.
      
      De repente, apareció el lobo, seguido por varios de sus hermanos. Los bandidos, 
      asustados, huyeron sin pedir nada.
      
      "Te dije que algún día te lo pagaría", dijo el lobo con una sonrisa.
    `;
    
    // Inicializar módulos
    console.log('Inicializando módulos...\n');
    
    // Inicializar SPM (sistema de persistencia de memoria)
    const spm = new SPMModule();
    await spm.initialize();
    
    // Inicializar REyG (reconocimiento de entidades y guionizado)
    const reyg = new REyGModule(spm);
    await reyg.initialize();
    
    // Crear un proyecto de ejemplo en SPM
    const project = await spm.getBusinessModule().createProject({
      name: 'Ejemplo de narrativa',
      description: 'Proyecto de ejemplo para demostrar el uso de REyG',
      created_by: 'ejemplo'
    });
    
    const projectId = project.id;
    console.log(`Proyecto creado con ID: ${projectId}\n`);
    
    // Procesar el texto completo
    console.log('Procesando texto...\n');
    const results = await reyg.processText(projectId, sampleText);
    
    // Mostrar resultados formateados
    console.log('=== RESULTADOS DEL PROCESAMIENTO ===\n');
    
    // Mostrar entidades extraídas
    console.log('ENTIDADES EXTRAÍDAS:');
    if (results.entities && results.entities.length > 0) {
      results.entities.forEach((entity, index) => {
        console.log(`  ${index + 1}. ${entity.name} (${entity.type}) - Confianza: ${(entity.confidence * 100).toFixed(1)}%`);
        if (entity.subtype) {
          console.log(`     Subtipo: ${entity.subtype}`);
        }
        if (entity.attributes && Object.keys(entity.attributes).length > 0) {
          console.log(`     Atributos: ${JSON.stringify(entity.attributes)}`);
        }
      });
    } else {
      console.log('  No se encontraron entidades.');
    }
    console.log();
    
    // Mostrar escenas segmentadas
    console.log('ESCENAS SEGMENTADAS:');
    if (results.scenes && results.scenes.length > 0) {
      results.scenes.forEach((scene, index) => {
        console.log(`  Escena ${scene.number}:`);
        console.log(`    Tipo: ${scene.metadata?.sceneType || 'desconocido'}`);
        console.log(`    Tono emocional: ${scene.metadata?.emotionalTone || 'neutral'}`);
        console.log(`    Duración estimada: ~${scene.metadata?.estimatedDuration || 0} segundos`);
        if (scene.characters && scene.characters.length > 0) {
          const characterNames = scene.characters.map(c => c.name).join(', ');
          console.log(`    Personajes: ${characterNames}`);
        }
        if (scene.locations && scene.locations.length > 0) {
          const locationNames = scene.locations.map(l => l.name).join(', ');
          console.log(`    Lugares: ${locationNames}`);
        }
        console.log();
      });
    } else {
      console.log('  No se segmentaron escenas.');
    }
    
    // Mostrar análisis narrativo
    console.log('ANÁLISIS NARRATIVO:');
    if (results.narrativeAnalysis) {
      const analysis = results.narrativeAnalysis;
      
      if (analysis.themesAndMotifs) {
        const themes = Object.keys(analysis.themesAndMotifs.themes || {});
        if (themes.length > 0) {
          console.log(`  Temas identificados: ${themes.join(', ')}`);
        }
      }
      
      if (analysis.narrativeStructure) {
        console.log(`  Total de escenas: ${analysis.narrativeStructure.totalScenes || 0}`);
        if (analysis.narrativeStructure.sceneTypeDistribution) {
          console.log('  Distribución de tipos de escena:');
          Object.entries(analysis.narrativeStructure.sceneTypeDistribution).forEach(([type, count]) => {
            console.log(`    ${type}: ${count}`);
          });
        }
      }
      
      if (analysis.characterDevelopment && analysis.characterDevelopment.length > 0) {
        console.log('  Desarrollo de personajes:');
        analysis.characterDevelopment.forEach(charDev => {
          console.log(`    ${charDev.characterName}: Importancia ${(charDev.importance * 100).toFixed(1)}%`);
        });
      }
    } else {
      console.log('  No se realizó análisis narrativo.');
    }
    
    // Mostrar resultados en consola formateados
    console.log('\n=== RESUMEN FORMATEADO ===\n');
    const consoleOutput = reyg.outputFormatter.formatForConsole(results);
    console.log(consoleOutput);
    
    // Guardar resultados en formato JSON
    console.log('\n=== GUARDANDO RESULTADOS ===\n');
    const jsonOutput = reyg.outputFormatter.format(results, 'json');
    
    // En un entorno real, aquí guardarías los resultados en un archivo
    console.log('Resultados procesados y formateados exitosamente.');
    console.log(`Total de entidades: ${results.entities ? results.entities.length : 0}`);
    console.log(`Total de escenas: ${results.scenes ? results.scenes.length : 0}`);
    
    // Cerrar módulos
    await spm.shutdown();
    await reyg.shutdown();
    
    console.log('\n=== PROCESO COMPLETADO ===');
    
  } catch (error) {
    console.error('Error en el ejemplo:', error);
  }
}

// Ejecutar el ejemplo si este archivo se ejecuta directamente
if (require.main === module) {
  main();
}

module.exports = { main };