# EmV Module Usage Guide

## Overview

The EmV (Ensamblador de Videos) module is designed to transform scene images into synchronized videos and assemble them into complete chapter videos. It's optimized for hardware-limited environments like Ryzen 2600 with 16GB RAM.

## Installation

1. Navigate to the EmV directory:
   ```bash
   cd EmV
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Ensure FFmpeg is installed on your system:
   - Windows: Download from https://ffmpeg.org/download.html
   - macOS: `brew install ffmpeg`
   - Linux: `sudo apt install ffmpeg`

## Basic Usage

### 1. Initialize the Module

```javascript
const { EmVModule } = require('./src');

const emv = new EmVModule();
await emv.initialize({
  enableImageEnhancement: false, // Recommended for hardware-limited environments
  ffmpegConfig: {
    threads: 4 // Optimal for Ryzen 2600
  }
});
```

### 2. Process a Scene

```javascript
const sceneResult = await emv.processScene('scene-001', {
  videoOptions: {
    duration: 30, // seconds
    width: 1920,
    height: 1080,
    fps: 30,
    bitrate: '5000k'
  },
  audioOptions: {
    codec: 'aac',
    bitrate: '192k'
  },
  enhanceImages: false // Disable for better performance
});
```

### 3. Create a Chapter Video

```javascript
const chapterResult = await emv.createChapterVideo(
  'chapter-01',
  ['scene-001', 'scene-002', 'scene-003'],
  {
    addTransitions: true,
    transitionOptions: {
      duration: 1,
      type: 'fade'
    },
    projectId: 'project-001'
  }
);
```

## Advanced Configuration

### Hardware Optimization Settings

For Ryzen 2600 + 16GB RAM:
```javascript
const config = {
  ffmpeg: {
    threads: 4, // Leave 2 cores free
  },
  processing: {
    parallelLimit: 3, // Max 3 scenes in parallel
    batchSize: 5 // Process images in batches of 5
  },
  optimization: {
    lowMemoryMode: true,
    useHardwareAcceleration: false // Disabled for compatibility
  }
};
```

### Image Enhancement (AI)

To enable AI image enhancement:
```javascript
await emv.initialize({
  enableImageEnhancement: true,
  enhancerConfig: {
    enableEnhancement: true,
    scale: 2, // Enhancement scale factor
    modelPath: './models/realesrgan'
  }
});
```

## API Reference

### EmVModule Methods

| Method | Description | Parameters |
|--------|-------------|------------|
| `initialize(config)` | Initialize the module | Configuration object |
| `close()` | Close all connections | None |
| `processScene(sceneId, options)` | Process a scene into a video | Scene ID, options |
| `createChapterVideo(chapterId, sceneIds, options)` | Create chapter video | Chapter ID, scene IDs, options |
| `enhanceImage(imageBuffer, options)` | Enhance image with AI | Image buffer, options |
| `convertImagesToVideo(imagePaths, outputPath, options)` | Convert images to video | Image paths, output path, options |
| `concatenateVideos(videoPaths, outputPath)` | Concatenate videos | Video paths, output path |

### Configuration Options

#### General Configuration
```javascript
{
  general: {
    debug: false,
    logLevel: 'info'
  }
}
```

#### FFmpeg Configuration
```javascript
{
  ffmpeg: {
    ffmpegPath: null, // Auto-detect
    ffprobePath: null, // Auto-detect
    threads: 4,
    tempDir: './temp/ffmpeg'
  }
}
```

#### Processing Configuration
```javascript
{
  processing: {
    parallelLimit: 3,
    tempDir: './temp',
    cleanupTempFiles: true
  }
}
```

## Integration with SPM

The EmV module integrates seamlessly with the SPM (Sistema de Persistencia de Memoria):

1. **Data Retrieval**: Automatically fetches scene images and audio from SPM
2. **Storage**: Saves generated videos following SPM structure
3. **Metadata**: Maintains consistency with SPM narrative data

## Performance Tips

1. **Memory Management**:
   - Use `lowMemoryMode: true` for hardware-limited environments
   - Process scenes in small batches
   - Clean up temporary files regularly

2. **CPU Optimization**:
   - Set thread count to 60% of available cores
   - Avoid processing more than 3 scenes in parallel
   - Use appropriate video codecs (libx264 recommended)

3. **Storage Efficiency**:
   - Use balanced bitrate settings (5000k recommended)
   - Clean up temporary directories after processing
   - Monitor disk space during long processing sessions

## Troubleshooting

### Common Issues

1. **FFmpeg Not Found**:
   ```
   Error: Cannot find ffmpeg
   ```
   Solution: Install FFmpeg and ensure it's in your PATH, or specify paths in config:
   ```javascript
   {
     ffmpegPath: '/path/to/ffmpeg',
     ffprobePath: '/path/to/ffprobe'
   }
   ```

2. **Memory Errors**:
   ```
   JavaScript heap out of memory
   ```
   Solution: Enable low memory mode and reduce parallel processing:
   ```javascript
   {
     optimization: {
       lowMemoryMode: true
     },
     processing: {
       parallelLimit: 1
     }
   }
   ```

3. **Video Quality Issues**:
   Solution: Adjust video options:
   ```javascript
   {
     videoOptions: {
       codec: 'libx264',
       preset: 'slow', // Better quality
       bitrate: '8000k' // Higher bitrate
     }
   }
   ```

## Examples

See `examples/basic-usage.js` for a complete working example.

## Testing

Run unit tests:
```bash
npm test
```

Run the example:
```bash
npm run example
```

## License

MIT