# Project Review and OrC Module Implementation

## 1. Overview

This document provides a comprehensive review of the Webtoon Narrador project and outlines the implementation plan for the missing OrC (Orquestador Central) module. The OrC module serves as the central orchestrator that bridges all other modules with the user interface, providing a cohesive user experience and workflow coordination.

### Project Structure Review

The Webtoon Narrador project is organized as a monorepo with the following implemented modules:

1. **SPM** (@webtoon-narrador/spm) - Sistema de Persistencia de Memoria (Core persistence system)
2. **REyG** (@webtoon-narrador/reyg) - Reconocimiento de Entidades y Guionizado (Entity recognition and scripting)
3. **GCM** (@webtoon-narrador/gcm) - Gestión de Contenido Multimedia (Multimedia content management)
4. **EmV** (@webtoon-narrador/emv) - Ensamblador de Videos (Video assembler)
5. **RECM** (@webtoon-narrador/recm) - Reensamblador y Editor de Contenido Multimedia (Multimedia content editor)
6. **TSPM** (@webtoon-narrador/tspm) - Telecomunicacion al SPM (Centralized SPM communication layer)

### Missing Module

7. **OrC** (@webtoon-narrador/orc) - Orquestador Central (UI and workflow coordinator) - **Not yet implemented**

### Refinements Needed

During the review, several inconsistencies were identified that need to be addressed:

1. **RECM Module Integration**: The RECM module is still using a direct SPM integration instead of the TSPM module, creating inconsistency with other modules.
2. **TSPM Adoption**: While TSPM has been implemented as a centralized communication layer, not all modules have been updated to use it consistently.
3. **Configuration Management**: Each module has its own configuration approach, which could be standardized for better maintainability.

## 2. Architecture

### 2.1 Current System Architecture

The system follows a modular architecture where each module has a specific responsibility. However, inconsistencies have been identified in the integration approach:

```mermaid
graph TD
    A[User Interface] --> B[OrC - Orquestador Central]
    B --> C[RECM - Editor]
    B --> D[EmV - Video Assembler]
    B --> E[GCM - Content Manager]
    B --> F[REyG - Entity Recognition]
    B --> G[SPM - Persistence]
    B --> H[TSPM - SPM Communication]
    
    C --> I[Direct SPM Integration - Inconsistent]
    D --> J[TSPM Integration - Consistent]
    E --> K[TSPM Integration - Consistent]
    F --> L[TSPM Integration - Consistent]
    G --> M[(Database)]
    H --> G
```

### 2.2 Recommended Architecture

To address the inconsistencies, all modules should use the TSPM as the unified communication layer:

```mermaid
graph TD
    A[User Interface] --> B[OrC - Orquestador Central]
    B --> C[RECM - Editor]
    B --> D[EmV - Video Assembler]
    B --> E[GCM - Content Manager]
    B --> F[REyG - Entity Recognition]
    B --> G[TSPM - SPM Communication]
    
    C --> G
    D --> G
    E --> G
    F --> G
    G --> H[SPM - Persistence]
    H --> I[(Database)]
```

### 2.3 OrC Module Architecture

The OrC module will act as the central hub that coordinates all other modules and provides the user interface:

```mermaid
graph TD
    A[User Interface] --> B[OrC Module]
    B --> C[Workflow Manager]
    B --> D[UI Controller]
    B --> E[Module Coordinator]
    B --> F[Monitoring & Metrics]
    
    E --> G[SPM Adapter]
    E --> H[REyG Adapter]
    E --> I[GCM Adapter]
    E --> J[EmV Adapter]
    E --> K[RECM Adapter]
    E --> L[TSPM Adapter]
    
    G --> M[TSPM Module]
    H --> M
    I --> M
    J --> M
    K --> M
    L --> M
    
    M --> N[SPM Module]
    N --> O[(Database)]
```

## 3. OrC Module Implementation

### 3.1 Module Structure

