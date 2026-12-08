(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.primary-navigation');

  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Open navigation' : 'Close navigation');
      navigation.classList.toggle('is-open', !isOpen);
    });

    navigation.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation');
        navigation.classList.remove('is-open');
      }
    });
  }

  const video = document.getElementById('hero-video');
  const videoFallback = document.getElementById('video-fallback');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  if (video) {
    const showFallback = () => {
      video.hidden = true;
      if (videoFallback) videoFallback.hidden = false;
    };

    if (reducedMotion.matches) {
      video.pause();
      video.hidden = true;
    } else {
      video.play().catch(showFallback);
      video.addEventListener('error', showFallback, { once: true });
    }
  }

  document.querySelectorAll('.signature-carousel').forEach((carousel) => {
    const rail = carousel.querySelector('.signature-grid');
    const slides = carousel.querySelectorAll('.signature-card');
    const previous = carousel.querySelector('[data-carousel-prev]');
    const next = carousel.querySelector('[data-carousel-next]');

    if (!rail || !slides.length || !previous || !next) return;

    const updateControls = () => {
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      previous.disabled = rail.scrollLeft <= 1;
      next.disabled = rail.scrollLeft >= maxScroll - 1;
    };

    const move = (direction) => {
      const gap = parseFloat(window.getComputedStyle(rail).columnGap) || 0;
      const distance = slides[0].getBoundingClientRect().width + gap;
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      rail.scrollBy({ left: direction * distance, behavior: reduceMotion ? 'auto' : 'smooth' });
    };

    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    rail.addEventListener('scroll', updateControls, { passive: true });
    window.addEventListener('resize', updateControls, { passive: true });
    updateControls();
  });
})();
