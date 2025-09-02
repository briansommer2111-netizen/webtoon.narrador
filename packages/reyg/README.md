# REyG - Reconocimiento de Entidades y Guionizado

Módulo integrado para la extracción de entidades narrativas y guionizado de novelas utilizando una arquitectura híbrida que combina procesamiento lingüístico básico, reglas personalizadas y enriquecimiento con modelos de lenguaje locales.

## Descripción

El módulo REyG (Reconocimiento de Entidades y Guionizado) es un componente clave del sistema Webtoon Narrador que se encarga de:

1. **Extracción de Entidades**: Identificar personajes, lugares, objetos y conceptos abstractos en textos narrativos
2. **Caracterización**: Extraer atributos físicos, psicológicos y relaciones entre entidades
3. **Segmentación de Escenas**: Dividir el texto en unidades narrativas coherentes
4. **Generación de Guiones**: Estructurar el contenido en formato adecuado para producción audiovisual
5. **Análisis de Contexto**: Mantener coherencia narrativa y evolución temporal de elementos

## Arquitectura Híbrida

El módulo implementa una arquitectura por capas de procesamiento:

### Capa 1: Preprocesamiento Lingüístico Básico
- Tokenización y análisis morfológico con bibliotecas ligeras
- Identificación de estructura textual
- Detección de marcadores narrativos
- Normalización de texto

### Capa 2: Extracción Basada en Reglas
- Diccionarios temáticos personalizados
- Patrones lingüísticos para identificación
- Gramáticas contextuales básicas
- Sistema de puntuación de confianza

### Capa 3: Enriquecimiento con IA Local
- Modelos de lenguaje pequeños (Mistral 7B) vía LMStudio
- Análisis de contexto profundo
- Generación de descripciones ricas
- Detección de evolución temporal

### Capa 4: Validación y Consistencia
- Verificación cruzada con SPM
- Detección de inconsistencias
- Resolución de referencias
- Actualización inteligente

## Características Principales

- **Integración con SPM**: Sincronización completa con el Sistema de Persistencia de Memoria
- **Procesamiento Híbrido**: Combina eficiencia local con inteligencia contextual
- **Validación Robusta**: Múltiples capas de verificación de consistencia
- **Extensibilidad**: Arquitectura modular para fácil mantenimiento
- **Fallback Automático**: Sistemas de respaldo cuando IA no está disponible
- **Configuración Flexible**: Adaptable a diferentes entornos y recursos

## Tecnologías Utilizadas

- Node.js
- Bibliotecas NLP ligeras (natural, compromise)
- LMStudio con Mistral 7B Instruct
- Integración con SPM (Sistema de Persistencia de Memoria)

## Instalación

```bash
npm install
```

## Uso

```javascript
const { REyGModule } = require('./src/index');

const reyg = new REyGModule(spmModule);
await reyg.initialize();

const results = await reyg.processText(projectId, text);
```

## Documentación

- [API](docs/api.md)
- [Arquitectura](docs/architecture.md)
- [Guía de Uso](docs/usage.md)