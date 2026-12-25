import sharp from 'sharp';

for (const name of ['fjord','laptop','aurora']) {
 await sharp(`assets/originals/${name}.png`).webp({quality:name==='aurora'?83:91}).toFile(`assets/${name}.webp`);
}
await sharp('assets/originals/fjord.png').resize(960).webp({quality:87}).toFile('assets/fjord-mobile.webp');
