// The two dropdowns in the top menu. One is open at a time, and a click
// elsewhere or the Escape key closes it.
document.addEventListener('DOMContentLoaded', () => {
  const menus = [...document.querySelectorAll('.menu details.dd')];
  menus.forEach(m => m.addEventListener('toggle', () => {
    if (m.open) menus.forEach(o => { if (o !== m) o.open = false; });
  }));
  document.addEventListener('click', e => menus.forEach(m => {
    if (m.open && !m.contains(e.target)) m.open = false;
  }));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    menus.forEach(m => { if (m.open) { m.open = false; m.querySelector('summary').focus(); } });
  });
});
