import sharp from 'sharp';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
await mkdir('assets/fonts', {recursive:true});
for (const subset of ['latin','cyrillic']) await copyFile(`node_modules/@fontsource-variable/manrope/files/manrope-${subset}-wght-normal.woff2`,`assets/fonts/manrope-${subset}-wght-normal.woff2`);
await copyFile('node_modules/@fontsource-variable/manrope/LICENSE','assets/fonts/LICENSE.txt');
for (const name of ['luxury-hotel','luxury-dental']) {
 for (const width of [768,1536]) {
  await sharp(`assets/originals/${name}.png`).resize(width).webp({quality:82}).toFile(`assets/${name}-${width}.webp`);
  await sharp(`assets/originals/${name}.png`).resize(width).avif({quality:54,effort:5}).toFile(`assets/${name}-${width}.avif`);
 }
}
await import('./scene-assets.mjs');
console.log('Responsive images and local fonts prepared.');
