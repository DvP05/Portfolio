/* Skills page JS — Hex chart, particles, abilities, DS background */

// ─────────────────────────────────────────────────────────
// 1) STAND HEXAGONAL STAT CHART
// ─────────────────────────────────────────────────────────
(function initStandHexChart() {
    const canvas = document.getElementById('stand-hex-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2;
    const maxR = 180;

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
            ctx.strokeStyle = ring === 5 ? 'rgba(255, 215, 0, 0.15)' : 'rgba(166, 123, 91, 0.1)';
            ctx.lineWidth = ring === 5 ? 1.5 : 1;
            ctx.stroke();

            const labelAngle = -Math.PI / 2 + angleStep * 0.5;
            const lx = cx + Math.cos(labelAngle) * (r + 2);
            const ly = cy + Math.sin(labelAngle) * (r + 2);
            ctx.fillStyle = 'rgba(166, 123, 91, 0.25)';
            ctx.font = '10px "Space Grotesk", sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(ringLabels[ring - 1], lx + 4, ly);
        }

        for (let i = 0; i < n; i++) {
            const a = i * angleStep - Math.PI / 2;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
            ctx.strokeStyle = 'rgba(166, 123, 91, 0.12)';
            ctx.lineWidth = 1;
            ctx.stroke();
        }

        ctx.beginPath();
        for (let i = 0; i <= n; i++) {
            const idx = i % n;
            const a = idx * angleStep - Math.PI / 2;
            const r = values[idx] * maxR;
            const x = cx + Math.cos(a) * r;
            const y = cy + Math.sin(a) * r;
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.fillStyle = 'rgba(255, 215, 0, 0.08)';
        ctx.fill();
        ctx.fillStyle = 'rgba(166, 123, 91, 0.1)';
        ctx.fill();
        ctx.strokeStyle = '#FFD700';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = 'rgba(255, 215, 0, 0.3)';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;

        for (let i = 0; i < n; i++) {
            const a = i * angleStep - Math.PI / 2;
            const r = values[i] * maxR;
            const x = cx + Math.cos(a) * r;
            const y = cy + Math.sin(a) * r;

            const grd = ctx.createRadialGradient(x, y, 0, x, y, 14);
            grd.addColorStop(0, 'rgba(255, 215, 0, 0.4)');
            grd.addColorStop(1, 'transparent');
            ctx.fillStyle = grd;
            ctx.fillRect(x - 14, y - 14, 28, 28);

            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fillStyle = '#FFD700';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(x, y, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = '#1A1A1A';
            ctx.fill();

            const lx = cx + Math.cos(a) * (maxR + 30);
            const ly = cy + Math.sin(a) * (maxR + 30);
            ctx.fillStyle = COLORS.rodeoDustL;
            ctx.font = '600 12px "Space Grotesk", sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(stats[i].label, lx, ly);

            const gx = cx + Math.cos(a) * (maxR + 48);
            const gy = cy + Math.sin(a) * (maxR + 48);
            ctx.font = '900 16px "Space Grotesk", sans-serif';
            ctx.fillStyle = stats[i].grade === 'A' ? '#FFD700' : COLORS.frenchBeigeL;
            ctx.shadowColor = stats[i].grade === 'A' ? 'rgba(255,215,0,0.4)' : 'rgba(196,149,110,0.3)';
            ctx.shadowBlur = 8;
            ctx.fillText(stats[i].grade, gx, gy);
            ctx.shadowBlur = 0;
        }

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
            (function pulse() { drawChart(currentValues); requestAnimationFrame(pulse); })();
        }
    }

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !animated) { animated = true; animateChart(); }
        });
    }, { threshold: 0.3 });

    const statsSection = document.querySelector('.stand-showcase');
    if (statsSection) observer.observe(statsSection);
    drawChart(currentValues);
})();

