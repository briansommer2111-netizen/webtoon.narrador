# Uso del Módulo OrC

## Requisitos Previos

Antes de usar el módulo OrC, asegúrate de tener instalados los siguientes componentes:

1. **Node.js** v14 o superior
2. **FFmpeg** instalado en el sistema
3. **LMStudio** con modelo Mistral 7B Instruct (para funcionalidad de chatbot)
4. Todos los demás módulos del sistema Webtoon Narrador

## Instalación

```bash
# Desde la raíz del proyecto monorepo
npx lerna bootstrap
```

## Configuración

El módulo OrC se puede configurar mediante variables de entorno o un archivo de configuración. Las opciones de configuración incluyen:

### Variables de Entorno

```bash
# Configuración del servidor
ORC_PORT=3000
ORC_HOST=localhost
ORC_CORS_ORIGIN=*
ORC_CORS_CREDENTIALS=true

# Configuración de TSPM
ORC_TSPM_CACHE_ENABLED=true
ORC_TSPM_LOGGING_ENABLED=true
ORC_TSPM_SPM_PATH=../spm

# Configuración del chatbot
ORC_LMSTUDIO_BASE_URL=http://localhost:1234
ORC_LMSTUDIO_MODEL=mistral-7b-instruct
ORC_LMSTUDIO_TIMEOUT=30000
ORC_CHATBOT_MAX_HISTORY=20

# Configuración de monitoreo
ORC_LOG_LEVEL=info
ORC_METRICS_COLLECT_INTERVAL=60000

# Configuración de módulos
ORC_REYG_TIMEOUT=30000
ORC_GCM_TIMEOUT=60000
ORC_EMV_TIMEOUT=120000
ORC_RECM_TIMEOUT=60000

# Configuración de recursos
ORC_TEMP_DIR=./temp
ORC_MAX_CONCURRENT=4
```

## Inicio Rápido

### Iniciar la Aplicación

```bash
# Desde el directorio packages/orc
npm start

# O en modo desarrollo
npm run dev
```

### Usar el Ejemplo Básico

```javascript
const { OrCModule } = require('@webtoon-narrador/orc');
const { getConfig } = require('@webtoon-narrador/orc/src/config/orc-config');

async function ejemplo() {
  // Obtener configuración
  const config = getConfig();
  
  // Crear instancia del módulo OrC
  const orc = new OrCModule();
  
  try {
    // Inicializar el módulo
    await orc.initialize(config);
    
    // Crear un proyecto
    const workflowManager = orc.getWorkflowManager();
    const project = await workflowManager.createProject({
      name: 'Mi Webtoon',
      description: 'Mi primera historia animada'
    });
    
    // Procesar texto
    await workflowManager.processText(
      project.id,
      'Érase una vez en una galaxia muy, muy lejana...'
    );
    
    // Iniciar la interfaz de usuario
    await orc.startUI();
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await orc.close();
  }
}

ejemplo();
```

## Uso de la Interfaz de Usuario

### Navegación

La interfaz de usuario sigue un diseño tipo IDE familiar:

1. **Barra de Actividad**: Acceso a diferentes vistas (Explorador, Búsqueda, Git, etc.)
2. **Barra Lateral**: Explorador de proyectos y navegación
3. **Área Principal**: Editor de contenido y vistas de proyecto
4. **Panel Inferior**: Salida, problemas y terminal
5. **Panel de Chatbot**: Asistente de IA integrado

### Crear un Nuevo Proyecto

1. Haz clic en el botón "+" en el Explorador de Proyectos
2. Ingresa un nombre y descripción para el proyecto
3. El proyecto aparecerá en la lista de proyectos

### Procesar Contenido Textual

1. Selecciona un proyecto del Explorador
2. Ingresa o pega tu historia en el editor de texto
3. Usa el chatbot para ejecutar comandos como "procesar texto" o "analizar entidades"

### Generar Contenido Multimedia

1. Asegúrate de que el texto haya sido procesado
2. Usa comandos del chatbot como "generar imágenes" o "crear audio"
3. Los medios generados aparecerán en la galería de medios

