// A click on a picture enlarges the picture slowly on the same page.
// The Escape key, the Close button, or a click returns the picture to its place.
(() => {
  const links = [...document.querySelectorAll('a[href]')].filter((a) =>
    /\.(png|webp|jpe?g)(\?|$)/i.test(a.getAttribute('href')));
  if (!links.length || !window.HTMLDialogElement) return;

  const TIME = 1100;
  const EASE = 'cubic-bezier(.3, 0, .15, 1)';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.createElement('dialog');
  dialog.className = 'zoom';
  dialog.innerHTML = '<button type="button" class="zoom-close">Close</button><div class="zoom-stage"><img alt=""></div>';
  document.body.append(dialog);
  const stage = dialog.querySelector('.zoom-stage');
  const picture = dialog.querySelector('img');
  let source = null;
  let busy = false;

  // The place on the page where the enlargement starts and ends.
  const placeOf = (link) => {
    const own = link.querySelector('img');
    const sameCard = link.closest('.example-card')?.querySelector('img');
    return own || sameCard || link;
  };

  const frames = () => {
    const from = source.getBoundingClientRect();
    const to = picture.getBoundingClientRect();
    const scale = from.width / to.width;
    // A card shows only the top of a tall picture, so the start is clipped to match.
    const hidden = Math.max(0, to.height - from.height / scale);
    return [
      {
        transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${scale})`,
        clipPath: `inset(0 0 ${hidden}px 0)`,
      },
      { transform: 'none', clipPath: 'inset(0 0 0 0)' },
    ];
  };

  const open = async (link) => {
    if (busy || dialog.open) return;
    busy = true;
    source = placeOf(link);
    picture.src = link.href;
    picture.alt = source.alt || link.textContent.trim();
    try { await picture.decode(); } catch { busy = false; window.location.href = link.href; return; }
    const room = document.documentElement.clientWidth;
    const width = room < 600
      ? Math.min(picture.naturalWidth, 720)
      : Math.min(picture.naturalWidth, room * 0.92, 1240);
    picture.style.width = `${Math.round(width)}px`;
    dialog.showModal();
    stage.scrollTo(0, 0);
    dialog.classList.add('zoom-on');
    source.classList.add('zoom-source');
    if (!still.matches) await picture.animate(frames(), { duration: TIME, easing: EASE }).finished;
    busy = false;
  };

  const close = async () => {
    if (busy || !dialog.open) return;
    busy = true;
    dialog.classList.remove('zoom-on');
    if (!still.matches) {
      await picture.animate(frames().reverse(), { duration: TIME * 0.7, easing: EASE, fill: 'forwards' }).finished;
    }
    dialog.close();
    picture.getAnimations().forEach((a) => a.cancel());
    source.classList.remove('zoom-source');
    busy = false;
  };

  links.forEach((link) => link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;
    event.preventDefault();
    open(link);
  }));
  dialog.addEventListener('click', close);
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
})();
