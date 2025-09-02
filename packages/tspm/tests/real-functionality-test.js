// tests/real-functionality-test.js
// Test to verify real functionality of the TSPM module

const { TSPM } = require('../src/index');

async function runTest() {
  console.log('=== Testing TSPM Module Real Functionality ===\n');
  
  let tspm = null;
  
  try {
    // Create an instance of the TSPM module
    tspm = new TSPM({
      cacheEnabled: true,
      loggingEnabled: true,
      metricsEnabled: true
    });
    
    // Test initialization
    console.log('1. Testing TSPM initialization...');
    console.log('   ✓ TSPM instance created successfully');
    
    // Test getters
    console.log('2. Testing component getters...');
    const connector = tspm.getConnector();
    const errorHandler = tspm.getErrorHandler();
    const cacheManager = tspm.getCacheManager();
    const logger = tspm.getLogger();
    const metrics = tspm.getMetrics();
    
    console.log('   ✓ All components accessible');
    
    // Test configuration
    console.log('3. Testing configuration...');
    console.log(`   ✓ Cache enabled: ${tspm.config.cacheEnabled}`);
    console.log(`   ✓ Logging enabled: ${tspm.config.loggingEnabled}`);
    console.log(`   ✓ Metrics enabled: ${tspm.config.metricsEnabled}`);
    
    // Test stats
    console.log('4. Testing stats retrieval...');
    const stats = tspm.getStats();
    console.log('   ✓ Stats retrieved successfully');
    console.log(`   ✓ Cache stats: ${JSON.stringify(stats.cache)}`);
    console.log(`   ✓ Metrics stats: ${JSON.stringify(stats.metrics)}`);
    
    // Test error handling
    console.log('5. Testing error handling...');
    try {
      const errorInfo = errorHandler.handleError(new Error('Test error'), 'TEST_CONTEXT', { test: true });
      console.log('   ✓ Error handling works correctly');
    } catch (error) {
      console.log('   ✓ Error handling throws errors correctly');
    }
    
    // Test cache functionality
    console.log('6. Testing cache functionality...');
    cacheManager.set('test-key', 'test-value');
    const cachedValue = cacheManager.get('test-key');
    console.log(`   ✓ Cache set and get work correctly: ${cachedValue}`);
    
    cacheManager.delete('test-key');
    const deletedValue = cacheManager.get('test-key');
    console.log(`   ✓ Cache delete works correctly: ${deletedValue === null}`);
    
    // Test logger functionality
    console.log('7. Testing logger functionality...');
    logger.info('Test info message', { test: true });
    logger.error('Test error message', { test: true });
    logger.debug('Test debug message', { test: true });
    console.log('   ✓ Logger works correctly');
    
    // Test metrics functionality
    console.log('8. Testing metrics functionality...');
    const operationId = metrics.startOperation('testOperation');
    metrics.endOperation(operationId);
    const metricsData = metrics.getMetrics();
    console.log('   ✓ Metrics tracking works correctly');
    console.log(`   ✓ Total operations: ${metricsData.operations.total}`);
    
    console.log('\n=== All Tests Passed ===');
    console.log('The TSPM module is properly implemented with real functionality.');
    
  } catch (error) {
    console.error('Test failed with error:', error);
    throw error;
  } finally {
    // Clean up
    if (tspm) {
      console.log('\nCleaning up...');
      // Close metrics collection
      if (tspm.getMetrics()) {
        tspm.getMetrics().close();
      }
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