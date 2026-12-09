AOS.init({
    easing: 'ease-out-back',
    duration: 1000
  });

  let aosRaf;
  const refreshAOS = () => {
    cancelAnimationFrame(aosRaf);
    aosRaf = requestAnimationFrame(() => AOS.refresh());
  };

  const aosObserver = new MutationObserver(refreshAOS);
  aosObserver.observe(document.body, {
    childList: true,
    subtree: true
  });
  window.addEventListener('resize', refreshAOS);
