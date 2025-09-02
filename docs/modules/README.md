# Module Documentation

This directory contains detailed API documentation for each module in the Webtoon Narrador system.

## Adapter Modules

- [SPM Adapter API](./spm-adapter-api.md) - System of Memory Persistence Adapter
- [TSPM Adapter API](./tspm-adapter-api.md) - Telecommunication to System of Memory Persistence Adapter
- [REyG Adapter API](./reyg-adapter-api.md) - Reconocimiento de Entidades y Guionizado Adapter
- [GCM Adapter API](./gcm-adapter-api.md) - Gestión de Contenido Multimedia Adapter
- [EMV Adapter API](./emv-adapter-api.md) - Ensamblador de Videos Adapter
- [RECM Adapter API](./recm-adapter-api.md) - Reensamblador y Editor de Contenido Multimedia Adapter

## Overview

Each adapter provides a standardized interface for interacting with its respective module, implementing:

- Error handling and validation
- Retry mechanisms
- Caching where appropriate
- Consistent API patterns

## Common Patterns

All adapters follow similar patterns:

1. **Constructor** - Takes required dependencies and configuration
2. **initialize()** - Initializes the adapter and underlying module
3. **close()** - Cleans up resources and closes connections
4. **Error Handling** - Comprehensive error handling with meaningful messages
5. **Retry Logic** - Configurable retry mechanisms for transient failures
6. **Validation** - Input validation for all public methods

For detailed information about each adapter's API, please refer to the individual documentation files linked above.