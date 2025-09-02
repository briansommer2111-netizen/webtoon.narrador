// tests/unit/spm.test.js
// Pruebas unitarias para el módulo SPM

const { SPMModule } = require('../../src/index');

describe('SPM Module', () => {
  let spmModule;

  beforeEach(() => {
    spmModule = new SPMModule();
  });

  describe('Initialization', () => {
    it('should create an instance of SPMModule', () => {
      expect(spmModule).toBeInstanceOf(SPMModule);
    });

    it('should have uninitialized submodules', () => {
      expect(spmModule.dbModule).toBeNull();
      expect(spmModule.mediaModule).toBeNull();
      expect(spmModule.businessModule).toBeNull();
      expect(spmModule.isInitialized).toBe(false);
    });
  });

  describe('Business Module Access', () => {
    it('should throw an error when trying to access business module before initialization', () => {
      expect(() => {
        spmModule.getBusinessModule();
      }).toThrow('SPM Module not initialized. Call initialize() first.');
    });
  });
});