# RECM Adapter API Documentation

## Overview

The RECM Adapter (Reensamblador y Editor de Contenido Multimedia Adapter) is a wrapper that provides a standardized interface for interacting with the RECM module. It handles video and audio editing, content reassembly, and multimedia content management with error management, retry mechanisms, and input validation.

## Class: RECMAdapter

### Constructor

```javascript
new RECMAdapter(tspmAdapter, config = {})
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
const recmAdapter = new RECMAdapter(tspmAdapter, {
  maxRetries: 5,
  retryDelay: 2000
});
```

### Methods

#### initialize()

Initializes the RECM adapter and its underlying RECM module instance.

**Returns:** {Promise<void>}

**Throws:**
- `Error` - If the RECM module is not found or initialization fails

**Example:**
```javascript
await recmAdapter.initialize();
```

#### close()

Closes the RECM adapter and its underlying RECM module instance.

**Returns:** {Promise<void>}

**Throws:**
- `Error` - If closing fails

**Example:**
```javascript
await recmAdapter.close();
```

#### editVideo(projectId, editData)

Edits video content.

**Parameters:**
- `projectId` {string} - Valid UUID of the project
- `editData` {Object} - Video editing data
  - `videoId` {string} - ID of the video to edit
  - `startTime` {number} - Start time in seconds
  - `endTime` {number} - End time in seconds

**Returns:** {Promise<Object>} - Editing result

**Throws:**
- `Error` - If parameters are invalid or editing fails

**Example:**
```javascript
const editData = {
  videoId: 'video-123',
  startTime: 10.5,
  endTime: 25.0
};

const result = await recmAdapter.editVideo('123e4567-e89b-12d3-a456-426614174000', editData);
```

#### editAudio(projectId, editData)

Edits audio content.

**Parameters:**
- `projectId` {string} - Valid UUID of the project
- `editData` {Object} - Audio editing data
  - `audioId` {string} - ID of the audio to edit
  - `startTime` {number} - Start time in seconds
  - `endTime` {number} - End time in seconds

**Returns:** {Promise<Object>} - Editing result

**Throws:**
- `Error` - If parameters are invalid or editing fails

**Example:**
```javascript
const editData = {
  audioId: 'audio-123',
  startTime: 5.0,
  endTime: 15.5
};

const result = await recmAdapter.editAudio('123e4567-e89b-12d3-a456-426614174000', editData);
```

#### reassembleContent(projectId, contentData)

Reassembles multimedia content.

**Parameters:**
- `projectId` {string} - Valid UUID of the project
- `contentData` {Object} - Content data for reassembly

**Returns:** {Promise<Object>} - Reassembly result

**Throws:**
- `Error` - If parameters are invalid or reassembly fails

**Example:**
```javascript
const contentData = {
  chapters: [
    { id: 'chapter-1', scenes: ['scene-1', 'scene-2'] },
    { id: 'chapter-2', scenes: ['scene-3', 'scene-4'] }
  ]
};

const result = await recmAdapter.reassembleContent('123e4567-e89b-12d3-a456-426614174000', contentData);
```

#### applyFilters(projectId, filterData)

Applies visual and audio filters to content.

**Parameters:**
- `projectId` {string} - Valid UUID of the project
- `filterData` {Object} - Filter configuration data

**Returns:** {Promise<Object>} - Filter application result

**Throws:**
- `Error` - If parameters are invalid or filter application fails

**Example:**
```javascript
const filterData = {
  videoFilters: [
    { type: 'blur', intensity: 0.5 },
    { type: 'brightness', value: 1.2 }
  ],
  audioFilters: [
    { type: 'echo', delay: 0.5, decay: 0.3 }
  ]
};

const result = await recmAdapter.applyFilters('123e4567-e89b-12d3-a456-426614174000', filterData);
```

#### mergeMedia(projectId, mediaData)

Merges multiple media elements into a single output.

**Parameters:**
- `projectId` {string} - Valid UUID of the project
- `mediaData` {Object} - Media merging configuration

**Returns:** {Promise<Object>} - Merging result

**Throws:**
- `Error` - If parameters are invalid or merging fails

**Example:**
```javascript
const mediaData = {
  videoPath: '/path/to/video.mp4',
  audioPath: '/path/to/audio.mp3',
  outputPath: '/path/to/output.mp4'
};

const result = await recmAdapter.mergeMedia('123e4567-e89b-12d3-a456-426614174000', mediaData);
```

#### exportFinalContent(projectId, exportOptions)

Exports final content in specified formats.

**Parameters:**
- `projectId` {string} - Valid UUID of the project
- `exportOptions` {Object} - Export configuration options

**Returns:** {Promise<Object>} - Export result

**Throws:**
- `Error` - If parameters are invalid or export fails

**Example:**
```javascript
const exportOptions = {
  format: 'mp4',
  quality: 'high',
  resolution: '1080p'
};

const result = await recmAdapter.exportFinalContent('123e4567-e89b-12d3-a456-426614174000', exportOptions);
```

## Error Handling

The RECM Adapter implements comprehensive error handling with:

1. **Input Validation** - All methods validate their parameters before processing
2. **Error Propagation** - Errors from the underlying RECM module are properly wrapped with context
3. **Retry Mechanisms** - Failed operations can be retried based on configuration
4. **FFmpeg Error Handling** - Specific handling for FFmpeg-related errors
5. **Connection Error Handling** - Specific handling for network-related errors
6. **Time Validation** - Validation for time-based editing operations

## Configuration

The adapter can be configured with the following options:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| maxRetries | number | 3 | Maximum number of retry attempts |
| retryDelay | number | 1000 | Delay between retries in milliseconds |
| spmConfig | Object | {} | SPM configuration options |

## Dependencies

- `RECMModule` - The underlying module for actual RECM operations
- `RetryUtils` - Utility for implementing retry mechanisms
- `TSPMAdapter` - Required adapter for SPM interactions