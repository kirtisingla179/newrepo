/**
 * Talk About This — Theme Manager (Light / Dark Mode)
 * Syncs <meta name="color-scheme">, <html> class, localStorage, and OS preference changes.
 */
(function (global) {
  'use strict';

  const TAT = (global.TAT = global.TAT || {});
  const STORAGE_KEY = 'color-scheme';
  const mediaQuery = global.matchMedia ? global.matchMedia('(prefers-color-scheme: dark)') : null;

  function getSystemScheme() {
    return mediaQuery && mediaQuery.matches ? 'dark' : 'light';
  }

  function getStoredScheme() {
    try {
      const val = global.localStorage.getItem(STORAGE_KEY);
      return val === 'light' || val === 'dark' ? val : null;
    } catch (err) {
      return null;
    }
  }

  function getEffectiveScheme() {
    return getStoredScheme() || getSystemScheme();
  }

  function applyScheme(scheme) {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="color-scheme"]');
    const stored = getStoredScheme();

    root.classList.remove('theme-light', 'theme-dark');
    if (stored === 'light') {
      root.classList.add('theme-light');
      if (meta) meta.setAttribute('content', 'light');
    } else if (stored === 'dark') {
      root.classList.add('theme-dark');
      if (meta) meta.setAttribute('content', 'dark');
    } else {
      if (meta) meta.setAttribute('content', 'light dark');
    }

    updateToggleButtons(scheme);
  }

  function updateToggleButtons(effectiveScheme) {
    const isDark = effectiveScheme === 'dark';
    const buttons = document.querySelectorAll('[data-theme-toggle]');
    buttons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
      const labelEl = btn.querySelector('[data-theme-label]');
      if (labelEl) {
        labelEl.textContent = isDark ? 'Light Mode' : 'Dark Mode';
      }
      const sunIcon = btn.querySelector('[data-icon-sun]');
      const moonIcon = btn.querySelector('[data-icon-moon]');
      if (sunIcon && moonIcon) {
        sunIcon.classList.toggle('hidden', !isDark);
        moonIcon.classList.toggle('hidden', isDark);
      }
    });
  }

  function toggleTheme() {
    const current = getEffectiveScheme();
    const next = current === 'dark' ? 'light' : 'dark';
    try {
      global.localStorage.setItem(STORAGE_KEY, next);
    } catch (err) {
      // ignore storage errors
    }
    applyScheme(next);
    return next;
  }

  function initTheme() {
    applyScheme(getEffectiveScheme());

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = toggleTheme();
        if (TAT.UI && typeof TAT.UI.showToast === 'function') {
          TAT.UI.showToast(next === 'dark' ? 'Switched to Dark Mode' : 'Switched to Light Mode');
        }
      });
    });

    if (mediaQuery && typeof mediaQuery.addEventListener === 'function') {
      mediaQuery.addEventListener('change', () => {
        if (!getStoredScheme()) {
          applyScheme(getSystemScheme());
        }
      });
    }
  }

  TAT.Theme = {
    initTheme,
    toggleTheme,
    getEffectiveScheme
  };
})(window);