```
orc/
├── src/
│   ├── core/
│   │   ├── workflow-manager.js      # Workflow coordination
│   │   ├── module-coordinator.js    # Module communication
│   │   └── ui-controller.js         # UI state management
│   ├── adapters/
│   │   ├── spm-adapter.js           # SPM module adapter
│   │   ├── reyg-adapter.js          # REyG module adapter
│   │   ├── gcm-adapter.js           # GCM module adapter
│   │   ├── emv-adapter.js           # EmV module adapter
│   │   ├── recm-adapter.js          # RECM module adapter
│   │   └── tspm-adapter.js          # TSPM module adapter
│   ├── ui/
│   │   ├── components/              # UI components
│   │   ├── views/                   # View templates
│   │   └── styles/                  # Styling
│   ├── monitoring/
│   │   ├── logger.js                # Logging system
│   │   ├── metrics.js               # Performance metrics
│   │   └── error-handler.js         # Error management
│   ├── config/
│   │   └── orc-config.js            # Configuration
│   └── index.js                     # Entry point
├── tests/                           # Unit and integration tests
├── examples/                        # Usage examples
├── docs/                            # Documentation
├── package.json                     # Dependencies and scripts
└── README.md                        # Module documentation
```

### 3.2 Core Components

#### 3.2.1 Workflow Manager
- Coordinates the execution flow between modules
- Manages project lifecycle from creation to completion
- Handles dependencies between different processing steps
- Implements error recovery and retry mechanisms

#### 3.2.2 UI Controller
- Manages the user interface state
- Handles user interactions and input validation
- Provides real-time feedback on processing status
- Implements responsive design principles

#### 3.2.3 Module Coordinator
- Provides unified interface to all other modules
- Handles module initialization and shutdown
- Manages data flow between modules
- Implements module-specific error handling

### 3.3 Module Adapters

Each adapter will provide a simplified interface to its respective module. All adapters will use TSPM as the communication layer to ensure consistency:

#### 3.3.1 SPM Adapter
- Project creation and management
- Data retrieval and storage
- Version control operations
- Uses TSPM for all SPM communications

#### 3.3.2 REyG Adapter
- Text processing and entity extraction
- Scene segmentation
- Narrative analysis
- Standardized interface to REyG module

#### 3.3.3 GCM Adapter
- Content generation requests
- Media file management
- External service integration
- Uses TSPM for SPM communications

#### 3.3.4 EmV Adapter
- Video processing and assembly
- Image enhancement
- Media format conversion
- Uses TSPM for SPM communications

#### 3.3.5 RECM Adapter
- Content editing operations
- Version management
- Metadata updates
- Updated to use TSPM instead of direct SPM integration

#### 3.3.6 TSPM Adapter
- Centralized communication with SPM
- Caching and performance optimization
- Error handling and logging
- Provides unified interface for all SPM operations

## 4. Refinements Needed in Existing Modules

Before implementing the OrC module, several refinements need to be made to existing modules to ensure consistency:

### 4.1 RECM Module Refinement
The RECM module currently uses a direct SPM integration instead of the TSPM module. This inconsistency needs to be addressed by:

1. Updating the RECM module to use TSPM for all SPM communications
2. Removing the direct SPM adapter
3. Ensuring all RECM operations go through TSPM

### 4.2 Standardizing Module Interfaces
All modules should follow a consistent initialization and shutdown pattern:

```javascript
// Standard module interface
class Module {
  async initialize(config) {
    // Initialize module with configuration
  }
  
  async close() {
    // Clean up resources
  }
  
  // Module-specific methods
}
```

### 4.3 Configuration Standardization
All modules should use a consistent configuration approach:

1. Environment variable support
2. Configuration file support
3. Default values for all settings
4. Validation of configuration parameters

## 5. API Endpoints Reference

### 5.1 Project Management
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/projects` | GET | List all projects |
| `/api/projects` | POST | Create new project |
| `/api/projects/{id}` | GET | Get project details |
| `/api/projects/{id}` | PUT | Update project |
| `/api/projects/{id}` | DELETE | Delete project |

### 5.2 Text Processing
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/projects/{id}/process` | POST | Process text content |
| `/api/projects/{id}/entities` | POST | Extract entities |
| `/api/projects/{id}/scenes` | POST | Segment scenes |

### 5.3 Content Generation
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/projects/{id}/content` | POST | Generate content |
| `/api/projects/{id}/prompts` | POST | Generate prompts |
| `/api/projects/{id}/media` | GET | List generated media |

### 5.4 Video Assembly
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/projects/{id}/videos/scenes` | POST | Process scene videos |
| `/api/projects/{id}/videos/chapters` | POST | Create chapter videos |

