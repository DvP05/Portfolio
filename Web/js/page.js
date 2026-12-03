// All page motion, on anime.js. If it fails to load, or the visitor prefers reduced motion,
// the page stays still and everything is shown.
(() => {
  const A = window.anime, calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!A || calm.matches) return;
  const { animate, createTimeline, createScope, createDrawable, createMotionPath, createDraggable, createAnimatable, createSpring, onScroll, splitText, scrambleText, stagger, utils, steps } = A;
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const R = utils.random, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mouse = matchMedia('(hover: hover)').matches, wide = matchMedia('(min-width: 1024px) and (min-height: 560px)');
  const hero = $('[data-hero]'), roomSec = $('[data-room]'), banner = $('[data-banner]'), strip = $('.strip'), how = $('[data-how]'), hcards = $$('.hcard');
  const quote = $('[data-quote]'), blob = $('[data-blob]'), slide = $('[data-slide]'), track = $('[data-track]'), fan = $('[data-fan]'), fcards = $$('.fcard');
  let paused = false;

  // ---------- loops run only on screen, and one button stops them all
  const groups = [];
  const sync = g => g.loops.forEach(l => (g.seen && !paused ? l.resume() : l.pause()));
  function group(el, make) {
    const g = { seen: false, loops: null };
    groups.push(g);
    new IntersectionObserver(([e]) => { g.seen = e.isIntersecting; if (g.seen && !g.loops) g.loops = make().flat(); if (g.loops) sync(g); }, { threshold: .03 }).observe(el);
  }
  const btn = $('[data-pause]');
  btn.hidden = false;
  btn.addEventListener('click', () => {
    paused = !paused;
    btn.classList.toggle('off', paused);
    btn.textContent = paused ? 'Play motion' : 'Pause motion';
    groups.forEach(g => g.loops && sync(g));
    $$('.koi').forEach(k => { k.src = paused ? 'assets/koi-still.png' : 'assets/koi.gif'; });
  });

  // ---------- numbers count up, and the notebook ticks itself, when they come into view
  function count(el) {
    const o = { v: +el.dataset.from }, places = el.dataset.num.split('.')[1].length;
    animate(o, { v: +el.dataset.num, duration: 1400, ease: 'outExpo', onUpdate: () => { el.textContent = o.v.toFixed(places); }, onComplete: () => { el.textContent = el.dataset.num; } });
  }
  const seen = new Set();
  const countOnce = card => { if (!seen.has(card)) { seen.add(card); $$('[data-num]', card).forEach(count); } };
  const ticks = createDrawable('.tick');
  onScroll({ target: banner, enter: 'bottom-=45% top', repeat: false, onEnter: () => { utils.set('.tick', { opacity: 1 }); animate(ticks, { draw: ['0 0', '0 1'], duration: 360, delay: stagger(420, { start: 1400 }), ease: 'outQuad' }); } });

  // ---------- the pixel blob that swallows the night
  const bx = blob.getContext('2d');
  let drawn = -1;
  function drawBlob(p) {
    const W = blob.clientWidth, H = blob.clientHeight, s = W < 700 ? 14 : 20, cols = Math.ceil(W / s), rows = Math.ceil(H / s);
    if (blob.width !== cols) { blob.width = cols; drawn = -1; }
    if (blob.height !== rows) { blob.height = rows; drawn = -1; }
    if (Math.abs(p - drawn) < .001) return;
    drawn = p;
    bx.clearRect(0, 0, cols, rows);
    const far = Math.hypot(cols, rows) / 2 + 8, rad = p * p * far * 1.12;
    // the dark copy of the words shows only where the bright blob already is
    dark.style.clipPath = p > .985 ? 'none' : `circle(${Math.max(0, rad * .86 - 3) * s}px)`;
    if (rad < .4) return;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const dx = x - cols / 2, dy = y - rows / 2, a = Math.atan2(dy, dx);
      const edge = rad * (1 + .1 * Math.sin(a * 5 + p * 6) + .06 * Math.sin(a * 11 - p * 9)), d = Math.hypot(dx, dy);
      if (d < edge - 5) bx.fillStyle = '#f7ead6'; else if (d < edge - 3) bx.fillStyle = '#ffd27a'; else if (d < edge - 1.2) bx.fillStyle = '#ff8a3c'; else if (d < edge) bx.fillStyle = '#ff4d7d'; else continue;
      bx.fillRect(x, y, 1, 1);
    }
  }
  blob.style.imageRendering = 'pixelated';
  const dark = $('.qdark'), q2 = $('[data-q2]');
  const q1 = $('[data-q1]'), lines = ['Same guy, higher standards', 'Good models, better people'];
  q1.setAttribute('role', 'text'); q1.setAttribute('aria-label', lines.join('. '));
  let said = 0;
  function say(n) {
    if (n === said) return;
    said = n;
    animate(q1, { textContent: scrambleText({ text: lines[n], chars: 'A-Z' }), duration: 900, onUpdate: () => { q2.textContent = q1.textContent; }, onComplete: () => { q1.textContent = q2.textContent = lines[said]; } });
  }

  // ---------- everything tied to the scroll position
  let scope = null, travel = 0;
  function build() {
    scope?.revert();
    quote.classList.add('run');
    [slide, fan, how].forEach(s => s.classList.toggle('run', wide.matches));
    slide.style.height = ''; track.style.transform = ''; travel = 0;
    [...fcards, ...hcards].forEach(c => { c.style.transform = ''; });
    if (wide.matches) { travel = Math.max(0, track.offsetWidth - document.documentElement.clientWidth); slide.style.height = `${innerHeight + travel}px`; }
    scope = createScope().add(() => {
      const span = t => onScroll({ target: t, enter: 'top top', leave: 'bottom bottom', sync: .35 });
      const past = t => onScroll({ target: t, enter: 'top top', leave: 'top bottom', sync: .25 });
      // hero layers slide apart
      $$('[data-depth]', hero).forEach(l => { if (!l.matches('.me')) animate(l, { y: `${(1 - +l.dataset.depth) * 26}%`, ease: 'linear', autoplay: past(hero) }); });
      animate('.hero .big', { y: '60%', ease: 'linear', autoplay: past(hero) });
      animate('.hero .me img, .doodle', { y: '8%', ease: 'linear', autoplay: past(hero) });
      // room: a slanted wipe opens the whole picture while the two words slide apart
      const w = { l: 0, r: 0 }, wipe = () => { banner.style.clipPath = `polygon(0 ${100 - w.l}%, 100% ${100 - w.r}%, 100% 100%, 0 100%)`; };
      wipe();
      createTimeline({ autoplay: onScroll({ target: banner, enter: 'bottom top', leave: 'bottom-=6% bottom', sync: .3 }), onUpdate: wipe })
        .add(w, { r: 100, duration: 600, ease: 'outSine' }, 0).add(w, { l: 100, duration: 700, ease: 'inOutSine' }, 250);
      const half = Math.max(0, ($('.rhead').offsetWidth - $('.r1').offsetWidth - $('.r2').offsetWidth) / 2 - innerWidth * .02);
      animate('.r1', { x: [half, 0], ease: 'outSine', autoplay: onScroll({ target: roomSec, enter: 'bottom-=10% top', leave: 'top+=12% top', sync: .4 }) });
      animate('.r2', { x: [-half, 0], ease: 'outSine', autoplay: onScroll({ target: roomSec, enter: 'bottom-=10% top', leave: 'top+=12% top', sync: .4 }) });
      const spill = strip.offsetWidth - banner.clientWidth;
      if (spill > 4) animate(strip, { x: [0, -spill], ease: 'linear', autoplay: onScroll({ target: banner, enter: 'bottom-=20% top', leave: 'top+=12% bottom', sync: .4 }) });
      // how I work: cards tumble in over the headline, then spread out
      if (wide.matches) {
        const gap = Math.min(430, innerWidth * .302), out = innerHeight * 1.1;
        const tl2 = createTimeline({ defaults: { duration: 520, ease: 'outQuart' }, autoplay: span(how), onUpdate: s => { hcards.forEach((c, n) => { if (s.progress > .12 + n * .22) countOnce(c); }); } });
        hcards.forEach((c, n) => { utils.set(c, { x: 0, y: out, rotate: [38, -42, 34][n], zIndex: n + 1 }); tl2.add(c, { y: [out, 0], rotate: [[38, -42, 34][n], [-5, 4, -3][n]] }, 160 + n * 480); });
        tl2.add(hcards, { x: (t, n) => (n - 1) * gap, y: (t, n) => [-26, 34, -14][n], rotate: (t, n) => [-6, 2, 6][n], duration: 620, ease: 'inOutQuart' }, 1720).add('.how h2', { y: [0, -innerHeight * (innerHeight < 800 ? .23 : .3)], duration: 620, ease: 'inOutQuart' }, 1720).add(hcards, { marginTop: ['0px', `${Math.min(130, innerHeight * .13)}px`], duration: 620, ease: 'inOutQuart' }, 1720).add({ hold: 0 }, { hold: 1, duration: 420 }, 2340);
        animate(createDrawable('.scrib path'), { draw: ['0 0', '0 1'], ease: 'linear', autoplay: span(how) });
      } else hcards.forEach(c => onScroll({ target: c, enter: 'bottom-=15% top', repeat: false, onEnter: () => countOnce(c) }));
      // blob, then photos drop in one by one
      const b = { p: 0 };
      const drop = innerHeight * 1.15;
      utils.set('.quote .snap', { y: drop });
      const tl = createTimeline({ defaults: { ease: 'outQuart' }, autoplay: span(quote), onUpdate: s => { drawBlob(b.p); say(s.progress > .6 ? 1 : 0); } });
      tl.add(b, { p: 1, duration: 900, ease: 'inOutSine' }, 0);
      $$('.snap', quote).forEach((s, k) => {
        const r = parseFloat(getComputedStyle(s).getPropertyValue('--r'));
        utils.set(s, { rotate: r * 5 + 12 });
        tl.add(s, { y: [drop, 0], rotate: [r * 5 + 12, 0], duration: 480 }, 760 + k * 230);
      });
      tl.add({ hold: 0 }, { hold: 1, duration: 260 }, 2560);
      drawBlob(0);
      // cards
      if (travel) {
        animate(track, { x: -travel, ease: 'linear', autoplay: span(slide) });
        animate(createDrawable('.thread path'), { draw: ['0 .3', '0 1'], ease: 'linear', autoplay: span(slide) });
        animate('.projects .ghost', { x: ['6%', '-10%'], ease: 'linear', autoplay: span(slide) });
      }
      if (wide.matches) {
        const step = Math.min(166, (innerWidth - 400) / 7), mid = (fcards.length - 1) / 2;
        fcards.forEach((c, k) => utils.set(c, { x: 0, y: innerHeight * .8, rotate: R(-30, 30), zIndex: k }));
        createTimeline({ autoplay: span(fan) })
          .add(fcards, { y: 0, rotate: (t, k) => (k % 2 ? 4 : -4), duration: 420, delay: stagger(70), ease: 'outQuart' }, 120)
          .add(fcards, { x: (t, k) => (k - mid) * step, y: (t, k) => Math.abs(k - mid) ** 2 * 6, rotate: (t, k) => (k - mid) * 4.2, duration: 800, ease: 'inOutQuart' }, 1100)
          .add({ hold: 0 }, { hold: 1, duration: 320 }, 1900);
      }
      animate('.train .ghost', { x: ['-12%', '8%'], ease: 'linear', autoplay: onScroll({ target: '.train', enter: 'bottom top', leave: 'top bottom', sync: .3 }) });
      $$('.wall p').forEach((p, k) => animate(p, { x: k % 2 ? ['-18%', '0%'] : ['0%', '-18%'], ease: 'linear', autoplay: onScroll({ target: '.beyond', enter: 'bottom top', leave: 'top bottom', sync: .4 }) }));
      animate('.giant', { y: ['45%', '0%'], ease: 'linear', autoplay: onScroll({ target: '.foot', enter: 'bottom top', leave: 'bottom bottom', sync: .3 }) });
      animate('.bar-top', { scaleX: 1, ease: steps(80), autoplay: onScroll({ target: document.body, enter: 'top top', leave: 'bottom bottom', sync: .25 }) });
    });
  }
  build();
  let was = [innerWidth, innerHeight], timer;
  addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (innerWidth === was[0] && Math.abs(innerHeight - was[1]) < 140) return; was = [innerWidth, innerHeight]; build(); }, 180);
  });
  slide.addEventListener('focusin', e => { const li = e.target.closest('li'); if (travel && li) scrollTo({ top: slide.offsetTop + clamp(li.offsetLeft - 120, 0, travel) }); });

  // ---------- opening: pixels clear, the name lands letter by letter, doodles draw
  const big = $('.hero .big');
  const letters = splitText(big, { chars: true, words: false }).chars;
  const drawn2 = createDrawable('.doodle path');
  if (scrollY < 40 && !location.hash) {
    const cols = innerWidth < 700 ? 10 : 22, rows = Math.max(8, Math.round(cols * innerHeight / innerWidth)), curtain = document.createElement('div');
    curtain.className = 'curtain'; curtain.setAttribute('aria-hidden', 'true');
    curtain.style.cssText = `grid-template: repeat(${rows}, 1fr) / repeat(${cols}, 1fr)`;
    curtain.innerHTML = '<i></i>'.repeat(cols * rows);
    document.body.append(curtain);
    setTimeout(() => curtain.remove(), 2600);
    createTimeline()
      .add($$('i', curtain), { opacity: 0, duration: 160, ease: steps(2), delay: stagger(34, { grid: [cols, rows], from: 'center' }), onComplete: () => curtain.remove() }, 150)
      .add(letters, { y: { from: '-120%', to: '0%' }, duration: 900, ease: 'outBounce', delay: stagger(70) }, 350)
      .add('.me img', { y: { from: '70%', to: '0%' }, duration: 1100, ease: 'outBack(1.2)' }, 500)
      .add(drawn2, { draw: ['0 0', '0 1'], duration: 700, delay: stagger(130), ease: 'inOutQuad' }, 1300)
      .add('.hero .small', { opacity: { from: 0, to: 1 }, x: { from: (t, k) => (k ? 60 : -60), to: 0 }, duration: 600, ease: 'outQuart' }, 1250)
      .add('.note', { opacity: { from: 0, to: 1 }, y: { from: 40, to: 0 }, duration: 700, delay: stagger(140), ease: 'outQuart' }, 1500);
  }
  if (mouse) {
    letters.forEach(l => l.addEventListener('pointerenter', () => animate(l, { y: [{ to: '-9%', duration: 110 }, { to: '0%', duration: 700, ease: 'outElastic(1, .4)' }] })));
    const me = createAnimatable('.me', { x: 600, ease: 'outQuart' }), skyA = createAnimatable('.sky', { x: 900, ease: 'outQuart' }), farA = createAnimatable('.far', { x: 800, ease: 'outQuart' }), nearA = createAnimatable('.near', { x: 700, ease: 'outQuart' });
    utils.set('.me', { x: 0, marginLeft: () => -$('.me').offsetWidth / 2, transform: '' });
    addEventListener('resize', () => utils.set('.me', { marginLeft: -$('.me').offsetWidth / 2 }));
    hero.addEventListener('pointermove', e => { const k = .5 - e.clientX / innerWidth; me.x(k * 34); skyA.x(k * -10); farA.x(k * -24); nearA.x(k * -46); });
  }

  // ---------- the room's loops
  group(banner, () => {
    const loops = $$('.lamp').map(l => animate(l, { opacity: () => [R(.35, .55, 2), R(.8, 1, 2), R(.5, .7, 2), R(.75, 1, 2)], r: `*=${R(1.06, 1.16, 2)}`, duration: R(1300, 2600), loop: true, alternate: true, ease: 'inOutSine' }));
    const write = s => createTimeline({ loop: true, loopDelay: 500 }).add(createDrawable(s), { draw: ['0 0', '0 1'], duration: 2600, ease: 'linear' }).add(s, { opacity: { to: 0 }, duration: 300 }, '+=1200');
    loops.push(
      animate('.star', { opacity: { from: .1, to: 1 }, duration: () => R(700, 1900), delay: () => R(0, 1800), loop: true, alternate: true, ease: steps(3) }),
      animate('.beacon', { opacity: { from: 1, to: .15 }, r: { from: 5, to: 9 }, duration: 900, loop: true, alternate: true, ease: 'inOutSine' }),
      animate('.caret', { opacity: { from: 1, to: 0 }, duration: 1000, loop: true, ease: steps(2) }), write('.tr-loss'), write('.tr-acc'),
      animate(createDrawable('.tr-beat'), { draw: ['0 0', '0 1', '1 1'], duration: 2600, ease: 'linear', loop: true, delay: stagger(180) }),
      animate('.node', { r: [3, 6, 3], opacity: [.6, 1, .6], duration: 833, loop: true, delay: stagger(90), ease: 'outQuad' }),
      animate('.steam', { y: [0, -42], x: () => [0, R(-8, 8), R(-5, 5)], opacity: [0, .5, 0], duration: 2600, delay: stagger(640), loop: true, ease: 'linear' }));
    return loops;
  });
  group(hero, () => $$('.shoot').map((s, n) => animate(s, { x: [() => R(innerWidth * .5, innerWidth * .9), () => R(-100, innerWidth * .3)], y: [() => R(70, 180), () => R(260, 420)], rotate: 158, opacity: [0, 1, 0], duration: 1300, loop: true, loopDelay: 3800 + n * 2600, delay: 2600 + n * 2200, ease: 'inQuad' })));
  group($('.contact'), () => $$('.pads img').map(p => animate(p, { x: R(-18, 18), y: R(-14, 14), rotate: R(-9, 9), duration: R(3200, 5600), loop: true, alternate: true, ease: 'inOutSine' })));
  group($('.tape'), () => [animate('[data-tape]', { x: ['0%', '-25%'], duration: 9000, ease: 'linear', loop: true })]);

  // ---------- project cards
  const pics = {
    wearable: p => [animate(createDrawable($('.p-pulse', p)), { draw: ['0 0', '0 1', '1 1'], duration: 2400, loop: true, ease: 'linear' })],
    tidalis: p => [animate($('.water', p), { y: [6, -14, 6], duration: 5200, loop: true, ease: 'inOutSine' }), animate($('.w1', p), { x: [0, -30], duration: 2600, loop: true, ease: 'linear' }), animate($('.w2', p), { x: [-30, 0], duration: 3800, loop: true, ease: 'linear' })],
    geocaster: p => [animate($('.sat', p), { ...createMotionPath($('.orbit', p)), rotate: 0, duration: 8000, loop: true, ease: 'linear' }), animate($$('.fire', p), { opacity: [1, .35, 1], scale: [1, 1.5, 1], duration: 900, delay: stagger(170), loop: true, ease: steps(4) })],
    missionforge: p => [animate($('.rocket', p), { y: [0, -4, 0], duration: 2200, loop: true, ease: 'inOutSine' }), animate($('.flame', p), { scaleY: [1, .6, 1.25, 1], duration: 340, loop: true, ease: steps(3) })],
    lyra: p => [animate($$('.spark', p), { y: [10, -26], opacity: [0, 1, 0], duration: 2800, delay: () => R(0, 2400), loop: true, ease: 'linear' }), createTimeline({ loop: true, loopDelay: 1600 }).add(createDrawable($('.mark', p)), { draw: ['0 0', '0 1'], duration: 900, ease: 'inOutQuad' })],
    churn: p => [createTimeline({ loop: true, loopDelay: 900 }).add($$('.who', p), { y: [0, -3, 0], duration: 420, delay: stagger(45, { grid: [5, 4], from: 'first' }) }).add($$('.gone', p), { fill: '#ff4d7d', duration: 300, delay: stagger(140) }).add($$('.gone', p), { x: 62, duration: 1400, delay: stagger(160), ease: 'inOutSine' }).add($$('.gone', p), { opacity: 0, duration: 200 }).add($$('.gone', p), { x: 0, fill: '#4fa0ff', duration: 10 }, '+=600').add($$('.gone', p), { opacity: 1, duration: 400 })],
    legacy: p => [animate($('.walker', p), { ...createMotionPath($('.route', p)), rotate: 0, duration: 7000, loop: true, ease: 'linear' }), animate($$('.mile', p), { opacity: [1, .25, 1], duration: 1400, delay: stagger(220), loop: true, ease: steps(4) })],
    sales: p => [createTimeline({ loop: true, loopDelay: 400 }).add($$('.bar', p), { scaleY: [0, 1], duration: 900, delay: stagger(80), ease: 'outElastic(1, .7)' }).add($$('.bar', p), { scaleY: 0, duration: 320, delay: stagger(24), ease: 'inQuad' }, '+=2600')],
  };
  $$('.pic').forEach(p => {
    $$('.bar', p).forEach(b => { b.style.transformOrigin = '50% 100%'; }); $$('.flame', p).forEach(b => { b.style.transformOrigin = '50% 0%'; });
    group(p, () => pics[p.dataset.pic](p));
  });
  if (mouse) $$('.tcard').forEach(c => {
    const f = $('.frame', c), h = $('h3', c), name = h.textContent, rocket = $('.rocket', c), shine = $('.shine', c);
    const tilt = createAnimatable(f, { rotateX: 350, rotateY: 350, ease: 'outQuart' });
    let busy = false;
    f.addEventListener('pointermove', e => { const q = f.getBoundingClientRect(); tilt.rotateY(((e.clientX - q.left) / q.width - .5) * 26); tilt.rotateX((.5 - (e.clientY - q.top) / q.height) * 22); });
    f.addEventListener('pointerleave', () => { tilt.rotateX(0); tilt.rotateY(0); });
    f.addEventListener('pointerenter', () => {
      animate(shine, { translate: ['-70% 0', '70% 0'], duration: 900, ease: 'outQuad' });
      if (rocket && !paused) createTimeline().add(rocket, { y: -110, duration: 800, ease: 'inQuart' }).add(rocket, { y: [90, 0], duration: 900, ease: 'outQuart' });
      if (busy) return;
      busy = true; h.setAttribute('aria-label', name);
      animate(h, { textContent: scrambleText({ text: name, chars: 'A-Z0-9' }), duration: 520, onComplete: () => { h.textContent = name; busy = false; } });
    });
  });
  const motes = $('[data-motes]');
  motes.innerHTML = '<i></i>'.repeat(46);
  group(slide, () => $$('i', motes).map(m => { m.style.left = `${R(0, 100, 1)}%`; m.style.top = `${R(10, 100, 1)}%`; m.style.background = ['#f2b63a', '#ff4d7d', '#8f7bff', '#ffd58a'][R(0, 3)]; return animate(m, { y: [0, R(-260, -120)], x: [0, R(-40, 40)], opacity: [0, R(.5, 1, 2), 0], duration: R(3000, 7000), delay: R(0, 4000), loop: true, ease: 'linear' }); }));

  // ---------- big headings: letters fly in from everywhere and join up
  $$('.skills h2, .beyond h2, .journey h2, .contact h2').forEach(h => {
    const ch = splitText(h, { chars: true, words: true }).chars;
    if (h.getBoundingClientRect().top < innerHeight) return;
    utils.set(ch, { x: () => R(-420, 420), y: () => R(-320, 320), rotate: () => R(-120, 120), opacity: 0 });
    onScroll({ target: h.closest('section'), enter: 'bottom-=22% top', repeat: false, onEnter: () => animate(ch, { x: 0, y: 0, rotate: 0, opacity: { to: 1, duration: 250 }, duration: 1300, delay: stagger(36, { from: 'random' }), ease: 'outExpo' }) });
  });
  const th = $('.side h2'), thText = th.textContent;
  th.setAttribute('aria-label', thText);
  onScroll({ target: th, enter: 'bottom-=12% top', repeat: false, onEnter: () => animate(th, { textContent: scrambleText({ text: thText, chars: 'A-Z0-9' }), duration: 900, onComplete: () => { th.textContent = thText; } }) });
  if ($('.beyond').getBoundingClientRect().top > innerHeight) {
    utils.set('.sticker', { opacity: 0 });
    onScroll({ target: '.stickers', enter: 'bottom-=15% top', repeat: false, onEnter: () => animate('.sticker', { opacity: { to: 1, duration: 80 }, y: { from: () => R(-520, -380), to: 0 }, rotate: { from: () => R(-90, 90), to: 0 }, duration: 900, delay: stagger(170), ease: 'outBounce' }) });
    utils.set('.coder', { opacity: 0, y: 120 });
    onScroll({ target: '.desk', enter: 'bottom-=25% top', repeat: false, onEnter: () => animate('.coder', { opacity: 1, y: 0, duration: 1000, ease: 'outElastic(1, .7)' }) });
  }

  // ---------- journey: windows pop open, then their rows appear one by one
  $$('.win').forEach((w, k) => {
    if (w.getBoundingClientRect().top < innerHeight) return;
    const rows = $$('li', w);
    utils.set(w, { opacity: 0, y: 70 }); utils.set(rows, { opacity: 0 });
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      createTimeline().add(w, { opacity: 1, y: 0, duration: 520, ease: 'outBack(1.4)' }, k % 2 * 120).add(rows, { opacity: 1, x: { from: -24, to: 0 }, duration: 320, delay: stagger(90), ease: steps(5) }, 360);
    }, { threshold: .12 }).observe(w);
  });

  // ---------- things to grab: photos, tools and stickers spring back
  if (mouse) $$('.photo, .sticker, .chips li').forEach(el => {
    el.style.cursor = 'grab';
    createDraggable(el, { onGrab: () => { el.style.zIndex = 8; if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; }, onRelease: () => setTimeout(() => animate(el, { x: 0, y: 0, ease: createSpring({ stiffness: 120, damping: 9 }) }), 320) });
  });
  $$('.train button').forEach(b => b.addEventListener('click', () => animate(b, { scale: [{ to: .93, duration: 70 }, { to: 1, duration: 420, ease: 'outElastic(1, .5)' }] })));
  if (mouse) {
    $$('.top nav a:not(.btn)').forEach(a => { const t = a.textContent; a.setAttribute('aria-label', t); a.addEventListener('pointerenter', () => { a.style.cssText = `width:${a.offsetWidth}px;white-space:nowrap;display:inline-block`; animate(a, { textContent: scrambleText({ text: t, chars: 'a-z' }), duration: 380, onComplete: () => { a.textContent = t; } }); }); });
    // a trail of pixels follows the pointer
    const pool = Array.from({ length: 26 }, () => { const i = document.createElement('i'); i.className = 'spark-dot'; i.setAttribute('aria-hidden', 'true'); document.body.append(i); return i; });
    let n = 0, lx = 0, ly = 0;
    addEventListener('pointermove', e => {
      if (paused || Math.hypot(e.clientX - lx, e.clientY - ly) < 26) return;
      lx = e.clientX; ly = e.clientY;
      const s = pool[n++ % pool.length];
      s.style.background = ['#ffa63d', '#ff4d7d', '#5ab2ff', '#f2b63a'][n % 4];
      animate(s, { x: [lx - 5, lx - 5 + R(-26, 26)], y: [ly - 5, ly - 5 + R(10, 50)], opacity: [1, 0], scale: [1, .3], duration: 700, ease: 'outQuad' });
    });
  }

  // ---------- pond
  const water = $('.contact'), pond = document.createElement('div');
  pond.className = 'pond'; pond.setAttribute('aria-hidden', 'true'); water.prepend(pond);
  let cols = 0, rows = 0, cells = [], last = 0;
  function fill() {
    const c = Math.max(10, Math.round(water.clientWidth / 50)), r = Math.max(6, Math.round(water.clientHeight / 50));
    if (c === cols && r === rows) return;
    cols = c; rows = r; pond.style.gridTemplate = `repeat(${r}, 1fr) / repeat(${c}, 1fr)`; pond.innerHTML = '<i></i>'.repeat(c * r); cells = $$('i', pond);
  }
  function ripple(x, y, strong) {
    if (paused) return;
    const q = pond.getBoundingClientRect(), cx = clamp(Math.floor((x - q.left) / q.width * cols), 0, cols - 1), cy = clamp(Math.floor((y - q.top) / q.height * rows), 0, rows - 1);
    animate(cells, { opacity: [{ to: strong ? .4 : .18, duration: 130 }, { to: 0, duration: 520 }], scale: [{ to: .55, duration: 130 }, { to: 1, duration: 520 }], delay: stagger(44, { grid: [cols, rows], from: cy * cols + cx }), ease: 'outQuad' });
  }
  fill(); addEventListener('resize', fill);
  water.addEventListener('pointerdown', e => ripple(e.clientX, e.clientY, true));
  water.addEventListener('pointermove', e => { if (mouse && e.timeStamp - last > 900) { last = e.timeStamp; ripple(e.clientX, e.clientY, false); } });
  onScroll({ target: water, enter: 'bottom-=30% top', repeat: false, onEnter: () => { const q = water.getBoundingClientRect(); ripple(q.left + q.width * .7, q.top + q.height * .4, true); } });

  // ---------- sections dissolve into the next one
  [[hero, '#0c0a1c'], [how, '#0c0a1c'], [$('.train'), '#ffa63d'], [$('.beyond'), '#1a0f3d'], [$('.journey'), '#0b2a66']].forEach(([s, colour]) => {
    const n = innerWidth < 700 ? 14 : 36, edge = document.createElement('div');
    edge.className = 'edge'; edge.setAttribute('aria-hidden', 'true');
    edge.style.cssText = `grid-template: repeat(3, ${100 / n}vw) / repeat(${n}, 1fr)`;
    edge.innerHTML = `<i style="background:${colour}"></i>`.repeat(n * 3);
    s.append(edge);
    const bits = $$('i', edge);
    utils.set(bits, { scale: 0 });
    const order = bits.map((b, i) => ({ b, row: Math.floor(i / n), k: Math.random() })).filter(o => o.k < [.28, .6, 1][o.row]).sort((a, b) => b.row - a.row + (a.k - b.k) * .9).map(o => o.b);
    animate(order, { scale: 1, duration: 60, delay: stagger(14), ease: steps(2), autoplay: onScroll({ target: s, enter: s === hero ? 'bottom-=2% bottom' : 'bottom bottom', leave: 'center bottom', sync: .3 }) });
  });
})();
