jQuery(function($) {
    const $loader = $('.dot-loader');
    const hero = document.getElementById('hero-copy') || document.querySelector('[data-hero]');
    const menu = document.getElementById('menu-copy') || document.querySelector('[data-menu]');
    const overlay = document.querySelector('.video-overlay');

    if (!$loader.length) {
      console.warn('[hero↔menu] .dot-loader not found');
      return;
    }
    if (!hero) {
      console.warn('[hero↔menu] hero not found (id="hero-copy" or [data-hero])');
      return;
    }
    if (!menu) {
      console.warn('[hero↔menu] menu not found (id="menu-copy" or [data-menu])');
      return;
    }

    if (!menu.hasAttribute('hidden')) menu.hidden = true;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const SHUTTER_CLOSED = 'inset(0% 50% 0% 50%)';
    const SHUTTER_OPEN = 'inset(0% 0% 0% 0%)';
    const WEBKIT = !!CSS.supports('-webkit-clip-path', 'inset(0% 0% 0% 0%)');

    function setClip(el, value) {
      el.style.clipPath = value;
      if (WEBKIT) el.style.webkitClipPath = value;
    }

    setClip(hero, SHUTTER_OPEN);
    setClip(menu, SHUTTER_CLOSED);
    gsap.set(menu, {
      opacity: 0,
      y: 24,
      filter: 'blur(8px)'
    });

    const tl = gsap.timeline({
      paused: true,
      defaults: {
        ease: 'power3.out'
      }
    });

    if (reduce) {
      tl.to(hero, {
        opacity: 0,
        duration: 0.25
      }, 0);
    } else {
      tl.to(hero, {
        duration: 0.6,
        onUpdate: function() {
          const p = this.progress();
          const inset = (50 * p).toFixed(2) + '%';
          setClip(hero, `inset(0% ${inset} 0% ${inset})`);
        },
        filter: 'blur(8px)',
        opacity: 0
      }, 0);
    }

    if (overlay) {
      tl.to(overlay, {
        backgroundColor: 'rgba(0,0,0,1)',
        duration: reduce ? 0.25 : 0.8,
        ease: 'power2.out'
      }, 0);
    }

    tl.add(() => {
      hero.hidden = true;
      hero.setAttribute('aria-hidden', 'true');
    }, '>-0.05');
    tl.add(() => {
      menu.hidden = false;
      menu.removeAttribute('aria-hidden');
      setClip(menu, SHUTTER_CLOSED);
    });

    if (reduce) {
      tl.to(menu, {
        opacity: 1,
        duration: 0.25
      }, '>');
    } else {
      tl.to({}, {
        duration: 0.05
      });
      tl.to(menu, {
        duration: 0.65,
        onUpdate: function() {
          const p = this.progress();
          const inset = (50 * (1 - p)).toFixed(2) + '%';
          setClip(menu, `inset(0% ${inset} 0% ${inset})`);
        },
        opacity: 1,
        y: 0,
        filter: 'blur(0px)'
      }, '>-0.02');

      const links = menu.querySelectorAll('a');
      if (links.length) {
        tl.to(links, {
          backgroundSize: '100% 2px',
          duration: 0.5,
          ease: 'power2.out',
          stagger: 0.08
        }, '<0.15');
      }
    }

    const $bottomMenu = $('.bottom-menu');
    if ($bottomMenu.length) {
      gsap.set($bottomMenu, {
        opacity: 0,
        y: 20,
        pointerEvents: 'none'
      });

      function showBottomMenu() {
        gsap.to($bottomMenu, {
          opacity: 1,
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
          pointerEvents: 'auto'
        });
      }

      function hideBottomMenu() {
        gsap.to($bottomMenu, {
          opacity: 0,
          y: 20,
          duration: 0.4,
          ease: 'power2.in',
          pointerEvents: 'none'
        });
      }

      function chainEvent(name, extraFn) {
        const prev = tl.eventCallback(name);
        tl.eventCallback(name, function() {
          if (prev) prev.apply(this, arguments);
          extraFn();
        });
      }

      chainEvent('onComplete', showBottomMenu);
      chainEvent('onReverseComplete', hideBottomMenu);
    }

    function chainEvent(name, extraFn) {
      const prev = tl.eventCallback(name);
      tl.eventCallback(name, function() {
        if (prev) prev.apply(this, arguments);
        extraFn && extraFn();
      });
    }

    chainEvent('onReverseComplete', () => {
      menu.hidden = true;
      menu.setAttribute('aria-hidden', 'true');
      setClip(menu, SHUTTER_CLOSED);
      hero.hidden = false;
      hero.removeAttribute('aria-hidden');
      setClip(hero, SHUTTER_OPEN);
      $loader.attr('aria-expanded', 'false')[0].focus({
        preventScroll: true
      });
    });

    chainEvent('onComplete', () => {
      $loader.attr('aria-expanded', 'true');
      const firstLink = menu.querySelector('a');
      if (firstLink) firstLink.focus({
        preventScroll: true
      });
    });

    chainEvent('onStart', () => {
      if (overlay) gsap.set(overlay, {
        backgroundColor: 'rgba(0,0,0,0.8)'
      });
    });

    $loader.attr({
      role: 'button',
      tabindex: '0',
      'aria-expanded': 'false'
    });

    function toggle() {
      if (tl.progress() === 0 || tl.reversed()) tl.play(0);
      else tl.reverse();
    }

    $loader.on('click', toggle);
    $loader.on('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
