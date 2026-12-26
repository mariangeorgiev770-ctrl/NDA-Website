(() => {
  'use strict';
  const config = JSON.parse(document.getElementById('contact-config').textContent);
  const menuButton = document.querySelector('.menu-toggle');
  const menu = document.getElementById('mobile-nav');
  const setMenu = open => { menu.hidden = !open; menuButton.setAttribute('aria-expanded', String(open)); };
  menuButton.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuButton.focus(); } });
  window.matchMedia('(min-width: 951px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  initMotion();

  const contactDialog = document.getElementById('contact-dialog');
  const form = document.getElementById('contact-form');
  const fieldset = document.getElementById('contact-fields');
  const result = document.querySelector('.email-result');
  const status = document.getElementById('form-status');
  const fallbackButton = document.getElementById('form-fallback');
  const submitButton = form.querySelector('[type="submit"]');
  const submitLabel = form.querySelector('[data-submit-label]');
  let requestState = 'idle';
  let returnFocus;
  const openDialog = dialog => {
    if (!document.activeElement?.closest('dialog')) returnFocus = document.activeElement;
    document.querySelectorAll('dialog[open]').forEach(other => other.close());
    dialog.showModal();
    document.body.classList.add('modal-open');
  };
  document.querySelectorAll('dialog').forEach(dialog => {
    let backdropPress = false;
    dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('pointerdown', e => {
      backdropPress = e.target === dialog && isOutsideDialog(e, dialog);
    });
    dialog.addEventListener('click', e => {
      if (backdropPress && e.target === dialog && isOutsideDialog(e, dialog)) dialog.close();
      backdropPress = false;
    });
    dialog.addEventListener('pointercancel', () => { backdropPress = false; });
    dialog.addEventListener('close', () => {
      if (!document.querySelector('dialog[open]')) {
        document.body.classList.remove('modal-open');
        if (returnFocus?.isConnected && !returnFocus.closest('dialog')) returnFocus.focus({preventScroll:true});
      }
    });
  });

  function isOutsideDialog(event, dialog) {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  }
  document.querySelectorAll('[data-contact]').forEach(link => link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    if (config.bookingUrl && !link.hasAttribute('data-service')) { link.href = config.bookingUrl; return; }
    e.preventDefault();
    if (requestState === 'idle' && link.hasAttribute('data-service')) form.elements.service.value = link.dataset.service;
    openDialog(contactDialog);
  }));
  document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => openDialog(document.getElementById(`project-${button.dataset.project}`))));

  const showError = () => {
    status.querySelector('span').textContent = config.error;
    status.hidden = false;
    if (contactDialog.open) status.focus();
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (requestState !== 'idle' || !form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    if (!values.name.trim() || !values.message.trim()) {
      const field = !values.name.trim() ? form.elements.name : form.elements.message;
      field.setCustomValidity(config.required);
      field.reportValidity();
      field.addEventListener('input', () => field.setCustomValidity(''), {once:true});
      return;
    }
    if (values._honey) { showError(); return; }
    const payload = {
      name: values.name.trim(), email: values.email.trim(),
      business: values.business.trim(), service: config.services[values.service] || config.fields.select,
      message: values.message.trim(), preferred_call_time: values.time.trim(), language: config.lang,
      _subject: values._subject, _template: 'table', _captcha: 'false', _honey: '',
      _replyto: values.email.trim(), _url: window.location.origin + window.location.pathname
    };
    requestState = 'sending';
    fieldset.disabled = true;
    submitButton.setAttribute('aria-busy', 'true');
    submitLabel.textContent = config.sending;
    status.hidden = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(config.endpoint, {
        method: 'POST', credentials: 'omit', signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Submission was not accepted');
      const answer = await response.json();
      if (answer?.success !== true && answer?.success !== 'true') throw new Error('Submission was not accepted');
      requestState = 'success';
      form.reset();
      form.hidden = true;
      result.hidden = false;
      if (contactDialog.open) document.getElementById('form-success-title').focus();
    } catch {
      requestState = 'idle';
      showError();
    } finally {
      clearTimeout(timeout);
      fieldset.disabled = false;
      submitButton.removeAttribute('aria-busy');
      submitLabel.textContent = config.submit;
    }
  });
  fallbackButton.addEventListener('click', () => {
    if (requestState !== 'idle' || !form.reportValidity()) return;
    const service = form.elements.service;
    service.value = config.services[service.value] || config.fields.select;
    let replyTo = form.elements._replyto;
    if (!replyTo) {
      replyTo = document.createElement('input');
      replyTo.type = 'hidden';
      replyTo.name = '_replyto';
      form.append(replyTo);
    }
    replyTo.value = form.elements.email.value.trim();
    form.elements._captcha.value = 'false';
    HTMLFormElement.prototype.submit.call(form);
  });
  document.getElementById('new-enquiry').addEventListener('click', () => {
    requestState = 'idle';
    result.hidden = true;
    form.hidden = false;
    status.hidden = true;
    form.elements.name.focus();
  });
})();

