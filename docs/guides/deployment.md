# Webtoon Narrador Deployment and Configuration Guide

This guide provides instructions for deploying and configuring the Webtoon Narrador system.

## System Requirements

### Minimum Requirements
- **CPU**: 2 cores
- **RAM**: 4 GB
- **Disk Space**: 10 GB free space
- **Operating System**: Windows 10+, macOS 10.14+, or Ubuntu 18.04+
- **Node.js**: Version 16 or higher
- **npm**: Version 7 or higher

### Recommended Requirements
- **CPU**: 4 cores or more
- **RAM**: 8 GB or more
- **Disk Space**: 50 GB free space (for media storage)
- **GPU**: CUDA-compatible GPU for accelerated processing (optional)

## Installation Options

### Local Development Installation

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

4. Start the application:
   ```bash
   cd packages/orc
   npm start
   ```

### Production Deployment

For production deployment, follow these steps:

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/webtoon-narrador.git
   cd webtoon-narrador
   ```

2. Install dependencies:
   ```bash
   npm ci
   ```

3. Bootstrap the monorepo:
   ```bash
   npx lerna bootstrap --ci
   ```

4. Build the application:
   ```bash
   cd packages/orc
   npm run build
   ```

5. Start the application:
   ```bash
   npm run start:prod
   ```

## Configuration

### Environment Variables

The system can be configured using environment variables. Create a `.env` file in the root directory of each package:

#### ORC (Orchestrator) Configuration
```env
# Server Configuration
PORT=3000
HOST=localhost

# SPM Configuration
SPM_HOST=localhost
SPM_PORT=5432
SPM_DATABASE=webtoon_narrador
SPM_USERNAME=webtoon_user
SPM_PASSWORD=secure_password

# Logging Configuration
LOG_LEVEL=info
LOG_FILE_PATH=./logs/app.log

# Feature Flags
ENABLE_OPTIONAL_FEATURES=true
CACHE_ENABLED=true
CACHE_TIMEOUT=300000

# Retry Configuration
MAX_RETRIES=3
RETRY_DELAY=1000
```

#### SPM (System of Memory Persistence) Configuration
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=webtoon_narrador
DB_USER=webtoon_user
DB_PASSWORD=secure_password

# Storage Configuration
STORAGE_PATH=./data
MAX_STORAGE_SIZE=1073741824  # 1GB in bytes

# Performance Configuration
CONNECTION_POOL_SIZE=10
QUERY_TIMEOUT=30000  # 30 seconds
```

#### TSPM Configuration
```env
# Connection Configuration
TSPM_HOST=localhost
TSPM_PORT=8080

# Security Configuration
API_KEY=your_api_key_here
ENCRYPTION_KEY=your_encryption_key_here

# Performance Configuration
MAX_CONCURRENT_REQUESTS=50
REQUEST_TIMEOUT=60000  # 60 seconds
```

### Configuration Files

Each module can also be configured using JSON configuration files:

#### ORC Configuration (`packages/orc/config.json`)
```json
{
  "server": {
    "port": 3000,
    "host": "localhost"
  },
  "spm": {
    "host": "localhost",
    "port": 5432,
    "database": "webtoon_narrador",
    "username": "webtoon_user",
    "password": "secure_password"
  },
  "logging": {
    "level": "info",
    "filePath": "./logs/app.log"
  },
  "features": {
    "enableOptionalFeatures": true,
    "cacheEnabled": true,
    "cacheTimeout": 300000
  },
  "retry": {
    "maxRetries": 3,
    "retryDelay": 1000
  }
}
```

#### SPM Configuration (`packages/spm/config.json`)
```json
{
  "database": {
    "host": "localhost",
    "port": 5432,
    "name": "webtoon_narrador",
    "user": "webtoon_user",
    "password": "secure_password"
  },
  "storage": {
    "path": "./data",
    "maxSize": 1073741824
  },
  "performance": {
    "connectionPoolSize": 10,
    "queryTimeout": 30000
  }
}
```

## Docker Deployment

The system can be deployed using Docker for easier management and scalability.

### Docker Compose Setup

Create a `docker-compose.yml` file:

```yaml
version: '3.8'

services:
  webtoon-narrador-orc:
    build: ./packages/orc
    ports:
      - "3000:3000"
    environment:
      - SPM_HOST=webtoon-narrador-spm
      - SPM_PORT=5432
      - LOG_LEVEL=info
    depends_on:
      - webtoon-narrador-spm
    volumes:
      - ./data:/app/data
      - ./logs:/app/logs

  webtoon-narrador-spm:
    build: ./packages/spm
    environment:
      - DB_HOST=postgres
      - DB_PORT=5432
      - DB_NAME=webtoon_narrador
      - DB_USER=webtoon_user
      - DB_PASSWORD=secure_password
    depends_on:
      - postgres
    volumes:
      - spm-data:/app/data

  postgres:
    image: postgres:13
    environment:
      - POSTGRES_DB=webtoon_narrador
      - POSTGRES_USER=webtoon_user
      - POSTGRES_PASSWORD=secure_password
    volumes:
      - postgres-data:/var/lib/postgresql/data

volumes:
  spm-data:
  postgres-data:
```

### Building Docker Images

To build Docker images for each module:

```bash
# Build ORC
cd packages/orc
docker build -t webtoon-narrador-orc .

# Build SPM
cd packages/spm
docker build -t webtoon-narrador-spm .
```

### Running with Docker

```bash
docker-compose up -d
```

## Kubernetes Deployment

For large-scale deployments, Kubernetes can be used:

