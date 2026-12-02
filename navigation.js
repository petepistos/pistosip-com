const header = document.querySelector('.site-header');
const industries = header.querySelector('.industries-menu');
const toggle = industries.querySelector('summary');

new ResizeObserver(() => {
  document.documentElement.style.setProperty(
    '--site-header-height',
    `${Math.ceil(header.getBoundingClientRect().height)}px`,
  );
}).observe(header);

document.addEventListener('click', (event) => {
  if (!industries.contains(event.target) || event.target.closest('.industries-links a')) {
    industries.open = false;
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && industries.open) {
    industries.open = false;
    toggle.focus();
  }
});
