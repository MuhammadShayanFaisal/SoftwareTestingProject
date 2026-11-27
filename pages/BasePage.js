import { test } from '@playwright/test';
import config from '../utilities/config.js';
import logger from '../utilities/logger.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import { waitForPageLoad } from '../utilities/waits.js';

// BasePage - sab pages isko extend karte hain
// Common cheezein: navigation, header links, logout, heading, screenshot

class BasePage {

    constructor(page) {
        this.page = page;

        // Header ke links (login ke baad har page pe hote hain)
        this.searchHotelLink = page.locator('a[href="SearchHotel.php"]');
        this.bookedItineraryLink = page.locator('a[href="BookedItinerary.php"]');
        this.changePasswordLink = page.locator('a[href="ChangePassword.php"]');
        this.logoutLink = page.locator('a[href="Logout.php"]');
        this.welcomeUser = page.locator('#username_show');
    }

    async navigate(url = config.baseURL) {
        logger.info(`Navigate: ${url}`);
        await this.page.goto(url);
        await waitForPageLoad(this.page);
    }

    // Text se heading dhoondta hai (nth(index) se zyada reliable)
    heading(text) {
        return this.page.locator('.login_title', { hasText: text });
    }

    async goToSearchHotel() {
        await test.step('Navigate to Search Hotel page', async () => {
            await this.searchHotelLink.first().click();
            await waitForPageLoad(this.page);
        });
    }

    async goToBookedItinerary() {
        await test.step('Navigate to Booked Itinerary page', async () => {
            await this.bookedItineraryLink.first().click({ timeout: config.longWait });
            await waitForPageLoad(this.page);
        });
    }

    // Header wale Logout link se logout (kisi bhi page se)
    async logoutFromHeader() {
        await test.step('Logout from header link', async () => {
            logger.info('Logout link click');
            await this.logoutLink.first().click();
            await waitForPageLoad(this.page);
            await attachStepScreenshot(this.page, 'After Logout');
        });
    }

    async attachScreenshot(name) {
        await attachStepScreenshot(this.page, name);
    }
}

export default BasePage;
