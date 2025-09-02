# Arquitectura del Módulo OrC

## Descripción

El módulo OrC (Orquestador Central) actúa como el coordinador central del sistema Webtoon Narrador, proporcionando una interfaz de usuario tipo IDE y orquestando el flujo de trabajo entre todos los demás módulos.

## Diagrama de Arquitectura

```mermaid
graph TD
    A[Interfaz de Usuario] --> B[OrC Module]
    B --> C[Gestor de Flujo de Trabajo]
    B --> D[Controlador de UI]
    B --> E[Coordinador de Módulos]
    B --> F[Monitoreo y Métricas]
    
    E --> G[Adaptador SPM]
    E --> H[Adaptador REyG]
    E --> I[Adaptador GCM]
    E --> J[Adaptador EmV]
    E --> K[Adaptador RECM]
    E --> L[Adaptador TSPM]
    
    G --> M[TSPM Module]
    H --> M
    I --> M
    J --> M
    K --> M
    L --> M
    
    M --> N[SPM Module]
    N --> O[(Base de Datos)]
```

## Componentes Principales

### 1. Gestor de Flujo de Trabajo
- Coordina la ejecución del flujo entre módulos
- Gestiona el ciclo de vida del proyecto
- Maneja dependencias entre pasos de procesamiento
- Implementa mecanismos de recuperación de errores

### 2. Controlador de Interfaz de Usuario
- Gestiona el estado de la interfaz de usuario
- Maneja interacciones del usuario y validación de entrada
- Proporciona retroalimentación en tiempo real del estado de procesamiento
- Implementa principios de diseño responsivo

### 3. Coordinador de Módulos
- Proporciona interfaz unificada a todos los demás módulos
- Gestiona inicialización y cierre de módulos
- Maneja el flujo de datos entre módulos
- Implementa manejo de errores específico por módulo

### 4. Chatbot
- Gestiona la comunicación con la API de LMStudio
- Maneja procesamiento de lenguaje natural y análisis de comandos
- Mantiene contexto de conversación e historial
- Se integra con adaptadores de módulos para ejecución de comandos

## Adaptadores de Módulos

Cada adaptador proporciona una interfaz simplificada a su respectivo módulo. Todos los adaptadores utilizan TSPM como capa de comunicación para garantizar consistencia:

### Adaptador SPM
- Creación y gestión de proyectos
- Recuperación y almacenamiento de datos
- Operaciones de control de versiones
- Utiliza TSPM para todas las comunicaciones con SPM

### Adaptador REyG
- Procesamiento de texto y extracción de entidades
- Segmentación de escenas
- Análisis narrativo
- Interfaz estandarizada al módulo REyG

### Adaptador GCM
- Solicitudes de generación de contenido
- Gestión de archivos multimedia
- Integración con servicios externos
- Utiliza TSPM para comunicaciones con SPM

### Adaptador EmV
- Procesamiento y ensamblaje de videos
- Mejora de imágenes
- Conversión de formatos multimedia
- Utiliza TSPM para comunicaciones con SPM

### Adaptador RECM
- Operaciones de edición de contenido
- Gestión de versiones
- Actualizaciones de metadatos
- Actualizado para usar TSPM en lugar de integración directa con SPM

### Adaptador TSPM
- Comunicación centralizada con SPM
- Optimización de caché y rendimiento
- Manejo de errores y registro
- Proporciona interfaz unificada para todas las operaciones de SPM

## Arquitectura de la Interfaz de Usuario

La interfaz de usuario del módulo OrC presenta una experiencia tipo IDE similar a VS Code, Cursor o Qoder, con una barra lateral, área de contenido principal e integración de chatbot.

### Jerarquía de Componentes
```
App
├── TitleBar
├── ActivityBar
├── Sidebar
│   ├── ProjectExplorer
│   ├── ModuleNavigator
│   └── ChatBotPanel
├── MainContent
│   ├── ProjectDashboard
│   │   ├── ProjectList
│   │   ├── ProjectCreationForm
│   │   └── ProjectSummary
│   ├── TextProcessor
│   │   ├── TextInput
│   │   ├── EntityViewer
│   │   └── SceneViewer
│   ├── ContentGenerator
│   │   ├── PromptGenerator
│   │   ├── MediaGallery
│   │   └── GenerationStatus
│   ├── VideoAssembler
│   │   ├── SceneProcessor
│   │   └── ChapterAssembler
│   └── ContentEditor
│       ├── VideoEditor
│       ├── AudioEditor
│       ├── ImageEditor
│       └── MetadataEditor
├── StatusBar
└── ChatBot
    ├── ChatHistory
    ├── MessageInput
    └── Mistral7BIntegration
```

### Gestión de Estado
- Estado global para datos de proyecto y preferencias de usuario
- Estado local para componentes de UI y formularios
- Actualizaciones en tiempo real para el estado de procesamiento
- Gestión de estado de error
- Historial de chat y contexto de conversación

### Características tipo IDE
- Interfaz con pestañas
- Paneles redimensionables
- Atajos de teclado
- Paleta de comandos
- Terminal/intérprete integrado
- Explorador de archivos para activos del proyecto
- Soporte de temas (modos claro/oscuro)

### Chatbot Integrado con Mistral 7B
- Integración directa con el modelo Mistral 7B Instruct local a través de LMStudio
- Respuestas conscientes del contexto basadas en el estado actual del proyecto
- Capacidad de ejecutar comandos mediante lenguaje natural
- Persistencia del historial de conversación
- Generación y explicación de fragmentos de código
- Recomendaciones y sugerencias específicas del proyecto

## Monitoreo y Métricas

### Métricas de Rendimiento
- Tiempo de procesamiento por módulo
- Monitoreo de uso de memoria
- Tiempos de respuesta de la API
- Tasas de error y estadísticas de recuperación

### Registro
- Registro estructurado para todas las operaciones
- Seguimiento y reporte de errores
- Pista de auditoría para acciones del usuario
- Información de depuración para solución de problemas

## Patrones de Diseño Utilizados

1. **Patrón de Módulo**: Cada componente se implementa como un módulo independiente con responsabilidades bien definidas.
2. **Patrón Adaptador**: Se utiliza para integrar todos los módulos existentes con una interfaz consistente.
3. **Patrón Observador**: Para la gestión de eventos y actualizaciones en tiempo real en la UI.
4. **Patrón Singleton**: Para servicios compartidos como el gestor de configuración y el registrador.
5. **Patrón Fachada**: El coordinador de módulos actúa como una fachada para simplificar la interacción con múltiples módulos.