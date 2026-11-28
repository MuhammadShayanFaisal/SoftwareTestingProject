import { test } from '@playwright/test';
import BasePage from './BasePage.js';
import logger from '../utilities/logger.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';
import { getFutureDate } from '../utilities/dateHelper.js';

class SearchHotelPage extends BasePage {

    constructor(page) {
        super(page);
        this.location = page.locator('#location');
        this.hotels = page.locator('#hotels');
        this.roomtype = page.locator('#room_type');
        this.roomnos = page.locator('#room_nos');
        this.checkin = page.locator('#datepick_in');
        this.checkout = page.locator('#datepick_out');
        this.adultroom = page.locator('#adult_room');
        this.childroom = page.locator('#child_room');
        this.searchbutton = page.locator('#Submit');
        this.locationError = page.locator('#location_span');
    }

    // data = "search" object from testdata/hotelData.json
    async searchhotel(data) {
        const checkinDate = getFutureDate(data.checkinAfterDays);
        const checkoutDate = getFutureDate(data.checkoutAfterDays);
        logger.info(`Search hotel: ${data.location} / ${data.hotels} / ${checkinDate} - ${checkoutDate}`);

        await test.step('Fill search hotel form', async () => {
            await this.location.selectOption(data.location);
            await this.hotels.selectOption(data.hotels);
            await this.roomtype.selectOption(data.Roomtype);
            await this.roomnos.selectOption(data.Roomnos);
            await this.checkin.fill(checkinDate);
            await this.checkout.fill(checkoutDate);
            await this.adultroom.selectOption(data.Adultsperroom);
            await this.childroom.selectOption(data.Childrenperroom);
            await attachStepScreenshot(this.page, 'Search - form filled');
        });

        await test.step('Click Search', async () => {
            await this.searchbutton.click();
        });
    }
}

export default SearchHotelPage;
