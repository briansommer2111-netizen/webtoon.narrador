// src/modules/business-logic/project-service.js
// Servicio de proyectos para el submódulo de lógica de negocio

const { v4: uuidv4 } = require('uuid');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const ValidationUtils = require('../../utils/validation-utils');

class ProjectService {
  constructor(entityManager, versionManager) {
    this.entityManager = entityManager;
    this.versionManager = versionManager;
    
    // Obtener la instancia de la base de datos desde el entityManager
    // En una implementación real, esto vendría del módulo de base de datos
    this.dbPath = path.join(__dirname, '..', '..', '..', 'data', 'database.sqlite');
  }

  /**
   * Crea un nuevo proyecto
   * @param {Object} projectData - Datos del proyecto
   * @returns {Promise<Object>} El proyecto creado
   */
  async createProject(projectData) {
    try {
      const db = new sqlite3.Database(this.dbPath);
      
      // Validar datos de entrada usando utilidades de validación
      if (!projectData || typeof projectData !== 'object') {
        throw new Error('Datos de proyecto inválidos: se requiere un objeto');
      }
      
      const projectValidation = ValidationUtils.validateProjectData(projectData);
      if (!projectValidation.isValid) {
        throw new Error(`Datos de proyecto inválidos: ${projectValidation.errors.join(', ')}`);
      }
      
      // Validaciones adicionales específicas
      if (!ValidationUtils.isNonEmptyString(projectData.title)) {
        throw new Error('Título de proyecto inválido: se requiere una cadena no vacía');
      }
      
      // Validar longitud de campos
      if (projectData.title && !ValidationUtils.isStringLengthValid(projectData.title, 1, 255)) {
        throw new Error('Título de proyecto debe tener entre 1 y 255 caracteres');
      }
      
      if (projectData.author && !ValidationUtils.isStringLengthValid(projectData.author, 0, 100)) {
        throw new Error('Autor de proyecto no puede exceder 100 caracteres');
      }
      
      if (projectData.description && !ValidationUtils.isStringLengthValid(projectData.description, 0, 1000)) {
        throw new Error('Descripción de proyecto no puede exceder 1000 caracteres');
      }
      
      const projectId = uuidv4();
      const now = new Date().toISOString();
      
      const project = {
        id: projectId,
        title: projectData.title,
        author: projectData.author || null,
        description: projectData.description || null,
        created_at: now,
        updated_at: now,
        status: projectData.status || 'active'
      };
      
      // Insertar proyecto en la base de datos
      const sql = `INSERT INTO projects (id, title, author, description, created_at, updated_at, status)
                   VALUES (?, ?, ?, ?, ?, ?, ?)`;
      
      const params = [
        project.id,
        project.title,
        project.author,
        project.description,
        project.created_at,
        project.updated_at,
        project.status
      ];
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      await new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
          if (err) {
            reject(err);
          } else {
            resolve(this);
          }
        });
      });
      
      db.close();
      
      console.log('Project created successfully:', project);
      return project;
    } catch (error) {
      console.error('Error creating project:', error);
      throw new Error(`Fallo al crear proyecto: ${error.message}`);
    }
  }

  /**
   * Obtiene un proyecto por su ID
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} El proyecto encontrado
   */
  async getProjectById(projectId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      const sql = `SELECT id, title, author, description, created_at, updated_at, status
                   FROM projects WHERE id = ? AND status != 'deleted'`;
      
      const params = [projectId];
      
      // Validar parámetros antes de ejecutar la consulta
      if (!ValidationUtils.isValidSQLParameter(params[0])) {
        throw new Error('Parámetro inválido en la consulta SQL');
      }
      
      const project = await new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row);
          }
        });
      });
      
      db.close();
      
      if (!project) {
        throw new Error(`Proyecto con ID ${projectId} no encontrado`);
      }
      
      console.log('Project retrieved successfully:', project);
      return project;
    } catch (error) {
      console.error('Error getting project:', error);
      throw new Error(`Fallo al obtener proyecto: ${error.message}`);
    }
  }

  /**
   * Actualiza un proyecto existente
   * @param {string} projectId - ID del proyecto
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object>} El proyecto actualizado
   */
  async updateProject(projectId, updateData) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      if (!updateData || typeof updateData !== 'object') {
        throw new Error('Datos de actualización inválidos: se requiere un objeto');
      }
      
      // Validar campos específicos si están presentes
      if (updateData.title !== undefined && !ValidationUtils.isNonEmptyString(updateData.title)) {
        throw new Error('Título de proyecto inválido: se requiere una cadena no vacía');
      }
      
      if (updateData.title && !ValidationUtils.isStringLengthValid(updateData.title, 1, 255)) {
        throw new Error('Título de proyecto debe tener entre 1 y 255 caracteres');
      }
      
      if (updateData.author && !ValidationUtils.isStringLengthValid(updateData.author, 0, 100)) {
        throw new Error('Autor de proyecto no puede exceder 100 caracteres');
      }
      
      if (updateData.description && !ValidationUtils.isStringLengthValid(updateData.description, 0, 1000)) {
        throw new Error('Descripción de proyecto no puede exceder 1000 caracteres');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Obtener proyecto actual para verificar que exista
      const currentProject = await this.getProjectById(projectId);
      
      const now = new Date().toISOString();
      
      const updatedProject = {
        id: projectId,
        title: updateData.title !== undefined ? updateData.title : currentProject.title,
        author: updateData.author !== undefined ? updateData.author : currentProject.author,
        description: updateData.description !== undefined ? updateData.description : currentProject.description,
        created_at: currentProject.created_at,
        updated_at: now,
        status: updateData.status !== undefined ? updateData.status : currentProject.status
      };
      
      const sql = `UPDATE projects 
                   SET title = ?, author = ?, description = ?, updated_at = ?, status = ?
                   WHERE id = ?`;
      
      const params = [
        updatedProject.title,
        updatedProject.author,
        updatedProject.description,
        updatedProject.updated_at,
        updatedProject.status,
        updatedProject.id
      ];
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      await new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
          if (err) {
            reject(err);
          } else if (this.changes === 0) {
            reject(new Error('No se encontró el proyecto para actualizar'));
          } else {
            resolve();
          }
        });
      });
      
      db.close();
      
      console.log('Project updated successfully:', updatedProject);
      return updatedProject;
    } catch (error) {
      console.error('Error updating project:', error);
      throw new Error(`Fallo al actualizar proyecto: ${error.message}`);
    }
  }

  /**
   * Elimina un proyecto (cambia su estado a 'deleted')
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<boolean>} Indica si la eliminación fue exitosa
   */
  async deleteProject(projectId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Verificar que el proyecto exista
      await this.getProjectById(projectId);
      
      const sql = `UPDATE projects SET status = 'deleted', updated_at = ? WHERE id = ?`;
      const params = [new Date().toISOString(), projectId];
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      const result = await new Promise((resolve, reject) => {
        db.run(sql, params, function(err) {
          if (err) {
            reject(err);
          } else {
            resolve(this.changes > 0);
          }
        });
      });
      
      db.close();
      
      console.log('Project deleted successfully:', projectId);
      return result;
    } catch (error) {
      console.error('Error deleting project:', error);
      throw new Error(`Fallo al eliminar proyecto: ${error.message}`);
    }
  }

  /**
   * Lista proyectos con filtros opcionales
   * @param {Object} filters - Filtros opcionales
   * @returns {Promise<Array>} Lista de proyectos
   */
  async listProjects(filters = {}) {
    try {
      const db = new sqlite3.Database(this.dbPath);
      
      let sql = `SELECT id, title, author, description, created_at, updated_at, status
                 FROM projects WHERE status != 'deleted'`;
      const params = [];
      
      // Aplicar filtros si se proporcionan con validación
      if (filters.status) {
        if (!ValidationUtils.isNonEmptyString(filters.status)) {
          throw new Error('Estado inválido: se requiere una cadena no vacía');
        }
        sql += ' AND status = ?';
        params.push(filters.status);
      }
      
      if (filters.author) {
        if (!ValidationUtils.isNonEmptyString(filters.author)) {
          throw new Error('Autor inválido: se requiere una cadena no vacía');
        }
        sql += ' AND author = ?';
        params.push(filters.author);
      }
      
      // Validar parámetros antes de ejecutar la consulta
      for (const param of params) {
        if (!ValidationUtils.isValidSQLParameter(param)) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
      }
      
      // Validar cláusula ORDER BY si se proporciona
      if (filters.orderBy) {
        const allowedColumns = ['created_at', 'updated_at', 'title', 'author', 'status'];
        if (!ValidationUtils.isValidSQLOrderBy(filters.orderBy, allowedColumns)) {
          throw new Error('Cláusula ORDER BY inválida');
        }
        sql += ` ORDER BY ${filters.orderBy}`;
      } else {
        // Ordenar por fecha de creación descendente
        sql += ' ORDER BY created_at DESC';
      }
      
      // Validar límite si se proporciona
      if (filters.limit !== undefined) {
        if (!ValidationUtils.isValidSQLLimit(filters.limit)) {
          throw new Error('Valor de límite inválido');
        }
        sql += ` LIMIT ?`;
        params.push(filters.limit);
      }
      
      // Validar offset si se proporciona
      if (filters.offset !== undefined) {
        if (!ValidationUtils.isValidSQLOffset(filters.offset)) {
          throw new Error('Valor de offset inválido');
        }
        sql += ` OFFSET ?`;
        params.push(filters.offset);
      }
      
      const projects = await new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
      
      db.close();
      
      console.log('Projects listed successfully:', projects.length);
      return projects;
    } catch (error) {
      console.error('Error listing projects:', error);
      throw new Error(`Fallo al listar proyectos: ${error.message}`);
    }
  }

  /**
   * Obtiene estadísticas de un proyecto
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Estadísticas del proyecto
   */
  async getProjectStats(projectId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Verificar que el proyecto exista
      await this.getProjectById(projectId);
      
      // Obtener estadísticas
      const stats = {
        project_id: projectId
      };
      
      // Contar entidades
      const entityCount = await new Promise((resolve, reject) => {
        const sql = 'SELECT COUNT(*) as count FROM entities WHERE project_id = ? AND status = "active"';
        const params = [projectId];
        
        // Validar parámetros antes de ejecutar la consulta
        if (!ValidationUtils.isValidSQLParameter(params[0])) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
        
        db.get(sql, params, (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row.count);
          }
        });
      });
      
      // Contar capítulos
      const chapterCount = await new Promise((resolve, reject) => {
        const sql = 'SELECT COUNT(*) as count FROM chapters WHERE project_id = ?';
        const params = [projectId];
        
        // Validar parámetros antes de ejecutar la consulta
        if (!ValidationUtils.isValidSQLParameter(params[0])) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
        
        db.get(sql, params, (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row.count);
          }
        });
      });
      
      // Contar archivos multimedia
      const mediaCount = await new Promise((resolve, reject) => {
        const sql = 'SELECT COUNT(*) as count FROM media_content WHERE project_id = ? AND status = "active"';
        const params = [projectId];
        
        // Validar parámetros antes de ejecutar la consulta
        if (!ValidationUtils.isValidSQLParameter(params[0])) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
        
        db.get(sql, params, (err, row) => {
          if (err) {
            reject(err);
          } else {
            resolve(row.count);
          }
        });
      });
      
      db.close();
      
      stats.total_entities = entityCount;
      stats.total_chapters = chapterCount;
      stats.total_media_files = mediaCount;
      stats.last_updated = new Date().toISOString();
      
      console.log('Project stats retrieved successfully:', stats);
      return stats;
    } catch (error) {
      console.error('Error getting project stats:', error);
      throw new Error(`Fallo al obtener estadísticas del proyecto: ${error.message}`);
    }
  }

  /**
   * Obtiene el contenido completo de un proyecto
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Object>} Contenido completo del proyecto
   */
  async getProjectContent(projectId) {
    try {
      // Validar entrada usando utilidades de validación
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Obtener proyecto
      const project = await this.getProjectById(projectId);
      
      // Obtener capítulos
      const chapters = await new Promise((resolve, reject) => {
        const sql = 'SELECT * FROM chapters WHERE project_id = ? ORDER BY chapter_number ASC';
        const params = [projectId];
        
        // Validar parámetros antes de ejecutar la consulta
        if (!ValidationUtils.isValidSQLParameter(params[0])) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
        
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
      
      // Obtener entidades
      const entities = await new Promise((resolve, reject) => {
        const sql = 'SELECT * FROM entities WHERE project_id = ? AND status = "active" ORDER BY created_at DESC';
        const params = [projectId];
        
        // Validar parámetros antes de ejecutar la consulta
        if (!ValidationUtils.isValidSQLParameter(params[0])) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
        
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
      
      // Obtener archivos multimedia
      const mediaFiles = await new Promise((resolve, reject) => {
        const sql = 'SELECT * FROM media_content WHERE project_id = ? AND status = "active" ORDER BY created_at DESC';
        const params = [projectId];
        
        // Validar parámetros antes de ejecutar la consulta
        if (!ValidationUtils.isValidSQLParameter(params[0])) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
        
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
      
      db.close();
      
      const content = {
        project: project,
        chapters: chapters,
        entities: entities,
        media_files: mediaFiles
      };
      
      console.log('Project content retrieved successfully for project:', projectId);
      return content;
    } catch (error) {
      console.error('Error getting project content:', error);
      throw new Error(`Fallo al obtener contenido del proyecto: ${error.message}`);
    }
  }

  /**
   * Lista entidades de un proyecto
   * @param {string} projectId - ID del proyecto
   * @returns {Promise<Array>} Lista de entidades del proyecto
   */
  async listProjectEntities(projectId) {
    try {
      // Validar entrada
      if (!projectId || typeof projectId !== 'string') {
        throw new Error('ID de proyecto inválido: se requiere una cadena no vacía');
      }
      
      // Validar UUID
      if (!ValidationUtils.isValidUUID(projectId)) {
        throw new Error('ID de proyecto inválido: se requiere un UUID válido');
      }
      
      const db = new sqlite3.Database(this.dbPath);
      
      // Verificar que el proyecto exista
      await this.getProjectById(projectId);
      
      const entities = await new Promise((resolve, reject) => {
        const sql = 'SELECT * FROM entities WHERE project_id = ? AND status = "active"';
        const params = [projectId];
        
        // Validar parámetros antes de ejecutar la consulta
        if (!ValidationUtils.isValidSQLParameter(params[0])) {
          throw new Error('Parámetro inválido en la consulta SQL');
        }
        
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err);
          } else {
            resolve(rows);
          }
        });
      });
      
      db.close();
      
      console.log('Project entities listed successfully:', entities.length);
      return entities;
    } catch (error) {
      console.error('Error listing project entities:', error);
      throw new Error(`Fallo al listar entidades del proyecto: ${error.message}`);
    }
  }
}

module.exports = { ProjectService };