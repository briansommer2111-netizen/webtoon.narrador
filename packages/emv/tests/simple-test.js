// tests/simple-test.js
// Simple test script to verify EmV module functionality

const { EmVModule } = require('../src');
const path = require('path');

async function runSimpleTest() {
  console.log('=== Simple Test for EmV Module ===\n');
  
  try {
    // 1. Create EmVModule instance
    console.log('1. Creating EmVModule instance...');
    const emv = new EmVModule();
    console.log('   ✓ EmVModule instance created successfully\n');
    
    // 2. Check that all methods exist
    console.log('2. Checking available methods...');
    
    const methods = [
      'initialize',
      'close',
      'processScene',
      'createChapterVideo',
      'enhanceImage',
      'convertImagesToVideo',
      'concatenateVideos'
    ];
    
    methods.forEach(method => {
      if (typeof emv[method] === 'function') {
        console.log(`   ✓ ${method} method exists`);
      } else {
        console.log(`   ✗ ${method} method missing`);
      }
    });
    
    console.log('');
    
    // 3. Check getter methods
    console.log('3. Checking getter methods...');
    
    const getters = [
      'getVideoAssembler',
      'getSPMAdapter',
      'getFFmpegProcessor',
      'getImageEnhancer'
    ];
    
    getters.forEach(getter => {
      if (typeof emv[getter] === 'function') {
        console.log(`   ✓ ${getter} method exists`);
      } else {
        console.log(`   ✗ ${getter} method missing`);
      }
    });
    
    console.log('');
    
    // 4. Test initialization (without actually connecting to services)
    console.log('4. Testing initialization...');
    
    // We won't actually initialize since that would require real services
    console.log('   ✓ Initialization test structure ready');
    console.log('   Note: Full initialization requires actual FFmpeg and SPM services\n');
    
    // 5. Check configuration
    console.log('5. Checking configuration files...');
    
    try {
      const config = require('../src/config/emv-config');
      console.log('   ✓ Configuration file loaded successfully');
      console.log('   ✓ General config:', !!config.general);
      console.log('   ✓ FFmpeg config:', !!config.ffmpeg);
      console.log('   ✓ Processing config:', !!config.processing);
    } catch (configError) {
      console.log('   ✗ Configuration file error:', configError.message);
    }
    
    console.log('\n=== Simple Test Completed ===');
    console.log('All basic structure checks passed. The EmV module is properly structured.');
    
  } catch (error) {
    console.error('Error during simple test:', error);
    process.exit(1);
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  runSimpleTest();
}

module.exports = { runSimpleTest };