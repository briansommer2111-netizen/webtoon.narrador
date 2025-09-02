# REyG Adapter API Documentation

## Overview

The REyG Adapter (Reconocimiento de Entidades y Guionizado Adapter) is a wrapper that provides a standardized interface for interacting with the REyG module. It handles entity recognition, scene segmentation, and text processing with error management, retry mechanisms, and input validation.

## Class: REyGAdapter

### Constructor

```javascript
new REyGAdapter(tspmAdapter, config = {})
```

**Parameters:**
- `tspmAdapter` {Object} - Required TSPM adapter instance
- `config` {Object} - Configuration object
  - `maxRetries` {number} - Maximum number of retry attempts (default: 3)
  - `retryDelay` {number} - Delay between retries in milliseconds (default: 1000)
  - `spmConfig` {Object} - SPM configuration options

**Throws:**
- `Error` - If TSPM adapter is not provided

**Example:**
```javascript
const reygAdapter = new REyGAdapter(tspmAdapter, {
  maxRetries: 5,
  retryDelay: 2000
});
```

### Methods

#### initialize()

Initializes the REyG adapter and its underlying REyG module instance.

**Returns:** {Promise<void>}

**Throws:**
- `Error` - If the REyG module is not found or initialization fails

**Example:**
```javascript
await reygAdapter.initialize();
```

#### close()

Closes the REyG adapter and its underlying REyG module instance.

**Returns:** {Promise<void>}

**Throws:**
- `Error` - If closing fails

**Example:**
```javascript
await reygAdapter.close();
```

#### processText(projectId, textContent)

Processes text for entity extraction and scene segmentation.

**Parameters:**
- `projectId` {string} - Valid UUID of the project
- `textContent` {string} - Text content to process

**Returns:** {Promise<Object>} - Processing result

**Throws:**
- `Error` - If project ID or text content is invalid, or processing fails

**Example:**
```javascript
const textContent = 'María caminaba por el bosque cuando encontró una casa misteriosa.';
const result = await reygAdapter.processText('123e4567-e89b-12d3-a456-426614174000', textContent);
```

#### extractEntities(projectId)

Extracts entities from processed content.

**Parameters:**
- `projectId` {string} - Valid UUID of the project

**Returns:** {Promise<Array>} - Array of extracted entities

**Throws:**
- `Error` - If project ID is invalid or entity extraction fails

**Example:**
```javascript
const entities = await reygAdapter.extractEntities('123e4567-e89b-12d3-a456-426614174000');
```

#### segmentScenes(projectId)

Segments scenes from processed content.

**Parameters:**
- `projectId` {string} - Valid UUID of the project

**Returns:** {Promise<Array>} - Array of segmented scenes

**Throws:**
- `Error` - If project ID is invalid or scene segmentation fails

**Example:**
```javascript
const scenes = await reygAdapter.segmentScenes('123e4567-e89b-12d3-a456-426614174000');
```

## Error Handling

The REyG Adapter implements comprehensive error handling with:

1. **Input Validation** - All methods validate their parameters before processing
2. **Error Propagation** - Errors from the underlying REyG module are properly wrapped with context
3. **Retry Mechanisms** - Failed operations can be retried based on configuration
4. **Connection Error Handling** - Specific handling for network-related errors

## Configuration

The adapter can be configured with the following options:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| maxRetries | number | 3 | Maximum number of retry attempts |
| retryDelay | number | 1000 | Delay between retries in milliseconds |
| spmConfig | Object | {} | SPM configuration options |

## Dependencies

- `REyGModule` - The underlying module for actual REyG operations
- `RetryUtils` - Utility for implementing retry mechanisms
- `TSPMAdapter` - Required adapter for SPM interactions