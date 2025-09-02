# TSPM Adapter API Documentation

## Overview

The TSPM Adapter (Telecommunication to System of Memory Persistence Adapter) is a wrapper that provides a standardized interface for interacting with the TSPM module. It handles error management, retry mechanisms, fallback strategies, caching, and input validation.

## Class: TSPMAdapter

### Constructor

```javascript
new TSPMAdapter(config = {})
```

**Parameters:**
- `config` {Object} - Configuration object
  - `tspmPath` {string} - Path to the TSPM module (default: '@webtoon-narrador/tspm')
  - `cacheEnabled` {boolean} - Enable caching (default: true)
  - `cacheTimeout` {number} - Cache timeout in milliseconds (default: 300000)
  - `maxRetries` {number} - Maximum number of retry attempts (default: 3)
  - `retryDelay` {number} - Delay between retries in milliseconds (default: 1000)
  - `enableOptionalFeatures` {boolean} - Enable optional features (default: true)
  - `testMode` {boolean} - Test mode to disable fallback (default: false)

**Example:**
```javascript
const tspmAdapter = new TSPMAdapter({
  cacheEnabled: true,
  maxRetries: 5,
  retryDelay: 2000
});
```

### Methods

#### initialize()

Initializes the TSPM adapter and its underlying TSPM instance.

**Returns:** {Promise<void>}

**Throws:**
- `Error` - If the TSPM module is not found or initialization fails

**Example:**
```javascript
await tspmAdapter.initialize();
```

#### close()

Closes the TSPM adapter and its underlying TSPM instance, clearing the cache.

**Returns:** {Promise<void>}

**Throws:**
- `Error` - If closing fails

**Example:**
```javascript
await tspmAdapter.close();
```

#### getElement(elementId)

Retrieves an element from TSPM by its ID, with caching support.

**Parameters:**
- `elementId` {string} - Valid UUID of the element

**Returns:** {Promise<Object>} - Element object

**Throws:**
- `Error` - If element ID is invalid or element is not found

**Example:**
```javascript
const element = await tspmAdapter.getElement('123e4567-e89b-12d3-a456-426614174000');
```

#### updateElement(elementId, updateData)

Updates an existing element in TSPM.

**Parameters:**
- `elementId` {string} - Valid UUID of the element to update
- `updateData` {Object} - Data to update

**Returns:** {Promise<Object>} - Updated element object

**Throws:**
- `Error` - If element ID or update data is invalid

**Example:**
```javascript
const updateData = {
  description: 'Updated description'
};

const updatedElement = await tspmAdapter.updateElement('123e4567-e89b-12d3-a456-426614174000', updateData);
```

#### createElement(elementData)

Creates a new element in TSPM.

**Parameters:**
- `elementData` {Object} - Element data object

**Returns:** {Promise<Object>} - Created element object

**Throws:**
- `Error` - If element data is invalid or creation fails

**Example:**
```javascript
const elementData = {
  type: 'project',
  name: 'My New Project',
  description: 'A sample project'
};

const element = await tspmAdapter.createElement(elementData);
```

#### deleteElement(elementId)

Deletes an element from TSPM.

**Parameters:**
- `elementId` {string} - Valid UUID of the element to delete

**Returns:** {Promise<Object>} - Deletion result

**Throws:**
- `Error` - If element ID is invalid

**Example:**
```javascript
const result = await tspmAdapter.deleteElement('123e4567-e89b-12d3-a456-426614174000');
```

#### findElements(query)

Finds elements in TSPM based on a query.

**Parameters:**
- `query` {Object} - Query object to filter elements

**Returns:** {Promise<Array>} - Array of element objects

**Throws:**
- `Error` - If query is invalid

**Example:**
```javascript
const query = {
  type: 'project',
  status: 'active'
};

const elements = await tspmAdapter.findElements(query);
```

#### getSceneData(sceneId)

Retrieves scene data by ID.

**Parameters:**
- `sceneId` {string} - Valid UUID of the scene

**Returns:** {Promise<Object>} - Scene data object

**Throws:**
- `Error` - If scene ID is invalid

**Example:**
```javascript
const sceneData = await tspmAdapter.getSceneData('scene-123');
```

#### getCharacterData(characterId)

Retrieves character data by ID.

**Parameters:**
- `characterId` {string} - Valid UUID of the character

**Returns:** {Promise<Object>} - Character data object

**Throws:**
- `Error` - If character ID is invalid

**Example:**
```javascript
const characterData = await tspmAdapter.getCharacterData('character-123');
```

#### getProjectContext(projectId)

Retrieves project context by ID.

**Parameters:**
- `projectId` {string} - Valid UUID of the project

**Returns:** {Promise<Object>} - Project context object

**Throws:**
- `Error` - If project ID is invalid

**Example:**
```javascript
const projectContext = await tspmAdapter.getProjectContext('123e4567-e89b-12d3-a456-426614174000');
```

#### executeOptionalFeature(operation, featureName, defaultValue)

Executes an optional feature with graceful degradation.

**Parameters:**
- `operation` {Function} - Operation to execute
- `featureName` {string} - Name of the feature
- `defaultValue` {any} - Default value if operation fails

**Returns:** {Promise<any>} - Result of the operation or default value

**Example:**
```javascript
const result = await tspmAdapter.executeOptionalFeature(
  () => someOptionalOperation(),
  'optionalFeature',
  'default-value'
);
```

#### disableOptionalFeature(featureName)

Disables a specific optional feature.

**Parameters:**
- `featureName` {string} - Name of the feature to disable

**Example:**
```javascript
tspmAdapter.disableOptionalFeature('optionalFeature');
```

#### enableOptionalFeature(featureName)

Enables a specific optional feature.

**Parameters:**
- `featureName` {string} - Name of the feature to enable

**Example:**
```javascript
tspmAdapter.enableOptionalFeature('optionalFeature');
```

#### getOptionalFeaturesStatus()

Gets the status of optional features.

**Returns:** {Map} - Status of optional features

**Example:**
```javascript
const status = tspmAdapter.getOptionalFeaturesStatus();
```

## Caching

The TSPM Adapter implements an intelligent caching mechanism:

1. **Cache Storage** - Elements are cached in memory after retrieval
2. **Cache Timeout** - Cached elements expire after a configurable timeout (default: 5 minutes)
3. **Cache Invalidation** - Cache is cleared when the adapter is closed
4. **Cache Bypass** - Cache can be disabled through configuration

## Error Handling

The TSPM Adapter implements comprehensive error handling with:

1. **Input Validation** - All methods validate their parameters before processing
2. **Error Propagation** - Errors from the underlying TSPM module are properly wrapped with context
3. **Retry Mechanisms** - Failed operations can be retried based on configuration
4. **Fallback Strategies** - Alternative approaches when primary operations fail
5. **Graceful Degradation** - Optional features can be disabled if they cause issues
6. **Connection Error Handling** - Specific handling for network-related errors

## Configuration

The adapter can be configured with the following options:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| tspmPath | string | '@webtoon-narrador/tspm' | Path to the TSPM module |
| cacheEnabled | boolean | true | Enable caching |
| cacheTimeout | number | 300000 | Cache timeout in milliseconds (5 minutes) |
| maxRetries | number | 3 | Maximum number of retry attempts |
| retryDelay | number | 1000 | Delay between retries in milliseconds |
| enableOptionalFeatures | boolean | true | Enable optional features |
| testMode | boolean | false | Test mode to disable fallback |

## Dependencies

- `TSPM` - The underlying module for actual TSPM operations
- `RetryUtils` - Utility for implementing retry mechanisms
- `FallbackUtils` - Utility for implementing fallback strategies