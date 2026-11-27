import { test } from '@playwright/test';
import BasePage from './BasePage.js';
import logger from '../utilities/logger.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';

class SelectHotelPage extends BasePage {

    constructor(page) {
        super(page);
        this.radiobutton = page.locator('#radiobutton_0');
        this.continue = page.locator('#continue');
    }

    async selecthotel() {
        logger.info('Select first hotel and continue');

        await test.step('Select hotel and click Continue', async () => {
            await this.radiobutton.check();
            await attachStepScreenshot(this.page, 'Select Hotel - hotel selected');
            await this.continue.click();
        });
    }
}

export default SelectHotelPage;
