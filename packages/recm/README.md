# RECM - Reensamblador y Editor de Contenido Multimedia

## Descripción

El módulo RECM (Reensamblador y Editor de Contenido Multimedia) es un componente del sistema Webtoon Narrador que proporciona herramientas programáticas para la edición manual de todo el contenido multimedia generado. Este módulo funciona de forma independiente y proporciona todas las capacidades de edición necesarias, dejando la interfaz visual y la experiencia de usuario al módulo OrC (Orquestador Central).

## Características Principales

### 1. Edición de Video
- Recorte de videos entre puntos de tiempo específicos
- Concatenación de múltiples videos
- Aplicación de transiciones entre videos
- Extracción de frames en momentos específicos
- Ajuste de velocidad de reproducción

### 2. Edición de Audio
- Recorte de archivos de audio
- Ajuste de niveles de volumen
- Mezcla de múltiples pistas de audio
- Aplicación de efectos de audio (eco, refuerzo de graves, reverberación, etc.)
- Conversión entre formatos de audio

### 3. Edición de Imágenes
- Recorte de imágenes según coordenadas
- Redimensionamiento de imágenes
- Aplicación de filtros visuales
- Combinación de múltiples imágenes
- Conversión entre formatos de imagen
- Rotación de imágenes

### 4. Edición de Metadatos
- Actualización de metadatos de elementos
- Reorganización del orden de escenas en capítulos
- Actualización de duración de escenas
- Edición de descripciones de entidades
- Actualización de atributos de entidades
- Gestión de relaciones entre entidades
- Búsqueda y reemplazo de texto en metadatos

### 5. Gestión de Versiones
- Creación automática de versiones al editar contenido
- Historial completo de versiones por elemento
- Restauración de versiones anteriores
- Comparación entre versiones
- Limpieza automática de versiones antiguas

## Arquitectura

```bash
RECM/
├── src/
│   ├── editors/
│   │   ├── video-editor.js         # Editor de video
│   │   ├── audio-editor.js         # Editor de audio
│   │   ├── image-editor.js         # Editor de imágenes
│   │   └── metadata-editor.js      # Editor de metadatos
│   ├── services/
│   │   ├── spm-adapter.js          # Adaptador para SPM
│   │   └── version-manager.js      # Gestor de versiones
│   ├── config/
│   │   └── recm-config.js          # Configuración del módulo
│   └── index.js                    # Punto de entrada principal
├── tests/                          # Pruebas unitarias
├── examples/                       # Ejemplos de uso
├── package.json                    # Dependencias y scripts
└── README.md                       # Documentación
```

## Requisitos

### Software Requerido
- Node.js v14 o superior
- FFmpeg instalado en el sistema
- FFprobe (incluido con FFmpeg)

### Hardware Recomendado
- CPU: 6 núcleos o más (Ryzen 2600 compatible)
- RAM: 16GB mínimo (8GB usados durante procesamiento)
- Disco: Espacio suficiente para archivos temporales

## Instalación

```bash
cd RECM
npm install
```

## Configuración

El módulo se configura a través del archivo `src/config/recm-config.js`. Las variables de entorno pueden ser utilizadas para sobrescribir la configuración por defecto:

```env
# Configuración general
RECM_DEBUG=true
RECM_LOG_LEVEL=debug

# Configuración de FFmpeg
FFMPEG_PATH=/ruta/a/ffmpeg
FFPROBE_PATH=/ruta/a/ffprobe
```

## Uso

### Inicialización del módulo

```javascript
const { RECMModule } = require('./src');

const recm = new RECMModule();
await recm.initialize({
  // Configuración personalizada
});
```

### Edición de Video

```javascript
// Recortar un video
const trimResult = await recm.getVideoEditor().trimVideo(
  'video-001', 
  10,  // inicio en segundos
  25   // fin en segundos
);

// Concatenar videos
const concatResult = await recm.getVideoEditor().concatenateVideos([
  'video-001',
  'video-002',
  'video-003'
]);

// Aplicar transición
const transitionResult = await recm.getVideoEditor().applyTransition(
  'video-001',
  'video-002',
  'fade',
  2  // duración de la transición en segundos
);
```

### Edición de Audio

