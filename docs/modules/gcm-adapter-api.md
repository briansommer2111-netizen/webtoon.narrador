# GCM Adapter API Documentation

## Overview

The GCM Adapter (Gestión de Contenido Multimedia Adapter) is a wrapper that provides a standardized interface for interacting with the GCM module. It handles multimedia content generation (images, audio) for scenes with error management, retry mechanisms, and input validation.

## Class: GCMAdapter

### Constructor

```javascript
new GCMAdapter(tspmAdapter, config = {})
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
const gcmAdapter = new GCMAdapter(tspmAdapter, {
  maxRetries: 5,
  retryDelay: 2000
});
```

### Methods

#### initialize()

Initializes the GCM adapter and its underlying GCM module instance.

**Returns:** {Promise<void>}

**Throws:**
- `Error` - If the GCM module is not found or initialization fails

**Example:**
```javascript
await gcmAdapter.initialize();
```

#### close()

Closes the GCM adapter and its underlying GCM module instance.

**Returns:** {Promise<void>}

**Throws:**
- `Error` - If closing fails

**Example:**
```javascript
await gcmAdapter.close();
```

#### generateContent(scenes)

Generates multimedia content (images, audio) for scenes.

**Parameters:**
- `scenes` {Array} - Array of scene objects
  - Each scene must have `id` and `content` properties

**Returns:** {Promise<Object>} - Generation result with media assets

**Throws:**
- `Error` - If scenes array is invalid or generation fails

**Example:**
```javascript
const scenes = [
  {
    id: 'scene-1',
    content: 'María caminaba por el bosque cuando encontró una casa misteriosa.'
  },
  {
    id: 'scene-2',
    content: 'Dentro de la casa, había una anciana que le sonrió amablemente.'
  }
];

const result = await gcmAdapter.generateContent(scenes);
```

#### generatePrompts(sceneId, contentType)

Generates prompts for content creation.

**Parameters:**
- `sceneId` {string} - Valid UUID of the scene
- `contentType` {string} - Type of content ('image' or 'audio')

**Returns:** {Promise<Object>} - Generated prompts

**Throws:**
- `Error` - If scene ID or content type is invalid, or prompt generation fails

**Example:**
```javascript
const prompts = await gcmAdapter.generatePrompts('scene-123', 'image');
```

#### processManualUpload(sceneId, contentType, filePath)

Processes manual upload of multimedia content.

**Parameters:**
- `sceneId` {string} - Valid UUID of the scene
- `contentType` {string} - Type of content ('image' or 'audio')
- `filePath` {string} - Path to the file to upload

**Returns:** {Promise<Object>} - Upload result

**Throws:**
- `Error` - If parameters are invalid or upload fails

**Example:**
```javascript
const result = await gcmAdapter.processManualUpload('scene-123', 'image', '/path/to/image.jpg');
```

#### sendAutomaticRequest(sceneId, contentType)

Sends an automatic request for content generation.

**Parameters:**
- `sceneId` {string} - Valid UUID of the scene
- `contentType` {string} - Type of content ('image' or 'audio')

**Returns:** {Promise<Object>} - Request result

**Throws:**
- `Error` - If parameters are invalid or request fails

**Example:**
```javascript
const result = await gcmAdapter.sendAutomaticRequest('scene-123', 'image');
```

## Error Handling

The GCM Adapter implements comprehensive error handling with:

1. **Input Validation** - All methods validate their parameters before processing
2. **Error Propagation** - Errors from the underlying GCM module are properly wrapped with context
3. **Retry Mechanisms** - Failed operations can be retried based on configuration
4. **Graceful Failure** - When generating content for multiple scenes, failure in one scene doesn't stop processing of others
5. **Connection Error Handling** - Specific handling for network-related errors

## Configuration

The adapter can be configured with the following options:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| maxRetries | number | 3 | Maximum number of retry attempts |
| retryDelay | number | 1000 | Delay between retries in milliseconds |
| spmConfig | Object | {} | SPM configuration options |

## Dependencies

- `GCMModule` - The underlying module for actual GCM operations
- `RetryUtils` - Utility for implementing retry mechanisms
- `TSPMAdapter` - Required adapter for SPM interactions