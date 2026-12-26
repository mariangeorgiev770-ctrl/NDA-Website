import { opening } from './opening.mjs';
import { mkdir, writeFile, copyFile, readdir } from 'node:fs/promises';
import { content, contact } from './content.mjs';

const origin = process.env.SITE_URL?.replace(/\/$/, '');
if (origin && !/^https:\/\/[^/]+$/.test(origin)) throw new Error('SITE_URL must be an HTTPS origin, without a path.');
const mark = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 33V7h7l16 19V7h7v26h-7L12 14v19Z" fill="currentColor"/><path d="M24 2h14v14h-5V7h-9Z" fill="currentColor"/></svg>';
const arrow = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" stroke="currentColor" stroke-width="1.6"/></svg>';
const icons = {
 web: '<rect x="3" y="5" width="26" height="22" rx="2"/><path d="M3 11h26M8 8h1m3 0h1M13 16l-4 3 4 3m6-6 4 3-4 3"/>',
 brand: '<path d="m16 2 14 14-14 14L2 16Z"/><path d="m16 9 7 7-7 7-7-7Z"/>',
 search: '<circle cx="13" cy="13" r="10"/><path d="m20 20 9 9M8 16l4-5 4 3 4-5"/>',
 ai: '<rect x="10" y="10" width="12" height="12" rx="2"/><path d="M16 2v8m0 12v8M2 16h8m12 0h8M6 6l5 5m10 10 5 5M26 6l-5 5M11 21l-5 5"/>'
};
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

