(function() {
    var VIDEO_RATIO = 16 / 9;

    function resizeTabletCarouselVideos() {
      var isTablet = window.matchMedia('(min-width: 768px) and (max-width: 1024px)').matches;
      document.querySelectorAll('.owl-carousel-work .skroller-background-colour .background-portal-video__iframe_owl').forEach(function(iframe) {
        if (!isTablet) {
          ['width', 'height', 'min-width', 'min-height'].forEach(function(property) {
            iframe.style.removeProperty(property);
          });
          return;
        }

        var container = iframe.closest('.artwork-container');
        if (!container) return;
        var width = container.clientWidth;
        var height = container.clientHeight;
        if (!width || !height) return;

        // Cover the slide itself, rather than a full viewport-height frame.
        var videoWidth = Math.max(width, height * VIDEO_RATIO);
        iframe.style.minWidth = '0';
        iframe.style.minHeight = '0';
        iframe.style.width = videoWidth + 'px';
        iframe.style.height = (videoWidth / VIDEO_RATIO) + 'px';
      });
    }

    function resizeBackgroundPortalVideos() {
      resizeTabletCarouselVideos();
      var containers = document.querySelectorAll('.background-portal-video');

      containers.forEach(function(container) {
        if (container.classList.contains('video-pair-artwork')) {
          container.querySelectorAll('.video-pair-cell iframe').forEach(function(iframe) {
            iframe.style.width = '100%';
            iframe.style.height = '100%';
          });
          return;
        }

        var iframe = container.querySelector('.background-portal-video__iframe') ||
          container.querySelector('iframe');
        if (!iframe) return;

        var cw = container.offsetWidth;
        var ch = container.offsetHeight;
        if (!cw || !ch) return;

        var containerRatio = cw / ch;

        if (containerRatio > VIDEO_RATIO) {
          iframe.style.width = cw + 'px';
          iframe.style.height = (cw / VIDEO_RATIO) + 'px';
        } else {
          iframe.style.height = ch + 'px';
          iframe.style.width = (ch * VIDEO_RATIO) + 'px';
        }
      });
    }

    window.addEventListener('load', resizeBackgroundPortalVideos);
    window.addEventListener('resize', resizeBackgroundPortalVideos);
    // Owl can finish sizing or clone slides after the initial page setup.
    jQuery(document).on('initialized.owl.carousel refreshed.owl.carousel resized.owl.carousel', '.owl-carousel-work', resizeTabletCarouselVideos);
  })();
;
let scrollMoreTimer = null;
  let scrollMoreHidden = false;

  $('.dot-loader').on('click', function() {

    // If currently visible → fade out immediately
    if (!scrollMoreHidden) {
      $('.scroll-more').stop(true, true).fadeOut(200);
      scrollMoreHidden = true;
      return;
    }

    // If hidden → wait 4s, then fade back in
    clearTimeout(scrollMoreTimer);
    scrollMoreTimer = setTimeout(function() {
      $('.scroll-more').stop(true, true).fadeIn(200);
      scrollMoreHidden = false;
    }, 4000);

  });
;
document.addEventListener('click', function() {
    if (!window.AOS) return;

    setTimeout(function() {
      AOS.refresh();
    }, 300);
  });

  window.addEventListener('resize', function() {
    if (!window.AOS) return;

    AOS.refresh();
  });

  window.addEventListener('load', function() {
    if (!window.AOS) return;

    AOS.refresh();
  });
