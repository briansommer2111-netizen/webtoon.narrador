// examples/basic-usage.js
// Ejemplo de uso básico del módulo RECM

const { RECMModule } = require('../src');

async function demonstrateRECMUsage() {
  console.log('=== Demostración del Módulo RECM ===\n');
  
  try {
    // 1. Inicializar el módulo RECM
    console.log('1. Inicializando módulo RECM...');
    const recm = new RECMModule();
    
    await recm.initialize({
      videoEditor: {
        threads: 4  // Optimizado para Ryzen 2600
      },
      audioEditor: {
        threads: 2
      },
      imageEditor: {
        maxConcurrentOperations: 5
      },
      optimization: {
        lowMemoryMode: true
      }
    });
    
    console.log('   ✓ Módulo RECM inicializado correctamente\n');
    
    // 2. Mostrar componentes disponibles
    console.log('2. Componentes disponibles en RECM:');
    console.log('   - VideoEditor:', !!recm.getVideoEditor());
    console.log('   - AudioEditor:', !!recm.getAudioEditor());
    console.log('   - ImageEditor:', !!recm.getImageEditor());
    console.log('   - MetadataEditor:', !!recm.getMetadataEditor());
    console.log('   - VersionManager:', !!recm.getVersionManager());
    console.log('   - SPMAdapter:', !!recm.getSPMAdapter());
    console.log('');
    
    // 3. Ejemplo de edición de video
    console.log('3. Ejemplo de edición de video...');
    
    // En una implementación real, esto realizaría operaciones reales
    // Por ahora, solo mostramos qué métodos están disponibles
    const videoEditor = recm.getVideoEditor();
    console.log('   Métodos disponibles en VideoEditor:');
    console.log('   - trimVideo()');
    console.log('   - concatenateVideos()');
    console.log('   - applyTransition()');
    console.log('   - extractFrame()');
    console.log('   - adjustSpeed()');
    console.log('');
    
    // 4. Ejemplo de edición de audio
    console.log('4. Ejemplo de edición de audio...');
    
    const audioEditor = recm.getAudioEditor();
    console.log('   Métodos disponibles en AudioEditor:');
    console.log('   - trimAudio()');
    console.log('   - adjustVolume()');
    console.log('   - mixAudios()');
    console.log('   - applyEffect()');
    console.log('   - convertFormat()');
    console.log('');
    
    // 5. Ejemplo de edición de imágenes
    console.log('5. Ejemplo de edición de imágenes...');
    
    const imageEditor = recm.getImageEditor();
    console.log('   Métodos disponibles en ImageEditor:');
    console.log('   - cropImage()');
    console.log('   - resizeImage()');
    console.log('   - applyFilter()');
    console.log('   - combineImages()');
    console.log('   - convertFormat()');
    console.log('   - rotateImage()');
    console.log('');
    
    // 6. Ejemplo de edición de metadatos
    console.log('6. Ejemplo de edición de metadatos...');
    
    const metadataEditor = recm.getMetadataEditor();
    console.log('   Métodos disponibles en MetadataEditor:');
    console.log('   - updateMetadata()');
    console.log('   - reorderScenes()');
    console.log('   - updateSceneDuration()');
    console.log('   - updateEntityDescription()');
    console.log('   - updateEntityAttributes()');
    console.log('   - updateEntityRelationships()');
    console.log('   - findAndReplace()');
    console.log('');
    
    // 7. Ejemplo de gestión de versiones
    console.log('7. Ejemplo de gestión de versiones...');
    
    const versionManager = recm.getVersionManager();
    console.log('   Métodos disponibles en VersionManager:');
    console.log('   - createVersion()');
    console.log('   - getVersionHistory()');
    console.log('   - restoreVersion()');
    console.log('   - compareVersions()');
    console.log('   - cleanupOldVersions()');
    console.log('');
    
    // 8. Cerrar el módulo
    console.log('8. Cerrando módulo RECM...');
    await recm.close();
    console.log('   ✓ Módulo RECM cerrado correctamente\n');
    
    console.log('=== Demostración completada exitosamente ===');
    console.log('El módulo RECM proporciona todas las herramientas necesarias');
    console.log('para la edición de contenido multimedia de forma programática.');
    console.log('La interfaz visual será proporcionada por el módulo OrC.');
    
  } catch (error) {
    console.error('Error en la demostración:', error);
  }
}

// Ejecutar la demostración si se ejecuta directamente este archivo
if (require.main === module) {
  demonstrateRECMUsage();
}

module.exports = { demonstrateRECMUsage };