// tests/utils/validation-utils.test.js
// Pruebas unitarias para las utilidades de validación

const ValidationUtils = require('../../src/utils/validation-utils');

describe('ValidationUtils', () => {
  describe('validateRequiredFields', () => {
    test('debería validar campos requeridos correctamente', () => {
      const obj = { name: 'Test', age: 25 };
      const requiredFields = ['name', 'age'];
      
      const result = ValidationUtils.validateRequiredFields(obj, requiredFields);
      
      expect(result).toBe(true);
    });
    
    test('debería devolver false si faltan campos requeridos', () => {
      const obj = { name: 'Test' };
      const requiredFields = ['name', 'age'];
      
      const result = ValidationUtils.validateRequiredFields(obj, requiredFields);
      
      expect(result).toBe(false);
    });
    
    test('debería devolver false si el objeto es inválido', () => {
      const result = ValidationUtils.validateRequiredFields(null, ['name']);
      
      expect(result).toBe(false);
    });
    
    test('debería devolver true si no hay campos requeridos', () => {
      const obj = { name: 'Test' };
      
      const result = ValidationUtils.validateRequiredFields(obj, null);
      
      expect(result).toBe(true);
    });
  });
  
  describe('isValidUUID', () => {
    test('debería validar UUIDs correctamente', () => {
      const validUUID = '123e4567-e89b-12d3-a456-426614174000';
      
      const result = ValidationUtils.isValidUUID(validUUID);
      
      expect(result).toBe(true);
    });
    
    test('debería rechazar UUIDs inválidos', () => {
      const invalidUUIDs = [
        '',
        'invalid-uuid',
        '123e4567-e89b-12d3-a456-42661417400',
        '123e4567-e89b-12d3-a456-4266141740000'
      ];
      
      invalidUUIDs.forEach(uuid => {
        const result = ValidationUtils.isValidUUID(uuid);
        expect(result).toBe(false);
      });
    });
    
    test('debería rechazar valores no string', () => {
      const result = ValidationUtils.isValidUUID(123);
      
      expect(result).toBe(false);
    });
  });
  
  describe('isPositiveNumber', () => {
    test('debería validar números positivos correctamente', () => {
      const result = ValidationUtils.isPositiveNumber(5);
      
      expect(result).toBe(true);
    });
    
    test('debería rechazar números negativos', () => {
      const result = ValidationUtils.isPositiveNumber(-5);
      
      expect(result).toBe(false);
    });
    
    test('debería rechazar cero', () => {
      const result = ValidationUtils.isPositiveNumber(0);
      
      expect(result).toBe(false);
    });
    
    test('debería rechazar valores no numéricos', () => {
      const result = ValidationUtils.isPositiveNumber('5');
      
      expect(result).toBe(false);
    });
    
    test('debería rechazar NaN', () => {
      const result = ValidationUtils.isPositiveNumber(NaN);
      
      expect(result).toBe(false);
    });
  });
  
  describe('isNonNegativeNumber', () => {
    test('debería validar números no negativos correctamente', () => {
      expect(ValidationUtils.isNonNegativeNumber(5)).toBe(true);
      expect(ValidationUtils.isNonNegativeNumber(0)).toBe(true);
    });
    
    test('debería rechazar números negativos', () => {
      const result = ValidationUtils.isNonNegativeNumber(-5);
      
      expect(result).toBe(false);
    });
    
    test('debería rechazar valores no numéricos', () => {
      const result = ValidationUtils.isNonNegativeNumber('5');
      
      expect(result).toBe(false);
    });
  });
  
  describe('isNonEmptyArray', () => {
    test('debería validar arrays no vacíos correctamente', () => {
      const result = ValidationUtils.isNonEmptyArray([1, 2, 3]);
      
      expect(result).toBe(true);
    });
    
    test('debería rechazar arrays vacíos', () => {
      const result = ValidationUtils.isNonEmptyArray([]);
      
      expect(result).toBe(false);
    });
    
    test('debería rechazar valores que no son arrays', () => {
      const result = ValidationUtils.isNonEmptyArray('array');
      
      expect(result).toBe(false);
    });
  });
  
  describe('isNonEmptyString', () => {
    test('debería validar strings no vacíos correctamente', () => {
      const result = ValidationUtils.isNonEmptyString('test');
      
      expect(result).toBe(true);
    });
    
    test('debería rechazar strings vacíos', () => {
      const result = ValidationUtils.isNonEmptyString('');
      
      expect(result).toBe(false);
    });
    
    test('debería rechazar strings con solo espacios', () => {
      const result = ValidationUtils.isNonEmptyString('   ');
      
      expect(result).toBe(false);
    });
    
    test('debería rechazar valores que no son strings', () => {
      const result = ValidationUtils.isNonEmptyString(123);
      
      expect(result).toBe(false);
    });
  });
  
  describe('isStringLengthValid', () => {
    test('debería validar la longitud de strings correctamente', () => {
      const result = ValidationUtils.isStringLengthValid('test', 1, 10);
      
      expect(result).toBe(true);
    });
    
    test('debería rechazar strings demasiado cortos', () => {
      const result = ValidationUtils.isStringLengthValid('t', 5, 10);
      
      expect(result).toBe(false);
    });
    
    test('debería rechazar strings demasiado largos', () => {
      const result = ValidationUtils.isStringLengthValid('this is a very long string', 1, 10);
      
      expect(result).toBe(false);
    });
    
    test('debería rechazar valores que no son strings', () => {
      const result = ValidationUtils.isStringLengthValid(123, 1, 10);
      
      expect(result).toBe(false);
    });
  });
  
  describe('validateObjectStructure', () => {
    test('debería validar la estructura de objetos correctamente', () => {
      const obj = { name: 'Test', age: 25 };
      const schema = {
        required: ['name'],
        types: {
          name: 'string',
          age: 'number'
        }
      };
      
      const result = ValidationUtils.validateObjectStructure(obj, schema);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería detectar campos requeridos faltantes', () => {
      const obj = { age: 25 };
      const schema = {
        required: ['name', 'age']
      };
      
      const result = ValidationUtils.validateObjectStructure(obj, schema);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Required field missing: name');
    });
    
    test('debería detectar tipos de campos incorrectos', () => {
      const obj = { name: 123, age: '25' };
      const schema = {
        types: {
          name: 'string',
          age: 'number'
        }
      };
      
      const result = ValidationUtils.validateObjectStructure(obj, schema);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Field name should be a string');
      expect(result.errors).toContain('Field age should be a number');
    });
    
    test('debería validar valores permitidos', () => {
      const obj = { status: 'active' };
      const schema = {
        allowedValues: {
          status: ['active', 'inactive']
        }
      };
      
      const result = ValidationUtils.validateObjectStructure(obj, schema);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings).toHaveLength(0);
    });
    
    test('debería generar advertencias para valores no permitidos', () => {
      const obj = { status: 'pending' };
      const schema = {
        allowedValues: {
          status: ['active', 'inactive']
        }
      };
      
      const result = ValidationUtils.validateObjectStructure(obj, schema);
      
      expect(result.isValid).toBe(true);
      expect(result.warnings).toContain('Field status has value pending which is not in allowed values');
    });
  });
  
  describe('isSafeFilePath', () => {
    test('debería validar rutas de archivo seguras correctamente', () => {
      const safePaths = [
        '/home/user/file.txt',
        'C:\\Users\\user\\file.txt',
        'file.txt',
        'folder/subfolder/file.txt'
      ];
      
      safePaths.forEach(path => {
        const result = ValidationUtils.isSafeFilePath(path);
        expect(result).toBe(true);
      });
    });
    
    test('debería rechazar rutas peligrosas', () => {
      const dangerousPaths = [
        '../file.txt',
        '~/file.txt',
        'file*.txt',
        'file?.txt'
      ];
      
      dangerousPaths.forEach(path => {
        const result = ValidationUtils.isSafeFilePath(path);
        expect(result).toBe(false);
      });
    });
    
    test('debería rechazar valores que no son strings', () => {
      const result = ValidationUtils.isSafeFilePath(123);
      
      expect(result).toBe(false);
    });
  });
  
  describe('isValidMimeType', () => {
    test('debería validar tipos MIME correctamente', () => {
      const validMimeTypes = [
        'text/plain',
        'image/jpeg',
        'application/json',
        'video/mp4'
      ];
      
      validMimeTypes.forEach(mimeType => {
        const result = ValidationUtils.isValidMimeType(mimeType);
        expect(result).toBe(true);
      });
    });
    
    test('debería rechazar tipos MIME inválidos', () => {
      const invalidMimeTypes = [
        '',
        'invalid',
        'text/',
        '/plain'
      ];
      
      invalidMimeTypes.forEach(mimeType => {
        const result = ValidationUtils.isValidMimeType(mimeType);
        expect(result).toBe(false);
      });
    });
    
    test('debería rechazar valores que no son strings', () => {
      const result = ValidationUtils.isValidMimeType(123);
      
      expect(result).toBe(false);
    });
  });
  
  describe('validateEditData', () => {
    test('debería validar datos de edición de video correctamente', () => {
      const editData = {
        videoId: '123e4567-e89b-12d3-a456-426614174000',
        startTime: 0,
        endTime: 30
      };
      
      const result = ValidationUtils.validateEditData(editData, 'video');
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería validar datos de edición de audio correctamente', () => {
      const editData = {
        audioId: '123e4567-e89b-12d3-a456-426614174000',
        startTime: 0,
        endTime: 30
      };
      
      const result = ValidationUtils.validateEditData(editData, 'audio');
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería validar datos de edición de imagen correctamente', () => {
      const editData = {
        imageId: '123e4567-e89b-12d3-a456-426614174000',
        width: 1920,
        height: 1080
      };
      
      const result = ValidationUtils.validateEditData(editData, 'image');
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería validar datos de edición de metadatos correctamente', () => {
      const editData = {
        metadata: { title: 'Test Video' }
      };
      
      const result = ValidationUtils.validateEditData(editData, 'metadata');
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería rechazar datos de edición inválidos', () => {
      const editData = {
        videoId: 'invalid-uuid',
        startTime: -5,
        endTime: 30
      };
      
      const result = ValidationUtils.validateEditData(editData, 'video');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid video ID');
      expect(result.errors).toContain('Invalid start time');
    });
    
    test('debería rechazar tipo de edición no soportado', () => {
      const editData = {};
      
      const result = ValidationUtils.validateEditData(editData, 'invalid');
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Unsupported edit type: invalid');
    });
  });
  
  describe('validateProjectData', () => {
    test('debería validar datos de proyecto correctamente', () => {
      const projectData = {
        name: 'Test Project',
        description: 'A test project',
        author: 'Test Author'
      };
      
      const result = ValidationUtils.validateProjectData(projectData);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería detectar datos de proyecto inválidos', () => {
      const projectData = {
        description: 'A test project' // Falta el nombre requerido
      };
      
      const result = ValidationUtils.validateProjectData(projectData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Required field missing: name');
    });
  });
  
  describe('validateTextContentData', () => {
    test('debería validar datos de contenido textual correctamente', () => {
      const contentData = {
        projectId: '123e4567-e89b-12d3-a456-426614174000',
        content: 'Test content',
        title: 'Test Title',
        tags: ['tag1', 'tag2']
      };
      
      const result = ValidationUtils.validateTextContentData(contentData);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería detectar datos de contenido textual inválidos', () => {
      const contentData = {
        content: 'Test content' // Falta projectId requerido
      };
      
      const result = ValidationUtils.validateTextContentData(contentData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Required field missing: projectId');
    });
  });
  
  describe('validateFileData', () => {
    test('debería validar datos de archivo correctamente', () => {
      const fileData = {
        file_name: 'test.txt',
        mime_type: 'text/plain',
        size_bytes: 1024,
        file_path: '/home/user/test.txt'
      };
      
      const result = ValidationUtils.validateFileData(fileData);
      
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });
    
    test('debería detectar datos de archivo inválidos', () => {
      const fileData = {
        file_name: '', // Nombre vacío
        mime_type: 'invalid', // Tipo MIME inválido
        size_bytes: -1024, // Tamaño negativo
        file_path: '../test.txt' // Ruta peligrosa
      };
      
      const result = ValidationUtils.validateFileData(fileData);
      
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Invalid file name');
      expect(result.errors).toContain('Invalid MIME type');
      expect(result.errors).toContain('Invalid file size');
      expect(result.errors).toContain('Unsafe file path');
    });
  });
});