(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  document.querySelectorAll('.scroll-cue').forEach((cue) => {
    const hero = cue.closest('.navigation-hero');
    const target = hero?.nextElementSibling || document.getElementById('theme-main');

    if (!target) return;

    // Replace the old page-specific fallback with the actual next page area.
    if (target.id) {
      cue.setAttribute('href', `#${target.id}`);
    }

    cue.addEventListener('click', (event) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      event.preventDefault();
      target.scrollIntoView({
        behavior: reducedMotion.matches ? 'auto' : 'smooth',
        block: 'start'
      });
    });
  });
})();
