// simple-test.js
// Simple test script to verify TSPM functionality

console.log('Testing TSPM module...');

try {
  const { TSPM } = require('./src/index');
  console.log('✓ TSPM module imported successfully');
  
  const tspm = new TSPM({
    spmPath: '../spm',
    cacheEnabled: false,
    loggingEnabled: true,
    logLevel: 'debug'
  });
  
  console.log('✓ TSPM instance created successfully');
  console.log('TSPM module is ready to use!');
} catch (error) {
  console.error('❌ Error testing TSPM:', error);
}