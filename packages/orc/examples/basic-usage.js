/**
 * Ejemplo de uso básico del módulo OrC
 * 
 * Este ejemplo demuestra cómo inicializar y usar el OrC
 */

const { OrCModule } = require('../src/index');

async function ejemploBasico() {
  console.log('Iniciando ejemplo básico de OrC...');
  
  try {
    // Crear instancia de OrC
    const orc = new OrCModule();
    
    // Inicializar OrC
    await orc.initialize({
      spmConfig: {
        // Configuración específica de SPM/TSPM
      },
      moduleConfig: {
        // Configuración de adaptadores de módulos
        reyg: { timeout: 30000 },
        gcm: { timeout: 60000 },
        emv: { timeout: 120000 },
        recm: { timeout: 60000 }
      },
      workflowConfig: {
        // Configuración de flujos de trabajo
      },
      uiConfig: {
        // Configuración de la interfaz de usuario
        port: 3000
      }
    });
    
    console.log('OrC inicializado correctamente');
    
    // Crear un proyecto de ejemplo
    const workflowManager = orc.getWorkflowManager();
    const proyecto = await workflowManager.createProject({
      name: 'Ejemplo Webtoon',
      description: 'Proyecto de ejemplo para demostrar OrC'
    });
    
    console.log('Proyecto creado:', proyecto);
    
    // Procesar texto de ejemplo
    const textoEjemplo = `
    María era una joven aventurera que vivía en un pequeño pueblo. 
    Un día descubrió un mapa del tesoro escondido en el ático de su abuela.
    Decidida a encontrar el tesoro, emprendió un viaje hacia la misteriosa isla.
    `;
    
    const resultado = await workflowManager.processText(proyecto.id, textoEjemplo);
    console.log('Texto procesado:', JSON.stringify(resultado, null, 2));
    
    // Cerrar OrC
    await orc.close();
    console.log('OrC cerrado correctamente');
    
  } catch (error) {
    console.error('Error en el ejemplo básico:', error);
  }
}

// Ejecutar ejemplo si este archivo se ejecuta directamente
if (require.main === module) {
  ejemploBasico();
}

module.exports = { ejemploBasico };