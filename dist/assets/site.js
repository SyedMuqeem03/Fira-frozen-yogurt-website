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

  const reviewSection = document.querySelector('.google-reviews-section');
  if (reviewSection) loadGoogleReviews(reviewSection);

  async function loadGoogleReviews(section) {
    const status = section.querySelector('[data-google-review-status]');
    const summary = section.querySelector('[data-google-review-summary]');
    const cards = section.querySelector('[data-google-review-cards]');
    const mapsLink = section.querySelector('[data-google-maps-link]');
    const apiKey = window.FIRA_GOOGLE_MAPS_API_KEY;
    const fallbackMessage = 'Google reviews will appear here once Google Places is connected. You can read all reviews on Google Maps.';

    if (!apiKey || apiKey === 'YOUR_GOOGLE_MAPS_API_KEY') {
      status.textContent = fallbackMessage;
      return;
    }

    try {
      await loadGoogleMapsScript(apiKey);
      const { Place } = await google.maps.importLibrary('places');
      const { places } = await Place.searchByText({
        textQuery: 'Fira Greek Frozen Yogurt, 294 Bedford Avenue, Brooklyn, NY 11249',
        fields: ['id'],
        maxResultCount: 1,
        region: 'us'
      });

      if (!places || !places.length) throw new Error('Fira’s Google listing was not found.');

      const place = places[0];
      await place.fetchFields({
        fields: ['displayName', 'formattedAddress', 'rating', 'userRatingCount', 'reviews', 'googleMapsURI']
      });

      const isFira = /fira greek frozen yogurt/i.test(place.displayName || '');
      const isBedfordAddress = /294\s+bedford/i.test(place.formattedAddress || '');
      if (!isFira || !isBedfordAddress) throw new Error('The Google listing did not match Fira’s address.');

      if (place.googleMapsURI) mapsLink.href = place.googleMapsURI;
      if (Number.isFinite(place.rating)) {
        const count = Number.isFinite(place.userRatingCount)
          ? ` · ${new Intl.NumberFormat('en-US').format(place.userRatingCount)} reviews`
          : '';
        summary.textContent = `${place.rating.toFixed(1)} ★ on Google${count}`;
        summary.hidden = false;
      }

      const reviews = Array.isArray(place.reviews)
        ? place.reviews.filter((review) => Boolean(
          (review.text || review.originalText)
          && review.googleMapsURI
          && review.authorAttribution?.displayName
        ))
        : [];
      if (!reviews.length) {
        status.textContent = 'No Google review text is available right now. You can still read all reviews on Google Maps.';
        return;
      }

      reviews.forEach((review, index) => cards.append(createGoogleReviewCard(review, index)));
      status.textContent = `Showing ${reviews.length} Google ${reviews.length === 1 ? 'review' : 'reviews'}.`;

      if (Array.isArray(place.attributions) && place.attributions.length) {
        const source = section.querySelector('.google-review-source');
        place.attributions.forEach((attribution) => {
          if (!attribution.provider) return;
          const item = document.createElement('span');
          item.className = 'google-review-provider';
          if (attribution.providerURI) {
            const providerLink = document.createElement('a');
            providerLink.href = attribution.providerURI;
            providerLink.target = '_blank';
            providerLink.rel = 'noopener noreferrer';
            providerLink.textContent = attribution.provider;
            item.append(providerLink);
          } else {
            item.textContent = attribution.provider;
          }
          source.append(item);
        });
      }
    } catch (error) {
      status.textContent = fallbackMessage;
      console.error('Unable to load Fira Google reviews:', error);
    }
  }

  function loadGoogleMapsScript(apiKey) {
    if (window.google?.maps?.importLibrary) return Promise.resolve();
    if (window.firaGoogleMapsPromise) return window.firaGoogleMapsPromise;

    window.firaGoogleMapsPromise = new Promise((resolve, reject) => {
      window.initFiraGoogleMaps = resolve;
      const script = document.createElement('script');
      const query = new URLSearchParams({ key: apiKey, v: 'weekly', loading: 'async', callback: 'initFiraGoogleMaps' });
      script.src = `https://maps.googleapis.com/maps/api/js?${query}`;
      script.async = true;
      script.onerror = () => reject(new Error('Google Maps JavaScript API failed to load.'));
      document.head.append(script);
    });

    return window.firaGoogleMapsPromise;
  }

  function createGoogleReviewCard(review, index) {
    const card = document.createElement('article');
    card.className = 'google-review-card';
    card.style.animationDelay = `${Math.min(index, 4) * 70}ms`;

    if (Number.isFinite(review.rating)) {
      const stars = document.createElement('p');
      stars.className = 'google-review-stars';
      stars.setAttribute('aria-label', `${review.rating} out of 5 stars`);
      stars.textContent = `${'★'.repeat(Math.max(0, Math.min(5, Math.round(review.rating))))}${'☆'.repeat(Math.max(0, 5 - Math.round(review.rating)))}`;
      card.append(stars);
    }

    const text = document.createElement('p');
    text.className = 'google-review-text';
    text.textContent = review.text || review.originalText || '';
    card.append(text);

    if (review.googleMapsURI) {
      const reviewSource = document.createElement('a');
      reviewSource.className = 'google-review-source-link';
      reviewSource.href = review.googleMapsURI;
      reviewSource.target = '_blank';
      reviewSource.rel = 'noopener noreferrer';
      reviewSource.textContent = 'View this review on Google Maps';
      card.append(reviewSource);
    }

    const author = review.authorAttribution || {};
    const byline = document.createElement('div');
    byline.className = 'google-review-author';
    if (author.photoURI) {
      const photo = document.createElement('img');
      photo.src = author.photoURI;
      photo.alt = '';
      photo.loading = 'lazy';
      byline.append(photo);
    }

    const authorDetails = document.createElement('div');
    const authorName = author.displayName || 'Google reviewer';
    if (author.uri) {
      const authorLink = document.createElement('a');
      authorLink.className = 'google-review-author-name';
      authorLink.href = author.uri;
      authorLink.target = '_blank';
      authorLink.rel = 'noopener noreferrer';
      authorLink.textContent = authorName;
      authorDetails.append(authorLink);
    } else {
      const authorLabel = document.createElement('span');
      authorLabel.className = 'google-review-author-name';
      authorLabel.textContent = authorName;
      authorDetails.append(authorLabel);
    }

    if (review.relativePublishTimeDescription) {
      const date = document.createElement('span');
      date.className = 'google-review-date';
      date.textContent = review.relativePublishTimeDescription;
      authorDetails.append(date);
    }
    byline.append(authorDetails);
    card.append(byline);
    return card;
  }
})();
