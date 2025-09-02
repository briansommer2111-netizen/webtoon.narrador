// verify-structure.js
// Dependency-free script to verify EmV module structure

const fs = require('fs');
const path = require('path');

function checkFileExists(filePath) {
  try {
    fs.accessSync(filePath, fs.constants.F_OK);
    return true;
  } catch (err) {
    return false;
  }
}

function checkDirectoryExists(dirPath) {
  try {
    return fs.statSync(dirPath).isDirectory();
  } catch (err) {
    return false;
  }
}

console.log('=== EmV Module Structure Verification ===\n');

// Check main directories
const requiredDirectories = [
  'src',
  'src/core',
  'src/services',
  'src/config',
  'tests',
  'examples'
];

console.log('Checking directories...');
let allDirsExist = true;
for (const dir of requiredDirectories) {
  const fullPath = path.join(__dirname, dir);
  const exists = checkDirectoryExists(fullPath);
  console.log(`  ${exists ? '✓' : '✗'} ${dir}`);
  if (!exists) allDirsExist = false;
}

console.log('');

// Check main files
const requiredFiles = [
  'package.json',
  'README.md',
  'src/index.js',
  'src/core/video-assembler.js',
  'src/services/spm-adapter.js',
  'src/services/ffmpeg-processor.js',
  'src/services/image-enhancer.js',
  'src/config/emv-config.js',
  'examples/basic-usage.js',
  'tests/simple-test.js'
];

console.log('Checking files...');
let allFilesExist = true;
for (const file of requiredFiles) {
  const fullPath = path.join(__dirname, file);
  const exists = checkFileExists(fullPath);
  console.log(`  ${exists ? '✓' : '✗'} ${file}`);
  if (!exists) allFilesExist = false;
}

console.log('');

// Check package.json content
console.log('Checking package.json...');
try {
  const packageJsonPath = path.join(__dirname, 'package.json');
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
  
  console.log('  ✓ package.json is valid JSON');
  console.log(`  ✓ Module name: ${packageJson.name}`);
  console.log(`  ✓ Version: ${packageJson.version}`);
  console.log(`  ✓ Description: ${packageJson.description}`);
  
  // Check dependencies
  if (packageJson.dependencies) {
    console.log('  ✓ Dependencies listed:');
    for (const [dep, version] of Object.entries(packageJson.dependencies)) {
      console.log(`    - ${dep}: ${version}`);
    }
  }
  
  // Check scripts
  if (packageJson.scripts) {
    console.log('  ✓ Available scripts:');
    for (const [script, command] of Object.entries(packageJson.scripts)) {
      console.log(`    - ${script}: ${command}`);
    }
  }
} catch (err) {
  console.log('  ✗ Error reading package.json:', err.message);
}

console.log('');

// Summary
console.log('=== Verification Summary ===');
if (allDirsExist && allFilesExist) {
  console.log('✓ All required directories and files are present');
  console.log('✓ EmV module structure is complete');
  console.log('');
  console.log('Next steps:');
  console.log('1. Install dependencies: npm install');
  console.log('2. Install FFmpeg on your system');
  console.log('3. Run the example: npm run example');
  console.log('4. Check documentation files for detailed usage');
} else {
  console.log('✗ Some required directories or files are missing');
  console.log('Please check the EmV module installation');
}

console.log('\n=== End of Verification ===');