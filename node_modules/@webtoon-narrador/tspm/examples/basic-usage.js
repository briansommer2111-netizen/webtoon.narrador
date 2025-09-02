const { TSPM } = require('../src/index');
const path = require('path');

async function main() {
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
    await tspm.initialize();
    console.log('TSPM initialized successfully');

    // Create a new element
    const newElement = await tspm.createElement({
      type: 'character',
      name: 'John Doe',
      attributes: {
        age: 30,
        occupation: 'Developer'
      }
    });
    
    console.log('Created element:', newElement);

    // Retrieve the element
    const element = await tspm.getElement(newElement.element_id);
    console.log('Retrieved element:', element);

    // Update the element
    const updatedElement = await tspm.updateElement(newElement.element_id, {
      type: 'character',
      name: 'John Smith',
      attributes: {
        age: 31,
        occupation: 'Senior Developer'
      }
    });
    
    console.log('Updated element:', updatedElement);

    // Find elements by query
    const foundElements = await tspm.findElements({
      type: 'character'
    });
    
    console.log('Found elements:', foundElements);

    // Get statistics
    const stats = tspm.getStats();
    console.log('TSPM Statistics:', JSON.stringify(stats, null, 2));

  } catch (error) {
    console.error('Error in TSPM operation:', error);
  } finally {
    // Close TSPM connection
    await tspm.close();
    console.log('TSPM closed successfully');
  }
}

// Run the example
if (require.main === module) {
  main().catch(console.error);
}

module.exports = main;