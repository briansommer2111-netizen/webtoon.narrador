# API del Módulo OrC

## Descripción

El módulo OrC (Orquestador Central) proporciona una interfaz de usuario y coordinación de flujo de trabajo para el sistema Webtoon Narrador. Esta documentación describe los endpoints de la API RESTful que expone el módulo.

## Endpoints de la API

### Gestión de Proyectos

#### Listar todos los proyectos
```
GET /api/projects
```
Obtiene una lista de todos los proyectos.

**Respuesta:**
```json
{
  "success": true,
  "projects": [
    {
      "id": "string",
      "name": "string",
      "description": "string",
      "createdAt": "date",
      "updatedAt": "date",
      "status": "string",
      "progress": "number"
    }
  ]
}
```

#### Crear un nuevo proyecto
```
POST /api/projects
```
Crea un nuevo proyecto.

**Cuerpo de la solicitud:**
```json
{
  "name": "string",
  "description": "string"
}
```

**Respuesta:**
```json
{
  "success": true,
  "project": {
    "id": "string",
    "name": "string",
    "description": "string",
    "createdAt": "date",
    "updatedAt": "date",
    "status": "created",
    "progress": 0
  }
}
```

#### Obtener detalles de un proyecto
```
GET /api/projects/{id}
```
Obtiene los detalles de un proyecto específico.

**Respuesta:**
```json
{
  "success": true,
  "project": {
    "id": "string",
    "name": "string",
    "description": "string",
    "createdAt": "date",
    "updatedAt": "date",
    "status": "string",
    "progress": "number",
    "content": "string",
    "mediaAssets": []
  }
}
```

#### Actualizar un proyecto
```
PUT /api/projects/{id}
```
Actualiza la información de un proyecto.

**Cuerpo de la solicitud:**
```json
{
  "name": "string",
  "description": "string"
}
```

**Respuesta:**
```json
{
  "success": true,
  "project": {
    "id": "string",
    "name": "string",
    "description": "string",
    "createdAt": "date",
    "updatedAt": "date",
    "status": "string",
    "progress": "number"
  }
}
```

#### Eliminar un proyecto
```
DELETE /api/projects/{id}
```
Elimina un proyecto.

**Respuesta:**
```json
{
  "success": true,
  "message": "Proyecto eliminado correctamente"
}
```

### Procesamiento de Texto

#### Procesar contenido textual
```
POST /api/projects/{id}/process
```
Procesa el contenido textual de un proyecto para extracción de entidades y segmentación de escenas.

**Cuerpo de la solicitud:**
```json
{
  "content": "string"
}
```

**Respuesta:**
```json
{
  "success": true,
  "result": {
    "projectId": "string",
    "content": "string",
    "entities": [],
    "scenes": [],
    "processed": true
  }
}
```

#### Extraer entidades
```
POST /api/projects/{id}/entities
```
Extrae entidades del contenido textual procesado.

**Respuesta:**
```json
{
  "success": true,
  "entities": []
}
```

#### Segmentar escenas
```
POST /api/projects/{id}/scenes
```
Segmenta el contenido en escenas basadas en cambios de ubicación, tiempo o personajes.

**Respuesta:**
```json
{
  "success": true,
  "scenes": []
}
```

### Generación de Contenido

#### Generar contenido multimedia
```
POST /api/projects/{id}/content
```
Genera contenido multimedia (imágenes, audio) basado en las escenas procesadas.

**Respuesta:**
```json
{
  "success": true,
  "mediaAssets": []
}
```

#### Generar prompts
```
POST /api/projects/{id}/prompts
```
Genera prompts para la generación de contenido multimedia.

**Respuesta:**
```json
{
  "success": true,
  "prompts": []
}
```

#### Listar medios generados
```
GET /api/projects/{id}/media
```
Obtiene una lista de los medios generados para un proyecto.

**Respuesta:**
```json
{
  "success": true,
  "media": []
}
```

### Ensamblaje de Video

#### Procesar videos de escenas
```
POST /api/projects/{id}/videos/scenes
```
Procesa videos individuales para cada escena.

**Respuesta:**
```json
{
  "success": true,
  "sceneVideos": []
}
```

#### Crear videos de capítulos
```
POST /api/projects/{id}/videos/chapters
```
Crea videos completos de capítulos combinando las escenas.

**Respuesta:**
```json
{
  "success": true,
  "chapterVideos": []
}
```

### Edición de Contenido

#### Editar contenido de video
```
POST /api/projects/{id}/edit/video
```
Edita el contenido de video (cortar, concatenar, etc.).

**Cuerpo de la solicitud:**
```json
{
  "operation": "string",
  "parameters": {}
}
```

**Respuesta:**
```json
{
  "success": true,
  "result": {}
}
```

#### Editar contenido de audio
```
POST /api/projects/{id}/edit/audio
```
Edita el contenido de audio.

**Cuerpo de la solicitud:**
```json
{
  "operation": "string",
  "parameters": {}
}
```

**Respuesta:**
```json
{
  "success": true,
  "result": {}
}
```

#### Editar contenido de imagen
```
POST /api/projects/{id}/edit/image
```
Edita el contenido de imagen.

**Cuerpo de la solicitud:**
```json
{
  "operation": "string",
  "parameters": {}
}
```

**Respuesta:**
```json
{
  "success": true,
  "result": {}
}
```

#### Editar metadatos
```
POST /api/projects/{id}/edit/metadata
```
Edita los metadatos asociados al proyecto.

**Cuerpo de la solicitud:**
```json
{
  "metadata": {}
}
```

**Respuesta:**
```json
{
  "success": true,
  "updatedMetadata": {}
}
```

### Chatbot

#### Enviar mensaje al chatbot
```
POST /api/chat
```
Envía un mensaje al chatbot integrado con Mistral 7B.

**Cuerpo de la solicitud:**
```json
{
  "message": "string",
  "projectId": "string"
}
```

**Respuesta:**
```json
{
  "success": true,
  "response": "string"
}
```

#### Obtener historial del chat
```
GET /api/chat/history
```
Obtiene el historial de conversación del chatbot.

**Respuesta:**
```json
{
  "success": true,
  "history": []
}
```

#### Limpiar historial del chat
```
POST /api/chat/clear
```
Limpia el historial de conversación del chatbot.

**Respuesta:**
```json
{
  "success": true,
  "message": "Historial limpiado correctamente"
}
```

#### Obtener comandos disponibles
```
GET /api/chat/commands
```
Obtiene una lista de comandos disponibles que puede ejecutar el chatbot.

**Respuesta:**
```json
{
  "success": true,
  "commands": []
}
```

## Modelos de Datos

### Modelo de Proyecto
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "createdAt": "date",
  "updatedAt": "date",
  "status": "created|processing|completed|error",
  "progress": "number"
}
```

### Modelo de Contenido Textual
```json
{
  "id": "string",
  "projectId": "string",
  "content": "string",
  "processed": "boolean",
  "entities": "array",
  "scenes": "array"
}
```

### Modelo de Activo Multimedia
```json
{
  "id": "string",
  "projectId": "string",
  "type": "image|audio|video",
  "path": "string",
  "metadata": "object",
  "createdAt": "date",
  "version": "number"
}
```

### Modelo de Mensaje de Chat
```json
{
  "id": "string",
  "role": "user|assistant|system",
  "content": "string",
  "timestamp": "date",
  "projectId": "string"
}
```

### Modelo de Comando de Chat
```json
{
  "id": "string",
  "name": "string",
  "description": "string",
  "module": "string",
  "parameters": "array"
}
```