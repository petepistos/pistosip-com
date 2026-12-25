// The vCISO tour plays inside the Virtual CISO Services section after a click.
(() => {
  const frame = document.getElementById('vciso-tour');
  if (!frame) return;
  const start = frame.querySelector('.tour-start');
  const close = frame.querySelector('.tour-close');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let tour = null;

  const change = (opening) => {
    const before = frame.getBoundingClientRect();
    frame.closest('.vciso').classList.toggle('open', opening);
    start.hidden = opening;
    close.hidden = !opening;
    if (opening) {
      tour = document.createElement('iframe');
      tour.src = '../tour/preview/';
      tour.title = 'Guided tour of Pistos Compliance Sentinel for a vCISO';
      tour.allow = 'autoplay; fullscreen';
      // The tour starts at once. The Play button in the tour appears if the browser blocks the sound.
      tour.addEventListener('load', () => tour.contentDocument?.getElementById('gobtn')?.click(), { once: true });
      start.after(tour);
    } else {
      tour.remove();
      tour = null;
    }
    const after = frame.getBoundingClientRect();
    if (!still.matches) {
      frame.animate([
        { transformOrigin: '0 0', transform: `translate(${before.left - after.left}px, ${before.top - after.top}px) scale(${before.width / after.width})` },
        { transformOrigin: '0 0', transform: 'none' },
      ], { duration: 900, easing: 'cubic-bezier(.3, 0, .15, 1)' });
    }
    const top = document.querySelector('.site-header').offsetHeight + 12;
    window.scrollBy({ top: after.top - top, behavior: still.matches ? 'auto' : 'smooth' });
    (opening ? close : start).focus({ preventScroll: true });
  };

  start.addEventListener('click', () => change(true));
  close.addEventListener('click', () => change(false));
})();
