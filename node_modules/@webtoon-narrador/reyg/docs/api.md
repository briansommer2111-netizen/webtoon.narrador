# REyG Module API Documentation

## Overview

The REyG (Reconocimiento de Entidades y Guionizado) module is a hybrid natural language processing system that combines local NLP libraries with local LLM processing to extract entities and segment scenes from narrative texts.

## Installation

```bash
npm install
```

## Main Module

### REyGModule

The main entry point for the REyG module.

#### Constructor

```javascript
const { REyGModule } = require('./src/index');
const reyg = new REyGModule(spmModule);
```

**Parameters:**
- `spmModule`: Instance of the SPM (Sistema de Persistencia de Memoria) module for data persistence

#### Methods

##### initialize()

Initializes the REyG module and all its components.

```javascript
await reyg.initialize();
```

**Returns:** Promise that resolves to `true` if initialization is successful.

##### processText(projectId, text)

Processes a complete text for entity extraction and scene segmentation.

```javascript
const results = await reyg.processText('project-123', 'Your narrative text here...');
```

**Parameters:**
- `projectId`: String ID of the project in SPM
- `text`: String containing the narrative text to process

**Returns:** Promise that resolves to an object containing:
- `entities`: Array of extracted entities
- `scenes`: Array of segmented scenes
- `narrativeAnalysis`: Object with narrative analysis results

##### extractEntities(projectId, text)

Processes only entity extraction from text.

```javascript
const entities = await reyg.extractEntities('project-123', 'Your narrative text here...');
```

**Parameters:**
- `projectId`: String ID of the project in SPM
- `text`: String containing the narrative text to process

**Returns:** Promise that resolves to an array of extracted entities.

##### segmentScenes(projectId, text)

Processes only scene segmentation from text.

```javascript
const scenes = await reyg.segmentScenes('project-123', 'Your narrative text here...');
```

**Parameters:**
- `projectId`: String ID of the project in SPM
- `text`: String containing the narrative text to process

**Returns:** Promise that resolves to an array of segmented scenes.

## Core Components

### TextProcessor

Handles basic text preprocessing and linguistic analysis.

#### Methods

- `preprocess(text)`: Normalizes text and performs basic segmentation
- `linguisticAnalysis(text)`: Performs basic POS tagging and morphological analysis

### EntityExtractor

Extracts entities from preprocessed text using rule-based approaches.

#### Methods

- `extractEntities(preprocessedText, projectContext)`: Extracts entities with rules and context enrichment

### SceneSegmenter

Segments text into scenes based on narrative change indicators.

#### Methods

- `segmentScenes(preprocessedText, entities)`: Segments text into scenes

### NarrativeAnalyzer

Performs deep narrative analysis including entity relations and structure analysis.

#### Methods

- `analyze(preprocessedText, entities, scenes)`: Analyzes narrative structure and relationships

## ML Integration Components

### LocalNLPProcessor

Integrates with local NLP libraries (natural, compromise).

#### Methods

- `process(text)`: Processes text with local NLP libraries

### LLMConnector

Connects to local LLM via LMStudio API.

#### Methods

- `chatCompletion(messages, options)`: Sends chat completion requests to LLM
- `enrichEntities(entities, context)`: Enriches entities using LLM
- `segmentScenes(text, existingScenes)`: Improves scene segmentation with LLM
- `analyzeNarrative(narrativeData)`: Performs deep narrative analysis with LLM

### HybridProcessor

Orchestrates the combination of local NLP and LLM processing.

#### Methods

- `enrich(preprocessedText, entities, scenes, narrativeAnalysis)`: Enriches results using hybrid approach
- `extractEntities(preprocessedText, projectContext)`: Hybrid entity extraction
- `segmentScenes(preprocessedText, entities)`: Hybrid scene segmentation

## Services

### SPMAdapter

Handles integration with the Sistema de Persistencia de Memoria.

#### Methods

- `getProjectContext(projectId)`: Retrieves project context from SPM
- `validateAndSync(projectId, results)`: Validates and syncs results with SPM
- `saveResults(projectId, results)`: Saves results to SPM

### OutputFormatter

Formats output in various formats.

#### Methods

- `format(results, format)`: Formats results in specified format (json, xml, csv)
- `formatForConsole(results)`: Formats results for console display
- `formatAsFlatObject(results)`: Formats results as flat object

## Rules

### EntityRules

Defines validation and enhancement rules for entity extraction.

### SceneRules

Defines validation and analysis rules for scene segmentation.

### ValidationRules

Defines comprehensive validation rules for the module.

## Utilities

### TextHelpers

Provides various text processing utilities.

### ValidationUtils

Provides validation utilities for entities, scenes, and results.

### FormattingUtils

Provides formatting utilities for various data types.

## Configuration

The module can be configured through environment variables:

- `LMSTUDIO_URL`: Base URL for LMStudio API (default: http://localhost:1234)
- `LMSTUDIO_MODEL`: Default model for LMStudio (default: mistral-7b-instruct)
- `LMSTUDIO_TIMEOUT`: Timeout for LLM requests (default: 30000ms)
- `USE_NATURAL`: Whether to use natural library (default: true)
- `USE_COMPROMISE`: Whether to use compromise library (default: true)
- `ENABLE_ENTITY_CACHE`: Whether to enable entity caching (default: true)

## Error Handling

All methods throw errors that should be handled appropriately by the calling code. Common error types include:

- `Error`: General errors
- `TypeError`: Type-related errors
- `ReferenceError`: Missing references