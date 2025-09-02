# Guía de Inicio Rápido

## Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- Node.js >= 14.0.0
- npm >= 6.0.0
- FFmpeg (para procesamiento de video/audio)
- Git

## Instalación

1. Clona el repositorio:
```bash
git clone https://github.com/tu-organización/webtoon-narrador.git
cd webtoon-narrador
```

2. Instala las dependencias:
```bash
npm install
```

3. Configura el entorno:
```bash
npm run bootstrap
```

## Estructura del Proyecto

```
webtoon-narrador/
├── packages/
│   ├── tspm/          # Telecomunicación al SPM
│   ├── gcm/           # Gestor de Contenido Multimedia
│   ├── reyg/          # Reconocimiento de Entidades y Guionizado
│   ├── emv/           # Ensamblador de Videos
│   ├── recm/          # Reensamblador y Editor de Contenido Multimedia
│   ├── orc/           # Orquestador
│   └── spm/           # Sistema de Persistencia de Memoria
├── docs/              # Documentación
└── README.md          # Documentación principal
```

## Ejecutar Módulos Individualmente

### TSPM
```bash
cd packages/tspm
npm start
# o para ver ejemplos
npm run example
```

### GCM
```bash
cd packages/gcm
npm start
# o para ver ejemplos
npm run example
```

### REyG
```bash
cd packages/reyg
npm start
# o para ver ejemplos
npm run example
```

### EMV
```bash
cd packages/emv
npm start
# o para ver ejemplos
npm run example
```

### RECM
```bash
cd packages/recm
npm start
# o para ver ejemplos
npm run example
```

## Usar el Orquestador (OrC)

El OrC es la forma recomendada de usar el sistema completo:

```bash
cd packages/orc
npm start
```

Esto iniciará la aplicación Electron con la interfaz de usuario.

## Ejecutar Pruebas

Para ejecutar pruebas en todos los módulos:
```bash
npm test
```

Para ejecutar pruebas en un módulo específico:
```bash
cd packages/nombre-del-modulo
npm test
```

## Configuración

### Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto:

```env
# Configuración de Google Drive (para GCM)
GOOGLE_DRIVE_CLIENT_ID=tu-client-id
GOOGLE_DRIVE_CLIENT_SECRET=tu-client-secret
GOOGLE_DRIVE_REDIRECT_URI=tu-redirect-uri

# Configuración de FFmpeg (para EMV)
FFMPEG_PATH=/ruta/a/ffmpeg

# Configuración del SPM
SPM_STORAGE_PATH=/ruta/de/almacenamiento
```

### Configuración por Módulo

Cada módulo tiene su propio archivo de configuración en `src/config/`.

## Ejemplos Prácticos

### Crear un Proyecto Simple

1. Inicia el OrC:
```bash
cd packages/orc
npm start
```

2. Usa la interfaz para crear un nuevo proyecto

3. Añade contenido usando el GCM

4. Procesa entidades con REyG

5. Genera videos con EMV

6. Edita el contenido con RECM

### Usar TSPM como Librería

```javascript
const { TSPM } = require('@webtoon-narrador/tspm');

async function ejemplo() {
  // Crear instancia
  const tspm = new TSPM();
  
  // Inicializar
  await tspm.initialize();
  
  // Crear un elemento
  const nuevoElemento = await tspm.createElement({
    type: 'proyecto',
    nombre: 'Mi Nuevo Proyecto',
    descripcion: 'Un proyecto de ejemplo'
  });
  
  console.log('Elemento creado:', nuevoElemento);
  
  // Cerrar conexión
  await tspm.close();
}

ejemplo().catch(console.error);
```

## Solución de Problemas

### Problemas Comunes

1. **"No se encuentra el módulo"**: Ejecuta `npm run bootstrap` para vincular correctamente los paquetes

2. **Errores de FFmpeg**: Asegúrate de que FFmpeg está instalado y accesible en el PATH

3. **Problemas de permisos**: Verifica que tienes permisos de escritura en los directorios de almacenamiento

### Obtener Ayuda

- Revisa la documentación en `docs/`
- Consulta los ejemplos en cada módulo
- Abre un issue en GitHub si encuentras un bug

## Próximos Pasos

1. Explora la [documentación de la arquitectura](../architecture/overview.md)
2. Revisa la [API de TSPM](../api/tspm.md)
3. Examina los ejemplos en cada módulo
4. Contribuye al proyecto siguiendo nuestra [guía de contribución](../../CONTRIBUTING.md)