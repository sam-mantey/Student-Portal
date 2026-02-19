import puppeteer from 'puppeteer';
import fs from 'fs';
import readline from 'readline';

const pages = [
    // { name: 'status-checker', url: 'https://apps.knust.edu.gh/students/StudentInfo/ViewStatus' },
    // { name: 'course-registration', url: 'https://apps.knust.edu.gh/students/CourseRegistration/Register' },
    // { name: 'registration-slip', url: 'https://apps.knust.edu.gh/students/CourseRegistration/RegistrationSlip' },
    { name: 'display-results', url: 'https://apps.knust.edu.gh/students/ResultChecker/DisplayResults' }
];

async function waitForEnter() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    return new Promise(resolve => {
        rl.question('', () => {
            rl.close();
            resolve();
        });
    });
}

async function downloadPages() {
    console.log('Starting browser...');
    const browser = await puppeteer.launch({
        headless: false,
        userDataDir: './browser-session'
    });

    const page = await browser.newPage();

    console.log('Opening login page...');
    await page.goto('https://apps.knust.edu.gh/students');

    console.log('\n=================================');
    console.log('PLEASE LOG IN MANUALLY NOW');
    console.log('Press ENTER when you are on the dashboard...');
    console.log('=================================\n');

    await waitForEnter();

    for (const pageInfo of pages) {
        try {
            console.log(`\nFetching: ${pageInfo.name}...`);
            await page.goto(pageInfo.url, { waitUntil: 'networkidle0', timeout: 30000 });

            const html = await page.content();
            const filename = `reference-pages/${pageInfo.name}.html`;

            if (!fs.existsSync('reference-pages')) {
                fs.mkdirSync('reference-pages');
            }

            fs.writeFileSync(filename, html);
            console.log(`✓ Saved to ${filename}`);

        } catch (error) {
            console.log(`✗ Failed to fetch ${pageInfo.name}: ${error.message}`);
        }
    }

    console.log('\n=================================');
    console.log('Done! Check the reference-pages folder');
    console.log('=================================\n');

    await browser.close();
}

downloadPages().catch(console.error);
