// examples/gcm-usage-example.js
// Ejemplo de uso del módulo GCM

const { GCMModule } = require('../src');
const fs = require('fs');

async function demonstrateGCMUsage() {
  console.log('=== Demostración del Módulo GCM ===\n');
  
  try {
    // 1. Inicializar el módulo GCM
    console.log('1. Inicializando módulo GCM...');
    const gcm = new GCMModule();
    
    await gcm.initialize({
      enableDriveIntegration: false, // Desactivado para demostración
      spmConfig: {
        // Configuración de SPM
      },
      driveConfig: {
        // Configuración de Drive (opcional)
      }
    });
    
    console.log('   ✓ Módulo GCM inicializado correctamente\n');
    
    // 2. Datos de ejemplo
    console.log('2. Preparando datos de ejemplo...');
    const sceneId = 'scene-001';
    const projectId = 'project-001';
    
    console.log('   ✓ Datos de ejemplo preparados\n');
    
    // 3. Generar prompts para TTS
    console.log('3. Generando prompts para TTS...');
    const ttsPrompts = await gcm.generatePrompts(sceneId, 'tts');
    console.log('   ✓ Prompts para TTS generados');
    console.log('   Narración:', ttsPrompts.narration.substring(0, 50) + '...');
    console.log('   Diálogos:', ttsPrompts.dialogues.length, 'diálogos generados\n');
    
    // 4. Generar prompts para imágenes
    console.log('4. Generando prompts para imágenes...');
    const imagePrompts = await gcm.generatePrompts(sceneId, 'image');
    console.log('   ✓ Prompts para imágenes generados');
    console.log('   Prompt de escena:', imagePrompts.scene_prompt.substring(0, 50) + '...');
    console.log('   Personajes:', imagePrompts.character_prompts.length, 'prompts generados\n');
    
    // 5. Simular carga manual de archivo de audio
    console.log('5. Simulando carga manual de archivo de audio...');
    
    // Crear un buffer de audio simulado
    const audioBuffer = Buffer.from('Contenido simulado de archivo de audio MP3', 'utf-8');
    
    const audioResult = await gcm.processManualUpload(
      audioBuffer,
      sceneId,
      'tts',
      {
        originalName: 'dialogo_principal.mp3',
        mimeType: 'audio/mpeg',
        description: 'Diálogo del personaje principal en la escena'
      }
    );
    
    console.log('   ✓ Archivo de audio procesado correctamente');
    console.log('   ID de archivo:', audioResult.file_info.file_id);
    console.log('   Nombre en SPM:', audioResult.file_info.file_name);
    console.log('   Categoría:', audioResult.categorization.category);
    console.log('   Subcategoría:', audioResult.categorization.subcategory);
    console.log('   Prioridad:', audioResult.categorization.priority);
    console.log('');
    
    // 6. Simular carga manual de archivo de imagen
    console.log('6. Simulando carga manual de archivo de imagen...');
    
    // Crear un buffer de imagen simulado
    const imageBuffer = Buffer.from('Contenido simulado de archivo de imagen JPEG', 'utf-8');
    
    const imageResult = await gcm.processManualUpload(
      imageBuffer,
      sceneId,
      'image',
      {
        originalName: 'escena_bosque.jpg',
        mimeType: 'image/jpeg',
        description: 'Imagen de la escena en el bosque misterioso'
      }
    );
    
    console.log('   ✓ Archivo de imagen procesado correctamente');
    console.log('   ID de archivo:', imageResult.file_info.file_id);
    console.log('   Nombre en SPM:', imageResult.file_info.file_name);
    console.log('   Categoría:', imageResult.categorization.category);
    console.log('   Subcategoría:', imageResult.categorization.subcategory);
    console.log('   Prioridad:', imageResult.categorization.priority);
    console.log('');
    
    // 7. Simular envío automático de solicitud (sin Drive real)
    console.log('7. Simulando envío automático de solicitud...');
    const autoRequest = await gcm.sendAutomaticRequest(sceneId, 'image');
    console.log('   ✓ Solicitud automática enviada');
    console.log('   ID de solicitud:', autoRequest.request_id);
    console.log('   Tipo:', autoRequest.request.type);
    console.log('');
    
    // 8. Verificar resultados procesados
    console.log('8. Verificando resultados procesados...');
    const processedResults = await gcm.checkProcessedResults();
    console.log('   ✓ Verificación completada');
    console.log('   Resultados encontrados:', processedResults.length);
    console.log('');
    
    // 9. Mostrar componentes disponibles
    console.log('9. Componentes disponibles en GCM:');
    console.log('   - ContentManager:', !!gcm.getContentManager());
    console.log('   - SPMAdapter:', !!gcm.getSPMAdapter());
    console.log('   - DriveService:', !!gcm.getDriveService());
    console.log('   - PromptGenerator:', !!gcm.getPromptGenerator());
    console.log('   - FileManager:', !!gcm.getFileManager());
    console.log('');
    
    // 10. Cerrar el módulo
    console.log('10. Cerrando módulo GCM...');
    await gcm.close();
    console.log('   ✓ Módulo GCM cerrado correctamente\n');
    
    console.log('=== Demostración completada exitosamente ===');
    
  } catch (error) {
    console.error('Error en la demostración:', error);
  }
}

// Ejecutar la demostración si se ejecuta directamente este archivo
if (require.main === module) {
  demonstrateGCMUsage();
}

module.exports = { demonstrateGCMUsage };