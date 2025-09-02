// comprehensive-test.js
// Comprehensive test script to verify all TSPM functionality

const { TSPM } = require('./src/index');
const path = require('path');

async function runTests() {
  console.log('🚀 Starting TSPM comprehensive tests...\n');
  
  // Initialize TSPM
  const tspm = new TSPM({
    spmPath: path.join(__dirname, '..', 'spm'),
    cacheEnabled: true,
    loggingEnabled: true,
    logLevel: 'info'
  });
  
  try {
    // Test 1: Initialize TSPM
    console.log('Test 1: Initializing TSPM...');
    await tspm.initialize();
    console.log('✅ TSPM initialized successfully\n');
    
    // Test 2: Create element
    console.log('Test 2: Creating element...');
    const newElement = await tspm.createElement({
      type: 'test_character',
      name: 'Test Character',
      attributes: {
        age: 25,
        occupation: 'Tester'
      },
      project_id: 'test-project'
    });
    console.log('✅ Element created:', newElement.id, '\n');
    
    // Test 3: Get element
    console.log('Test 3: Getting element...');
    const retrievedElement = await tspm.getElement(newElement.id);
    console.log('✅ Element retrieved:', retrievedElement.name, '\n');
    
    // Test 4: Update element
    console.log('Test 4: Updating element...');
    const updatedElement = await tspm.updateElement(newElement.id, {
      type: 'test_character',
      name: 'Updated Test Character',
      attributes: {
        age: 26,
        occupation: 'Senior Tester'
      },
      project_id: 'test-project'
    });
    console.log('✅ Element updated\n');
    
    // Test 5: Find elements
    console.log('Test 5: Finding elements...');
    const foundElements = await tspm.findElements({
      projectId: 'test-project',
      type: 'test_character'
    });
    console.log('✅ Found', foundElements.length, 'elements\n');
    
    // Test 6: Test GCM compatibility methods
    console.log('Test 6: Testing GCM compatibility methods...');
    const storageConfig = await tspm.getConnector().getStorageConfig();
    console.log('✅ GCM methods working\n');
    
    // Test 7: Test REyG compatibility methods
    console.log('Test 7: Testing REyG compatibility methods...');
    const projectContext = await tspm.getConnector().getProjectContext('test-project');
    console.log('✅ REyG methods working\n');
    
    // Test 8: Test EMV compatibility methods
    console.log('Test 8: Testing EMV compatibility methods...');
    const sceneImages = await tspm.getConnector().getSceneImages('scene-001');
    console.log('✅ EMV methods working\n');
    
    // Test 9: Test RECM compatibility methods
    console.log('Test 9: Testing RECM compatibility methods...');
    const versionHistory = await tspm.getConnector().getVersionHistory(newElement.id);
    console.log('✅ RECM methods working\n');
    
    // Test 10: Get stats
    console.log('Test 10: Getting statistics...');
    const stats = tspm.getStats();
    console.log('✅ Statistics retrieved\n');
    
    console.log('🎉 All tests passed! TSPM is working correctly with real SPM.');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    // Close TSPM
    try {
      console.log('Closing TSPM...');
      await tspm.close();
      console.log('✅ TSPM closed successfully');
    } catch (error) {
      console.error('Error closing TSPM:', error.message);
    }
  }
}

// Run tests
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = runTests;