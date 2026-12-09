(() => {
  'use strict';

  const artwork = document.querySelectorAll('[data-lazy-image], [data-lazy-background-image], [data-lazy-ken-burns-image]');

  function loadArtwork(panel) {
    const { lazyImage, lazyBackgroundImage, lazyKenBurnsImage } = panel.dataset;
    if (lazyImage) panel.src = lazyImage;
    if (lazyBackgroundImage) panel.style.backgroundImage = `url("${lazyBackgroundImage}")`;
    if (lazyKenBurnsImage) panel.style.setProperty('--ken-burns-image', `url("${lazyKenBurnsImage}")`);
  }

  if (artwork.length && 'IntersectionObserver' in window) {
    // Start image requests ahead of the reveal, leaving each motion system running.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        loadArtwork(entry.target);
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '900px 0px' });
    artwork.forEach((panel) => observer.observe(panel));
  } else {
    artwork.forEach(loadArtwork);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const panels = Array.from(document.querySelectorAll('.background-attachment'))
    .filter((panel) => !panel.matches('.js-bg-swap, .section-has-video') &&
      (panel.dataset.lazyBackgroundImage || window.getComputedStyle(panel).backgroundImage !== 'none'));

  if (!panels.length) return;

  let frame = 0;

  function update() {
    frame = 0;
    const viewportHeight = window.innerHeight;

    // Read geometry before writing styles to avoid repeated layout work.
    const positions = panels.map((panel) => {
      const rect = panel.getBoundingClientRect();
      const travel = reducedMotion.matches ? 0 : Math.min(120, rect.height * 0.18);
      const progress = Math.max(-1, Math.min(1,
        (viewportHeight - 2 * rect.top - rect.height) / (viewportHeight + rect.height)
      ));

      return {
        panel,
        travel,
        offset: progress * travel,
        visible: rect.bottom >= 0 && rect.top <= viewportHeight
      };
    });

    positions.forEach(({ panel, travel, offset, visible }) => {
      panel.style.setProperty('--parallax-overscan', `${travel}px`);
      if (visible || reducedMotion.matches) {
        panel.style.setProperty('--parallax-offset', `${offset.toFixed(2)}px`);
      }
      // Leave the ordinary background intact when motion is disabled.
      panel.classList.toggle('is-parallax-ready', !reducedMotion.matches);
    });
  }

  function scheduleUpdate() {
    if (!frame) frame = window.requestAnimationFrame(update);
  }

  function onScroll() {
    if (!reducedMotion.matches) scheduleUpdate();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  window.addEventListener('load', scheduleUpdate, { once: true });
  window.addEventListener('pageshow', scheduleUpdate);

  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener('change', scheduleUpdate);
  } else {
    reducedMotion.addListener(scheduleUpdate);
  }

  // Respond to layout changes caused by loaded media or responsive content.
  if (window.ResizeObserver) {
    const observer = new window.ResizeObserver(scheduleUpdate);
    panels.forEach((panel) => observer.observe(panel));
  }

  update();
})();
