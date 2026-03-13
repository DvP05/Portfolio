/* ═══════════════════════════════════════════════════════════
   LANDING PAGE JS
   Particles, Typing, Laptop Zoom ScrollTrigger, Hub card animations
   ═══════════════════════════════════════════════════════════ */

// ─────────────────────────────────────────────────────────
// 1) PARTICLE CANVAS (Hero background)
// ─────────────────────────────────────────────────────────
(function initParticles() {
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
                const d = Math.sqrt(dx * dx + dy * dy);
                if (d < MOUSE_RADIUS) {
                    const f = (MOUSE_RADIUS - d) / MOUSE_RADIUS * 0.015;
                    this.vx += dx * f;
                    this.vy += dy * f;
                }
            }
            const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            if (speed > 1.5) { this.vx *= 0.98; this.vy *= 0.98; }
        }
        draw() {
            const pulse = Math.sin(Date.now() * this.pulseSpeed + this.pulsePhase) * 0.2 + 0.8;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = COLORS.rodeoDust;
            ctx.globalAlpha = this.baseOpacity * pulse;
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
                const d = Math.sqrt(dx * dx + dy * dy);
                if (d < CONNECTION_DISTANCE) {
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.strokeStyle = COLORS.frenchBeige;
                    ctx.globalAlpha = (1 - d / CONNECTION_DISTANCE) * 0.12;
                    ctx.lineWidth = 0.8;
                    ctx.stroke();
                    ctx.globalAlpha = 1;
                }
            }
        }
    }

    let t = 0;
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        t++;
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

    resize();
    init();
    animate();
})();

// ─────────────────────────────────────────────────────────
// 2) TYPING EFFECT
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
        const phrase = phrases[pi];
        if (!del) {
            el.textContent = phrase.slice(0, ++ci);
            if (ci === phrase.length) { del = true; speed = 2000; }
            else speed = 60 + Math.random() * 50;
        } else {
            el.textContent = phrase.slice(0, --ci);
            if (ci === 0) { del = false; pi = (pi + 1) % phrases.length; speed = 400; }
            else speed = 30;
        }
        setTimeout(type, speed);
    }
    type();
})();

// ─────────────────────────────────────────────────────────
// 3) GSAP SCROLL ANIMATIONS —
//    Welcome text fades in on load,
//    Laptop screen expands to fill viewport on scroll,
//    then continues to hub cards.
// ─────────────────────────────────────────────────────────
(function initLandingGSAP() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    // ── Welcome text entrance on the screen ──
    const welcomeTl = gsap.timeline({ delay: 0.5 });
    welcomeTl
        .to('.screen-welcome-label', { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
        .to('.screen-welcome-title', { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out' }, '-=0.4')
        .to('.screen-welcome-sub', { opacity: 1, duration: 0.6 }, '-=0.3')
        .to('#scroll-indicator', { opacity: 0.6, duration: 1 }, '-=0.2');

    // ── LAPTOP SCREEN EXPANSION on scroll ──
    const laptopContainer = document.getElementById('laptop-container');
    const laptopScreen = document.getElementById('laptop-screen');

    if (laptopContainer && laptopScreen) {
        // Calculate zoom params: scale to fill viewport, and translation
        // to center the screen in the viewport during zoom.
        function getZoomParams() {
            const screenRect = laptopScreen.getBoundingClientRect();
            const containerRect = laptopContainer.getBoundingClientRect();

            // Scale needed so the screen covers the full viewport
            const scaleX = window.innerWidth / screenRect.width;
            const scaleY = window.innerHeight / screenRect.height;
            const scale = Math.max(scaleX, scaleY) * 1.15;

            // Screen center in viewport coords
            const screenCenterX = screenRect.left + screenRect.width / 2;
            const screenCenterY = screenRect.top + screenRect.height / 2;

            // Viewport center
            const vpCenterX = window.innerWidth / 2;
            const vpCenterY = window.innerHeight / 2;

            // How much to translate the container so the screen center
            // aligns with the viewport center (after scaling)
            const translateX = (vpCenterX - screenCenterX);
            const translateY = (vpCenterY - screenCenterY);

            // Transform origin should be at the screen's center relative to container
            const originX = screenRect.left - containerRect.left + screenRect.width / 2;
            const originY = screenRect.top - containerRect.top + screenRect.height / 2;

            return { scale, translateX, translateY, originX, originY };
        }

        let params = getZoomParams();

        // Set initial transform origin to center of the screen element
        gsap.set(laptopContainer, {
            transformOrigin: `${params.originX}px ${params.originY}px`,
        });

        const zoomTl = gsap.timeline({
            scrollTrigger: {
                trigger: '#hero',
                start: 'top top',
                end: '+=150%',
                scrub: 1,
                pin: true,
                anticipatePin: 1,
            }
        });

        zoomTl
            // 1. Fade out the welcome text from the screen
            .to('.screen-welcome', {
                opacity: 0,
                scale: 1.1,
                duration: 0.3,
                ease: 'power2.in',
            })
            .to('#scroll-indicator', { opacity: 0, duration: 0.2 }, '<')
            // 2. Zoom + translate the laptop container so the screen fills viewport
            .to(laptopContainer, {
                scale: params.scale,
                x: params.translateX,
                y: params.translateY,
                duration: 1,
                ease: 'power2.inOut',
            }, 0.15)
            // 3. Fade out laptop base and shadow early
            .to('.laptop-base', { opacity: 0, duration: 0.3, ease: 'power2.in' }, 0.15)
            .to('.laptop-shadow', { opacity: 0, duration: 0.2 }, 0.15)
            // 4. Fade out the bezel (screen border) so it's edge-to-edge
            .to('.laptop-screen', {
                borderColor: 'transparent',
                borderRadius: '0px',
                duration: 0.4,
                ease: 'power2.in',
            }, 0.4)
            // 5. Fade code lines
            .to('.screen-code-lines', { opacity: 0, duration: 0.3 }, 0.4)
            // 6. Fade screen content to dark at the very end for smooth transition
            .to('.laptop-screen-content', {
                opacity: 0,
                duration: 0.2,
                ease: 'power2.in',
            }, 0.85);

        // Recalculate on resize
        window.addEventListener('resize', () => {
            params = getZoomParams();
            gsap.set(laptopContainer, {
                transformOrigin: `${params.originX}px ${params.originY}px`,
            });
            ScrollTrigger.refresh();
        });
    }

    // ── Hub Cards — staggered entrance ──
    gsap.utils.toArray('.hub-card').forEach((card, i) => {
        gsap.to(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
            },
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: i * 0.1,
            ease: 'power3.out',
        });
    });

    // ── Hub Card Tilt effect ──
    document.querySelectorAll('.hub-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(800px) rotateX(${y * -6}deg) rotateY(${x * 6}deg) translateY(-8px)`;
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateY(0)';
        });
    });
})();
