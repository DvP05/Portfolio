/* Contact page JS — Form handling + GSAP */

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

(function initContactGSAP() {
    if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
    gsap.registerPlugin(ScrollTrigger);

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
})();
