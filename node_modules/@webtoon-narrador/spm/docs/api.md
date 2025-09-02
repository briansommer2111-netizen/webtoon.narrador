# API del Sistema de Persistencia de Memoria (SPM)

## Descripción General

El SPM (Sistema de Persistencia de Memoria) es el módulo central que gestiona toda la persistencia de datos y archivos multimedia para el sistema de conversión de novelas textuales a contenido multimedia. Proporciona una API clara y coherente para interactuar con los datos, manteniendo un historial completo de versiones y cambios.

## Estructura del Módulo

El SPM está dividido en tres submódulos principales:

1. **Submódulo de Base de Datos Cronológica**: Gestiona la lógica de la base de datos para almacenar entidades y el historial de sus cambios.
2. **Submódulo de Gestión de Archivos Multimedia**: Organiza y almacena físicamente los archivos multimedia generados.
3. **Submódulo de Lógica de Negocio y Abstracción**: Actúa como una capa de servicio que proporciona interfaces simplificadas para interactuar con los datos.

## Inicialización

```javascript
const { SPMModule } = require('./src/index');

const spm = new SPMModule();
await spm.initialize();
```

## API del Módulo Principal

### `initialize()`
Inicializa el módulo SPM completo, incluyendo todos los submódulos.

**Retorna:** `Promise<boolean>` - Indica si la inicialización fue exitosa.

### `getBusinessModule()`
Obtiene la instancia del módulo de lógica de negocio.

**Retorna:** `BusinessLogicModule` - El módulo de lógica de negocio.

### `shutdown()`
Cierra todas las conexiones y recursos del módulo.

**Retorna:** `Promise<void>`

## API del Módulo de Lógica de Negocio

### Proyectos

#### `createProject(projectData)`
Crea un nuevo proyecto con todas sus dependencias.

**Parámetros:**
- `projectData` (Object): Datos del proyecto
  - `title` (string): Título del proyecto
  - `author` (string, opcional): Autor del proyecto
  - `description` (string, opcional): Descripción del proyecto
  - `status` (string, opcional): Estado del proyecto (por defecto: 'active')

**Retorna:** `Promise<Object>` - El proyecto creado.

#### `getProjectById(projectId)`
Obtiene un proyecto por su ID con toda su información asociada.

**Parámetros:**
- `projectId` (string): ID del proyecto

**Retorna:** `Promise<Object>` - El proyecto encontrado.

### Entidades

#### `createEntityWithVersion(entityData)`
Crea una nueva entidad con su versión inicial.

**Parámetros:**
- `entityData` (Object): Datos de la entidad
  - `project_id` (string): ID del proyecto
  - `name` (string): Nombre de la entidad
  - `entity_type` (string): Tipo de entidad ('character', 'location', 'object', 'concept')
  - `description` (string, opcional): Descripción de la entidad
  - `attributes` (Object, opcional): Atributos de la entidad
  - `created_by` (string, opcional): Creador de la entidad

**Retorna:** `Promise<Object>` - La entidad creada con su versión.

#### `updateEntityAndVersion(entityId, updateData)`
Actualiza una entidad existente y crea una nueva versión.

**Parámetros:**
- `entityId` (string): ID de la entidad
- `updateData` (Object): Datos a actualizar
  - `name` (string, opcional): Nuevo nombre
  - `description` (string, opcional): Nueva descripción
  - `attributes` (Object, opcional): Nuevos atributos
  - `updated_by` (string, opcional): Usuario que realiza la actualización
  - `version_description` (string, opcional): Descripción de la nueva versión

**Retorna:** `Promise<Object>` - La entidad actualizada con su nueva versión.

### Archivos Multimedia

#### `saveMediaFile(mediaData, fileBuffer)`
Guarda un archivo multimedia y sus metadatos.

**Parámetros:**
- `mediaData` (Object): Datos del archivo multimedia
  - `project_id` (string, opcional): ID del proyecto
  - `entity_id` (string, opcional): ID de la entidad
  - `scene_id` (string, opcional): ID de la escena
  - `media_type` (string): Tipo de medio ('image', 'audio', 'video')
  - `file_name` (string): Nombre del archivo
  - `mime_type` (string): Tipo MIME del archivo
  - `size_bytes` (number): Tamaño del archivo en bytes
  - `metadata` (Object, opcional): Metadatos adicionales
- `fileBuffer` (Buffer): Contenido del archivo

**Retorna:** `Promise<Object>` - Información del archivo guardado.

### Versiones

#### `getEntityWithHistory(entityId)`
Obtiene el historial completo de una entidad incluyendo todas sus versiones.

**Parámetros:**
- `entityId` (string): ID de la entidad

**Retorna:** `Promise<Object>` - Entidad con su historial de versiones.

## Manejo de Errores

Todas las funciones del SPM devuelven promesas y pueden lanzar errores en caso de fallos. Es importante manejar estos errores adecuadamente:

```javascript
try {
  const project = await businessModule.createProject(projectData);
  console.log('Project created:', project);
} catch (error) {
  console.error('Error creating project:', error.message);
}
```

## Ejemplo de Uso

Para un ejemplo completo de uso del SPM, consulte el archivo `examples/basic-usage.js`.