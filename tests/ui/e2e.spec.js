import { test, expect } from '../../fixtures/testSetup.js';
import loginData from '../../testdata/loginData.json';
import hotelData from '../../testdata/hotelData.json';
import logger from '../../utilities/logger.js';
import { saveScreenshot } from '../../utilities/screenshot.js';

const user = loginData.validUsers[0];
const msg = hotelData.messages;

test.describe('End to End Test Cases', () => {

  // ---- Hooks ----
  test.beforeAll(async () => {
    logger.info('Suite START: End to End Test Cases');
  });

  test.afterEach(async ({}, testInfo) => {
    logger.info(`Result: ${testInfo.title} -> ${testInfo.status}`);
  });

  test.afterAll(async () => {
    logger.info('Suite END: End to End Test Cases');
  });

  // TC11: Complete booking flow
  test('TC11 - E2E: Login > Search > Book > Itinerary > Logout', async ({ page, loginPage, searchPage, selectPage, bookPage, confirmationPage, itineraryPage, logoutPage }) => {

    await expect(page).toHaveTitle(/Adactin/);
    await loginPage.login(user.username, user.password);
    await expect(loginPage.message.first()).toHaveText(user.ExpectedMsg);

    await searchPage.searchhotel(hotelData.e2eSearch);
    await expect(searchPage.heading(msg.message1)).toBeVisible();

    await selectPage.selecthotel();
    await expect(bookPage.heading(msg.message2)).toBeVisible();
    await expect(bookPage.booknow).toBeEnabled();

    await bookPage.bookingform(hotelData.booking);

    await expect(confirmationPage.heading(msg.message3)).toBeVisible();
    const orderNumber = await confirmationPage.getOrderNumber();
    await expect(confirmationPage.itinerary).toBeEnabled();
    await saveScreenshot(page, `Booking_Confirmation_${orderNumber}`);   // saved to screenshots/steps

    await confirmationPage.bookingconfirmation();
    await expect(itineraryPage.heading(msg.message4)).toBeVisible();

    await itineraryPage.searchOrder(orderNumber);
    await expect(itineraryPage.ordervalue.first()).toHaveValue(orderNumber);

    await itineraryPage.logoutUser();
    await expect(logoutPage.message5).toContainText(msg.message5);
    await expect(page).toHaveTitle(/Adactin/);
  });

  // TC12: Cancel booking - confirm() popup handling
  test('TC12 - Cancel booking from Booked Itinerary (confirm popup handling)', async ({ loginPage, searchPage, selectPage, bookPage, confirmationPage, itineraryPage, logoutPage }) => {

    await loginPage.login(user.username, user.password);
    await searchPage.searchhotel(hotelData.search);
    await selectPage.selecthotel();
    await bookPage.bookingform(hotelData.booking);
    const orderNumber = await confirmationPage.getOrderNumber();

    // navigate using header link
    await itineraryPage.goToBookedItinerary();
    await expect(itineraryPage.heading(msg.message4)).toBeVisible();
    await itineraryPage.searchOrder(orderNumber);

    // Dismiss popup -> booking should remain
    const dismissMsg = await itineraryPage.cancelBooking(orderNumber, false);
    expect(dismissMsg).toContain(msg.cancelPopup);
    expect(dismissMsg).toContain(orderNumber);
    await expect(itineraryPage.cancelButton(orderNumber)).toBeVisible();

    // Accept popup -> booking should be cancelled
    const acceptMsg = await itineraryPage.cancelBooking(orderNumber, true);
    expect(acceptMsg).toContain(orderNumber);
    await expect(itineraryPage.resultMessage).toContainText(msg.cancelSuccess);

    await test.step('Verify cancelled order is not listed anymore', async () => {
      await itineraryPage.searchOrder(orderNumber);
      await expect(itineraryPage.cancelButton(orderNumber)).toHaveCount(0);
    });

    // logout using header link
    await itineraryPage.logoutFromHeader();
    await expect(logoutPage.message5).toContainText(msg.message5);
  });
});
