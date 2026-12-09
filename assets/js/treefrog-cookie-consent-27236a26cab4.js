(() => {
  "use strict";

  const key = "tf_privacy_v1";
  const measurementId = "G-BN98ZFKG34";
  const panel = document.getElementById("tf-cookie");
  if (!panel) return;

  const details = document.getElementById("tf-cookie-details");
  const vimeoCheck = document.getElementById("tf-cookie-vimeo");
  const analyticsCheck = document.getElementById("tf-cookie-analytics");
  const close = panel.querySelector('[data-tf-action="close"]');
  const customise = panel.querySelector('[data-tf-action="customise"]');
  const frameSelector = "iframe[data-tf-vimeo]";
  const carouselSelector = "[data-tf-vimeo-carousel]";
  const pendingAttribute = "data-tf-vimeo-pending";
  const backgroundOptions = {
    background: "1",
    controls: "0",
    playsinline: "1",
    keyboard: "0",
    fullscreen: "0",
    pip: "0",
    dnt: "1",
  };
  const players = new Map();
  const nearbyCarousels = new Set();
  const analyticsHost = location.protocol === "https:" && location.hostname === "treefrogdesign.agency";
  const analyticsDisableKey = "ga-disable-" + measurementId;
  let choice = null;
  let needsChoice = true;
  let analyticsStarted = false;
  let opener = null;
  let videoObserver = null;
  let carouselObserver = null;
  let initialScroll = 0;

  try {
    const raw = document.cookie.split("; ").find((part) => part.startsWith(key + "="));
    if (raw) {
      const parsed = JSON.parse(decodeURIComponent(raw.slice(key.length + 1)));
      if (typeof parsed?.vimeo === "boolean") {
        choice = { vimeo: parsed.vimeo, analytics: parsed.analytics === true };
        needsChoice = typeof parsed.analytics !== "boolean";
      }
    }
  } catch {
    // An invalid or unavailable cookie is treated as a fresh visit.
  }

  function allowsVimeo() {
    return choice?.vimeo === true;
  }

  function syncAnalytics() {
    if (!analyticsHost) return;

    const allowed = choice?.analytics === true;
    window[analyticsDisableKey] = !allowed;
    if (analyticsStarted) {
      window.gtag("consent", "update", { analytics_storage: allowed ? "granted" : "denied" });
      return;
    }
    if (!allowed) return;

    window.dataLayer ||= [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("consent", "default", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.gtag("consent", "update", { analytics_storage: "granted" });
    window.gtag("js", new Date());
    window.gtag("config", measurementId, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + measurementId;
    analyticsStarted = true;
    document.head.append(script);
  }

  function clearAnalyticsCookies() {
    if (!analyticsHost) return;

    for (const name of ["_ga", "_ga_" + measurementId.slice(2)]) {
      const expired = name + "=; Max-Age=0; Path=/; Secure";
      document.cookie = expired;
      document.cookie = expired + "; Domain=" + location.hostname;
    }
  }

  function loadPlayer(frame) {
    const source = players.get(frame);
    if (!allowsVimeo() || !source || frame.hasAttribute("src")) return;

    videoObserver?.unobserve(frame);
    frame.addEventListener("load", () => {
      if (frame.getAttribute("src") === source) frame.removeAttribute(pendingAttribute);
    }, { once: true });
    // Visibility is scheduled here, including for embeds that originally used native lazy loading.
    frame.loading = "eager";
    frame.src = source;
  }

  function schedulePlayer(frame) {
    const carousel = frame.closest(carouselSelector);
    if (!videoObserver || nearbyCarousels.has(carousel)) {
      loadPlayer(frame);
    } else {
      videoObserver.observe(carousel || frame);
    }
  }

  function registerPlayer(frame) {
    if (players.has(frame)) return;

    let url;
    try {
      url = new URL(frame.dataset.tfVimeo);
    } catch {
      return;
    }
    if (url.protocol !== "https:" || url.hostname !== "player.vimeo.com") return;

    for (const [name, value] of Object.entries(backgroundOptions)) {
      url.searchParams.set(name, value);
    }
    frame.setAttribute("allow", "autoplay; fullscreen 'none'; picture-in-picture 'none'");
    frame.removeAttribute("allowfullscreen");
    frame.setAttribute("scrolling", "no");
    frame.setAttribute("aria-hidden", "true");
    frame.tabIndex = -1;
    players.set(frame, url.href);

    // Owl may clone a slide that already had a source. Give the copy its own visibility check.
    frame.removeAttribute("src");
    frame.setAttribute(pendingAttribute, "");
    frame.hidden = false;

    schedulePlayer(frame);
  }

  function observePlayers(rootMargin) {
    videoObserver?.disconnect();
    videoObserver = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting, intersectionRect } of entries) {
        if (!isIntersecting || intersectionRect.width <= 0 || intersectionRect.height <= 0) continue;
        if (target.matches(carouselSelector)) {
          // Warm the carousel as a whole, before its moving slides are visible.
          videoObserver.unobserve(target);
          nearbyCarousels.add(target);
          target.querySelectorAll(frameSelector).forEach(loadPlayer);
        } else {
          loadPlayer(target);
        }
      }
    }, { rootMargin });

    for (const frame of players.keys()) {
      if (!frame.hasAttribute("src")) schedulePlayer(frame);
    }
  }

  function warmPlayersOnScroll() {
    if (window.scrollY === initialScroll) return;
    window.removeEventListener("scroll", warmPlayersOnScroll);
    observePlayers("500px 0px");
  }

  function watchCarouselCopies() {
    if (!window.MutationObserver) return;
    carouselObserver = new MutationObserver((records) => {
      for (const { addedNodes } of records) {
        for (const node of addedNodes) {
          if (!(node instanceof Element) || !node.isConnected) continue;
          if (node.matches(frameSelector)) registerPlayer(node);
          node.querySelectorAll(frameSelector).forEach(registerPlayer);
        }
      }

      for (const frame of players.keys()) {
        if (!frame.isConnected) {
          videoObserver?.unobserve(frame);
          players.delete(frame);
        }
      }
    });
    for (const carousel of document.querySelectorAll(".owl-carousel")) {
      if (carousel.querySelector(frameSelector)) {
        carouselObserver.observe(carousel, { childList: true, subtree: true });
      }
    }
  }

  function sync() {
    const allowed = allowsVimeo();
    if (allowed) {
      if (!videoObserver && "IntersectionObserver" in window) {
        // Start the visible video on a fresh visit. Warm nearby panels once scrolling begins.
        observePlayers("0px");
        initialScroll = window.scrollY;
        window.addEventListener("scroll", warmPlayersOnScroll, { passive: true });
      }
      document.querySelectorAll(frameSelector).forEach(registerPlayer);
      if (!carouselObserver) watchCarouselCopies();
    } else {
      window.removeEventListener("scroll", warmPlayersOnScroll);
      videoObserver?.disconnect();
      carouselObserver?.disconnect();
      videoObserver = null;
      carouselObserver = null;
      players.clear();
      nearbyCarousels.clear();
      for (const frame of document.querySelectorAll(frameSelector)) {
        frame.hidden = true;
        frame.removeAttribute("src");
        frame.removeAttribute(pendingAttribute);
      }
    }

    for (const placeholder of document.querySelectorAll("[data-tf-vimeo-placeholder]")) {
      placeholder.hidden = allowed;
    }
  }

  function expand(value) {
    details.hidden = !value;
    customise.setAttribute("aria-expanded", String(value));
    close.hidden = !value;
  }

  function show(expanded, trigger) {
    opener = trigger || null;
    vimeoCheck.checked = allowsVimeo();
    analyticsCheck.checked = choice?.analytics === true;
    expand(expanded);
    panel.hidden = false;
    if (trigger) {
      const heading = panel.querySelector("h2");
      heading.setAttribute("tabindex", "-1");
      heading.focus();
    }
  }

  function hide() {
    panel.hidden = true;
    if (opener?.isConnected) opener.focus();
    opener = null;
  }

  function save(vimeo, analytics) {
    choice = { vimeo, analytics };
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = key + "=" + encodeURIComponent(JSON.stringify(choice))
      + "; Max-Age=15552000; Path=/; SameSite=Lax" + secure;
    syncAnalytics();
    if (!analytics) clearAnalyticsCookies();
    sync();
    hide();
    document.dispatchEvent(new CustomEvent("treefrog:consent", { detail: { ...choice } }));
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest('[data-tf-cookie-settings],a[href="#cookie-settings"]');
    if (trigger) {
      event.preventDefault();
      show(true, trigger);
      return;
    }

    const button = event.target.closest("#tf-cookie [data-tf-action]");
    if (!button) return;
    switch (button.dataset.tfAction) {
      case "accept": save(true, true); break;
      case "reject": save(false, false); break;
      case "save": save(vimeoCheck.checked, analyticsCheck.checked); break;
      case "customise": expand(true); break;
      case "close": hide(); break;
    }
  });

  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !details.hidden) hide();
  });

  syncAnalytics();
  sync();
  if (needsChoice) show(false);
  window.TreefrogConsent = { allowsVimeo, refresh: sync };
})();
