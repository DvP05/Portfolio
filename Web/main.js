/* ═══════════════════════════════════════════════════════════
   DATA SCIENCE STORYTELLING PORTFOLIO — Enhanced v2
   Particle Network · DNA Helix · Radar Chart · GSAP
   ═══════════════════════════════════════════════════════════ */

const COLORS = {
  charcoalDeep: '#1A1A1A',
  charcoal: '#2E2E2E',
  frenchBeige: '#A67B5B',
  frenchBeigeL: '#C4956E',
  rodeoDust: '#C9B29B',
  rodeoDustL: '#D8C7B5',
  ivory: '#FFFFF0',
};

// ─────────────────────────────────────────────────────────
// 1) PARTICLE NETWORK (Hero Canvas)
// ─────────────────────────────────────────────────────────
(function initParticleNetwork() {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let mouse = { x: null, y: null };
  const PARTICLE_COUNT = 90;
  const CONNECTION_DISTANCE = 160;
  const MOUSE_RADIUS = 220;

  function resize() {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
  }

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5;
      this.radius = Math.random() * 2.5 + 0.8;
      this.baseOpacity = Math.random() * 0.5 + 0.15;
      this.pulseSpeed = Math.random() * 0.02 + 0.01;
      this.pulsePhase = Math.random() * Math.PI * 2;
    }
    update(t) {
      this.x += this.vx;
      this.y += this.vy;
      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

      if (mouse.x !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MOUSE_RADIUS) {
          const force = (MOUSE_RADIUS - dist) / MOUSE_RADIUS * 0.015;
          this.vx += dx * force;
          this.vy += dy * force;
        }
      }
      this.vx *= 0.99;
      this.vy *= 0.99;
      this.opacity = this.baseOpacity + Math.sin(t * this.pulseSpeed + this.pulsePhase) * 0.15;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.rodeoDust;
      ctx.globalAlpha = Math.max(0, this.opacity);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function init() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < CONNECTION_DISTANCE) {
          const alpha = 1 - dist / CONNECTION_DISTANCE;
          // Check if near mouse for highlight
          let highlight = false;
          if (mouse.x !== null) {
            const mx = (particles[i].x + particles[j].x) / 2 - mouse.x;
            const my = (particles[i].y + particles[j].y) / 2 - mouse.y;
            if (Math.sqrt(mx * mx + my * my) < 150) highlight = true;
          }
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = highlight ? COLORS.frenchBeigeL : COLORS.frenchBeige;
          ctx.globalAlpha = alpha * (highlight ? 0.3 : 0.12);
          ctx.lineWidth = highlight ? 1.5 : 1;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  let t = 0;
  function animate() {
    t++;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(t); p.draw(); });
    drawConnections();
    requestAnimationFrame(animate);
  }

  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  canvas.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });
  window.addEventListener('resize', () => { resize(); init(); });
  resize(); init(); animate();
})();

// ─────────────────────────────────────────────────────────
// 2) CURSOR GLOW
// ─────────────────────────────────────────────────────────
(function initCursorGlow() {
  const glow = document.getElementById('cursor-glow');
  if (!glow) return;
  let mx = 0, my = 0, cx = 0, cy = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  (function update() {
    cx += (mx - cx) * 0.06;
    cy += (my - cy) * 0.06;
    glow.style.left = cx + 'px';
    glow.style.top = cy + 'px';
    requestAnimationFrame(update);
  })();
})();

// ─────────────────────────────────────────────────────────
// 3) SCROLL PROGRESS BAR
// ─────────────────────────────────────────────────────────
(function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  if (!bar) return;
  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (window.scrollY / h * 100) + '%';
  });
})();

// ─────────────────────────────────────────────────────────
// 4) TYPING EFFECT
// ─────────────────────────────────────────────────────────
(function initTyping() {
  const el = document.getElementById('typing-text');
  if (!el) return;
  const phrases = [
    'Data Analytics Enthusiast',
    'Machine Learning Engineer',
    'Predictive Modeling Specialist',
    'Data Storyteller',
    'Python Developer',
    'Insight Alchemist',
  ];
  let pi = 0, ci = 0, del = false, speed = 80;
  function type() {
    const cur = phrases[pi];
    if (del) { el.textContent = cur.substring(0, ci - 1); ci--; speed = 35; }
    else { el.textContent = cur.substring(0, ci + 1); ci++; speed = 75; }
    if (!del && ci === cur.length) { speed = 2200; del = true; }
    else if (del && ci === 0) { del = false; pi = (pi + 1) % phrases.length; speed = 400; }
    setTimeout(type, speed);
  }
  type();
})();

