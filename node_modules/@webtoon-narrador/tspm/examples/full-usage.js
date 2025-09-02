// examples/full-usage.js
// Full usage example of the TSPM module

const { TSPM } = require('../src/index');
const path = require('path');

async function main() {
  console.log('🚀 TSPM Full Usage Example\n');
  
  // Initialize TSPM with custom configuration
  const tspm = new TSPM({
    spmPath: path.join(__dirname, '..', '..', 'spm'),
    cacheEnabled: true,
    cacheTTL: 600000, // 10 minutes
    loggingEnabled: true,
    logLevel: 'info',
    metricsEnabled: true
  });

  try {
    // Initialize the TSPM module
    console.log('1. Initializing TSPM...');
    await tspm.initialize();
    console.log('✅ TSPM initialized successfully\n');

    // Create a new character element
    console.log('2. Creating a new character...');
    const character = await tspm.createElement({
      type: 'character',
      name: 'Alex Rivera',
      description: 'Main protagonist of the story',
      attributes: {
        age: 28,
        occupation: 'Software Developer',
        personality: 'Curious and determined'
      },
      project_id: 'webtoon-project-001'
    });
    console.log('✅ Created character:', character.id, '\n');

    // Create a scene element
    console.log('3. Creating a scene...');
    const scene = await tspm.createElement({
      type: 'scene',
      name: 'The Discovery',
      description: 'Alex discovers the mysterious artifact',
      attributes: {
        location: 'Abandoned Laboratory',
        timeOfDay: 'Night',
        mood: 'Suspenseful'
      },
      project_id: 'webtoon-project-001',
      related_characters: [character.id]
    });
    console.log('✅ Created scene:', scene.id, '\n');

    // Retrieve the character
    console.log('4. Retrieving character...');
    const retrievedCharacter = await tspm.getElement(character.id);
    console.log('✅ Retrieved character:', retrievedCharacter.name, '\n');

    // Update the character
    console.log('5. Updating character...');
    const updatedCharacter = await tspm.updateElement(character.id, {
      ...retrievedCharacter,
      attributes: {
        ...retrievedCharacter.attributes,
        age: 29,
        occupation: 'Senior Software Developer',
        personality: 'Curious, determined, and brave'
      },
      updated_at: new Date().toISOString()
    });
    console.log('✅ Updated character\n');

    // Find all characters in the project
    console.log('6. Finding all characters...');
    const characters = await tspm.findElements({
      projectId: 'webtoon-project-001',
      type: 'character'
    });
    console.log('✅ Found', characters.length, 'characters\n');

    // Find all scenes in the project
    console.log('7. Finding all scenes...');
    const scenes = await tspm.findElements({
      projectId: 'webtoon-project-001',
      type: 'scene'
    });
    console.log('✅ Found', scenes.length, 'scenes\n');

    // Demonstrate GCM compatibility methods
    console.log('8. Testing GCM compatibility...');
    const storageConfig = await tspm.getConnector().getStorageConfig();
    console.log('✅ GCM storage config retrieved\n');

    // Demonstrate REyG compatibility methods
    console.log('9. Testing REyG compatibility...');
    const projectContext = await tspm.getConnector().getProjectContext('webtoon-project-001');
    console.log('✅ REyG project context retrieved\n');

    // Demonstrate EMV compatibility methods
    console.log('10. Testing EMV compatibility...');
    const sceneImages = await tspm.getConnector().getSceneImages(scene.id);
    console.log('✅ EMV scene images retrieved\n');

    // Demonstrate RECM compatibility methods
    console.log('11. Testing RECM compatibility...');
    const versionHistory = await tspm.getConnector().getVersionHistory(character.id);
    console.log('✅ RECM version history retrieved\n');

    // Get statistics
    console.log('12. Getting TSPM statistics...');
    const stats = tspm.getStats();
    console.log('✅ TSPM Statistics:');
    console.log('   Cache hits:', stats.cache.hits);
    console.log('   Cache misses:', stats.cache.misses);
    console.log('   Uptime:', Math.round(stats.uptime), 'seconds\n');

    console.log('🎉 All TSPM operations completed successfully!');
    console.log('\n📝 Summary:');
    console.log('   - Created 2 elements (1 character, 1 scene)');
    console.log('   - Performed 1 update operation');
    console.log('   - Performed 2 retrieve operations');
    console.log('   - Performed 2 search operations');
    console.log('   - Tested compatibility with all 4 modules');

  } catch (error) {
    console.error('❌ Error in TSPM operation:', error);
  } finally {
    // Close TSPM connection
    try {
      console.log('\n13. Closing TSPM...');
      await tspm.close();
      console.log('✅ TSPM closed successfully');
    } catch (error) {
      console.error('Error closing TSPM:', error);
    }
  }
}

// Run the example
if (require.main === module) {
  main().catch(console.error);
}

module.exports = main;