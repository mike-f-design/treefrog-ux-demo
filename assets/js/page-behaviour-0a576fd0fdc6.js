jQuery(function($) {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function initHeroParallax() {
      ScrollTrigger.getAll().forEach(st => {
        if (st.vars && st.vars.id && st.vars.id.startsWith('hero-parallax-')) st.kill();
      });

      const rawTargets = [];
      const heroCopy = document.getElementById('hero-copy');
      if (heroCopy) rawTargets.push(heroCopy);
      document.querySelectorAll('.parallax-hero').forEach(el => rawTargets.push(el));

      const targets = rawTargets.filter(Boolean);
      if (!targets.length) return;

      targets.forEach((el, i) => {
        const speed = parseFloat(el.getAttribute('data-parallax-speed') || '-0.25');

        const endDistance = () => {
          const h = Math.max(el.offsetHeight, 1);
          const base = window.innerHeight * 0.75;
          return Math.round(Math.max(320, Math.min(900, base + h * 0.8)));
        };

        if (reduce) {
          gsap.to(el, {
            opacity: 0,
            duration: 0.4,
            ease: 'none',
            scrollTrigger: {
              id: `hero-parallax-${i}`,
              trigger: el,
              start: 'top top',
              end: () => `+=${endDistance()}`,
              scrub: true,
              invalidateOnRefresh: true
            }
          });
        } else {
          gsap.to(el, {
            y: () => (window.innerHeight * speed),
            opacity: 0,
            ease: 'none',
            scrollTrigger: {
              id: `hero-parallax-${i}`,
              trigger: el,
              start: 'top top+=10',
              end: () => `+=${endDistance()}`,
              scrub: true,
              invalidateOnRefresh: true
            }
          });
        }
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());
    }

    initHeroParallax();

    let raf;

    function safeReinit() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(initHeroParallax);
    }
    window.addEventListener('resize', safeReinit);
    window.addEventListener('load', safeReinit);
  });
