# SPM - Sistema de Persistencia de Memoria

## Overview

The Sistema de Persistencia de Memoria (SPM) is the core data persistence module for the Webtoon Narrador system. It provides robust storage and management capabilities for all narrative data and multimedia assets.

## Modules

### 1. Chronological Database
Manages temporal data storage with version control and historical tracking.

### 2. Multimedia File Management (Extended)
Intelligent organization and management of multimedia assets with:
- Advanced categorization based on narrative context
- Structured directory organization
- Version control for iterative asset development
- Integration with REyG module for context-aware storage

### 3. Business Logic Layer
Implements core SPM functionality including data validation, business rules, and integration APIs.

## Extended Multimedia Storage Features

The Multimedia File Management module has been extended with intelligent capabilities:

### Asset Categorization
- Automatic categorization of assets based on metadata and context
- Priority scoring for narrative importance
- Tag extraction for enhanced searchability

### Intelligent Path Structure
- Context-aware directory organization
- Project, chapter, and scene-based file grouping
- Character-based asset organization
- Safety validation for file paths

### Version Management
- Track multiple versions of assets
- Restore previous versions
- Compare versions for changes

## Installation

```bash
npm install
```

## Usage

```javascript
const { MultimediaStorageModule } = require('./src/modules/multimedia-storage');

const multimediaStorage = new MultimediaStorageModule();
await multimediaStorage.initialize();

// Save an intelligent media file with context
const result = await multimediaStorage.saveIntelligentMediaFile(
  fileData,
  fileBuffer,
  sceneContext,
  characterData
);
```

## Integration

The SPM module integrates with:
- REyG (Reconocimiento de Entidades y Guionizado) for context-aware storage
- T2I, I2I, and I2V modules for multimedia asset management
- All other Webtoon Narrador system modules through standardized APIs

## Documentation

See [EXTENDED_MULTIMEDIA_MODULE.md](EXTENDED_MULTIMEDIA_MODULE.md) for detailed information about the extended multimedia storage capabilities.