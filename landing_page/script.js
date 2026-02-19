const particlesContainer = document.getElementById('particles');
const character = document.querySelector('.character');

const particleCount = 54;
for (let i = 0; i < particleCount; i += 1) {
  const particle = document.createElement('span');
  particle.className = 'particle';
  const size = Math.random() * 2.2 + 0.8;
  const duration = Math.random() * 24 + 24;
  const delay = Math.random() * -28;
  const driftX = `${(Math.random() - 0.5) * 180}px`;
  const driftY = `${(Math.random() - 0.5) * 220}px`;

  particle.style.setProperty('--size', `${size}px`);
  particle.style.setProperty('--duration', `${duration}s`);
  particle.style.setProperty('--delay', `${delay}s`);
  particle.style.setProperty('--driftX', driftX);
  particle.style.setProperty('--driftY', driftY);
  particle.style.left = `${Math.random() * 100}%`;
  particle.style.top = `${Math.random() * 100}%`;

  particlesContainer.appendChild(particle);
}

function runBlink() {
  const nextBlink = (Math.random() * 4 + 3) * 1000;
  setTimeout(() => {
    character.classList.add('blink');
    setTimeout(() => character.classList.remove('blink'), 150);
    runBlink();
  }, nextBlink);
}

runBlink();

setTimeout(() => {
  document.body.classList.add('camera-zoom');
}, 4000);

function setPortalZoom(zoomedIn) {
  document.body.classList.toggle('camera-enter', zoomedIn);
}

function enterPortal() {
  setPortalZoom(true);
}

function applyParallax(event) {
  const x = event.clientX / window.innerWidth - 0.5;
  const y = event.clientY / window.innerHeight - 0.5;
  document.documentElement.style.setProperty('--parallax-y', `${x * 2}deg`);
  document.documentElement.style.setProperty('--parallax-x', `${y * -1.4}deg`);
}

function resetParallax() {
  document.documentElement.style.setProperty('--parallax-y', '0deg');
  document.documentElement.style.setProperty('--parallax-x', '0deg');
}

window.addEventListener('click', enterPortal, { passive: true });
window.addEventListener(
  'wheel',
  (event) => {
    if (event.deltaY > 0) {
      setPortalZoom(true);
    } else if (event.deltaY < 0) {
      setPortalZoom(false);
    }
  },
  { passive: true }
);
window.addEventListener('pointermove', applyParallax, { passive: true });
window.addEventListener('blur', resetParallax, { passive: true });
window.addEventListener('pointerout', (event) => {
  if (!event.relatedTarget) {
    resetParallax();
  }
});
