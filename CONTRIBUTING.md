# Guía de Contribución

¡Gracias por tu interés en contribuir al proyecto Webtoon Narrador! Esta guía te ayudará a entender cómo puedes contribuir de la mejor manera.

## Código de Conducta

Al participar en este proyecto, se espera que sigas nuestro [Código de Conducta](packages/spm/CODE_OF_CONDUCT.md).

## Cómo Contribuir

### Reportar Bugs

- Usa el sistema de issues de GitHub
- Describe el problema de forma clara y concisa
- Incluye pasos para reproducir el problema
- Proporciona información sobre tu entorno (SO, versión de Node.js, etc.)

### Sugerir Mejoras

- Abre un issue describiendo la mejora
- Explica por qué sería beneficiosa para el proyecto
- Si es posible, proporciona ejemplos de cómo se implementaría

### Contribuir con Código

1. Haz un fork del repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Realiza tus cambios
4. Asegúrate de que las pruebas pasan
5. Haz commit de tus cambios (`git commit -am 'Añade nueva funcionalidad'`)
6. Haz push a la rama (`git push origin feature/nueva-funcionalidad`)
7. Crea un nuevo Pull Request

## Estilo de Código

- Seguimos el estilo de código estándar de JavaScript
- Usa 2 espacios para indentación
- Nombres de variables y funciones en camelCase
- Comenta tu código cuando sea necesario
- Escribe pruebas para nuevas funcionalidades

## Pruebas

- Todas las nuevas funcionalidades deben incluir pruebas
- Asegúrate de que todas las pruebas pasan antes de enviar un PR
- Usa `npm test` para ejecutar las pruebas

## Estructura del Proyecto

El proyecto sigue una arquitectura de monorepo con los siguientes módulos:

- `/packages/tspm` - Telecomunicación al Sistema de Persistencia de Memoria
- `/packages/gcm` - Gestor de Contenido Multimedia
- `/packages/reyg` - Reconocimiento de Entidades y Guionizado
- `/packages/emv` - Ensamblador de Videos
- `/packages/recm` - Reensamblador y Editor de Contenido Multimedia
- `/packages/orc` - Orquestador
- `/packages/spm` - Sistema de Persistencia de Memoria

## Proceso de Revisión

Todos los PR son revisados por al menos un mantenedor del proyecto. Puede que se soliciten cambios antes de la aceptación.