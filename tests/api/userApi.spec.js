import { test, expect } from '../../fixtures/apiSetup.js';
import apiData from '../../testdata/apiData.json';
import userSchema from '../../testdata/schemas/userResponseSchema.json';
import loginSchema from '../../testdata/schemas/loginResponseSchema.json';
import errorSchema from '../../testdata/schemas/errorResponseSchema.json';
import logger from '../../utilities/logger.js';
import {
  sendRequest, authHeader, validateSchema, generateUser, registerUser, loginUser, deleteUser,
} from '../../utilities/apiHelper.js';

const ep = apiData.endpoints;

// Common checks jo har successful response pe lagte hain
async function verifyCommon(response, responseTime) {
  expect(response.headers()['content-type']).toContain(apiData.expectedHeaders['content-type']);
  expect(responseTime).toBeLessThan(apiData.maxResponseTime);
}

test.describe('API Test Cases - User Module', () => {

  // ---- Hooks ----
  test.beforeAll(async () => {
    logger.info('Suite START: API Test Cases');
  });

  test.afterEach(async ({}, testInfo) => {
    logger.info(`Result: ${testInfo.title} -> ${testInfo.status}`);
  });

  test.afterAll(async () => {
    logger.info('Suite END: API Test Cases');
  });

  // TC13: POST - Register
  test('TC13 - POST Register a new user', { tag: ['@api', '@positive', '@smoke'] }, async ({ request }) => {
    const user = generateUser();

    const { response, responseTime } = await test.step('Send POST /users/register', async () => {
      return await registerUser(request, user);
    });
    const body = await response.json();

    await test.step('Validate status, body, schema, headers and time', async () => {
      expect(response.status()).toBe(apiData.register.expectedStatus);
      expect(body.message).toBe(apiData.register.expectedMessage);
      expect(body.data.username).toBe(user.username);
      expect(body.data.email).toBe(user.email);
      expect(body.data.fullname).toBe(user.fullname);
      expect(validateSchema(userSchema, body)).toEqual([]);
      await verifyCommon(response, responseTime);
    });

    // cleanup - banaya hua user delete
    const { token } = await loginUser(request, user);
    await deleteUser(request, token);
  });

  // TC14: POST - Login
  test('TC14 - POST Login with valid credentials returns token', { tag: ['@api', '@positive', '@smoke'] }, async ({ request, apiUser }) => {
    const { response, responseTime, body } = await test.step('Send POST /users/login', async () => {
      return await loginUser(request, apiUser);
    });

    await test.step('Validate status, token, schema, headers and time', async () => {
      expect(response.status()).toBe(apiData.login.expectedStatus);
      expect(body.message).toBe(apiData.login.expectedMessage);
      expect(body.data.user.username).toBe(apiUser.username);
      expect(body.data.accessToken).toBeTruthy();
      expect(validateSchema(loginSchema, body)).toEqual([]);
      await verifyCommon(response, responseTime);
    });
  });

  // TC15: GET - Current user
  test('TC15 - GET current user details with token', { tag: ['@api', '@positive', '@smoke'] }, async ({ request, apiUser }) => {
    const { response, responseTime } = await test.step('Send GET /users/current-user', async () => {
      return await sendRequest(request, 'get', ep.currentUser, { headers: authHeader(apiUser.token) });
    });
    const body = await response.json();

    await test.step('Validate status, body, schema, headers and time', async () => {
      expect(response.status()).toBe(apiData.currentUser.expectedStatus);
      expect(response.ok()).toBeTruthy();
      expect(body.message).toBe(apiData.currentUser.expectedMessage);
      expect(body.data.username).toBe(apiUser.username);
      expect(body.data.email).toBe(apiUser.email);
      expect(validateSchema(userSchema, body)).toEqual([]);
      await verifyCommon(response, responseTime);
    });
  });

  // TC16: PATCH - Partial update
  test('TC16 - PATCH update account fullname', { tag: ['@api', '@positive'] }, async ({ request, apiUser }) => {
    const payload = { fullname: apiData.patchUser.payload.fullname, email: apiUser.email };

    const { response, responseTime } = await test.step('Send PATCH /users/update-account', async () => {
      return await sendRequest(request, 'patch', ep.updateAccount, {
        headers: authHeader(apiUser.token),
        data: payload,
      });
    });
    const body = await response.json();

    await test.step('Validate updated fields', async () => {
      expect(response.status()).toBe(apiData.patchUser.expectedStatus);
      expect(body.message).toBe(apiData.patchUser.expectedMessage);
      expect(body.data.fullname).toBe(payload.fullname);
      expect(body.data.username).toBe(apiUser.username);   // username same rehna chahiye
      expect(validateSchema(userSchema, body)).toEqual([]);
      await verifyCommon(response, responseTime);
    });

    await test.step('Verify change with GET current user', async () => {
      const { response: getRes } = await sendRequest(request, 'get', ep.currentUser, { headers: authHeader(apiUser.token) });
      expect((await getRes.json()).data.fullname).toBe(payload.fullname);
    });
  });

  // TC17: PUT - Full replace
  test('TC17 - PUT replace account details', { tag: ['@api', '@positive'] }, async ({ request, apiUser }) => {
    const newUsername = `${apiUser.username}${apiData.putUser.payload.usernameSuffix}`;
    const payload = {
      fullname: apiData.putUser.payload.fullname,
      email: `${newUsername}${apiData.newUser.emailDomain}`,
      username: newUsername,
    };

    const { response, responseTime } = await test.step('Send PUT /users/replace-account', async () => {
      return await sendRequest(request, 'put', ep.replaceAccount, {
        headers: authHeader(apiUser.token),
        data: payload,
      });
    });
    const body = await response.json();

    await test.step('Validate replaced fields', async () => {
      expect(response.status()).toBe(apiData.putUser.expectedStatus);
      expect(body.message).toBe(apiData.putUser.expectedMessage);
      expect(body.data.fullname).toBe(payload.fullname);
      expect(body.data.username).toBe(payload.username);
      expect(body.data.email).toBe(payload.email);
      expect(validateSchema(userSchema, body)).toEqual([]);
      await verifyCommon(response, responseTime);
    });

    await test.step('Verify with GET user by new username', async () => {
      const { response: getRes } = await sendRequest(request, 'get', ep.userByUsername + payload.username);
      expect(getRes.status()).toBe(200);
      expect((await getRes.json()).data.fullname).toBe(payload.fullname);
    });
  });

  // TC18: DELETE - Delete account
  test('TC18 - DELETE user account', { tag: ['@api', '@positive'] }, async ({ request, apiUser }) => {
    const { response, responseTime } = await test.step('Send DELETE /users/delete-account', async () => {
      return await deleteUser(request, apiUser.token);
    });
    const body = await response.json();
    apiUser.deleted = true;   // fixture ko batana ke cleanup ki zaroorat nahi

    await test.step('Validate delete response', async () => {
      expect(response.status()).toBe(apiData.deleteUser.expectedStatus);
      expect(body.success).toBe(true);
      expect(body.message).toBe(apiData.deleteUser.expectedMessage);
      await verifyCommon(response, responseTime);
    });

    await test.step('Verify user no longer exists', async () => {
      const { response: getRes } = await sendRequest(request, 'get', ep.userByUsername + apiUser.username);
      expect((await getRes.json()).data).toBeNull();
    });
  });

  // TC19: Negative - Login with non-existing user
  test('TC19 - POST Login with non-existing user (negative)', { tag: ['@api', '@negative'] }, async ({ request }) => {
    const { response, responseTime } = await test.step('Send POST /users/login with invalid user', async () => {
      return await sendRequest(request, 'post', ep.login, { data: apiData.invalidLogin.payload });
    });
    const body = await response.json();

    await test.step('Validate error response', async () => {
      expect(response.status()).toBe(apiData.invalidLogin.expectedStatus);
      expect(body.success).toBe(false);
      expect(body.message).toBe(apiData.invalidLogin.expectedMessage);
      expect(validateSchema(errorSchema, body)).toEqual([]);
      await verifyCommon(response, responseTime);
    });
  });

  // TC20: Negative - Protected API without valid token
  test('TC20 - GET current user without/invalid token (negative)', { tag: ['@api', '@negative'] }, async ({ request }) => {

    await test.step('Without token -> 401', async () => {
      const { response, responseTime } = await sendRequest(request, 'get', ep.currentUser);
      const body = await response.json();
      expect(response.status()).toBe(apiData.unauthorized.expectedStatus);
      expect(body.message).toBe(apiData.unauthorized.expectedMessage);
      expect(validateSchema(errorSchema, body)).toEqual([]);
      await verifyCommon(response, responseTime);
    });

    await test.step('With invalid token -> 401', async () => {
      const { response } = await sendRequest(request, 'get', ep.currentUser, {
        headers: authHeader(apiData.unauthorized.invalidToken),
      });
      expect(response.status()).toBe(apiData.unauthorized.expectedStatus);
      expect(validateSchema(errorSchema, await response.json())).toEqual([]);
    });
  });
});
