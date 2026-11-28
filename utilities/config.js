// Central framework configuration (URLs, timeouts, folders)

const config = {
    // UI application (Adactin Hotel App)
    baseURL: process.env.BASE_URL || 'https://adactinhotelapp.com/',

    // API application (Swagger API from Part 06)
    apiBaseURL: process.env.API_BASE_URL || 'https://api-testing-postman.vercel.app/api/v1',

    // Timeouts (milliseconds)
    testTimeout: 180000,       // max time for one test
    actionTimeout: 15000,      // implicit wait for every click/fill
    navigationTimeout: 60000,  // max page load time
    longWait: 60000,           // for slow pages like booking confirmation

    // Folders
    screenshotDir: 'screenshots',
    logDir: 'logs',
};

export default config;
