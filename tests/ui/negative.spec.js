import { test, expect } from '../../fixtures/testSetup.js';
import loginData from '../../testdata/loginData.json';
import hotelData from '../../testdata/hotelData.json';
import config from '../../utilities/config.js';
import logger from '../../utilities/logger.js';

const user = loginData.validUsers[0];
const err = hotelData.errors;

test.describe('Negative Test Cases', () => {

  // ---- Hooks ----
  test.beforeAll(async () => {
    logger.info('Suite START: Negative Test Cases');
  });

  test.afterEach(async ({}, testInfo) => {
    logger.info(`Result: ${testInfo.title} -> ${testInfo.status}`);
  });

  test.afterAll(async () => {
    logger.info('Suite END: Negative Test Cases');
  });

  // TC06: Invalid login (data driven - JSON ke har invalid user ke saath chalta hai)
  test('TC06 - Login with invalid username/password (data driven)', { tag: ['@ui', '@negative', '@smoke'] }, async ({ page, loginPage, searchPage }) => {

    for (const data of loginData.invalidUsers) {
      await test.step(`Invalid login: ${data.case}`, async () => {
        await loginPage.login(data.username, data.password);

        await expect(loginPage.loginError).toBeVisible();
        await expect(loginPage.loginError).toContainText(data.ExpectedError);
        await expect(page).toHaveTitle(/Adactin/);
        await expect(loginPage.loginButton).toBeEnabled();
        await expect(searchPage.searchbutton).toHaveCount(0);   // search page nahi khuli
      });
    }
  });

  // TC07: Search without mandatory field
  test('TC07 - Search hotel without selecting mandatory fields', { tag: ['@ui', '@negative'] }, async ({ page, loginPage, searchPage }) => {
    await loginPage.login(user.username, user.password);
    await expect(searchPage.searchbutton).toBeEnabled();

    await test.step('Click Search without selecting location', async () => {
      await searchPage.searchbutton.click();
    });

    await test.step('Verify location error', async () => {
      await expect(searchPage.locationError).toBeVisible();
      await expect(searchPage.locationError).toContainText(err.locationError);
      await expect(page).toHaveURL(/SearchHotel/);   // wahin rehta hai
    });
  });

  // TC08: Booking with missing personal details
  test('TC08 - Booking with missing personal details', { tag: ['@ui', '@negative'] }, async ({ loginPage, searchPage, selectPage, bookPage, confirmationPage }) => {
    await loginPage.login(user.username, user.password);
    await searchPage.searchhotel(hotelData.search);
    await selectPage.selecthotel();
    await expect(bookPage.booknow).toBeEnabled();

    await test.step('Click Book Now with empty form', async () => {
      await bookPage.booknow.click();   // form khaali chhod diya
    });

    await test.step('Verify all field errors', async () => {
      await expect(bookPage.firstnameError).toContainText(err.firstnameError);
      await expect(bookPage.lastnameError).toContainText(err.lastnameError);
      await expect(bookPage.addressError).toContainText(err.addressError);
      await expect(bookPage.ccNumError).toContainText(err.ccNumError);
      await expect(bookPage.ccTypeError).toContainText(err.ccTypeError);
      await expect(bookPage.ccExpiryError).toContainText(err.ccExpiryError);
      await expect(bookPage.cvvError).toContainText(err.cvvError);
      await expect(confirmationPage.orderno).toHaveCount(0);   // order generate nahi hua
    });
  });

  // TC09: Invalid credit card
  test('TC09 - Invalid credit card details during payment', { tag: ['@ui', '@negative'] }, async ({ loginPage, searchPage, selectPage, bookPage, confirmationPage }) => {
    await loginPage.login(user.username, user.password);
    await searchPage.searchhotel(hotelData.search);
    await selectPage.selecthotel();
    await bookPage.bookingform(hotelData.invalidCardBooking);

    await test.step('Verify credit card error', async () => {
      await expect(bookPage.ccNumError).toBeVisible();
      await expect(bookPage.ccNumError).toContainText(err.ccNumError);
      await expect(confirmationPage.orderno).toHaveCount(0);
      await expect(bookPage.booknow).toBeEnabled();
    });
  });

  // TC10: Logout / protected pages without login
  test('TC10 - Logout attempt and protected pages without logging in', { tag: ['@ui', '@negative'] }, async ({ page, loginPage, itineraryPage }) => {

    await test.step('Verify no logout option on login page', async () => {
      await expect(itineraryPage.logout).toHaveCount(0);
      await expect(loginPage.logoutLink).toHaveCount(0);
    });

    // bina login protected pages kholna -> wapas login page aana chahiye
    for (const pageName of loginData.protectedPages) {
      await test.step(`Open ${pageName} without login`, async () => {
        await loginPage.navigate(config.baseURL + pageName);
        await expect(loginPage.username).toBeVisible();
        await expect(loginPage.loginButton).toBeEnabled();
        await expect(loginPage.logoutLink).toHaveCount(0);
        await expect(page).toHaveTitle(/Adactin/);
      });
    }
  });
});
