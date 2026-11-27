import fs from 'fs';
import config from '../utilities/config.js';

// Global Setup - poore test run se pehle sirf EK dafa chalta hai
// Purane logs aur screenshots saaf karta hai taake har run fresh ho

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
