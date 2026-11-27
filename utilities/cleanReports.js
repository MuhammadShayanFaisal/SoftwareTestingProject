// "npm test" se pehle purane reports/results delete karta hai
// taake Allure report mein sirf latest run ke results aayein

const fs = require('fs');

const folders = ['allure-results', 'allure-report', 'allure-report-single', 'playwright-report', 'test-results'];

for (const folder of folders) {
    fs.rmSync(folder, { recursive: true, force: true });
}

console.log('Old reports cleaned: ' + folders.join(', '));
