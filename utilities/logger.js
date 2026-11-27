import fs from 'fs';
import path from 'path';
import config from './config.js';

// Simple logger - console pe bhi print karta hai aur logs/execution.log file mein bhi likhta hai
// Har test ke logs memory mein bhi rakhta hai taake afterEach hook unhe report mein attach kar sake

const logFile = path.join(config.logDir, 'execution.log');
let testLogs = [];

function write(level, message) {
    const time = new Date().toISOString();
    const line = `[${time}] [${level}] ${message}`;

    // terminal pe bhi dekhna ho to: LOG_TO_CONSOLE=true
    if (process.env.LOG_TO_CONSOLE === 'true') {
        console.log(line);
    }
    testLogs.push(line);

    if (!fs.existsSync(config.logDir)) {
        fs.mkdirSync(config.logDir, { recursive: true });
    }
    fs.appendFileSync(logFile, line + '\n');
}

const logger = {
    info: (message) => write('INFO', message),
    warn: (message) => write('WARN', message),
    error: (message) => write('ERROR', message),

    // naye test se pehle purane logs clear
    startTest: () => { testLogs = []; },

    // current test ke saare logs ek string mein
    getTestLogs: () => testLogs.join('\n'),
};

export default logger;
