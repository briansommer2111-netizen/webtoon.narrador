// tests/tspm-adapter.test.js
// Pruebas para el adaptador TSPM en el módulo RECM

const { TSPMAdapter } = require('../src/services/tspm-adapter');

describe('TSPMAdapter', () => {
  let tspmAdapter;
  
  beforeEach(() => {
    tspmAdapter = new TSPMAdapter({
      cacheEnabled: false // Deshabilitar caché para pruebas
    });
  });
  
  afterEach(async () => {
    if (tspmAdapter) {
      await tspmAdapter.close();
    }
  });
  
  test('debería crear una instancia del adaptador TSPM', () => {
    expect(tspmAdapter).toBeDefined();
    expect(tspmAdapter.tspmInstance).toBeNull();
  });
  
  test('debería inicializar correctamente el adaptador TSPM', async () => {
    await tspmAdapter.initialize();
    expect(tspmAdapter.tspmInstance).toBeDefined();
  });
  
  test('debería cerrar correctamente el adaptador TSPM', async () => {
    await tspmAdapter.initialize();
    expect(tspmAdapter.tspmInstance).toBeDefined();
    
    await tspmAdapter.close();
    expect(tspmAdapter.tspmInstance).toBeNull();
  });
  
  // Pruebas adicionales se agregarían aquí para probar las funciones
  // getElement, updateElement, createElement, etc.
});