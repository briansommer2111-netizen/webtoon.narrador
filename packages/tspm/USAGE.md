# TSPM Usage Guide

## Overview

TSPM (Telecomunicación al Sistema de Persistencia de Memoria) is a centralized module that provides a unified interface for all other modules to communicate with the SPM (Sistema de Persistencia de Memoria). This module eliminates code duplication and provides consistent access patterns to the persistence layer.

## Installation

The TSPM module is part of the Webtoon Narrador monorepo and should be installed as part of the overall project setup:

```bash
npm install
```

## Basic Usage

### Initialize TSPM

```javascript
const { TSPM } = require('@webtoon-narrador/tspm');

// Initialize TSPM with default configuration
const tspm = new TSPM();

// Or with custom configuration
const tspm = new TSPM({
  spmPath: '../spm', // Path to SPM module
  cacheEnabled: true,
  cacheTTL: 300000, // 5 minutes
  loggingEnabled: true,
  logLevel: 'info'
});

// Initialize the module
await tspm.initialize();
```

### Basic Operations

#### Create an Element

```javascript
const element = await tspm.createElement({
  type: 'character',
  name: 'John Doe',
  attributes: {
    age: 30,
    occupation: 'Developer'
  },
  project_id: 'project-001'
});
```

#### Get an Element

```javascript
const element = await tspm.getElement(element.id);
```

#### Update an Element

```javascript
const updatedElement = await tspm.updateElement(element.id, {
  ...element,
  attributes: {
    ...element.attributes,
    age: 31
  }
});
```

#### Delete an Element

```javascript
const result = await tspm.deleteElement(element.id);
```

#### Find Elements

```javascript
const results = await tspm.findElements({
  projectId: 'project-001',
  type: 'character',
  'attributes.age': { $gt: 25 }
});
```

### Module-Specific Compatibility Methods

#### GCM Module Compatibility

```javascript
// Get scene data
const sceneData = await tspm.getConnector().getSceneData('scene-001');

// Get character data
const characterData = await tspm.getConnector().getCharacterData('character-001');

// Store media file
const result = await tspm.getConnector().storeMediaFile(fileData, fileBuffer, sceneContext, characterData);

// Get storage configuration
const config = await tspm.getConnector().getStorageConfig();
```

#### REyG Module Compatibility

```javascript
// Get project context
const context = await tspm.getConnector().getProjectContext('project-001');

// Validate and sync results
const validatedResults = await tspm.getConnector().validateAndSync('project-001', results);

// Save results
await tspm.getConnector().saveResults('project-001', results);
```

#### EMV Module Compatibility

```javascript
// Get scene images
const images = await tspm.getConnector().getSceneImages('scene-001');

// Get scene audio
const audio = await tspm.getConnector().getSceneAudio('scene-001');

// Get scene videos
const videos = await tspm.getConnector().getSceneVideos(['scene-001', 'scene-002']);

// Store video
const result = await tspm.getConnector().storeVideo(videoData, videoPath);
```

#### RECM Module Compatibility

```javascript
// Create version
const version = await tspm.getConnector().createVersion('element-001', versionData);

// Get version history
const history = await tspm.getConnector().getVersionHistory('element-001');

// Restore version
const result = await tspm.getConnector().restoreVersion('element-001', 'version-001');
```

### Cleanup

```javascript
// Close the TSPM connection when done
await tspm.close();
```

## Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| spmPath | string | '../spm' | Path to the SPM module |
| cacheEnabled | boolean | true | Enable/disable caching |
| cacheTTL | number | 300000 | Cache time-to-live in milliseconds (5 minutes) |
| cacheMaxSize | number | 1000 | Maximum number of items in cache |
| loggingEnabled | boolean | true | Enable/disable logging |
| logLevel | string | 'info' | Logging level (error, warn, info, debug) |
| metricsEnabled | boolean | true | Enable/disable metrics collection |

## Error Handling

TSPM provides comprehensive error handling. All errors are wrapped with context information:

```javascript
try {
  const element = await tspm.getElement('non-existent-id');
} catch (error) {
  console.error('Error context:', error.context);
  console.error('Error metadata:', error.metadata);
  console.error('Original error:', error.originalError);
}
```

## Performance Monitoring

TSPM includes built-in metrics tracking:

```javascript
const stats = tspm.getStats();
console.log('Cache stats:', stats.cache);
console.log('Metrics:', stats.metrics);
console.log('Uptime:', stats.uptime);
```

## Migration from Module-Specific Adapters

To migrate from module-specific SPM adapters to TSPM:

1. Replace imports of module-specific adapters with TSPM
2. Update method calls to use the appropriate TSPM methods
3. Remove duplicate SPM connection logic
4. Use the centralized TSPM instance across your module

For example, if you were using the GCM SPM adapter:

```javascript
// Before (module-specific adapter)
const { SPMAdapter } = require('./services/spm-adapter');
const adapter = new SPMAdapter();
await adapter.initialize();
const sceneData = await adapter.getSceneData('scene-001');

// After (using TSPM)
const { TSPM } = require('@webtoon-narrador/tspm');
const tspm = new TSPM();
await tspm.initialize();
const sceneData = await tspm.getConnector().getSceneData('scene-001');
```

This approach eliminates code duplication and provides a consistent interface for all SPM operations across the Webtoon Narrador ecosystem.