# Project Documentation – Playwright Automation Framework

**Course:** Software Testing
**Student:** Muhammad Shayan Faisal
**Tools:** Playwright, JavaScript (Node.js), Allure Report, Ajv (JSON Schema)

---

## 1. Objective

The goal is to build a maintainable automation framework with Playwright and JavaScript that follows industry practices. It covers **UI** and **API** test automation and uses the Page Object Model, data-driven testing, hooks, a utilities layer and Allure reporting.

## 2. Applications Under Test

| Type | Application | URL |
|------|-------------|-----|
| UI | Adactin Hotel App (hotel booking website) | https://adactinhotelapp.com/ |
| API | User Management REST API (Swagger) | https://api-testing-postman.vercel.app/api/v1 |

**UI flow covered:** Login → Search Hotel → Select Hotel → Book Hotel → Booking Confirmation → Booked Itinerary (search / cancel) → Logout

**API endpoints covered:**

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/users/register` | Create user |
| POST | `/users/login` | Login, get access token |
| GET | `/users/current-user` | Get logged-in user |
| GET | `/users/user/{username}` | Get user by username |
| PATCH | `/users/update-account` | Partial update |
| PUT | `/users/replace-account` | Full replace |
| DELETE | `/users/delete-account` | Delete user |

## 3. Framework Architecture

![Architecture Diagram](architecture.png)

**Execution flow:**

```
JSON Test Data (testdata/)
        │
        ▼
Test Spec (tests/ui, tests/api)  ── test.describe / test / test.step / expect / tags
        │
        ▼
Fixtures & Hooks (fixtures/)     ── globalSetup → beforeAll → beforeEach → [test] → afterEach → afterAll → globalTeardown
        │
        ▼
Page Objects (pages/)  /  API Helper (utilities/apiHelper.js)
        │
        ▼
Utilities (config, logger, screenshot, waits, alertHandler, dateHelper)
        │
        ▼
Playwright (Browser page / APIRequestContext)
        │
        ▼
Application Under Test (Adactin UI / User API)
        │
        ▼