### Deployment YAML

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: webtoon-narrador-orc
spec:
  replicas: 1
  selector:
    matchLabels:
      app: webtoon-narrador-orc
  template:
    metadata:
      labels:
        app: webtoon-narrador-orc
    spec:
      containers:
      - name: orc
        image: webtoon-narrador-orc:latest
        ports:
        - containerPort: 3000
        env:
        - name: SPM_HOST
          value: webtoon-narrador-spm
        - name: LOG_LEVEL
          value: info
        volumeMounts:
        - name: data
          mountPath: /app/data
        - name: logs
          mountPath: /app/logs
      volumes:
      - name: data
        persistentVolumeClaim:
          claimName: webtoon-narrador-data
      - name: logs
        persistentVolumeClaim:
          claimName: webtoon-narrador-logs
---
apiVersion: v1
kind: Service
metadata:
  name: webtoon-narrador-orc
spec:
  selector:
    app: webtoon-narrador-orc
  ports:
    - protocol: TCP
      port: 3000
      targetPort: 3000
  type: LoadBalancer
```

## Performance Tuning

### Memory Optimization

Adjust Node.js memory limits for large operations:

```bash
node --max-old-space-size=8192 packages/orc/main.js
```

### Database Optimization

For PostgreSQL databases used by SPM:

1. Increase shared_buffers:
   ```sql
   ALTER SYSTEM SET shared_buffers = '256MB';
   ```

2. Increase work_mem:
   ```sql
   ALTER SYSTEM SET work_mem = '16MB';
   ```

3. Enable parallel processing:
   ```sql
   ALTER SYSTEM SET max_parallel_workers_per_gather = 4;
   ```

### Caching Configuration

Adjust caching settings in configuration files:

```json
{
  "cache": {
    "enabled": true,
    "timeout": 600000,
    "maxSize": 1000
  }
}
```

## Monitoring and Logging

### Log Levels

The system supports the following log levels:
- `error`: Critical errors that require immediate attention
- `warn`: Warning messages for potential issues
- `info`: General information about system operations
- `debug`: Detailed debugging information
- `trace`: Very detailed tracing information

### Log Rotation

Configure log rotation to prevent disk space issues:

```json
{
  "logging": {
    "level": "info",
    "filePath": "./logs/app.log",
    "maxFileSize": "100MB",
    "maxFiles": 10,
    "compress": true
  }
}
```

### Performance Metrics

Enable performance metrics collection:

```json
{
  "metrics": {
    "enabled": true,
    "endpoint": "/metrics",
    "collectInterval": 60000
  }
}
```

## Backup and Recovery

### Database Backup

For PostgreSQL databases:

```bash
pg_dump -h localhost -U webtoon_user -d webtoon_narrador > backup.sql
```

### Data Backup

Regularly backup the data directory:

```bash
tar -czf data-backup-$(date +%Y%m%d).tar.gz ./data
```

### Recovery Process

To restore from backup:

1. Stop the application
2. Restore the database:
   ```bash
   psql -h localhost -U webtoon_user -d webtoon_narrador < backup.sql
   ```
3. Restore data files:
   ```bash
   tar -xzf data-backup-20230101.tar.gz
   ```
4. Start the application

## Security Configuration

### Authentication

Configure API key authentication:

```env
API_KEY_REQUIRED=true
API_KEYS=your_api_key_1,your_api_key_2
```

### Encryption

Enable data encryption:

```env
ENCRYPTION_ENABLED=true
ENCRYPTION_KEY=your_32_byte_encryption_key_here
```

### CORS Configuration

Configure CORS settings:

```json
{
  "cors": {
    "origin": ["https://yourdomain.com"],
    "methods": ["GET", "POST", "PUT", "DELETE"],
    "allowedHeaders": ["Content-Type", "Authorization"],
    "credentials": true
  }
}
```

## Troubleshooting

### Common Issues

1. **Database Connection Failed**:
   - Check database credentials in configuration
   - Verify database server is running
   - Check network connectivity

2. **Insufficient Memory**:
   - Increase Node.js memory limit
   - Reduce concurrent operations
   - Add more RAM to the system

3. **Performance Issues**:
   - Enable caching
   - Optimize database queries
   - Add indexes to frequently queried fields

### Log Analysis

Check logs for error messages:
```bash
tail -f ./logs/app.log
```

Look for patterns in error messages to identify root causes.

## Maintenance

### Regular Maintenance Tasks

1. **Log Cleanup**:
   ```bash
   find ./logs -name "*.log" -mtime +30 -delete
   ```

2. **Database Maintenance**:
   ```sql
   VACUUM ANALYZE;
   ```

3. **Data Cleanup**:
   Regularly remove temporary files and old cache entries.

### Updates

To update to the latest version:

1. Pull the latest code:
   ```bash
   git pull origin main
   ```

2. Install updated dependencies:
   ```bash
   npm install
   npx lerna bootstrap
   ```

3. Restart the application

### Monitoring Scripts

Create monitoring scripts to check system health:

```bash
#!/bin/bash
# check-health.sh

# Check if services are running
if ! pgrep -f "webtoon-narrador" > /dev/null; then
  echo "Webtoon Narrador is not running"
  exit 1
fi

# Check disk space
DISK_USAGE=$(df / | tail -1 | awk '{print $5}' | sed 's/%//')
if [ $DISK_USAGE -gt 90 ]; then
  echo "Warning: Disk usage is ${DISK_USAGE}%"
fi

echo "System health check passed"
```

Schedule this script to run regularly using cron:
```bash
*/30 * * * * /path/to/check-health.sh
```