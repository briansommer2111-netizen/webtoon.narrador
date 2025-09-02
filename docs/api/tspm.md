# API del Módulo TSPM

## Descripción

TSPM (Telecomunicación al Sistema de Persistencia de Memoria) es el módulo central que proporciona una interfaz unificada para la comunicación con el SPM (Sistema de Persistencia de Memoria).

## Instalación

```bash
npm install @webtoon-narrador/tspm
```

## Uso Básico

```javascript
const { TSPM } = require('@webtoon-narrador/tspm');

// Crear instancia
const tspm = new TSPM();

// Inicializar
await tspm.initialize();

// Usar métodos
const element = await tspm.getElement('element-id');

// Cerrar conexión
await tspm.close();
```

## Métodos Disponibles

### initialize()
Inicializa la conexión con el SPM.

```javascript
await tspm.initialize();
```

### close()
Cierra la conexión con el SPM.

```javascript
await tspm.close();
```

### getElement(elementId)
Obtiene un elemento del SPM por su ID.

**Parámetros:**
- `elementId` (string): ID del elemento a obtener

**Retorna:** Promise<Object> - Datos del elemento

```javascript
const element = await tspm.getElement('scene-123');
```

### updateElement(elementId, data)
Actualiza un elemento en el SPM.

**Parámetros:**
- `elementId` (string): ID del elemento a actualizar
- `data` (Object): Datos a actualizar

**Retorna:** Promise<Object> - Resultado de la actualización

```javascript
const result = await tspm.updateElement('scene-123', {
  title: 'Nueva escena',
  description: 'Descripción actualizada'
});
```

### createElement(data)
Crea un nuevo elemento en el SPM.

**Parámetros:**
- `data` (Object): Datos del nuevo elemento

**Retorna:** Promise<Object> - Resultado de la creación

```javascript
const newElement = await tspm.createElement({
  type: 'scene',
  title: 'Nueva escena',
  project_id: 'project-123'
});
```

### deleteElement(elementId)
Elimina un elemento del SPM.

**Parámetros:**
- `elementId` (string): ID del elemento a eliminar

**Retorna:** Promise<Object> - Resultado de la eliminación

```javascript
const result = await tspm.deleteElement('scene-123');
```

### findElements(query)
Busca elementos en el SPM.

**Parámetros:**
- `query` (Object): Criterios de búsqueda

**Retorna:** Promise<Array> - Lista de elementos encontrados

```javascript
const scenes = await tspm.findElements({
  type: 'scene',
  project_id: 'project-123'
});
```

## Métodos Específicos por Módulo

### Métodos para GCM
- `getSceneData(sceneId)` - Obtiene datos de una escena
- `getCharacterData(characterId)` - Obtiene datos de un personaje
- `storeMediaFile(fileData, fileBuffer, sceneContext, characterData)` - Almacena un archivo multimedia
- `getStorageConfig()` - Obtiene la configuración de almacenamiento

### Métodos para REyG
- `getProjectContext(projectId)` - Obtiene el contexto del proyecto
- `validateAndSync(projectId, results)` - Valida y sincroniza resultados
- `validateEntities(projectId, entities)` - Valida entidades
- `saveResults(projectId, results)` - Guarda resultados

### Métodos para EMV
- `getSceneImages(sceneId)` - Obtiene las imágenes de una escena
- `getSceneAudio(sceneId)` - Obtiene el audio de una escena
- `getSceneVideos(sceneIds)` - Obtiene los videos de escenas
- `storeVideo(videoData, videoPath)` - Almacena un video

### Métodos para RECM
- `createVersion(elementId, versionData)` - Crea una nueva versión de un elemento
- `getVersionHistory(elementId)` - Obtiene el historial de versiones
- `restoreVersion(elementId, versionId)` - Restaura una versión específica

## Manejo de Errores

Todos los métodos lanzan errores que pueden ser capturados:

```javascript
try {
  const element = await tspm.getElement('non-existent-id');
} catch (error) {
  console.error('Error:', error.message);
}
```

## Configuración

El TSPM puede ser configurado durante la inicialización:

```javascript
const tspm = new TSPM({
  spmPath: '/ruta/al/spm',
  logLevel: 'debug'
});
```

## Eventos

El TSPM emite eventos para monitoreo:

```javascript
tspm.on('connected', () => {
  console.log('Conectado al SPM');
});

tspm.on('disconnected', () => {
  console.log('Desconectado del SPM');
});

tspm.on('error', (error) => {
  console.error('Error en TSPM:', error);
});
```