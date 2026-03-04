/* About page JS — Narrative animations, stat counters, orbit parallax */

(function initAboutGSAP() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

    // Narrative lines slide in from left
    gsap.utils.toArray('.narrative-line').forEach((line, i) => {
        gsap.to(line, {
            scrollTrigger: { trigger: line, start: 'top 85%', toggleActions: 'play none none reverse' },
            opacity: 1, x: 0, duration: 0.9, delay: i * 0.15, ease: 'power3.out',
        });
    });

    // Stat counters
    gsap.utils.toArray('.stat-number').forEach(stat => {
        const target = parseInt(stat.getAttribute('data-count'));
        gsap.to(stat, {
            scrollTrigger: { trigger: stat, start: 'top 90%', toggleActions: 'play none none reverse' },
            innerText: target, duration: 2, ease: 'power2.out',
            snap: { innerText: 1 },
            onUpdate() { stat.textContent = Math.round(parseFloat(stat.textContent)); },
        });
    });
})();

// Parallax orbits on scroll
(function initParallaxOrbits() {
    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        document.querySelectorAll('.portrait-orbit').forEach((orbit, i) => {
            const speed = 0.02 + i * 0.01;
            orbit.style.transform = `translate(-50%, -50%) rotate(${y * speed}deg)`;
        });
    });
})();
