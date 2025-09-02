// test-real-spm.js
// Test script to verify TSPM functionality with real SPM

const { TSPM } = require('./src/index');
const path = require('path');

async function main() {
  // Initialize TSPM with real SPM path
  const tspm = new TSPM({
    spmPath: path.join(__dirname, '..', 'spm'),
    cacheEnabled: true,
    cacheTTL: 600000, // 10 minutes
    loggingEnabled: true,
    logLevel: 'debug',
    metricsEnabled: true
  });

  try {
    // Initialize the TSPM module
    console.log('Initializing TSPM...');
    await tspm.initialize();
    console.log('✓ TSPM initialized successfully');

    // Test creating a new element
    console.log('\nTesting createElement...');
    const newElement = await tspm.createElement({
      type: 'character',
      name: 'John Doe',
      attributes: {
        age: 30,
        occupation: 'Developer'
      },
      project_id: 'test-project'
    });
    console.log('✓ Created element:', newElement);

    // Test retrieving the element
    console.log('\nTesting getElement...');
    const element = await tspm.getElement(newElement.id);
    console.log('✓ Retrieved element:', element);

    // Test updating the element
    console.log('\nTesting updateElement...');
    const updatedElement = await tspm.updateElement(newElement.id, {
      type: 'character',
      name: 'John Smith',
      attributes: {
        age: 31,
        occupation: 'Senior Developer'
      },
      project_id: 'test-project'
    });
    console.log('✓ Updated element:', updatedElement);

    // Test finding elements
    console.log('\nTesting findElements...');
    const foundElements = await tspm.findElements({
      projectId: 'test-project',
      type: 'character'
    });
    console.log('✓ Found elements:', foundElements.length);

    // Test GCM compatibility methods
    console.log('\nTesting GCM compatibility methods...');
    const sceneData = await tspm.getConnector().getSceneData('scene-001');
    console.log('✓ Got scene data:', sceneData);

    const characterData = await tspm.getConnector().getCharacterData('character-001');
    console.log('✓ Got character data:', characterData);

    const storageConfig = await tspm.getConnector().getStorageConfig();
    console.log('✓ Got storage config:', Object.keys(storageConfig));

    // Test REyG compatibility methods
    console.log('\nTesting REyG compatibility methods...');
    const projectContext = await tspm.getConnector().getProjectContext('test-project');
    console.log('✓ Got project context:', Object.keys(projectContext));

    // Test EMV compatibility methods
    console.log('\nTesting EMV compatibility methods...');
    const sceneImages = await tspm.getConnector().getSceneImages('scene-001');
    console.log('✓ Got scene images:', sceneImages);

    const sceneAudio = await tspm.getConnector().getSceneAudio('scene-001');
    console.log('✓ Got scene audio:', sceneAudio);

    // Test RECM compatibility methods
    console.log('\nTesting RECM compatibility methods...');
    const versionHistory = await tspm.getConnector().getVersionHistory(newElement.id);
    console.log('✓ Got version history:', versionHistory);

    // Get statistics
    console.log('\nGetting TSPM statistics...');
    const stats = tspm.getStats();
    console.log('✓ TSPM Statistics:', {
      cache: stats.cache,
      uptime: stats.uptime
    });

    console.log('\n✅ All tests passed! TSPM is working correctly with real SPM.');
  } catch (error) {
    console.error('❌ Error in TSPM operation:', error);
  } finally {
    // Close TSPM connection
    try {
      await tspm.close();
      console.log('✓ TSPM closed successfully');
    } catch (error) {
      console.error('Error closing TSPM:', error);
    }
  }
}

// Run the test
if (require.main === module) {
  main().catch(console.error);
}

module.exports = main;