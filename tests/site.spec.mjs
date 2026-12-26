import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import {readFile} from 'node:fs/promises';

// Automated tests must never send a real email. Each delivery test installs its
// own response over this default network block.
test.beforeEach(async({page})=>{
 await page.route('https://formsubmit.co/**',route=>route.abort());
});

for (const [lang,path] of [['bg','/'],['en','/en/']]) {
 test(`${lang}: accessible page, local resources and language navigation`,async({page})=>{
  const errors=[];const failures=[];const external=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400)failures.push(r.url());});
  page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1'))external.push(r.url());});
  await page.goto(path);
  await expect(page.locator('html')).toHaveAttribute('lang',lang);
  await expect(page.locator('h1')).toHaveCount(1);
  await page.evaluate(()=>document.fonts.ready);
  for(const image of await page.locator('main img').all()) await image.scrollIntoViewIfNeeded();
  await expect.poll(()=>page.locator('main img').evaluateAll(imgs=>imgs.every(x=>x.complete&&x.naturalWidth>0))).toBe(true);
  await page.emulateMedia({reducedMotion:'reduce'});
  const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  expect(results.violations).toEqual([]);
  expect(errors).toEqual([]);expect(failures).toEqual([]);expect(external).toEqual([]);
  await page.locator(`.languages a[lang="${lang==='bg'?'en':'bg'}"]`).click();
  await expect(page.locator('html')).toHaveAttribute('lang',lang==='bg'?'en':'bg');
 });
 test(`${lang}: service enquiry validates, submits once and confirms acceptance`,async({page})=>{
  const csp=(await readFile('_headers','utf8')).split('\n').find(line=>line.trim().startsWith('Content-Security-Policy:')).trim().slice('Content-Security-Policy:'.length).trim();
  await page.route(`http://127.0.0.1:4173${path}`,async route=>{
   const response=await route.fetch();
   await route.fulfill({response,headers:{...response.headers(),'content-security-policy':csp}});
  });
  let release;
  const pending=new Promise(resolve=>{release=resolve;});
  const submissions=[];
  await page.route('https://formsubmit.co/ajax/**',async route=>{
   submissions.push(route.request().postDataJSON());
   await pending;
   await route.fulfill({json:{success:'true',message:'Accepted'},headers:{'Access-Control-Allow-Origin':'*'}});
  });
  await page.goto(path);
  await page.locator('.service-link[data-service="2"]').click();
  const dialog=page.locator('#contact-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('select')).toHaveValue('2');
  await dialog.locator('[type="submit"]').click();
  await expect(dialog.locator('.email-result')).toBeHidden();
  await dialog.locator('[name="name"]').fill('Тестов бизнес');
  await dialog.locator('[name="email"]').fill('test@example.com');
  await dialog.locator('[name="business"]').fill('Хотел & Клиника');
  await dialog.locator('[name="message"]').fill('Сайт на български & English.');
  await dialog.locator('[name="time"]').fill('Вторник 14:00');
  await dialog.evaluate(el=>Promise.all(el.getAnimations().map(animation=>animation.finished)));
  const results=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();
  expect(results.violations).toEqual([]);
  await dialog.locator('[type="submit"]').click();
  await expect(dialog.locator('[type="submit"]')).toBeDisabled();
  await expect(dialog.locator('[name="message"]')).toBeDisabled();
  await expect.poll(()=>submissions.length).toBe(1);
  await formRequestSubmit(page);
  expect(submissions).toHaveLength(1);
  expect(submissions[0]).toMatchObject({name:'Тестов бизнес',email:'test@example.com',business:'Хотел & Клиника',service:'SEO',message:'Сайт на български & English.',preferred_call_time:'Вторник 14:00',_replyto:'test@example.com',language:lang});
  expect(submissions[0]._url).toBe(`http://127.0.0.1:4173${path}`);
  release();
  await expect(dialog.locator('.email-result')).toBeVisible();
  await expect(dialog.locator('#form-success-title')).toBeFocused();
  expect(page.url()).toBe(`http://127.0.0.1:4173${path}`);
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('.service-link[data-service="2"]')).toBeFocused();
  await page.locator('.service-link[data-service="2"]').click();
  await expect(dialog.locator('.email-result')).toBeVisible();
  await dialog.locator('#new-enquiry').click();
  await expect(dialog.locator('[name="name"]')).toHaveValue('');
  await expect(dialog.locator('[name="name"]')).toBeFocused();
 });
}

