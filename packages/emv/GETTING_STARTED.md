# Getting Started with EmV Module

## Overview

The EmV (Ensamblador de Videos) module is ready for use. This document explains how to set up and run the module on your system.

## Prerequisites

Before using the EmV module, ensure you have:

1. **Node.js** (version 14 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **FFmpeg** (installed and in system PATH)
   - Windows: Download from https://ffmpeg.org/download.html
   - macOS: `brew install ffmpeg`
   - Linux: `sudo apt install ffmpeg`
   - Verify installation: `ffmpeg -version`

## Installation Steps

### 1. Install Dependencies

Navigate to the EmV directory and install required packages:

```bash
cd EmV
npm install
```

This will install:
- `fluent-ffmpeg`: For video processing
- `fs-extra`: For file system operations
- `uuid`: For unique ID generation

### 2. Verify Installation

Run the demonstration script to verify the module structure:

```bash
npm run demo
```

Or directly:
```bash
node demo.js
```

## Running Examples

### Basic Usage Example

The module includes a comprehensive example in `examples/basic-usage.js`. To run it:

```bash
npm run example
```

Or directly:
```bash
node examples/basic-usage.js
```

Note: This example will attempt to process actual videos, so FFmpeg must be properly installed.

### Simple Test

Run a structural test to verify all components are in place:

```bash
npm test
```

Or directly:
```bash
node tests/simple-test.js
```

## Module Usage

### 1. Import the Module

```javascript
const { EmVModule } = require('./src');
```

### 2. Initialize

```javascript
const emv = new EmVModule();
await emv.initialize({
  enableImageEnhancement: false, // Recommended for hardware-limited systems
  ffmpegConfig: {
    threads: 4 // Optimal for Ryzen 2600
  }
});
```

### 3. Process a Scene

```javascript
const sceneResult = await emv.processScene('scene-001', {
  videoOptions: {
    duration: 30, // seconds
    width: 1920,
    height: 1080
  },
  audioOptions: {
    codec: 'aac',
    bitrate: '192k'
  }
});
```

### 4. Create Chapter Video

```javascript
const chapterResult = await emv.createChapterVideo(
  'chapter-01',
  ['scene-001', 'scene-002', 'scene-003'],
  {
    addTransitions: true,
    transitionOptions: {
      duration: 1,
      type: 'fade'
    }
  }
);
```

## Configuration

The module is optimized for Ryzen 2600 + 16GB RAM. Configuration can be found in `src/config/emv-config.js`.

Key settings:
- Thread limit: 4 threads
- Memory usage: Max 8GB
- Parallel processing: Max 3 scenes
- Batch size: 5 images per batch

## Hardware Recommendations

### Minimum Requirements
- CPU: 6 cores
- RAM: 16GB
- Disk: 20GB free space for temporary files

### Optimal Settings for Ryzen 2600
```javascript
{
  ffmpeg: {
    threads: 4
  },
  processing: {
    parallelLimit: 3
  },
  optimization: {
    lowMemoryMode: true
  }
}
```

## Troubleshooting

### Common Issues

1. **FFmpeg Not Found**
   - Ensure FFmpeg is installed and in your PATH
   - Or specify paths in configuration:
   ```javascript
   {
     ffmpegPath: '/path/to/ffmpeg',
     ffprobePath: '/path/to/ffprobe'
   }
   ```

2. **Module Not Found Errors**
   - Run `npm install` to install dependencies
   - Check that you're in the correct directory

3. **Memory Errors**
   - Enable low memory mode in configuration
   - Reduce parallel processing limit
   - Process fewer scenes simultaneously

## Documentation

- `README.md`: Project overview and basic usage
- `USAGE.md`: Detailed usage guide and API reference
- `IMPLEMENTATION_SUMMARY.md`: Technical implementation details
- `examples/basic-usage.js`: Complete working example

## Testing

Run unit tests:
```bash
npm test
```

## Next Steps

1. Install dependencies: `npm install`
2. Verify FFmpeg installation
3. Run the example: `npm run example`
4. Review documentation files for detailed usage information
5. Customize configuration in `src/config/emv-config.js` if needed

## Support

For issues with the module, check:
1. FFmpeg installation and PATH configuration
2. Node.js version compatibility
3. Hardware requirements fulfillment
4. Configuration settings in `src/config/emv-config.js`

The EmV module is designed to be robust and efficient for your hardware-limited environment while providing professional-grade video assembly capabilities.