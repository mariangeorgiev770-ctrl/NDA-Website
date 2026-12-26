// The wordmark and the display remain independent of the photographic layers.
const wordmark = `<svg class="wordmark" viewBox="0 0 518 165" fill="currentColor" aria-hidden="true">
 <path d="M0 43h36v15c8-12 21-18 37-18 28 0 44 18 44 49v73H80V96c0-16-7-25-20-25-14 0-23 11-23 28v63H0Z"/>
 <path fill-rule="evenodd" d="M188 40c37 0 65 26 65 62.5S225 165 188 165s-65-26-65-62.5S151 40 188 40Zm0 31c-17 0-28 13-28 31.5s11 31.5 28 31.5 28-13 28-31.5S205 71 188 71Z"/>
 <path d="M260 43h36v21c7-16 20-24 39-23v36c-24-2-38 9-38 32v53h-37Z"/>
 <path fill-rule="evenodd" d="M425 0h37v162h-36v-14c-9 12-21 17-37 17-31 0-55-25-55-62.5S358 40 389 40c15 0 27 5 36 16Zm-26 71c-17 0-28 13-28 31.5S382 134 399 134s28-13 28-31.5S416 71 399 71Z"/>
 <circle cx="496" cy="142" r="21" fill="var(--gold)"/>
</svg>`;

export function opening({c,base,lang,mark,button}) {
 const bg = lang==='bg';
 const power = bg ? 'Включете лаптопа' : 'Power on the laptop';
 return `<section class="hero" aria-label="Nord Digital Agency">
  <div class="pinned">
  <div class="stage">
   <div class="scenery" aria-hidden="true"></div>
   <div class="signature">
    <span>Digital Agency</span>
    ${wordmark}
   </div>
   <div class="device">
    <img class="chassis" src="${base}assets/laptop.webp" width="1536" height="1024" alt="" fetchpriority="high">
    <div class="screen">
     <a class="power" aria-label="${power}" href="#intro" data-start>
      <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" aria-hidden="true"><path d="M20 3v16m-8.5-10a14.5 14.5 0 1 0 17 0"/></svg>
     </a>
     <div class="display" aria-hidden="true"></div>
     <div class="boot" aria-hidden="true">${mark}<div class="loading"><i></i></div></div>
    </div>
   </div>
   <div class="scene-controls">
    <div class="place">
     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.3" ry="10"/><path d="M2 12h20M4 6.4Q12 10 20 6.4M4 17.6Q12 14 20 17.6"/></svg>
     ${bg?'София':'Sofia'}, BG <time id="sofia"></time>
    </div>
    <a class="scroll-cue" href="#intro" data-start><span class="mouse" aria-hidden="true"></span>${c.scroll}</a>
    <a class="skip-intro" href="#intro">${bg?'Пропусни интрото':'Skip intro'} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m5 6 6 6-6 6m8-12 6 6-6 6"/></svg></a>
   </div>
  </div>
  <div class="inside" tabindex="-1">
   <div class="container intro-content">
    <p class="eyebrow"><span class="star" aria-hidden="true">
     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
      <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07"/>
     </svg>
    </span> Nord Digital Agency</p>
    <h1>${c.headline}</h1>
    <p class="hero-intro">${c.intro}</p>
    <div class="hero-actions">${button(c.primary,'button button-gold')}<a class="text-link" href="#services">${c.secondary}<span aria-hidden="true">↓</span></a></div>
   </div>
  </div>
  </div>
  <div id="intro" aria-hidden="true"></div>
 </section>`;
}

