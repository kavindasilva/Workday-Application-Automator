// const puppeteer = require('puppeteer');
import puppeteer from "puppeteer";

// ─── YOUR DETAILS ─────────────────────────────────────────────────
const CONFIG = {
    startDate: {
        month: '09',  // Full month name
        year: '2025',        // 2024, 2025, or 2026
    },
    schoolName: 'ALGONQUIN COLLEGE-OTTAWA/PERTH',
};
// ──────────────────────────────────────────────────────────────────

(async () => {
    const browser = await puppeteer.launch({
        headless: false,
        defaultViewport: null,
        // args: ['--start-maximized'],
        args: ['--incognito'],
    });

    const page = await browser.newPage();

    try {
        // ─── Step 1: Load the page ───────────────────────────────────
        console.log('🌐 Loading OSAP Aid Estimator...');
        await page.goto(
            'https://osap.gov.on.ca/AidEstimator2526Web/enterapp/enter.xhtml',
            { waitUntil: 'networkidle2', timeout: 10000 }
        );
        console.log('✅ Page loaded');

        await fillStartDateAndYear(page);
        await page.locator('input[name="enterAppForm:saveNext"]').click();
        console.log('➡️ Clicked Next...');

        await page.waitForSelector('select[name="enterAppForm:selectInstitution"]', { timeout: 0 });
        await selectSchool(page);
        await page.locator('input[name="enterAppForm:saveNext"]').click();

        console.log('Fill your program name manually');

        await page.waitForSelector('input[name="enterAppForm:currentStatusInfo"]', { timeout: 0 });
        console.log('✅ Current Situation Page loaded');
        await fillCurrentSituation(page);


    } catch (err) {
        console.error('❌ Error:', err.message);
        await page.screenshot({ path: 'osap_error.png' });
        console.log('📸 Screenshot saved as osap_error.png');
    }
})();

async function fillCurrentSituation(page) {
    // enterAppForm:currentStatusInfo
    // page.locator('input[name="enterAppForm:currentStatusInfo"]').click();
    await page.waitForSelector('input[name="enterAppForm:single1"]');
    await page.click('input[name="enterAppForm:single1"]');
}

async function selectSchool(page) {
    await page.evaluate((schoolName) => {
        const schools = document.querySelector('select[name="enterAppForm:selectInstitution"]');

        const option = [...schools.options].find(o => o.text.includes(schoolName.toUpperCase()));
        if (!option) throw new Error(`School not found: ${schoolName}`);

        schools.value = option.value;
        schools.dispatchEvent(new Event('change', { bubbles: true }));
    }, CONFIG.schoolName);

}

async function fillStartDateAndYear(page) {
    console.log('📅 Selecting start month...');

    const month = await page.waitForSelector('select[name="enterAppForm:studyStartMonth"]', { timeout: 0 });
    await month.select(CONFIG.startDate.month);
    console.log(`✅ Month set to: ${CONFIG.startDate.month}`);

    const years = await page.waitForSelector('select[name="enterAppForm:studyStartYear"]', { timeout: 0 });
    await years.select(CONFIG.startDate.year);
    console.log(`✅ Year set to: ${CONFIG.startDate.year}`);
}

