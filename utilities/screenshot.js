import { test } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import config from './config.js';

/** During-test attachment (Allure / HTML report). Only call inside a running test. */
export async function attachStepScreenshot(page, name) {
    await test.info().attach(name, {
        body: await page.screenshot(),
        contentType: 'image/png',
    });
}

/** Post-test screenshots for reports; use only from afterEach hook. */
export async function attachScreenshotAfterEach(page, testInfo) {
    const screenshot = await page.screenshot({ fullPage: true });

    await testInfo.attach('Final Screenshot', {
        body: screenshot,
        contentType: 'image/png',
    });

    // on failure: attach Failure Screenshot and save it to screenshots/failures
    if (testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('Failure Screenshot', {
            body: screenshot,
            contentType: 'image/png',
        });
        saveToFolder(screenshot, 'failures', testInfo.title);
    }
}

/** Saves a screenshot as a file in the screenshots folder */
export async function saveScreenshot(page, name) {
    const screenshot = await page.screenshot({ fullPage: true });
    return saveToFolder(screenshot, 'steps', name);
}

function saveToFolder(buffer, subFolder, name) {
    const folder = path.join(config.screenshotDir, subFolder);
    if (!fs.existsSync(folder)) {
        fs.mkdirSync(folder, { recursive: true });
    }
    const safeName = name.replace(/[^a-zA-Z0-9-_]/g, '_');
    const filePath = path.join(folder, `${safeName}_${Date.now()}.png`);
    fs.writeFileSync(filePath, buffer);
    return filePath;
}
