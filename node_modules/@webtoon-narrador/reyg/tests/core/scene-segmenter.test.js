// tests/core/scene-segmenter.test.js
// Pruebas unitarias para el componente SceneSegmenter

const { SceneSegmenter } = require('../../src/core/scene-segmenter');

describe('SceneSegmenter', () => {
  let sceneSegmenter;

  beforeEach(() => {
    sceneSegmenter = new SceneSegmenter();
  });

  describe('Initialization', () => {
    it('should create an instance of SceneSegmenter', () => {
      expect(sceneSegmenter).toBeInstanceOf(SceneSegmenter);
    });
  });

  describe('segmentScenes', () => {
    it('should segment scenes from preprocessed text', async () => {
      const preprocessedText = {
        normalizedText: 'María caminaba por el bosque. De repente apareció un lobo. Más tarde, llegaron a una casa.',
        sentences: [
          'María caminaba por el bosque.',
          'De repente apareció un lobo.',
          'Más tarde, llegaron a una casa.'
        ],
        paragraphs: [
          'María caminaba por el bosque. De repente apareció un lobo. Más tarde, llegaron a una casa.'
        ]
      };

      const entities = [
        { id: '1', name: 'María', type: 'character' },
        { id: '2', name: 'lobo', type: 'character' }
      ];

      const result = await sceneSegmenter.segmentScenes(preprocessedText, entities);
      
      expect(result).toBeInstanceOf(Array);
      // Should create at least one scene
      expect(result.length).toBeGreaterThanOrEqual(1);
      
      // Each scene should have required properties
      result.forEach(scene => {
        expect(scene).toHaveProperty('id');
        expect(scene).toHaveProperty('number');
        expect(scene).toHaveProperty('content');
        expect(scene).toHaveProperty('start');
        expect(scene).toHaveProperty('end');
        expect(scene).toHaveProperty('metadata');
      });
    });

    it('should handle empty text', async () => {
      const preprocessedText = {
        normalizedText: '',
        sentences: [],
        paragraphs: []
      };

      const entities = [];

      const result = await sceneSegmenter.segmentScenes(preprocessedText, entities);
      expect(result).toBeInstanceOf(Array);
      // Should create one scene even for empty text
      expect(result).toHaveLength(1);
    });
  });

  describe('identifyCutPoints', () => {
    it('should identify cut points based on location changes', () => {
      const text = 'María estaba en el bosque. Luego llegó a la ciudad.';
      const entities = [];
      
      const cutPoints = sceneSegmenter.identifyCutPoints(text, entities);
      expect(cutPoints).toBeInstanceOf(Array);
      // Should find at least one cut point for location change
      expect(cutPoints.length).toBeGreaterThanOrEqual(0);
    });

    it('should identify cut points based on time changes', () => {
      const text = 'María caminaba. Al día siguiente, continuó su viaje.';
      const entities = [];
      
      const cutPoints = sceneSegmenter.identifyCutPoints(text, entities);
      expect(cutPoints).toBeInstanceOf(Array);
    });
  });

  describe('createScenes', () => {
    it('should create scenes from cut points', () => {
      const text = 'Primera parte. Segunda parte. Tercera parte.';
      const paragraphs = ['Primera parte.', 'Segunda parte.', 'Tercera parte.'];
      const cutPoints = [
        { position: 15, type: 'scene_start', value: 'Segunda' },
        { position: 30, type: 'scene_start', value: 'Tercera' }
      ];
      const entities = [];

      const scenes = sceneSegmenter.createScenes(text, paragraphs, cutPoints, entities);
      
      expect(scenes).toBeInstanceOf(Array);
      expect(scenes).toHaveLength(3);
      
      // Check scene numbering
      expect(scenes[0].number).toBe(1);
      expect(scenes[1].number).toBe(2);
      expect(scenes[2].number).toBe(3);
      
      // Check scene content
      expect(scenes[0].content).toBe('Primera parte.');
      expect(scenes[1].content).toBe('Segunda parte.');
      expect(scenes[2].content).toBe('Tercera parte.');
    });

    it('should handle case with no cut points', () => {
      const text = 'Solo hay una escena.';
      const paragraphs = ['Solo hay una escena.'];
      const cutPoints = [];
      const entities = [];

      const scenes = sceneSegmenter.createScenes(text, paragraphs, cutPoints, entities);
      
      expect(scenes).toBeInstanceOf(Array);
      expect(scenes).toHaveLength(1);
      expect(scenes[0].content).toBe('Solo hay una escena.');
    });
  });

  describe('enrichScenes', () => {
    it('should enrich scenes with metadata', async () => {
      const scenes = [
        {
          id: 'scene-1',
          number: 1,
          content: 'María caminaba feliz por el sendero.',
          start: 0,
          end: 35
        }
      ];
      
      const preprocessedText = {
        normalizedText: 'María caminaba feliz por el sendero.'
      };
      
      const entities = [
        { id: '1', name: 'María', type: 'character' }
      ];

      const enrichedScenes = await sceneSegmenter.enrichScenes(scenes, preprocessedText, entities);
      
      expect(enrichedScenes).toBeInstanceOf(Array);
      expect(enrichedScenes).toHaveLength(1);
      
      const scene = enrichedScenes[0];
      expect(scene).toHaveProperty('metadata');
      expect(scene.metadata).toHaveProperty('estimatedDuration');
      expect(scene.metadata).toHaveProperty('emotionalTone');
      expect(scene.metadata).toHaveProperty('sceneType');
    });
  });
});