# Guía de Contribución

¡Gracias por tu interés en contribuir al Sistema de Persistencia de Memoria (SPM)! Esta guía te ayudará a entender cómo puedes contribuir al proyecto.

## Código de Conducta

Al participar en este proyecto, se espera que sigas nuestro [Código de Conducta](CODE_OF_CONDUCT.md) para mantener una comunidad respetuosa y acogedora.

## Cómo Contribuir

### Reportar Errores

Si encuentras un error, por favor crea un issue en GitHub con la siguiente información:
- Una descripción clara y concisa del error
- Pasos para reproducir el error
- Comportamiento esperado vs. comportamiento actual
- Capturas de pantalla si es relevante
- Tu entorno (SO, versión de Node.js, etc.)

### Sugerir Mejoras

Si tienes una idea para mejorar el SPM, por favor:
1. Busca en los issues existentes para ver si ya ha sido sugerido
2. Si no existe, crea un nuevo issue describiendo tu propuesta
3. Explica claramente el problema que resuelve y cómo tu solución lo aborda

### Contribuir con Código

#### Configuración del Entorno de Desarrollo

1. Clona el repositorio:
   ```bash
   git clone <url-del-repositorio>
   cd SPM
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Ejecuta las pruebas para asegurarte de que todo funciona:
   ```bash
   npm test
   ```

#### Flujo de Trabajo

1. Crea una rama para tu funcionalidad o corrección:
   ```bash
   git checkout -b feature/nueva-funcionalidad
   ```

2. Realiza tus cambios siguiendo las guías de estilo del proyecto

3. Añade pruebas para tu código nuevo o modificado

4. Asegúrate de que todas las pruebas pasan:
   ```bash
   npm test
   ```

5. Documenta tus cambios en los archivos relevantes

6. Haz commit de tus cambios siguiendo las convenciones de commits:
   ```bash
   git commit -m "feat: descripción de la funcionalidad"
   ```

7. Envía tu rama:
   ```bash
   git push origin feature/nueva-funcionalidad
   ```

8. Crea un Pull Request en GitHub

### Convenciones de Commits

Seguimos el estándar de Conventional Commits. Los tipos de commits incluyen:
- `feat`: Una nueva funcionalidad
- `fix`: Una corrección de error
- `docs`: Cambios en la documentación
- `style`: Cambios que no afectan el significado del código (espacios en blanco, formato, etc.)
- `refactor`: Cambios en el código que no corrigen errores ni añaden funcionalidades
- `test`: Adición o corrección de pruebas
- `chore`: Cambios en el proceso de construcción o herramientas auxiliares

### Estilo de Código

- Seguimos el estilo de código definido por ESLint
- Usa 2 espacios para la indentación
- Usa comillas simples para strings
- Prefiere const sobre let, y let sobre var
- Usa async/await en lugar de callbacks cuando sea posible

Para verificar el estilo de código:
```bash
npm run lint
```

### Pruebas

- Todas las nuevas funcionalidades deben incluir pruebas unitarias
- Las pruebas deben cubrir al menos el 80% del código nuevo
- Las pruebas deben pasar en todos los entornos soportados

Para ejecutar las pruebas:
```bash
npm test
```

### Documentación

- Todos los cambios en la API deben estar documentados
- Las nuevas funcionalidades deben incluir ejemplos de uso
- La documentación debe mantenerse actualizada con los cambios en el código

## Estructura del Proyecto

```
SPM/
├── src/
│   ├── config/          # Configuración de la aplicación
│   ├── modules/         # Módulos principales
│   │   ├── chronological-database/  # Submódulo de base de datos
│   │   ├── multimedia-storage/      # Submódulo de almacenamiento
│   │   └── business-logic/          # Submódulo de lógica de negocio
│   └── utils/           # Utilidades generales
├── tests/               # Pruebas unitarias e integración
├── docs/                # Documentación
├── examples/            # Ejemplos de uso
└── media/               # Archivos multimedia (no versionado)
```

## Proceso de Revisión

1. Todos los PR requieren revisión por al menos un mantenedor
2. Las pruebas deben pasar en todos los entornos
3. El código debe seguir las guías de estilo
4. La documentación debe estar actualizada
5. Los cambios deben ser retrocompatibles cuando sea posible

## Preguntas

Si tienes alguna pregunta sobre cómo contribuir, no dudes en crear un issue o contactar a los mantenedores del proyecto.