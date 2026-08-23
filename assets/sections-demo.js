/**
 * Sections Demo — shared portfolio JavaScript
 */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
          b.classList.toggle('is-active', b === btn);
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

  /* Carousel navigation */
  document.querySelectorAll('[data-carousel]').forEach((carousel) => {
    const track = carousel.querySelector('[data-carousel-track]');
    const prev = carousel.querySelector('[data-carousel-prev]');
    const next = carousel.querySelector('[data-carousel-next]');
    if (!track) return;

    const scrollAmount = () => track.clientWidth * 0.8;

    prev?.addEventListener('click', () => {
      track.scrollBy({ left: -scrollAmount(), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    next?.addEventListener('click', () => {
      track.scrollBy({ left: scrollAmount(), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });

    if (carousel.dataset.autoplay === 'true' && !prefersReducedMotion) {
      setInterval(() => {
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 10) {
          track.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          track.scrollBy({ left: scrollAmount(), behavior: 'smooth' });
        }
      }, 5000);
    }
  });

  /* Shoppable lookbook hotspots */
  document.querySelectorAll('[data-lookbook]').forEach((lookbook) => {
    const hotspots = lookbook.querySelectorAll('[data-hotspot]');
    let openPopup = null;

    hotspots.forEach((hotspot) => {
      hotspot.addEventListener('click', (e) => {
        e.stopPropagation();
        const popup = hotspot.querySelector('[data-hotspot-popup]');
        if (openPopup && openPopup !== popup) {
          openPopup.classList.remove('is-open');
        }
        popup?.classList.toggle('is-open');
        openPopup = popup?.classList.contains('is-open') ? popup : null;
      });
    });

    document.addEventListener('click', () => {
      if (openPopup) {
        openPopup.classList.remove('is-open');
        openPopup = null;
      }
    });
  });

  /* FAQ accordion */
  document.querySelectorAll('[data-faq]').forEach((faq) => {
    faq.querySelectorAll('[data-faq-trigger]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const item = trigger.closest('[data-faq-item]');
        const expanded = item.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', expanded);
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
      }
    }

    tick();
    setInterval(tick, 1000);

    el.querySelector('[data-countdown-dismiss]')?.addEventListener('click', () => {
      if (dismissKey) sessionStorage.setItem(dismissKey, '1');
      el.hidden = true;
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
    if (section.dataset.autoplay !== 'true' || prefersReducedMotion) return;
    const track = section.querySelector('[data-testimonials-track]');
    if (!track) return;

    setInterval(() => {
      const amount = track.clientWidth * 0.5;
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 10) {
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        track.scrollBy({ left: amount, behavior: 'smooth' });
      }
    }, 6000);
  });
})();
