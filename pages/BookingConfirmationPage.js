import { test } from '@playwright/test';
import BasePage from './BasePage.js';
import logger from '../utilities/logger.js';
import config from '../utilities/config.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import { waitForInputValue } from '../utilities/waits.js';

class BookingConfirmationPage extends BasePage {

    constructor(page) {
        super(page);
        this.orderno = page.locator('#order_no');
        this.itinerary = page.locator('#my_itinerary');
    }

    // Order No generate hone mein time lagta hai, is liye explicit wait
    async getOrderNumber() {
        return await test.step('Get generated Order No', async () => {
            const orderNumber = await waitForInputValue(this.orderno, config.longWait);
            logger.info(`Order No generated: ${orderNumber}`);
            await attachStepScreenshot(this.page, 'Booking Confirmation - order generated');
            return orderNumber;
        });
    }

    async bookingconfirmation() {
        await test.step('Click My Itinerary', async () => {
            await this.itinerary.click({ timeout: config.longWait });
        });
    }
}

export default BookingConfirmationPage;
