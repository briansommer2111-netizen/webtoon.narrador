// examples/advanced-usage.js
// Ejemplo avanzado de uso del módulo REyG

const path = require('path');
const { SPMModule } = require('../../SPM/src/index');
const { REyGModule } = require('../src/index');
const { TextHelpers } = require('../src/utils/text-helpers');

async function main() {
  try {
    console.log('=== Ejemplo avanzado de uso del módulo REyG ===\n');
    
    // Texto de ejemplo más complejo
    const complexText = `
      Capítulo 1: El comienzo de una odisea

      El profesor Alfonso Martínez ajustó sus gafas y observó el manuscrito antiguo con 
      una mezcla de asombro y temor. Había pasado años investigando las leyendas del 
      Templo de Zephyria, pero nunca imaginó que encontraría una entrada real en los 
      archivos secretos de la Universidad.
      
      "Esto cambia todo", murmuró mientras sus dedos temblaban al tocar el pergamino 
      milenario. Las runas brillaban con una luz tenue en la oscuridad de la biblioteca.
      
      De repente, la puerta de la sala se abrió con un chirrido. El conserje, don 
      Francisco, apareció con su eterna linterna.
      
      "Profesor, ya es tarde. Debe cerrar la biblioteca", dijo con su voz rasposa.
      
      "Solo unos minutos más, don Francisco. Estoy a punto de descubrir algo 
      extraordinario", respondió Alfonso sin apartar la vista del manuscrito.
      
      Capítulo 2: Revelaciones

      Al día siguiente, Alfonso viajó hasta el pueblo costero de Valdivia, donde según 
      las leyendas se encontraba la entrada al templo. Acompañado por su asistente, 
      Camila, una joven brillante especializada en arqueología, comenzaron la búsqueda.
      
      "Según el manuscrito, debemos buscar la Piedra de los Susurros cerca de la 
      cascada del Mediodía", explicó Alfonso mientras consultaba sus notas.
      
      Después de horas de búsqueda, Camila encontró una formación rocosa que parecía 
      coincidir con la descripción. Al colocar su mano sobre una piedra específica, 
      todo el área comenzó a temblar.
      
      Capítulo 3: El templo revelado

      Una entrada secreta se abrió en la roca, revelando un pasaje que descendía a las 
      profundidades. Con linternas en mano, Alfonso y Camila se adentraron en la 
      oscuridad.
      
      Las paredes estaban cubiertas de jeroglíficos que contaban la historia de una 
      civilización olvidada. Camila, con su conocimiento de lenguas antiguas, comenzó 
      a descifrar los textos.
      
      "Habla de un guardián que protege un conocimiento prohibido", dijo Camila con 
      voz temblorosa.
      
      De pronto, una figura encapuchada apareció frente a ellos. El guardián, vestido 
      con ropas ceremoniales, levantó una mano en señal de detención.
      
      "Solo aquellos con corazón puro pueden acceder al conocimiento", dijo con voz 
      etérea.
      
      Capítulo 4: La prueba

      El guardián les presentó tres pruebas. La primera era de sabiduría: descifrar un 
      acertijo. La segunda era de valor: enfrentar un miedo. La tercera era de 
      compasión: ayudar a otro sin esperar recompensa.
      
      Alfonso y Camila superaron las dos primeras pruebas con determinación. Pero la 
      tercera les resultó más difícil. Fue entonces cuando escucharon los lamentos de 
      un alma perdida en el templo.
      
      Siguiendo la voz, encontraron a un anciano atrapado tras una puerta mágica. 
      Utilizando el conocimiento que habían adquirido, lograron liberarlo.
      
      "Gracias", susurró el anciano antes de desvanecerse en una nube de luz.
      
      Capítulo 5: El conocimiento revelado

      El guardián, satisfecho con su acto de compasión, los condujo a la cámara central 
      del templo. Allí, en un pedestal de cristal, flotaba un orbe de luz pura.
      
      "Este es el Conocimiento de los Antiguos", explicó el guardián. "Contiene la 
      sabiduría de civilizaciones pasadas, pero también su advertencia."
      
      Alfonso, con reverencia, tocó el orbe. Inmediatamente, visiones de glorias y 
      tragedias pasadas llenaron su mente. Comprendió que el verdadero conocimiento 
      venía acompañado de gran responsabilidad.
      
      Epílogo: El regreso

      Alfonso y Camila regresaron a la Universidad con el manuscrito y el conocimiento 
      adquirido. Pero decidieron que algunas verdades eran demasiado poderosas para 
      ser compartidas con el mundo.
      
      En su oficina, guardaron el manuscrito en una caja fuerte, con la promesa de 
      proteger el conocimiento hasta que la humanidad estuviera lista para recibirlo.
      
      "Algunos tesoros", dijo Alfonso, "son más valiosos sin ser descubiertos."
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
      name: 'Narrativa compleja - Templo de Zephyria',
      description: 'Proyecto de ejemplo con narrativa compleja para demostrar capacidades avanzadas de REyG',
      created_by: 'ejemplo_avanzado'
    });
    
    const projectId = project.id;
    console.log(`Proyecto creado con ID: ${projectId}\n`);
    
    // Demostrar procesamiento por partes
    console.log('=== PROCESAMIENTO POR PARTES ===\n');
    
    // 1. Solo extracción de entidades
    console.log('1. Extrayendo solo entidades...\n');
    const entities = await reyg.extractEntities(projectId, complexText);
    console.log(`Entidades extraídas: ${entities.length}`);
    entities.slice(0, 5).forEach((entity, index) => {
      console.log(`  ${index + 1}. ${entity.name} (${entity.type}) - Confianza: ${(entity.confidence * 100).toFixed(1)}%`);
    });
    if (entities.length > 5) {
      console.log(`  ... y ${entities.length - 5} más`);
    }
    console.log();
    
    // 2. Solo segmentación de escenas
    console.log('2. Segmentando solo escenas...\n');
    const scenes = await reyg.segmentScenes(projectId, complexText);
    console.log(`Escenas segmentadas: ${scenes.length}`);
    scenes.slice(0, 3).forEach((scene, index) => {
      console.log(`  Escena ${scene.number}: ${scene.metadata?.sceneType || 'desconocido'} (${scene.metadata?.emotionalTone || 'neutral'})`);
    });
    if (scenes.length > 3) {
      console.log(`  ... y ${scenes.length - 3} más`);
    }
    console.log();
    
    // 3. Procesamiento completo
    console.log('3. Procesando texto completo...\n');
    const startTime = Date.now();
    const results = await reyg.processText(projectId, complexText);
    const endTime = Date.now();
    
    console.log(`Procesamiento completado en ${endTime - startTime} ms\n`);
    
    // Demostrar diferentes formatos de salida
    console.log('=== FORMATOS DE SALIDA ===\n');
    
    // Formato JSON
    console.log('Formato JSON:');
    const jsonOutput = reyg.outputFormatter.format(results, 'json');
    console.log(`JSON generado (${jsonOutput.length} caracteres)\n`);
    
    // Formato plano
    console.log('Formato plano:');
    const flatOutput = reyg.outputFormatter.formatAsFlatObject(results);
    console.log(`Entidades en formato plano: ${flatOutput.entities.length}`);
    console.log(`Escenas en formato plano: ${flatOutput.scenes.length}\n`);
    
    // Formato para consola
    console.log('Formato para consola:');
    const consoleOutput = reyg.outputFormatter.formatForConsole(results);
    console.log(consoleOutput);
    
    // Demostrar análisis de texto
    console.log('=== ANÁLISIS DE TEXTO ===\n');
    
    const textStats = TextHelpers.getTextLength(complexText);
    console.log('Estadísticas del texto:');
    console.log(`  Caracteres: ${textStats.characters}`);
    console.log(`  Palabras: ${textStats.words}`);
    console.log(`  Oraciones: ${textStats.sentences}`);
    console.log(`  Párrafos: ${textStats.paragraphs}\n`);
    
    const properNames = TextHelpers.findProperNames(complexText);
    console.log(`Nombres propios encontrados: ${properNames.length}`);
    console.log(`Muestra: ${properNames.slice(0, 10).join(', ')}\n`);
    
    // Demostrar procesamiento en chunks para textos muy largos
    console.log('=== PROCESAMIENTO EN CHUNKS ===\n');
    
    const chunks = TextHelpers.chunkText(complexText, 1000);
    console.log(`Texto dividido en ${chunks.length} chunks de máximo 1000 caracteres\n`);
    
    // Procesar solo el primer chunk como ejemplo
    if (chunks.length > 0) {
      console.log('Procesando primer chunk...');
      const chunkResults = await reyg.processText(projectId + '_chunk1', chunks[0]);
      console.log(`  Entidades encontradas: ${chunkResults.entities.length}`);
      console.log(`  Escenas segmentadas: ${chunkResults.scenes.length}\n`);
    }
    
    // Demostrar análisis de consistencia narrativa
    console.log('=== ANÁLISIS DE CONSISTENCIA ===\n');
    
    if (results.narrativeAnalysis && results.narrativeAnalysis.consistency) {
      const consistency = results.narrativeAnalysis.consistency;
      console.log(`Problemas de consistencia encontrados: ${consistency.totalIssues}`);
      
      if (consistency.issues && consistency.issues.length > 0) {
        console.log('Problemas identificados:');
        consistency.issues.slice(0, 3).forEach((issue, index) => {
          console.log(`  ${index + 1}. ${issue}`);
        });
      }
    }
    
    // Demostrar análisis de desarrollo de personajes
    console.log('\n=== DESARROLLO DE PERSONAJES ===\n');
    
    if (results.narrativeAnalysis && results.narrativeAnalysis.characterDevelopment) {
      const characterDev = results.narrativeAnalysis.characterDevelopment;
      console.log(`Personajes analizados: ${characterDev.length}`);
      
      characterDev.forEach(char => {
        console.log(`  ${char.characterName}:`);
        console.log(`    Apariciones: ${char.sceneAppearances}`);
        console.log(`    Importancia: ${(char.importance * 100).toFixed(1)}%`);
        console.log(`    Puntuación de desarrollo: ${(char.developmentScore * 100).toFixed(1)}%`);
      });
    }
    
    // Demostrar análisis de temas
    console.log('\n=== ANÁLISIS DE TEMAS ===\n');
    
    if (results.narrativeAnalysis && results.narrativeAnalysis.themesAndMotifs) {
      const themes = results.narrativeAnalysis.themesAndMotifs.themes;
      const motifs = results.narrativeAnalysis.themesAndMotifs.motifs;
      
      console.log('Temas principales:');
      Object.entries(themes).forEach(([theme, count]) => {
        console.log(`  ${theme}: ${count} menciones`);
      });
      
      console.log('\nMotivos recurrentes:');
      Object.entries(motifs).forEach(([motif, count]) => {
        console.log(`  ${motif}: ${count} menciones`);
      });
      
      console.log(`\nTema dominante: ${results.narrativeAnalysis.themesAndMotifs.dominantTheme}`);
      console.log(`Motivo dominante: ${results.narrativeAnalysis.themesAndMotifs.dominantMotif}`);
    }
    
    // Cerrar módulos
    await spm.shutdown();
    await reyg.shutdown();
    
    console.log('\n=== PROCESO AVANZADO COMPLETADO ===');
    
  } catch (error) {
    console.error('Error en el ejemplo avanzado:', error);
  }
}

// Ejecutar el ejemplo si este archivo se ejecuta directamente
if (require.main === module) {
  main();
}

module.exports = { main };