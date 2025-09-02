# Webtoon Narrador Development Guide

This guide provides information for developers who want to contribute to the Webtoon Narrador project.

## Project Structure

The Webtoon Narrador project follows a monorepo structure using Lerna:

```
webtoon-narrador/
├── packages/
│   ├── orc/          # Orchestrator (main application)
│   ├── spm/          # System of Memory Persistence
│   ├── tspm/         # Telecommunication to SPM
│   ├── reyg/         # Reconocimiento de Entidades y Guionizado
│   ├── gcm/          # Gestión de Contenido Multimedia
│   ├── emv/          # Ensamblador de Videos
│   ├── recm/         # Reensamblador y Editor de Contenido Multimedia
├── docs/             # Documentation
├── tests/            # Test files
└── package.json      # Root package configuration
```

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm (version 7 or higher)
- Git

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/webtoon-narrador.git
   cd webtoon-narrador
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Bootstrap the monorepo:
   ```bash
   npx lerna bootstrap
   ```

### Running the Application

To start the main orchestrator application:
```bash
cd packages/orc
npm start
```

### Running Tests

To run tests for all packages:
```bash
npm test
```

To run tests for a specific package:
```bash
cd packages/package-name
npm test
```

## Development Workflow

### Creating a New Feature

1. Create a new branch:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes in the appropriate package directory

3. Write tests for your changes

4. Run all tests to ensure nothing is broken:
   ```bash
   npm test
   ```

5. Commit your changes:
   ```bash
   git add .
   git commit -m "Add your feature description"
   ```

6. Push to your fork and create a pull request

### Code Style

The project follows these coding conventions:

1. **JavaScript/TypeScript**: Use modern ES6+ features
2. **Naming**: Use camelCase for variables and functions, PascalCase for classes
3. **Documentation**: All public methods should have JSDoc comments
4. **Error Handling**: Use try-catch blocks with meaningful error messages
5. **Testing**: Write unit tests for all new functionality

### Module Development

Each module follows a consistent pattern:

1. **Adapter Pattern**: Modules communicate through standardized adapters
2. **Error Handling**: Comprehensive error handling with retry mechanisms
3. **Validation**: Input validation for all public methods
4. **Logging**: Appropriate logging for debugging and monitoring
5. **Configuration**: Configurable options with sensible defaults

### Testing

The project uses Jest for testing with the following structure:

1. **Unit Tests**: Test individual functions and classes
2. **Integration Tests**: Test interactions between modules
3. **End-to-End Tests**: Test complete workflows
4. **Error Scenario Tests**: Test error handling and edge cases

To run tests with coverage:
```bash
npm test -- --coverage
```

## Module-Specific Information

### ORC (Orchestrator)

The main application that coordinates all other modules. It provides the Electron-based UI and manages workflows.

Key files:
- `src/main.js` - Entry point
- `src/adapters/` - Adapter implementations
- `src/components/` - UI components
- `src/controllers/` - Controller logic

### SPM (System of Memory Persistence)

Handles data persistence and storage operations.

Key files:
- `src/index.js` - Main module entry point
- `src/modules/` - Individual storage modules
- `src/services/` - Data services

### TSPM (Telecommunication to SPM)

Provides communication layer between modules and SPM.

Key files:
- `src/index.js` - Main adapter
- `src/core/` - Core functionality
- `src/utils/` - Utility functions

### REyG (Reconocimiento de Entidades y Guionizado)

Processes text content to identify entities and segment scenes.

Key files:
- `src/index.js` - Main module
- `src/processors/` - Text processing logic
- `src/models/` - Data models

### GCM (Gestión de Contenido Multimedia)

Generates multimedia content including images and audio.

Key files:
- `src/index.js` - Main module
- `src/generators/` - Content generators
- `src/services/` - External service integrations

### EMV (Ensamblador de Videos)

Handles video assembly and processing.

Key files:
- `src/index.js` - Main module
- `src/processors/` - Video processing logic
- `src/utils/` - Utility functions

### RECM (Reensamblador y Editor de Contenido Multimedia)

Provides advanced editing capabilities for multimedia content.

Key files:
- `src/index.js` - Main module
- `src/editors/` - Content editors
- `src/filters/` - Filter implementations

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests
5. Update documentation
6. Submit a pull request

### Pull Request Guidelines

1. Include a clear description of the changes
2. Reference any related issues
3. Ensure all tests pass
4. Follow the coding style guidelines
5. Update documentation as needed

## Troubleshooting

### Common Issues

1. **Dependency Issues**: Run `npx lerna bootstrap` to reinstall dependencies
2. **Test Failures**: Check that all environment variables are set correctly
3. **Build Errors**: Ensure Node.js version is 16 or higher

### Getting Help

1. Check the documentation in the `docs/` directory
2. Review existing issues on GitHub
3. Contact the maintainers

## Release Process

The project uses semantic versioning and automated releases:

1. Changes are merged to the main branch
2. GitHub Actions automatically creates releases
3. Packages are published to npm

## Code of Conduct

Please follow our code of conduct when contributing to this project. Be respectful, inclusive, and professional in all interactions.