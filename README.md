# Software Testing Project – Playwright Automation Framework

An automation framework built with **Playwright + JavaScript** that tests:

- **UI:** [Adactin Hotel App](https://adactinhotelapp.com/), covering login, hotel search, booking, itinerary, cancellation and logout
- **API:** [User Management REST API](https://api-testing-postman.vercel.app/), covering register, login, get, update, replace and delete user

The framework uses the **Page Object Model**, **data-driven testing with JSON**, **hooks and fixtures**, a **utilities layer** and **Allure reporting**. UI and API results are combined into one report.

> Architecture diagram: [docs/architecture.png](docs/architecture.png) &nbsp;|&nbsp; Full documentation: [docs/ProjectDocumentation.md](docs/ProjectDocumentation.md)

---

## 1. Prerequisites

| Tool | Version used | Check |
|------|--------------|-------|
| Node.js (LTS) | v24 | `node -v` |
| npm | v11 | `npm -v` |
| Java (needed by the Allure CLI) | 8 or above | `java -version` |
| VS Code (optional) | latest | |

## 2. Setup

```bash
# 1. open the project folder in a terminal
cd SoftwareTestingProject

# 2. install dependencies (Playwright, allure-playwright, allure-commandline, ajv)
npm install

# 3. install Playwright browsers
npx playwright install
```

## 3. Project Structure

```
SoftwareTestingProject/
├── docs/                         # architecture diagram + project documentation
├── fixtures/                     # hooks layer
│   ├── globalSetup.js            # runs once before the whole run
│   ├── globalTeardown.js         # runs once after the whole run
│   ├── testSetup.js              # UI fixtures: page objects, open URL, screenshots, logs
│   └── apiSetup.js               # API fixtures: create test user -> cleanup, logs
├── pages/                        # Page Object Model (one class per page)
│   ├── BasePage.js
│   ├── LoginPage.js
│   ├── SearchHotelPage.js
│   ├── SelectHotelPage.js
│   ├── BookHotelPage.js
│   ├── BookingConfirmationPage.js
│   ├── BookedItineraryPage.js
│   └── LogoutPage.js
├── testdata/                     # data-driven test data (JSON)
│   ├── loginData.json
│   ├── hotelData.json
│   ├── apiData.json
│   └── schemas/                  # JSON schemas for API response validation
├── tests/
│   ├── ui/                       # positive, negative, e2e specs (TC01–TC12)
│   └── api/                      # userApi.spec.js (TC13–TC20)
├── utilities/                    # reusable helpers
│   ├── config.js                 # URLs, timeouts, folders
│   ├── logger.js                 # logs -> logs/execution.log + report
│   ├── screenshot.js             # step / failure screenshots
│   ├── waits.js                  # explicit wait helpers
│   ├── alertHandler.js           # JS alert / confirm popup handling
│   ├── dateHelper.js             # future dates for hotel search
│   ├── apiHelper.js              # API requests, auth, schema validation
│   └── cleanReports.js           # deletes old reports before a run
├── playwright.config.js
└── package.json
```

## 4. How to Run the Tests

| Command | What it does |
|---------|--------------|
| `npm test` | Cleans old reports, then runs **all 20 tests** (UI + API) |
| `npm run test:ui` | Runs only the UI tests (Chromium) |
| `npm run test:api` | Runs only the API tests |
| `npm run test:headed` | Runs the UI tests with the browser visible |
| `npm run test:smoke` | Runs only tests tagged `@smoke` |
| `npm run test:negative` | Runs only tests tagged `@negative` |
| `npx playwright test tests/ui/positive.spec.js --project=chromium --headed` | Runs a single file |
| `npx playwright test -g "TC12"` | Runs a single test by name |

To also print logs in the terminal, set `LOG_TO_CONSOLE=true` before the command (in PowerShell: `$env:LOG_TO_CONSOLE="true"; npm run test:ui`).

## 5. Reports

```bash
npm run allure:generate     # allure-results  ->  allure-report
npm run allure:open         # opens the report in the browser
npm run allure:report       # both of the above

npm run allure:single       # one self-contained HTML file: allure-report-single/index.html
npm run report              # Playwright's own HTML report
```

The Allure report includes:
- a test summary (total, passed, failed) and execution time per test
- detailed **pass/fail** results, grouped by suite, with tags
- **step-by-step** execution (`test.step`) with a **screenshot at each step**
- on failure: a **failure screenshot**, **video**, **trace** and the error message
- **execution logs** attached to every test
- environment info (application URLs, OS, Node version)

Other outputs:
- `logs/execution.log`: full log of the run
- `screenshots/`: saved screenshots (`steps/` and `failures/`)

## 6. Test Cases (20)

| ID | Type | Test Case |
|----|------|-----------|
| TC01 | UI Positive | Successful login with valid credentials |
| TC02 | UI Positive | Valid hotel search with correct filters |
| TC03 | UI Positive | Successful hotel selection and booking |
| TC04 | UI Positive | Booking confirmation shown |
| TC05 | UI Positive | Successful logout after booking |
| TC06 | UI Negative | Login with invalid username/password (data-driven, 3 data sets) |
| TC07 | UI Negative | Search hotel without selecting mandatory fields |
| TC08 | UI Negative | Booking with missing personal details |
| TC09 | UI Negative | Invalid credit card details during payment |
| TC10 | UI Negative | Logout attempt and protected pages without logging in |
| TC11 | UI E2E | Login > Search > Book > Itinerary > Logout |
| TC12 | UI E2E | Cancel booking from Booked Itinerary (confirm popup handling) |
| TC13 | API POST | Register a new user |
| TC14 | API POST | Login with valid credentials returns token |
| TC15 | API GET | Get current user details with token |
| TC16 | API PATCH | Update account fullname |
| TC17 | API PUT | Replace account details |
| TC18 | API DELETE | Delete user account |
| TC19 | API Negative | Login with non-existing user |
| TC20 | API Negative | Get current user without/with invalid token |

## 7. Notes

- Adactin is a shared public demo site and can be slow, so slow steps (booking, itinerary) use longer explicit waits (`utilities/config.js`).
- Hotel check-in/check-out dates are calculated from today's date (`dateHelper.js`), so the tests do not break when hardcoded dates go out of date.
- Each API test creates its own unique user and deletes it afterwards, so API tests are independent and can run in parallel.
