// examples/basic-usage.js
// Ejemplo básico de uso del módulo SPM

async function example() {
  try {
    // Importar el módulo SPM
    const { SPMModule } = require('../src/index');
    
    // Crear una instancia del módulo
    const spm = new SPMModule();
    
    // Inicializar el módulo
    await spm.initialize();
    
    console.log('SPM Module initialized successfully');
    
    // Obtener el módulo de lógica de negocio
    const businessModule = spm.getBusinessModule();
    
    // Crear un proyecto de ejemplo
    const projectData = {
      title: 'Ejemplo de Novela',
      author: 'Autor de Ejemplo',
      description: 'Una novela de ejemplo para demostrar el uso del SPM'
    };
    
    const project = await businessModule.createProject(projectData);
    console.log('Project created:', project);
    
    // Crear una entidad con versión
    const entityData = {
      project_id: project.id,
      name: 'Personaje Principal',
      entity_type: 'character',
      description: 'El protagonista de la historia',
      attributes: {
        age: 25,
        height: '180cm',
        hair_color: 'brown'
      },
      created_by: 'example-script'
    };
    
    const entityWithVersion = await businessModule.createEntityWithVersion(entityData);
    console.log('Entity with version created:', entityWithVersion);
    
    // Guardar un archivo multimedia de ejemplo
    const mediaData = {
      project_id: project.id,
      entity_id: entityWithVersion.entity.id,
      media_type: 'image',
      file_name: 'character-reference.jpg',
      mime_type: 'image/jpeg',
      size_bytes: 1024000,
      metadata: {
        description: 'Imagen de referencia del personaje principal',
        tags: ['character', 'reference', 'main']
      }
    };
    
    // Crear un buffer de ejemplo (en la práctica, esto sería el contenido real del archivo)
    const fileBuffer = Buffer.from('contenido de ejemplo de imagen', 'utf-8');
    
    const mediaFile = await businessModule.saveMediaFile(mediaData, fileBuffer);
    console.log('Media file saved:', mediaFile);
    
    // Obtener una entidad con su historial
    const entityWithHistory = await businessModule.getEntityWithHistory(entityWithVersion.entity.id);
    console.log('Entity with history:', entityWithHistory);
    
    // Cerrar el módulo
    await spm.shutdown();
    console.log('SPM Module shutdown completed');
  } catch (error) {
    console.error('Error in example:', error);
  }
}

// Ejecutar el ejemplo si este archivo se ejecuta directamente
if (require.main === module) {
  example();
}

module.exports = { example };