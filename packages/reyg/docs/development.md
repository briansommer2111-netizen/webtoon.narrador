# REyG Module Development Guide

## Project Structure

```
REyG/
├── src/
│   ├── config/          # Configuration files
│   ├── core/            # Core processing components
│   ├── ml-integration/  # Machine learning integration
│   ├── rules/           # Business rules and validation
│   ├── services/        # External service integration
│   ├── utils/           # Utility functions
│   └── index.js         # Main module entry point
├── docs/                # Documentation
├── tests/               # Unit and integration tests
├── examples/            # Example usage
├── data/                # Data files and dictionaries
├── package.json         # Project dependencies
└── README.md            # Project overview
```

## Architecture Overview

The REyG module follows a layered architecture:

1. **Core Layer**: Basic text processing and linguistic analysis
2. **Rules Layer**: Business rules for entity extraction and scene segmentation
3. **ML Integration Layer**: Hybrid processing with local NLP and LLM
4. **Services Layer**: Integration with external systems (SPM)
5. **Utilities Layer**: Helper functions and formatting tools

## Development Setup

### Prerequisites

1. Node.js (version 14 or higher)
2. npm (usually comes with Node.js)
3. Git for version control
4. Code editor (VS Code recommended)

### Installation

```bash
# Clone the repository
git clone <repository-url>

# Install dependencies
npm install

# Install development dependencies
npm install --save-dev jest
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- tests/unit/core/text-processor.test.js
```

## Core Components Development

### TextProcessor

The TextProcessor handles basic text preprocessing:

```javascript
// src/core/text-processor.js
class TextProcessor {
  async preprocess(text) {
    // Implementation
  }
  
  async linguisticAnalysis(text) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Keep preprocessing lightweight
2. Handle edge cases gracefully
3. Maintain consistent output structure
4. Add comprehensive error handling

### EntityExtractor

The EntityExtractor identifies entities in text:

```javascript
// src/core/entity-extractor.js
class EntityExtractor {
  async extractEntities(preprocessedText, projectContext = {}) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Use rule-based approaches for reliability
2. Implement confidence scoring
3. Support context enrichment
4. Handle entity consolidation

### SceneSegmenter

The SceneSegmenter divides text into narrative scenes:

```javascript
// src/core/scene-segmenter.js
class SceneSegmenter {
  async segmentScenes(preprocessedText, entities) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Identify clear narrative change indicators
2. Provide metadata for each scene
3. Support different scene types
4. Calculate scene quality metrics

### NarrativeAnalyzer

The NarrativeAnalyzer performs deep narrative analysis:

```javascript
// src/core/narrative-analyzer.js
class NarrativeAnalyzer {
  async analyze(preprocessedText, entities, scenes) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Focus on meaningful narrative insights
2. Support entity relationship analysis
3. Provide structural analysis
4. Include consistency checking

## ML Integration Development

### LocalNLPProcessor

Integrates with local NLP libraries:

```javascript
// src/ml-integration/local-nlp.js
class LocalNLPProcessor {
  async process(text) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Support multiple NLP libraries
2. Provide fallback mechanisms
3. Handle library initialization errors
4. Optimize for performance

### LLMConnector

Connects to local LLM via LMStudio:

```javascript
// src/ml-integration/llm-connector.js
class LLMConnector {
  async chatCompletion(messages, options = {}) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Implement robust error handling
2. Support timeout configuration
3. Provide health check functionality
4. Handle API response parsing

### HybridProcessor

Orchestrates hybrid processing:

```javascript
// src/ml-integration/hybrid-processor.js
class HybridProcessor {
  async enrich(preprocessedText, entities, scenes, narrativeAnalysis) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Gracefully handle LLM unavailability
2. Combine local and LLM results effectively
3. Provide clear processing metadata
4. Support different processing modes

## Rules Development

### EntityRules

Defines entity validation and enhancement rules:

```javascript
// src/rules/entity-rules.js
class EntityRules {
  validateEntity(entity) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Make rules configurable
2. Provide clear validation feedback
3. Support entity enhancement
4. Maintain rule consistency

### SceneRules

Defines scene validation and analysis rules:

```javascript
// src/rules/scene-rules.js
class SceneRules {
  validateScene(scene) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Support different scene types
2. Provide quality scoring
3. Include transition validation
4. Handle edge cases

### ValidationRules

Defines comprehensive validation rules:

```javascript
// src/rules/validation-rules.js
class ValidationRules {
  validateDataIntegrity(data) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Implement multi-level validation
2. Provide detailed error reporting
3. Support configurable thresholds
4. Ensure performance with large datasets

## Services Development

### SPMAdapter

Handles integration with SPM:

```javascript
// src/services/spm-adapter.js
class SPMAdapter {
  async saveResults(projectId, results) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Handle SPM unavailability gracefully
2. Implement data synchronization
3. Support different entity types
4. Provide clear error messages

### OutputFormatter

Formats output in various formats:

```javascript
// src/services/output-formatter.js
class OutputFormatter {
  format(results, format = 'json') {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Support multiple output formats
2. Handle formatting errors gracefully
3. Provide console-friendly output
4. Maintain consistent structure

## Utilities Development

### TextHelpers

Provides text processing utilities:

```javascript
// src/utils/text-helpers.js
class TextHelpers {
  static normalizeText(text) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Keep functions pure and stateless
2. Handle edge cases
3. Provide clear function documentation
4. Optimize for performance

### ValidationUtils

Provides validation utilities:

```javascript
// src/utils/validation.js
class ValidationUtils {
  static validateRequiredFields(obj, requiredFields) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Support complex validation scenarios
2. Provide detailed validation reports
3. Handle various data types
4. Maintain consistent interface

### FormattingUtils

Provides formatting utilities:

```javascript
// src/utils/formatting.js
class FormattingUtils {
  static toJsonString(obj, indent = 2) {
    // Implementation
  }
}
```

**Development Guidelines:**
1. Support various formatting needs
2. Handle serialization errors
3. Provide customizable options
4. Maintain backward compatibility

## Testing

### Unit Testing

Create unit tests for each component:

```javascript
// tests/unit/core/text-processor.test.js
const { TextProcessor } = require('../../src/core/text-processor');

describe('TextProcessor', () => {
  let textProcessor;

  beforeEach(() => {
    textProcessor = new TextProcessor();
  });

  describe('preprocess', () => {
    it('should normalize text correctly', async () => {
      const input = '  Hello\tWorld\n\n  ';
      const result = await textProcessor.preprocess(input);
      expect(result.normalizedText).toBe('Hello World');
    });
  });
});
```

### Integration Testing

Create integration tests for component interactions:

```javascript
// tests/integration/entity-extraction.test.js
describe('Entity Extraction Integration', () => {
  it('should extract entities with context enrichment', async () => {
    // Test implementation
  });
});
```

### Test Guidelines

1. Write tests for all public methods
2. Include edge case testing
3. Mock external dependencies
4. Maintain test data consistency
5. Use descriptive test names
6. Keep tests independent

## Documentation

### Code Documentation

Document all public methods and classes:

```javascript
/**
 * Processes a complete text for entity extraction and scene segmentation
 * @param {string} projectId - ID of the project in SPM
 * @param {string} text - Text to process
 * @returns {Promise<Object>} Processing results
 * @throws {Error} If processing fails
 */
async processText(projectId, text) {
  // Implementation
}
```

### API Documentation

Maintain API documentation in `docs/api.md`:

```markdown
### processText(projectId, text)

Processes a complete text for entity extraction and scene segmentation.

**Parameters:**
- `projectId`: String ID of the project in SPM
- `text`: String containing the narrative text to process

**Returns:** Promise that resolves to processing results
```

## Contributing

### Pull Request Process

1. Fork the repository
2. Create a feature branch
3. Implement changes
4. Add tests
5. Update documentation
6. Submit pull request

### Code Review Guidelines

1. Review code for correctness
2. Check for performance issues
3. Verify error handling
4. Ensure documentation completeness
5. Validate test coverage

### Release Process

1. Update version in package.json
2. Update CHANGELOG.md
3. Create Git tag
4. Publish to npm registry
5. Update documentation

## Performance Optimization

### Profiling

Use Node.js profiling tools:

```bash
node --prof app.js
node --prof-process isolate-*.log > processed.txt
```

### Memory Management

1. Avoid memory leaks
2. Use object pooling for frequent allocations
3. Implement proper cleanup
4. Monitor memory usage

### Caching

1. Implement intelligent caching
2. Use appropriate cache invalidation
3. Monitor cache hit rates
4. Optimize cache storage

## Security Considerations

### Input Validation

1. Validate all inputs
2. Sanitize user data
3. Prevent injection attacks
4. Handle encoding properly

### Error Handling

1. Don't expose internal errors
2. Log security-relevant events
3. Implement proper error boundaries
4. Use secure error messages

### Dependencies

1. Regularly update dependencies
2. Audit for vulnerabilities
3. Use trusted sources
4. Minimize dependency count