### 5.5 Content Editing
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/projects/{id}/edit/video` | POST | Edit video content |
| `/api/projects/{id}/edit/audio` | POST | Edit audio content |
| `/api/projects/{id}/edit/image` | POST | Edit image content |
| `/api/projects/{id}/edit/metadata` | POST | Edit metadata |

## 5. Data Models

### 5.1 Project Model
```javascript
{
  id: string,
  name: string,
  description: string,
  createdAt: Date,
  updatedAt: Date,
  status: 'created' | 'processing' | 'completed' | 'error',
  progress: number
}
```

### 5.2 Text Content Model
```javascript
{
  id: string,
  projectId: string,
  content: string,
  processed: boolean,
  entities: Array,
  scenes: Array
}
```

### 5.3 Media Asset Model
```javascript
{
  id: string,
  projectId: string,
  type: 'image' | 'audio' | 'video',
  path: string,
  metadata: Object,
  createdAt: Date,
  version: number
}
```

## 6. UI Component Architecture

### 6.1 Component Hierarchy
```
App
├── Header
├── Sidebar
├── ProjectDashboard
│   ├── ProjectList
│   ├── ProjectCreationForm
│   └── ProjectSummary
├── TextProcessor
│   ├── TextInput
│   ├── EntityViewer
│   └── SceneViewer
├── ContentGenerator
│   ├── PromptGenerator
│   ├── MediaGallery
│   └── GenerationStatus
├── VideoAssembler
│   ├── SceneProcessor
│   └── ChapterAssembler
├── ContentEditor
│   ├── VideoEditor
│   ├── AudioEditor
│   ├── ImageEditor
│   └── MetadataEditor
└── Footer
```

### 6.2 State Management
- Global state for project data and user preferences
- Local state for UI components and forms
- Real-time updates for processing status
- Error state management

## 7. Monitoring & Metrics

### 7.1 Performance Metrics
- Processing time per module
- Memory usage monitoring
- API response times
- Error rates and recovery statistics

### 7.2 Logging
- Structured logging for all operations
- Error tracking and reporting
- Audit trail for user actions
- Debug information for troubleshooting

## 8. Testing Strategy

### 8.1 Unit Testing
- Test each adapter interface
- Validate workflow logic
- Test error handling scenarios
- Verify data transformations

### 8.2 Integration Testing
- Test module communication
- Validate end-to-end workflows
- Test error recovery mechanisms
- Verify data consistency

### 8.3 UI Testing
- Component rendering tests
- User interaction tests
- Responsive design validation
- Accessibility compliance

## 10. Implementation Plan

### Phase 0: Module Refinements (Pre-requisite)
1. Update RECM module to use TSPM instead of direct SPM integration
2. Standardize module interfaces across all modules
3. Implement consistent configuration management
4. Verify all modules work correctly with TSPM

### Phase 1: Core Infrastructure
1. Create module structure and package configuration
2. Implement basic module adapters
3. Develop workflow manager
4. Set up monitoring and logging

### Phase 2: UI Development
1. Create UI component structure
2. Implement state management
3. Develop main views and navigation
4. Add styling and responsive design

### Phase 3: Integration
1. Connect adapters to actual modules
2. Implement data flow between components
3. Add error handling and recovery
4. Optimize performance

### Phase 4: Testing & Refinement
1. Conduct unit testing
2. Perform integration testing
3. Execute UI testing
4. Refine based on feedback

## 11. Dependencies

### Runtime Dependencies
- Express.js for backend API
- React for frontend UI
- Socket.io for real-time updates
- Material-UI for UI components
- Axios for HTTP requests
- @webtoon-narrador/tspm for SPM communication

### Development Dependencies
- Jest for testing
- Webpack for bundling
- ESLint for code quality
- Prettier for code formatting

## 12. Configuration

### Environment Variables
```env
ORC_PORT=3000
ORC_DEBUG=true
ORC_LOG_LEVEL=info
SPM_PATH=../spm
```

### Configuration File
```javascript
{
  server: {
    port: 3000,
    host: 'localhost'
  },
  modules: {
    spm: { path: '../spm' },
    reyg: { path: '../reyg' },
    gcm: { path: '../gcm' },
    emv: { path: '../emv' },
    recm: { path: '../recm' },
    tspm: { path: '../tspm' }
  },
  ui: {
    theme: 'dark',
    language: 'es'
  }
}
```