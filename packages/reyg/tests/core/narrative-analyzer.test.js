// tests/core/narrative-analyzer.test.js
// Pruebas unitarias para el componente NarrativeAnalyzer

const { NarrativeAnalyzer } = require('../../src/core/narrative-analyzer');

describe('NarrativeAnalyzer', () => {
  let narrativeAnalyzer;

  beforeEach(() => {
    narrativeAnalyzer = new NarrativeAnalyzer();
  });

  describe('Initialization', () => {
    it('should create an instance of NarrativeAnalyzer', () => {
      expect(narrativeAnalyzer).toBeInstanceOf(NarrativeAnalyzer);
    });
  });

  describe('analyze', () => {
    it('should perform narrative analysis on preprocessed text', async () => {
      const preprocessedText = {
        normalizedText: 'María era valiente. Ella enfrentó al dragón. María salvó el pueblo.',
        sentences: [
          'María era valiente.',
          'Ella enfrentó al dragón.',
          'María salvó el pueblo.'
        ],
        paragraphs: [
          'María era valiente. Ella enfrentó al dragón. María salvó el pueblo.'
        ]
      };

      const entities = [
        { id: '1', name: 'María', type: 'character' },
        { id: '2', name: 'dragón', type: 'character' }
      ];

      const scenes = [
        {
          id: 'scene-1',
          number: 1,
          content: 'María era valiente. Ella enfrentó al dragón.',
          start: 0,
          end: 45,
          characters: [{ id: '1', name: 'María' }, { id: '2', name: 'dragón' }]
        }
      ];

      const result = await narrativeAnalyzer.analyze(preprocessedText, entities, scenes);
      
      expect(result).toBeInstanceOf(Object);
      expect(result).toHaveProperty('entityRelations');
      expect(result).toHaveProperty('narrativeStructure');
      expect(result).toHaveProperty('characterDevelopment');
      expect(result).toHaveProperty('themesAndMotifs');
      expect(result).toHaveProperty('consistency');
      expect(result).toHaveProperty('analyzedAt');
    });

    it('should handle empty input', async () => {
      const preprocessedText = {
        normalizedText: '',
        sentences: [],
        paragraphs: []
      };

      const entities = [];
      const scenes = [];

      const result = await narrativeAnalyzer.analyze(preprocessedText, entities, scenes);
      
      expect(result).toBeInstanceOf(Object);
      expect(result.entityRelations).toBeInstanceOf(Array);
      expect(result.characterDevelopment).toBeInstanceOf(Array);
      expect(result.consistency).toBeInstanceOf(Object);
    });
  });

  describe('analyzeEntityRelations', () => {
    it('should analyze relationships between entities', () => {
      const entities = [
        { id: '1', name: 'María', type: 'character' },
        { id: '2', name: 'Juan', type: 'character' }
      ];
      
      const text = 'María y Juan eran amigos. María ayudó a Juan.';

      const relations = narrativeAnalyzer.analyzeEntityRelations(entities, text);
      
      expect(relations).toBeInstanceOf(Array);
    });
  });

  describe('analyzeNarrativeStructure', () => {
    it('should analyze narrative structure', () => {
      const scenes = [
        {
          id: 'scene-1',
          number: 1,
          content: 'María caminaba.',
          metadata: {
            estimatedDuration: 30,
            emotionalTone: 'neutral',
            sceneType: 'narrative'
          }
        },
        {
          id: 'scene-2',
          number: 2,
          content: 'De repente apareció un lobo.',
          metadata: {
            estimatedDuration: 45,
            emotionalTone: 'surprised',
            sceneType: 'action'
          }
        }
      ];
      
      const preprocessedText = {
        normalizedText: 'María caminaba. De repente apareció un lobo.',
        paragraphs: ['María caminaba. De repente apareció un lobo.']
      };

      const structure = narrativeAnalyzer.analyzeNarrativeStructure(scenes, preprocessedText);
      
      expect(structure).toBeInstanceOf(Object);
      expect(structure).toHaveProperty('totalScenes', 2);
      expect(structure).toHaveProperty('avgSceneDuration');
      expect(structure).toHaveProperty('emotionalArc');
      expect(structure).toHaveProperty('sceneTypeDistribution');
    });
  });

  describe('analyzeCharacterDevelopment', () => {
    it('should analyze character development', () => {
      const entities = [
        { id: '1', name: 'María', type: 'character' }
      ];
      
      const scenes = [
        {
          id: 'scene-1',
          number: 1,
          characters: [{ id: '1', name: 'María' }]
        },
        {
          id: 'scene-2',
          number: 2,
          characters: [{ id: '1', name: 'María' }]
        }
      ];

      const development = narrativeAnalyzer.analyzeCharacterDevelopment(entities, scenes);
      
      expect(development).toBeInstanceOf(Array);
      if (development.length > 0) {
        expect(development[0]).toHaveProperty('characterId');
        expect(development[0]).toHaveProperty('characterName');
        expect(development[0]).toHaveProperty('sceneAppearances');
        expect(development[0]).toHaveProperty('importance');
      }
    });
  });

  describe('analyzeThemesAndMotifs', () => {
    it('should analyze themes and motifs', () => {
      const text = 'María luchó con valentía. El amor y la esperanza guiaban sus pasos.';

      const themesAndMotifs = narrativeAnalyzer.analyzeThemesAndMotifs(text);
      
      expect(themesAndMotifs).toBeInstanceOf(Object);
      expect(themesAndMotifs).toHaveProperty('themes');
      expect(themesAndMotifs).toHaveProperty('motifs');
    });
  });

  describe('analyzeConsistency', () => {
    it('should analyze narrative consistency', () => {
      const entities = [
        { id: '1', name: 'María', type: 'character' }
      ];
      
      const scenes = [
        {
          id: 'scene-1',
          number: 1,
          characters: [{ id: '1', name: 'María' }]
        }
      ];

      const consistency = narrativeAnalyzer.analyzeConsistency(entities, scenes);
      
      expect(consistency).toBeInstanceOf(Object);
      expect(consistency).toHaveProperty('totalIssues');
      expect(consistency).toHaveProperty('issues');
      expect(consistency).toHaveProperty('characterConsistency');
      expect(consistency).toHaveProperty('locationConsistency');
      expect(consistency).toHaveProperty('temporalConsistency');
    });
  });
});