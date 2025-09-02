# Arquitectura Completa del Módulo GCM

## Visión General

El módulo GCM (Gestión de Contenido Multimedia) es un componente independiente que actúa como intermediario entre el sistema Webtoon Narrador y los servicios de generación de contenido multimedia. Proporciona dos métodos principales de operación: procesamiento manual robusto y procesamiento automático opcional.

## Componentes Principales

### 1. Gestor de Contenido (ContentManager)
**Archivo:** `src/core/content-manager.js`

Responsabilidades:
- Coordinar todas las operaciones del módulo
- Generar prompts inteligentes basados en contexto narrativo
- Procesar cargas manuales de archivos
- Gestionar solicitudes automáticas
- Coordinar almacenamiento en SPM

### 2. Generador de Prompts (PromptGenerator)
**Archivo:** `src/core/prompt-generator.js`

Responsabilidades:
- Generar prompts detallados para TTS e imágenes
- Utilizar procesamiento de lenguaje natural (NLP) con compromise
- Enriquecer prompts con contexto narrativo
- Crear especificaciones precisas para generación de contenido

### 3. Gestor de Archivos (FileManager)
**Archivo:** `src/core/file-manager.js`

Responsabilidades:
- Renombrar archivos según estructura SPM
- Validar formatos y calidad de archivos
- Gestionar archivos temporales
- Proporcionar estadísticas de archivos

### 4. Adaptador SPM (SPMAdapter)
**Archivo:** `src/services/spm-adapter.js`

Responsabilidades:
- Comunicación con el Sistema de Persistencia de Memoria
- Obtener datos contextuales de escenas y personajes
- Almacenar archivos multimedia generados
- Mantener compatibilidad con estructura SPM

### 5. Servicio Drive (DriveService)
**Archivo:** `src/services/drive-service.js`

Responsabilidades:
- Integración con Google Drive
- Subir solicitudes a carpeta de entrada
- Monitorear carpeta de salida
- Descargar y procesar resultados
- Limpiar archivos procesados

## Flujo de Trabajo

### Método Manual (Robusto)

```mermaid
graph TD
    A[Usuario solicita contenido] --> B[GCM consulta SPM]
    B --> C[GCM genera prompts]
    C --> D[Usuario recibe prompts]
    D --> E[Usuario crea contenido]
    E --> F[Usuario carga archivos]
    F --> G[GCM renombra archivos]
    G --> H[GCM valida archivos]
    H --> I[GCM almacena en SPM]
    I --> J[Proceso completado]
```

### Método Automático (Opcional)

```mermaid
graph TD
    A[Usuario solicita contenido] --> B[GCM consulta SPM]
    B --> C[GCM genera prompts]
    C --> D[GCM crea solicitud]
    D --> E[GCM sube a Drive]
    E --> F[Servicio externo procesa]
    F --> G[GCM monitorea salida]
    G --> H[GCM descarga resultados]
    H --> I[GCM renombra archivos]
    I --> J[GCM almacena en SPM]
    J --> K[GCM limpia Drive]
    K --> L[Proceso completado]
```

## Integración con SPM

El módulo GCM se integra completamente con SPM siguiendo estos principios:

1. **Consulta exclusiva**: Todos los datos contextuales se obtienen de SPM
2. **Almacenamiento compatible**: Los archivos se almacenan siguiendo la estructura SPM
3. **Categorización consistente**: Se utiliza el sistema de categorización existente
4. **Nomenclatura estándar**: Los archivos se renombran para compatibilidad total

## Sistema de Identificación

### IDs de Solicitudes
Formato: `GCM-{TIMESTAMP}-{TIPO}-{CONTEXT_ID}`
Ejemplo: `GCM-20250826153045-TTS-SCENE001`

### Nomenclatura de Archivos
Formato: `{PRIORIDAD}_{CATEGORÍA}_{SUBCATEGORÍA}_{CONTEXTO}_{TAGS}.{EXT}`
Ejemplo: `10_character_alex_scene001_happy.jpg`

## Configuración

### Variables de Entorno
```env
# Google Drive
GOOGLE_CLIENT_ID=tu_client_id
GOOGLE_CLIENT_SECRET=tu_client_secret
GOOGLE_INPUT_FOLDER_ID=id_carpeta_entrada
GOOGLE_OUTPUT_FOLDER_ID=id_carpeta_salida
GCM_DRIVE_ENABLED=true

# LLM (Mistral 7B)
LLM_BASE_URL=http://localhost:1234
LLM_MODEL=mistral-7b-instruct
```

### Configuración por Defecto
Archivo: `src/config/gcm-config.js`

## Seguridad y Robustez

### Validación de Archivos
- Verificación de tipos MIME
- Control de tamaños máximos
- Validación de nombres de archivo
- Protección contra paths inseguros

### Manejo de Errores
- Fallback a métodos alternativos
- Reintento automático de operaciones fallidas
- Registro detallado de errores
- Notificaciones de errores críticos

### Limpieza Automática
- Eliminación de archivos temporales
- Limpieza de Drive después de procesamiento
- Gestión de espacio de almacenamiento

## API del Módulo

### Métodos Principales

```javascript
// Inicialización
await gcm.initialize(config)

// Generación de prompts
await gcm.generatePrompts(sceneId, contentType)

// Procesamiento manual
await gcm.processManualUpload(fileBuffer, sceneId, contentType, metadata)

// Envío automático
await gcm.sendAutomaticRequest(sceneId, contentType)

// Verificación de resultados
await gcm.checkProcessedResults()

// Almacenamiento en SPM
await gcm.storeInSPM(fileData, sceneContext)
```

## Extensibilidad

El módulo está diseñado para ser fácilmente extensible:

1. **Nuevos tipos de contenido**: Fácil adición de nuevos tipos de contenido
2. **Nuevos servicios**: Integración con otros servicios en la nube
3. **Mejoras en NLP**: Actualización de capacidades de procesamiento de lenguaje
4. **Personalización**: Configuración avanzada para diferentes workflows

## Dependencias Clave

- **googleapis**: Integración con Google Drive
- **fs-extra**: Operaciones avanzadas de sistema de archivos
- **uuid**: Generación de identificadores únicos
- **compromise**: Procesamiento de lenguaje natural ligero
- **axios**: Solicitudes HTTP

## Pruebas y Calidad

- **Cobertura de pruebas**: >80% del código
- **Pruebas unitarias**: Validación de cada componente
- **Pruebas de integración**: Verificación de flujos completos
- **Linting**: Código consistente y bien formateado

## Despliegue

El módulo puede ejecutarse de forma independiente o integrado en el sistema Webtoon Narrador:

```bash
# Instalación
npm install

# Ejecución
npm start

# Desarrollo
npm run dev

# Pruebas
npm test
```

## Mantenimiento

- **Limpieza automática**: Gestión de archivos temporales
- **Monitoreo**: Verificación periódica de servicios
- **Logging**: Registro detallado de operaciones
- **Actualizaciones**: Fácil actualización de dependencias