// ─────────────────────────────────────────────────────────
// 2) GSAP SCROLL ANIMATIONS — Skills
// ─────────────────────────────────────────────────────────
(function initSkillsGSAP() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    gsap.from('.stand-figure-wrapper', {
        scrollTrigger: { trigger: '.stand-showcase', start: 'top 85%', toggleActions: 'play none none reverse' },
        opacity: 0, x: -80, duration: 1.4, ease: 'power3.out',
    });
    gsap.from('.stand-stats-panel', {
        scrollTrigger: { trigger: '.stand-showcase', start: 'top 85%', toggleActions: 'play none none reverse' },
        opacity: 0, x: 80, duration: 1.4, delay: 0.2, ease: 'power3.out',
    });

    gsap.utils.toArray('.stand-ability').forEach((ability, i) => {
        gsap.to(ability, {
            scrollTrigger: {
                trigger: ability, start: 'top 85%', toggleActions: 'play none none reverse',
                onEnter: () => {
                    ability.classList.add('revealed');
                    ability.querySelectorAll('.ability-bar-fill').forEach(bar => {
                        const level = parseInt(bar.getAttribute('data-level') || 80);
                        bar.style.width = level + '%';
                    });
                },
                onLeaveBack: () => {
                    ability.classList.remove('revealed');
                    ability.querySelectorAll('.ability-bar-fill').forEach(bar => { bar.style.width = '0%'; });
                },
            },
            opacity: 1, y: 0, duration: 0.8, delay: i * 0.2, ease: 'power3.out',
        });
    });
})();

// ─────────────────────────────────────────────────────────
// 3) SKILLS PARTICLE FIELD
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

    function init() { particles = []; for (let i = 0; i < COUNT; i++) particles.push(new P()); }

    function animate() {
        if (!visible) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        animFrame = requestAnimationFrame(animate);
    }

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) { visible = true; resize(); init(); animate(); }
            else { visible = false; cancelAnimationFrame(animFrame); }
        });
    }, { threshold: 0.05 });

    const section = document.getElementById('skills');
    if (section) observer.observe(section);
    window.addEventListener('resize', () => { if (visible) { resize(); init(); } });
})();

// ─────────────────────────────────────────────────────────
// 4) DS BACKGROUND CANVAS
// ─────────────────────────────────────────────────────────
(function initDSBackground() {
    const canvas = document.getElementById('ds-background-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H;
    let animFrame;
    let visible = false;
    let tick = 0;
    const nodes = [];
    const NODE_COUNT = 30;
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
            nodes.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: 2 + Math.random() * 3, pulse: Math.random() * Math.PI * 2 });
        }
    }

    function initStreams() {
        streams.length = 0;
        for (let i = 0; i < STREAM_COUNT; i++) {
            const chars = [];
            const len = 5 + Math.floor(Math.random() * 10);
            for (let j = 0; j < len; j++) chars.push(dsChars[Math.floor(Math.random() * dsChars.length)]);
            streams.push({ x: Math.random() * W, y: -Math.random() * H, speed: 0.3 + Math.random() * 0.6, chars, gap: 18 + Math.random() * 8, opacity: 0.03 + Math.random() * 0.05, fontSize: 10 + Math.random() * 4 });
        }
    }

    function drawGrid() {
        ctx.strokeStyle = 'rgba(166, 123, 91, 0.02)';
        ctx.lineWidth = 0.5;
        const gridSize = 60;
        for (let x = 0; x < W; x += gridSize) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y < H; y += gridSize) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    }

    function drawNodes() {
        const connDist = 150;
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < connDist) {
                    const alpha = (1 - dist / connDist) * 0.06;
                    ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.strokeStyle = `rgba(166, 123, 91, ${alpha})`; ctx.lineWidth = 0.5; ctx.stroke();
                }
            }
        }
        for (const node of nodes) {
            node.pulse += 0.02;
            const pulseR = node.r + Math.sin(node.pulse) * 1;
            ctx.beginPath(); ctx.arc(node.x, node.y, pulseR, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(166, 123, 91, 0.1)'; ctx.fill();
            node.x += node.vx; node.y += node.vy;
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
                    if (i === 0) {
                        ctx.fillStyle = `rgba(255, 215, 0, ${stream.opacity * 2})`;
                        ctx.fillText(stream.chars[i], stream.x, cy);
                        ctx.fillStyle = `rgba(166, 123, 91, ${stream.opacity})`;
                    } else ctx.fillText(stream.chars[i], stream.x, cy);
                }
            }
            stream.y += stream.speed;
            if (stream.y - stream.chars.length * stream.gap > H) { stream.y = -stream.chars.length * stream.gap; stream.x = Math.random() * W; }
        }
    }

    function animate() {
        if (!visible) return;
        ctx.clearRect(0, 0, W, H);
        tick++;
        drawGrid(); drawNodes(); drawStreams();
        animFrame = requestAnimationFrame(animate);
    }

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) { visible = true; resize(); initNodes(); initStreams(); animate(); }
            else { visible = false; cancelAnimationFrame(animFrame); }
        });
    }, { threshold: 0.05 });

    const section = document.getElementById('skills');
    if (section) observer.observe(section);
    window.addEventListener('resize', () => { if (visible) { resize(); initNodes(); initStreams(); } });
})();
