import fs from 'fs';
import path from 'path';
import config from './config.js';

// Simple logger: writes to logs/execution.log and keeps current test logs for the report

const logFile = path.join(config.logDir, 'execution.log');
let testLogs = [];

function write(level, message) {
    const time = new Date().toISOString();
    const line = `[${time}] [${level}] ${message}`;

    // print to terminal only when LOG_TO_CONSOLE=true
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

    // clear logs before a new test
    startTest: () => { testLogs = []; },

    // all logs of the current test as one string
    getTestLogs: () => testLogs.join('\n'),
};

export default logger;