### Ensamblar Videos

1. Una vez generados los medios, usa comandos como "ensamblar video"
2. El video resultante se mostrará en la vista de proyecto

### Editar Contenido

1. Selecciona el contenido que deseas editar
2. Usa las herramientas de edición en la barra de herramientas
3. Los cambios se guardan automáticamente con control de versiones

## Uso del Chatbot

El chatbot integrado con Mistral 7B puede ayudarte con diversas tareas:

### Comandos Disponibles

- **Crear proyecto**: "Crea un nuevo proyecto llamado 'Aventuras Espaciales'"
- **Procesar texto**: "Procesa el texto de mi historia"
- **Generar contenido**: "Genera imágenes para las escenas"
- **Ensamblar video**: "Crea el video final"
- **Editar contenido**: "Corta el video en el minuto 2"
- **Listar proyectos**: "Muéstrame mis proyectos"
- **Estado del proyecto**: "¿Cuál es el estado de mi proyecto?"

### Ejemplos de Conversación

**Usuario**: "Hola, quiero crear un nuevo proyecto"

**Chatbot**: "¡Hola! Puedo ayudarte con eso. ¿Cómo te gustaría llamar a tu proyecto y cuál es su descripción?"

**Usuario**: "Proyecto: 'Viaje al Futuro', Descripción: 'Una historia sobre viajes en el tiempo'"

**Chatbot**: "¡Perfecto! He creado el proyecto 'Viaje al Futuro' con la descripción 'Una historia sobre viajes en el tiempo'. ¿Te gustaría procesar el texto ahora?"

## Integración con API

El módulo OrC también expone una API RESTful para integración programática:

### Ejemplo con cURL

```bash
# Crear un nuevo proyecto
curl -X POST http://localhost:3000/api/projects \
  -H "Content-Type: application/json" \
  -d '{"name": "Mi Proyecto", "description": "Descripción del proyecto"}'

# Procesar texto
curl -X POST http://localhost:3000/api/projects/123/process \
  -H "Content-Type: application/json" \
  -d '{"content": "Texto de la historia aquí..."}'

# Generar contenido
curl -X POST http://localhost:3000/api/projects/123/content

# Ensamblar video
curl -X POST http://localhost:3000/api/projects/123/videos/chapters
```

### Ejemplo con JavaScript

```javascript
// Crear un nuevo proyecto
const response = await fetch('http://localhost:3000/api/projects', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    name: 'Mi Proyecto',
    description: 'Descripción del proyecto'
  })
});

const project = await response.json();

// Procesar texto
await fetch(`http://localhost:3000/api/projects/${project.id}/process`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    content: 'Texto de la historia aquí...'
  })
});
```

## Solución de Problemas

### Problemas Comunes

1. **LMStudio no responde**: Asegúrate de que LMStudio esté ejecutándose y el modelo Mistral 7B esté cargado.

2. **Errores de FFmpeg**: Verifica que FFmpeg esté instalado y disponible en el PATH del sistema.

3. **Problemas de conexión con TSPM**: Confirma que el módulo SPM esté funcionando correctamente.

4. **Tiempo de espera agotado**: Ajusta los valores de timeout en la configuración para operaciones que toman más tiempo.

### Registro y Depuración

El módulo OrC genera registros detallados que pueden ayudar en la depuración:

```bash
# Ver registros en tiempo real
tail -f logs/orc.log

# Filtrar registros por nivel
grep "ERROR" logs/orc.log
```

## Personalización

### Temas

El módulo OrC soporta temas personalizados. Puedes crear tu propio tema modificando los archivos CSS en `src/ui/styles/`.

### Extensiones

La arquitectura modular permite la creación de extensiones para agregar funcionalidades adicionales.

### Configuración Avanzada

Para configuraciones avanzadas, puedes modificar directamente el archivo `src/config/orc-config.js` o proporcionar un objeto de configuración personalizado al inicializar el módulo.