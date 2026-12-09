jQuery(function($) {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);

    const els = document.querySelectorAll('.artwork-content .parallax-elt');
    els.forEach((el, i) => {
      const speed = parseFloat(el.getAttribute('data-parallax-speed') || '-0.22');
      const hostSection = el.closest('.section-has-video') || el;

      gsap.to(el, {
        y: () => window.innerHeight * speed,
        ease: 'none',
        scrollTrigger: {
          id: 'logo-parallax-' + i,
          trigger: hostSection,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true
        }
      });
    });

    let raf;

    function safeRefresh() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    }
    window.addEventListener('load', safeRefresh, {
      once: true
    });
    window.addEventListener('resize', safeRefresh);
  });
