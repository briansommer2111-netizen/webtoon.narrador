// tests/error-scenarios/tspm-adapter-errors.test.js
// Pruebas de escenarios de error para el adaptador TSPM

const TSPMAdapter = require('../../src/adapters/tspm-adapter');

// Mock del módulo TSPM
jest.mock('@webtoon-narrador/tspm');

describe('TSPM Adapter Error Scenarios', () => {
  describe('Initialization Errors', () => {
    test('debería manejar errores durante la inicialización del módulo TSPM', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock the TSPM module to throw an error during initialization
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => {
            throw new Error('TSPM initialization failed');
          })
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const failingAdapter = new TSPMAdapter({ testMode: true });

      await expect(failingAdapter.initialize())
        .rejects.toThrow('Fallo en inicialización de TSPM: TSPM initialization failed');
    });

    test('debería manejar errores cuando la instancia TSPM es inválida', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock the TSPM module to return an invalid instance
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockReturnValue({
            // No tiene método initialize
          })
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const failingAdapter = new TSPMAdapter({ testMode: true });

      await expect(failingAdapter.initialize())
        .rejects.toThrow('Instancia TSPM inválida o método initialize no disponible');
    });
  });

  describe('Get Element Errors', () => {
    const elementId = '123e4567-e89b-12d3-a456-426614174000';

    test('debería manejar errores de ID de elemento inválido', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => ({
            initialize: jest.fn().mockResolvedValue()
          }))
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.getElement(''))
        .rejects.toThrow('ID de elemento inválido: se requiere una cadena no vacía');

      await expect(reinitializedAdapter.getElement(null))
        .rejects.toThrow('ID de elemento inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores cuando el elemento no se encuentra', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que devuelva null
      const mockTSPMInstance = {
        getElement: jest.fn().mockResolvedValue(null),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.getElement(elementId))
        .rejects.toThrow(`Elemento con ID ${elementId} no encontrado`);
    });

    test('debería manejar errores de conexión al TSPM', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de conexión
      const mockTSPMInstance = {
        getElement: jest.fn().mockImplementation(() => {
          const error = new Error('Connection refused');
          error.code = 'ECONNREFUSED';
          throw error;
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.getElement(elementId))
        .rejects.toThrow('Fallo al obtener elemento 123e4567-e89b-12d3-a456-426614174000 del TSPM: Operación falló después de 3 intentos: Connection refused');
    });

    test('debería manejar errores de tiempo de espera', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de tiempo de espera
      const mockTSPMInstance = {
        getElement: jest.fn().mockImplementation(() => {
          const error = new Error('Operation timeout');
          error.code = 'ETIMEDOUT';
          throw error;
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.getElement(elementId))
        .rejects.toThrow(`Fallo al obtener elemento ${elementId} del TSPM: Operación falló después de 3 intentos: Operation timeout`);
    });

    test('debería manejar errores generales durante la obtención de elementos', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle
      const mockTSPMInstance = {
        getElement: jest.fn().mockImplementation(() => {
          throw new Error('Element retrieval failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.getElement(elementId))
        .rejects.toThrow('Fallo al obtener elemento 123e4567-e89b-12d3-a456-426614174000 del TSPM: Operación falló después de 3 intentos: Element retrieval failed');
    });
  });

  describe('Update Element Errors', () => {
    const elementId = '123e4567-e89b-12d3-a456-426614174000';
    const updateData = { name: 'Updated Element' };

    test('debería manejar errores de ID de elemento inválido', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => ({
            initialize: jest.fn().mockResolvedValue()
          }))
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.updateElement('', updateData))
        .rejects.toThrow('ID de elemento inválido: se requiere una cadena no vacía');

      await expect(reinitializedAdapter.updateElement(null, updateData))
        .rejects.toThrow('ID de elemento inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de datos de actualización inválidos', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => ({
            initialize: jest.fn().mockResolvedValue()
          }))
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.updateElement(elementId, null))
        .rejects.toThrow('Datos de actualización inválidos: se requiere un objeto');

      await expect(reinitializedAdapter.updateElement(elementId, 'invalid'))
        .rejects.toThrow('Datos de actualización inválidos: se requiere un objeto');
    });

    test('debería manejar errores de conexión al TSPM', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de conexión
      const mockTSPMInstance = {
        updateElement: jest.fn().mockImplementation(() => {
          const error = new Error('Connection refused');
          error.code = 'ECONNREFUSED';
          throw error;
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.updateElement(elementId, updateData))
        .rejects.toThrow('Fallo al actualizar elemento 123e4567-e89b-12d3-a456-426614174000 en TSPM: Operación falló después de 3 intentos: Connection refused');
    });

    test('debería manejar errores de tiempo de espera', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de tiempo de espera
      const mockTSPMInstance = {
        updateElement: jest.fn().mockImplementation(() => {
          const error = new Error('Operation timeout');
          error.code = 'ETIMEDOUT';
          throw error;
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.updateElement(elementId, updateData))
        .rejects.toThrow(`Fallo al actualizar elemento ${elementId} en TSPM: Operación falló después de 3 intentos: Operation timeout`);
    });

    test('debería manejar errores de validación', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de validación
      const mockTSPMInstance = {
        updateElement: jest.fn().mockImplementation(() => {
          throw new Error('Validation error: invalid data');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.updateElement(elementId, updateData))
        .rejects.toThrow(`Fallo al actualizar elemento ${elementId} en TSPM: Operación falló después de 3 intentos: Validation error: invalid data`);
    });

    test('debería manejar errores generales durante la actualización de elementos', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle
      const mockTSPMInstance = {
        updateElement: jest.fn().mockImplementation(() => {
          throw new Error('Element update failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.updateElement(elementId, updateData))
        .rejects.toThrow('Fallo al actualizar elemento 123e4567-e89b-12d3-a456-426614174000 en TSPM: Operación falló después de 3 intentos: Element update failed');
    });
  });

  describe('Create Element Errors', () => {
    const elementData = { name: 'New Element', type: 'test' };

    test('debería manejar errores de datos de elemento inválidos', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => ({
            initialize: jest.fn().mockResolvedValue()
          }))
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.createElement(null))
        .rejects.toThrow('Datos de elemento inválidos: se requiere un objeto');

      await expect(reinitializedAdapter.createElement('invalid'))
        .rejects.toThrow('Datos de elemento inválidos: se requiere un objeto');
    });

    test('debería manejar errores de conexión al TSPM', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de conexión
      const mockTSPMInstance = {
        createElement: jest.fn().mockImplementation(() => {
          const error = new Error('Connection refused');
          error.code = 'ECONNREFUSED';
          throw error;
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.createElement(elementData))
        .rejects.toThrow('Fallo al crear elemento en TSPM: Operación falló después de 3 intentos: Connection refused');
    });

    test('debería manejar errores de tiempo de espera', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de tiempo de espera
      const mockTSPMInstance = {
        createElement: jest.fn().mockImplementation(() => {
          const error = new Error('Operation timeout');
          error.code = 'ETIMEDOUT';
          throw error;
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.createElement(elementData))
        .rejects.toThrow('Fallo al crear elemento en TSPM: Operación falló después de 3 intentos: Operation timeout');
    });

    test('debería manejar errores de elemento duplicado', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de duplicado
      const mockTSPMInstance = {
        createElement: jest.fn().mockImplementation(() => {
          throw new Error('duplicate key value violates unique constraint');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.createElement(elementData))
        .rejects.toThrow('Elemento duplicado: Operación falló después de 3 intentos: duplicate key value violates unique constraint');
    });

    test('debería manejar errores de validación', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de validación
      const mockTSPMInstance = {
        createElement: jest.fn().mockImplementation(() => {
          throw new Error('Validation error: invalid data');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.createElement(elementData))
        .rejects.toThrow('Fallo al crear elemento en TSPM: Operación falló después de 3 intentos: Validation error: invalid data');
    });

    test('debería manejar errores generales durante la creación de elementos', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle
      const mockTSPMInstance = {
        createElement: jest.fn().mockImplementation(() => {
          throw new Error('Element creation failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.createElement(elementData))
        .rejects.toThrow('Fallo al crear elemento en TSPM: Operación falló después de 3 intentos: Element creation failed');
    });
  });

  describe('Delete Element Errors', () => {
    const elementId = '123e4567-e89b-12d3-a456-426614174000';

    test('debería manejar errores de ID de elemento inválido', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => ({
            initialize: jest.fn().mockResolvedValue()
          }))
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.deleteElement(''))
        .rejects.toThrow('ID de elemento inválido: se requiere una cadena no vacía');

      await expect(reinitializedAdapter.deleteElement(null))
        .rejects.toThrow('ID de elemento inválido: se requiere una cadena no vacía');
    });

    test('debería manejar errores de conexión al TSPM', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de conexión
      const mockTSPMInstance = {
        deleteElement: jest.fn().mockImplementation(() => {
          const error = new Error('Connection refused');
          error.code = 'ECONNREFUSED';
          throw error;
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.deleteElement(elementId))
        .rejects.toThrow('Fallo al eliminar elemento 123e4567-e89b-12d3-a456-426614174000 del TSPM: Operación falló después de 3 intentos: Connection refused');
    });

    test('debería manejar errores de tiempo de espera', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de tiempo de espera
      const mockTSPMInstance = {
        deleteElement: jest.fn().mockImplementation(() => {
          const error = new Error('Operation timeout');
          error.code = 'ETIMEDOUT';
          throw error;
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.deleteElement(elementId))
        .rejects.toThrow(`Fallo al eliminar elemento ${elementId} del TSPM: Operación falló después de 3 intentos: Operation timeout`);
    });

    test('debería manejar errores cuando el elemento no se encuentra', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de no encontrado
      const mockTSPMInstance = {
        deleteElement: jest.fn().mockImplementation(() => {
          throw new Error('Element not found');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.deleteElement(elementId))
        .rejects.toThrow(`Elemento ${elementId} no encontrado en TSPM: Operación falló después de 3 intentos: Element not found`);
    });

    test('debería manejar errores generales durante la eliminación de elementos', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle
      const mockTSPMInstance = {
        deleteElement: jest.fn().mockImplementation(() => {
          throw new Error('Element deletion failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.deleteElement(elementId))
        .rejects.toThrow('Fallo al eliminar elemento 123e4567-e89b-12d3-a456-426614174000 del TSPM: Operación falló después de 3 intentos: Element deletion failed');
    });
  });

  describe('Find Elements Errors', () => {
    const query = { type: 'test' };

    test('debería manejar errores de consulta de búsqueda inválida', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => ({
            initialize: jest.fn().mockResolvedValue()
          }))
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.findElements(null))
        .rejects.toThrow('Consulta de búsqueda inválida: se requiere un objeto');

      await expect(reinitializedAdapter.findElements('invalid'))
        .rejects.toThrow('Consulta de búsqueda inválida: se requiere un objeto');
    });

    test('debería manejar errores de conexión al TSPM', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de conexión
      const mockTSPMInstance = {
        findElements: jest.fn().mockImplementation(() => {
          const error = new Error('Connection refused');
          error.code = 'ECONNREFUSED';
          throw error;
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.findElements(query))
        .rejects.toThrow('Fallo al buscar elementos en TSPM: Operación falló después de 3 intentos: Connection refused');
    });

    test('debería manejar errores de tiempo de espera', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de tiempo de espera
      const mockTSPMInstance = {
        findElements: jest.fn().mockImplementation(() => {
          const error = new Error('Operation timeout');
          error.code = 'ETIMEDOUT';
          throw error;
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.findElements(query))
        .rejects.toThrow('Fallo al buscar elementos en TSPM: Operación falló después de 3 intentos: Operation timeout');
    });

    test('debería manejar errores de consulta inválida', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle con error de consulta inválida
      const mockTSPMInstance = {
        findElements: jest.fn().mockImplementation(() => {
          throw new Error('invalid query: malformed search criteria');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.findElements(query))
        .rejects.toThrow('Consulta de búsqueda inválida: Operación falló después de 3 intentos: invalid query: malformed search criteria');
    });

    test('debería manejar errores generales durante la búsqueda de elementos', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle
      const mockTSPMInstance = {
        findElements: jest.fn().mockImplementation(() => {
          throw new Error('Element search failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.findElements(query))
        .rejects.toThrow('Fallo al buscar elementos en TSPM: Operación falló después de 3 intentos: Element search failed');
    });
  });

  describe('Closing Errors', () => {
    test('debería manejar errores durante el cierre del módulo TSPM', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock de la instancia TSPM para que falle al cerrar
      const mockTSPMInstance = {
        close: jest.fn().mockImplementation(() => {
          throw new Error('TSPM close failed');
        }),
        initialize: jest.fn().mockResolvedValue()
      };

      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => mockTSPMInstance)
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      await expect(reinitializedAdapter.close())
        .rejects.toThrow('Fallo en cierre de TSPM: TSPM close failed');
    });
  });

  describe('Optional Feature Errors', () => {
    test('debería manejar errores en características opcionales', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => ({
            initialize: jest.fn().mockResolvedValue()
          }))
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      // Ejecutar una operación opcional que falle
      const failingOperation = jest.fn().mockImplementation(() => {
        throw new Error('Optional feature failed');
      });

      const result = await reinitializedAdapter.executeOptionalFeature(
        failingOperation,
        'test-feature',
        'default-value'
      );

      // Debería devolver el valor por defecto
      expect(result).toBe('default-value');
      
      // Verificar que la característica se haya marcado como fallida
      const status = reinitializedAdapter.getOptionalFeaturesStatus();
      expect(status.get('test-feature')).toBe('failed');
    });

    test('debería manejar características opcionales deshabilitadas', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => ({
            initialize: jest.fn().mockResolvedValue()
          }))
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      
      // Crear un adaptador con características opcionales deshabilitadas
      const disabledAdapter = new TSPMAdapter({ enableOptionalFeatures: false });
      await disabledAdapter.initialize();

      const operation = jest.fn().mockResolvedValue('operation-result');

      const result = await disabledAdapter.executeOptionalFeature(
        operation,
        'test-feature',
        'default-value'
      );

      // Debería devolver el valor por defecto sin ejecutar la operación
      expect(result).toBe('default-value');
      expect(operation).not.toHaveBeenCalled();
    });

    test('debería manejar características opcionales específicamente deshabilitadas', async () => {
      // Reset modules to ensure clean state
      jest.resetModules();
      
      // Mock the TSPM module
      jest.doMock('@webtoon-narrador/tspm', () => {
        return {
          TSPM: jest.fn().mockImplementation(() => ({
            initialize: jest.fn().mockResolvedValue()
          }))
        };
      });

      // Import the adapter after setting up the mock
      const TSPMAdapter = require('../../src/adapters/tspm-adapter');
      const reinitializedAdapter = new TSPMAdapter({ testMode: true });
      await reinitializedAdapter.initialize();

      // Deshabilitar una característica específica
      reinitializedAdapter.disableOptionalFeature('disabled-feature');

      const operation = jest.fn().mockResolvedValue('operation-result');

      const result = await reinitializedAdapter.executeOptionalFeature(
        operation,
        'disabled-feature',
        'default-value'
      );

      // Debería devolver el valor por defecto sin ejecutar la operación
      expect(result).toBe('default-value');
      expect(operation).not.toHaveBeenCalled();
    });
  });
});