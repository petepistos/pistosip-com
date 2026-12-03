const header = document.querySelector('.site-header');
const menus = [...header.querySelectorAll('.nav-menu')];

new ResizeObserver(() => {
  document.documentElement.style.setProperty(
    '--site-header-height',
    `${Math.ceil(header.getBoundingClientRect().height)}px`,
  );
}).observe(header);

document.addEventListener('click', (event) => {
  for (const menu of menus) {
    if (!menu.contains(event.target) || event.target.closest('.nav-menu-links a')) {
      menu.open = false;
    }
  }
});

document.addEventListener('keydown', (event) => {
  const openMenu = menus.find((menu) => menu.open);
  if (event.key === 'Escape' && openMenu) {
    openMenu.open = false;
    openMenu.querySelector('summary').focus();
  }
});
