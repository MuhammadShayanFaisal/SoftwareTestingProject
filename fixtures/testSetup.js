import { test as base } from '@playwright/test';
import BasePage from '../pages/BasePage.js';
import LoginPage from '../pages/LoginPage.js';
import SearchHotelPage from '../pages/SearchHotelPage.js';
import SelectHotelPage from '../pages/SelectHotelPage.js';
import BookHotelPage from '../pages/BookHotelPage.js';
import BookingConfirmationPage from '../pages/BookingConfirmationPage.js';
import BookedItineraryPage from '../pages/BookedItineraryPage.js';
import LogoutPage from '../pages/LogoutPage.js';
import config from '../utilities/config.js';
import logger from '../utilities/logger.js';
import { attachScreenshotAfterEach } from '../utilities/screenshot.js';

// UI tests ke liye custom fixtures + hooks
// Page objects fixtures ke through dete hain (Part 05 note: beforeEach mein "let login" share karna galat hai)

export const test = base.extend({

    // ---- Page Object fixtures (har test ko naye objects milte hain) ----
    loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
    searchPage: async ({ page }, use) => { await use(new SearchHotelPage(page)); },
    selectPage: async ({ page }, use) => { await use(new SelectHotelPage(page)); },
    bookPage: async ({ page }, use) => { await use(new BookHotelPage(page)); },
    confirmationPage: async ({ page }, use) => { await use(new BookingConfirmationPage(page)); },
    itineraryPage: async ({ page }, use) => { await use(new BookedItineraryPage(page)); },
    logoutPage: async ({ page }, use) => { await use(new LogoutPage(page)); },

    // ---- Auto hook: har test se pehle URL open + test ke baad screenshot & logs ----
    pageSetup: [
        async ({ page }, use, testInfo) => {
            // SETUP (beforeEach jaisa)
            logger.startTest();
            logger.info(`===== START: ${testInfo.title} =====`);
            const basePage = new BasePage(page);
            await basePage.navigate(config.baseURL);

            await use();

            // TEARDOWN (afterEach jaisa)
            await attachScreenshotAfterEach(page, testInfo);
            logger.info(`===== END: ${testInfo.title} | Status: ${testInfo.status} =====`);
            await testInfo.attach('Execution Logs', {
                body: logger.getTestLogs(),
                contentType: 'text/plain',
            });
        },
        { auto: true },
    ],
});

export { expect } from '@playwright/test';
