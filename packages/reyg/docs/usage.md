# REyG Module Usage Guide

## Getting Started

### Prerequisites

1. Node.js (version 14 or higher)
2. npm (usually comes with Node.js)
3. LMStudio with Mistral 7B model (optional but recommended)

### Installation

1. Clone or download the REyG module
2. Install dependencies:

```bash
npm install
```

### Basic Setup

```javascript
const { SPMModule } = require('../SPM/src/index');
const { REyGModule } = require('./src/index');

// Initialize SPM module
const spm = new SPMModule();
await spm.initialize();

// Initialize REyG module
const reyg = new REyGModule(spm);
await reyg.initialize();
```

## Processing Text

### Complete Text Processing

To process a complete narrative text with entity extraction, scene segmentation, and narrative analysis:

```javascript
const projectId = 'project-123';
const narrativeText = `
  Capítulo 1: El comienzo

  María caminaba por el sendero del bosque cuando de repente apareció un lobo.
  "¡Hola!" dijo el lobo con una sonrisa. "¿Dónde crees que vas?"

  María, sorprendida, respondió: "Voy a casa de mi abuela, que está enferma."

  "Entonces te acompañaré", dijo el lobo, y juntos continuaron por el bosque.
`;

const results = await reyg.processText(projectId, narrativeText);
console.log(results);
```

### Entity Extraction Only

To extract only entities from text:

```javascript
const entities = await reyg.extractEntities(projectId, narrativeText);
console.log('Extracted entities:', entities);
```

### Scene Segmentation Only

To segment only scenes from text:

```javascript
const scenes = await reyg.segmentScenes(projectId, narrativeText);
console.log('Segmented scenes:', scenes);
```

## Understanding the Results

### Entities

The entity extraction process identifies characters, locations, objects, and concepts in the text:

```javascript
{
  id: 'uuid-123',
  name: 'María',
  type: 'character',
  subtype: 'protagonist',
  confidence: 0.95,
  attributes: {
    // Character attributes
  }
}
```

### Scenes

The scene segmentation process divides the text into narrative scenes:

```javascript
{
  id: 'uuid-456',
  number: 1,
  content: 'María caminaba por el sendero del bosque...',
  start: 0,
  end: 150,
  triggers: [
    {
      type: 'character_change',
      value: 'lobo'
    }
  ],
  metadata: {
    sceneType: 'narrative',
    emotionalTone: 'neutral',
    estimatedDuration: 45
  }
}
```

### Narrative Analysis

The narrative analysis provides deep insights into the text structure:

```javascript
{
  themes: ['aventura', 'ayuda'],
  characterDevelopment: [
    {
      characterId: 'uuid-123',
      characterName: 'María',
      development: 'Evolución de miedo a confianza'
    }
  ],
  narrativeStructure: {
    totalScenes: 3,
    emotionalArc: [
      { sceneNumber: 1, emotionalTone: 'neutral' },
      { sceneNumber: 2, emotionalTone: 'surprised' },
      { sceneNumber: 3, emotionalTone: 'happy' }
    ]
  }
}
```

## Configuration

### Environment Variables

You can configure the module behavior using environment variables:

```bash
# LMStudio configuration
LMSTUDIO_URL=http://localhost:1234
LMSTUDIO_MODEL=mistral-7b-instruct
LMSTUDIO_TIMEOUT=30000

# NLP library usage
USE_NATURAL=true
USE_COMPROMISE=true

# Caching
ENABLE_ENTITY_CACHE=true
CACHE_TTL=3600000
```

### Programmatic Configuration

You can also modify the configuration in `src/config/ml-config.js`:

```javascript
const mlConfig = {
  lmstudio: {
    baseUrl: 'http://localhost:1234',
    defaultModel: 'mistral-7b-instruct',
    timeout: 30000
  },
  localNLP: {
    useNatural: true,
    useCompromise: true
  }
};
```

## Integration with SPM

The REyG module is designed to work seamlessly with the SPM (Sistema de Persistencia de Memoria):

```javascript
// Results are automatically saved to SPM
const results = await reyg.processText(projectId, text);

// You can also manually save results
await reyg.spmAdapter.saveResults(projectId, results);

// Retrieve project context from SPM
const context = await reyg.spmAdapter.getProjectContext(projectId);
```

## Error Handling

Always handle potential errors when using the module:

```javascript
try {
  const results = await reyg.processText(projectId, text);
  console.log('Processing successful:', results);
} catch (error) {
  console.error('Processing failed:', error.message);
  
  // Handle specific error types
  if (error.code === 'LLM_UNAVAILABLE') {
    console.log('LLM not available, using local processing only');
  }
}
```

## Performance Considerations

### Text Length

For very long texts, consider processing in chunks:

```javascript
// Process long text in chunks
const chunks = TextHelpers.chunkText(longText, 5000);
const allResults = [];

for (const chunk of chunks) {
  const chunkResults = await reyg.processText(projectId, chunk);
  allResults.push(chunkResults);
}

// Combine results
const finalResults = combineResults(allResults);
```

### Caching

The module includes built-in caching for entity extraction:

```javascript
// Caching is enabled by default
// Configure cache settings in environment variables
CACHE_TTL=3600000  # 1 hour
MAX_CACHE_SIZE=1000
```

## Troubleshooting

### LMStudio Connection Issues

1. Ensure LMStudio is running
2. Check that the correct model is loaded
3. Verify the API endpoint is accessible
4. Check timeout settings

### Entity Extraction Issues

1. Review the confidence scores
2. Check if entities are being detected in the text
3. Verify rule configurations in `src/rules/entity-rules.js`

### Scene Segmentation Issues

1. Review segmentation criteria in `src/rules/scene-rules.js`
2. Check if triggers are being detected correctly
3. Verify scene quality scores

## Extending the Module

### Adding New Entity Types

1. Modify `src/rules/entity-rules.js` to add new entity types
2. Update entity extraction patterns in `src/core/entity-extractor.js`
3. Add validation rules in `src/rules/validation-rules.js`

### Adding New Scene Types

1. Modify `src/rules/scene-rules.js` to add new scene types
2. Update scene segmentation criteria
3. Add new scene analysis methods

### Customizing LLM Prompts

1. Modify prompt creation methods in `src/ml-integration/llm-connector.js`
2. Update prompt templates for entity enrichment, scene segmentation, and narrative analysis

## Best Practices

1. Always initialize the module before use
2. Handle errors appropriately
3. Use appropriate text lengths for optimal performance
4. Regularly review and validate results
5. Keep LMStudio running for best results
6. Monitor confidence scores for entity extraction
7. Use SPM for persistent storage of results