;
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('.js-bg-swap').forEach(function(block) {
      const images = block.dataset.bgImages
        .split(',')
        .map(function(src) {
          return src.trim();
        })
        .filter(Boolean);

      if (images.length < 2) return;

      const interval = parseInt(block.dataset.bgInterval, 10) || 1000;
      const pauseChance = parseFloat(block.dataset.bgPauseChance) || 0.18;
      const pauseMin = parseInt(block.dataset.bgPauseMin, 10) || 2500;
      const pauseMax = parseInt(block.dataset.bgPauseMax, 10) || 5000;
      const zoomScale = parseFloat(block.dataset.bgZoomScale) || 1.12;
      const zoomTime = parseInt(block.dataset.bgZoomTime, 10) || 3000;
      const logoSlide = (block.dataset.logoSlide || '').trim();
      const logoBackgroundClass = (block.dataset.logoBackgroundClass || '').trim();
      const slideLogo = block.querySelector('.bg-swap-logo');
      const linkItem = block.querySelector('.link-item');
      const arrowThemes = (block.dataset.bgArrowThemes || '')
        .split(',')
        .map(function(theme) {
          return theme.trim().toLowerCase();
        });

      block.style.setProperty('--bg-zoom-scale', zoomScale);
      block.style.setProperty('--bg-zoom-time', zoomTime + 'ms');

      const layerA = document.createElement('div');
      const layerB = document.createElement('div');

      layerA.className = 'bg-swap-layer is-active';
      layerB.className = 'bg-swap-layer';

      block.prepend(layerB);
      block.prepend(layerA);

      const layers = [layerA, layerB];
      let activeLayer = 0;
      let index = 0;

      const pendingImages = new Map();
      let warmed = false;

      // Download the artwork before its section enters view. Keep the original
      // rotation and visibility timers running independently of image delivery.
      function warmArtwork() {
        if (warmed) return;
        warmed = true;

        images.forEach(function(src) {
          if (logoBackgroundClass && src === logoSlide) return;
          const img = new Image();
          img.fetchPriority = 'low';
          img.src = src;
        });

        pendingImages.forEach(function(src, layer) {
          setLayerImage(layer, src);
        });
        pendingImages.clear();
      }

      function setLayerImage(layer, src) {
        if (!warmed) {
          pendingImages.set(layer, src);
          return;
        }

        if (logoBackgroundClass) {
          const isLogoBackground = src === logoSlide;
          layer.classList.toggle(logoBackgroundClass, isLogoBackground);

          if (isLogoBackground) {
            layer.style.backgroundImage = '';
            return;
          }
        }
        const safeSrc = src.replace(/"/g, '\\"');
        layer.style.backgroundImage = 'url("' + safeSrc + '")';
      }

      function updateSlideLogo(src) {
        if (!slideLogo || !logoSlide) return;

        slideLogo.classList.toggle('is-visible', src === logoSlide);
      }

      function updateArrowTheme(slideIndex) {
        if (!linkItem || !arrowThemes.length) return;

        const theme = arrowThemes[slideIndex];

        if (theme !== 'light' && theme !== 'dark') return;

        linkItem.classList.toggle('link-dark', theme === 'dark');
      }

      function randomBetween(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
      }

      function swapImage() {
        const oldLayer = layers[activeLayer];
        const newLayer = layers[1 - activeLayer];

        oldLayer.classList.remove('is-zooming');
        newLayer.classList.remove('is-zooming');

        index = (index + 1) % images.length;
        setLayerImage(newLayer, images[index]);
        updateSlideLogo(images[index]);
        updateArrowTheme(index);

        newLayer.classList.add('is-active');
        oldLayer.classList.remove('is-active');

        activeLayer = 1 - activeLayer;

        const shouldPause = Math.random() < pauseChance;
        const delay = shouldPause ? randomBetween(pauseMin, pauseMax) : interval;

        if (shouldPause) {
          requestAnimationFrame(function() {
            layers[activeLayer].classList.add('is-zooming');
          });
        }

        setTimeout(swapImage, delay);
      }

      setLayerImage(layerA, images[index]);
      updateSlideLogo(images[index]);
      updateArrowTheme(index);

      if ('IntersectionObserver' in window) {
        const warmObserver = new IntersectionObserver(function(entries) {
          if (!entries.some(function(entry) { return entry.isIntersecting; })) return;
          warmObserver.disconnect();
          warmArtwork();
        }, { rootMargin: '1500px 0px' });
        warmObserver.observe(block);
      } else {
        warmArtwork();
      }

      const initialDelay = parseInt(block.dataset.bgInitialDelay, 10) || interval;

      if (block.dataset.bgStartWhenVisible === 'true' && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver(function(entries) {
          if (!entries.some(function(entry) { return entry.isIntersecting; })) return;

          observer.disconnect();
          setTimeout(swapImage, initialDelay);
        }, { threshold: 0.25 });

        observer.observe(block);
      } else {
        setTimeout(swapImage, initialDelay);
      }
    });
  });
;
document.addEventListener('DOMContentLoaded', function() {
    document.querySelectorAll('iframe[data-tf-vimeo]').forEach(function(iframe) {
      const parent = iframe.parentElement;

      if (parent && getComputedStyle(parent).position === 'static') {
        parent.style.position = 'relative';
      }
    });
  });
