import { test as base } from '@playwright/test';
import logger from '../utilities/logger.js';
import { generateUser, registerUser, loginUser, deleteUser } from '../utilities/apiHelper.js';

// API fixtures: apiUser registers + logs in a fresh user before the test and deletes it after,
// so every API test is independent

export const test = base.extend({

    apiUser: async ({ request }, use) => {
        // SETUP
        const user = generateUser();
        await registerUser(request, user);
        const { token } = await loginUser(request, user);
        logger.info(`apiUser fixture: user ${user.username} ready`);

        const apiUser = { ...user, token, deleted: false };
        await use(apiUser);

        // TEARDOWN - delete the user unless the test already did
        if (!apiUser.deleted) {
            await deleteUser(request, apiUser.token);
            logger.info(`apiUser fixture: cleanup - user ${apiUser.username} deleted`);
        }
    },

    // Attach execution logs of every API test to the report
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
