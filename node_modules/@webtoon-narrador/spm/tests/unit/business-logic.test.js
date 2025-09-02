// tests/unit/business-logic.test.js
// Pruebas unitarias para el submódulo de lógica de negocio

const { BusinessLogicModule } = require('../../src/modules/business-logic');

describe('Business Logic Module', () => {
  let businessModule;

  beforeEach(() => {
    // Crear mocks para las dependencias
    const dbModuleMock = {
      getEntityManager: jest.fn(),
      getVersionManager: jest.fn(),
      getRelationshipManager: jest.fn()
    };
    
    const mediaModuleMock = {
      getFileManager: jest.fn(),
      getMetadataManager: jest.fn(),
      getStorageOrganizer: jest.fn()
    };
    
    businessModule = new BusinessLogicModule(dbModuleMock, mediaModuleMock);
  });

  describe('Initialization', () => {
    it('should create an instance of BusinessLogicModule', () => {
      expect(businessModule).toBeInstanceOf(BusinessLogicModule);
    });
  });
});