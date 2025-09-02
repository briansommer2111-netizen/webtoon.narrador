// tests/ffmpeg-processor.test.js
// Tests for the FFmpegProcessor service

const { FFmpegProcessor } = require('../src/services/ffmpeg-processor');
const fs = require('fs-extra');
const path = require('path');

describe('FFmpegProcessor', () => {
  let ffmpegProcessor;
  const testTempDir = './temp/test';
  
  beforeAll(async () => {
    // Create test temp directory
    await fs.ensureDir(testTempDir);
    
    // Initialize FFmpegProcessor
    ffmpegProcessor = new FFmpegProcessor({
      tempDir: testTempDir,
      threads: 2 // Use fewer threads for testing
    });
    
    try {
      await ffmpegProcessor.initialize();
    } catch (error) {
      console.warn('FFmpeg not available for testing, some tests will be skipped');
    }
  });
  
  afterAll(async () => {
    // Clean up test temp directory
    await fs.remove(testTempDir);
    
    if (ffmpegProcessor) {
      await ffmpegProcessor.close();
    }
  });
  
  test('should create FFmpegProcessor instance', () => {
    expect(ffmpegProcessor).toBeInstanceOf(FFmpegProcessor);
    expect(ffmpegProcessor.config).toBeDefined();
    expect(ffmpegProcessor.config.tempDir).toBe(testTempDir);
    expect(ffmpegProcessor.config.threads).toBe(2);
  });
  
  test('should have proper configuration', () => {
    expect(ffmpegProcessor.config).toHaveProperty('ffmpegPath');
    expect(ffmpegProcessor.config).toHaveProperty('ffprobePath');
    expect(ffmpegProcessor.config).toHaveProperty('threads');
    expect(ffmpegProcessor.config).toHaveProperty('tempDir');
  });
  
  // Test for getVideoInfo method (only if FFmpeg is available)
  test('should get video information', async () => {
    // This is a basic test - in a real scenario, we would test with an actual video file
    expect(ffmpegProcessor.getVideoInfo).toBeDefined();
    
    // Skip if FFmpeg is not available
    if (!ffmpegProcessor.config.ffmpegPath) {
      console.log('Skipping video info test - FFmpeg not configured');
      return;
    }
    
    // In a real implementation, we would create a test video and check its info
    // For now, we just verify the method exists
    expect(typeof ffmpegProcessor.getVideoInfo).toBe('function');
  }, 10000); // 10 second timeout
  
  // Test for convertImagesToVideo method
  test('should have convertImagesToVideo method', () => {
    expect(ffmpegProcessor.convertImagesToVideo).toBeDefined();
    expect(typeof ffmpegProcessor.convertImagesToVideo).toBe('function');
  });
  
  // Test for addAudioToVideo method
  test('should have addAudioToVideo method', () => {
    expect(ffmpegProcessor.addAudioToVideo).toBeDefined();
    expect(typeof ffmpegProcessor.addAudioToVideo).toBe('function');
  });
  
  // Test for concatenateVideos method
  test('should have concatenateVideos method', () => {
    expect(ffmpegProcessor.concatenateVideos).toBeDefined();
    expect(typeof ffmpegProcessor.concatenateVideos).toBe('function');
  });
  
  // Test for addTransitions method
  test('should have addTransitions method', () => {
    expect(ffmpegProcessor.addTransitions).toBeDefined();
    expect(typeof ffmpegProcessor.addTransitions).toBe('function');
  });
});