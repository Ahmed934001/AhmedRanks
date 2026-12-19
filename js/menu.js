(() => {
  const menu = document.getElementById('mobileMenu');
  const toggle = document.querySelector('.phone-toggle');
  const close = () => menu.close();
  toggle.addEventListener('click', () => {
    menu.showModal();
    menu.scrollTop = 0;
    toggle.setAttribute('aria-expanded','true');
  });
  menu.querySelector('button').addEventListener('click', close);
  menu.addEventListener('click', event => {
    if (event.target.closest('a') || event.clientX < menu.getBoundingClientRect().left) close();
  });
  menu.addEventListener('close', () => toggle.setAttribute('aria-expanded','false'));
  matchMedia('(min-width:992px)').addEventListener('change', e => {
    if (e.matches && menu.open) close();
  });
  window.addEventListener('pagehide', close);
})();
