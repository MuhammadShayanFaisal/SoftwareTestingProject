import fs from 'fs';
import config from '../utilities/config.js';

// Global Teardown - poore test run ke baad sirf EK dafa chalta hai

async function globalTeardown() {
    const line = `[${new Date().toISOString()}] [INFO] ===== TEST RUN FINISHED | Report: npm run allure:report =====`;
    fs.appendFileSync(`${config.logDir}/execution.log`, line + '\n');
    console.log(line);
}

export default globalTeardown;
