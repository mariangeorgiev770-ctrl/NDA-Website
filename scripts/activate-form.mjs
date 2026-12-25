// Run deliberately, once per site/recipient setup. Sends one clearly labelled
// technical enquiry to the configured owner to trigger FormSubmit activation.
import { chromium } from '@playwright/test';
import { contact } from './content.mjs';
const browser = await chromium.launch();
const verify = process.argv.includes('--verify');
try {
 const page = await browser.newPage();
 await page.goto(process.env.PREVIEW_URL || 'http://localhost:4173/');
 await page.locator('.hero-actions [data-contact]').click();
 await page.locator('[name="name"]').fill(verify ? 'Nord — тест след активация' : 'Nord — техническа активация');
 await page.locator('[name="email"]').fill(contact.email);
 await page.locator('[name="business"]').fill('Nord Digital Agency');
 await page.locator('[name="message"]').fill(verify ? 'Тест след потвърдената активация: директното изпращане от формата на Nord към този имейл е свързано. Това е техническа проверка, а не клиентско запитване. Можете да изтриете това писмо.' : 'Техническа заявка за активиране на директното изпращане от формата на Nord. Това не е клиентско запитване. Ако получите писмо за активация от FormSubmit, потвърдете го, за да започнете да получавате запитвания.');
 const responsePromise = page.waitForResponse(r => r.url().startsWith('https://formsubmit.co/ajax/') && r.request().method()==='POST', {timeout:30000});
 await page.locator('.form-submit').click();
 const response = await responsePromise;
 const answer = await response.json();
 console.log(JSON.stringify({httpStatus:response.status(),success:answer.success,message:answer.message}));
} finally { await browser.close(); }
