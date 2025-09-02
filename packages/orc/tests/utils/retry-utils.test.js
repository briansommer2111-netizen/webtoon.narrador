// tests/utils/retry-utils.test.js
// Pruebas unitarias para las utilidades de reintento

const RetryUtils = require('../../src/utils/retry-utils');

describe('RetryUtils', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  
  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });
  
  describe('retryWithBackoff', () => {
    test('debería ejecutar una operación exitosa en el primer intento', async () => {
      const operation = jest.fn().mockResolvedValue('success');
      
      const result = await RetryUtils.retryWithBackoff(operation);
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(1);
    });
    
    test('debería reintentar una operación fallida y eventualmente tener éxito', async () => {
      const operation = jest.fn()
        .mockRejectedValueOnce(new Error('First failure'))
        .mockRejectedValueOnce(new Error('Second failure'))
        .mockResolvedValue('success');
      
      const result = await RetryUtils.retryWithBackoff(operation, { maxRetries: 3 });
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(3);
    });
    
    test('debería lanzar error después de agotar los reintentos', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Persistent failure'));
      
      await expect(RetryUtils.retryWithBackoff(operation, { maxRetries: 2 }))
        .rejects.toThrow('Operación falló después de 2 intentos: Persistent failure');
      
      expect(operation).toHaveBeenCalledTimes(3); // 1 intento inicial + 2 reintentos
    });
    
    test('debería respetar la función shouldRetry personalizada', async () => {
      const operation = jest.fn()
        .mockRejectedValueOnce(new Error('First failure'))
        .mockRejectedValueOnce(new Error('Second failure'))
        .mockResolvedValue('success');
      
      const shouldRetry = jest.fn().mockImplementation((error) => {
        return !error.message.includes('Second failure');
      });
      
      await expect(RetryUtils.retryWithBackoff(operation, { 
        maxRetries: 3, 
        shouldRetry 
      })).rejects.toThrow('Operación falló después de 1 intentos: Second failure');
      
      expect(operation).toHaveBeenCalledTimes(2); // Debería detenerse después del segundo intento
      expect(shouldRetry).toHaveBeenCalledTimes(1);
    });
    
    test('debería usar backoff exponencial correctamente', async () => {
      const operation = jest.fn()
        .mockRejectedValueOnce(new Error('First failure'))
        .mockRejectedValueOnce(new Error('Second failure'))
        .mockResolvedValue('success');
      
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      const promise = RetryUtils.retryWithBackoff(operation, { 
        maxRetries: 2,
        initialDelay: 1000,
        exponentialBackoff: true
      });
      
      // Avanzar el temporizador para el primer reintento (1000ms)
      jest.advanceTimersByTime(1000);
      await Promise.resolve(); // Permitir que las promesas se resuelvan
      
      // Avanzar el temporizador para el segundo reintento (2000ms)
      jest.advanceTimersByTime(2000);
      await Promise.resolve(); // Permitir que las promesas se resuelvan
      
      await promise;
      
      expect(operation).toHaveBeenCalledTimes(3);
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Intento 1 fallido'),
        expect.stringContaining('Reintentando en 1000ms')
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Intento 2 fallido'),
        expect.stringContaining('Reintentando en 2000ms')
      );
      
      consoleSpy.mockRestore();
    });
    
    test('debería usar retraso fijo cuando exponentialBackoff es false', async () => {
      const operation = jest.fn()
        .mockRejectedValueOnce(new Error('First failure'))
        .mockRejectedValueOnce(new Error('Second failure'))
        .mockResolvedValue('success');
      
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      
      const promise = RetryUtils.retryWithBackoff(operation, { 
        maxRetries: 2,
        initialDelay: 1000,
        exponentialBackoff: false
      });
      
      // Avanzar el temporizador para ambos reintentos (1000ms cada uno)
      jest.advanceTimersByTime(2000);
      await Promise.resolve(); // Permitir que las promesas se resuelvan
      
      await promise;
      
      expect(operation).toHaveBeenCalledTimes(3);
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Intento 1 fallido'),
        expect.stringContaining('Reintentando en 1000ms')
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Intento 2 fallido'),
        expect.stringContaining('Reintentando en 1000ms')
      );
      
      consoleSpy.mockRestore();
    });
  });
  
  describe('isRecoverableError', () => {
    test('debería identificar errores de red recuperables', () => {
      const networkErrors = [
        { code: 'ECONNREFUSED' },
        { code: 'ECONNRESET' },
        { code: 'ETIMEDOUT' },
        { code: 'ENOTFOUND' }
      ];
      
      networkErrors.forEach(error => {
        const result = RetryUtils.isRecoverableError(error);
        expect(result).toBe(true);
      });
    });
    
    test('debería identificar errores HTTP recuperables', () => {
      const httpErrors = [
        { response: { status: 500 } },
        { response: { status: 502 } },
        { response: { status: 503 } },
        { response: { status: 429 } }
      ];
      
      httpErrors.forEach(error => {
        const result = RetryUtils.isRecoverableError(error);
        expect(result).toBe(true);
      });
    });
    
    test('debería identificar errores de base de datos recuperables', () => {
      const dbErrors = [
        { message: 'SQLITE_BUSY: database is locked' },
        { message: 'SQLITE_LOCKED: database table is locked' },
        { message: 'timeout occurred' },
        { message: 'connection lost' },
        { message: 'network error' }
      ];
      
      dbErrors.forEach(error => {
        const result = RetryUtils.isRecoverableError(error);
        expect(result).toBe(true);
      });
    });
    
    test('debería identificar errores no recuperables', () => {
      const nonRecoverableErrors = [
        { response: { status: 400 } },
        { response: { status: 401 } },
        { response: { status: 403 } },
        { response: { status: 404 } },
        { message: 'validation error' },
        { message: 'invalid input' }
      ];
      
      nonRecoverableErrors.forEach(error => {
        const result = RetryUtils.isRecoverableError(error);
        expect(result).toBe(false);
      });
    });
  });
  
  describe('withRetry', () => {
    test('debería crear una función envuelta con reintento', async () => {
      const operation = jest.fn()
        .mockRejectedValueOnce(new Error('First failure'))
        .mockResolvedValue('success');
      
      const wrappedOperation = RetryUtils.withRetry(operation, { maxRetries: 1 });
      
      const result = await wrappedOperation();
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(2);
    });
  });
  
  describe('parallelWithRetry', () => {
    test('debería ejecutar operaciones en paralelo con reintentos individuales', async () => {
      const operations = [
        jest.fn().mockResolvedValue('result1'),
        jest.fn().mockResolvedValue('result2'),
        jest.fn().mockResolvedValue('result3')
      ];
      
      const results = await RetryUtils.parallelWithRetry(operations);
      
      expect(results).toEqual(['result1', 'result2', 'result3']);
      expect(operations[0]).toHaveBeenCalledTimes(1);
      expect(operations[1]).toHaveBeenCalledTimes(1);
      expect(operations[2]).toHaveBeenCalledTimes(1);
    });
    
    test('debería manejar reintentos individuales en operaciones paralelas', async () => {
      const operations = [
        jest.fn()
          .mockRejectedValueOnce(new Error('First failure'))
          .mockResolvedValue('result1'),
        jest.fn().mockResolvedValue('result2'),
        jest.fn()
          .mockRejectedValueOnce(new Error('First failure'))
          .mockRejectedValueOnce(new Error('Second failure'))
          .mockResolvedValue('result3')
      ];
      
      const results = await RetryUtils.parallelWithRetry(operations, { maxRetries: 2 });
      
      expect(results).toEqual(['result1', 'result2', 'result3']);
      expect(operations[0]).toHaveBeenCalledTimes(2);
      expect(operations[1]).toHaveBeenCalledTimes(1);
      expect(operations[2]).toHaveBeenCalledTimes(3);
    });
  });
  
  describe('concurrentWithRetry', () => {
    test('debería ejecutar operaciones con límite de concurrencia', async () => {
      const operations = [
        jest.fn().mockResolvedValue('result1'),
        jest.fn().mockResolvedValue('result2'),
        jest.fn().mockResolvedValue('result3'),
        jest.fn().mockResolvedValue('result4'),
        jest.fn().mockResolvedValue('result5')
      ];
      
      const results = await RetryUtils.concurrentWithRetry(operations, 2);
      
      expect(results).toEqual(['result1', 'result2', 'result3', 'result4', 'result5']);
      
      // Verificar que todas las operaciones se ejecutaron
      operations.forEach(op => {
        expect(op).toHaveBeenCalledTimes(1);
      });
    });
    
    test('debería manejar reintentos con límite de concurrencia', async () => {
      const operations = [
        jest.fn()
          .mockRejectedValueOnce(new Error('First failure'))
          .mockResolvedValue('result1'),
        jest.fn().mockResolvedValue('result2'),
        jest.fn()
          .mockRejectedValueOnce(new Error('First failure'))
          .mockRejectedValueOnce(new Error('Second failure'))
          .mockResolvedValue('result3')
      ];
      
      const results = await RetryUtils.concurrentWithRetry(operations, 2, { maxRetries: 2 });
      
      expect(results).toEqual(['result1', 'result2', 'result3']);
      
      expect(operations[0]).toHaveBeenCalledTimes(2);
      expect(operations[1]).toHaveBeenCalledTimes(1);
      expect(operations[2]).toHaveBeenCalledTimes(3);
    });
  });
});