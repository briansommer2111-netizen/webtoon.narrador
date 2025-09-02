// tests/error-scenarios/emv-adapter-errors.test.js
// Pruebas de escenarios de error para el adaptador EmV

const EmVAdapter = require('../../src/adapters/emv-adapter');

// Mock del módulo EmV
jest.mock('@webtoon-narrador/emv');

describe('EmV Adapter Error Scenarios', () => {
  let emvAdapter;
  let mockTspmAdapter;

  beforeEach(() => {
    // Crear mock del adaptador TSPM
    mockTspmAdapter = {
      getElement: jest.fn(),
      updateElement: jest.fn().mockResolvedValue({ updated: true }),
      isInitialized: jest.fn().mockReturnValue(true)
    };

    emvAdapter = new EmVAdapter(mockTspmAdapter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization Errors', () => {
    test('debería manejar errores cuando no se proporciona un adaptador TSPM', () => {
      expect(() => new EmVAdapter(null))
        .toThrow('Se requiere un adaptador TSPM para inicializar el adaptador EmV');
    });

    test('debería manejar errores durante la inicialización del módulo EmV', async () => {
      const mockEmVModule = require('@webtoon-narrador/emv');
      mockEmVModule.EmVModule = jest.fn().mockImplementation(() => {
        throw new Error('EmV module initialization failed');
      });

      const failingAdapter = new EmVAdapter(mockTspmAdapter);

      await expect(failingAdapter.initialize())
        .rejects.toThrow('Fallo en inicialización de EmV: EmV module initialization failed');
    });

    test('debería manejar errores cuando la instancia EmV es inválida', async () => {
      const mockEmVModule = require('@webtoon-narrador/emv');
      mockEmVModule.EmVModule = jest.fn().mockReturnValue({
        // No tiene método initialize
      });

      const failingAdapter = new EmVAdapter(mockTspmAdapter);

      await expect(failingAdapter.initialize())
        .rejects.toThrow('Instancia EmV inválida o método initialize no disponible');
    });
  });

  describe('Scene Video Processing Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await emvAdapter.initialize();

      await expect(emvAdapter.processSceneVideos(''))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');

      await expect(emvAdapter.processSceneVideos(null))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores cuando EmV no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(emvAdapter.processSceneVideos(projectId))
        .rejects.toThrow('EmV no inicializado');
    });

    test('debería manejar errores cuando el proyecto no se encuentra', async () => {
      await emvAdapter.initialize();

      mockTspmAdapter.getElement = jest.fn().mockResolvedValue(null); // Proyecto no encontrado

      await expect(emvAdapter.processSceneVideos(projectId))
        .rejects.toThrow(`Proyecto ${projectId} no encontrado o sin activos multimedia`);
    });

    test('debería manejar errores cuando el proyecto no tiene activos multimedia', async () => {
      await emvAdapter.initialize();

      mockTspmAdapter.getElement = jest.fn().mockResolvedValue({
        id: projectId
        // No tiene mediaAssets
      });

      await expect(emvAdapter.processSceneVideos(projectId))
        .rejects.toThrow(`Proyecto ${projectId} no encontrado o sin activos multimedia`);
    });

    test('debería manejar errores durante el procesamiento de videos de escenas', async () => {
      await emvAdapter.initialize();

      mockTspmAdapter.getElement = jest.fn().mockResolvedValue({
        id: projectId,
        mediaAssets: [{ id: 'm1', type: 'image' }, { id: 'm2', type: 'audio' }]
      });

      // Mock de la instancia EmV para que falle
      const mockEmVInstance = {
        processSceneVideos: jest.fn().mockImplementation(() => {
          throw new Error('Scene video processing failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockEmVModule = require('@webtoon-narrador/emv');
      mockEmVModule.EmVModule = jest.fn().mockReturnValue(mockEmVInstance);

      const reinitializedAdapter = new EmVAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.processSceneVideos(projectId))
        .rejects.toThrow('Fallo al procesar videos de escenas con EmV: Operación falló después de 3 intentos: Scene video processing failed');
    });
  });

  describe('Chapter Video Creation Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await emvAdapter.initialize();

      await expect(emvAdapter.createChapterVideos(''))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');

      await expect(emvAdapter.createChapterVideos(null))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores cuando EmV no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(emvAdapter.createChapterVideos(projectId))
        .rejects.toThrow('EmV no inicializado');
    });

    test('debería manejar errores cuando el proyecto no se encuentra', async () => {
      await emvAdapter.initialize();

      mockTspmAdapter.getElement = jest.fn().mockResolvedValue(null); // Proyecto no encontrado

      await expect(emvAdapter.createChapterVideos(projectId))
        .rejects.toThrow(`Proyecto ${projectId} no encontrado o sin videos de escenas`);
    });

    test('debería manejar errores cuando el proyecto no tiene videos de escenas', async () => {
      await emvAdapter.initialize();

      mockTspmAdapter.getElement = jest.fn().mockResolvedValue({
        id: projectId
        // No tiene sceneVideos
      });

      await expect(emvAdapter.createChapterVideos(projectId))
        .rejects.toThrow(`Proyecto ${projectId} no encontrado o sin videos de escenas`);
    });

    test('debería manejar errores durante la creación de videos de capítulos', async () => {
      await emvAdapter.initialize();

      mockTspmAdapter.getElement = jest.fn().mockResolvedValue({
        id: projectId,
        sceneVideos: [{ id: 'sv1', path: '/path/video1.mp4' }, { id: 'sv2', path: '/path/video2.mp4' }]
      });

      // Mock de la instancia EmV para que falle
      const mockEmVInstance = {
        createChapterVideos: jest.fn().mockImplementation(() => {
          throw new Error('Chapter video creation failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockEmVModule = require('@webtoon-narrador/emv');
      mockEmVModule.EmVModule = jest.fn().mockReturnValue(mockEmVInstance);

      const reinitializedAdapter = new EmVAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.createChapterVideos(projectId))
        .rejects.toThrow('Fallo al crear videos de capítulos con EmV: Operación falló después de 3 intentos: Chapter video creation failed');
    });
  });

  describe('Image Enhancement Errors', () => {
    const imagePaths = ['/path/image1.jpg', '/path/image2.jpg'];

    test('debería manejar errores de rutas de imágenes inválidas', async () => {
      await emvAdapter.initialize();

      await expect(emvAdapter.enhanceImages(null))
        .rejects.toThrow('Rutas de imágenes inválidas: se requiere un arreglo');

      await expect(emvAdapter.enhanceImages('invalid'))
        .rejects.toThrow('Rutas de imágenes inválidas: se requiere un arreglo');

      await expect(emvAdapter.enhanceImages([]))
        .rejects.toThrow('No se proporcionaron rutas de imágenes para mejorar');
    });

    test('debería manejar errores de rutas de imagen inválidas', async () => {
      await emvAdapter.initialize();

      const invalidImagePaths = [
        '/path/image1.jpg',
        '', // Ruta vacía
        null // Ruta nula
      ];

      await expect(emvAdapter.enhanceImages(invalidImagePaths))
        .rejects.toThrow('Ruta de imagen inválida: cada ruta debe ser una cadena no vacía');
    });

    test('debería manejar errores cuando EmV no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(emvAdapter.enhanceImages(imagePaths))
        .rejects.toThrow('EmV no inicializado');
    });

    test('debería manejar errores durante la mejora de imágenes', async () => {
      await emvAdapter.initialize();

      // Mock de la instancia EmV para que falle
      const mockEmVInstance = {
        enhanceImages: jest.fn().mockImplementation(() => {
          throw new Error('Image enhancement failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockEmVModule = require('@webtoon-narrador/emv');
      mockEmVModule.EmVModule = jest.fn().mockReturnValue(mockEmVInstance);

      const reinitializedAdapter = new EmVAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.enhanceImages(imagePaths))
        .rejects.toThrow('Fallo al mejorar imágenes: Operación falló después de 3 intentos: Image enhancement failed');
    });
  });

  describe('Closing Errors', () => {
    test('debería manejar errores durante el cierre del módulo EmV', async () => {
      await emvAdapter.initialize();

      // Mock de la instancia EmV para que falle al cerrar
      const mockEmVInstance = {
        close: jest.fn().mockImplementation(() => {
          throw new Error('EmV close failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockEmVModule = require('@webtoon-narrador/emv');
      mockEmVModule.EmVModule = jest.fn().mockReturnValue(mockEmVInstance);

      const reinitializedAdapter = new EmVAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.close())
        .rejects.toThrow('Fallo en cierre de EmV: EmV close failed');
    });
  });
});