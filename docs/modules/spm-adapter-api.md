# SPM Adapter API Documentation

## Overview

The SPM Adapter (System of Memory Persistence Adapter) is a wrapper that provides a standardized interface for interacting with the SPM module through the TSPM (Telecommunication to System of Memory Persistence) module. It handles error management, retry mechanisms, fallback strategies, and input validation.

## Class: SPMAdapter

### Constructor

```javascript
new SPMAdapter(tspmAdapterOrConfig, config = {})
```

**Parameters:**
- `tspmAdapterOrConfig` {Object} - Either a TSPM adapter instance or a configuration object containing the TSPM module
- `config` {Object} - Optional configuration object
  - `maxRetries` {number} - Maximum number of retry attempts (default: 3)
  - `retryDelay` {number} - Delay between retries in milliseconds (default: 1000)
  - `enableOptionalFeatures` {boolean} - Enable optional features (default: true)

**Example:**
```javascript
const spmAdapter = new SPMAdapter(tspmAdapter, {
  maxRetries: 5,
  retryDelay: 2000
});

// Or with configuration object
const spmAdapter = new SPMAdapter({
  tspmModule: tspmAdapter,
  maxRetries: 5,
  retryDelay: 2000
});
```

### Methods

#### initialize()

Initializes the SPM adapter.

**Returns:** {Promise<void>}

**Throws:**
- `Error` - If the adapter configuration is invalid or initialization fails

**Example:**
```javascript
await spmAdapter.initialize();
```

#### close()

Closes the SPM adapter and its underlying TSPM connection.

**Returns:** {Promise<void>}

**Throws:**
- `Error` - If the adapter is not initialized or closing fails

**Example:**
```javascript
await spmAdapter.close();
```

#### createProject(projectData)

Creates a new project in SPM.

**Parameters:**
- `projectData` {Object} - Project data object
  - `name` {string} - Project name (required)
  - Other project properties

**Returns:** {Promise<Object>} - Created project object

**Throws:**
- `Error` - If project data is invalid or creation fails

**Example:**
```javascript
const projectData = {
  name: 'My New Project',
  description: 'A sample project'
};

const project = await spmAdapter.createProject(projectData);
```

#### getProject(projectId)

Retrieves a project from SPM by its ID.

**Parameters:**
- `projectId` {string} - Valid UUID of the project

**Returns:** {Promise<Object>} - Project object

**Throws:**
- `Error` - If project ID is invalid or project is not found

**Example:**
```javascript
const project = await spmAdapter.getProject('123e4567-e89b-12d3-a456-426614174000');
```

#### updateProject(projectId, updateData)

Updates an existing project in SPM.

**Parameters:**
- `projectId` {string} - Valid UUID of the project to update
- `updateData` {Object} - Data to update

**Returns:** {Promise<Object>} - Updated project object

**Throws:**
- `Error` - If project ID or update data is invalid

**Example:**
```javascript
const updateData = {
  description: 'Updated description'
};

const updatedProject = await spmAdapter.updateProject('123e4567-e89b-12d3-a456-426614174000', updateData);
```

#### deleteProject(projectId)

Deletes a project from SPM.

**Parameters:**
- `projectId` {string} - Valid UUID of the project to delete

**Returns:** {Promise<Object>} - Deletion result

**Throws:**
- `Error` - If project ID is invalid

**Example:**
```javascript
const result = await spmAdapter.deleteProject('123e4567-e89b-12d3-a456-426614174000');
```

#### listProjects()

Lists all projects in SPM.

**Returns:** {Promise<Array>} - Array of project objects

**Throws:**
- `Error` - If listing fails

**Example:**
```javascript
const projects = await spmAdapter.listProjects();
```

#### getTextContent(projectId)

Retrieves text content for a project.

**Parameters:**
- `projectId` {string} - Valid UUID of the project

**Returns:** {Promise<Object>} - Text content object

**Throws:**
- `Error` - If project ID is invalid

**Example:**
```javascript
const textContent = await spmAdapter.getTextContent('123e4567-e89b-12d3-a456-426614174000');
```

#### saveTextContent(projectId, contentData)

Saves text content for a project.

**Parameters:**
- `projectId` {string} - Valid UUID of the project
- `contentData` {Object} - Content data to save
  - `content` {string} - Text content (required)
  - `entities` {Array} - Array of entities
  - `scenes` {Array} - Array of scenes

