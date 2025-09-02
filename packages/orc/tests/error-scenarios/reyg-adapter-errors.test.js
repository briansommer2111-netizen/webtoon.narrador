// tests/error-scenarios/reyg-adapter-errors.test.js
// Pruebas de escenarios de error para el adaptador REyG

const REyGAdapter = require('../../src/adapters/reyg-adapter');

// Mock del módulo REyG
jest.mock('@webtoon-narrador/reyg');

describe('REyG Adapter Error Scenarios', () => {
  let reygAdapter;
  let mockTspmAdapter;

  beforeEach(() => {
    // Crear mock del adaptador TSPM
    mockTspmAdapter = {
      getElement: jest.fn(),
      updateElement: jest.fn().mockResolvedValue({ updated: true }),
      isInitialized: jest.fn().mockReturnValue(true)
    };

    reygAdapter = new REyGAdapter(mockTspmAdapter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization Errors', () => {
    test('debería manejar errores cuando no se proporciona un adaptador TSPM', () => {
      expect(() => new REyGAdapter(null))
        .toThrow('Se requiere un adaptador TSPM para inicializar el adaptador REyG');
    });

    test('debería manejar errores durante la inicialización del módulo REyG', async () => {
      const mockREyGModule = require('@webtoon-narrador/reyg');
      mockREyGModule.REyGModule = jest.fn().mockImplementation(() => {
        throw new Error('REyG module initialization failed');
      });

      const failingAdapter = new REyGAdapter(mockTspmAdapter);

      await expect(failingAdapter.initialize())
        .rejects.toThrow('Fallo en inicialización de REyG: REyG module initialization failed');
    });

    test('debería manejar errores cuando la instancia REyG es inválida', async () => {
      const mockREyGModule = require('@webtoon-narrador/reyg');
      mockREyGModule.REyGModule = jest.fn().mockReturnValue({
        // No tiene método initialize
      });

      const failingAdapter = new REyGAdapter(mockTspmAdapter);

      await expect(failingAdapter.initialize())
        .rejects.toThrow('Instancia REyG inválida o método initialize no disponible');
    });
  });

  describe('Text Processing Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';
    const textContent = 'María caminaba por el bosque.';

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await reygAdapter.initialize();

      await expect(reygAdapter.processText('', textContent))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');

      await expect(reygAdapter.processText(null, textContent))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de contenido de texto inválido', async () => {
      await reygAdapter.initialize();

      await expect(reygAdapter.processText(projectId, ''))
        .rejects.toThrow('Contenido de texto inválido: se requiere una cadena no vacía');

      await expect(reygAdapter.processText(projectId, null))
        .rejects.toThrow('Contenido de texto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores cuando REyG no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(reygAdapter.processText(projectId, textContent))
        .rejects.toThrow('REyG no inicializado');
    });

    test('debería manejar errores durante el procesamiento de texto', async () => {
      await reygAdapter.initialize();

      // Mock de la instancia REyG para que falle
      const mockREyGInstance = {
        processText: jest.fn().mockImplementation(() => {
          throw new Error('REyG processing failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockREyGModule = require('@webtoon-narrador/reyg');
      mockREyGModule.REyGModule = jest.fn().mockReturnValue(mockREyGInstance);

      const reinitializedAdapter = new REyGAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.processText(projectId, textContent))
        .rejects.toThrow('Fallo al procesar texto con REyG: Operación falló después de 3 intentos: REyG processing failed');
    });

    test('debería manejar errores de resultado inválido del procesamiento', async () => {
      await reygAdapter.initialize();

      // Mock de la instancia REyG para que devuelva un resultado inválido
      const mockREyGInstance = {
        processText: jest.fn().mockResolvedValue(null), // Resultado inválido
        initialize: jest.fn().mockResolvedValue()
      };

      const mockREyGModule = require('@webtoon-narrador/reyg');
      mockREyGModule.REyGModule = jest.fn().mockReturnValue(mockREyGInstance);

      const reinitializedAdapter = new REyGAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.processText(projectId, textContent))
        .rejects.toThrow('Resultado de procesamiento de texto inválido');
    });
  });

  describe('Entity Extraction Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await reygAdapter.initialize();

      await expect(reygAdapter.extractEntities(''))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');

      await expect(reygAdapter.extractEntities(null))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores cuando REyG no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(reygAdapter.extractEntities(projectId))
        .rejects.toThrow('REyG no inicializado');
    });

    test('debería manejar errores cuando el proyecto no se encuentra', async () => {
      await reygAdapter.initialize();

      mockTspmAdapter.getElement = jest.fn().mockResolvedValue(null); // Proyecto no encontrado

      await expect(reygAdapter.extractEntities(projectId))
        .rejects.toThrow(`Proyecto ${projectId} no encontrado o sin contenido`);
    });

    test('debería manejar errores durante la extracción de entidades', async () => {
      await reygAdapter.initialize();

      mockTspmAdapter.getElement = jest.fn().mockResolvedValue({
        id: projectId,
        content: 'Test content'
      });

      // Mock de la instancia REyG para que falle
      const mockREyGInstance = {
        extractEntities: jest.fn().mockImplementation(() => {
          throw new Error('Entity extraction failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockREyGModule = require('@webtoon-narrador/reyg');
      mockREyGModule.REyGModule = jest.fn().mockReturnValue(mockREyGInstance);

      const reinitializedAdapter = new REyGAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.extractEntities(projectId))
        .rejects.toThrow('Fallo al extraer entidades: Operación falló después de 3 intentos: Entity extraction failed');
    });
  });

  describe('Scene Segmentation Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await reygAdapter.initialize();

      await expect(reygAdapter.segmentScenes(''))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');

      await expect(reygAdapter.segmentScenes(null))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores cuando REyG no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(reygAdapter.segmentScenes(projectId))
        .rejects.toThrow('REyG no inicializado');
    });

    test('debería manejar errores cuando el proyecto no se encuentra', async () => {
      await reygAdapter.initialize();

      mockTspmAdapter.getElement = jest.fn().mockResolvedValue(null); // Proyecto no encontrado

      await expect(reygAdapter.segmentScenes(projectId))
        .rejects.toThrow(`Proyecto ${projectId} no encontrado o sin contenido`);
    });

    test('debería manejar errores durante la segmentación de escenas', async () => {
      await reygAdapter.initialize();

      mockTspmAdapter.getElement = jest.fn().mockResolvedValue({
        id: projectId,
        content: 'Test content'
      });

      // Mock de la instancia REyG para que falle
      const mockREyGInstance = {
        segmentScenes: jest.fn().mockImplementation(() => {
          throw new Error('Scene segmentation failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockREyGModule = require('@webtoon-narrador/reyg');
      mockREyGModule.REyGModule = jest.fn().mockReturnValue(mockREyGInstance);

      const reinitializedAdapter = new REyGAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.segmentScenes(projectId))
        .rejects.toThrow('Fallo al segmentar escenas: Operación falló después de 3 intentos: Scene segmentation failed');
    });
  });

  describe('Closing Errors', () => {
    test('debería manejar errores durante el cierre del módulo REyG', async () => {
      await reygAdapter.initialize();

      // Mock de la instancia REyG para que falle al cerrar
      const mockREyGInstance = {
        close: jest.fn().mockImplementation(() => {
          throw new Error('REyG close failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockREyGModule = require('@webtoon-narrador/reyg');
      mockREyGModule.REyGModule = jest.fn().mockReturnValue(mockREyGInstance);

      const reinitializedAdapter = new REyGAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.close())
        .rejects.toThrow('Fallo en cierre de REyG: REyG close failed');
    });
  });
});