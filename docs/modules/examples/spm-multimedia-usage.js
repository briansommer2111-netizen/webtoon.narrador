// examples/spm-multimedia-usage.js
// Ejemplo de uso del módulo extendido de almacenamiento multimedia del SPM

const fs = require('fs');
const path = require('path');
const { MultimediaStorageModule } = require('../SPM/src/modules/multimedia-storage');

async function demonstrateSPMUsage() {
  console.log('=== Demostración del Módulo Extendido de Almacenamiento Multimedia del SPM ===\n');
  
  try {
    // 1. Inicializar el módulo
    console.log('1. Inicializando el módulo de almacenamiento multimedia...');
    const multimediaStorage = new MultimediaStorageModule();
    await multimediaStorage.initialize();
    console.log('   ✓ Módulo inicializado correctamente\n');
    
    // 2. Crear datos de ejemplo
    console.log('2. Creando datos de ejemplo...');
    const projectData = {
      project_id: 'webtoon-narrador-demo',
      title: 'Demo Project',
      description: 'Project for demonstrating SPM multimedia storage'
    };
    
    const sceneContext = {
      id: 'scene-001',
      chapter_id: 'chapter-01',
      title: 'Opening Scene',
      description: 'The main character enters the mysterious forest',
      estimatedDuration: 45,
      emotionalTone: 'curious'
    };
    
    const characterData = {
      id: 'character-001',
      name: 'Alex',
      type: 'character',
      description: 'The protagonist of the story',
      role: 'main_character'
    };
    
    console.log('   ✓ Datos de ejemplo creados\n');
    
    // 3. Simular un archivo multimedia (imagen)
    console.log('3. Creando archivo multimedia de ejemplo...');
    const imageData = {
      project_id: projectData.project_id,
      scene_id: sceneContext.id,
      file_name: 'character-alex-scene-001.jpg',
      mime_type: 'image/jpeg',
      description: 'Concept art of Alex in the mysterious forest',
      tags: ['character', 'forest', 'concept_art'],
      priority: 8
    };
    
    // Crear un buffer de imagen simulado
    const imageBuffer = Buffer.from('Simulated JPEG image data for Alex in forest scene', 'utf-8');
    console.log('   ✓ Archivo multimedia de ejemplo creado\n');
    
    // 4. Guardar archivo con organización inteligente
    console.log('4. Guardando archivo con organización inteligente...');
    const saveResult = await multimediaStorage.saveIntelligentMediaFile(
      imageData,
      imageBuffer,
      sceneContext,
      characterData
    );
    
    console.log('   ✓ Archivo guardado exitosamente');
    console.log('   Ruta del archivo:', saveResult.file_info.file_path);
    console.log('   Categoría:', saveResult.file_info.categorization.category);
    console.log('   Subcategoría:', saveResult.file_info.categorization.subcategory);
    console.log('   Prioridad:', saveResult.file_info.categorization.priority);
    console.log('   Tags:', saveResult.file_info.categorization.tags.join(', '));
    console.log('');
    
    // 5. Recuperar el archivo
    console.log('5. Recuperando archivo guardado...');
    const retrievedFile = await multimediaStorage.retrieveMediaFile(saveResult.file_info.file_id);
    console.log('   ✓ Archivo recuperado exitosamente');
    console.log('   Tamaño del archivo:', retrievedFile.content.length, 'bytes');
    console.log('   Descripción:', retrievedFile.metadata.description);
    console.log('');
    
    // 6. Crear una nueva versión del archivo
    console.log('6. Creando una nueva versión del archivo...');
    const updatedImageBuffer = Buffer.from('Updated simulated JPEG image data with enhanced details', 'utf-8');
    const versionInfo = {
      version_number: 2,
      created_by: 'demo_user',
      change_description: 'Enhanced character details and background'
    };
    
    const versionResult = await multimediaStorage.createFileVersion(
      saveResult.file_info.file_id,
      updatedImageBuffer,
      versionInfo
    );
    
    console.log('   ✓ Nueva versión creada exitosamente');
    console.log('   ID de versión:', versionResult.version_id);
    console.log('   Número de versión:', versionResult.version_number);
    console.log('   Ruta de versión:', versionResult.version_path);
    console.log('');
    
    // 7. Obtener historial de versiones
    console.log('7. Obteniendo historial de versiones...');
    const versionHistory = await multimediaStorage.getFileVersionHistory(saveResult.file_info.file_id);
    console.log('   ✓ Historial de versiones obtenido');
    console.log('   Número de versiones:', versionHistory.length);
    console.log('');
    
    // 8. Mostrar componentes disponibles
    console.log('8. Componentes disponibles en el módulo:');
    console.log('   - FileManager:', !!multimediaStorage.getFileManager());
    console.log('   - MetadataManager:', !!multimediaStorage.getMetadataManager());
    console.log('   - StorageOrganizer:', !!multimediaStorage.getStorageOrganizer());
    console.log('   - AssetCategorizer:', !!multimediaStorage.getAssetCategorizer());
    console.log('   - PathStructure:', !!multimediaStorage.getPathStructure());
    console.log('   - VersionManager:', !!multimediaStorage.getVersionManager());
    console.log('');
    
    // 9. Demostrar categorización de diferentes tipos de archivos
    console.log('9. Demostrando categorización de diferentes tipos de archivos:');
    
    const audioData = {
      project_id: projectData.project_id,
      scene_id: sceneContext.id,
      file_name: 'dialogue-alex-scene-001.mp3',
      mime_type: 'audio/mpeg',
      description: 'Dialogue recording for Alex in scene 001'
    };
    
    const videoData = {
      project_id: projectData.project_id,
      file_name: 'scene-001-compilation.mp4',
      mime_type: 'video/mp4',
      description: 'Compilation video for scene 001'
    };
    
    const assetCategorizer = multimediaStorage.getAssetCategorizer();
    const audioCategorization = assetCategorizer.categorizeAsset(audioData, sceneContext, characterData);
    const videoCategorization = assetCategorizer.categorizeAsset(videoData, sceneContext, characterData);
    
    console.log('   Audio - Categoría:', audioCategorization.category, '| Subcategoría:', audioCategorization.subcategory);
    console.log('   Video - Categoría:', videoCategorization.category, '| Subcategoría:', videoCategorization.subcategory);
    console.log('');
    
    console.log('=== Demostración completada exitosamente ===');
    
    // Cerrar el módulo
    await multimediaStorage.close();
    
  } catch (error) {
    console.error('Error en la demostración:', error);
  }
}

// Ejecutar la demostración si se ejecuta directamente este archivo
if (require.main === module) {
  demonstrateSPMUsage();
}

module.exports = { demonstrateSPMUsage };