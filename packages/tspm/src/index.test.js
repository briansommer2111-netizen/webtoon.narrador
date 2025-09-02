const { TSPM } = require('./index');

describe('TSPM Module', () => {
  let tspm;

  beforeEach(() => {
    // Initialize TSPM with test configuration
    tspm = new TSPM({
      spmPath: '../spm',
      cacheEnabled: false,
      loggingEnabled: false,
      metricsEnabled: false
    });
  });

  describe('Initialization', () => {
    test('should create TSPM instance with default configuration', () => {
      expect(tspm).toBeInstanceOf(TSPM);
      expect(tspm.config.cacheEnabled).toBe(false);
      expect(tspm.config.loggingEnabled).toBe(false);
    });

    test('should have all required components after initialization', async () => {
      // Initialize the module first
      await tspm.initialize();
      
      expect(tspm.getConnector()).toBeDefined();
      expect(tspm.getErrorHandler()).toBeDefined();
      expect(tspm.getCacheManager()).toBeDefined();
      expect(tspm.getLogger()).toBeDefined();
      expect(tspm.getMetrics()).toBeDefined();
    });
    
    test('should not have components before initialization', async () => {
      // Before initialization, accessing components should throw an error
      expect(() => tspm.getConnector()).toThrow('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      expect(() => tspm.getErrorHandler()).toThrow('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      expect(() => tspm.getCacheManager()).toThrow('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      expect(() => tspm.getLogger()).toThrow('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      expect(() => tspm.getMetrics()).toThrow('El módulo TSPM no está inicializado. Llame a initialize() primero.');
    });
  });

  describe('Public API', () => {
    test('should have all required methods', () => {
      expect(typeof tspm.initialize).toBe('function');
      expect(typeof tspm.close).toBe('function');
      expect(typeof tspm.getElement).toBe('function');
      expect(typeof tspm.createElement).toBe('function');
      expect(typeof tspm.updateElement).toBe('function');
      expect(typeof tspm.deleteElement).toBe('function');
      expect(typeof tspm.findElements).toBe('function');
      expect(typeof tspm.getStats).toBe('function');
    });
    
    test('should not allow operations before initialization', async () => {
      // Before initialization, operations should throw an error
      await expect(tspm.getElement('test-id')).rejects.toThrow('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      await expect(tspm.createElement({})).rejects.toThrow('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      await expect(tspm.updateElement('test-id', {})).rejects.toThrow('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      await expect(tspm.deleteElement('test-id')).rejects.toThrow('El módulo TSPM no está inicializado. Llame a initialize() primero.');
      await expect(tspm.findElements({})).rejects.toThrow('El módulo TSPM no está inicializado. Llame a initialize() primero.');
    });
  });
});