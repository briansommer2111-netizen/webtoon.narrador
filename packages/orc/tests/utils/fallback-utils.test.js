// tests/utils/fallback-utils.test.js
// Pruebas unitarias para las utilidades de fallback

const FallbackUtils = require('../../src/utils/fallback-utils');

describe('FallbackUtils', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  
  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });
  
  describe('withFallback', () => {
    test('debería ejecutar la operación principal exitosamente', async () => {
      const primaryOperation = jest.fn().mockResolvedValue('primary result');
      const fallbackOperation = jest.fn().mockResolvedValue('fallback result');
      
      const result = await FallbackUtils.withFallback(primaryOperation, fallbackOperation);
      
      expect(result).toBe('primary result');
      expect(primaryOperation).toHaveBeenCalledTimes(1);
      expect(fallbackOperation).not.toHaveBeenCalled();
    });
    
    test('debería ejecutar la operación de fallback cuando la principal falla', async () => {
      const primaryOperation = jest.fn().mockRejectedValue(new Error('Primary failure'));
      const fallbackOperation = jest.fn().mockResolvedValue('fallback result');
      
      const result = await FallbackUtils.withFallback(primaryOperation, fallbackOperation);
      
      expect(result).toBe('fallback result');
      expect(primaryOperation).toHaveBeenCalledTimes(1);
      expect(fallbackOperation).toHaveBeenCalledTimes(1);
    });
    
    test('debería lanzar error si ambas operaciones fallan', async () => {
      const primaryOperation = jest.fn().mockRejectedValue(new Error('Primary failure'));
      const fallbackOperation = jest.fn().mockRejectedValue(new Error('Fallback failure'));
      
      await expect(FallbackUtils.withFallback(primaryOperation, fallbackOperation))
        .rejects.toThrow('Fallback failure');
      
      expect(primaryOperation).toHaveBeenCalledTimes(1);
      expect(fallbackOperation).toHaveBeenCalledTimes(1);
    });
  });
  
  describe('withGracefulDegradation', () => {
    test('debería ejecutar la operación exitosamente', async () => {
      const operation = jest.fn().mockResolvedValue('result');
      
      const result = await FallbackUtils.withGracefulDegradation(operation, 'default');
      
      expect(result).toBe('result');
      expect(operation).toHaveBeenCalledTimes(1);
    });
    
    test('debería devolver el valor por defecto cuando la operación falla', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Operation failure'));
      
      const result = await FallbackUtils.withGracefulDegradation(operation, 'default');
      
      expect(result).toBe('default');
      expect(operation).toHaveBeenCalledTimes(1);
    });
  });
  
  describe('withRecoveryStrategies', () => {
    test('debería ejecutar la operación crítica exitosamente', async () => {
      const criticalOperation = jest.fn().mockResolvedValue('critical result');
      const recoveryStrategies = [
        jest.fn().mockResolvedValue('recovery 1'),
        jest.fn().mockResolvedValue('recovery 2')
      ];
      
      const result = await FallbackUtils.withRecoveryStrategies(criticalOperation, recoveryStrategies);
      
      expect(result).toBe('critical result');
      expect(criticalOperation).toHaveBeenCalledTimes(1);
      expect(recoveryStrategies[0]).not.toHaveBeenCalled();
      expect(recoveryStrategies[1]).not.toHaveBeenCalled();
    });
    
    test('debería intentar estrategias de recuperación en orden cuando la operación crítica falla', async () => {
      const criticalOperation = jest.fn().mockRejectedValue(new Error('Critical failure'));
      const recoveryStrategies = [
        jest.fn().mockRejectedValue(new Error('Recovery 1 failure')),
        jest.fn().mockResolvedValue('recovery 2 result'),
        jest.fn().mockResolvedValue('recovery 3 result')
      ];
      
      const result = await FallbackUtils.withRecoveryStrategies(criticalOperation, recoveryStrategies);
      
      expect(result).toBe('recovery 2 result');
      expect(criticalOperation).toHaveBeenCalledTimes(1);
      expect(recoveryStrategies[0]).toHaveBeenCalledTimes(1);
      expect(recoveryStrategies[1]).toHaveBeenCalledTimes(1);
      expect(recoveryStrategies[2]).not.toHaveBeenCalled();
    });
    
    test('debería lanzar error si todas las estrategias de recuperación fallan', async () => {
      const criticalOperation = jest.fn().mockRejectedValue(new Error('Critical failure'));
      const recoveryStrategies = [
        jest.fn().mockRejectedValue(new Error('Recovery 1 failure')),
        jest.fn().mockRejectedValue(new Error('Recovery 2 failure'))
      ];
      
      await expect(FallbackUtils.withRecoveryStrategies(criticalOperation, recoveryStrategies))
        .rejects.toThrow('Critical failure');
      
      expect(criticalOperation).toHaveBeenCalledTimes(1);
      expect(recoveryStrategies[0]).toHaveBeenCalledTimes(1);
      expect(recoveryStrategies[1]).toHaveBeenCalledTimes(1);
    });
  });
  
  describe('withCircuitBreaker', () => {
    test('debería ejecutar la operación exitosamente con circuito cerrado', async () => {
      const operation = jest.fn().mockResolvedValue('result');
      
      const result = await FallbackUtils.withCircuitBreaker(operation, {}, 'fallback');
      
      expect(result).toBe('result');
      expect(operation).toHaveBeenCalledTimes(1);
    });
    
    test('debería abrir el circuito después de múltiples fallos', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Operation failure'));
      const options = { failureThreshold: 3, resetTimeout: 60000 };
      
      // Fallar 3 veces para abrir el circuito
      for (let i = 0; i < 3; i++) {
        await FallbackUtils.withCircuitBreaker(operation, options, 'fallback');
      }
      
      // La cuarta vez debería usar el valor de fallback sin ejecutar la operación
      const result = await FallbackUtils.withCircuitBreaker(operation, options, 'fallback');
      
      expect(result).toBe('fallback');
      expect(operation).toHaveBeenCalledTimes(3); // Solo se ejecutó 3 veces
    });
    
    test('debería resetear el circuito después del tiempo de espera', async () => {
      const operation = jest.fn()
        .mockRejectedValueOnce(new Error('Operation failure'))
        .mockRejectedValueOnce(new Error('Operation failure'))
        .mockRejectedValueOnce(new Error('Operation failure'))
        .mockResolvedValue('success');
      
      const options = { failureThreshold: 3, resetTimeout: 60000 };
      const context = { operationName: 'test-operation' };
      
      // Fallar 3 veces para abrir el circuito
      for (let i = 0; i < 3; i++) {
        await FallbackUtils.withCircuitBreaker(operation, options, 'fallback', context);
      }
      
      // Avanzar el tiempo más allá del resetTimeout
      jest.advanceTimersByTime(61000);
      
      // La siguiente llamada debería intentar ejecutar la operación nuevamente (HALF_OPEN)
      const result = await FallbackUtils.withCircuitBreaker(operation, options, 'fallback', context);
      
      expect(result).toBe('success');
      expect(operation).toHaveBeenCalledTimes(4); // Se ejecutó 4 veces en total
    });
  });
  
  describe('parallelWithFallback', () => {
    test('debería ejecutar operaciones en paralelo con fallback individual', async () => {
      const operations = [
        {
          operation: jest.fn().mockResolvedValue('result1'),
          fallback: jest.fn().mockResolvedValue('fallback1'),
          context: { operationName: 'op1' }
        },
        {
          operation: jest.fn().mockResolvedValue('result2'),
          fallback: jest.fn().mockResolvedValue('fallback2'),
          context: { operationName: 'op2' }
        }
      ];
      
      const results = await FallbackUtils.parallelWithFallback(operations);
      
      expect(results).toEqual(['result1', 'result2']);
      expect(operations[0].operation).toHaveBeenCalledTimes(1);
      expect(operations[0].fallback).not.toHaveBeenCalled();
      expect(operations[1].operation).toHaveBeenCalledTimes(1);
      expect(operations[1].fallback).not.toHaveBeenCalled();
    });
    
    test('debería usar fallback individual cuando las operaciones fallan', async () => {
      const operations = [
        {
          operation: jest.fn().mockRejectedValue(new Error('Op1 failure')),
          fallback: jest.fn().mockResolvedValue('fallback1'),
          context: { operationName: 'op1' }
        },
        {
          operation: jest.fn().mockResolvedValue('result2'),
          fallback: jest.fn().mockResolvedValue('fallback2'),
          context: { operationName: 'op2' }
        }
      ];
      
      const results = await FallbackUtils.parallelWithFallback(operations);
      
      expect(results).toEqual(['fallback1', 'result2']);
      expect(operations[0].operation).toHaveBeenCalledTimes(1);
      expect(operations[0].fallback).toHaveBeenCalledTimes(1);
      expect(operations[1].operation).toHaveBeenCalledTimes(1);
      expect(operations[1].fallback).not.toHaveBeenCalled();
    });
  });
  
  describe('withTimeoutAndFallback', () => {
    test('debería ejecutar la operación dentro del tiempo límite', async () => {
      const operation = jest.fn().mockResolvedValue('result');
      const fallback = jest.fn().mockResolvedValue('fallback');
      
      const result = await FallbackUtils.withTimeoutAndFallback(operation, fallback, 5000);
      
      expect(result).toBe('result');
      expect(operation).toHaveBeenCalledTimes(1);
      expect(fallback).not.toHaveBeenCalled();
    });
    
    test('debería usar el fallback cuando la operación excede el tiempo límite', async () => {
      const operation = jest.fn(() => new Promise(resolve => {
        setTimeout(() => resolve('result'), 10000); // Toma 10 segundos
      }));
      
      const fallback = jest.fn().mockResolvedValue('fallback');
      
      const promise = FallbackUtils.withTimeoutAndFallback(operation, fallback, 5000);
      
      // Avanzar el temporizador 5 segundos para que se agote el tiempo
      jest.advanceTimersByTime(5000);
      
      const result = await promise;
      
      expect(result).toBe('fallback');
      expect(fallback).toHaveBeenCalledTimes(1);
    });
  });
  
  describe('withProgressiveDegradation', () => {
    test('debería ejecutar la operación principal exitosamente', async () => {
      const operation = jest.fn().mockResolvedValue('primary result');
      const degradationLevels = [
        { operation: jest.fn().mockResolvedValue('level 1'), fallbackValue: 'fallback 1', priority: 1 },
        { operation: jest.fn().mockResolvedValue('level 2'), fallbackValue: 'fallback 2', priority: 2 }
      ];
      
      const result = await FallbackUtils.withProgressiveDegradation(operation, degradationLevels);
      
      expect(result).toBe('primary result');
      expect(operation).toHaveBeenCalledTimes(1);
      expect(degradationLevels[0].operation).not.toHaveBeenCalled();
      expect(degradationLevels[1].operation).not.toHaveBeenCalled();
    });
    
    test('debería intentar niveles de degradación en orden de prioridad', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Primary failure'));
      const degradationLevels = [
        { operation: jest.fn().mockRejectedValue(new Error('Level 1 failure')), fallbackValue: 'fallback 1', priority: 1 },
        { operation: jest.fn().mockResolvedValue('level 2 result'), fallbackValue: 'fallback 2', priority: 2 },
        { operation: jest.fn().mockResolvedValue('level 3 result'), fallbackValue: 'fallback 3', priority: 0 }
      ];
      
      const result = await FallbackUtils.withProgressiveDegradation(operation, degradationLevels);
      
      expect(result).toBe('level 2 result'); // Prioridad 2 es la más alta disponible
      expect(operation).toHaveBeenCalledTimes(1);
      expect(degradationLevels[0].operation).toHaveBeenCalledTimes(1);
      expect(degradationLevels[1].operation).toHaveBeenCalledTimes(1);
      expect(degradationLevels[2].operation).not.toHaveBeenCalled();
    });
    
    test('debería usar el fallback básico si todos los niveles de degradación fallan', async () => {
      const operation = jest.fn().mockRejectedValue(new Error('Primary failure'));
      const degradationLevels = [
        { operation: jest.fn().mockRejectedValue(new Error('Level 1 failure')), fallbackValue: 'fallback 1', priority: 1 },
        { operation: jest.fn().mockRejectedValue(new Error('Level 2 failure')), fallbackValue: 'fallback 2', priority: 2 }
      ];
      
      const result = await FallbackUtils.withProgressiveDegradation(operation, degradationLevels);
      
      expect(result).toBe('fallback 2'); // El fallback básico es el de mayor prioridad
      expect(operation).toHaveBeenCalledTimes(1);
      expect(degradationLevels[0].operation).toHaveBeenCalledTimes(1);
      expect(degradationLevels[1].operation).toHaveBeenCalledTimes(1);
    });
  });
  
  describe('withSilentDegradation', () => {
    test('debería ejecutar la operación exitosamente', async () => {
      const operation = jest.fn().mockResolvedValue('result');
      
      const result = await FallbackUtils.withSilentDegradation(operation, 'default');
      
      expect(result).toBe('result');
      expect(operation).toHaveBeenCalledTimes(1);
    });
    
    test('debería usar el valor por defecto cuando la operación falla silenciosamente', async () => {
      const consoleSpy = jest.spyOn(console, 'debug').mockImplementation();
      const operation = jest.fn().mockRejectedValue(new Error('Operation failure'));
      
      const result = await FallbackUtils.withSilentDegradation(operation, 'default');
      
      expect(result).toBe('default');
      expect(operation).toHaveBeenCalledTimes(1);
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('Operación opcional fallida'),
        expect.stringContaining('Operation failure')
      );
      
      consoleSpy.mockRestore();
    });
  });
});