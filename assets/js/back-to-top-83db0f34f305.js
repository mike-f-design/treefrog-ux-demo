document.addEventListener('DOMContentLoaded', function() {
    const backToTop = document.querySelector('.back-to-top');

    if (!backToTop) return;

    function updateBackToTop() {
      backToTop.hidden = window.scrollY < 400;
    }

    backToTop.addEventListener('click', function() {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
    });

    window.addEventListener('scroll', updateBackToTop, { passive: true });
    updateBackToTop();
  });
