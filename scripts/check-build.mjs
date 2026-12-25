import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile, readdir } from 'node:fs/promises';
const run = env => execFileSync(process.execPath,['scripts/build.mjs'],{env:{...process.env,...env},stdio:'pipe'});
try {
 run({SITE_URL:'https://nord.example'});
 const bg=await readFile('dist/index.html','utf8');
 const en=await readFile('dist/en/index.html','utf8');
 assert(bg.includes('rel="canonical" href="https://nord.example/"'));
 assert(en.includes('rel="canonical" href="https://nord.example/en/"'));
 assert(bg.includes('hreflang="en" href="https://nord.example/en/"'));
 assert(!bg.includes('noindex, nofollow'));
 assert((await readFile('dist/robots.txt','utf8')).includes('Allow: /'));
 assert((await readFile('dist/sitemap.xml','utf8')).includes('https://nord.example/en/'));
 const files=await readdir('dist',{recursive:true});
 assert(!files.some(f=>/originals|node_modules|scripts|tests|\.png$/.test(f)));
 console.log('Production canonical URLs, alternates, sitemap, robots and deployment contents verified.');
} finally {
 run({SITE_URL:''});
 console.log('Preview build restored.');
}
