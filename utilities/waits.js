import config from './config.js';

// Common wait utilities (explicit waits)
// Implicit wait playwright.config.js mein actionTimeout se set hai

/** Element visible hone tak wait */
export async function waitForVisible(locator, timeout = config.actionTimeout) {
    await locator.waitFor({ state: 'visible', timeout });
}

/** Element hide/remove hone tak wait */
export async function waitForHidden(locator, timeout = config.actionTimeout) {
    await locator.waitFor({ state: 'hidden', timeout });
}

/** Page poora load hone tak wait */
export async function waitForPageLoad(page) {
    await page.waitForLoadState('domcontentloaded', { timeout: config.navigationTimeout });
}

/** URL match hone tak wait (regex ya string) */
export async function waitForURL(page, urlPattern) {
    await page.waitForURL(urlPattern, { timeout: config.navigationTimeout });
}

/** Input field mein value aane tak wait (jaise Order No generate hone mein time lagta hai) */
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
    throw new Error(`Input value nahi aayi ${timeout}ms mein`);
}
