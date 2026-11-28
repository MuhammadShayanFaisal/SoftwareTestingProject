import { test } from '@playwright/test';
import BasePage from './BasePage.js';
import logger from '../utilities/logger.js';
import config from '../utilities/config.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';

class BookHotelPage extends BasePage {

    constructor(page) {
        super(page);
        this.firstname = page.locator('#first_name');
        this.lastname = page.locator('#last_name');
        this.address = page.locator('#address');
        this.creditcard = page.locator('#cc_num');
        this.creditcardtype = page.locator('#cc_type');
        this.creditcardexpirymonth = page.locator('#cc_exp_month');
        this.creditcardexpiryyear = page.locator('#cc_exp_year');
        this.cvv = page.locator('#cc_cvv');
        this.booknow = page.locator('#book_now');

        // ---- Error messages ----
        this.firstnameError = page.locator('#first_name_span');
        this.lastnameError = page.locator('#last_name_span');
        this.addressError = page.locator('#address_span');
        this.ccNumError = page.locator('#cc_num_span');
        this.ccTypeError = page.locator('#cc_type_span');
        this.ccExpiryError = page.locator('#cc_expiry_span');
        this.cvvError = page.locator('#cc_cvv_span');
    }

    // data = "booking" object from testdata/hotelData.json
    async bookingform(data) {
        logger.info(`Booking form: ${data.firstname} ${data.lastname}, card ${data.creditcardtype}`);

        await test.step('Fill booking form', async () => {
            await this.firstname.fill(data.firstname);
            await this.lastname.fill(data.lastname);
            await this.address.fill(data.address);
            await this.creditcard.fill(data.creditcard);
            await this.creditcardtype.selectOption(data.creditcardtype);
            await this.creditcardexpirymonth.selectOption(data.creditcardexpmonth);
            await this.creditcardexpiryyear.selectOption(data.creditcardexpyear);
            await this.cvv.fill(data.CVV);
            await attachStepScreenshot(this.page, 'Book Hotel - form filled');
        });

        await test.step('Click Book Now', async () => {
            await this.booknow.click({ timeout: config.longWait });
        });
    }
}

export default BookHotelPage;
