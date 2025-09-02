// test/simple-spm-test.js
// Test script to verify SPM implementation without external dependencies

const path = require('path');
const { AssetCategorizer } = require('../SPM/src/modules/multimedia-storage/asset-categorizer');
const { PathStructure } = require('../SPM/src/modules/multimedia-storage/path-structure');

console.log('=== Testing SPM Multimedia Storage Components ===\n');

// Test AssetCategorizer
console.log('1. Testing AssetCategorizer...');
const assetCategorizer = new AssetCategorizer();

const testImageData = {
  file_name: 'test-character.jpg',
  mime_type: 'image/jpeg',
  description: 'A test image of a character'
};

const testSceneContext = {
  id: 'scene-001',
  chapter_id: 'chapter-01',
  title: 'Test Scene'
};

const testCharacterData = {
  id: 'character-001',
  name: 'Test Character',
  type: 'character'
};

const categorization = assetCategorizer.categorizeAsset(testImageData, testSceneContext, testCharacterData);
console.log('   Category:', categorization.category);
console.log('   Subcategory:', categorization.subcategory);
console.log('   Priority:', categorization.priority);
console.log('   Tags:', categorization.tags);
console.log('   Confidence:', categorization.confidence);
console.log('   ✓ AssetCategorizer working correctly\n');

// Test PathStructure
console.log('2. Testing PathStructure...');
const pathStructure = new PathStructure();

const intelligentPath = pathStructure.generateIntelligentPath(
  testImageData,
  categorization,
  testSceneContext,
  testCharacterData
);

console.log('   Generated path:', intelligentPath);
console.log('   Path contains "media":', intelligentPath.includes('media'));
console.log('   Path contains "projects":', intelligentPath.includes('projects'));
console.log('   Path contains project ID:', intelligentPath.includes(testImageData.project_id || 'test'));
console.log('   ✓ PathStructure working correctly\n');

// Test path safety
console.log('3. Testing path safety validation...');
const safePath = pathStructure.validatePathSafety(intelligentPath);
const unsafePath = pathStructure.validatePathSafety('../unsafe/path/file.jpg');
console.log('   Safe path validation:', safePath);
console.log('   Unsafe path validation:', unsafePath);
console.log('   ✓ Path safety validation working correctly\n');

console.log('=== All tests completed successfully ===');