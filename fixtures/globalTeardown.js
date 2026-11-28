import fs from 'fs';
import config from '../utilities/config.js';

// Runs ONCE after the whole test run

async function globalTeardown() {
    const line = `[${new Date().toISOString()}] [INFO] ===== TEST RUN FINISHED | Report: npm run allure:report =====`;
    fs.appendFileSync(`${config.logDir}/execution.log`, line + '\n');
    console.log(line);
}

export default globalTeardown;
