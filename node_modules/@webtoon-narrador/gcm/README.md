# GCM - Gestión de Contenido Multimedia

## Descripción

El módulo GCM (Gestión de Contenido Multimedia) es un componente independiente del sistema Webtoon Narrador que se encarga de la generación, procesamiento y organización de contenido multimedia (audio e imágenes) basado en el análisis narrativo realizado por otros módulos del sistema.

## Funcionalidades Principales

### 1. Generación de Prompts Inteligentes
- Crea prompts detallados para TTS e imágenes basados en el contexto narrativo
- Utiliza procesamiento de lenguaje natural para enriquecer los prompts
- Genera especificaciones precisas para obtener resultados de alta calidad

### 2. Procesamiento Manual Robusto
- Interfaz para carga de archivos multimedia creados por el usuario
- Renombrado automático de archivos según la estructura SPM
- Validación de formatos y calidad de archivos
- Almacenamiento estructurado en SPM

### 3. Procesamiento Automático Opcional
- Integración con Google Drive para procesamiento en la nube
- Monitoreo automático de resultados procesados
- Sincronización bidireccional de contenido
- Limpieza automática de archivos procesados

### 4. Integración con SPM
- Consulta datos contextuales directamente desde SPM
- Almacena contenido generado siguiendo la estructura de SPM
- Utiliza el sistema de categorización y nomenclatura existente

## Arquitectura

```
GCM/
├── src/
│   ├── core/
│   │   ├── content-manager.js      # Gestor de contenido principal
│   │   ├── prompt-generator.js     # Generador de prompts inteligentes
│   │   └── file-manager.js         # Gestor de archivos
│   ├── services/
│   │   ├── spm-adapter.js          # Adaptador para SPM
│   │   └── drive-service.js        # Servicio de Google Drive
│   ├── config/
│   │   └── gcm-config.js           # Configuración del módulo
│   ├── utils/
│   └── index.js                    # Punto de entrada principal
├── tests/                          # Pruebas unitarias
├── examples/                       # Ejemplos de uso
├── package.json                    # Dependencias y scripts
└── README.md                       # Documentación
```

## Instalación

```bash
cd GCM
npm install
```

## Configuración

El módulo se configura a través del archivo `src/config/gcm-config.js`. Las variables de entorno pueden ser utilizadas para sobrescribir la configuración por defecto:

```env
# Configuración de Google Drive
GOOGLE_CLIENT_ID=tu_client_id
GOOGLE_CLIENT_SECRET=tu_client_secret
GOOGLE_INPUT_FOLDER_ID=id_carpeta_entrada
GOOGLE_OUTPUT_FOLDER_ID=id_carpeta_salida
GCM_DRIVE_ENABLED=true

# Configuración de LLM
LLM_BASE_URL=http://localhost:1234
LLM_MODEL=mistral-7b-instruct
```

## Uso

### Inicialización del módulo

```javascript
const { GCMModule } = require('./src');

const gcm = new GCMModule();
await gcm.initialize({
  enableDriveIntegration: true,
  spmConfig: { /* configuración SPM */ },
  driveConfig: { /* configuración Drive */ }
});
```

### Generación de prompts

```javascript
const prompts = await gcm.generatePrompts('scene-001', 'tts');
console.log(prompts);
```

### Procesamiento manual de archivos

```javascript
const result = await gcm.processManualUpload(
  fileBuffer, 
  'scene-001', 
  'image', 
  {
    originalName: 'mi_imagen.jpg',
    mimeType: 'image/jpeg',
    description: 'Imagen del personaje principal'
  }
);
```

### Envío automático de solicitudes

```javascript
const requestResult = await gcm.sendAutomaticRequest('scene-001', 'tts');
console.log('Solicitud enviada:', requestResult.request_id);
```

### Verificación de resultados procesados

```javascript
const results = await gcm.checkProcessedResults();
console.log('Resultados procesados:', results);
```

## Integración con SPM

El módulo GCM se integra completamente con el Sistema de Persistencia de Memoria (SPM):

- **Consulta de datos**: Obtiene contexto narrativo directamente de SPM
- **Almacenamiento**: Guarda contenido generado siguiendo la estructura de SPM
- **Categorización**: Utiliza el sistema de categorización existente de SPM
- **Nomenclatura**: Renombra archivos automáticamente para compatibilidad con SPM

## Métodos de Procesamiento

### Método Manual (Robusto)
1. GCM consulta datos en SPM
2. GCM genera prompts detallados
3. Usuario crea contenido y lo carga
4. GCM renombra y valida archivos
5. GCM almacena en SPM

### Método Automático (Opcional)
1. GCM consulta datos en SPM
2. GCM genera solicitudes estructuradas
3. GCM sube solicitudes a Google Drive
4. Servicio externo procesa solicitudes
5. GCM monitorea carpeta de salida
6. GCM descarga y almacena resultados en SPM
7. GCM limpia archivos de Drive

## Seguridad y Mantenimiento

- **Validación de archivos**: Verificación de formatos, tamaños y contenido
- **Limpieza automática**: Eliminación de archivos temporales y procesados
- **Manejo de errores**: Fallback a métodos alternativos cuando es posible
- **Registro detallado**: Logging completo para diagnóstico y monitoreo

## Dependencias

- `googleapis`: Para integración con Google Drive
- `fs-extra`: Para operaciones de sistema de archivos avanzadas
- `uuid`: Para generación de identificadores únicos
- `axios`: Para solicitudes HTTP
- `compromise`: Para procesamiento de lenguaje natural ligero

## Desarrollo

```bash
# Ejecutar en modo desarrollo
npm run dev

# Ejecutar pruebas
npm test

# Ejecutar linting
npm run lint
```

## Licencia

MIT