// src/config/database.js
// Configuración de la base de datos para el SPM

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs-extra');

// Ruta a la base de datos
const dbPath = path.join(__dirname, '..', '..', 'data', 'database.sqlite');

/**
 * Inicializa la base de datos SQLite
 * @returns {Promise<sqlite3.Database>} La instancia de la base de datos
 */
async function initializeDatabase() {
  try {
    // Crear directorio de datos si no existe
    await fs.ensureDir(path.dirname(dbPath));
    
    // Crear la base de datos
    const db = new sqlite3.Database(dbPath);
    
    // Crear tablas si no existen
    await createTables(db);
    
    console.log('Database initialized successfully at:', dbPath);
    return db;
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

/**
 * Crea las tablas necesarias en la base de datos
 * @param {sqlite3.Database} db La instancia de la base de datos
 */
async function createTables(db) {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      // Tabla para proyectos (novelas)
      db.run(`CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        author TEXT,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'active'
      )`, (err) => {
        if (err) reject(err);
      });

      // Tabla para capítulos
      db.run(`CREATE TABLE IF NOT EXISTS chapters (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        title TEXT NOT NULL,
        chapter_number INTEGER NOT NULL,
        content TEXT,
        word_count INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'draft',
        FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE
      )`, (err) => {
        if (err) reject(err);
      });

      // Tabla para entidades (personajes, lugares, objetos, etc.)
      db.run(`CREATE TABLE IF NOT EXISTS entities (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        name TEXT NOT NULL,
        entity_type TEXT NOT NULL, -- character, location, object, concept
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'active',
        FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE
      )`, (err) => {
        if (err) reject(err);
      });

      // Tabla para versiones de entidades (historial)
      db.run(`CREATE TABLE IF NOT EXISTS entity_versions (
        id TEXT PRIMARY KEY,
        entity_id TEXT NOT NULL,
        version_number INTEGER NOT NULL,
        description TEXT,
        attributes TEXT, -- JSON serializado
        valid_from DATETIME DEFAULT CURRENT_TIMESTAMP,
        valid_to DATETIME,
        created_by TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (entity_id) REFERENCES entities (id) ON DELETE CASCADE
      )`, (err) => {
        if (err) reject(err);
      });

      // Tabla para relaciones entre entidades
      db.run(`CREATE TABLE IF NOT EXISTS entity_relations (
        id TEXT PRIMARY KEY,
        from_entity_id TEXT NOT NULL,
        to_entity_id TEXT NOT NULL,
        relation_type TEXT NOT NULL, -- parent, friend, enemy, located_in, etc.
        description TEXT,
        strength REAL DEFAULT 1.00, -- Fuerza de la relación (0.00 - 1.00)
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (from_entity_id) REFERENCES entities (id) ON DELETE CASCADE,
        FOREIGN KEY (to_entity_id) REFERENCES entities (id) ON DELETE CASCADE
      )`, (err) => {
        if (err) reject(err);
      });

      // Tabla para versiones de relaciones
      db.run(`CREATE TABLE IF NOT EXISTS relation_versions (
        id TEXT PRIMARY KEY,
        relation_id TEXT NOT NULL,
        version_number INTEGER NOT NULL,
        description TEXT,
        strength REAL,
        valid_from DATETIME DEFAULT CURRENT_TIMESTAMP,
        valid_to DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (relation_id) REFERENCES entity_relations (id) ON DELETE CASCADE
      )`, (err) => {
        if (err) reject(err);
      });

      // Tabla para escenas
      db.run(`CREATE TABLE IF NOT EXISTS scenes (
        id TEXT PRIMARY KEY,
        chapter_id TEXT NOT NULL,
        scene_number INTEGER NOT NULL,
        title TEXT,
        content TEXT,
        estimated_duration INTEGER, -- Duración estimada en segundos
        location TEXT,
        mood TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (chapter_id) REFERENCES chapters (id) ON DELETE CASCADE
      )`, (err) => {
        if (err) reject(err);
      });

      // Tabla para contenido multimedia
      db.run(`CREATE TABLE IF NOT EXISTS media_content (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        entity_id TEXT,
        scene_id TEXT,
        media_type TEXT NOT NULL, -- image, audio, video
        file_path TEXT,
        file_name TEXT,
        mime_type TEXT,
        size_bytes INTEGER,
        duration_seconds INTEGER, -- Para audio y video
        metadata TEXT, -- JSON serializado
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'active',
        FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE,
        FOREIGN KEY (entity_id) REFERENCES entities (id) ON DELETE SET NULL,
        FOREIGN KEY (scene_id) REFERENCES scenes (id) ON DELETE SET NULL
      )`, (err) => {
        if (err) reject(err);
      });

      // Tabla para versiones de contenido multimedia
      db.run(`CREATE TABLE IF NOT EXISTS media_versions (
        id TEXT PRIMARY KEY,
        media_id TEXT NOT NULL,
        version_number INTEGER NOT NULL,
        file_path TEXT,
        file_name TEXT,
        metadata TEXT, -- JSON serializado
        valid_from DATETIME DEFAULT CURRENT_TIMESTAMP,
        valid_to DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (media_id) REFERENCES media_content (id) ON DELETE CASCADE
      )`, (err) => {
        if (err) reject(err);
      });

      // Tabla para voces
      db.run(`CREATE TABLE IF NOT EXISTS voices (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        provider TEXT, -- google, amazon, microsoft, etc.
        voice_id TEXT, -- ID específico del proveedor
        gender TEXT,
        language TEXT,
        accent TEXT,
        description TEXT,
        sample_file_path TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        status TEXT DEFAULT 'active'
      )`, (err) => {
        if (err) reject(err);
      });

      // Tabla para asignación de voces a personajes
      db.run(`CREATE TABLE IF NOT EXISTS character_voice_assignments (
        id TEXT PRIMARY KEY,
        entity_id TEXT NOT NULL,
        voice_id TEXT NOT NULL,
        project_id TEXT NOT NULL,
        assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        assigned_by TEXT,
        is_default BOOLEAN DEFAULT false,
        FOREIGN KEY (entity_id) REFERENCES entities (id) ON DELETE CASCADE,
        FOREIGN KEY (voice_id) REFERENCES voices (id) ON DELETE CASCADE,
        FOREIGN KEY (project_id) REFERENCES projects (id) ON DELETE CASCADE
      )`, (err) => {
        if (err) reject(err);
      });

      // Crear índices para mejorar el rendimiento
      const indexes = [
        'CREATE INDEX IF NOT EXISTS idx_chapters_project_id ON chapters(project_id)',
        'CREATE INDEX IF NOT EXISTS idx_chapters_number ON chapters(chapter_number)',
        'CREATE INDEX IF NOT EXISTS idx_entities_project_id ON entities(project_id)',
        'CREATE INDEX IF NOT EXISTS idx_entities_type ON entities(entity_type)',
        'CREATE INDEX IF NOT EXISTS idx_entities_name ON entities(name)',
        'CREATE INDEX IF NOT EXISTS idx_entity_versions_entity_id ON entity_versions(entity_id)',
        'CREATE INDEX IF NOT EXISTS idx_entity_relations_from_to ON entity_relations(from_entity_id, to_entity_id)',
        'CREATE INDEX IF NOT EXISTS idx_entity_relations_type ON entity_relations(relation_type)',
        'CREATE INDEX IF NOT EXISTS idx_scenes_chapter_id ON scenes(chapter_id)',
        'CREATE INDEX IF NOT EXISTS idx_scenes_number ON scenes(scene_number)',
        'CREATE INDEX IF NOT EXISTS idx_media_content_project_id ON media_content(project_id)',
        'CREATE INDEX IF NOT EXISTS idx_media_content_entity_id ON media_content(entity_id)',
        'CREATE INDEX IF NOT EXISTS idx_media_content_scene_id ON media_content(scene_id)',
        'CREATE INDEX IF NOT EXISTS idx_media_content_type ON media_content(media_type)',
        'CREATE INDEX IF NOT EXISTS idx_media_content_status ON media_content(status)',
        'CREATE INDEX IF NOT EXISTS idx_character_voice_project ON character_voice_assignments(project_id)',
        'CREATE INDEX IF NOT EXISTS idx_character_voice_entity ON character_voice_assignments(entity_id)',
        'CREATE INDEX IF NOT EXISTS idx_character_voice_default ON character_voice_assignments(is_default)'
      ];

      indexes.forEach((indexSql) => {
        db.run(indexSql, (err) => {
          if (err) reject(err);
        });
      });

      resolve();
    });
  });
}

module.exports = { initializeDatabase };