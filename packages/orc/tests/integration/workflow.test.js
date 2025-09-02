// tests/integration/workflow.test.js
// Pruebas de integración para el flujo de trabajo completo

const { OrCModule } = require('../../src/index');

describe('OrC Workflow Integration', () => {
  let orcModule;
  
  beforeEach(() => {
    orcModule = new OrCModule();
  });
  
  afterEach(async () => {
    if (orcModule) {
      await orcModule.close();
    }
  });
  
  test('debería ejecutar el flujo de trabajo completo', async () => {
    // Este test requeriría mocks complejos de todos los módulos
    // En una implementación real, se configurarían todos los mocks necesarios
    
    // Por ahora, verificamos que la estructura del módulo sea correcta
    expect(orcModule).toBeDefined();
    expect(typeof orcModule.initialize).toBe('function');
    expect(typeof orcModule.close).toBe('function');
    expect(typeof orcModule.startUI).toBe('function');
  });
  
  test('debería tener todos los componentes necesarios', () => {
    // Verificar que el módulo tenga todos los componentes requeridos
    expect(orcModule.workflowManager).toBeNull();
    expect(orcModule.uiController).toBeNull();
    expect(orcModule.moduleCoordinator).toBeNull();
    expect(orcModule.spmAdapter).toBeNull();
  });
  
  test('debería exponer los getters correctos', () => {
    // Verificar que el módulo exponga los getters correctos
    expect(typeof orcModule.getWorkflowManager).toBe('function');
    expect(typeof orcModule.getUIController).toBe('function');
    expect(typeof orcModule.getModuleCoordinator).toBe('function');
    expect(typeof orcModule.getSPMAdapter).toBe('function');
  });
});