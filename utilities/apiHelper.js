import Ajv from 'ajv';
import config from './config.js';
import logger from './logger.js';
import apiData from '../testdata/apiData.json';

// API ke reusable methods - har test mein same code dobara na likhna pare

const ajv = new Ajv({ allErrors: true });

/** Full URL banata hai: base + endpoint */
export function apiUrl(endpoint) {
    return `${config.apiBaseURL}${endpoint}`;
}

/** Bearer token header */
export function authHeader(token) {
    return { Authorization: `Bearer ${token}` };
}

/**
 * Request bhejta hai aur response time bhi measure karta hai
 * method = get / post / put / patch / delete
 */
export async function sendRequest(request, method, endpoint, options = {}) {
    const url = apiUrl(endpoint);
    const start = Date.now();
    const response = await request[method](url, options);
    const responseTime = Date.now() - start;

    logger.info(`${method.toUpperCase()} ${url} -> ${response.status()} (${responseTime}ms)`);
    return { response, responseTime };
}

/** JSON schema validate karta hai, errors return karta hai (khali array = valid) */
export function validateSchema(schema, body) {
    const validate = ajv.getSchema(schema.$id) || ajv.compile(schema);
    const valid = validate(body);
    if (!valid) {
        logger.error(`Schema errors: ${JSON.stringify(validate.errors)}`);
        return validate.errors;
    }
    return [];
}

/** Har run mein unique user data (taake "already exists" error na aaye) */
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

/** Login API - token return karta hai */
export async function loginUser(request, user) {
    const result = await sendRequest(request, 'post', apiData.endpoints.login, {
        data: { username: user.username, password: user.password },
    });
    const body = await result.response.json();
    return { ...result, body, token: body.data ? body.data.accessToken : undefined };
}

/** Delete API (cleanup ke liye bhi use hota hai) */
export async function deleteUser(request, token) {
    return await sendRequest(request, 'delete', apiData.endpoints.deleteAccount, {
        headers: authHeader(token),
    });
}
