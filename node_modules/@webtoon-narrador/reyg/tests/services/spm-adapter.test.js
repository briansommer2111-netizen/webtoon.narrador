// tests/services/spm-adapter.test.js
// Pruebas unitarias para el componente SPMAdapter

const { SPMAdapter } = require('../../src/services/spm-adapter');

// Mock para el módulo SPM
const mockSPMModule = {
  getBusinessModule: jest.fn().mockReturnValue({
    getProjectById: jest.fn().mockResolvedValue({
      id: 'project-123',
      name: 'Test Project',
      entities: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }),
    createEntityWithVersion: jest.fn().mockResolvedValue({
      entity: { id: 'entity-123', name: 'Test Entity' },
      version: { id: 'version-123' }
    }),
    updateEntityAndVersion: jest.fn().mockResolvedValue({
      entity: { id: 'entity-123', name: 'Updated Entity' },
      version: { id: 'version-456' }
    })
  })
};

describe('SPMAdapter', () => {
  let spmAdapter;

  beforeEach(() => {
    spmAdapter = new SPMAdapter(mockSPMModule);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization', () => {
    it('should create an instance of SPMAdapter', () => {
      expect(spmAdapter).toBeInstanceOf(SPMAdapter);
    });

    it('should initialize successfully with valid SPM module', async () => {
      await expect(spmAdapter.initialize()).resolves.toBeUndefined();
      expect(spmAdapter.isInitialized).toBe(true);
    });

    it('should throw error with invalid SPM module', async () => {
      const invalidAdapter = new SPMAdapter(null);
      await expect(invalidAdapter.initialize()).rejects.toThrow('SPM module not provided or invalid');
    });
  });

  describe('getProjectContext', () => {
    beforeEach(async () => {
      await spmAdapter.initialize();
    });

    it('should retrieve project context from SPM', async () => {
      const context = await spmAdapter.getProjectContext('project-123');
      
      expect(context).toBeInstanceOf(Object);
      expect(context).toHaveProperty('projectId', 'project-123');
      expect(context).toHaveProperty('projectName', 'Test Project');
      expect(context).toHaveProperty('entities');
      expect(context).toHaveProperty('createdAt');
      expect(mockSPMModule.getBusinessModule).toHaveBeenCalled();
    });

    it('should handle SPM errors gracefully', async () => {
      // Mock error in SPM
      const errorSPMModule = {
        getBusinessModule: jest.fn().mockReturnValue({
          getProjectById: jest.fn().mockRejectedValue(new Error('SPM Error'))
        })
      };
      
      const errorAdapter = new SPMAdapter(errorSPMModule);
      await errorAdapter.initialize();
      
      const context = await errorAdapter.getProjectContext('project-123');
      expect(context).toBeInstanceOf(Object);
      // Should return empty context on error
    });
  });

  describe('validateAndSync', () => {
    beforeEach(async () => {
      await spmAdapter.initialize();
    });

    it('should validate and sync results with SPM', async () => {
      const results = {
        entities: [
          { id: 'entity-1', name: 'Test Entity', type: 'character' }
        ],
        scenes: [
          { id: 'scene-1', number: 1, content: 'Test scene' }
        ],
        narrativeAnalysis: {
          themes: ['test']
        }
      };

      const validatedResults = await spmAdapter.validateAndSync('project-123', results);
      
      expect(validatedResults).toBeInstanceOf(Object);
      expect(validatedResults).toHaveProperty('entities');
      expect(validatedResults).toHaveProperty('scenes');
      expect(validatedResults).toHaveProperty('narrativeAnalysis');
    });
  });

  describe('validateEntities', () => {
    beforeEach(async () => {
      await spmAdapter.initialize();
    });

    it('should validate entities', async () => {
      const entities = [
        { id: 'entity-1', name: 'Test Entity', type: 'character' }
      ];

      const validatedEntities = await spmAdapter.validateEntities('project-123', entities);
      
      expect(validatedEntities).toBeInstanceOf(Array);
      expect(validatedEntities).toHaveLength(1);
      expect(validatedEntities[0]).toHaveProperty('id');
      expect(validatedEntities[0]).toHaveProperty('createdAt');
    });
  });

  describe('saveResults', () => {
    beforeEach(async () => {
      await spmAdapter.initialize();
    });

    it('should save results to SPM', async () => {
      const results = {
        entities: [
          { id: 'entity-1', name: 'Test Entity', type: 'character' }
        ],
        scenes: [
          { id: 'scene-1', number: 1, content: 'Test scene' }
        ],
        narrativeAnalysis: {
          themes: ['test']
        }
      };

      await expect(spmAdapter.saveResults('project-123', results)).resolves.toBeUndefined();
      expect(mockSPMModule.getBusinessModule().createEntityWithVersion).toHaveBeenCalled();
    });

    it('should handle SPM unavailability', async () => {
      const unavailableAdapter = new SPMAdapter({
        getBusinessModule: jest.fn().mockReturnValue(null)
      });
      await unavailableAdapter.initialize();
      
      const results = { entities: [], scenes: [], narrativeAnalysis: {} };
      await expect(unavailableAdapter.saveResults('project-123', results)).resolves.toBeUndefined();
    });
  });

  describe('Error Handling', () => {
    it('should throw error when methods are called before initialization', async () => {
      const spmAdapter = new SPMAdapter(mockSPMModule);
      
      await expect(spmAdapter.getProjectContext('project-123')).rejects.toThrow('SPMAdapter not initialized');
      await expect(spmAdapter.validateAndSync('project-123', {})).rejects.toThrow('SPMAdapter not initialized');
      await expect(spmAdapter.validateEntities('project-123', [])).rejects.toThrow('SPMAdapter not initialized');
      await expect(spmAdapter.saveResults('project-123', {})).rejects.toThrow('SPMAdapter not initialized');
    });
  });
});