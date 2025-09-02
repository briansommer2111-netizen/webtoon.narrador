# Estructura del proyecto SPM

SPM/
├── README.md
├── package.json
├── src/
│   ├── index.js
│   ├── config/
│   │   └── database.js
│   ├── modules/
│   │   ├── chronological-database/
│   │   │   ├── index.js
│   │   │   ├── entity-manager.js
│   │   │   ├── version-manager.js
│   │   │   └── relationship-manager.js
│   │   ├── multimedia-storage/
│   │   │   ├── index.js
│   │   │   ├── file-manager.js
│   │   │   ├── metadata-manager.js
│   │   │   └── storage-organizer.js
│   │   └── business-logic/
│   │       ├── index.js
│   │       ├── project-service.js
│   │       ├── entity-service.js
│   │       ├── media-service.js
│   │       └── version-service.js
│   └── utils/
│       ├── logger.js
│       └── helpers.js
├── data/
│   └── database.sqlite
├── media/
│   ├── projects/
│   ├── entities/
│   └── temporary/
└── tests/
    ├── unit/
    └── integration/