function initMotion() {
  const header = document.querySelector('.header');
  const clock = document.querySelector('#sofia');
  const sofia = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Sofia', timeStyle:'medium'});
  const showTime = () => { clock.textContent = sofia.format(new Date()); };
  showTime();
  setInterval(showTime, 1000);

  const updateHeader = () => header.classList.toggle('scrolled', scrollY > innerHeight * .05);
  updateHeader();
  addEventListener('scroll', updateHeader, { passive:true });
  if (!window.gsap || !window.ScrollTrigger) return;

  gsap.registerPlugin(ScrollTrigger);
  // Browser chrome resizing on phones must not restart a scrubbed zoom.
  ScrollTrigger.config({ignoreMobileResize:true});
  const hero = document.querySelector('.hero');
  const stage = hero.querySelector('.stage');
  const intro = hero.querySelector('.inside');
  const device = hero.querySelector('.device');
  const screen = device.querySelector('.screen');
  const power = device.querySelector('.power');
  const controls = hero.querySelector('.scene-controls');
  const motion = gsap.matchMedia();
  const touchOnly = ScrollTrigger.isTouch === 1;
  let smoother;
  // Native sticky positioning follows touch scrolling on the compositor.
  // Even with smoothTouch:0, ScrollSmoother replaces it with JS pinning.
  if (window.ScrollSmoother && !touchOnly) {
    gsap.registerPlugin(ScrollSmoother);
    const wrapper = document.createElement('div');
    const content = document.createElement('div');
    wrapper.id = 'smooth-wrapper';
    content.id = 'smooth-content';
    const main = document.querySelector('main');
    main.before(wrapper);
    wrapper.append(content);
    content.append(main, document.querySelector('footer'));
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      smoother = ScrollSmoother.create({wrapper,content,smooth:.8,smoothTouch:0,effects:false});
      const navigate = event => {
        const link = event.target.closest('a[href^="#"]');
        if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        const hash = link.getAttribute('href');
        const target = hash === '#' ? main : document.getElementById(hash.slice(1));
        if (!target) return;
        event.preventDefault();
        smoother.scrollTo(hash === '#' ? 0 : target,true,`top ${header.offsetHeight}px`);
        history.pushState(null,'',hash);
      };
      document.addEventListener('click',navigate);
      return () => {
        document.removeEventListener('click',navigate);
        smoother.kill();
        smoother = null;
      };
    });
  }

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    hero.classList.add('cinematic');
    hero.classList.toggle('touch-scene', touchOnly);
    // The pinned panel can grow to fit the introduction on very short screens.
    const endY = () => hero.querySelector('#intro').offsetTop;
    const setInteractive = progress => {
      intro.inert = progress < .87;
      controls.inert = progress > .16;
      power.inert = progress > .12;
    };
    setInteractive(scrollY / endY());
    // Zoom around the centre of the actual glass, including on portrait screens.
    const zoom = () => 1.02 * Math.max(stage.clientWidth / screen.clientWidth, stage.clientHeight / screen.clientHeight);
    const lift = () => stage.clientHeight / 2 - device.offsetTop - device.offsetHeight * .412;
    // Hide every staggered item before the intro layer becomes visible.
    // A staggered from tween can restore later items before their turn starts.
    gsap.set('.intro-content > *', {opacity:0,y:32});
    const tl = gsap.timeline({
      defaults:{ease:'none'},
      scrollTrigger:{
        trigger:hero, start:'top top', end:endY, scrub:.23,
        pin:smoother ? hero.querySelector('.pinned') : false, pinSpacing:false,
        invalidateOnRefresh:true, onUpdate:self => setInteractive(self.progress)
      }
    });
    tl.to('.power', {autoAlpha:0,scale:.72,duration:.08},0)
      .to(controls, {autoAlpha:0,duration:.12},.04)
      .to('.boot', {opacity:1,duration:.09},.035)
      .from('.boot svg', {scale:.68,duration:.18,ease:'power2.out'},.04)
      .from('.loading i', {scaleX:0,duration:.24},.08)
      .to('.signature', {yPercent:-38,opacity:0,duration:.36},.08)
      .to('.scenery', {scale:1.22,opacity:.2,duration:.68},.1)
      .to('.display', {opacity:1,duration:.09},.26)
      .to('.boot', {opacity:0,duration:.16},.32)
      .to(device, {scale:zoom,y:lift,duration:.76,ease:'power1.inOut'},.055)
      .fromTo(intro,{autoAlpha:0},{autoAlpha:1,duration:.14},.78)
      .to('.intro-content > *',{opacity:1,y:0,stagger:.034,duration:.118,ease:'power2.out'},.78);

    // Hide the enlarged laptop once the introduction fully covers it.
    // Reversing the timeline restores the scene before the introduction fades.
    if (touchOnly) tl.set(stage, {visibility:'hidden'}, .92);

    let travel;
    function enter(event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const skip = event.currentTarget.classList.contains('skip-intro');
      travel?.kill();
      if (skip) {
        window.scrollTo(0,endY());
        ScrollTrigger.update();
        tl.scrollTrigger.getTween()?.progress(1);
        intro.focus({preventScroll:true});
        return;
      }
      const state = {y:scrollY};
      travel = gsap.to(state, {
        y:endY(), duration:1.85, ease:'power1.inOut',
        onUpdate:() => window.scrollTo(0,state.y),
        onComplete:() => intro.focus({preventScroll:true})
      });
    }
    function cancel() { travel?.kill(); }
    const links = [...hero.querySelectorAll('a[href="#intro"]')];
    links.forEach(link => link.addEventListener('click',enter));
    const interrupts = ['wheel','touchstart','keydown','pointerdown'];
    interrupts.forEach(type => addEventListener(type,cancel,{passive:true}));
    return () => {
      cancel();
      links.forEach(link => link.removeEventListener('click',enter));
      interrupts.forEach(type => removeEventListener(type,cancel));
      hero.classList.remove('cinematic', 'touch-scene');
      intro.inert = power.inert = controls.inert = false;
    };
  });

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.from('.wordmark',{duration:1,y:18,opacity:0,ease:'power3.out',clearProps:'transform,opacity'});
    gsap.from('.chassis',{duration:1.2,opacity:.5,ease:'power2.out',clearProps:'opacity'});
    gsap.utils.toArray('.reveal').forEach(el => {
      gsap.from(el,{y:32,opacity:0,duration:.8,ease:'power3.out',clearProps:'transform,opacity',
        scrollTrigger:{trigger:el,start:'top 96%',once:true}});
    });
    gsap.utils.toArray('.project-visual img').forEach(el => {
      gsap.fromTo(el,{yPercent:-5},{yPercent:5,ease:'none',scrollTrigger:{
        trigger:el.closest('button'), start:'top bottom',end:'bottom top',scrub:true}});
    });
    gsap.fromTo('.needle',{rotation:-115},{rotation:35,ease:'none',scrollTrigger:{
      trigger:'.steps',start:'top 80%',end:'bottom 40%',scrub:.6}});
    const refresh = () => ScrollTrigger.refresh();
    const items = document.querySelectorAll('details');
    items.forEach(item => item.addEventListener('toggle', refresh));
    return () => items.forEach(item => item.removeEventListener('toggle', refresh));
  });
}

