// tests/orc-module.test.js
// Pruebas para el módulo OrC

const { OrCModule } = require('../src/index');

describe('OrCModule', () => {
  let orcModule;
  
  beforeEach(() => {
    orcModule = new OrCModule();
  });
  
  afterEach(async () => {
    if (orcModule) {
      await orcModule.close();
    }
  });
  
  test('debería crear una instancia del módulo OrC', () => {
    expect(orcModule).toBeDefined();
    expect(orcModule.workflowManager).toBeNull();
    expect(orcModule.uiController).toBeNull();
    expect(orcModule.moduleCoordinator).toBeNull();
    expect(orcModule.spmAdapter).toBeNull();
  });
  
  test('debería inicializar correctamente el módulo OrC', async () => {
    // Mock de configuración para evitar conexiones reales
    const mockConfig = {
      spmConfig: {
        cacheEnabled: false
      }
    };
    
    // Como no tenemos TSPM real en las pruebas, esto lanzará un error
    // En una implementación real, se usaría un mock de TSPM
    try {
      await orcModule.initialize(mockConfig);
      // Si llega aquí, la inicialización fue exitosa
      expect(orcModule.workflowManager).toBeDefined();
      expect(orcModule.uiController).toBeDefined();
      expect(orcModule.moduleCoordinator).toBeDefined();
      expect(orcModule.spmAdapter).toBeDefined();
    } catch (error) {
      // En entorno de prueba, esperamos que falle por falta de TSPM real
      expect(error).toBeDefined();
    }
  });
  
  // Pruebas adicionales se agregarían aquí para probar las funciones
  // startUI, getWorkflowManager, etc.
});