```javascript
// Ajustar volumen
const volumeResult = await recm.getAudioEditor().adjustVolume(
  'audio-001',
  1.5  // 150% del volumen original
);

// Mezclar audios
const mixResult = await recm.getAudioEditor().mixAudios([
  'audio-001',
  'audio-002'
]);

// Aplicar efecto
const effectResult = await recm.getAudioEditor().applyEffect(
  'audio-001',
  'echo'
);
```

### Edición de Imágenes

```javascript
// Recortar imagen
const cropResult = await recm.getImageEditor().cropImage(
  'image-001',
  {
    x: 100,
    y: 50,
    width: 800,
    height: 600
  }
);

// Redimensionar imagen
const resizeResult = await recm.getImageEditor().resizeImage(
  'image-001',
  1920,  // nuevo ancho
  1080   // nuevo alto
);

// Aplicar filtro
const filterResult = await recm.getImageEditor().applyFilter(
  'image-001',
  'grayscale'
);
```

### Edición de Metadatos

```javascript
// Actualizar metadatos
const metadataResult = await recm.getMetadataEditor().updateMetadata(
  'scene-001',
  {
    title: 'Escena Actualizada',
    description: 'Descripción mejorada de la escena'
  }
);

// Reorganizar escenas
const reorderResult = await recm.getMetadataEditor().reorderScenes(
  'chapter-01',
  ['scene-003', 'scene-001', 'scene-002']  // nuevo orden
);

// Actualizar descripción de entidad
const entityResult = await recm.getMetadataEditor().updateEntityDescription(
  'character-001',
  'Descripción actualizada del personaje'
);
```

### Gestión de Versiones

```javascript
// Obtener historial de versiones
const historyResult = await recm.getVersionManager().getVersionHistory(
  'video-001'
);

// Restaurar versión
const restoreResult = await recm.getVersionManager().restoreVersion(
  'video-001',
  'version-001'
);
```

## Integración con SPM

El módulo RECM se integra completamente con el Sistema de Persistencia de Memoria (SPM):

- **Consulta de datos**: Obtiene elementos multimedia directamente de SPM
- **Actualización**: Guarda cambios siguiendo la estructura de SPM
- **Versionado**: Mantiene historial de versiones compatible con SPM
- **Metadatos**: Sincroniza automáticamente los metadatos actualizados

## Optimizaciones para Hardware Limitado

### Uso de Recursos
- **RAM Máximo**: 8GB durante procesamiento
- **CPU**: Uso eficiente de 6 núcleos
- **Procesamiento por Lotes**: Evita sobrecarga de memoria
- **Compresión Inteligente**: Balance calidad/tamaño

### Configuración Recomendada para Ryzen 2600 + 16GB RAM
```javascript
{
  videoEditor: {
    threads: 4, // Dejar 2 núcleos libres
  },
  audioEditor: {
    threads: 2
  },
  imageEditor: {
    maxConcurrentOperations: 5
  },
  optimization: {
    lowMemoryMode: true,
    useHardwareAcceleration: false
  }
}
```

## Dependencias

- `fluent-ffmpeg`: Para procesamiento de video y audio con FFmpeg
- `fs-extra`: Para operaciones de sistema de archivos avanzadas
- `uuid`: Para generación de identificadores únicos

## Desarrollo

```bash
# Ejecutar en modo desarrollo
npm run dev

# Ejecutar pruebas
npm test

# Ejecutar ejemplo
npm run example
```

## Arquitectura Modular

El RECM sigue una arquitectura estrictamente modular donde cada tipo de edición tiene su propio editor especializado:

1. **VideoEditor**: Todas las operaciones relacionadas con video
2. **AudioEditor**: Todas las operaciones relacionadas con audio
3. **ImageEditor**: Todas las operaciones relacionadas con imágenes
4. **MetadataEditor**: Todas las operaciones relacionadas con metadatos
5. **VersionManager**: Gestión de versiones para todos los elementos
6. **SPMAdapter**: Comunicación con el Sistema de Persistencia de Memoria

Esta separación permite:
- Mantenimiento más fácil de cada componente
- Extensibilidad para agregar nuevos tipos de edición
- Pruebas unitarias más específicas
- Reutilización de componentes en otros módulos

## Licencia

MIT