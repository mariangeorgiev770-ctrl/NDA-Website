import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
await mkdir('.tmp',{recursive:true});
const browser = await chromium.launch();
const page = await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1});
await page.goto('http://127.0.0.1:4173/');
await page.evaluate(()=>document.fonts.ready);
for (const [width,height] of [[1440,900],[390,844]]) {
 await page.setViewportSize({width,height});
 await page.waitForTimeout(1200);
 for (const [name,progress] of [['off',0],['boot',.25],['zoom',.5],['on',1]]) {
  await page.evaluate(progress=>scrollTo(0,document.querySelector('#intro').offsetTop*progress),progress);
  await page.waitForTimeout(400);
  await page.screenshot({path:`.tmp/${width}-${name}.png`});
 }
 await page.evaluate(()=>scrollTo(0,0));
}
await page.setViewportSize({width:1440,height:1000});
await page.emulateMedia({reducedMotion:'reduce'});
await page.screenshot({path:'.tmp/desktop.png',fullPage:true});
await page.screenshot({path:'.tmp/hero.png'});
await page.setViewportSize({width:390,height:844});
await page.screenshot({path:'.tmp/mobile.png',fullPage:true});
await page.screenshot({path:'.tmp/mobile-hero.png'});
const metrics=await page.evaluate(()=>({navigation:performance.getEntriesByType('navigation')[0].toJSON(),resources:performance.getEntriesByType('resource').map(r=>({name:r.name,bytes:r.transferSize,duration:r.duration})),width:innerWidth,scrollWidth:document.documentElement.scrollWidth}));
await writeFile('.tmp/browser-metrics.json',JSON.stringify(metrics,null,2));
console.log(JSON.stringify({resources:metrics.resources.length,transferredBytes:metrics.resources.reduce((sum,r)=>sum+r.bytes,0),domContentLoadedMs:metrics.navigation.domContentLoadedEventEnd,scrollWidth:metrics.scrollWidth}));
await browser.close();
