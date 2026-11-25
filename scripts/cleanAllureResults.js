const fs = require('node:fs/promises');
const path = require('node:path');

async function cleanAllureResults() {
  const resultsDirectory = path.resolve(__dirname, '..', 'allure-results');
  await fs.rm(resultsDirectory, { recursive: true, force: true });
}

cleanAllureResults().catch((error) => {
  console.error('Unable to clean Allure results:', error);
  process.exitCode = 1;
});
