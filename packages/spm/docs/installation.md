# Instalación y Configuración del SPM

## Requisitos del Sistema

Antes de instalar el SPM, asegúrese de tener instalados los siguientes componentes:

- Node.js versión 14 o superior
- npm (Node Package Manager) versión 6 o superior
- Espacio en disco suficiente para almacenar archivos multimedia
- Acceso de escritura al directorio de instalación

## Instalación

### 1. Clonar el Repositorio

```bash
git clone <url-del-repositorio>
cd SPM
```

### 2. Instalar Dependencias

```bash
npm install
```

Este comando instalará todas las dependencias necesarias del proyecto, incluyendo:

- `sqlite3`: Para la base de datos local
- `uuid`: Para la generación de identificadores únicos
- `fs-extra`: Para operaciones avanzadas con el sistema de archivos
- `jest`: Para pruebas unitarias
- `nodemon`: Para desarrollo con reinicio automático

### 3. Verificar la Instalación

```bash
npm run test
```

Este comando ejecutará las pruebas unitarias para asegurar que todos los componentes se han instalado correctamente.

## Configuración

### Variables de Entorno

El SPM puede configurarse mediante variables de entorno. Cree un archivo `.env` en el directorio raíz del proyecto con las siguientes variables:

```env
# Configuración de la base de datos
DB_PATH=./data/database.sqlite

# Configuración de almacenamiento
MEDIA_STORAGE_PATH=./media

# Configuración de registro
LOG_LEVEL=info

# Configuración de limpieza
CLEANUP_DAYS=7
```

### Configuración de la Base de Datos

Por defecto, el SPM utiliza SQLite como base de datos. La base de datos se creará automáticamente en la primera ejecución en la ruta especificada por `DB_PATH` o en `./data/database.sqlite` si no se especifica.

Para usar una base de datos diferente (PostgreSQL, MySQL, etc.), modifique el archivo `src/config/database.js` para usar el driver apropiado.

### Configuración de Almacenamiento

Los archivos multimedia se almacenan en una estructura de directorios organizada. Por defecto, se usa el directorio `./media`, pero puede cambiarse mediante la variable de entorno `MEDIA_STORAGE_PATH`.

La estructura de directorios es la siguiente:

```
media/
├── projects/
│   └── {project_id}/
│       ├── chapters/
│       │   └── {chapter_id}/
│       │       └── scenes/
│       │           └── {scene_id}/
│       │               ├── images/
│       │               ├── audio/
│       │               └── video/
│       ├── entities/
│       │   └── {entity_id}/
│       │       ├── images/
│       │       ├── audio/
│       │       └── video/
│       ├── images/
│       ├── audio/
│       └── video/
├── entities/
│   └── {entity_id}/
│       ├── images/
│       ├── audio/
│       └── video/
└── temporary/
    ├── images/
    ├── audio/
    └── video/
```

## Ejecución

### Modo de Desarrollo

Para ejecutar el SPM en modo de desarrollo con reinicio automático:

```bash
npm run dev
```

### Modo de Producción

Para ejecutar el SPM en modo de producción:

```bash
npm start
```

### Ejecutar Pruebas

Para ejecutar todas las pruebas unitarias:

```bash
npm test
```

Para ejecutar pruebas en modo watch (útil durante el desarrollo):

```bash
npm run test:watch
```

## Uso Básico

### Inicialización del Módulo

```javascript
const { SPMModule } = require('./src/index');

async function main() {
  const spm = new SPMModule();
  
  try {
    await spm.initialize();
    console.log('SPM initialized successfully');
    
    // Usar el módulo...
    
    await spm.shutdown();
  } catch (error) {
    console.error('Error:', error);
  }
}

main();
```

### Crear un Proyecto

```javascript
const businessModule = spm.getBusinessModule();

const projectData = {
  title: 'Mi Novela',
  author: 'Nombre del Autor',
  description: 'Descripción de la novela'
};

const project = await businessModule.createProject(projectData);
```

## Solución de Problemas

### Problemas Comunes

1. **Error al instalar dependencias**:
   - Asegúrese de tener una conexión a internet estable
   - Verifique que Node.js y npm estén correctamente instalados
   - Intente eliminar `node_modules` y `package-lock.json` y vuelva a ejecutar `npm install`

2. **Error al iniciar la base de datos**:
   - Verifique que tenga permisos de escritura en el directorio de la base de datos
   - Asegúrese de que la ruta de la base de datos sea accesible

3. **Error al guardar archivos multimedia**:
   - Verifique que tenga permisos de escritura en el directorio de almacenamiento
   - Asegúrese de que haya suficiente espacio en disco

### Registro y Depuración

El SPM registra información detallada sobre las operaciones en la consola. Para habilitar registros más detallados, configure la variable de entorno `LOG_LEVEL` a `debug`:

```env
LOG_LEVEL=debug
```

## Actualización

Para actualizar el SPM a la última versión:

1. Obtenga los últimos cambios del repositorio:
   ```bash
   git pull
   ```

2. Actualice las dependencias:
   ```bash
   npm install
   ```

3. Ejecute las pruebas para asegurar que todo funciona correctamente:
   ```bash
   npm test
   ```

## Personalización

### Agregar Nuevos Tipos de Entidades

Para agregar nuevos tipos de entidades, modifique la validación en el EntityManager y actualice la base de datos según sea necesario.

### Extender la Estructura de Almacenamiento

Para modificar la estructura de almacenamiento de archivos, edite el StorageOrganizer y asegúrese de mantener la compatibilidad con las operaciones existentes.

### Agregar Nuevos Servicios

Para agregar nuevos servicios, cree un nuevo archivo en `src/modules/business-logic/` y regístrelo en el BusinessLogicModule.