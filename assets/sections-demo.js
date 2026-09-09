/**
 * Sections Demo — shared portfolio JavaScript
 */
(function () {
  'use strict';

  /* Bilingual helper: reads data-en / data-es from element based on html lang */
  function localizedText(el) {
    const lang = document.documentElement.lang?.slice(0, 2) || 'en';
    const key = lang === 'es' ? 'es' : 'en';
    return el.dataset[key] || el.dataset.en || '';
  }

  /* Catalog filters */
  function initCatalogFilters(root = document) {
    root.querySelectorAll('[data-catalog-filters]').forEach((container) => {
      if (container.dataset.catalogFiltersInit === 'true') return;

      const section = container.closest('.section-catalog');
      if (!section) return;

      container.dataset.catalogFiltersInit = 'true';

      container.addEventListener('click', (event) => {
        const btn = event.target.closest('[data-filter]');
        if (!btn || !container.contains(btn)) return;

        const filter = (btn.dataset.filter || 'all').trim().toLowerCase();
        container.querySelectorAll('[data-filter]').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        section.querySelectorAll('.section-catalog__card[data-tags]').forEach((card) => {
          if (filter === 'all') {
            card.hidden = false;
            card.classList.remove('is-filtered-out');
            return;
          }

          const tags = (card.dataset.tags || '')
            .split(',')
            .map((tag) => tag.trim().toLowerCase())
            .filter(Boolean);

          const visible = tags.includes(filter);
          card.hidden = !visible;
          card.classList.toggle('is-filtered-out', !visible);
        });
      });
    });
  }

  initCatalogFilters();
  document.addEventListener('shopify:section:load', (event) => {
    initCatalogFilters(event.target);
  });

  function animationsPaused() {
    return (
      document.documentElement.getAttribute('data-a11y-pause-animation') === 'true' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function pauseMedia(root = document) {
    root.querySelectorAll('video').forEach((video) => {
      video.pause();
      video.removeAttribute('autoplay');
    });
  }

  /* Carousel navigation */
  document.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const track = carousel.querySelector('[data-carousel-track]');
    const prev = carousel.querySelector('[data-carousel-prev]');
    const next = carousel.querySelector('[data-carousel-next]');
    if (!track) return;

    const scrollAmount = () => track.clientWidth * 0.8;
    let timer;

    prev?.addEventListener('click', () => {
      track.scrollBy({ left: -scrollAmount(), behavior: animationsPaused() ? 'auto' : 'smooth' });
    });

    next?.addEventListener('click', () => {
      track.scrollBy({ left: scrollAmount(), behavior: animationsPaused() ? 'auto' : 'smooth' });
    });

    function startAutoplay() {
      stopAutoplay();
      if (carousel.dataset.autoplay !== 'true' || animationsPaused()) return;
      timer = setInterval(() => {
        const behavior = animationsPaused() ? 'auto' : 'smooth';
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 10) {
          track.scrollTo({ left: 0, behavior });
        } else {
          track.scrollBy({ left: scrollAmount(), behavior });
        }
      }, 5000);
    }

    function stopAutoplay() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    carousel.addEventListener('mouseenter', stopAutoplay);
    carousel.addEventListener('mouseleave', startAutoplay);
    carousel.addEventListener('focusin', stopAutoplay);
    carousel.addEventListener('focusout', startAutoplay);
    document.addEventListener('a11y:prefs-changed', startAutoplay);
    startAutoplay();
  });

  /* Shoppable lookbook hotspots */
  document.querySelectorAll('[data-lookbook]').forEach((lookbook) => {
    const hotspots = lookbook.querySelectorAll('[data-hotspot]');
    let openPopup = null;
    let openButton = null;

    function closePopup() {
      if (!openPopup) return;
      openPopup.hidden = true;
      openPopup.classList.remove('is-open');
      openButton?.setAttribute('aria-expanded', 'false');
      openPopup = null;
      openButton = null;
    }

    hotspots.forEach((hotspot) => {
      hotspot.addEventListener('click', (e) => {
        e.stopPropagation();
        const popup = hotspot.parentElement?.querySelector('[data-hotspot-popup]');
        if (!popup) return;
        if (openPopup === popup) {
          closePopup();
          return;
        }
        closePopup();
        popup.hidden = false;
        popup.classList.add('is-open');
        hotspot.setAttribute('aria-expanded', 'true');
        openPopup = popup;
        openButton = hotspot;
      });
    });

    lookbook.querySelectorAll('[data-hotspot-popup]').forEach((popup) => {
      popup.addEventListener('click', (event) => event.stopPropagation());
    });

    document.addEventListener('click', closePopup);
    lookbook.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closePopup();
    });
  });

  /* FAQ accordion */
  document.querySelectorAll('[data-faq]').forEach((faq) => {
    faq.querySelectorAll('[data-faq-trigger]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('[data-faq-item]');
        const answer = item.querySelector('.demo-faq__answer');
        const expanded = item.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', expanded);
        if (answer) answer.hidden = !expanded;
      });
    });
  });

  /* Countdown timer */
  document.querySelectorAll('[data-countdown]').forEach((el) => {
    const endDate = new Date(el.dataset.end).getTime();
    const dismissKey = el.dataset.dismissKey;

    if (dismissKey && sessionStorage.getItem(dismissKey) === '1') {
      el.hidden = true;
      return;
    }

    const daysEl = el.querySelector('[data-unit="days"]');
    const hoursEl = el.querySelector('[data-unit="hours"]');
    const minsEl = el.querySelector('[data-unit="minutes"]');
    const secsEl = el.querySelector('[data-unit="seconds"]');
    let timer;

    function tick() {
      const now = Date.now();
      let diff = Math.max(0, endDate - now);

      const days = Math.floor(diff / 86400000);
      diff -= days * 86400000;
      const hours = Math.floor(diff / 3600000);
      diff -= hours * 3600000;
      const minutes = Math.floor(diff / 60000);
      diff -= minutes * 60000;
      const seconds = Math.floor(diff / 1000);

      if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
      if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
      if (minsEl) minsEl.textContent = String(minutes).padStart(2, '0');
      if (secsEl) secsEl.textContent = String(seconds).padStart(2, '0');

      if (endDate - now <= 0 && el.dataset.hideOnEnd === 'true') {
        el.hidden = true;
        stop();
      }
    }

    function start() {
      stop();
      tick();
      if (animationsPaused()) return;
      timer = setInterval(tick, 1000);
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    start();
    document.addEventListener('a11y:prefs-changed', start);

    el.querySelector('[data-countdown-dismiss]')?.addEventListener('click', () => {
      if (dismissKey) sessionStorage.setItem(dismissKey, '1');
      el.hidden = true;
      stop();
    });
  });

  /* Sticky add-to-cart bar */
  document.querySelectorAll('[data-sticky-atc]').forEach((bar) => {
    const targetSelector = bar.dataset.target || '.product__info-container';
    const target = document.querySelector(targetSelector);
    const buyButtons = document.querySelector('.product-form__buttons');
    if (!target) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        bar.classList.toggle('is-visible', !entry.isIntersecting);
      },
      { threshold: 0, rootMargin: '-80px 0px 0px 0px' }
    );

    observer.observe(target);

    bar.querySelector('[data-sticky-atc-button]')?.addEventListener('click', () => {
      buyButtons?.querySelector('button[type="submit"]')?.click();
    });
  });

  /* Testimonials autoplay */
  document.querySelectorAll('[data-testimonials]').forEach((section) => {
    const track = section.querySelector('[data-testimonials-track]');
    if (!track) return;
    let timer;

    function start() {
      stop();
      if (section.dataset.autoplay !== 'true' || animationsPaused()) return;
      timer = setInterval(() => {
        const amount = track.clientWidth * 0.5;
        const behavior = animationsPaused() ? 'auto' : 'smooth';
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 10) {
          track.scrollTo({ left: 0, behavior });
        } else {
          track.scrollBy({ left: amount, behavior });
        }
      }, 6000);
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    section.addEventListener('mouseenter', stop);
    section.addEventListener('mouseleave', start);
    section.addEventListener('focusin', stop);
    section.addEventListener('focusout', start);
    document.addEventListener('a11y:prefs-changed', start);
    start();
  });

  /* Hero background video pause */
  document.querySelectorAll('[data-hero-video-toggle]').forEach((button) => {
    const hero = button.closest('.demo-hero');
    const video = hero?.querySelector('video');
    if (!video) return;
    const label = button.querySelector('[data-hero-video-label]');
    const pauseLabel = button.dataset.pauseLabel || 'Pause';
    const playLabel = button.dataset.playLabel || 'Play';

    function setPlaying(playing) {
      button.setAttribute('aria-pressed', playing ? 'true' : 'false');
      if (label) label.textContent = playing ? pauseLabel : playLabel;
    }

    if (animationsPaused()) {
      video.pause();
      setPlaying(false);
    }

    button.addEventListener('click', () => {
      if (video.paused) {
        video.play();
        setPlaying(true);
      } else {
        video.pause();
        setPlaying(false);
      }
    });

    document.addEventListener('a11y:prefs-changed', () => {
      if (animationsPaused()) {
        video.pause();
        setPlaying(false);
      }
    });
  });

  document.addEventListener('a11y:prefs-changed', () => {
    if (animationsPaused()) pauseMedia();
  });

  if (animationsPaused()) pauseMedia();
})();
