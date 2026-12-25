import lighthouse from 'lighthouse';
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
await mkdir('.tmp',{recursive:true});
const browser = await chromium.launch({args:['--remote-debugging-port=9222']});
try {
 const result = await lighthouse('http://127.0.0.1:4173/',{
  port:9222,output:'html',logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']
 });
 await writeFile('.tmp/lighthouse-mobile.html',result.report);
 await writeFile('.tmp/lighthouse-mobile.json',JSON.stringify(result.lhr,null,2));
 console.log(JSON.stringify({scores:Object.fromEntries(Object.entries(result.lhr.categories).map(([k,v])=>[k,v.score*100])),metrics:Object.fromEntries(['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index'].map(k=>[k,result.lhr.audits[k].displayValue])),issues:Object.entries(result.lhr.audits).filter(([,v])=>v.score!==null&&v.score<.9).map(([k,v])=>({id:k,title:v.title,value:v.displayValue}))},null,2));
} finally { await browser.close(); }