**Returns:** {Promise<Object>} - Saved content object

**Throws:**
- `Error` - If project ID or content data is invalid

**Example:**
```javascript
const contentData = {
  content: 'María caminaba por el bosque.',
  entities: [{ id: 'e1', name: 'María', type: 'character' }],
  scenes: [{ id: 's1', content: 'Scene content', number: 1 }]
};

const savedContent = await spmAdapter.saveTextContent('123e4567-e89b-12d3-a456-426614174000', contentData);
```

#### saveGeneratedContent(projectId, contentData)

Saves generated content for a project.

**Parameters:**
- `projectId` {string} - Valid UUID of the project
- `contentData` {Object} - Generated content data to save

**Returns:** {Promise<Object>} - Saved content object

**Throws:**
- `Error` - If project ID or content data is invalid

**Example:**
```javascript
const generatedContent = {
  mediaAssets: [
    { id: 'm1', type: 'image', path: '/generated/image1.jpg' },
    { id: 'm2', type: 'audio', path: '/generated/audio1.mp3' }
  ]
};

const savedContent = await spmAdapter.saveGeneratedContent('123e4567-e89b-12d3-a456-426614174000', generatedContent);
```

#### saveVideoContent(projectId, contentData)

Saves video content for a project.

**Parameters:**
- `projectId` {string} - Valid UUID of the project
- `contentData` {Object} - Video content data to save

**Returns:** {Promise<Object>} - Saved content object

**Throws:**
- `Error` - If project ID or content data is invalid

**Example:**
```javascript
const videoContent = {
  chapterVideos: [
    { id: 'c1', path: '/assembled/chapter1.mp4', duration: 120 }
  ]
};

const savedContent = await spmAdapter.saveVideoContent('123e4567-e89b-12d3-a456-426614174000', videoContent);
```

#### saveEditedContent(projectId, contentData)

Saves edited content for a project.

**Parameters:**
- `projectId` {string} - Valid UUID of the project
- `contentData` {Object} - Edited content data to save

**Returns:** {Promise<Object>} - Saved content object

**Throws:**
- `Error` - If project ID or content data is invalid

**Example:**
```javascript
const editedContent = {
  editType: 'video',
  edited: true,
  outputPath: '/edited/final-chapter1.mp4'
};

const savedContent = await spmAdapter.saveEditedContent('123e4567-e89b-12d3-a456-426614174000', editedContent);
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
const sceneData = await spmAdapter.getSceneData('scene-123');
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
const characterData = await spmAdapter.getCharacterData('character-123');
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
const projectContext = await spmAdapter.getProjectContext('123e4567-e89b-12d3-a456-426614174000');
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
const result = await spmAdapter.executeOptionalFeature(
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
spmAdapter.disableOptionalFeature('optionalFeature');
```

#### enableOptionalFeature(featureName)

Enables a specific optional feature.

**Parameters:**
- `featureName` {string} - Name of the feature to enable

**Example:**
```javascript
spmAdapter.enableOptionalFeature('optionalFeature');
```

#### getOptionalFeaturesStatus()

Gets the status of optional features.

**Returns:** {Map} - Status of optional features

**Example:**
```javascript
const status = spmAdapter.getOptionalFeaturesStatus();
```

## Error Handling

The SPM Adapter implements comprehensive error handling with:

1. **Input Validation** - All methods validate their parameters before processing
2. **Error Propagation** - Errors from the underlying TSPM module are properly wrapped with context
3. **Retry Mechanisms** - Failed operations can be retried based on configuration
4. **Fallback Strategies** - Alternative approaches when primary operations fail
5. **Graceful Degradation** - Optional features can be disabled if they cause issues

## Configuration

The adapter can be configured with the following options:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| maxRetries | number | 3 | Maximum number of retry attempts |
| retryDelay | number | 1000 | Delay between retries in milliseconds |
| enableOptionalFeatures | boolean | true | Enable optional features |

## Dependencies

- `RetryUtils` - Utility for implementing retry mechanisms
- `FallbackUtils` - Utility for implementing fallback strategies
- `ValidationUtils` - Utility for input validation
- TSPM Module - The underlying module for actual SPM operations