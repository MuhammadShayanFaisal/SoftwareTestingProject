import BasePage from './BasePage.js';

class LogoutPage extends BasePage {

    constructor(page) {
        super(page);
        this.message5 = page.locator('.reg_success');
        this.loginAgainLink = page.locator('a[href="index.php"]');
    }
}

export default LogoutPage;
