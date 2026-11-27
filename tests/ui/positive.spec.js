import { test, expect } from '../../fixtures/testSetup.js';
import loginData from '../../testdata/loginData.json';
import hotelData from '../../testdata/hotelData.json';
import logger from '../../utilities/logger.js';

const user = loginData.validUsers[0];
const msg = hotelData.messages;

test.describe('Positive Test Cases', () => {

  // ---- Hooks ----
  test.beforeAll(async () => {
    logger.info('Suite START: Positive Test Cases');
  });

  test.afterEach(async ({}, testInfo) => {
    logger.info(`Result: ${testInfo.title} -> ${testInfo.status}`);
  });

  test.afterAll(async () => {
    logger.info('Suite END: Positive Test Cases');
  });

  // TC01: Successful login
  test('TC01 - Successful login with valid credentials', { tag: ['@ui', '@positive', '@smoke'] }, async ({ page, loginPage, searchPage }) => {

    await test.step('Verify login page is opened', async () => {
      await expect(page).toHaveTitle(/Adactin/);
      await expect(loginPage.loginButton).toBeEnabled();
    });

    await loginPage.login(user.username, user.password);

    await test.step('Verify welcome message on Search Hotel page', async () => {
      await expect(page).toHaveURL(/SearchHotel/);
      await expect(loginPage.message.first()).toHaveText(user.ExpectedMsg);
      await expect(searchPage.welcomeUser).toHaveValue(user.ExpectedUser);
      await expect(searchPage.searchbutton).toBeEnabled();
    });
  });

  test.describe('Hotel Booking Flow', () => {

    // beforeEach: har booking test se pehle login
    test.beforeEach(async ({ loginPage, page }) => {
      await loginPage.login(user.username, user.password);
      await expect(page).toHaveURL(/SearchHotel/);
    });

    // TC02: Valid hotel search
    test('TC02 - Valid hotel search with correct filters', { tag: ['@ui', '@positive', '@smoke'] }, async ({ page, searchPage, selectPage }) => {
      await searchPage.searchhotel(hotelData.search);

      await test.step('Verify Select Hotel page', async () => {
        await expect(page).toHaveURL(/SelectHotel/);
        await expect(searchPage.heading(msg.message1)).toBeVisible();
        await expect(selectPage.radiobutton).toBeVisible();
        await expect(selectPage.continue).toBeEnabled();
      });
    });

    // TC03: Hotel selection and booking
    test('TC03 - Successful hotel selection and booking', { tag: ['@ui', '@positive'] }, async ({ page, searchPage, selectPage, bookPage, confirmationPage }) => {
      await searchPage.searchhotel(hotelData.search);
      await selectPage.selecthotel();

      await test.step('Verify Book A Hotel page', async () => {
        await expect(page).toHaveURL(/BookHotel/);
        await expect(bookPage.heading(msg.message2)).toBeVisible();
        await expect(bookPage.booknow).toBeEnabled();
      });

      await bookPage.bookingform(hotelData.booking);

      const orderNumber = await confirmationPage.getOrderNumber();
      expect(orderNumber.length).toBeGreaterThan(0);
    });

    // TC04: Booking confirmation
    test('TC04 - Booking confirmation shown', { tag: ['@ui', '@positive'] }, async ({ searchPage, selectPage, bookPage, confirmationPage }) => {
      await searchPage.searchhotel(hotelData.search);
      await selectPage.selecthotel();
      await bookPage.bookingform(hotelData.booking);

      const orderNumber = await confirmationPage.getOrderNumber();

      await test.step('Verify Booking Confirmation page', async () => {
        await expect(confirmationPage.heading(msg.message3)).toBeVisible();
        await expect(confirmationPage.orderno).toBeVisible();
        await expect(confirmationPage.orderno).toHaveValue(orderNumber);
        await expect(confirmationPage.itinerary).toBeEnabled();
      });
    });

    // TC05: Logout after booking
    test('TC05 - Successful logout after booking', { tag: ['@ui', '@positive', '@smoke'] }, async ({ page, searchPage, selectPage, bookPage, confirmationPage, itineraryPage, logoutPage }) => {
      await searchPage.searchhotel(hotelData.search);
      await selectPage.selecthotel();
      await bookPage.bookingform(hotelData.booking);
      await confirmationPage.getOrderNumber();

      await confirmationPage.bookingconfirmation();
      await expect(itineraryPage.heading(msg.message4)).toBeVisible();
      await expect(itineraryPage.logout).toBeEnabled();

      await itineraryPage.logoutUser();

      await test.step('Verify logout message', async () => {
        await expect(logoutPage.message5).toContainText(msg.message5);
        await expect(page).toHaveTitle(/Adactin/);
      });
    });
  });
});
