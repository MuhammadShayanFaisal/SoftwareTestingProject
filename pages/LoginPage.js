import { test } from '@playwright/test';
import BasePage from './BasePage.js';
import logger from '../utilities/logger.js';
import { attachStepScreenshot } from '../utilities/screenshot.js';

class LoginPage extends BasePage {

    constructor(page) {
        super(page);
        this.username = page.locator('#username');
        this.password = page.locator('#password');
        this.loginButton = page.locator('#login');
        this.message = page.locator('.welcome_menu');
        this.loginError = page.locator('.auth_error');
    }

    async gotoURL() {
        await this.navigate();
    }

    async login(username, password) {
        logger.info(`Login with username: ${username}`);

        await test.step('Enter username', async () => {
            await this.username.fill(username);
        });

        await test.step('Enter password', async () => {
            await this.password.fill(password);
            await attachStepScreenshot(this.page, 'Login - credentials entered');
        });

        await test.step('Click Login', async () => {
            await this.loginButton.click();
            await attachStepScreenshot(this.page, 'Login - after login click');
        });
    }
}

export default LoginPage;
