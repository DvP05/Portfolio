// A small neural network (2 > 10 > 10 > 1) that trains live on the points in the map.
const lab = document.querySelector('[data-lab]');
if (lab) {
  const cv = lab.querySelector('[data-map]'), ctx = cv.getContext('2d');
  const accEl = lab.querySelector('[data-acc]'), stepEl = lab.querySelector('[data-step]');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const TOTAL = 600, PER_FRAME = 4, SIZES = [2, 10, 10, 1];
  const A = [255, 179, 71], B = [90, 178, 255], BG = [12, 10, 28];
  let seed = 11, pts = [], cls = 1, net, step = 0, raf = 0, seen = false, odd = false;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const noise = s => (rnd() + rnd() + rnd() - 1.5) * s;
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i, i % 2, n));

  const sets = {
    moons: n => many(n, (i, c) => {
      const t = rnd() * Math.PI, s = c ? 1 : -1;
      return [s * (Math.cos(t) * .55 - .25) + noise(.16), s * (.18 - Math.sin(t) * .6) + noise(.16), c];
    }),
    ring: n => many(n, (i, c) => {
      const t = rnd() * 6.283, r = c ? rnd() * .3 : .62 + rnd() * .2;
      return [Math.cos(t) * r, Math.sin(t) * r, c];
    }),
    spiral: n => many(n, (i, c) => {
      const u = i / n, t = u * 5.2 + c * Math.PI, r = .12 + u * .75;
      return [Math.cos(t) * r + noise(.06), Math.sin(t) * r + noise(.06), c];
    }),
  };

  function make() {
    net = { w: [], b: [], mw: [], vw: [], mb: [], vb: [], t: 0 };
    for (let l = 1; l < SIZES.length; l++) {
      const n = SIZES[l] * SIZES[l - 1], s = Math.sqrt(6 / (SIZES[l] + SIZES[l - 1]));
      net.w.push(Float64Array.from({ length: n }, () => (rnd() * 2 - 1) * s));
      net.b.push(new Float64Array(SIZES[l]));
      for (const k of ['mw', 'vw']) net[k].push(new Float64Array(n));
      for (const k of ['mb', 'vb']) net[k].push(new Float64Array(SIZES[l]));
    }
  }
  function forward(x, y) {
    const acts = [[x * 3, y * 3]];
    for (let l = 0; l < net.w.length; l++) {
      const inp = acts[l], out = new Array(SIZES[l + 1]), last = l === net.w.length - 1;
      for (let j = 0; j < out.length; j++) {
        let z = net.b[l][j];
        for (let i = 0; i < inp.length; i++) z += net.w[l][j * inp.length + i] * inp[i];
        out[j] = last ? 1 / (1 + Math.exp(-z)) : Math.tanh(z);
      }
      acts.push(out);
    }
    return acts;
  }
  // The same sum without keeping the in-between values: the map asks for thousands of guesses a frame.
  const h1 = new Float64Array(10), h2 = new Float64Array(10);
  function guess(x, y) {
    const [w1, w2, w3] = net.w, [b1, b2, b3] = net.b;
    for (let j = 0; j < 10; j++) h1[j] = Math.tanh(b1[j] + (w1[j * 2] * x + w1[j * 2 + 1] * y) * 3);
    for (let j = 0; j < 10; j++) { let z = b2[j]; for (let i = 0; i < 10; i++) z += w2[j * 10 + i] * h1[i]; h2[j] = Math.tanh(z); }
    let z = b3[0]; for (let i = 0; i < 10; i++) z += w3[i] * h2[i];
    return 1 / (1 + Math.exp(-z));
  }
  function adam(p, g, m, v, n) {
    const c1 = 1 - .9 ** net.t, c2 = 1 - .999 ** net.t;
    for (let i = 0; i < p.length; i++) {
      const d = g[i] / n;
      m[i] = .9 * m[i] + .1 * d; v[i] = .999 * v[i] + .001 * d * d;
      p[i] -= .025 * (m[i] / c1) / (Math.sqrt(v[i] / c2) + 1e-8);
    }
  }
  function train() {
    const gw = net.w.map(w => new Float64Array(w.length)), gb = net.b.map(b => new Float64Array(b.length));
    for (const [x, y, c] of pts) {
      const a = forward(x, y);
      let d = [a[a.length - 1][0] - c];
      for (let l = net.w.length - 1; l >= 0; l--) {
        const inp = a[l], prev = new Array(inp.length).fill(0);
        for (let j = 0; j < d.length; j++) {
          gb[l][j] += d[j];
          for (let i = 0; i < inp.length; i++) {
            gw[l][j * inp.length + i] += d[j] * inp[i];
            prev[i] += d[j] * net.w[l][j * inp.length + i];
          }
        }
        d = prev.map((e, i) => e * (1 - inp[i] * inp[i]));
      }
    }
    net.t++; step++;
    net.w.forEach((w, l) => {
      adam(w, gw[l], net.mw[l], net.vw[l], pts.length);
      adam(net.b[l], gb[l], net.mb[l], net.vb[l], pts.length);
    });
  }

  // The points spread over the whole scene, wide or tall.
  const ux = () => cv.width * .47, uy = () => cv.height * .5;
  // The guess is drawn in blocks: the surer the model, the brighter the block.
  const shade = (c, k) => `rgb(${c.map((v, i) => Math.round(BG[i] + (v - BG[i]) * k))})`;
  const steps = [0, 1, 2, 3, 4, 5].map(n => [shade(B, .08 + n * .11), shade(A, .08 + n * .11)]);
  function draw() {
    const W = cv.width, H = cv.height, U = ux(), V = uy(), d = Math.min(2, devicePixelRatio || 1), s = Math.round(14 * d);
    const paths = steps.map(() => [new Path2D(), new Path2D()]);
    for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) {
      const p = guess((x + s / 2 - W / 2) / U, (y + s / 2 - H / 2) / V);
      paths[Math.min(5, Math.floor(Math.abs(p - .5) * 12))][p > .5 ? 1 : 0].rect(x, y, s, s);
    }
    paths.forEach((two, n) => two.forEach((path, c) => { ctx.fillStyle = steps[n][c]; ctx.fill(path); }));
    let ok = 0;
    ctx.strokeStyle = '#0c0a1c'; ctx.lineWidth = 2.5 * d;
    for (const [x, y, c] of pts) {
      if ((guess(x, y) > .5) === !!c) ok++;
      const X = W / 2 + x * U, Y = H / 2 + y * V, r = 6 * d;
      ctx.beginPath();
      if (c) ctx.rect(X - r, Y - r, r * 2, r * 2);
      else { const k = r * 1.35; ctx.moveTo(X, Y - k); ctx.lineTo(X + k, Y); ctx.lineTo(X, Y + k); ctx.lineTo(X - k, Y); ctx.closePath(); }
      ctx.fillStyle = `rgb(${c ? A : B})`; ctx.fill(); ctx.stroke();
    }
    accEl.textContent = Math.round(ok / pts.length * 100) + '%';
    stepEl.textContent = step;
  }
  function tick() {
    raf = 0;
    if (!seen) return;
    for (let i = 0; i < PER_FRAME && step < TOTAL; i++) train();
    if ((odd = !odd) || step >= TOTAL) draw();
    if (step < TOTAL) raf = requestAnimationFrame(tick);
  }
  function go() {
    if (still.matches) { while (step < TOTAL) train(); draw(); }
    else if (!raf) raf = requestAnimationFrame(tick);
  }
  function restart() { make(); step = 0; go(); }
  function add(x, y) { pts.push([x, y, cls]); step = Math.min(step, TOTAL - 160); go(); }
  function press(sel, btn) { lab.querySelectorAll(sel).forEach(b => b.setAttribute('aria-pressed', b === btn)); }

  lab.querySelectorAll('[data-set]').forEach(b => b.addEventListener('click', () => {
    press('[data-set]', b); seed = 11; pts = sets[b.dataset.set](90); restart();
  }));
  lab.querySelectorAll('[data-cls]').forEach(b => b.addEventListener('click', () => { press('[data-cls]', b); cls = +b.dataset.cls; }));
  lab.querySelector('[data-run]').addEventListener('click', restart);
  cv.addEventListener('click', e => {
    const q = cv.getBoundingClientRect(), k = cv.width / q.width;
    add(((e.clientX - q.left) * k - cv.width / 2) / ux(), ((e.clientY - q.top) * k - cv.height / 2) / uy());
  });
  cv.addEventListener('keydown', e => { if (e.key === 'Enter') add(Math.random() * 1.6 - .8, Math.random() * 1.6 - .8); });

  const size = () => {
    const q = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = Math.round(q.width * d), h = Math.round(q.height * d);
    if (w && h && (w !== cv.width || h !== cv.height)) { cv.width = w; cv.height = h; draw(); }
  };
  make(); pts = sets.moons(90);
  for (let i = 0; i < 12; i++) train();   // a rough first guess, then the visitor sees it learn
  size();
  new ResizeObserver(size).observe(cv);
  new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen && step < TOTAL) go(); }, { threshold: .2 }).observe(cv);
}