for (const [lang, c] of Object.entries(content)) {
 const base = lang === 'bg' ? './' : '../';
 const home = lang === 'bg' ? './' : './';
 const button = (label, cls = 'button button-dark', extra = '') => `<a href="mailto:${contact.email}" class="${cls}" data-contact ${extra}>${label}${arrow}</a>`;
 const brand = `<a class="brand" href="${home}" aria-label="Nord — ${lang === 'bg' ? 'начало' : 'home'}">${mark}<span>nord<span class="brand-period">.</span></span></a>`;
 const image = (name, alt, cls = '', eager = false) => `<picture class="${cls}"><source type="image/avif" srcset="${base}assets/${name}-768.avif 768w, ${base}assets/${name}-1536.avif 1536w" sizes="${name === 'luxury-hotel' && eager ? '100vw' : '(max-width: 700px) 100vw, 50vw'}"><img src="${base}assets/${name}-1536.webp" srcset="${base}assets/${name}-768.webp 768w, ${base}assets/${name}-1536.webp 1536w" sizes="${eager ? '100vw' : '(max-width: 700px) 100vw, 50vw'}" width="1536" height="1024" alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></picture>`;
 const path = lang === 'bg' ? '/' : '/en/';
 const html = `<!doctype html>
<html lang="${lang}">
<head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
 <title>${c.title}</title><meta name="description" content="${esc(c.description)}"><meta name="theme-color" content="#0b0b0a">
 <meta property="og:type" content="website"><meta property="og:site_name" content="Nord Digital Agency"><meta property="og:title" content="${esc(c.title)}"><meta property="og:description" content="${esc(c.description)}"><meta property="og:locale" content="${lang === 'bg' ? 'bg_BG' : 'en_GB'}">
 ${origin ? `<link rel="canonical" href="${origin}${path}"><link rel="alternate" hreflang="bg" href="${origin}/"><link rel="alternate" hreflang="en" href="${origin}/en/"><link rel="alternate" hreflang="x-default" href="${origin}/"><meta property="og:url" content="${origin}${path}"><meta property="og:image" content="${origin}/assets/social.jpg"><meta name="twitter:card" content="summary_large_image">` : '<meta name="robots" content="noindex, nofollow">'}
 <link rel="icon" href="${base}assets/favicon.svg" type="image/svg+xml">
 <link rel="preload" href="${base}assets/fonts/manrope-${lang === 'bg' ? 'cyrillic' : 'latin'}-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
 <link rel="preload" as="image" fetchpriority="high" href="${base}assets/fjord-mobile.webp" media="(max-width: 760px)">
 <link rel="preload" as="image" fetchpriority="high" href="${base}assets/fjord.webp" media="(min-width: 761px)">
 <link rel="stylesheet" href="${base}styles.css"><script src="${base}assets/gsap.min.js" defer></script><script src="${base}assets/ScrollTrigger.min.js" defer></script><script src="${base}assets/ScrollSmoother.min.js" defer></script><script src="${base}site.js" defer></script>
 <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'Organization',name:'Nord Digital Agency',email:contact.email,description:c.description,...(origin?{url:origin,logo:`${origin}/assets/logo.svg`}:{})})}</script>
</head>
<body data-lang="${lang}">
 <a class="skip-link" href="#main">${c.skip}</a>
 <header class="header"><div class="container header-inner">${brand}
  <nav class="desktop-nav" aria-label="${lang === 'bg' ? 'Основна навигация' : 'Main navigation'}"><a href="#services">${c.nav[0]}</a><a href="#concepts">${c.nav[1]}</a><a href="#approach">${c.nav[2]}</a><a href="#faq">FAQ</a></nav>
  <div class="header-actions"><div class="languages" aria-label="${lang === 'bg' ? 'Език' : 'Language'}"><a href="${base}" lang="bg" hreflang="bg" ${lang === 'bg' ? 'aria-current="page"' : ''}>BG</a><span>/</span><a href="${base}en/" lang="en" hreflang="en" ${lang === 'en' ? 'aria-current="page"' : ''}>EN</a></div>${button(c.book,'button button-small button-gold')}<button class="menu-toggle" aria-expanded="false" aria-controls="mobile-nav" aria-label="${c.menu}"><span></span><span></span></button></div>
 </div><nav id="mobile-nav" class="mobile-nav" aria-label="${c.menu}" hidden><a href="#services">${c.nav[0]}</a><a href="#concepts">${c.nav[1]}</a><a href="#approach">${c.nav[2]}</a><a href="#faq">FAQ</a><a href="#contact">${c.book}</a></nav></header>
 <main id="main">
  ${opening({c,base,lang,mark,button})}
  <section class="services section container" id="services"><div class="section-heading"><div><p class="eyebrow reveal">${c.servicesLabel}</p><h2 class="reveal">${c.servicesTitle}</h2></div><p class="body-copy reveal">${c.servicesText}</p></div><div class="services-grid">${c.services.map((s,i)=>`<article class="service-card reveal"><div class="service-top"><svg class="service-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.35" aria-hidden="true">${icons[s.icon]}</svg><span class="service-index">0${i+1}</span></div><h3>${s.title}</h3><p class="service-description">${s.text}</p><div class="tags">${s.tags.map(t=>`<span>${t}</span>`).join('')}</div><a class="service-link" href="mailto:${contact.email}" data-contact data-service="${i}" aria-label="${c.serviceMore} ${s.title}">${arrow}</a></article>`).join('')}</div></section>
  <section class="projects section" id="concepts"><div class="container"><div class="section-heading"><div><p class="eyebrow reveal">${c.projectsLabel}</p><h2 class="reveal">${c.projectsTitle}</h2></div><p class="body-copy reveal">${c.projectsText}</p></div><div class="projects-grid">${c.projects.map((p,i)=>`<article class="project-card reveal"><button class="project-visual ${p.id}" data-project="${p.id}" aria-label="${c.explore}: ${p.name}">${image(i===0?'luxury-dental':'luxury-hotel',p.alt)}<span class="project-chip">${c.concept}</span><span class="project-mini-site"><span class="mini-nav"><strong>${p.name}</strong><span>● &nbsp; ● &nbsp; ●</span></span><span class="mini-content"><span class="mini-label">${p.category}</span><span class="mini-heading">${p.tagline}</span><span class="mini-line"></span></span></span><span class="round-arrow">${arrow}</span></button><div class="project-info"><div><h3>${p.name}</h3><p>${p.description}</p></div><span class="project-number">0${i+1}</span></div><p class="project-tags">${p.tags}</p></article>`).join('')}</div><p class="concept-note">${c.conceptNote}</p></div></section>
  <section class="process section" id="approach"><div class="container process-layout"><div class="process-lead"><div class="section-heading"><div><p class="eyebrow reveal">${c.processLabel}</p><h2 class="reveal">${c.processTitle}</h2></div><p class="body-copy reveal">${c.processText}</p></div><div class="compass" aria-hidden="true"><span>N</span><i class="needle"></i></div></div><div class="steps">${c.steps.map((s,i)=>`<article class="step reveal"><span class="step-number">0${i+1}</span><h3>${s[0]}</h3><p>${s[1]}</p></article>`).join('')}</div></div></section>
  <section id="faq" class="faq section container"><div><p class="eyebrow reveal">${c.faqLabel}</p><h2 class="reveal">${c.faqTitle}</h2></div><div class="faq-list">${c.faqs.map(f=>`<details class="reveal"><summary>${f[0]}<span aria-hidden="true">+</span></summary><p>${f[1]}</p></details>`).join('')}</div></section>
  <section id="contact" class="contact section"><div class="container"><p class="eyebrow reveal"><span class="status-dot"></span>${c.contactLabel}</p><div class="contact-grid"><div><h2 class="reveal">${c.contactTitle}</h2><p class="reveal">${c.contactText}</p></div><div class="contact-action reveal">${button(c.primary,'button button-gold button-large')}<p class="contact-note">${c.contactNote}</p><div class="direct-email"><span>${c.emailLabel}</span><a href="mailto:${contact.email}">${contact.email}${arrow}</a></div></div></div></div></section>
 </main>
 <footer class="footer"><div class="container"><div class="footer-top">${brand}<p>${c.footerLine}</p><a class="back-top" href="#">${c.top}<span aria-hidden="true">↑</span></a></div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Nord Digital Agency. ${c.rights}</span><a href="${base}${lang === 'bg' ? 'privacy.html' : 'en/privacy.html'}">${c.privacy}</a><span>42°41′ N &nbsp; 23°19′ E</span></div></div></footer>
 <dialog id="contact-dialog" aria-labelledby="contact-dialog-title">
  <button class="dialog-close" type="button" aria-label="${c.close}">×</button>
  <div class="dialog-heading"><span class="eyebrow">LET’S GO NORTH ↗</span><h2 id="contact-dialog-title">${c.dialogTitle}</h2><p>${c.dialogIntro}</p></div>
  <form id="contact-form" action="https://formsubmit.co/${esc(contact.email)}" method="POST">
   <fieldset id="contact-fields">
    <input type="hidden" name="_subject" value="Nord — ${lang==='bg'?'Ново запитване от сайта':'New website enquiry'}"><input type="hidden" name="_template" value="table"><input type="hidden" name="_captcha" value="false">
    <div class="form-trap" aria-hidden="true"><label>Leave empty<input name="_honey" tabindex="-1" autocomplete="off"></label></div>
    <div class="form-row"><label>${c.fields.name}<input name="name" autocomplete="name" required maxlength="100"></label><label>${c.fields.email}<input name="email" type="email" autocomplete="email" required maxlength="150"></label></div>
    <label>${c.fields.business}<input name="business" autocomplete="organization" maxlength="150"></label>
    <label>${c.fields.service}<select name="service"><option value="">${c.fields.select}</option>${c.services.map((s,i)=>`<option value="${i}">${s.title}</option>`).join('')}</select></label>
    <label>${c.fields.message}<textarea name="message" rows="3" maxlength="1500" placeholder="${c.fields.placeholder}" required></textarea></label>
    <label>${c.fields.time}<input name="time" maxlength="150" placeholder="${c.fields.timePlaceholder}"></label>
    <p class="form-note">${c.formNote} <a href="${base}${lang==='bg'?'privacy.html':'en/privacy.html'}">${c.privacy}</a></p>
    <button class="button button-dark form-submit" type="submit"><span data-submit-label>${c.formSubmit}</span>${arrow}</button>
   </fieldset>
   <p id="form-status" role="status" tabindex="-1" hidden><span></span> <a href="mailto:${contact.email}">${contact.email}</a>. <button type="button" id="form-fallback">${c.formFallback}</button></p>
  </form>
  <div class="email-result" hidden><h3 id="form-success-title" tabindex="-1">${c.formSuccessTitle}</h3><p role="status">${c.formSuccess}</p><button type="button" class="button button-dark" id="new-enquiry">${c.formAgain}${arrow}</button></div>
 </dialog>
 ${c.projects.map((p,i)=>`<dialog class="project-dialog" id="project-${p.id}" aria-labelledby="project-title-${p.id}"><button class="dialog-close" type="button" aria-label="${c.close}">×</button>${image(i===0?'luxury-dental':'luxury-hotel',p.alt,'dialog-project-image')}<div class="project-dialog-content"><p class="eyebrow">${c.concept} / ${p.name}</p><h2 id="project-title-${p.id}">${p.heading}</h2><p>${p.text}</p><ul>${p.features.map(x=>`<li>${x}</li>`).join('')}</ul><p class="form-note">${c.conceptNote}</p>${button(c.book)}</div></dialog>`).join('')}
 <script type="application/json" id="contact-config">${JSON.stringify({email:contact.email,bookingUrl:contact.bookingUrl,endpoint:`https://formsubmit.co/ajax/${contact.email}`,lang,services:c.services.map(x=>x.title),fields:c.fields,submit:c.formSubmit,sending:c.formSending,error:c.formError,fallback:c.formFallback,required:c.formRequired})}</script>
</body></html>`;
 await mkdir(lang==='bg'?'.':'en',{recursive:true});
 await writeFile(lang==='bg'?'index.html':'en/index.html',html);
 const privacy = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${c.privacyTitle} — Nord</title><meta name="robots" content="noindex"><link rel="icon" href="${base}assets/favicon.svg"><link rel="stylesheet" href="${base}styles.css"></head><body><header class="header"><div class="container header-inner">${brand}<a class="text-link" href="${base}${lang==='en'?'en/':''}">← ${lang==='bg'?'Обратно към сайта':'Back to the site'}</a></div></header><main class="container privacy-page"><p class="eyebrow">NORD DIGITAL AGENCY</p><h1>${c.privacyTitle}</h1>${c.privacyText.map(t=>`<p>${t}</p>`).join('')}<p><a href="https://formsubmit.co/privacy.pdf">${c.privacyProvider}</a></p><a href="mailto:${contact.email}">${contact.email}</a></main></body></html>`;
 await writeFile(lang==='bg'?'privacy.html':'en/privacy.html',privacy);
}
await writeFile('robots.txt',origin?`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`:'User-agent: *\nDisallow: /\n');
await writeFile('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${origin?['/','/en/'].map(p=>`<url><loc>${origin}${p}</loc></url>`).join(''):''}</urlset>`);
await mkdir('dist/en',{recursive:true});
await mkdir('dist/assets/fonts',{recursive:true});
for (const file of ['index.html','en/index.html','privacy.html','en/privacy.html','styles.css','site.js','robots.txt','sitemap.xml','_headers']) await copyFile(file,`dist/${file}`);
for (const file of ['gsap.min.js','ScrollTrigger.min.js','ScrollSmoother.min.js']) await copyFile(`node_modules/gsap/dist/${file}`,`assets/${file}`);
const files = ['fjord.webp','fjord-mobile.webp','laptop.webp','aurora.webp','gsap.min.js','ScrollTrigger.min.js','ScrollSmoother.min.js','social.jpg','logo.svg','favicon.svg'];
for (const name of await readdir('assets')) {
 if (files.includes(name) || /^(luxury-hotel|luxury-dental)-(768|1536)\.(avif|webp)$/.test(name)) {
  await copyFile(`assets/${name}`,`dist/assets/${name}`);
 }
}
for (const file of ['manrope-latin-wght-normal.woff2','manrope-cyrillic-wght-normal.woff2','LICENSE.txt']) await copyFile(`assets/fonts/${file}`,`dist/assets/fonts/${file}`);
console.log(`Built Bulgarian and English pages. ${origin?'Production SEO configured for '+origin:'Preview mode: search indexing disabled until SITE_URL is set.'}`);

