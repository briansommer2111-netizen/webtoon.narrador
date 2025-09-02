# OrC - Orquestador Central

OrC (Orquestador Central) es el módulo que coordina todos los componentes del sistema Webtoon Narrador y proporciona una interfaz de usuario tipo IDE para la creación de webtoons narrados.

## Descripción

OrC actúa como el cerebro del sistema, coordinando la interacción entre todos los módulos:
- **TSPM**: Telecomunicación al Sistema de Persistencia de Memoria
- **GCM**: Gestor de Contenido Multimedia
- **REyG**: Reconocimiento de Entidades y Guionizado
- **EMV**: Ensamblador de Videos
- **RECM**: Reensamblador y Editor de Contenido Multimedia

## Características

### Interfaz de Usuario
- Diseño tipo IDE similar a VS Code/Cursor/Qoder
- Panel de explorador de proyectos
- Editor de texto con Monaco Editor
- Panel de chatbot integrado con Mistral 7B
- Sistema de pestañas para múltiples archivos
- Barra de actividad con acceso rápido a funcionalidades

### Coordinación de Módulos
- Gestión centralizada de flujos de trabajo
- Orquestación de procesos entre módulos
- Manejo de errores y recuperación
- Monitoreo de estado de procesos
- Validación de entrada robusta
- Mecanismos de reintentos con backoff exponencial

### Chatbot Integrado
- Integración con LMStudio y Mistral 7B
- Asistente para creación de contenido
- Ayuda contextual para usuarios
- Procesamiento de comandos naturales
- Gestión de contexto de conversación
- Manejo de errores mejorado

## Arquitectura

```
OrC (Electron App)
├── Core Components
│   ├── ModuleCoordinator
│   ├── WorkflowManager
│   └── UIController
├── Adapters
│   ├── TSPMAdapter
│   ├── GCMAdapter
│   ├── REyGAdapter
│   ├── EMVAdapter
│   └── RECMAdapter
├── Chatbot
│   ├── LMStudioClient
│   ├── CommandParser
│   ├── ContextManager
│   └── ResponseGenerator
└── UI
    ├── React Components
    ├── Monaco Editor
    └── Electron Integration
```

## Mejoras Recientes

### Robustez del Sistema
- **Manejo de Errores Mejorado**: Todos los componentes ahora tienen manejo de errores específico y mensajes descriptivos
- **Validación de Entrada**: Validación estricta de todos los parámetros de entrada
- **Mecanismos de Reintento**: Implementación de reintentos con backoff exponencial para operaciones críticas
- **Gestión de Recursos**: Inicialización y cierre seguro de todos los componentes

### Seguridad
- **Validación de Entrada**: Prevención de inyecciones y validación de tipos
- **Manejo Seguro de Datos**: Protección contra datos inválidos y maliciosos

### Rendimiento
- **Caché Inteligente**: Implementación de caché en TSPMAdapter con tiempos de expiración configurables
- **Optimización de Recursos**: Mejor gestión de conexiones y recursos del sistema

### Mantenibilidad
- **Documentación Mejorada**: JSDoc completo para todos los métodos públicos
- **Código Limpio**: Nombres descriptivos y estructura consistente
- **Modularidad**: Separación clara de responsabilidades

## Instalación

```bash
cd packages/orc
npm install
```

## Uso

### Desarrollo

```bash
cd packages/orc
npm run dev
```

### Producción

```bash
cd packages/orc
npm start
```

## Configuración

OrC se puede configurar mediante variables de entorno o el archivo de configuración `src/config/orc-config.js`.

### Variables de Entorno

```env
# Configuración del servidor
ORC_PORT=3000
ORC_HOST=localhost

# Configuración de TSPM
ORC_TSPM_CACHE_ENABLED=true
ORC_TSPM_LOGGING_ENABLED=true
ORC_TSPM_SPM_PATH=../spm

# Configuración del chatbot
ORC_LMSTUDIO_BASE_URL=http://localhost:1234
ORC_LMSTUDIO_MODEL=mistral-7b-instruct

# Configuración de recursos
ORC_MAX_CONCURRENT=4
```

## API

### IPC Handlers

- `orc-initialize`: Inicializa el módulo OrC
- `orc-create-project`: Crea un nuevo proyecto
- `orc-process-text`: Procesa texto para extracción de entidades
- `orc-get-projects`: Obtiene lista de proyectos
- `orc-get-project`: Obtiene detalles de un proyecto
- `orc-chatbot-message`: Envía mensaje al chatbot

## Desarrollo

### Estructura del Proyecto

```
src/
├── adapters/          # Adaptadores para comunicación con módulos
├── chatbot/           # Componentes del chatbot
├── config/            # Configuración del módulo
├── core/              # Componentes centrales
├── monitoring/        # Componentes de monitoreo
└── ui/                # Componentes de interfaz de usuario
```

### Componentes UI

- **App.js**: Componente principal
- **ProjectExplorer.js**: Explorador de proyectos
- **ChatBotPanel.js**: Panel del chatbot
- **DashboardView.js**: Vista del dashboard
- **ProjectView.js**: Vista detallada de proyectos
- **TextEditor.js**: Editor de texto con Monaco

## Requisitos

- Node.js >= 14.0.0
- npm >= 6.0.0
- LMStudio con Mistral 7B (para chatbot)
- FFmpeg (para procesamiento de video/audio)

## Integración con Módulos

OrC se integra con todos los módulos del sistema a través de adaptadores que utilizan TSPM como punto central de comunicación.

## Contribución

Por favor, consulta el [CONTRIBUTING.md](../../CONTRIBUTING.md) del proyecto principal para más detalles.

## Licencia

MIT