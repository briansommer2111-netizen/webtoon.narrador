# EmV - Ensamblador de Videos

## Descripción

El módulo EmV (Ensamblador de Videos) es un componente del sistema Webtoon Narrador que se encarga de convertir imágenes generadas en videos sincronizados con audio, y posteriormente ensamblar estos videos en capítulos completos. Está optimizado para funcionar en hardware limitado como un Ryzen 2600 con 16GB de RAM.

## Características Principales

### 1. Procesamiento de Escenas
- Convierte secuencias de imágenes en videos con duración específica
- Sincroniza automáticamente el audio con el video
- Mejora de calidad de imágenes usando IA ligera (opcional)

### 2. Ensamblaje de Capítulos
- Concatena videos de escenas en un capítulo completo
- Añade transiciones suaves entre escenas
- Mantiene coherencia narrativa y temporal

### 3. Optimización para Hardware Limitado
- Uso eficiente de recursos (máximo 8GB RAM)
- Procesamiento por lotes para evitar sobrecarga
- Configuración adaptable a diferentes especificaciones

## Arquitectura

```
EmV/
├── src/
│   ├── core/
│   │   └── video-assembler.js      # Ensamblador de videos principal
│   ├── services/
│   │   ├── spm-adapter.js          # Adaptador para SPM
│   │   ├── ffmpeg-processor.js     # Procesador de video con FFmpeg
│   │   └── image-enhancer.js       # Mejorador de imágenes (IA ligera)
│   ├── config/
│   │   └── emv-config.js           # Configuración del módulo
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
cd EmV
npm install
```

## Configuración

El módulo se configura a través del archivo `src/config/emv-config.js`. Las variables de entorno pueden ser utilizadas para sobrescribir la configuración por defecto:

```env
# Configuración de FFmpeg
FFMPEG_PATH=/ruta/a/ffmpeg
FFPROBE_PATH=/ruta/a/ffprobe
FFMPEG_THREADS=4

# Configuración de mejora de imágenes
IMAGE_ENHANCEMENT_ENABLED=false
```

## Uso

### Inicialización del módulo

```javascript
const { EmVModule } = require('./src');

const emv = new EmVModule();
await emv.initialize({
  enableImageEnhancement: false, // Deshabilitado para hardware limitado
  ffmpegConfig: {
    threads: 4
  }
});
```

### Procesar una escena

```javascript
const sceneResult = await emv.processScene('scene-001', {
  videoOptions: {
    duration: 30, // segundos
    width: 1920,
    height: 1080
  },
  audioOptions: {
    codec: 'aac',
    bitrate: '192k'
  }
});
```

### Crear video de capítulo

```javascript
const chapterResult = await emv.createChapterVideo(
  'chapter-01',
  ['scene-001', 'scene-002', 'scene-003'],
  {
    addTransitions: true,
    transitionOptions: {
      duration: 1,
      type: 'fade'
    }
  }
);
```

## Integración con SPM

El módulo EmV se integra completamente con el Sistema de Persistencia de Memoria (SPM):

- **Consulta de datos**: Obtiene imágenes y audio directamente de SPM
- **Almacenamiento**: Guarda videos generados siguiendo la estructura de SPM
- **Metadatos**: Mantiene coherencia con datos narrativos de SPM

## Optimizaciones para Hardware Limitado

### Uso de Recursos
- **RAM Máximo**: 8GB durante procesamiento
- **CPU**: Uso eficiente de 6 núcleos
- **Procesamiento por Lotes**: Evita sobrecarga de memoria
- **Compresión Inteligente**: Balance calidad/tamaño

### Configuración Recomendada para Ryzen 2600 + 16GB RAM
```javascript
{
  ffmpeg: {
    threads: 4, // Dejar 2 núcleos libres
  },
  processing: {
    parallelLimit: 3, // Máximo 3 escenas en paralelo
    batchSize: 5 // Lotes de 5 imágenes
  },
  optimization: {
    lowMemoryMode: true,
    useHardwareAcceleration: false
  }
}
```

## Dependencias

- `fluent-ffmpeg`: Para procesamiento de video con FFmpeg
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

## Licencia

MIT