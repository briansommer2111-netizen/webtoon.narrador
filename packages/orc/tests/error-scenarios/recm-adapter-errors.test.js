// tests/error-scenarios/recm-adapter-errors.test.js
// Pruebas de escenarios de error para el adaptador RECM

const RECMAdapter = require('../../src/adapters/recm-adapter');

// Mock del módulo RECM
jest.mock('@webtoon-narrador/recm');

describe('RECM Adapter Error Scenarios', () => {
  let recmAdapter;
  let mockTspmAdapter;

  beforeEach(() => {
    // Crear mock del adaptador TSPM
    mockTspmAdapter = {
      getElement: jest.fn(),
      updateElement: jest.fn().mockResolvedValue({ updated: true }),
      isInitialized: jest.fn().mockReturnValue(true)
    };

    recmAdapter = new RECMAdapter(mockTspmAdapter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Initialization Errors', () => {
    test('debería manejar errores cuando no se proporciona un adaptador TSPM', () => {
      expect(() => new RECMAdapter(null))
        .toThrow('Se requiere un adaptador TSPM para inicializar el adaptador RECM');
    });

    test('debería manejar errores durante la inicialización del módulo RECM', async () => {
      const mockRECMModule = require('@webtoon-narrador/recm');
      mockRECMModule.RECMModule = jest.fn().mockImplementation(() => {
        throw new Error('RECM module initialization failed');
      });

      const failingAdapter = new RECMAdapter(mockTspmAdapter);

      await expect(failingAdapter.initialize())
        .rejects.toThrow('Fallo en inicialización de RECM: RECM module initialization failed');
    });

    test('debería manejar errores cuando la instancia RECM es inválida', async () => {
      const mockRECMModule = require('@webtoon-narrador/recm');
      mockRECMModule.RECMModule = jest.fn().mockReturnValue({
        // No tiene método initialize
      });

      const failingAdapter = new RECMAdapter(mockTspmAdapter);

      await expect(failingAdapter.initialize())
        .rejects.toThrow('Instancia RECM inválida o método initialize no disponible');
    });
  });

  describe('Video Editing Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';
    const editData = {
      videoId: 'video-123',
      startTime: 10,
      endTime: 30
    };

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editVideo('', editData))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');

      await expect(recmAdapter.editVideo(null, editData))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de datos de edición inválidos', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editVideo(projectId, null))
        .rejects.toThrow('Datos de edición inválidos: se requiere un objeto');

      await expect(recmAdapter.editVideo(projectId, 'invalid'))
        .rejects.toThrow('Datos de edición inválidos: se requiere un objeto');
    });

    test('debería manejar errores de ID de video inválido', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editVideo(projectId, { ...editData, videoId: '' }))
        .rejects.toThrow('ID de video inválido: se requiere una cadena no vacía');

      await expect(recmAdapter.editVideo(projectId, { ...editData, videoId: null }))
        .rejects.toThrow('ID de video inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de tiempo de inicio y fin inválidos', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editVideo(projectId, { ...editData, startTime: 'invalid' }))
        .rejects.toThrow('Tiempo de inicio y fin inválidos: se requieren números');

      await expect(recmAdapter.editVideo(projectId, { ...editData, endTime: 'invalid' }))
        .rejects.toThrow('Tiempo de inicio y fin inválidos: se requieren números');
    });

    test('debería manejar errores cuando RECM no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(recmAdapter.editVideo(projectId, editData))
        .rejects.toThrow('RECM no inicializado');
    });

    test('debería manejar errores de validación de tiempo', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editVideo(projectId, { ...editData, startTime: 30, endTime: 10 }))
        .rejects.toThrow('El tiempo de inicio debe ser menor que el tiempo de fin');

      await expect(recmAdapter.editVideo(projectId, { ...editData, startTime: 10, endTime: 10 }))
        .rejects.toThrow('El tiempo de inicio debe ser menor que el tiempo de fin');
    });

    test('debería manejar errores durante la edición de video', async () => {
      await recmAdapter.initialize();

      // Mock de la instancia RECM para que falle
      const mockRECMInstance = {
        getVideoEditor: jest.fn().mockReturnValue({
          trimVideo: jest.fn().mockImplementation(() => {
            throw new Error('Video editing failed');
          })
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockRECMModule = require('@webtoon-narrador/recm');
      mockRECMModule.RECMModule = jest.fn().mockReturnValue(mockRECMInstance);

      const reinitializedAdapter = new RECMAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.editVideo(projectId, editData))
        .rejects.toThrow('Fallo al editar video con RECM: Operación falló después de 3 intentos: Video editing failed');
    });
  });

  describe('Audio Editing Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';
    const editData = {
      audioId: 'audio-123',
      startTime: 10,
      endTime: 30
    };

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editAudio('', editData))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');

      await expect(recmAdapter.editAudio(null, editData))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de datos de edición inválidos', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editAudio(projectId, null))
        .rejects.toThrow('Datos de edición inválidos: se requiere un objeto');

      await expect(recmAdapter.editAudio(projectId, 'invalid'))
        .rejects.toThrow('Datos de edición inválidos: se requiere un objeto');
    });

    test('debería manejar errores de ID de audio inválido', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editAudio(projectId, { ...editData, audioId: '' }))
        .rejects.toThrow('ID de audio inválido: se requiere una cadena no vacía');

      await expect(recmAdapter.editAudio(projectId, { ...editData, audioId: null }))
        .rejects.toThrow('ID de audio inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de tiempo de inicio y fin inválidos', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editAudio(projectId, { ...editData, startTime: 'invalid' }))
        .rejects.toThrow('Tiempo de inicio y fin inválidos: se requieren números');

      await expect(recmAdapter.editAudio(projectId, { ...editData, endTime: 'invalid' }))
        .rejects.toThrow('Tiempo de inicio y fin inválidos: se requieren números');
    });

    test('debería manejar errores cuando RECM no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(recmAdapter.editAudio(projectId, editData))
        .rejects.toThrow('RECM no inicializado');
    });

    test('debería manejar errores de validación de tiempo', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editAudio(projectId, { ...editData, startTime: 30, endTime: 10 }))
        .rejects.toThrow('El tiempo de inicio debe ser menor que el tiempo de fin');

      await expect(recmAdapter.editAudio(projectId, { ...editData, startTime: 10, endTime: 10 }))
        .rejects.toThrow('El tiempo de inicio debe ser menor que el tiempo de fin');
    });

    test('debería manejar errores durante la edición de audio', async () => {
      await recmAdapter.initialize();

      // Mock de la instancia RECM para que falle
      const mockRECMInstance = {
        getAudioEditor: jest.fn().mockReturnValue({
          trimAudio: jest.fn().mockImplementation(() => {
            throw new Error('Audio editing failed');
          })
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockRECMModule = require('@webtoon-narrador/recm');
      mockRECMModule.RECMModule = jest.fn().mockReturnValue(mockRECMInstance);

      const reinitializedAdapter = new RECMAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.editAudio(projectId, editData))
        .rejects.toThrow('Fallo al editar audio con RECM: Operación falló después de 3 intentos: Audio editing failed');
    });
  });

  describe('Image Editing Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';
    const editData = {
      imageId: 'image-123',
      width: 800,
      height: 600
    };

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editImage('', editData))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');

      await expect(recmAdapter.editImage(null, editData))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de datos de edición inválidos', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editImage(projectId, null))
        .rejects.toThrow('Datos de edición inválidos: se requiere un objeto');

      await expect(recmAdapter.editImage(projectId, 'invalid'))
        .rejects.toThrow('Datos de edición inválidos: se requiere un objeto');
    });

    test('debería manejar errores de ID de imagen inválido', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editImage(projectId, { ...editData, imageId: '' }))
        .rejects.toThrow('ID de imagen inválido: se requiere una cadena no vacía');

      await expect(recmAdapter.editImage(projectId, { ...editData, imageId: null }))
        .rejects.toThrow('ID de imagen inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de dimensiones de imagen inválidas', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editImage(projectId, { ...editData, width: 'invalid' }))
        .rejects.toThrow('Dimensiones de imagen inválidas: se requieren números para width y height');

      await expect(recmAdapter.editImage(projectId, { ...editData, height: 'invalid' }))
        .rejects.toThrow('Dimensiones de imagen inválidas: se requieren números para width y height');

      await expect(recmAdapter.editImage(projectId, { ...editData, width: null }))
        .rejects.toThrow('Dimensiones de imagen inválidas: se requieren números para width y height');
    });

    test('debería manejar errores cuando RECM no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(recmAdapter.editImage(projectId, editData))
        .rejects.toThrow('RECM no inicializado');
    });

    test('debería manejar errores de validación de dimensiones', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editImage(projectId, { ...editData, width: -100, height: 600 }))
        .rejects.toThrow('Las dimensiones de imagen deben ser números positivos');

      await expect(recmAdapter.editImage(projectId, { ...editData, width: 800, height: 0 }))
        .rejects.toThrow('Las dimensiones de imagen deben ser números positivos');
    });

    test('debería manejar errores durante la edición de imagen', async () => {
      await recmAdapter.initialize();

      // Mock de la instancia RECM para que falle
      const mockRECMInstance = {
        getImageEditor: jest.fn().mockReturnValue({
          resizeImage: jest.fn().mockImplementation(() => {
            throw new Error('Image editing failed');
          })
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockRECMModule = require('@webtoon-narrador/recm');
      mockRECMModule.RECMModule = jest.fn().mockReturnValue(mockRECMInstance);

      const reinitializedAdapter = new RECMAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.editImage(projectId, editData))
        .rejects.toThrow('Fallo al editar imagen con RECM: Operación falló después de 3 intentos: Image editing failed');
    });
  });

  describe('Metadata Editing Errors', () => {
    const projectId = '123e4567-e89b-12d3-a456-426614174000';
    const metadata = {
      title: 'Test Project',
      description: 'Test description'
    };

    test('debería manejar errores de ID de proyecto inválido', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editMetadata('', metadata))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');

      await expect(recmAdapter.editMetadata(null, metadata))
        .rejects.toThrow('ID de proyecto inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de metadatos inválidos', async () => {
      await recmAdapter.initialize();

      await expect(recmAdapter.editMetadata(projectId, null))
        .rejects.toThrow('Metadatos inválidos: se requiere un objeto');

      await expect(recmAdapter.editMetadata(projectId, 'invalid'))
        .rejects.toThrow('Metadatos inválidos: se requiere un objeto');
    });

    test('debería manejar errores cuando RECM no está inicializado', async () => {
      // No inicializamos el adaptador

      await expect(recmAdapter.editMetadata(projectId, metadata))
        .rejects.toThrow('RECM no inicializado');
    });

    test('debería manejar errores durante la edición de metadatos', async () => {
      await recmAdapter.initialize();

      // Mock de la instancia RECM para que falle
      const mockRECMInstance = {
        getMetadataEditor: jest.fn().mockReturnValue({
          updateMetadata: jest.fn().mockImplementation(() => {
            throw new Error('Metadata editing failed');
          })
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockRECMModule = require('@webtoon-narrador/recm');
      mockRECMModule.RECMModule = jest.fn().mockReturnValue(mockRECMInstance);

      const reinitializedAdapter = new RECMAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.editMetadata(projectId, metadata))
        .rejects.toThrow('Fallo al editar metadatos con RECM: Operación falló después de 3 intentos: Metadata editing failed');
    });
  });

  describe('Closing Errors', () => {
    test('debería manejar errores durante el cierre del módulo RECM', async () => {
      await recmAdapter.initialize();

      // Mock de la instancia RECM para que falle al cerrar
      const mockRECMInstance = {
        close: jest.fn().mockImplementation(() => {
          throw new Error('RECM close failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      const mockRECMModule = require('@webtoon-narrador/recm');
      mockRECMModule.RECMModule = jest.fn().mockReturnValue(mockRECMInstance);

      const reinitializedAdapter = new RECMAdapter(mockTspmAdapter);
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.close())
        .rejects.toThrow('Fallo en cierre de RECM: RECM close failed');
    });
  });
});