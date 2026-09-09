/**
 * Native storefront accessibility toolbar (UserWay-equivalent visitor actions).
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'shopify-a11y-prefs';
  const ATTRS = [
    'contrast',
    'smart-contrast',
    'text',
    'spacing',
    'line-height',
    'align',
    'highlight-links',
    'pause-animation',
    'hide-images',
    'font',
    'cursor',
    'tooltips',
    'page-structure',
    'saturation',
    'profile',
  ];

  const DEFAULTS = {
    contrast: '',
    smartContrast: false,
    text: 0,
    spacing: '',
    lineHeight: '',
    align: '',
    highlightLinks: false,
    pauseAnimation: false,
    hideImages: false,
    font: '',
    cursor: '',
    tooltips: false,
    pageStructure: false,
    saturation: '',
    profile: '',
  };

  const PROFILES = {
    motor: { pauseAnimation: true, tooltips: true },
    blind: { highlightLinks: true, tooltips: true, pageStructure: true, text: 1 },
    dyslexia: { font: 'dyslexia', pauseAnimation: true },
    'color-blind': { smartContrast: true, saturation: 'high' },
    cognitive: {
      smartContrast: true,
      text: 1,
      pauseAnimation: true,
      cursor: 'guide',
      tooltips: true,
    },
    adhd: { pauseAnimation: true, cursor: 'mask', saturation: 'low' },
    'visually-impaired': {
      text: 1,
      pauseAnimation: true,
      font: 'legible',
      cursor: 'big',
      tooltips: true,
      saturation: 'high',
    },
    seizure: { pauseAnimation: true, saturation: 'low' },
  };

  const root = document.querySelector('[data-a11y-toolbar]');
  if (!root) return;

  const strings = window.a11yToolbarStrings || {};
  const dialog = root.querySelector('[data-a11y-dialog]');
  const launch = root.querySelector('[data-a11y-open]');
  const closeBtn = root.querySelector('[data-a11y-close]');
  const resetBtn = root.querySelector('[data-a11y-reset]');
  const structurePanel = root.querySelector('[data-a11y-structure]');
  const dictionaryPanel = root.querySelector('[data-a11y-dictionary]');
  const dictionaryInput = root.querySelector('[data-a11y-dictionary-input]');
  const dictionaryResult = root.querySelector('[data-a11y-dictionary-result]');
  const filterStyle = document.getElementById('a11y-filter-style');

  let prefs = loadPrefs();
  let maskEl;
  let guideEl;
  let cursorEl;
  let tooltipEl;

  function loadPrefs() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        const initial = { ...DEFAULTS };
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) initial.pauseAnimation = true;
        return initial;
      }
      return { ...DEFAULTS, ...JSON.parse(stored) };
    } catch (e) {
      return { ...DEFAULTS };
    }
  }

  function savePrefs() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  }

  function cycle(current, values) {
    const index = values.indexOf(current);
    return values[(index + 1) % values.length];
  }

  function loadFonts() {
    if (document.getElementById('a11y-fonts')) return;
    const link = document.createElement('link');
    link.id = 'a11y-fonts';
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Lexend:wght@400;600&display=swap';
    document.head.appendChild(link);
  }

  function clearAttrs() {
    ATTRS.forEach((name) => document.documentElement.removeAttribute('data-a11y-' + name));
  }

  function setBoolAttr(name, on) {
    if (on) document.documentElement.setAttribute('data-a11y-' + name, 'true');
    else document.documentElement.removeAttribute('data-a11y-' + name);
  }

  function setValAttr(name, value) {
    if (value === '' || value === 0 || value == null) {
      document.documentElement.removeAttribute('data-a11y-' + name);
    } else {
      document.documentElement.setAttribute('data-a11y-' + name, String(value));
    }
  }

  function syncPageFilter() {
    const parts = [];
    if (prefs.contrast === 'invert') parts.push('invert(1)', 'hue-rotate(180deg)');
    if (prefs.saturation === 'low') parts.push('saturate(0.45)');
    if (prefs.saturation === 'high') parts.push('saturate(1.85)');
    if (prefs.saturation === 'desaturate') parts.push('grayscale(1)');
    const value = parts.length ? parts.join(' ') : 'none';
    if (filterStyle) {
      filterStyle.textContent =
        value === 'none'
          ? ''
          : 'html.a11y-has-filter body > *:not(.a11y-toolbar-root){filter:' + value + ';}';
    }
    document.documentElement.classList.toggle('a11y-has-filter', value !== 'none');
  }

  function syncHiddenImages() {
    document.querySelectorAll('[data-a11y-img-fallback]').forEach((node) => node.remove());
    if (!prefs.hideImages) return;
    document.querySelectorAll('img, video').forEach((el) => {
      if (el.closest('.a11y-toolbar-root')) return;
      const text = el.getAttribute('alt') || el.getAttribute('aria-label') || '';
      if (!text) return;
      const fallback = document.createElement('span');
      fallback.className = 'a11y-img-fallback';
      fallback.setAttribute('data-a11y-img-fallback', 'true');
      fallback.textContent = text;
      el.insertAdjacentElement('afterend', fallback);
    });
  }

  function ensureLayer(existing, className) {
    if (existing) return existing;
    const el = document.createElement('div');
    el.className = className;
    el.setAttribute('aria-hidden', 'true');
    root.appendChild(el);
    return el;
  }

  function removeLayer(el) {
    el?.remove();
    return null;
  }

  function syncCursorLayers() {
    maskEl = prefs.cursor === 'mask' ? ensureLayer(maskEl, 'a11y-reading-mask') : removeLayer(maskEl);
    guideEl = prefs.cursor === 'guide' ? ensureLayer(guideEl, 'a11y-reading-guide') : removeLayer(guideEl);
    cursorEl = prefs.cursor === 'big' ? ensureLayer(cursorEl, 'a11y-big-cursor') : removeLayer(cursorEl);
    if (prefs.cursor === 'big') document.documentElement.style.cursor = 'none';
    else document.documentElement.style.cursor = '';
  }

  function onPointerMove(event) {
    const y = event.clientY;
    if (maskEl) maskEl.style.top = Math.max(0, y - 45) + 'px';
    if (guideEl) guideEl.style.top = y + 'px';
    if (cursorEl) {
      cursorEl.style.left = event.clientX + 'px';
      cursorEl.style.top = y + 'px';
    }
  }

  function syncTooltips() {
    if (!prefs.tooltips) {
      tooltipEl = removeLayer(tooltipEl);
      return;
    }
    tooltipEl = ensureLayer(tooltipEl, 'a11y-img-tooltip');
    tooltipEl.hidden = true;
  }

  function onMediaHover(event) {
    if (!prefs.tooltips || !tooltipEl) return;
    const media = event.target.closest?.('img, video');
    if (!media || media.closest('.a11y-toolbar-root')) {
      tooltipEl.hidden = true;
      return;
    }
    const text = media.getAttribute('alt') || media.getAttribute('aria-label');
    if (!text) {
      tooltipEl.hidden = true;
      return;
    }
    tooltipEl.textContent = text;
    tooltipEl.hidden = false;
    tooltipEl.style.left = Math.min(event.clientX + 16, window.innerWidth - 280) + 'px';
    tooltipEl.style.top = event.clientY + 16 + 'px';
  }

  function buildStructure() {
    if (!structurePanel) return;
    structurePanel.replaceChildren();
    const heading = document.createElement('p');
    heading.className = 'a11y-toolbar__section-title';
    heading.textContent = strings.page_structure || 'Page structure';
    structurePanel.appendChild(heading);

    const landmarks = document.querySelectorAll('header, nav, main, footer, [role="banner"], [role="navigation"]');
    landmarks.forEach((node, index) => {
      const role = node.getAttribute('role') || node.tagName.toLowerCase();
      addStructureItem(role + ' ' + (index + 1), node);
    });

    document.querySelectorAll('h1, h2, h3, h4, h5, h6').forEach((node) => {
      if (node.closest('.a11y-toolbar-root')) return;
      addStructureItem(node.tagName + ': ' + (node.textContent || '').trim().slice(0, 80), node);
    });
  }

  function addStructureItem(label, target) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (typeof target.focus === 'function') {
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
    structurePanel.appendChild(button);
  }

  function applyPrefs() {
    clearAttrs();
    setValAttr('contrast', prefs.contrast);
    setBoolAttr('smart-contrast', prefs.smartContrast);
    setValAttr('text', prefs.text);
    setValAttr('spacing', prefs.spacing);
    setValAttr('line-height', prefs.lineHeight);
    setValAttr('align', prefs.align);
    setBoolAttr('highlight-links', prefs.highlightLinks);
    setBoolAttr('pause-animation', prefs.pauseAnimation);
    setBoolAttr('hide-images', prefs.hideImages);
    setValAttr('font', prefs.font);
    setValAttr('cursor', prefs.cursor);
    setBoolAttr('tooltips', prefs.tooltips);
    setBoolAttr('page-structure', prefs.pageStructure);
    setValAttr('saturation', prefs.saturation);
    setValAttr('profile', prefs.profile);

    if (prefs.font) loadFonts();
    if (prefs.pauseAnimation) {
      document.querySelectorAll('video').forEach((video) => {
        if (!video.closest('.a11y-toolbar-root')) video.pause();
      });
    }

    syncPageFilter();
    syncHiddenImages();
    syncCursorLayers();
    syncTooltips();

    if (structurePanel) {
      structurePanel.hidden = !prefs.pageStructure;
      if (prefs.pageStructure) buildStructure();
    }

    updateButtons();
    document.dispatchEvent(new CustomEvent('a11y:prefs-changed', { detail: prefs }));
  }

  function stateLabel(key) {
    const map = {
      contrast: { invert: strings.invert, dark: strings.dark, light: strings.light },
      spacing: { light: strings.spacing_light, moderate: strings.spacing_moderate, heavy: strings.spacing_heavy },
      font: { dyslexia: strings.dyslexia, legible: strings.legible },
      cursor: { big: strings.big_cursor, mask: strings.reading_mask, guide: strings.reading_guide },
      saturation: { low: strings.saturation_low, high: strings.saturation_high, desaturate: strings.desaturate },
      align: { left: strings.align_left, center: strings.align_center, right: strings.align_right, justify: strings.align_justify },
    };
    if (key === 'text') return prefs.text ? String(prefs.text) : strings.off || 'Off';
    if (key === 'lineHeight') return prefs.lineHeight ? String(prefs.lineHeight) : strings.off || 'Off';
    const value = prefs[key];
    if (typeof value === 'boolean') return value ? strings.on || 'On' : strings.off || 'Off';
    return (map[key] && map[key][value]) || strings.off || 'Off';
  }

  function updateButtons() {
    root.querySelectorAll('[data-a11y-action]').forEach((button) => {
      const action = button.dataset.a11yAction;
      const profile = button.dataset.a11yProfile;
      let active = false;
      if (profile) active = prefs.profile === profile;
      else if (action === 'smartContrast') active = prefs.smartContrast;
      else if (action === 'highlightLinks') active = prefs.highlightLinks;
      else if (action === 'pauseAnimation') active = prefs.pauseAnimation;
      else if (action === 'hideImages') active = prefs.hideImages;
      else if (action === 'tooltips') active = prefs.tooltips;
      else if (action === 'pageStructure') active = prefs.pageStructure;
      else if (action === 'dictionary') active = dictionaryPanel && !dictionaryPanel.hidden;
      else active = Boolean(prefs[action]);
      button.classList.toggle('is-active', active);
      const state = button.querySelector('[data-a11y-state]');
      if (state && action && action !== 'dictionary' && !profile) state.textContent = stateLabel(action);
    });
  }

  function setProfile(id) {
    if (prefs.profile === id) {
      prefs = { ...DEFAULTS };
    } else {
      prefs = { ...DEFAULTS, ...PROFILES[id], profile: id };
    }
    savePrefs();
    applyPrefs();
  }

  function handleAction(action) {
    switch (action) {
      case 'contrast':
        prefs.contrast = cycle(prefs.contrast, ['', 'invert', 'dark', 'light']);
        break;
      case 'smartContrast':
        prefs.smartContrast = !prefs.smartContrast;
        break;
      case 'highlightLinks':
        prefs.highlightLinks = !prefs.highlightLinks;
        break;
      case 'text':
        prefs.text = cycle(prefs.text, [0, 1, 2, 3, 4]);
        break;
      case 'spacing':
        prefs.spacing = cycle(prefs.spacing, ['', 'light', 'moderate', 'heavy']);
        break;
      case 'pauseAnimation':
        prefs.pauseAnimation = !prefs.pauseAnimation;
        break;
      case 'hideImages':
        prefs.hideImages = !prefs.hideImages;
        break;
      case 'font':
        prefs.font = cycle(prefs.font, ['', 'dyslexia', 'legible']);
        break;
      case 'cursor':
        prefs.cursor = cycle(prefs.cursor, ['', 'big', 'mask', 'guide']);
        break;
      case 'tooltips':
        prefs.tooltips = !prefs.tooltips;
        break;
      case 'pageStructure':
        prefs.pageStructure = !prefs.pageStructure;
        break;
      case 'lineHeight':
        prefs.lineHeight = cycle(prefs.lineHeight, ['', '1', '2', '3']);
        break;
      case 'align':
        prefs.align = cycle(prefs.align, ['', 'left', 'center', 'right', 'justify']);
        break;
      case 'saturation':
        prefs.saturation = cycle(prefs.saturation, ['', 'low', 'high', 'desaturate']);
        break;
      case 'dictionary':
        if (dictionaryPanel) {
          dictionaryPanel.hidden = !dictionaryPanel.hidden;
          if (!dictionaryPanel.hidden) dictionaryInput?.focus();
        }
        updateButtons();
        return;
      default:
        return;
    }
    prefs.profile = '';
    savePrefs();
    applyPrefs();
  }

  async function lookupWord(word) {
    if (!dictionaryResult || !word) return;
    dictionaryResult.textContent = strings.loading || 'Loading...';
    const lang = (document.documentElement.lang || 'en').slice(0, 2);
    const wiki = lang === 'es' ? 'es' : 'en';
    try {
      const response = await fetch(
        'https://' + wiki + '.wiktionary.org/api/rest_v1/page/definition/' + encodeURIComponent(word.toLowerCase())
      );
      if (!response.ok) throw new Error('not found');
      const data = await response.json();
      const firstLang = Object.keys(data)[0];
      const defs = (data[firstLang] || [])
        .slice(0, 2)
        .flatMap((entry) => (entry.definitions || []).slice(0, 2).map((item) => item.definition))
        .filter(Boolean);
      dictionaryResult.textContent = defs.length
        ? defs.map((def) => def.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).join('\n\n')
        : strings.dictionary_empty || 'No definition found.';
    } catch (e) {
      dictionaryResult.textContent = strings.dictionary_empty || 'No definition found.';
    }
  }

  launch?.addEventListener('click', () => {
    if (dialog && !dialog.open) dialog.showModal();
  });
  closeBtn?.addEventListener('click', () => dialog?.close());
  dialog?.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  resetBtn?.addEventListener('click', () => {
    prefs = { ...DEFAULTS };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) prefs.pauseAnimation = true;
    savePrefs();
    if (dictionaryPanel) dictionaryPanel.hidden = true;
    applyPrefs();
  });

  root.addEventListener('click', (event) => {
    const profileBtn = event.target.closest('[data-a11y-profile]');
    if (profileBtn) {
      setProfile(profileBtn.dataset.a11yProfile);
      return;
    }
    const actionBtn = event.target.closest('[data-a11y-action]');
    if (actionBtn) handleAction(actionBtn.dataset.a11yAction);
  });

  root.querySelector('[data-a11y-dictionary-lookup]')?.addEventListener('click', () => {
    lookupWord((dictionaryInput?.value || '').trim());
  });

  dictionaryInput?.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      lookupWord(dictionaryInput.value.trim());
    }
  });

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'm') {
      event.preventDefault();
      if (dictionaryPanel) dictionaryPanel.hidden = false;
      const selected = window.getSelection?.()?.toString().trim();
      if (selected && dictionaryInput) dictionaryInput.value = selected;
      if (dialog && !dialog.open) dialog.showModal();
      lookupWord((selected || dictionaryInput?.value || '').trim());
    }
  });

  document.addEventListener('mousemove', onPointerMove);
  document.addEventListener('mouseover', onMediaHover);
  document.addEventListener('focusin', onMediaHover);

  applyPrefs();
})();
