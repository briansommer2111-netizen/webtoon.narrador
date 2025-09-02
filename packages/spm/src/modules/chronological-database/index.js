// src/modules/chronological-database/index.js
// Submódulo de Base de Datos Cronológica del SPM

const path = require('path');
const { EntityManager } = require('./entity-manager');
const { VersionManager } = require('./version-manager');
const { RelationshipManager } = require('./relationship-manager');

class ChronologicalDatabaseModule {
  constructor() {
    this.dbPath = path.join(__dirname, '..', '..', 'data', 'database.sqlite');
    this.entityManager = null;
    this.versionManager = null;
    this.relationshipManager = null;
  }

  /**
   * Inicializa el submódulo de base de datos cronológica
   */
  async initialize() {
    try {
      // Inicializar los managers con la ruta de la base de datos
      this.entityManager = new EntityManager(this.dbPath);
      this.versionManager = new VersionManager(this.dbPath);
      this.relationshipManager = new RelationshipManager(this.dbPath);
      
      console.log('Chronological Database Module initialized successfully');
    } catch (error) {
      console.error('Error initializing Chronological Database Module:', error);
      throw error;
    }
  }

  /**
   * Cierra las conexiones y recursos del submódulo
   */
  async close() {
    // En un entorno real, aquí se cerraría la conexión a la base de datos
    console.log('Chronological Database Module closed');
  }

  // Delegar operaciones a los managers correspondientes
  getEntityManager() {
    return this.entityManager;
  }

  getVersionManager() {
    return this.versionManager;
  }

  getRelationshipManager() {
    return this.relationshipManager;
  }
}

module.exports = { ChronologicalDatabaseModule };