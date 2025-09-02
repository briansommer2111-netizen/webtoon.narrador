# Webtoon Narrador

Sistema completo de creación de webtoons narrados

## Descripción

Webtoon Narrador es un sistema integral para la creación automatizada de webtoons con narración de voz. El sistema está dividido en módulos especializados que trabajan en conjunto para generar contenido multimedia completo.

## Arquitectura del Sistema

El sistema está compuesto por los siguientes módulos:

- **TSPM** (Telecomunicación al Sistema de Persistencia de Memoria): Módulo central de comunicación con el SPM
- **GCM** (Gestor de Contenido Multimedia): Maneja la generación de contenido multimedia
- **REyG** (Reconocimiento de Entidades y Guionizado): Extrae entidades y guioniza el contenido
- **EMV** (Ensamblador de Videos): Crea videos a partir de imágenes y audio
- **RECM** (Reensamblador y Editor de Contenido Multimedia): Permite la edición de contenido multimedia
- **OrC** (Orquestador): Coordina todos los módulos del sistema
- **SPM** (Sistema de Persistencia de Memoria): Sistema de almacenamiento de datos

## Requisitos del Sistema

- Node.js >= 14.0.0
- npm >= 6.0.0
- FFmpeg (para procesamiento de video/audio)
- 16GB RAM recomendado
- CPU de 6 núcleos recomendado

## Instalación

```bash
npm install
npm run bootstrap
```

## Uso

Cada módulo puede ser utilizado de forma independiente o a través del OrC (Orquestador) para una experiencia completa.

## Contribución

Por favor, lee [CONTRIBUTING.md](CONTRIBUTING.md) para más detalles sobre nuestro código de conducta y el proceso para enviarnos solicitudes de pull.

## Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.
