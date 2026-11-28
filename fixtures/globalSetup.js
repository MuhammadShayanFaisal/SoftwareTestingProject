import fs from 'fs';
import config from '../utilities/config.js';

// Runs ONCE before the whole test run: cleans old logs and screenshots

async function globalSetup() {
    for (const folder of [config.logDir, config.screenshotDir]) {
        fs.rmSync(folder, { recursive: true, force: true });
        fs.mkdirSync(folder, { recursive: true });
    }

    const line = `[${new Date().toISOString()}] [INFO] ===== TEST RUN STARTED | UI: ${config.baseURL} | API: ${config.apiBaseURL} =====`;
    fs.appendFileSync(`${config.logDir}/execution.log`, line + '\n');
    console.log(line);
}

export default globalSetup;
