import Ajv from 'ajv';
import config from './config.js';
import logger from './logger.js';
import apiData from '../testdata/apiData.json';

// Reusable API methods

const ajv = new Ajv({ allErrors: true });

/** Builds full URL: base + endpoint */
export function apiUrl(endpoint) {
    return `${config.apiBaseURL}${endpoint}`;
}

/** Bearer token header */
export function authHeader(token) {
    return { Authorization: `Bearer ${token}` };
}

/** Sends a request (get/post/put/patch/delete) and measures response time */
export async function sendRequest(request, method, endpoint, options = {}) {
    const url = apiUrl(endpoint);
    const start = Date.now();
    const response = await request[method](url, options);
    const responseTime = Date.now() - start;

    logger.info(`${method.toUpperCase()} ${url} -> ${response.status()} (${responseTime}ms)`);
    return { response, responseTime };
}

/** Validates body against a JSON schema; returns errors (empty array = valid) */
export function validateSchema(schema, body) {
    const validate = ajv.getSchema(schema.$id) || ajv.compile(schema);
    const valid = validate(body);
    if (!valid) {
        logger.error(`Schema errors: ${JSON.stringify(validate.errors)}`);
        return validate.errors;
    }
    return [];
}

/** Unique user data for every run (avoids "already exists" errors) */
export function generateUser() {
    const unique = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const username = `${apiData.newUser.usernamePrefix}${unique}`;
    return {
        fullname: apiData.newUser.fullname,
        email: `${username}${apiData.newUser.emailDomain}`,
        username,
        password: apiData.newUser.password,
    };
}

/** Register API */
export async function registerUser(request, user) {
    return await sendRequest(request, 'post', apiData.endpoints.register, { data: user });
}

/** Login API - returns the access token */
export async function loginUser(request, user) {
    const result = await sendRequest(request, 'post', apiData.endpoints.login, {
        data: { username: user.username, password: user.password },
    });
    const body = await result.response.json();
    return { ...result, body, token: body.data ? body.data.accessToken : undefined };
}

/** Delete API (also used for cleanup) */
export async function deleteUser(request, token) {
    return await sendRequest(request, 'delete', apiData.endpoints.deleteAccount, {
        headers: authHeader(token),
    });
}
