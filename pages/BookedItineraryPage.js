import { test } from '@playwright/test';
import BasePage from './BasePage.js';
import logger from '../utilities/logger.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import config from '../utilities/config.js';
import { acceptNextDialog, dismissNextDialog } from '../utilities/alertHandler.js';

class BookedItineraryPage extends BasePage {

    constructor(page) {
        super(page);
        this.searchorderid = page.locator('#order_id_text');
        this.go = page.locator('#search_hotel_id');
        this.ordervalue = page.locator('.select_text');
        this.logout = page.locator('#logout');
        this.resultMessage = page.locator('#search_result_error');
    }

    // Har booking row mein "Cancel <OrderNo>" button hota hai
    cancelButton(orderNumber) {
        return this.page.locator(`input[value="Cancel ${orderNumber}"]`);
    }

    async searchOrder(orderNumber) {
        logger.info(`Search order in itinerary: ${orderNumber}`);
        await test.step(`Search Order No ${orderNumber}`, async () => {
            await this.searchorderid.fill(orderNumber);
            await this.go.click({ timeout: config.longWait });
            await attachStepScreenshot(this.page, 'Itinerary - order searched');
        });
    }

    // Cancel button pe confirm() popup aata hai
    // accept = true -> OK, accept = false -> Cancel
    async cancelBooking(orderNumber, accept = true) {
        return await test.step(`Cancel booking ${orderNumber} (popup ${accept ? 'accept' : 'dismiss'})`, async () => {
            const dialogMessage = accept ? acceptNextDialog(this.page) : dismissNextDialog(this.page);
            await this.cancelButton(orderNumber).click({ timeout: config.longWait });
            const message = await dialogMessage;
            await this.page.waitForLoadState('domcontentloaded');
            await attachStepScreenshot(this.page, `Itinerary - after popup ${accept ? 'accept' : 'dismiss'}`);
            return message;
        });
    }

    async logoutUser() {
        await test.step('Click Logout button', async () => {
            await this.logout.click();
        });
    }
}

export default BookedItineraryPage;