async function formRequestSubmit(page){
 await page.locator('#contact-form').evaluate(form=>form.requestSubmit());
}
async function fillEnquiry(page){
 await page.goto('/');
 await page.locator('.skip-intro').click();
 await page.locator('.hero-actions [data-contact]').click();
 await page.locator('[name="name"]').fill('Тест');
 await page.locator('[name="email"]').fill('test@example.com');
 await page.locator('[name="message"]').fill('Запазете това запитване при проблем.');
}
for (const failure of ['server','activation','network','invalid-json']) {
 test(`${failure}: failed delivery preserves details and permits retry`,async({page})=>{
  let attempts=0;
  await page.route('https://formsubmit.co/ajax/**',async route=>{
   attempts++;
   if(attempts>1)return route.fulfill({json:{success:true}});
   if(failure==='network')return route.abort('failed');
   if(failure==='server')return route.fulfill({status:503,json:{success:false}});
   if(failure==='invalid-json')return route.fulfill({status:200,body:'not JSON'});
   return route.fulfill({json:{success:'false',message:'This form needs Activation.'}});
  });
  await fillEnquiry(page);
  await page.locator('.form-submit').click();
  await expect(page.locator('#form-status')).toBeVisible();
  await expect(page.locator('.email-result')).toBeHidden();
  await expect(page.locator('[name="message"]')).toHaveValue('Запазете това запитване при проблем.');
  await expect(page.locator('.form-submit')).toBeEnabled();
  await page.locator('.form-submit').click();
  await expect(page.locator('.email-result')).toBeVisible();
  expect(attempts).toBe(2);
 });
}
test('timeout preserves input, closing and reopening does not start another send',async({page})=>{
 let requests=0;
 await page.route('https://formsubmit.co/ajax/**',()=>{requests++;});
 await fillEnquiry(page);
 await page.clock.install();
 await formRequestSubmit(page);
 await expect.poll(()=>requests).toBe(1);
 await page.keyboard.press('Escape');
 await page.locator('.hero-actions [data-contact]').click();
 await expect(page.locator('.form-submit')).toBeDisabled();
 await page.clock.fastForward(21000);
 await expect(page.locator('#form-status')).toBeVisible();
 await expect(page.locator('.form-submit')).toBeEnabled();
 await expect(page.locator('[name="message"]')).toHaveValue('Запазете това запитване при проблем.');
 expect(requests).toBe(1);
});
test('honeypot and whitespace validation prevent network submission',async({page})=>{
 let requests=0;
 await page.route('https://formsubmit.co/ajax/**',route=>{requests++;return route.abort();});
 await fillEnquiry(page);
 await page.locator('[name="name"]').fill('   ');
 await page.locator('.form-submit').click();
 expect(requests).toBe(0);
 await page.locator('[name="name"]').fill('Тест');
 await page.locator('[name="_honey"]').evaluate(input=>{input.value='bot-filled';});
 await page.locator('.form-submit').click();
 await expect(page.locator('#form-status')).toBeVisible();
 expect(requests).toBe(0);
});
test('mobile navigation, concept dialog, FAQ and responsive widths',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await page.locator('.menu-toggle').click();
 await expect(page.locator('#mobile-nav')).toBeVisible();
 await page.locator('#mobile-nav a[href="#concepts"]').click();
 await expect(page.locator('#mobile-nav')).toBeHidden();
 await page.locator('[data-project="dental"]').click();
 await expect(page.locator('#project-dental')).toBeVisible();
 await page.locator('#project-dental [data-contact]').click();
 await expect(page.locator('#project-dental')).not.toBeVisible();
 await expect(page.locator('#contact-dialog')).toBeVisible();
 await page.keyboard.press('Escape');
 await expect(page.locator('body')).not.toHaveClass(/modal-open/);
 await expect(page.locator('[data-project="dental"]')).toBeFocused();
 await page.locator('summary').first().click();
 await expect(page.locator('details').first()).toHaveAttribute('open','');
 for(const width of [320,375,390,768,1024,1440]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),`overflow at ${width}`).toBe(true);
 }
});
test('reduced motion and content without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false,reducedMotion:'reduce'});
 const page=await context.newPage();await page.goto('/');
 await expect(page.locator('h1')).toBeVisible();
 await expect(page.locator('.service-card').first()).toBeVisible();
 await expect(page.locator('.hero-actions [data-contact]')).toHaveAttribute('href','mailto:nordagency.business@gmail.com');
 await page.locator('summary').first().click();await expect(page.locator('details').first()).toHaveAttribute('open','');
 await context.close();
});


