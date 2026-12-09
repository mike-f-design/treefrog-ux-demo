(() => {
  'use strict';

  const hero = document.querySelector('.hero-animated-copy');
  if (!hero) return;

  const lines = Array.from(hero.querySelectorAll('.hero-copy-line'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reducedMotion) return;

  const visibleLines = lines.filter((line) => window.getComputedStyle(line).display !== 'none');
  if (!visibleLines.length) return;

  const strapline = hero.parentElement.querySelector('.home-hero__strapline');
  const straplineSteps = [];

  if (strapline) {
    // Reveal characters in place so wrapping and the orange words stay intact.
    // Keep the complete sentence available to assistive technology while typing.
    strapline.setAttribute('aria-label', strapline.textContent.replace(/\s+/g, ' ').trim());
    Array.from(strapline.children).forEach((line) => {
      line.setAttribute('aria-hidden', 'true');
      const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);

      const characters = [];
      textNodes.forEach((node) => {
        const fragment = document.createDocumentFragment();
        for (const character of node.textContent) {
          const span = document.createElement('span');
          span.textContent = character;
          span.style.visibility = 'hidden';
          fragment.appendChild(span);
          characters.push(span);
        }
        node.replaceWith(fragment);
      });
      straplineSteps.push(characters);
    });
  }

  hero.classList.add('is-animating');

  lines.forEach((line) => {
    const typed = line.querySelector('.hero-copy-typed');
    const ending = line.querySelector('.hero-copy-ending');

    if (!visibleLines.includes(line)) {
      typed.classList.add('is-complete');
      ending.classList.add('is-visible');
      return;
    }

    typed.textContent = '';
  });

  const wait = (milliseconds) => new Promise((resolve) => window.setTimeout(resolve, milliseconds));

  async function typeLine(line) {
    const typed = line.querySelector('.hero-copy-typed');
    const ending = line.querySelector('.hero-copy-ending');
    const text = typed.dataset.text || '';

    for (const character of text) {
      typed.textContent += character;
      await wait(80);
    }

    typed.classList.add('is-complete');
    ending.classList.add('is-visible');
    // Let the ending's deliberate slide settle before typing the next line.
    await wait(850);
  }

  (async () => {
    await wait(220);

    for (const line of visibleLines) {
      await typeLine(line);
    }

    // Keep the animation layout in place after completion. Removing
    // `is-animating` also removes the caret's reserved width and changes the
    // endings from inline-block to inline, which makes every ending jump.
    hero.classList.add('is-finished');

    for (const characters of straplineSteps) {
      for (const character of characters) {
        character.style.visibility = '';
        await wait(80);
      }
      await wait(850);
    }
  })();
})();
