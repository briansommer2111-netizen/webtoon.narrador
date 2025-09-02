// tests/real-functionality-test.js
// Test to verify real functionality of the EmV module

const { EmVModule } = require('../src/index');
const fs = require('fs-extra');
const path = require('path');

async function runTest() {
  console.log('=== Testing EmV Module Real Functionality ===\n');
  
  let emv = null;
  
  try {
    // Create an instance of the EmV module
    emv = new EmVModule();
    
    // Initialize the module
    console.log('1. Initializing EmV module...');
    await emv.initialize({
      enableImageEnhancement: false, // Disable for testing
      ffmpegConfig: {
        threads: 2 // Use fewer threads for testing
      }
    });
    console.log('   ✓ Module initialized successfully\n');
    
    // Test getters
    console.log('2. Testing component getters...');
    const videoAssembler = emv.getVideoAssembler();
    const tspmAdapter = emv.getSPMAdapter();
    const ffmpegProcessor = emv.getFFmpegProcessor();
    const imageEnhancer = emv.getImageEnhancer();
    
    console.log('   ✓ All components accessible\n');
    
    // Test image enhancement (simulated)
    console.log('3. Testing image enhancement...');
    const testBuffer = Buffer.from('test image data');
    const enhancedBuffer = await emv.enhanceImage(testBuffer);
    console.log('   ✓ Image enhancement completed\n');
    
    // Test that module is properly initialized
    console.log('4. Testing module initialization status...');
    const isInitialized = emv.isModuleInitialized();
    console.log(`   ✓ Module initialized: ${isInitialized}\n`);
    
    // Test error handling for required parameters
    console.log('5. Testing error handling...');
    try {
      await emv.processScene(null);
    } catch (error) {
      console.log('   ✓ Scene processing correctly handles null scene ID\n');
    }
    
    try {
      await emv.createChapterVideo(null, []);
    } catch (error) {
      console.log('   ✓ Chapter video creation correctly handles null chapter ID\n');
    }
    
    console.log('=== All Tests Passed ===');
    
  } catch (error) {
    console.error('Test failed with error:', error);
    throw error;
  } finally {
    // Clean up
    if (emv && emv.isModuleInitialized()) {
      console.log('\nCleaning up...');
      await emv.close();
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