for (const [width, height] of [[1440,900],[390,844]]) {
 test(`reveals never flash backwards after power-on at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height});
  await page.goto('/en/');
  await page.evaluate(()=>{
   const elements=[...document.querySelectorAll('.intro-content > *, .reveal')];
   let previous=elements.map(el=>Number(getComputedStyle(el).opacity));
   window.revealDrops=[];
   const sample=()=>{
    const current=elements.map(el=>Number(getComputedStyle(el).opacity));
    current.forEach((value,i)=>{
     if(value<previous[i]-.02)window.revealDrops.push({element:elements[i].className,from:previous[i],to:value});
    });
    previous=current;
    window.revealFrame=requestAnimationFrame(sample);
   };
   sample();
  });
  await page.locator('.power').click();
  await expect(page.locator('.inside')).toBeFocused();
  await expect(page.locator('.hero-actions')).toHaveCSS('opacity','1');
  for(const section of ['#services','#concepts','#approach','#faq','#contact']){
   await page.locator(section).evaluate(el=>window.scrollTo(0,el.offsetTop));
   await expect(page.locator(`${section} h2`)).toHaveCSS('opacity','1');
  }
  // Layout refreshes (including FAQ expansion) must not restart completed reveals.
  await page.evaluate(()=>ScrollTrigger.refresh());
  await page.waitForTimeout(100);
  expect(await page.evaluate(()=>{
   cancelAnimationFrame(window.revealFrame);
   return window.revealDrops;
  })).toEqual([]);
 });

 test(`laptop powers on, covers the viewport and reverses at ${width}px`,async({page})=>{
  await page.setViewportSize({width,height});
  await page.goto('/en/');
  const screen = page.locator('.screen');
  const power = page.locator('.power');
  const intro = page.locator('.inside');
  await expect(power).toBeVisible();
  await expect(intro).toBeHidden();
  const off = await screen.boundingBox();
  expect(off.width).toBeLessThan(width);
  await page.evaluate(()=>window.scrollTo(0,(document.querySelector('.hero').offsetHeight-innerHeight)*.25));
  await expect(page.locator('.boot')).toHaveCSS('opacity','1');
  await expect(power).toBeHidden();
  await page.evaluate(()=>window.scrollTo(0,document.querySelector('.hero').offsetHeight-innerHeight));
  await expect(intro).toHaveCSS('opacity','1');
  await expect(page.locator('.intro-content h1')).toHaveCSS('opacity','1');
  const on = await screen.boundingBox();
  expect(on.x).toBeLessThanOrEqual(0);
  expect(on.y).toBeLessThanOrEqual(0);
  expect(on.width+on.x).toBeGreaterThanOrEqual(width);
  expect(on.height+on.y).toBeGreaterThanOrEqual(height);
  await expect(page.locator('.hero-actions [data-contact]')).toBeInViewport();
  await page.evaluate(()=>window.scrollTo(0,0));
  await expect(power).toHaveCSS('opacity','1');
  await expect(intro).toBeHidden();
  await power.click();
  await expect(intro).toBeFocused();
  await page.locator('.hero-actions a[href="#services"]').click();
  await expect(page.locator('#services h2')).toBeInViewport();
 });
}

test('reduced motion keeps the introduction reachable without a scroll timeline',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.goto('/');
 await expect(page.locator('.hero')).not.toHaveClass(/cinematic/);
 await page.locator('.power').click();
 await expect(page.locator('h1')).toBeInViewport();
 await expect(page.locator('.hero-actions [data-contact]')).toBeInViewport();
});

for (const path of ['/', '/en/']) {
 test(`touch phone keeps the laptop pinned through zoom and exits smoothly: ${path}`,async({browser})=>{
  // A narrow desktop viewport does not exercise the touch scrolling path.
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3});
  const page=await context.newPage();
  await page.goto(path);
  await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('.pinned')).toHaveCSS('position','sticky');
  await page.locator('.power').tap();
  await expect(page.locator('.inside')).toBeFocused();
  await expect(page.locator('.hero-actions')).toHaveCSS('opacity','1');
  await expect(page.locator('.stage')).toBeHidden();
  await expect(page.locator('.inside')).toHaveCSS('background-image',/aurora\.webp/);
  for (const progress of [.95,.75,.4,.7,1,1.02,1.08]) {
   const geometry=await page.evaluate(async progress=>{
    const end=document.querySelector('#intro').offsetTop;
    window.scrollTo(0,Math.round(end*progress));
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const pinned=document.querySelector('.pinned').getBoundingClientRect();
    return {top:pinned.top,expected:-Math.max(0,scrollY-end),overflow:document.documentElement.scrollWidth>innerWidth};
   },progress);
   expect(geometry.top).toBeCloseTo(geometry.expected,0);
   expect(geometry.overflow).toBe(false);
   if (progress === .4) await expect(page.locator('.chassis')).toBeVisible();
   if (progress >= 1) await expect(page.locator('.stage')).toBeHidden();
  }
  await page.evaluate(()=>window.scrollTo(0,0));
  await expect(page.locator('.power')).toHaveCSS('opacity','1');
  // Real orientation/width changes still recalculate the zoom.
  await page.setViewportSize({width:844,height:390});
  await page.waitForTimeout(350);
  await page.locator('.skip-intro').tap();
  await expect(page.locator('.stage')).toBeHidden();
  await expect(page.locator('.hero-actions [data-contact]')).toBeInViewport();
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('.hero')).not.toHaveClass(/cinematic/);
  await expect(page.locator('.chassis')).toBeVisible();
  await context.close();
 });
}

