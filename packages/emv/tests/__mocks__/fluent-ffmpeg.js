// tests/__mocks__/fluent-ffmpeg.js
// Mock for fluent-ffmpeg library

const EventEmitter = require('events');

// Mock FFmpeg command class
class MockFFmpegCommand extends EventEmitter {
  constructor() {
    super();
    this._inputs = [];
    this._inputOptions = [];
    this._outputs = [];
    this._outputOptions = [];
    this._videoCodec = null;
    this._audioCodec = null;
    this._videoBitrate = null;
    this._audioBitrate = null;
    this._size = null;
    this._fps = null;
    this._threads = null;
  }
  
  input(source) {
    this._inputs.push(source);
    return this;
  }
  
  inputOptions(options) {
    this._inputOptions.push(...options);
    return this;
  }
  
  output(target) {
    this._outputs.push(target);
    return this;
  }
  
  outputOptions(options) {
    this._outputOptions.push(...options);
    return this;
  }
  
  videoCodec(codec) {
    this._videoCodec = codec;
    return this;
  }
  
  audioCodec(codec) {
    this._audioCodec = codec;
    return this;
  }
  
  videoBitrate(bitrate) {
    this._videoBitrate = bitrate;
    return this;
  }
  
  audioBitrate(bitrate) {
    this._audioBitrate = bitrate;
    return this;
  }
  
  size(size) {
    this._size = size;
    return this;
  }
  
  fps(fps) {
    this._fps = fps;
    return this;
  }
  
  threads(threads) {
    this._threads = threads;
    return this;
  }
  
  run() {
    // Simulate async processing
    setImmediate(() => {
      // Emit start event
      this.emit('start', 'mock ffmpeg command');
      
      // Simulate processing delay
      setTimeout(() => {
        // Emit end event to indicate completion
        this.emit('end');
      }, 100);
    });
    
    return this;
  }
  
  on(event, callback) {
    super.on(event, callback);
    return this;
  }
}

// Mock ffprobe function
function ffprobe(file, callback) {
  // Simulate async operation
  setTimeout(() => {
    // Return mock metadata
    callback(null, {
      streams: [
        {
          codec_type: 'video',
          codec_name: 'h264',
          width: 1920,
          height: 1080,
          duration: '30.000000'
        }
      ],
      format: {
        filename: file,
        format_name: 'mp4',
        duration: '30.000000'
      }
    });
  }, 50);
}

// Mock getAvailableCodecs function
function getAvailableCodecs(callback) {
  // Simulate async operation
  setTimeout(() => {
    // Return mock codecs
    callback(null, {
      'h264': {
        type: 'video',
        description: 'H.264 / AVC / MPEG-4 AVC / MPEG-4 part 10'
      },
      'aac': {
        type: 'audio',
        description: 'AAC (Advanced Audio Coding)'
      }
    });
  }, 50);
}

// Mock fluent-ffmpeg module
const mockFfmpeg = jest.fn().mockImplementation(() => {
  return new MockFFmpegCommand();
});

// Add static methods
mockFfmpeg.ffprobe = ffprobe;
mockFfmpeg.getAvailableCodecs = getAvailableCodecs;
mockFfmpeg.setFfmpegPath = jest.fn();
mockFfmpeg.setFfprobePath = jest.fn();

module.exports = mockFfmpeg;