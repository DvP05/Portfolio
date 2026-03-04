/* Experience page JS — DNA Helix canvas + Milestone GSAP */

// DNA Helix Canvas
(function initDNAHelix() {
    const canvas = document.getElementById('dna-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const eraColors = [
        { r: 107, g: 91, b: 79 },
        { r: 139, g: 115, b: 85 },
        { r: 166, g: 123, b: 91 },
        { r: 196, g: 149, b: 110 },
        { r: 216, g: 199, b: 181 },
    ];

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

        for (let strand = 0; strand < 2; strand++) {
            const phase = strand * Math.PI;
            ctx.beginPath();
            for (let y = 0; y < h; y += 2) {
                const x = cx + Math.sin(y * frequency + phase + time * 0.5) * amplitude;
                if (y === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            const grad = ctx.createLinearGradient(0, 0, 0, h);
            eraColors.forEach((c, i) => {
                grad.addColorStop(i / (eraColors.length - 1), `rgba(${c.r},${c.g},${c.b}, 0.6)`);
            });
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2.5;
            ctx.stroke();
        }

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

            [x1, x2].forEach(x => {
                const dotAlpha = Math.max(0.1, 0.8 - scrollDist * 1.5);
                ctx.beginPath();
                ctx.arc(x, y, 3, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${col.r},${col.g},${col.b},${dotAlpha})`;
                ctx.fill();
            });
        }

        const glowY = scrollProgress * h;
        const glowX = cx + Math.sin(glowY * frequency + time * 0.5) * amplitude;
        const glowCol = getEraColor(scrollProgress);

        const grd = ctx.createRadialGradient(glowX, glowY, 0, glowX, glowY, 20);
        grd.addColorStop(0, `rgba(${glowCol.r},${glowCol.g},${glowCol.b},0.6)`);
        grd.addColorStop(1, 'transparent');
        ctx.fillStyle = grd;
        ctx.fillRect(glowX - 20, glowY - 20, 40, 40);

        ctx.beginPath();
        ctx.arc(glowX, glowY, 5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${glowCol.r},${glowCol.g},${glowCol.b},0.9)`;
        ctx.fill();

        animFrame = requestAnimationFrame(draw);
    }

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

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) { resize(); draw(); }
            else { cancelAnimationFrame(animFrame); }
        });
    }, { threshold: 0.05 });

    observer.observe(document.getElementById('experience'));
})();

// GSAP Milestones
(function initExperienceGSAP() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    gsap.utils.toArray('.milestone').forEach((item, i) => {
        gsap.to(item, {
            scrollTrigger: { trigger: item, start: 'top 82%', toggleActions: 'play none none reverse' },
            opacity: 1, y: 0, duration: 0.9, delay: 0.1, ease: 'power3.out',
        });
    });
})();