// ─────────────────────────────────────────────────────────
// 5) NAVIGATION
// ─────────────────────────────────────────────────────────
(function initNav() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.querySelector('.nav-links');
  const links = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('.section');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
    let current = '';
    sections.forEach(s => { if (window.scrollY >= s.offsetTop - 200) current = s.id; });
    links.forEach(l => l.classList.toggle('active', l.getAttribute('data-section') === current));
  });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  links.forEach(l => l.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  }));
})();

// ─────────────────────────────────────────────────────────
// 6) MAGNETIC BUTTONS
// ─────────────────────────────────────────────────────────
(function initMagneticButtons() {
  document.querySelectorAll('.magnetic-btn').forEach(btn => {
    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px)`;
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'translate(0, 0)';
      btn.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
      setTimeout(() => btn.style.transition = '', 500);
    });
  });
})();

// ─────────────────────────────────────────────────────────
// 7) DNA HELIX CANVAS (Journey Section)
// ─────────────────────────────────────────────────────────
(function initDNAHelix() {
  const canvas = document.getElementById('dna-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  // Evolution color palette — from muted/ancient to vibrant/modern
  const eraColors = [
    { r: 107, g: 91, b: 79 },   // Era 1: dark muted brown
    { r: 139, g: 115, b: 85 },  // Era 2: warm brown
    { r: 166, g: 123, b: 91 },  // Era 3: french beige
    { r: 196, g: 149, b: 110 }, // Era 4: light gold
    { r: 216, g: 199, b: 181 }, // Era 5: bright ivory-gold
  ];

  const milestones = document.querySelectorAll('.milestone');
  let scrollProgress = 0;
  let animFrame;

  function resize() {
    const container = canvas.parentElement;
    canvas.width = 120;
    canvas.height = container.offsetHeight || 800;
  }

  function lerpColor(c1, c2, t) {
    return {
      r: Math.round(c1.r + (c2.r - c1.r) * t),
      g: Math.round(c1.g + (c2.g - c1.g) * t),
      b: Math.round(c1.b + (c2.b - c1.b) * t),
    };
  }

  function getEraColor(yNorm) {
    // yNorm is 0..1 representing vertical position
    const idx = yNorm * (eraColors.length - 1);
    const i = Math.floor(idx);
    const t = idx - i;
    const c1 = eraColors[Math.min(i, eraColors.length - 1)];
    const c2 = eraColors[Math.min(i + 1, eraColors.length - 1)];
    return lerpColor(c1, c2, t);
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const cx = canvas.width / 2;
    const h = canvas.height;
    const amplitude = 30;
    const frequency = 0.012;
    const nodeSpacing = 30;
    const time = Date.now() * 0.001;

    // Draw helix strands
    for (let strand = 0; strand < 2; strand++) {
      const phase = strand * Math.PI;
      ctx.beginPath();
      for (let y = 0; y < h; y += 2) {
        const yN = y / h;
        const x = cx + Math.sin(y * frequency + phase + time * 0.5) * amplitude;
        const col = getEraColor(yN);

        // Fade based on scroll progress
        const scrollDist = Math.abs(yN - scrollProgress);
        const alpha = Math.max(0.08, 1 - scrollDist * 1.5);

        if (y === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      // Create gradient stroke
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      eraColors.forEach((c, i) => {
        grad.addColorStop(i / (eraColors.length - 1), `rgba(${c.r},${c.g},${c.b}, 0.6)`);
      });
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    // Draw connecting rungs (base pairs)
    for (let y = 20; y < h; y += nodeSpacing) {
      const yN = y / h;
      const x1 = cx + Math.sin(y * frequency + time * 0.5) * amplitude;
      const x2 = cx + Math.sin(y * frequency + Math.PI + time * 0.5) * amplitude;
      const col = getEraColor(yN);

      const scrollDist = Math.abs(yN - scrollProgress);
      const alpha = Math.max(0.04, 0.5 - scrollDist * 1.2);

      ctx.beginPath();
      ctx.moveTo(x1, y);
      ctx.lineTo(x2, y);
      ctx.strokeStyle = `rgba(${col.r},${col.g},${col.b},${alpha})`;
      ctx.lineWidth = 1;
      ctx.stroke();

      // Node dots on each strand
      [x1, x2].forEach(x => {
        const dotAlpha = Math.max(0.1, 0.8 - scrollDist * 1.5);
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${col.r},${col.g},${col.b},${dotAlpha})`;
        ctx.fill();
      });
    }

    // Traveling glow dot
    const glowY = scrollProgress * h;
    const glowX = cx + Math.sin(glowY * frequency + time * 0.5) * amplitude;
    const glowCol = getEraColor(scrollProgress);

    // Glow
    const grd = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, 20);
    grd.addColorStop(0, `rgba(${glowCol.r},${glowCol.g},${glowCol.b},0.6)`);
    grd.addColorStop(1, 'transparent');
    ctx.fillStyle = grd;
    ctx.fillRect(glowX - 20, glowY - 20, 40, 40);

    // Bright dot
    ctx.beginPath();
    ctx.arc(glowX, glowY, 5, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${glowCol.r},${glowCol.g},${glowCol.b},0.9)`;
    ctx.fill();

    animFrame = requestAnimationFrame(draw);
  }

  // Update scroll progress based on experience section scroll
  function updateScroll() {
    const section = document.getElementById('experience');
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const sectionH = section.offsetHeight;
    const viewH = window.innerHeight;
    const progress = Math.max(0, Math.min(1, (viewH - rect.top) / (sectionH + viewH)));
    scrollProgress = progress;
  }

  window.addEventListener('scroll', updateScroll);
  window.addEventListener('resize', resize);

  // Use IntersectionObserver to start/stop animation
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        resize();
        draw();
      } else {
        cancelAnimationFrame(animFrame);
      }
    });
  }, { threshold: 0.05 });

  observer.observe(document.getElementById('experience'));
})();

// ─────────────────────────────────────────────────────────
// 8) STAND HEXAGONAL STAT CHART (JoJo Style)
// ─────────────────────────────────────────────────────────
(function initStandHexChart() {
  const canvas = document.getElementById('stand-hex-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  const cx = W / 2, cy = H / 2;
  const maxR = 180;

  // JoJo stat grades: A=95, B=80, C=65, D=50, E=35
  const gradeToValue = { A: 95, B: 80, C: 65, D: 50, E: 35 };
  const stats = [
    { label: 'Data Wrangling', grade: 'A' },
    { label: 'Query Speed', grade: 'A' },
    { label: 'Viz Range', grade: 'B' },
    { label: 'Model Robust.', grade: 'A' },
    { label: 'Stat Precision', grade: 'B' },
    { label: 'Learn Potential', grade: 'A' },
  ];

  let currentValues = stats.map(() => 0);
  let targetValues = stats.map(s => gradeToValue[s.grade] / 100);
  let animated = false;
  let glowPhase = 0;

  function drawChart(values) {
    ctx.clearRect(0, 0, W, H);
    const n = stats.length;
    const angleStep = (Math.PI * 2) / n;

    // Draw grid rings (5 levels like JoJo: E, D, C, B, A)
    const ringLabels = ['E', 'D', 'C', 'B', 'A'];
    for (let ring = 1; ring <= 5; ring++) {
      const r = (ring / 5) * maxR;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const a = i * angleStep - Math.PI / 2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = ring === 5
        ? 'rgba(255, 215, 0, 0.15)'
        : 'rgba(166, 123, 91, 0.1)';
      ctx.lineWidth = ring === 5 ? 1.5 : 1;
      ctx.stroke();

      // Ring grade label
      const labelAngle = -Math.PI / 2 + angleStep * 0.5;
      const lx = cx + Math.cos(labelAngle) * (r + 2);
      const ly = cy + Math.sin(labelAngle) * (r + 2);
      ctx.fillStyle = 'rgba(166, 123, 91, 0.25)';
      ctx.font = '10px "Space Grotesk", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(ringLabels[ring - 1], lx + 4, ly);
    }

    // Draw axis lines
    for (let i = 0; i < n; i++) {
      const a = i * angleStep - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      ctx.strokeStyle = 'rgba(166, 123, 91, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Draw filled area with gradient feel
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const idx = i % n;
      const a = idx * angleStep - Math.PI / 2;
      const r = values[idx] * maxR;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    // Gold fill
    ctx.fillStyle = 'rgba(255, 215, 0, 0.08)';
    ctx.fill();
    // Beige overlay
    ctx.fillStyle = 'rgba(166, 123, 91, 0.1)';
    ctx.fill();
    // Gold stroke
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(255, 215, 0, 0.3)';
    ctx.shadowBlur = 10;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Draw data points, grades, and labels
    for (let i = 0; i < n; i++) {
      const a = i * angleStep - Math.PI / 2;
      const r = values[i] * maxR;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;

      // Outer glow dot
      const grd = ctx.createRadialGradient(x, y, 0, x, y, 14);
      grd.addColorStop(0, 'rgba(255, 215, 0, 0.4)');
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.fillRect(x - 14, y - 14, 28, 28);

      // Gold dot
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFD700';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#1A1A1A';
      ctx.fill();

      // Label
      const lx = cx + Math.cos(a) * (maxR + 30);
      const ly = cy + Math.sin(a) * (maxR + 30);
      ctx.fillStyle = COLORS.rodeoDustL;
      ctx.font = '600 12px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(stats[i].label, lx, ly);

      // Grade letter below label
      const gx = cx + Math.cos(a) * (maxR + 48);
      const gy = cy + Math.sin(a) * (maxR + 48);
      ctx.font = '900 16px "Space Grotesk", sans-serif';
      ctx.fillStyle = stats[i].grade === 'A' ? '#FFD700' : COLORS.frenchBeigeL;
      ctx.shadowColor = stats[i].grade === 'A' ? 'rgba(255,215,0,0.4)' : 'rgba(196,149,110,0.3)';
      ctx.shadowBlur = 8;
      ctx.fillText(stats[i].grade, gx, gy);
      ctx.shadowBlur = 0;
    }

    // Center emblem (pulsing)
    glowPhase += 0.02;
    const pulseAlpha = 0.15 + Math.sin(glowPhase) * 0.05;
    const emblemGrd = ctx.createRadialGradient(cx, cy, 0, cx, cy, 40);
    emblemGrd.addColorStop(0, `rgba(255, 215, 0, ${pulseAlpha})`);
    emblemGrd.addColorStop(1, 'transparent');
    ctx.fillStyle = emblemGrd;
    ctx.fillRect(cx - 40, cy - 40, 80, 80);
    ctx.font = '24px serif';
    ctx.fillStyle = `rgba(255, 215, 0, ${0.4 + Math.sin(glowPhase) * 0.1})`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Σ', cx, cy);
  }

  function animateChart() {
    let done = true;
    for (let i = 0; i < currentValues.length; i++) {
      currentValues[i] += (targetValues[i] - currentValues[i]) * 0.04;
      if (Math.abs(currentValues[i] - targetValues[i]) > 0.001) done = false;
    }
    drawChart(currentValues);
    if (!done) requestAnimationFrame(animateChart);
    else {
      // Keep pulsing center emblem
      (function pulse() {
        drawChart(currentValues);
        requestAnimationFrame(pulse);
      })();
    }
  }

  // Trigger on scroll
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !animated) {
        animated = true;
        animateChart();
      }
    });
  }, { threshold: 0.3 });

  const statsSection = document.querySelector('.stand-showcase');
  if (statsSection) observer.observe(statsSection);
  drawChart(currentValues); // Initial empty state
})();

// ─────────────────────────────────────────────────────────
// 9) GSAP SCROLL ANIMATIONS
// ─────────────────────────────────────────────────────────
(function initGSAP() {
  gsap.registerPlugin(ScrollTrigger);

  // ── Hero Entrance ──
  const heroTl = gsap.timeline({ delay: 0.3 });
  heroTl
    .to('.hero-chapter', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
    .to('.hero-line--1', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
    .to('.hero-line--2', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.5')
    .to('.hero-subtitle', { opacity: 1, duration: 0.6 }, '-=0.3')
    .to('.hero-tagline', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.3')
    .to('.hero-cta', { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' }, '-=0.4')
    .to('.scroll-indicator', { opacity: 0.6, duration: 1 }, '-=0.2');

  // ── Story Dividers (quotes) ──
  gsap.utils.toArray('.divider-quote').forEach(q => {
    gsap.to(q, {
      scrollTrigger: { trigger: q, start: 'top 88%', toggleActions: 'play none none reverse' },
      opacity: 0.7, y: 0, duration: 1, ease: 'power3.out',
    });
  });

  // ── About: Narrative Lines (slide from left) ──
  gsap.utils.toArray('.narrative-line').forEach((line, i) => {
    gsap.to(line, {
      scrollTrigger: { trigger: line, start: 'top 85%', toggleActions: 'play none none reverse' },
      opacity: 1, x: 0, duration: 0.9, delay: i * 0.15, ease: 'power3.out',
    });
  });

  // ── About: Stat Counter ──
  gsap.utils.toArray('.stat-number').forEach(stat => {
    const target = parseInt(stat.getAttribute('data-count'));
    gsap.to(stat, {
      scrollTrigger: { trigger: stat, start: 'top 90%', toggleActions: 'play none none reverse' },
      innerText: target, duration: 2, ease: 'power2.out',
      snap: { innerText: 1 },
      onUpdate() { stat.textContent = Math.round(parseFloat(stat.textContent)); },
    });
  });

  // ── Stand Showcase (Figure + Stats Panel side by side) ──
  gsap.from('.stand-figure-wrapper', {
    scrollTrigger: { trigger: '.stand-showcase', start: 'top 85%', toggleActions: 'play none none reverse' },
    opacity: 0, x: -80, duration: 1.4, ease: 'power3.out',
  });
  gsap.from('.stand-stats-panel', {
    scrollTrigger: { trigger: '.stand-showcase', start: 'top 85%', toggleActions: 'play none none reverse' },
    opacity: 0, x: 80, duration: 1.4, delay: 0.2, ease: 'power3.out',
  });

  // ── Stand Ability Cards with Skill Bar Animations ──
  gsap.utils.toArray('.stand-ability').forEach((ability, i) => {
    gsap.to(ability, {
      scrollTrigger: {
        trigger: ability, start: 'top 85%', toggleActions: 'play none none reverse',
        onEnter: () => {
          ability.classList.add('revealed');
          // Animate skill bars
          ability.querySelectorAll('.ability-bar-fill').forEach(bar => {
            const level = parseInt(bar.getAttribute('data-level') || 80);
            bar.style.width = level + '%';
          });
        },
        onLeaveBack: () => {
          ability.classList.remove('revealed');
          ability.querySelectorAll('.ability-bar-fill').forEach(bar => {
            bar.style.width = '0%';
          });
        },
      },
      opacity: 1, y: 0, duration: 0.8, delay: i * 0.2, ease: 'power3.out',
    });
  });

  // ── Projects: Cards with stagger ──
  gsap.utils.toArray('.project-card').forEach((card, i) => {
    gsap.to(card, {
      scrollTrigger: {
        trigger: card, start: 'top 88%',
        toggleActions: 'play none none reverse',
        onEnter: () => card.classList.add('animated'),
      },
      opacity: 1, y: 0, duration: 0.7, delay: i * 0.1, ease: 'power3.out',
    });
  });

  // ── DNA Milestones ──
  gsap.utils.toArray('.milestone').forEach((item, i) => {
    const isOdd = i % 2 === 0;
    gsap.to(item, {
      scrollTrigger: { trigger: item, start: 'top 82%', toggleActions: 'play none none reverse' },
      opacity: 1, y: 0, duration: 0.9, delay: 0.1, ease: 'power3.out',
    });
  });

  // ── Contact ──
  gsap.from('.contact-form', {
    scrollTrigger: { trigger: '.contact-form', start: 'top 85%', toggleActions: 'play none none reverse' },
    opacity: 0, x: -40, duration: 0.9, ease: 'power3.out',
  });
  gsap.utils.toArray('.contact-card').forEach((card, i) => {
    gsap.from(card, {
      scrollTrigger: { trigger: card, start: 'top 90%', toggleActions: 'play none none reverse' },
      opacity: 0, x: 40, duration: 0.7, delay: i * 0.15, ease: 'power3.out',
    });
  });

  // ── Chapter Labels ──
  gsap.utils.toArray('.chapter-label').forEach(label => {
    gsap.from(label, {
      scrollTrigger: { trigger: label, start: 'top 88%', toggleActions: 'play none none reverse' },
      opacity: 0, y: 20, duration: 0.6, ease: 'power3.out',
    });
  });

  // ── Section Titles ──
  gsap.utils.toArray('.section-title').forEach(title => {
    gsap.from(title, {
      scrollTrigger: { trigger: title, start: 'top 88%', toggleActions: 'play none none reverse' },
      opacity: 0, y: 30, duration: 0.8, ease: 'power3.out',
    });
  });
})();

// ─────────────────────────────────────────────────────────
// 10) PROJECT FILTER
// ─────────────────────────────────────────────────────────
(function initProjectFilter() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter');

      cards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.classList.remove('hidden');
          card.classList.add('animated');
          gsap.fromTo(card,
            { opacity: 0, y: 20, scale: 0.95 },
            { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power3.out' }
          );
        } else {
          gsap.to(card, {
            opacity: 0, scale: 0.95, duration: 0.3,
            onComplete: () => card.classList.add('hidden'),
          });
        }
      });
    });
  });
})();

// ─────────────────────────────────────────────────────────
// 11) PROJECT CARD TILT
// ─────────────────────────────────────────────────────────
(function initCardTilt() {
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${y * -8}deg) rotateY(${x * 8}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
    });
  });
})();

// ─────────────────────────────────────────────────────────
// 12) CONTACT FORM
// ─────────────────────────────────────────────────────────
(function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('.form-submit');
    btn.innerHTML = '<span>Message Sent! ✓</span>';
    btn.style.background = 'var(--rodeo-dust)';
    setTimeout(() => {
      btn.innerHTML = '<span>Send Message</span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>';
      btn.style.background = '';
      form.reset();
    }, 3000);
  });
})();

// ─────────────────────────────────────────────────────────
// 13) PARALLAX ORBITS
// ─────────────────────────────────────────────────────────
(function initParallaxOrbits() {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    document.querySelectorAll('.portrait-orbit').forEach((orbit, i) => {
      const speed = 0.02 + i * 0.01;
      orbit.style.transform = `translate(-50%, -50%) rotate(${y * speed}deg)`;
    });
  });
})();

// ─────────────────────────────────────────────────────────
// 14) SKILLS SECTION PARTICLE FIELD
// ─────────────────────────────────────────────────────────
(function initSkillsParticles() {
  const canvas = document.getElementById('skills-particles-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  const COUNT = 50;
  let animFrame;
  let visible = false;

  function resize() {
    canvas.width = canvas.parentElement.offsetWidth;
    canvas.height = canvas.parentElement.offsetHeight;
  }

  class P {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.r = Math.random() * 2 + 0.5;
      this.alpha = Math.random() * 0.2 + 0.05;
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.rodeoDust;
      ctx.globalAlpha = this.alpha;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function init() {
    particles = [];
    for (let i = 0; i < COUNT; i++) particles.push(new P());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 120) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = COLORS.frenchBeige;
          ctx.globalAlpha = (1 - d / 120) * 0.06;
          ctx.lineWidth = 0.5;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }
    }
  }

  function animate() {
    if (!visible) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    drawConnections();
    animFrame = requestAnimationFrame(animate);
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        visible = true;
        resize(); init(); animate();
      } else {
        visible = false;
        cancelAnimationFrame(animFrame);
      }
    });
  }, { threshold: 0.05 });

  const section = document.getElementById('skills');
  if (section) observer.observe(section);
  window.addEventListener('resize', () => { if (visible) { resize(); init(); } });
})();

// ─────────────────────────────────────────────────────────
// 15) DS BACKGROUND CANVAS (Neural Network + Data Streams)
// ─────────────────────────────────────────────────────────
(function initDSBackground() {
  const canvas = document.getElementById('ds-background-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H;
  let animFrame;
  let visible = false;
  let tick = 0;

  // Neural network nodes
  const nodes = [];
  const NODE_COUNT = 30;
  // Data streams (flowing characters)
  const streams = [];
  const STREAM_COUNT = 12;
  const dsChars = ['0', '1', 'Σ', '∫', 'π', 'λ', '∂', '∇', 'μ', 'σ', 'θ', 'α', 'β', 'γ', 'δ', 'ε', '→', '⊕', '⊗', 'ℝ'];

  function resize() {
    const section = document.getElementById('skills');
    if (!section) return;
    W = canvas.width = section.offsetWidth;
    H = canvas.height = section.offsetHeight;
  }

  function initNodes() {
    nodes.length = 0;
    for (let i = 0; i < NODE_COUNT; i++) {
      nodes.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: 2 + Math.random() * 3,
        pulse: Math.random() * Math.PI * 2,
      });
    }
  }

  function initStreams() {
    streams.length = 0;
    for (let i = 0; i < STREAM_COUNT; i++) {
      const chars = [];
      const len = 5 + Math.floor(Math.random() * 10);
      for (let j = 0; j < len; j++) {
        chars.push(dsChars[Math.floor(Math.random() * dsChars.length)]);
      }
      streams.push({
        x: Math.random() * W,
        y: -Math.random() * H,
        speed: 0.3 + Math.random() * 0.6,
        chars: chars,
        gap: 18 + Math.random() * 8,
        opacity: 0.03 + Math.random() * 0.05,
        fontSize: 10 + Math.random() * 4,
      });
    }
  }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(166, 123, 91, 0.02)';
    ctx.lineWidth = 0.5;
    const gridSize = 60;
    for (let x = 0; x < W; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  }

  function drawNodes() {
    // Draw connections
    const connDist = 150;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < connDist) {
          const alpha = (1 - dist / connDist) * 0.06;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(166, 123, 91, ${alpha})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();

          // Data flow dot traveling along the connection
          if (Math.random() < 0.002) {
            const t = (tick * 0.01) % 1;
            const fx = nodes[i].x + (nodes[j].x - nodes[i].x) * t;
            const fy = nodes[i].y + (nodes[j].y - nodes[i].y) * t;
            ctx.beginPath();
            ctx.arc(fx, fy, 1.5, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(255, 215, 0, 0.3)';
            ctx.fill();
          }
        }
      }
    }

    // Draw nodes
    for (const node of nodes) {
      node.pulse += 0.02;
      const pulseR = node.r + Math.sin(node.pulse) * 1;

      // Node glow
      const grd = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, pulseR * 4);
      grd.addColorStop(0, 'rgba(166, 123, 91, 0.08)');
      grd.addColorStop(1, 'transparent');
      ctx.fillStyle = grd;
      ctx.fillRect(node.x - pulseR * 4, node.y - pulseR * 4, pulseR * 8, pulseR * 8);

      // Node dot
      ctx.beginPath();
      ctx.arc(node.x, node.y, pulseR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(166, 123, 91, 0.1)';
      ctx.fill();

      // Move
      node.x += node.vx;
      node.y += node.vy;
      if (node.x < 0 || node.x > W) node.vx *= -1;
      if (node.y < 0 || node.y > H) node.vy *= -1;
    }
  }

  function drawStreams() {
    for (const stream of streams) {
      ctx.font = `${stream.fontSize}px 'Space Grotesk', monospace`;
      ctx.fillStyle = `rgba(166, 123, 91, ${stream.opacity})`;
      for (let i = 0; i < stream.chars.length; i++) {
        const cy = stream.y + i * stream.gap;
        if (cy > 0 && cy < H) {
          // First char is brighter
          if (i === 0) {
            ctx.fillStyle = `rgba(255, 215, 0, ${stream.opacity * 2})`;
            ctx.fillText(stream.chars[i], stream.x, cy);
            ctx.fillStyle = `rgba(166, 123, 91, ${stream.opacity})`;
          } else {
            ctx.fillText(stream.chars[i], stream.x, cy);
          }
        }
      }
      stream.y += stream.speed;
      if (stream.y - stream.chars.length * stream.gap > H) {
        stream.y = -stream.chars.length * stream.gap;
        stream.x = Math.random() * W;
      }
    }
  }

  function animate() {
    if (!visible) return;
    ctx.clearRect(0, 0, W, H);
    tick++;
    drawGrid();
    drawNodes();
    drawStreams();
    animFrame = requestAnimationFrame(animate);
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        visible = true;
        resize(); initNodes(); initStreams(); animate();
      } else {
        visible = false;
        cancelAnimationFrame(animFrame);
      }
    });
  }, { threshold: 0.05 });

  const section = document.getElementById('skills');
  if (section) observer.observe(section);
  window.addEventListener('resize', () => { if (visible) { resize(); initNodes(); initStreams(); } });
})();
