// tests/video-assembler.test.js
// Tests for the VideoAssembler core component

const { VideoAssembler } = require('../src/core/video-assembler');

// Mock services
const mockSPMAdapter = {
  getSceneData: jest.fn(),
  getSceneImages: jest.fn(),
  getSceneAudio: jest.fn(),
  getSceneVideos: jest.fn(),
  storeVideo: jest.fn()
};

const mockFFmpegProcessor = {
  convertImagesToVideo: jest.fn(),
  addAudioToVideo: jest.fn(),
  concatenateVideos: jest.fn(),
  addTransitions: jest.fn()
};

const mockImageEnhancer = {
  isReady: jest.fn(),
  enhanceImage: jest.fn()
};

describe('VideoAssembler', () => {
  let videoAssembler;
  
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create VideoAssembler instance with mock services
    videoAssembler = new VideoAssembler(
      mockSPMAdapter,
      mockFFmpegProcessor,
      mockImageEnhancer
    );
  });
  
  test('should create VideoAssembler instance', () => {
    expect(videoAssembler).toBeInstanceOf(VideoAssembler);
    expect(videoAssembler.spmAdapter).toBe(mockSPMAdapter);
    expect(videoAssembler.ffmpegProcessor).toBe(mockFFmpegProcessor);
    expect(videoAssembler.imageEnhancer).toBe(mockImageEnhancer);
  });
  
  test('should process scene correctly', async () => {
    // Mock SPM adapter methods
    mockSPMAdapter.getSceneData.mockResolvedValue({
      id: 'scene-001',
      chapter_id: 'chapter-01',
      project_id: 'project-001',
      metadata: { estimatedDuration: 30 }
    });
    
    mockSPMAdapter.getSceneImages.mockResolvedValue([
      '/path/to/image1.jpg',
      '/path/to/image2.jpg'
    ]);
    
    mockSPMAdapter.getSceneAudio.mockResolvedValue('/path/to/audio.mp3');
    
    mockSPMAdapter.storeVideo.mockResolvedValue({
      video_id: 'video-001',
      video_path: '/path/to/final/video.mp4'
    });
    
    // Mock FFmpeg processor methods
    mockFFmpegProcessor.convertImagesToVideo.mockResolvedValue('/path/to/scene/video.mp4');
    mockFFmpegProcessor.addAudioToVideo.mockResolvedValue('/path/to/final/video.mp4');
    
    // Mock image enhancer
    mockImageEnhancer.isReady.mockReturnValue(false); // Disable enhancement for this test
    
    const result = await videoAssembler.processScene('scene-001', {
      enhanceImages: false
    });
    
    // Verify the result
    expect(result).toEqual({
      success: true,
      scene_id: 'scene-001',
      video_path: '/path/to/final/video.mp4',
      storage_result: {
        video_id: 'video-001',
        video_path: '/path/to/final/video.mp4'
      },
      duration: 30,
      processed_at: expect.any(String)
    });
    
    // Verify that the methods were called correctly
    expect(mockSPMAdapter.getSceneData).toHaveBeenCalledWith('scene-001');
    expect(mockSPMAdapter.getSceneImages).toHaveBeenCalledWith('scene-001');
    expect(mockSPMAdapter.getSceneAudio).toHaveBeenCalledWith('scene-001');
    expect(mockFFmpegProcessor.convertImagesToVideo).toHaveBeenCalled();
    expect(mockFFmpegProcessor.addAudioToVideo).toHaveBeenCalled();
    expect(mockSPMAdapter.storeVideo).toHaveBeenCalled();
  });
  
  test('should create chapter video correctly', async () => {
    // Mock SPM adapter methods
    mockSPMAdapter.getSceneVideos.mockResolvedValue([
      '/path/to/scene1/video.mp4',
      '/path/to/scene2/video.mp4',
      '/path/to/scene3/video.mp4'
    ]);
    
    mockSPMAdapter.storeVideo.mockResolvedValue({
      video_id: 'chapter-video-01',
      video_path: '/path/to/chapter/video.mp4'
    });
    
    // Mock FFmpeg processor methods
    mockFFmpegProcessor.concatenateVideos.mockResolvedValue('/path/to/chapter/video.mp4');
    
    const sceneIds = ['scene-001', 'scene-002', 'scene-003'];
    
    const result = await videoAssembler.createChapterVideo('chapter-01', sceneIds, {
      addTransitions: false,
      projectId: 'project-001'
    });
    
    // Verify the result
    expect(result).toEqual({
      success: true,
      chapter_id: 'chapter-01',
      video_path: '/path/to/chapter/video.mp4',
      storage_result: {
        video_id: 'chapter-video-01',
        video_path: '/path/to/chapter/video.mp4'
      },
      scene_count: 3,
      processed_at: expect.any(String)
    });
    
    // Verify that the methods were called correctly
    expect(mockSPMAdapter.getSceneVideos).toHaveBeenCalledWith(sceneIds);
    expect(mockFFmpegProcessor.concatenateVideos).toHaveBeenCalled();
    expect(mockSPMAdapter.storeVideo).toHaveBeenCalled();
  });
  
  test('should process scenes in parallel', async () => {
    // Mock the processScene method
    videoAssembler.processScene = jest.fn();
    
    // Make it return resolved promises
    videoAssembler.processScene
      .mockResolvedValueOnce({ success: true, scene_id: 'scene-001' })
      .mockResolvedValueOnce({ success: true, scene_id: 'scene-002' })
      .mockResolvedValueOnce({ success: true, scene_id: 'scene-003' });
    
    const sceneIds = ['scene-001', 'scene-002', 'scene-003'];
    
    const results = await videoAssembler.processScenesParallel(sceneIds, {
      parallelLimit: 2
    });
    
    // Verify the results
    expect(results).toHaveLength(3);
    expect(results[0]).toEqual({ success: true, scene_id: 'scene-001' });
    expect(results[1]).toEqual({ success: true, scene_id: 'scene-002' });
    expect(results[2]).toEqual({ success: true, scene_id: 'scene-003' });
    
    // Verify that processScene was called the right number of times
    expect(videoAssembler.processScene).toHaveBeenCalledTimes(3);
  });
  
  test('should have proper progress info method', () => {
    const progressInfo = videoAssembler.getProgressInfo();
    
    expect(progressInfo).toBeDefined();
    expect(progressInfo).toHaveProperty('status');
    expect(progressInfo).toHaveProperty('processed_scenes');
    expect(progressInfo).toHaveProperty('total_scenes');
    expect(progressInfo).toHaveProperty('estimated_time_remaining');
  });
});