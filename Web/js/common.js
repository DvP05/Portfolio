/* ═══════════════════════════════════════════════════════════
   PORTFOLIO — COMMON JS
   Shared: Cursor glow, scroll progress, navigation, magnetic buttons
   ═══════════════════════════════════════════════════════════ */

// Color constants used across pages
const COLORS = {
    charcoal: '#2E2E2E',
    charcoalDeep: '#1A1A1A',
    frenchBeige: '#A67B5B',
    frenchBeigeL: '#C4956E',
    rodeoDust: '#C9B29B',
    rodeoDustL: '#D8C7B5',
    ivory: '#FFFFF0',
};

// ─────────────────────────────────────────────────────────
// 1) CURSOR GLOW
// ─────────────────────────────────────────────────────────
(function initCursorGlow() {
    const glow = document.getElementById('cursor-glow');
    if (!glow) return;
    document.addEventListener('mousemove', e => {
        glow.style.left = e.clientX + 'px';
        glow.style.top = e.clientY + 'px';
    });
})();

// ─────────────────────────────────────────────────────────
// 2) SCROLL PROGRESS BAR
// ─────────────────────────────────────────────────────────
(function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;
    window.addEventListener('scroll', () => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = h > 0 ? (window.scrollY / h) * 100 + '%' : '0%';
    });
})();

// ─────────────────────────────────────────────────────────
// 3) NAVIGATION
// ─────────────────────────────────────────────────────────
(function initNavigation() {
    const navbar = document.getElementById('navbar');
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.querySelector('.nav-links');
    const links = document.querySelectorAll('.nav-link');

    if (navbar) {
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 60);
        });
        // Set initial state
        navbar.classList.toggle('scrolled', window.scrollY > 60);
    }

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('open');
            navLinks.classList.toggle('open');
        });
        links.forEach(l => l.addEventListener('click', () => {
            hamburger.classList.remove('open');
            navLinks.classList.remove('open');
        }));
    }

    // Highlight current page in nav
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    links.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage || (currentPage === '' && href === 'index.html') ||
            (currentPage === 'index_new.html' && href === 'index.html')) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
})();

// ─────────────────────────────────────────────────────────
// 4) MAGNETIC BUTTONS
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
// 5) COMMON GSAP — Divider quotes & Chapter labels
// ─────────────────────────────────────────────────────────
(function initCommonGSAP() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    // Story Dividers
    gsap.utils.toArray('.divider-quote').forEach(q => {
        gsap.to(q, {
            scrollTrigger: { trigger: q, start: 'top 88%', toggleActions: 'play none none reverse' },
            opacity: 0.7, y: 0, duration: 1, ease: 'power3.out',
        });
    });

    // Chapter Labels
    gsap.utils.toArray('.chapter-label').forEach(label => {
        gsap.from(label, {
            scrollTrigger: { trigger: label, start: 'top 88%', toggleActions: 'play none none reverse' },
            opacity: 0, y: 20, duration: 0.6, ease: 'power3.out',
        });
    });

    // Section Titles
    gsap.utils.toArray('.section-title').forEach(title => {
        gsap.from(title, {
            scrollTrigger: { trigger: title, start: 'top 88%', toggleActions: 'play none none reverse' },
            opacity: 0, y: 30, duration: 0.8, ease: 'power3.out',
        });
    });
})();
