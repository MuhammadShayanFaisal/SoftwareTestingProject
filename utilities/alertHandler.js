import logger from './logger.js';

// Alerts / Popups (JS alert, confirm, prompt) handle karne ke liye
// Note: listener action se PEHLE lagana zaroori hai, warna dialog miss ho jayega

/** Agle dialog ko Accept (OK) karega aur uska message return karega */
export function acceptNextDialog(page) {
    return new Promise((resolve) => {
        page.once('dialog', async (dialog) => {
            const message = dialog.message();
            logger.info(`Dialog aaya (${dialog.type()}): "${message}" -> Accept`);
            await dialog.accept();
            resolve(message);
        });
    });
}

/** Agle dialog ko Dismiss (Cancel) karega aur uska message return karega */
export function dismissNextDialog(page) {
    return new Promise((resolve) => {
        page.once('dialog', async (dialog) => {
            const message = dialog.message();
            logger.info(`Dialog aaya (${dialog.type()}): "${message}" -> Dismiss`);
            await dialog.dismiss();
            resolve(message);
        });
    });
}
