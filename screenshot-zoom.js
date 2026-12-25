// A click on a picture lifts the picture off the page in three dimensions.
// The picture turns as it rises, and then rests at an angle with a visible edge.
// The picture faces the reader when the pointer is at the center of the window.
// The Escape key, the Close button, or a click returns the picture to its place.
(() => {
  const links = [...document.querySelectorAll('a[href]')].filter((a) =>
    /\.(png|webp|jpe?g)(\?|$)/i.test(a.getAttribute('href')));
  if (!links.length || !window.HTMLDialogElement) return;

  const TIME = 1300;
  const REST = { x: 10, y: -21 };
  const EASE = 'cubic-bezier(.3, 0, .15, 1)';
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  const dialog = document.createElement('dialog');
  dialog.className = 'zoom';
  dialog.innerHTML = '<button type="button" class="zoom-close">Close</button><div class="zoom-stage"><div class="zoom-slab"><img alt=""><i class="zoom-side"></i><i class="zoom-side zoom-left"></i><i class="zoom-base"></i><i class="zoom-base zoom-top"></i></div></div>';
  document.body.append(dialog);
  const stage = dialog.querySelector('.zoom-stage');
  const slab = dialog.querySelector('.zoom-slab');
  const picture = slab.querySelector('img');
  const edges = slab.querySelectorAll('i');
  let source = null;
  let busy = false;

  // The place on the page where the enlargement starts and ends.
  const placeOf = (link) => {
    const own = link.querySelector('img');
    const sameCard = link.closest('.example-card')?.querySelector('img');
    return own || sameCard || link;
  };

  // ---------- the angle of the picture ----------
  const turn = (x, y) => `rotateX(${x.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg)`;
  let angle = { ...REST };
  let goal = { ...REST };
  let ticking = 0;
  const settle = () => {
    angle.x += (goal.x - angle.x) * 0.1;
    angle.y += (goal.y - angle.y) * 0.1;
    slab.style.transform = turn(angle.x, angle.y);
    ticking = Math.abs(goal.x - angle.x) + Math.abs(goal.y - angle.y) > 0.02 ? requestAnimationFrame(settle) : 0;
  };
  const steer = (event) => {
    if (busy || !dialog.open || still.matches || event.pointerType !== 'mouse') return;
    goal = { x: (0.5 - event.clientY / innerHeight) * 22, y: (event.clientX / innerWidth - 0.5) * 44 };
    if (!ticking) ticking = requestAnimationFrame(settle);
  };

  // The browser reports the size of a turned picture incorrectly, so the measurement uses the flat picture.
  const flight = () => {
    slab.style.transform = 'none';
    const from = source.getBoundingClientRect();
    const to = slab.getBoundingClientRect();
    slab.style.transform = turn(angle.x, angle.y);
    const scale = from.width / to.width;
    const x = from.left + from.width / 2 - (to.left + to.width / 2);
    const y = from.top + (to.height * scale) / 2 - (to.top + to.height / 2);
    // A card shows only the top of a tall picture, so the start is clipped to match.
    const hidden = Math.max(0, to.height - from.height / scale);
    const place = (part, up, size, turned) => `translate3d(${x * part}px, ${y * part}px, ${up}px) scale(${size}) ${turned}`;
    return {
      slab: [
        { transform: place(1, 0, scale, turn(0, 0)) },
        { transform: place(0.45, 90, scale + (1 - scale) * 0.5, turn(18, -46)), offset: 0.48 },
        { transform: place(0, 0, 1, turn(angle.x, angle.y)) },
      ],
      picture: [{ clipPath: `inset(0 0 ${hidden}px 0)` }, { clipPath: 'inset(0 0 0 0)', offset: 0.6 }, { clipPath: 'inset(0 0 0 0)' }],
      edges: [{ opacity: 0 }, { opacity: 0, offset: hidden ? 0.6 : 0.1 }, { opacity: 1, offset: hidden ? 0.75 : 0.3 }, { opacity: 1 }],
    };
  };

  const fly = (direction, duration) => {
    const moves = flight();
    const options = { duration, direction, fill: direction === 'reverse' ? 'forwards' : 'none' };
    return Promise.all([
      slab.animate(moves.slab, { ...options, easing: EASE }).finished,
      picture.animate(moves.picture, { ...options, easing: EASE }).finished,
      ...[...edges].map((edge) => edge.animate(moves.edges, { ...options, easing: EASE }).finished),
    ]);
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
      : Math.min(picture.naturalWidth, room * 0.88, 1240);
    slab.style.width = `${Math.round(width)}px`;
    angle = { ...REST };
    goal = { ...REST };
    slab.style.transform = turn(angle.x, angle.y);
    dialog.showModal();
    stage.scrollTo(0, 0);
    dialog.classList.add('zoom-on');
    source.classList.add('zoom-source');
    if (!still.matches) await fly('normal', TIME);
    busy = false;
  };

  const close = async () => {
    if (busy || !dialog.open) return;
    busy = true;
    cancelAnimationFrame(ticking);
    ticking = 0;
    dialog.classList.remove('zoom-on');
    if (!still.matches) await fly('reverse', TIME * 0.7);
    dialog.close();
    slab.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    source.classList.remove('zoom-source');
    busy = false;
  };

  links.forEach((link) => link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;
    event.preventDefault();
    open(link);
  }));
  dialog.addEventListener('click', close);
  dialog.addEventListener('pointermove', steer);
  dialog.addEventListener('cancel', (event) => { event.preventDefault(); close(); });
})();