Allure Report (allure-results → allure-report)
```

### 3.1 Layers

| Layer | Folder / File | Responsibility |
|-------|---------------|----------------|
| Test Suites | `tests/ui/*.spec.js`, `tests/api/*.spec.js` | Test scenarios and assertions only |
| Test Data | `testdata/*.json`, `testdata/schemas/*.json` | Inputs, expected results, endpoints, payloads, schemas |
| Page Objects | `pages/*.js` | Locators and actions for each page |
| Hooks / Fixtures | `fixtures/*.js` + hooks inside each spec | Setup, teardown, screenshots, logs, cleanup |
| Utilities | `utilities/*.js` | Reusable helpers (config, logging, waits, screenshots, alerts, API) |
| Configuration | `playwright.config.js`, `package.json` | Projects, timeouts, reporters, scripts |
| Reporting | `allure-results/`, `allure-report/`, `logs/`, `screenshots/` | Results and evidence |

## 4. Page Object Model (POM)

Each page of the Adactin site has its own class. All page classes extend **BasePage**, which holds the shared behaviour.

| Class | Main locators | Main methods |
|-------|---------------|--------------|
| `BasePage` | header links (Search Hotel, Booked Itinerary, Logout), welcome user | `navigate()`, `heading()`, `goToSearchHotel()`, `goToBookedItinerary()`, `logoutFromHeader()`, `attachScreenshot()` |
| `LoginPage` | username, password, login button, error | `gotoURL()`, `login()` |
| `SearchHotelPage` | location, hotel, room type, dates, adults, children, search, location error | `searchhotel(data)` |
| `SelectHotelPage` | hotel radio button, continue | `selecthotel()` |
| `BookHotelPage` | name, address, card fields, book now, all field errors | `bookingform(data)` |
| `BookingConfirmationPage` | order no, My Itinerary button | `getOrderNumber()`, `bookingconfirmation()` |
| `BookedItineraryPage` | search order, Go, order rows, cancel button, logout | `searchOrder()`, `cancelBooking()`, `logoutUser()` |
| `LogoutPage` | logout message, login again link | – |

Page objects are passed to tests as **fixtures** (`loginPage`, `searchPage`, …), so every test gets fresh objects. This avoids sharing a variable through `beforeEach`, which the lab manual (Part 05) warns against.

## 5. Data-Driven Testing (JSON)

| File | Contents |
|------|----------|
| `loginData.json` | valid user, list of **invalid users** (each with its expected error), protected pages |
| `hotelData.json` | search data, booking data, invalid card data, expected page messages and error messages |
| `apiData.json` | endpoints, payloads, expected status codes and messages, max response time, expected headers |
| `schemas/*.json` | JSON schemas for user, login and error responses |

Examples of dynamic execution:
- **TC06** loops over every entry in `invalidUsers`, and each data set is shown as its own step in the report. Adding a new invalid user to the JSON adds a new check without any code change.
- **TC10** loops over every page in `protectedPages`.
- Hotel dates are kept as "days from today" (`checkinAfterDays`) and converted by `dateHelper.js`, so the data never goes out of date.

## 6. Hooks (Setup & Teardown)

| Hook | Where | What it does |
|------|-------|--------------|
| `globalSetup` | `fixtures/globalSetup.js` | Once before the run: cleans old logs and screenshots, writes the run-start log |
| `globalTeardown` | `fixtures/globalTeardown.js` | Once after the run: writes the run-end log |
| `beforeAll` / `afterAll` | every spec `describe` | Suite start/end logging |
| `beforeEach` | `positive.spec.js` (Hotel Booking Flow) | Logs in before every booking test |
| `afterEach` | every spec | Logs the test result |
| auto fixture `pageSetup` | `fixtures/testSetup.js` | **Before each UI test:** browser/page setup and opening the app URL. **After each UI test:** final screenshot, failure screenshot (attached and saved to `screenshots/failures`), execution logs attached to the report. Playwright closes the browser automatically. |
| fixture `apiUser` | `fixtures/apiSetup.js` | **Before:** registers and logs in a unique user. **After:** deletes the user (cleanup). |
| auto fixture `apiLogs` | `fixtures/apiSetup.js` | Attaches execution logs to every API test |

## 7. Utilities Layer (Reusable / Generalized Methods)

| Requirement | Implementation |
|-------------|----------------|
| Login / Logout | `LoginPage.login()`, `BasePage.logoutFromHeader()`, `BookedItineraryPage.logoutUser()` |
| Navigation | `BasePage.navigate()`, `goToSearchHotel()`, `goToBookedItinerary()` |
| Implicit wait | `actionTimeout` / `navigationTimeout` in `playwright.config.js` (every action auto-waits) |
| Explicit waits | `utilities/waits.js`: `waitForVisible`, `waitForHidden`, `waitForPageLoad`, `waitForURL`, `waitForInputValue` |
| Screenshots | `utilities/screenshot.js`: `attachStepScreenshot`, `attachScreenshotAfterEach`, `saveScreenshot` |
| Alerts / popups | `utilities/alertHandler.js`: `acceptNextDialog`, `dismissNextDialog` (used in TC12 for the cancel booking confirm popup) |
| Logging | `utilities/logger.js`: writes to `logs/execution.log` and attaches the logs to each test in the report |
| Configuration | `utilities/config.js`: URLs, timeouts and folders in one place (URLs can be overridden with `BASE_URL` / `API_BASE_URL`) |
| API helpers | `utilities/apiHelper.js`: `sendRequest` (also measures response time), `authHeader`, `validateSchema`, `generateUser`, `registerUser`, `loginUser`, `deleteUser` |

## 8. API Automation

API tests use Playwright's built-in **`request` fixture (APIRequestContext)**, so no browser is opened. Each API test checks:

- **Status code**, e.g. `201` register, `200` success, `404` user not found, `401` unauthorized
- **Response body**, e.g. username, email, fullname and message match the request or expected data
- **JSON schema**, validated with **Ajv** against `testdata/schemas/*.json`. For example, the user schema also makes sure the **password is never returned**.
- **Response headers**: `content-type` contains `application/json`
- **Response time** is below `maxResponseTime` from `apiData.json`

API tests run as a separate Playwright project (`api`), but their results appear in the **same Allure report** as the UI tests.

## 9. Reporting (Allure)

Configured in `playwright.config.js` with three reporters: `list` (terminal), `html` (Playwright) and `allure-playwright`.

The report contains:
- **Test summary:** total, passed, failed and broken tests, plus total duration
- **Detailed results:** pass/fail per test, grouped by suite, with tags (`@ui`, `@api`, `@smoke`, `@negative`, `@e2e`, `@popup`)
- **Steps:** every `test.step` and every Playwright action
- **Screenshots:** one at each important step, a final screenshot, and a **failure screenshot** when a test fails
- **Video and trace** for failed tests
- **Execution time** for each test and step
- **Logs:** an "Execution Logs" attachment on each test
- **Environment:** application URLs, OS, Node version

## 10. Test Cases

| ID | Suite | Test Case | Expected Result |
|----|-------|-----------|-----------------|
| TC01 | Positive | Login with valid credentials | Search Hotel page opens; welcome message and "Hello testerharis01!" shown |
| TC02 | Positive | Search hotel with valid filters | Select Hotel page with a hotel to select |
| TC03 | Positive | Select hotel and book | Booking is made and an Order No is generated |
| TC04 | Positive | Booking confirmation | Booking Confirmation page shows the Order No; My Itinerary is enabled |
| TC05 | Positive | Logout after booking | "You have successfully logged out." |
| TC06 | Negative | Invalid login (3 data sets) | "Invalid Login details" error; user stays on the login page |
| TC07 | Negative | Search without location | "Please Select a Location" |
| TC08 | Negative | Book with an empty form | All 7 field errors shown; no order created |
| TC09 | Negative | Invalid credit card number | "Please Enter your 16 Digit Credit Card Number"; no order created |
| TC10 | Negative | Logout / protected pages without login | No logout option; protected pages redirect to login |
| TC11 | E2E | Full flow from login to logout | Booking is found in the itinerary by Order No; logout succeeds |
| TC12 | E2E | Cancel booking with the confirm popup | Dismiss keeps the booking; Accept cancels it and shows "The booking has been cancelled." |
| TC13 | API | POST register | 201, user data matches, schema valid |
| TC14 | API | POST login | 200, access token returned, schema valid |
| TC15 | API | GET current user | 200, correct user, schema valid |
| TC16 | API | PATCH update account | 200, fullname updated (verified with GET) |
| TC17 | API | PUT replace account | 200, all fields replaced (verified with GET by username) |
| TC18 | API | DELETE account | 200, user no longer exists |
| TC19 | API | Login with a non-existing user | 404 "User does not Exists", error schema valid |
| TC20 | API | GET current user without / with an invalid token | 401 "Unauthorized Access" |

## 11. Execution Result

All **20 / 20** test cases passed locally (UI on Chromium, API through APIRequestContext). See `allure-report/` (open with `npm run allure:open`) or the single-file report at `allure-report-single/index.html`.

## 12. How to Run

See [README.md](../README.md) for setup and commands. Quick start:

```bash
npm install
npx playwright install
npm test
npm run allure:report
```
