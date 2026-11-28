import logger from './logger.js';

// Handles JS alert / confirm / prompt popups.
// Register the listener BEFORE the action that opens the dialog

/** Accepts (OK) the next dialog and returns its message */
export function acceptNextDialog(page) {
    return new Promise((resolve) => {
        page.once('dialog', async (dialog) => {
            const message = dialog.message();
            logger.info(`Dialog (${dialog.type()}): "${message}" -> Accept`);
            await dialog.accept();
            resolve(message);
        });
    });
}

/** Dismisses (Cancel) the next dialog and returns its message */
export function dismissNextDialog(page) {
    return new Promise((resolve) => {
        page.once('dialog', async (dialog) => {
            const message = dialog.message();
            logger.info(`Dialog (${dialog.type()}): "${message}" -> Dismiss`);
            await dialog.dismiss();
            resolve(message);
        });
    });
}
