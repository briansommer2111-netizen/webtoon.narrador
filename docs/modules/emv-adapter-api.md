# EMV Adapter API Documentation

## Overview

The EMV Adapter (Ensamblador de Videos Adapter) is a wrapper that provides a standardized interface for interacting with the EMV module. It handles video processing, scene video creation, and chapter video assembly with error management, retry mechanisms, and input validation.

## Class: EmVAdapter

### Constructor

```javascript
new EmVAdapter(tspmAdapter, config = {})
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
const emvAdapter = new EmVAdapter(tspmAdapter, {
  maxRetries: 5,
  retryDelay: 2000
});
```

### Methods

#### initialize()

Initializes the EMV adapter and its underlying EMV module instance.

**Returns:** {Promise<void>}

**Throws:**
- `Error` - If the EMV module is not found or initialization fails

**Example:**
```javascript
await emvAdapter.initialize();
```

#### close()

Closes the EMV adapter and its underlying EMV module instance.

**Returns:** {Promise<void>}

**Throws:**
- `Error` - If closing fails

**Example:**
```javascript
await emvAdapter.close();
```

#### processSceneVideos(projectId)

Processes videos for individual scenes.

**Parameters:**
- `projectId` {string} - Valid UUID of the project

**Returns:** {Promise<Object>} - Processing result

**Throws:**
- `Error` - If project ID is invalid or processing fails

**Example:**
```javascript
const result = await emvAdapter.processSceneVideos('123e4567-e89b-12d3-a456-426614174000');
```

#### createChapterVideos(projectId)

Creates chapter videos by combining scenes.

**Parameters:**
- `projectId` {string} - Valid UUID of the project

**Returns:** {Promise<Object>} - Assembly result with chapter videos

**Throws:**
- `Error` - If project ID is invalid or assembly fails

**Example:**
```javascript
const result = await emvAdapter.createChapterVideos('123e4567-e89b-12d3-a456-426614174000');
```

#### enhanceImages(imagePaths)

Enhances the quality of images.

**Parameters:**
- `imagePaths` {Array} - Array of image file paths to enhance

**Returns:** {Promise<Object>} - Enhancement result

**Throws:**
- `Error` - If image paths are invalid or enhancement fails

**Example:**
```javascript
const imagePaths = ['/path/to/image1.jpg', '/path/to/image2.jpg'];
const result = await emvAdapter.enhanceImages(imagePaths);
```

#### addBackgroundMusic(videoPath, audioPath)

Adds background music to a video.

**Parameters:**
- `videoPath` {string} - Path to the video file
- `audioPath` {string} - Path to the audio file

**Returns:** {Promise<Object>} - Result with path to the final video

**Throws:**
- `Error` - If file paths are invalid or adding music fails

**Example:**
```javascript
const result = await emvAdapter.addBackgroundMusic('/path/to/video.mp4', '/path/to/music.mp3');
```

#### applyVideoEffects(videoPath, effects)

Applies visual effects to a video.

**Parameters:**
- `videoPath` {string} - Path to the video file
- `effects` {Array} - Array of effect configurations

**Returns:** {Promise<Object>} - Result with path to the processed video

**Throws:**
- `Error` - If parameters are invalid or applying effects fails

**Example:**
```javascript
const effects = [
  { type: 'fadein', duration: 2 },
  { type: 'fadeout', duration: 2 }
];

const result = await emvAdapter.applyVideoEffects('/path/to/video.mp4', effects);
```

## Error Handling

The EMV Adapter implements comprehensive error handling with:

1. **Input Validation** - All methods validate their parameters before processing
2. **Error Propagation** - Errors from the underlying EMV module are properly wrapped with context
3. **Retry Mechanisms** - Failed operations can be retried based on configuration
4. **FFmpeg Error Handling** - Specific handling for FFmpeg-related errors
5. **Connection Error Handling** - Specific handling for network-related errors

## Configuration

The adapter can be configured with the following options:

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| maxRetries | number | 3 | Maximum number of retry attempts |
| retryDelay | number | 1000 | Delay between retries in milliseconds |
| spmConfig | Object | {} | SPM configuration options |

## Dependencies

- `EmVModule` - The underlying module for actual EMV operations
- `RetryUtils` - Utility for implementing retry mechanisms
- `TSPMAdapter` - Required adapter for SPM interactions