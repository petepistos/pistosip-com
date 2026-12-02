const evidenceButton = document.querySelector('.assessment-evidence-button');
const evidence = document.getElementById('homepage-evidence');
const record = evidenceButton.closest('.record');
const hero = record.closest('.hero-grid');

evidenceButton.hidden = false;
evidenceButton.addEventListener('click', () => {
  const opening = evidence.hidden;
  const oldTop = record.getBoundingClientRect().top;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  evidence.hidden = !opening;
  evidenceButton.setAttribute('aria-expanded', String(opening));
  hero.classList.toggle('evidence-open', opening);

  if (!opening) return;

  const shift = oldTop - record.getBoundingClientRect().top;
  if (!reduceMotion) {
    if (shift > 0) {
      record.animate(
        [{ transform: `translateY(${shift}px)` }, { transform: 'translateY(0)' }],
        { duration: 280, easing: 'ease-out' },
      );
    }
    evidence.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' });
  }

  if (evidence.getBoundingClientRect().bottom > window.innerHeight) {
    record.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'instant' : 'smooth' });
  }
});
