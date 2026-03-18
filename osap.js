// const puppeteer = require('puppeteer');
import puppeteer from "puppeteer";

// ─── YOUR DETAILS ─────────────────────────────────────────────────
const CONFIG = {
    startDate: {
        month: '09',  // Full month name
        year: '2025',        // 2024, 2025, or 2026
    },
    schoolName: 'ALGONQUIN COLLEGE-OTTAWA/PERTH',
    rrsp: '1',
    otherAssets: '1',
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
    await page.setCacheEnabled(false);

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

        console.log('⚠️Fill your program name manually');

        await page.waitForSelector('input[name="enterAppForm:currentStatusInfo"]', { timeout: 0 });
        console.log('✅ Current Situation Page loaded');
        await fillCurrentSituation(page);
        console.log('✅ Current Situation Page completed');
        await page.locator('input[name="enterAppForm:saveNext"]').click();

        await page.waitForSelector('input[name="enterAppForm:prevYrTotalIncome"]', { timeout: 0 });
        console.log('✅ Financial information Page loaded');
        await fillFinancialInformation(page);
        console.log('✅ Financial information Page completed');
        await page.locator('input[name="enterAppForm:saveNext"]').click();

        await page.waitForSelector('a[name="enterAppForm:debtCalculator"]', { timeout: 0 });
        console.log('✅ Script completed');

    } catch (err) {
        console.error('❌ Error:', err.message);
        await page.screenshot({ path: 'osap_error.png' });
        console.log('📸 Screenshot saved as osap_error.png');
    }
})();

async function fillFinancialInformation(page) {
    const lastYearIncome = 'input[name="enterAppForm:prevYrTotalIncome"';
    page.waitForSelector(lastYearIncome);
    await page.click(lastYearIncome, { clickCount: 3 }); // select all existing text
    await page.type(lastYearIncome, '5000');

    // scholarships = 0
    await page.waitForSelector('input[name="enterAppForm:hasAcademicAward"]');
    await page.click('input[name="enterAppForm:hasAcademicAward"][value="0"]');

    // RRSP true
    await page.waitForSelector('input[name="enterAppForm:hasRRSP"]');
    await page.click('input[name="enterAppForm:hasRRSP"][value="1"]');

    // enterAppForm:RRSPNetValue
    const rrspValue = 'input[name="enterAppForm:RRSPNetValue"';
    page.waitForSelector(rrspValue);
    await page.click(rrspValue, { clickCount: 3 }); // select all existing text
    await page.type(rrspValue, CONFIG.rrsp);

    // other assets true
    await page.waitForSelector('input[name="enterAppForm:hasAssets"]');
    await page.click('input[name="enterAppForm:hasAssets"][value="1"]');

    // enterAppForm:totalOtherAssets
    const tfsaValue = 'input[name="enterAppForm:totalOtherAssets"';
    page.waitForSelector(tfsaValue);
    await page.click(tfsaValue, { clickCount: 3 }); // select all existing text
    await page.type(tfsaValue, CONFIG.otherAssets);
}

/** @TODO: move repetitive var names to const */
/** double check for igh school out date */
async function fillCurrentSituation(page) {
    //single
    await page.waitForSelector('input[name="enterAppForm:single1"]');
    await page.click('input[name="enterAppForm:single1"]');

    // out of school 6 years
    await page.waitForSelector('input[name="enterAppForm:outofschool6"]');
    await page.click('input[name="enterAppForm:outofschool6"][value="1"]');

    await page.waitForSelector('input[name="enterAppForm:permanentDisability"]');
    await page.click('input[name="enterAppForm:permanentDisability"][value="N"]');
    
    await page.waitForSelector('input[name="enterAppForm:prolongedDisability"]');
    await page.click('input[name="enterAppForm:prolongedDisability"][value="N"]');

    // currently in school = No
    await page.waitForSelector('input[name="enterAppForm:currentlyInHighSchool"]');
    await page.click('input[name="enterAppForm:currentlyInHighSchool"][value="N"]');

    //enterAppForm:hsMonth2
    const month = await page.waitForSelector('select[name="enterAppForm:hsMonth2"]', { timeout: 0 });
    await month.select('08');

    const years = await page.waitForSelector('select[name="enterAppForm:hsYear2"]', { timeout: 0 });
    await years.select('15');

    // indigenous  = N
    await page.waitForSelector('input[name="enterAppForm:aboriginalPersonFlag"]');
    await page.click('input[name="enterAppForm:aboriginalPersonFlag"][value="N"]');
}

/** best to get the full college name */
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

