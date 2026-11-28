import config from './config.js';

// Common wait utilities (explicit waits)
// Implicit wait is set via actionTimeout in playwright.config.js

/** Wait until element is visible */
export async function waitForVisible(locator, timeout = config.actionTimeout) {
    await locator.waitFor({ state: 'visible', timeout });
}

/** Wait until element is hidden/removed */
export async function waitForHidden(locator, timeout = config.actionTimeout) {
    await locator.waitFor({ state: 'hidden', timeout });
}

/** Wait until page is loaded */
export async function waitForPageLoad(page) {
    await page.waitForLoadState('domcontentloaded', { timeout: config.navigationTimeout });
}

/** Wait until URL matches (regex or string) */
export async function waitForURL(page, urlPattern) {
    await page.waitForURL(urlPattern, { timeout: config.navigationTimeout });
}

/** Wait until an input gets a value (e.g. generated Order No) */
export async function waitForInputValue(locator, timeout = config.longWait) {
    await locator.waitFor({ state: 'visible', timeout });
    const start = Date.now();
    while (Date.now() - start < timeout) {
        const value = await locator.inputValue();
        if (value && value.trim().length > 0) {
            return value;
        }
        await locator.page().waitForTimeout(500);
    }
    throw new Error(`Input value did not appear within ${timeout}ms`);
}
