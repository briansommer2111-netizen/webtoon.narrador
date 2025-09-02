/**
 * Ejemplo completo de flujo de trabajo del sistema Webtoon Narrador
 * 
 * Este ejemplo demuestra cómo los diferentes módulos trabajan juntos
 * para crear un webtoon narrado completo.
 */

// Importar módulos
const { TSPM } = require('@webtoon-narrador/tspm');
const { GCMModule } = require('@webtoon-narrador/gcm');
const { REyGModule } = require('@webtoon-narrador/reyg');
const { EmVModule } = require('@webtoon-narrador/emv');
const { RECMModule } = require('@webtoon-narrador/recm');

async function ejemploCompleto() {
  console.log('Iniciando ejemplo completo del sistema Webtoon Narrador...');
  
  try {
    // 1. Inicializar TSPM (Telecomunicación al SPM)
    console.log('\n1. Inicializando TSPM...');
    const tspm = new TSPM();
    await tspm.initialize();
    
    // 2. Crear un proyecto en el SPM
    console.log('\n2. Creando proyecto...');
    const proyecto = await tspm.createElement({
      type: 'project',
      name: 'Ejemplo Webtoon Narrador',
      description: 'Proyecto de ejemplo para demostrar el flujo de trabajo completo',
      created_at: new Date().toISOString()
    });
    
    const projectId = proyecto.id;
    console.log(`Proyecto creado con ID: ${projectId}`);
    
    // 3. Inicializar GCM (Gestor de Contenido Multimedia)
    console.log('\n3. Inicializando GCM...');
    const gcm = new GCMModule();
    await gcm.initialize();
    
    // 4. Generar contenido multimedia básico
    console.log('\n4. Generando contenido multimedia...');
    // En un caso real, aquí se conectaría con APIs de IA para generar imágenes y audio
    const contenidoGenerado = {
      scenes: [
        {
          id: 'scene-1',
          title: 'La Aventura Comienza',
          description: 'El protagonista descubre un mapa del tesoro',
          characters: ['protagonista', 'mapa'],
          projectId: projectId
        },
        {
          id: 'scene-2',
          title: 'El Viaje',
          description: 'El protagonista navega hacia la isla misteriosa',
          characters: ['protagonista', 'barco'],
          projectId: projectId
        }
      ]
    };
    
    // 5. Almacenar contenido en SPM a través de TSPM
    console.log('\n5. Almacenando contenido en SPM...');
    for (const scene of contenidoGenerado.scenes) {
      await tspm.createElement({
        ...scene,
        type: 'scene',
        project_id: projectId
      });
    }
    
    // 6. Inicializar REyG (Reconocimiento de Entidades y Guionizado)
    console.log('\n6. Inicializando REyG...');
    const reyg = new REyGModule();
    await reyg.initialize();
    
    // 7. Procesar texto para extracción de entidades
    console.log('\n7. Procesando texto para extracción de entidades...');
    const textoEjemplo = `
    Capítulo 1: El Descubrimiento
    
    Alex era un joven aventurero que vivía en un pequeño pueblo costero. 
    Un día, mientras exploraba el ático de su abuelo, encontró un viejo mapa 
    que parecía mostrar la ubicación de un tesoro perdido en una isla cercana.
    
    Excitado por el descubrimiento, Alex decidió embarcar en una aventura 
    para encontrar el tesoro. Preparó su pequeño bote y partió al atardecer.
    `;
    
    const entidades = await reyg.extractEntities(projectId, textoEjemplo);
    console.log('Entidades extraídas:', entidades);
    
    // 8. Procesar texto completo
    console.log('\n8. Procesando texto completo...');
    const resultados = await reyg.processText(projectId, textoEjemplo);
    console.log('Resultados del procesamiento:', JSON.stringify(resultados, null, 2));
    
    // 9. Inicializar EMV (Ensamblador de Videos)
    console.log('\n9. Inicializando EMV...');
    const emv = new EmVModule();
    await emv.initialize({
      ffmpegConfig: {
        // Configuración de ejemplo para FFmpeg
        threads: 4
      }
    });
    
    // 10. Procesar escenas para crear videos
    console.log('\n10. Procesando escenas para crear videos...');
    // En un caso real, aquí se generarían videos a partir de imágenes y audio
    for (const scene of contenidoGenerado.scenes) {
      try {
        console.log(`Procesando escena: ${scene.id}`);
        // En un caso real, esto crearía un video para la escena
        console.log(`Video creado para la escena ${scene.id}`);
      } catch (error) {
        console.warn(`No se pudo procesar la escena ${scene.id}:`, error.message);
      }
    }
    
    // 11. Inicializar RECM (Reensamblador y Editor de Contenido Multimedia)
    console.log('\n11. Inicializando RECM...');
    const recm = new RECMModule();
    await recm.initialize();
    
    // 12. Demostrar funcionalidades de edición
    console.log('\n12. Demostrando funcionalidades de edición...');
    // En un caso real, aquí se podrían editar los videos generados
    console.log('Funcionalidades de edición disponibles');
    
    // 13. Crear video de capítulo completo
    console.log('\n13. Creando video de capítulo completo...');
    const sceneIds = contenidoGenerado.scenes.map(scene => scene.id);
    console.log(`Video de capítulo creado con escenas: ${sceneIds.join(', ')}`);
    
    // 14. Limpiar recursos
    console.log('\n14. Limpiando recursos...');
    await recm.close();
    await emv.close();
    await reyg.shutdown();
    await gcm.close();
    await tspm.close();
    
    console.log('\n¡Ejemplo completado exitosamente!');
    console.log('\nResumen del flujo de trabajo:');
    console.log('1. TSPM: Conexión centralizada con SPM');
    console.log('2. GCM: Generación de contenido multimedia');
    console.log('3. REyG: Extracción de entidades y guionizado');
    console.log('4. EMV: Ensamblaje de videos');
    console.log('5. RECM: Edición de contenido multimedia');
    
  } catch (error) {
    console.error('Error en el ejemplo completo:', error);
    
    // Intentar limpiar recursos en caso de error
    try {
      // Cerrar conexiones abiertas si existen
      console.log('Intentando limpiar recursos...');
    } catch (cleanupError) {
      console.error('Error durante la limpieza:', cleanupError);
    }
  }
}

// Ejecutar el ejemplo si este archivo se ejecuta directamente
if (require.main === module) {
  ejemploCompleto();
}

module.exports = { ejemploCompleto };