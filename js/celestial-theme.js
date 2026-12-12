// ===== STARVIA Celestial Theme v3 — Phase 1 Sync Helper =====
// Keeps body[data-mode] synced with active mode (#mn0/#mn1/#mn2),
// syncs topbar font-mode pills with body.senior/normal,
// and drives subtle pointer-light sheen on desktop cards.
(function () {
  'use strict';

  var MODE_MAP = { mn0: 'self', mn1: 'love', mn2: 'ausp' };

  function syncBodyMode() {
    if (typeof document === 'undefined' || !document.body) return;
    var active = 'self';
    ['mn0', 'mn1', 'mn2'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.classList.contains('on')) {
        active = MODE_MAP[id];
      }
    });
    document.body.setAttribute('data-mode', active);
  }

  function syncFontPills() {
    if (typeof document === 'undefined' || !document.body) return;
    var isSenior = document.body.classList.contains('senior');
    var pills = document.querySelectorAll('.sv3-mode-pill[data-font-mode]');
    pills.forEach(function (btn) {
      var m = btn.getAttribute('data-font-mode');
      var active = isSenior ? m === 'senior' : m === 'normal';
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function initPointerGlow() {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    var selector = '.member-hub, .form-card, .promo-pack, .value-card, .sp-heritage';
    document.addEventListener('pointermove', function (e) {
      if (document.body.classList.contains('senior')) return;
      var card = e.target && e.target.closest ? e.target.closest(selector) : null;
      if (!card) return;
      var rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', Math.round(e.clientX - rect.left) + 'px');
      card.style.setProperty('--my', Math.round(e.clientY - rect.top) + 'px');
    }, { passive: true });
  }

  function init() {
    syncBodyMode();
    syncFontPills();

    ['mn0', 'mn1', 'mn2'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('click', function () {
        setTimeout(syncBodyMode, 0);
      });
      if (typeof MutationObserver !== 'undefined') {
        var obs = new MutationObserver(syncBodyMode);
        obs.observe(el, { attributes: true, attributeFilter: ['class'] });
      }
    });

    if (typeof MutationObserver !== 'undefined' && document.body) {
      var bodyObs = new MutationObserver(syncFontPills);
      bodyObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }

    initPointerGlow();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }
})();
