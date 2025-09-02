# TSPM - Telecomunicación al Sistema de Persistencia de Memoria

TSPM (Telecomunicación al SPM) is a centralized module that provides a unified interface for all other modules to communicate with the SPM (Sistema de Persistencia de Memoria). This module eliminates code duplication and provides consistent access patterns to the persistence layer.

## Features

- **Centralized SPM Access**: Single point of communication with the SPM
- **Caching**: Built-in caching mechanism to improve performance
- **Error Handling**: Comprehensive error handling and standardized error responses
- **Logging**: Detailed logging capabilities for debugging and monitoring
- **Metrics**: Performance and usage metrics tracking
- **Easy Integration**: Simple API for integration with other modules

## Installation

```bash
npm install @webtoon-narrador/tspm
```

## Usage

### Basic Usage

```javascript
const TSPM = require('@webtoon-narrador/tspm');

// Initialize TSPM
const tspm = new TSPM({
  spmPath: '../spm', // Path to SPM module
  cacheEnabled: true,
  loggingEnabled: true
});

// Initialize the module
await tspm.initialize();

// Create an element
const element = await tspm.createElement({
  type: 'character',
  name: 'John Doe',
  attributes: {
    age: 30,
    occupation: 'Developer'
  }
});

// Retrieve an element
const retrieved = await tspm.getElement(element.id);

// Update an element
const updated = await tspm.updateElement(element.id, {
  ...retrieved,
  attributes: {
    ...retrieved.attributes,
    age: 31
  }
});

// Find elements
const results = await tspm.findElements({
  type: 'character',
  'attributes.age': { $gt: 25 }
});

// Close the connection
await tspm.close();
```

### Configuration Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| spmPath | string | '../spm' | Path to the SPM module |
| cacheEnabled | boolean | true | Enable/disable caching |
| cacheTTL | number | 300000 | Cache time-to-live in milliseconds (5 minutes) |
| cacheMaxSize | number | 1000 | Maximum number of items in cache |
| loggingEnabled | boolean | true | Enable/disable logging |
| logLevel | string | 'info' | Logging level (error, warn, info, debug) |
| metricsEnabled | boolean | true | Enable/disable metrics collection |

## API

### `new TSPM(config)`
Creates a new TSPM instance with the provided configuration.

### `initialize()`
Initializes the TSPM module and establishes connection to SPM.

### `close()`
Closes the TSPM connection and cleans up resources.

### `getElement(elementId)`
Retrieves an element by its ID.

### `createElement(data)`
Creates a new element with the provided data.

### `updateElement(elementId, data)`
Updates an existing element with the provided data.

### `deleteElement(elementId)`
Deletes an element by its ID.

### `findElements(query)`
Finds elements matching the provided query.

### `getStats()`
Returns statistics about TSPM usage and performance.

## Architecture

The TSPM module is composed of several components:

1. **SPM Connector**: Handles direct communication with the SPM
2. **Cache Manager**: Manages caching of frequently accessed elements
3. **Error Handler**: Provides consistent error handling across all operations
4. **Logger**: Handles logging of operations and errors
5. **Metrics**: Tracks performance and usage statistics

## Development

### Running Tests

```bash
npm test
```

### Running Examples

```bash
npm run example
```

## License

MIT