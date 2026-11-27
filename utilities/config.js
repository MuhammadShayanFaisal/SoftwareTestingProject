// Framework ki saari common configuration ek jagah
// Agar URL ya timeout change karna ho to sirf yahan change karein

const config = {
    // UI application (Adactin Hotel App)
    baseURL: process.env.BASE_URL || 'https://adactinhotelapp.com/',

    // API application (Swagger - Part 06 wali API)
    apiBaseURL: process.env.API_BASE_URL || 'https://api-testing-postman.vercel.app/api/v1',

    // Timeouts (milliseconds)
    testTimeout: 180000,       // ek test ka max time
    actionTimeout: 15000,      // implicit wait - har click/fill itna wait karega
    navigationTimeout: 60000,  // page load ka max time
    longWait: 60000,           // booking confirmation jaisi slow cheezon ke liye (Adactin slow hai)

    // Folders
    screenshotDir: 'screenshots',
    logDir: 'logs',
};

export default config;