;
$(document).ready(function() {

    // Select and loop the container element of the elements you want to equalise
    $('.stats').each(function() {

      // Cache the highest
      var highestBox = 0;

      // Select and loop the elements you want to equalise
      $('p', this).each(function() {

        // If this box is higher than the cached highest then store it
        if ($(this).height() > highestBox) {
          highestBox = $(this).height();
        }

      });

      // Set the height of all those children to whichever was highest 
      $('p', this).height(highestBox);

    });

  });
;
document.addEventListener("DOMContentLoaded", function() {
    document.querySelectorAll(".stats.artwork-container").forEach(function(card) {
      const duration = 3 + Math.random() * 3;
      const delay = Math.random() * -duration;

      card.style.setProperty("--stat-loop-duration", duration.toFixed(2) + "s");
      card.style.setProperty("--stat-loop-delay", delay.toFixed(2) + "s");
    });
  });
;
document.addEventListener("DOMContentLoaded", () => {
    const stats = document.querySelectorAll(".top-stat[data-target]");
    const animationDuration = 3000;

    const observer = new IntersectionObserver(
      (entries, observerInstance) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          const stat = entry.target;
          const target = Number(stat.dataset.target);

          // The number counts to this value...
          const displayValue = target;

          // ...but the circle never exceeds 100%
          const circleValue = Math.min(target, 100);
          const remainder = 100 - circleValue;

          const numberElement =
            stat.querySelector(".stat-number");

          const progressCircle =
            stat.querySelector(".stat-progress");

          const remainderCircle =
            stat.querySelector(".stat-remainder");

          /*
           * Solid section:
           * 91% becomes "91 9".
           */
          progressCircle.style.strokeDasharray =
            `${circleValue} ${remainder}`;

          /*
           * Gradient section:
           * Draw the remainder, then rotate its starting
           * position to the end of the solid section.
           */
          remainderCircle.style.strokeDasharray =
            `${remainder} ${circleValue}`;

          remainderCircle.style.strokeDashoffset =
            `${-circleValue}`;

          stat.classList.add("is-visible");

          animateNumber(numberElement, displayValue, animationDuration);

          observerInstance.unobserve(stat);
        });
      }, {
        threshold: 0.4
      }
    );

    stats.forEach((stat) => observer.observe(stat));
  });

  function animateNumber(element, target, duration) {
    const startTime = performance.now();

    function updateNumber(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easedProgress =
        1 - Math.pow(1 - progress, 3);

      const currentValue =
        Math.round(target * easedProgress);

      element.textContent = `${currentValue}%`;

      if (progress < 1) {
        requestAnimationFrame(updateNumber);
      } else {
        element.textContent = `${target}%`;
      }
    }

    requestAnimationFrame(updateNumber);
  }
;
(function() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = document.querySelectorAll(".logo-card");
    if (!cards.length) return;

    cards.forEach(function(card) {
      const logo = card.querySelector(".logo-scroll");
      if (!logo) return;

      const reversed = logo.classList.contains("logo-scroll-reversed");
      function getMaxScale() {
        return parseFloat(getComputedStyle(logo).getPropertyValue('--logo-max-scale')) || 1.1;
      }

      logo.style.transformOrigin = "center center";
      logo.style.transform = "scale(" + (reversed ? getMaxScale() : 0.55) + ")";

      let ticking = false;

      function updateScale() {
        const maxScale = getMaxScale();
        const startScale = reversed ? maxScale : 0.55;
        const endScale = reversed ? 0.55 : maxScale;
        const rect = card.getBoundingClientRect();
        const viewportHeight = window.innerHeight || 1;
        const startPoint = viewportHeight * 0.8;
        const endPoint = viewportHeight * 0.2;
        let progress = 0;

        if (rect.bottom < endPoint) {
          progress = 1;
        } else if (rect.top > startPoint) {
          progress = 0;
        } else {
          progress = 1 - ((rect.top - endPoint) / (startPoint - endPoint));
        }

        progress = Math.min(Math.max(progress, 0), 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const scale = startScale + (endScale - startScale) * eased;
        logo.style.transform = "scale(" + scale.toFixed(3) + ")";
        ticking = false;
      }

      function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(updateScale);
      }

      window.addEventListener("scroll", onScroll, {
        passive: true
      });
      window.addEventListener("resize", onScroll);
      onScroll();
    });
  })();
;
document.addEventListener('DOMContentLoaded', function() {
    const navigationBar = document.querySelector('.navigation-bar');

    if (!navigationBar) return;

    function updateNavigation() {
      navigationBar.classList.toggle('is-scrolled', window.scrollY > 10);
    }

    updateNavigation();
    window.addEventListener('scroll', updateNavigation, {
      passive: true
    });
  });
