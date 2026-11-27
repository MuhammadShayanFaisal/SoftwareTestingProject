import { test as base } from '@playwright/test';
import logger from '../utilities/logger.js';
import { generateUser, registerUser, loginUser, deleteUser } from '../utilities/apiHelper.js';

// API tests ke liye fixtures
// apiUser fixture: test se pehle naya user register + login, test ke baad delete (cleanup)
// Is tarah har API test independent hai (dusre test pe depend nahi karta)

export const test = base.extend({

    apiUser: async ({ request }, use) => {
        // SETUP
        const user = generateUser();
        await registerUser(request, user);
        const { token } = await loginUser(request, user);
        logger.info(`apiUser fixture: user ${user.username} ready`);

        const apiUser = { ...user, token, deleted: false };
        await use(apiUser);

        // TEARDOWN - agar test ne khud delete nahi kiya to yahan delete
        if (!apiUser.deleted) {
            await deleteUser(request, apiUser.token);
            logger.info(`apiUser fixture: cleanup - user ${apiUser.username} deleted`);
        }
    },

    // Har API test ke logs report mein attach
    apiLogs: [
        async ({}, use, testInfo) => {
            logger.startTest();
            logger.info(`===== START: ${testInfo.title} =====`);
            await use();
            logger.info(`===== END: ${testInfo.title} | Status: ${testInfo.status} =====`);
            await testInfo.attach('Execution Logs', {
                body: logger.getTestLogs(),
                contentType: 'text/plain',
            });
        },
        { auto: true },
    ],
});

export { expect } from '@playwright/test';
