// tests/error-scenarios/gcm-adapter-errors.test.js
// Pruebas de escenarios de error para el adaptador GCM

const GCMAdapter = require('../../src/adapters/gcm-adapter');

// Mock del módulo GCM
jest.mock('@webtoon-narrador/gcm');

describe('GCM Adapter Error Scenarios', () => {
  let gcmAdapter;
  let mockTspmAdapter;

  beforeEach(() => {
    // Crear mock del adaptador TSPM
    mockTspmAdapter = {
      getElement: jest.fn(),
      updateElement: jest.fn().mockResolvedValue({ updated: true }),
      isInitialized: jest.fn().mockReturnValue(true)
    };

    gcmAdapter = new GCMAdapter(mockTspmAdapter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization Errors', () => {
    test('debería manejar errores cuando no se proporciona un adaptador TSPM', () => {
      expect(() => new GCMAdapter(null))
        .toThrow('Se requiere un adaptador TSPM para inicializar el adaptador GCM');
    });

    test('debería manejar errores durante la inicialización del módulo GCM', async () => {
      const mockGCMModule = require('@webtoon-narrador/gcm');
      mockGCMModule.GCMModule = jest.fn().mockImplementation(() => {
        throw new Error('GCM module initialization failed');
      });

      const failingAdapter = new GCMAdapter(mockTspmAdapter);

      await expect(failingAdapter.initialize())
        .rejects.toThrow('Fallo en inicialización de GCM: GCM module initialization failed');
    });

    test('debería manejar errores cuando la instancia GCM es inválida', async () => {
      const mockGCMModule = require('@webtoon-narrador/gcm');
      mockGCMModule.GCMModule = jest.fn().mockReturnValue({
        // No tiene método initialize
      });

      const failingAdapter = new GCMAdapter(mockTspmAdapter);

      await expect(failingAdapter.initialize())
        .rejects.toThrow('Instancia GCM inválida o método initialize no disponible');
    });
  });

  describe('Content Generation Errors', () => {
    const scenes = [
      { id: 's1', content: 'Scene 1 content' },
      { id: 's2', content: 'Scene 2 content' }
    ];

    test('debería manejar errores de escenas inválidas', async () => {
      await gcmAdapter.initialize();

      await expect(gcmAdapter.generateContent(null))
        .rejects.toThrow('Escenas inválidas: se requiere un arreglo');

      await expect(gcmAdapter.generateContent('invalid'))
        .rejects.toThrow('Escenas inválidas: se requiere un arreglo');

      await expect(gcmAdapter.generateContent([]))
        .rejects.toThrow('No se proporcionaron escenas para generar contenido');
    });

    test('debería manejar errores de escenas con datos incompletos', async () => {
      await gcmAdapter.initialize();

      const invalidScenes = [
        { id: 's1' }, // Falta content
        { content: 'Scene 2 content' } // Falta id
      ];

      await expect(gcmAdapter.generateContent(invalidScenes))
        .rejects.toThrow('Escena inválida: cada escena debe tener id y content');
    });

    test('debería manejar errores cuando GCM no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(gcmAdapter.generateContent(scenes))
        .rejects.toThrow('GCM no inicializado');
    });

    test('debería manejar errores durante la generación de contenido', async () => {
      await gcmAdapter.initialize();

      // Mock de la instancia GCM para que falle
      const mockGCMInstance = {
        sendAutomaticRequest: jest.fn().mockImplementation(() => {
          throw new Error('GCM content generation failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockGCMModule = require('@webtoon-narrador/gcm');
      mockGCMModule.GCMModule = jest.fn().mockReturnValue(mockGCMInstance);

      const reinitializedAdapter = new GCMAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.generateContent(scenes))
        .rejects.toThrow('Fallo al generar contenido con GCM: Operación falló después de 3 intentos: GCM content generation failed');
    });
  });

  describe('Prompt Generation Errors', () => {
    const sceneId = 'scene-123';
    const contentType = 'image';

    test('debería manejar errores de ID de escena inválido', async () => {
      await gcmAdapter.initialize();

      await expect(gcmAdapter.generatePrompts('', contentType))
        .rejects.toThrow('ID de escena inválido: se requiere una cadena no vacía');

      await expect(gcmAdapter.generatePrompts(null, contentType))
        .rejects.toThrow('ID de escena inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de tipo de contenido inválido', async () => {
      await gcmAdapter.initialize();

      await expect(gcmAdapter.generatePrompts(sceneId, ''))
        .rejects.toThrow('Tipo de contenido inválido: se requiere una cadena no vacía');

      await expect(gcmAdapter.generatePrompts(sceneId, null))
        .rejects.toThrow('Tipo de contenido inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores cuando GCM no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(gcmAdapter.generatePrompts(sceneId, contentType))
        .rejects.toThrow('GCM no inicializado');
    });

    test('debería manejar errores durante la generación de prompts', async () => {
      await gcmAdapter.initialize();

      // Mock de la instancia GCM para que falle
      const mockGCMInstance = {
        generatePrompts: jest.fn().mockImplementation(() => {
          throw new Error('Prompt generation failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockGCMModule = require('@webtoon-narrador/gcm');
      mockGCMModule.GCMModule = jest.fn().mockReturnValue(mockGCMInstance);

      const reinitializedAdapter = new GCMAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.generatePrompts(sceneId, contentType))
        .rejects.toThrow('Fallo al generar prompts: Operación falló después de 3 intentos: Prompt generation failed');
    });
  });

  describe('Media Storage Errors', () => {
    const mediaData = { id: 'm1', type: 'image', path: '/path/image.jpg' };
    const sceneContext = { sceneId: 's1', projectId: 'p1' };

    test('debería manejar errores de datos de contenido multimedia inválidos', async () => {
      await gcmAdapter.initialize();

      await expect(gcmAdapter.storeMediaInSPM(null, sceneContext))
        .rejects.toThrow('Datos de contenido multimedia inválidos: se requiere un objeto');

      await expect(gcmAdapter.storeMediaInSPM('invalid', sceneContext))
        .rejects.toThrow('Datos de contenido multimedia inválidos: se requiere un objeto');
    });

    test('debería manejar errores de contexto de escena inválido', async () => {
      await gcmAdapter.initialize();

      await expect(gcmAdapter.storeMediaInSPM(mediaData, null))
        .rejects.toThrow('Contexto de escena inválido: se requiere un objeto');

      await expect(gcmAdapter.storeMediaInSPM(mediaData, 'invalid'))
        .rejects.toThrow('Contexto de escena inválido: se requiere un objeto');
    });

    test('debería manejar errores cuando GCM no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(gcmAdapter.storeMediaInSPM(mediaData, sceneContext))
        .rejects.toThrow('GCM no inicializado');
    });

    test('debería manejar errores durante el almacenamiento de contenido en SPM', async () => {
      await gcmAdapter.initialize();

      // Mock de la instancia GCM para que falle
      const mockGCMInstance = {
        storeInSPM: jest.fn().mockImplementation(() => {
          throw new Error('SPM storage failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockGCMModule = require('@webtoon-narrador/gcm');
      mockGCMModule.GCMModule = jest.fn().mockReturnValue(mockGCMInstance);

      const reinitializedAdapter = new GCMAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.storeMediaInSPM(mediaData, sceneContext))
        .rejects.toThrow('Fallo al almacenar contenido en SPM: Operación falló después de 3 intentos: SPM storage failed');
    });
  });

  describe('Closing Errors', () => {
    test('debería manejar errores durante el cierre del módulo GCM', async () => {
      await gcmAdapter.initialize();

      // Mock de la instancia GCM para que falle al cerrar
      const mockGCMInstance = {
        close: jest.fn().mockImplementation(() => {
          throw new Error('GCM close failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockGCMModule = require('@webtoon-narrador/gcm');
      mockGCMModule.GCMModule = jest.fn().mockReturnValue(mockGCMInstance);

      const reinitializedAdapter = new GCMAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.close())
        .rejects.toThrow('Fallo en cierre de GCM: GCM close failed');
    });
  });
});