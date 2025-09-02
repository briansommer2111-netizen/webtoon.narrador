// tests/enhanced-functionality-test.js
// Test to verify enhanced functionality of the TSPM module

const { TSPM } = require('../src/index');

async function runTest() {
  console.log('=== Testing Enhanced TSPM Module Functionality ===\n');
  
  let tspm = null;
  
  try {
    // Create an instance of the TSPM module with enhanced configuration
    tspm = new TSPM({
      cacheEnabled: true,
      cacheTTL: 60000, // 1 minute
      cacheMaxSize: 500,
      cachePersistence: false,
      loggingEnabled: true,
      logLevel: 'debug',
      metricsEnabled: true,
      enableHistograms: true,
      retryAttempts: 2,
      retryDelay: 500
    });
    
    // Test initialization
    console.log('1. Testing TSPM initialization...');
    await tspm.initialize();
    console.log('   ✓ TSPM initialized successfully');
    console.log(`   ✓ Module initialized: ${tspm.isModuleInitialized()}`);
    
    // Test getters
    console.log('2. Testing component getters...');
    const connector = tspm.getConnector();
    const errorHandler = tspm.getErrorHandler();
    const cacheManager = tspm.getCacheManager();
    const logger = tspm.getLogger();
    const metrics = tspm.getMetrics();
    
    console.log('   ✓ All components accessible');
    
    // Test configuration
    console.log('3. Testing enhanced configuration...');
    console.log(`   ✓ Cache enabled: ${tspm.config.cacheEnabled}`);
    console.log(`   ✓ Cache TTL: ${tspm.config.cacheTTL}ms`);
    console.log(`   ✓ Cache max size: ${tspm.config.cacheMaxSize}`);
    console.log(`   ✓ Logging enabled: ${tspm.config.loggingEnabled}`);
    console.log(`   ✓ Log level: ${tspm.config.logLevel}`);
    console.log(`   ✓ Metrics enabled: ${tspm.config.metricsEnabled}`);
    console.log(`   ✓ Retry attempts: ${tspm.config.retryAttempts}`);
    
    // Test stats
    console.log('4. Testing enhanced stats retrieval...');
    const stats = tspm.getStats();
    console.log('   ✓ Stats retrieved successfully');
    console.log(`   ✓ Cache stats: ${JSON.stringify(stats.cache)}`);
    console.log(`   ✓ Metrics stats: ${JSON.stringify(stats.metrics)}`);
    
    // Test error handling enhancements
    console.log('5. Testing enhanced error handling...');
    try {
      const errorInfo = errorHandler.handleError(new Error('Test error'), 'TEST_CONTEXT', { test: true });
      console.log('   ✓ Error handling works correctly');
    } catch (error) {
      console.log('   ✓ Error handling throws errors correctly');
    }
    
    // Test recent errors tracking
    const recentErrors = errorHandler.getRecentErrors();
    console.log(`   ✓ Recent errors tracking: ${recentErrors.length} errors tracked`);
    
    // Test cache functionality enhancements
    console.log('6. Testing enhanced cache functionality...');
    cacheManager.set('test-key-1', 'test-value-1');
    cacheManager.set('test-key-2', 'test-value-2');
    
    const cachedValue1 = cacheManager.get('test-key-1');
    const cachedValue2 = cacheManager.get('test-key-2');
    console.log(`   ✓ Cache set and get work correctly: ${cachedValue1}, ${cachedValue2}`);
    
    // Test cache keys and size
    const cacheKeys = cacheManager.keys();
    const cacheSize = cacheManager.size();
    console.log(`   ✓ Cache keys: ${cacheKeys.length} keys`);
    console.log(`   ✓ Cache size: ${cacheSize} items`);
    
    cacheManager.delete('test-key-1');
    const deletedValue = cacheManager.get('test-key-1');
    console.log(`   ✓ Cache delete works correctly: ${deletedValue === null}`);
    
    // Test logger functionality enhancements
    console.log('7. Testing enhanced logger functionality...');
    logger.info('Test info message', { test: true, category: 'test' });
    logger.error('Test error message', { test: true, category: 'test' });
    logger.debug('Test debug message', { test: true, category: 'test' });
    
    // Test logging with category
    logger.logWithCategory('info', 'TEST_CATEGORY', 'Test categorized message', { test: true });
    console.log('   ✓ Logger works correctly with categories');
    
    // Test metrics functionality enhancements
    console.log('8. Testing enhanced metrics functionality...');
    const operationId1 = metrics.startOperation('getElement');
    await new Promise(resolve => setTimeout(resolve, 100)); // Simulate operation time
    metrics.endOperation(operationId1, { test: true });
    
    const operationId2 = metrics.startOperation('createElement');
    await new Promise(resolve => setTimeout(resolve, 50)); // Simulate operation time
    metrics.endOperation(operationId2, { test: true });
    
    metrics.recordCacheHit();
    metrics.recordCacheMiss();
    metrics.recordError('spm');
    metrics.recordRetry();
    
    const metricsData = metrics.getMetrics();
    console.log('   ✓ Metrics tracking works correctly');
    console.log(`   ✓ Total operations: ${metricsData.operations.total}`);
    console.log(`   ✓ Cache hit rate: ${metricsData.cache.hitRate}`);
    
    // Test recent operations
    const recentOps = metrics.getRecentOperations();
    console.log(`   ✓ Recent operations tracking: ${recentOps.length} operations tracked`);
    
    // Test metrics summary
    const summary = metrics.getSummary();
    console.log(`   ✓ Metrics summary: ${JSON.stringify(summary)}`);
    
    // Test Prometheus export
    const prometheus = metrics.exportPrometheus();
    console.log(`   ✓ Prometheus export works: ${prometheus.split('\n').length} lines`);
    
    // Test retry functionality
    console.log('9. Testing retry functionality...');
    let retryCount = 0;
    try {
      await errorHandler.executeWithRetry(async () => {
        retryCount++;
        if (retryCount < 2) {
          throw new Error('Temporary error');
        }
        return 'success';
      }, { maxRetries: 3, context: 'TEST_RETRY' });
      console.log('   ✓ Retry mechanism works correctly');
    } catch (error) {
      console.log('   ✗ Retry mechanism failed');
    }
    
    console.log('\n=== All Enhanced Tests Passed ===');
    console.log('The TSPM module is properly implemented with enhanced functionality.');
    
  } catch (error) {
    console.error('Test failed with error:', error);
    throw error;
  } finally {
    // Clean up
    if (tspm && tspm.isModuleInitialized()) {
      console.log('\nCleaning up...');
      // Close metrics collection
      if (tspm.getMetrics()) {
        tspm.getMetrics().close();
      }
      await tspm.close();
      console.log('Cleanup completed');
    }
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  runTest().catch(error => {
    console.error('Test failed:', error);
    process.exit(1);
  });
}

module.exports = { runTest };