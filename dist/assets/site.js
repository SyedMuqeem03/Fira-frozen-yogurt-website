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
})();
