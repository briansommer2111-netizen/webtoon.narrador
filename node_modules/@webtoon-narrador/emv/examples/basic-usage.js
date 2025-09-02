// examples/basic-usage.js
// Ejemplo de uso básico del módulo EmV

const { EmVModule } = require('../src');
const path = require('path');

async function demonstrateEmVUsage() {
  console.log('=== Demostración del Módulo EmV ===\n');
  
  try {
    // 1. Inicializar el módulo EmV
    console.log('1. Inicializando módulo EmV...');
    const emv = new EmVModule();
    
    await emv.initialize({
      enableImageEnhancement: false, // Deshabilitado para hardware limitado
      spmConfig: {
        // Configuración de SPM
      },
      ffmpegConfig: {
        threads: 4, // Optimizado para Ryzen 2600
        tempDir: './temp/ffmpeg'
      },
      enhancerConfig: {
        enableEnhancement: false
      }
    });
    
    console.log('   ✓ Módulo EmV inicializado correctamente\n');
    
    // 2. Datos de ejemplo
    console.log('2. Preparando datos de ejemplo...');
    const sceneId = 'scene-001';
    const chapterId = 'chapter-01';
    const sceneIds = ['scene-001', 'scene-002', 'scene-003'];
    
    console.log('   ✓ Datos de ejemplo preparados\n');
    
    // 3. Procesar una escena para crear video
    console.log('3. Procesando escena para crear video...');
    
    const sceneResult = await emv.processScene(sceneId, {
      videoOptions: {
        duration: 30, // 30 segundos
        width: 1920,
        height: 1080,
        fps: 30,
        bitrate: '5000k'
      },
      audioOptions: {
        codec: 'aac',
        bitrate: '192k'
      },
      enhanceImages: false // Deshabilitado para mejor rendimiento
    });
    
    console.log('   ✓ Escena procesada correctamente');
    console.log('   ID de escena:', sceneResult.scene_id);
    console.log('   Duración:', sceneResult.duration, 'segundos');
    console.log('   Ruta del video:', sceneResult.video_path);
    console.log('');
    
    // 4. Procesar múltiples escenas en paralelo
    console.log('4. Procesando múltiples escenas en paralelo...');
    
    const scenesResult = await emv.getVideoAssembler().processScenesParallel(sceneIds, {
      parallelLimit: 2, // Limitado para hardware
      videoOptions: {
        duration: 25,
        width: 1920,
        height: 1080
      },
      enhanceImages: false
    });
    
    console.log('   ✓ Múltiples escenas procesadas');
    console.log('   Número de escenas procesadas:', scenesResult.length);
    console.log('');
    
    // 5. Crear video de capítulo completo
    console.log('5. Creando video de capítulo completo...');
    
    const chapterResult = await emv.createChapterVideo(chapterId, sceneIds, {
      addTransitions: true,
      transitionOptions: {
        duration: 1,
        type: 'fade'
      },
      projectId: 'project-001'
    });
    
    console.log('   ✓ Video de capítulo creado correctamente');
    console.log('   ID de capítulo:', chapterResult.chapter_id);
    console.log('   Número de escenas:', chapterResult.scene_count);
    console.log('   Ruta del video:', chapterResult.video_path);
    console.log('');
    
    // 6. Mostrar componentes disponibles
    console.log('6. Componentes disponibles en EmV:');
    console.log('   - VideoAssembler:', !!emv.getVideoAssembler());
    console.log('   - SPMAdapter:', !!emv.getSPMAdapter());
    console.log('   - FFmpegProcessor:', !!emv.getFFmpegProcessor());
    console.log('   - ImageEnhancer:', !!emv.getImageEnhancer());
    console.log('');
    
    // 7. Cerrar el módulo
    console.log('7. Cerrando módulo EmV...');
    await emv.close();
    console.log('   ✓ Módulo EmV cerrado correctamente\n');
    
    console.log('=== Demostración completada exitosamente ===');
    
  } catch (error) {
    console.error('Error en la demostración:', error);
  }
}

// Ejecutar la demostración si se ejecuta directamente este archivo
if (require.main === module) {
  demonstrateEmVUsage();
}

module.exports = { demonstrateEmVUsage };