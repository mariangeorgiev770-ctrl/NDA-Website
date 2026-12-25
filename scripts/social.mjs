import { chromium } from '@playwright/test';

// Use the rendered opening so shared links carry the same branding as the site.
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'});
  await page.goto('http://127.0.0.1:4173/');
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({
    path:'assets/social.jpg', quality:90,
    style:'.header,.scene-controls{display:none}.signature{width:105svh}.stage{--device:72svh}'
  });
} finally {
  await browser.close();
}
