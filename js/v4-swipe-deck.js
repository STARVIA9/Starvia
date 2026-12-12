/* ===== STARVIA V4 Breakout Redesign — 3D Coverflow Swipe Deck =====
 * Zero external dependencies. Classic IIFE.
 * Enhances .cm-menu-wrap rendered by js/card-menu.js inside #r0, #r1, #r2
 * into an interactive 3D Coverflow Swipe Deck (auto-disabled in body.senior).
 */
(function () {
  'use strict';

  var ROOT_IDS = ['r0', 'r1', 'r2'];
  var stateMap = typeof WeakMap !== 'undefined' ? new WeakMap() : null;
  var trackedMenus = [];
  var globalListenersBound = false;

  function isSeniorMode() {
    return !!(typeof document !== 'undefined' && document.body && document.body.classList.contains('senior'));
  }

  function prefersReducedMotion() {
    return !!(typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function isMobileViewport() {
    return typeof window !== 'undefined' && window.innerWidth <= 640;
  }

  function getState(menuWrap) {
    if (!menuWrap) return null;
    if (stateMap) return stateMap.get(menuWrap) || null;
    return menuWrap._v4DeckState || null;
  }

  function setState(menuWrap, state) {
    if (stateMap) stateMap.set(menuWrap, state);
    else menuWrap._v4DeckState = state;
    if (trackedMenus.indexOf(menuWrap) === -1) trackedMenus.push(menuWrap);
  }

  function padTwo(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function clearCardStyles(cards) {
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      c.style.transform = '';
      c.style.opacity = '';
      c.style.zIndex = '';
      c.style.pointerEvents = '';
      c.classList.remove('v4-is-center', 'v4-is-near');
      c.removeAttribute('aria-current');
    }
  }

  function layout(state) {
    if (!state || !state.menuWrap || !state.cards.length) return;
    var menuWrap = state.menuWrap;
    var cards = state.cards;
    var active = state.activeIndex;
    var total = cards.length;

    if (active < 0) active = 0;
    if (active >= total) active = total - 1;
    state.activeIndex = active;

    if (state.curEl) state.curEl.textContent = String(active + 1);
    if (state.totEl) state.totEl.textContent = String(total);

    if (state.prevBtn) {
      var atStart = active <= 0;
      state.prevBtn.disabled = atStart;
      state.prevBtn.setAttribute('aria-disabled', atStart ? 'true' : 'false');
    }
    if (state.nextBtn) {
      var atEnd = active >= total - 1;
      state.nextBtn.disabled = atEnd;
      state.nextBtn.setAttribute('aria-disabled', atEnd ? 'true' : 'false');
    }

    if (state.dots) {
      for (var dIdx = 0; dIdx < state.dots.length; dIdx++) {
        var dot = state.dots[dIdx];
        var isCur = dIdx === active;
        dot.classList.toggle('is-active', isCur);
        dot.setAttribute('aria-pressed', isCur ? 'true' : 'false');
      }
    }

    if (isSeniorMode() || !menuWrap.classList.contains('cm-deck-active')) {
      clearCardStyles(cards);
      return;
    }

    var stageW = (state.stage && state.stage.clientWidth) ? state.stage.clientWidth : (isMobileViewport() ? 354 : 860);
    var mobile = isMobileViewport() || stageW < 600;
    var step1 = mobile ? Math.min(168, Math.max(132, stageW * 0.43)) : Math.min(224, Math.max(185, stageW * 0.27));
    var step2 = mobile ? 105 : 152;
    var dragUnit = mobile ? 165 : 220;
    var dragShift = state.dragOffsetPx ? Math.max(-1.15, Math.min(1.15, state.dragOffsetPx / dragUnit)) : 0;
    var reduced = prefersReducedMotion();

    for (var i = 0; i < total; i++) {
      var card = cards[i];
      var offset = (i - active) + dragShift;
      var absD = Math.abs(offset);
      var sign = offset < 0 ? -1 : (offset > 0 ? 1 : 0);

      var tx;
      if (absD <= 1) {
        tx = offset * step1;
      } else {
        tx = sign * (step1 + (absD - 1) * step2);
      }

      var tz = mobile ? (60 - absD * 95) : (76 - absD * 105);
      var scale = Math.max(0.55, 1 - absD * (mobile ? 0.18 : 0.17));
      var rotY = reduced ? 0 : -Math.max(-44, Math.min(44, offset * (mobile ? 24 : 25)));
      var opacity;
      if (absD >= 2.6) opacity = 0;
      else if (absD <= 1) opacity = 1 - absD * 0.24;
      else opacity = Math.max(0, 0.76 - (absD - 1) * 0.34);

      var zIdx = Math.round(40 - absD * 10);
      var isCenter = i === active && Math.abs(dragShift) < 0.35;

      card.style.transform =
        'translate3d(' + tx.toFixed(1) + 'px, 0px, ' + tz.toFixed(1) + 'px) ' +
        'rotateY(' + rotY.toFixed(2) + 'deg) ' +
        'scale(' + scale.toFixed(3) + ')';
      card.style.opacity = opacity.toFixed(2);
      card.style.zIndex = String(zIdx);
      card.style.pointerEvents = absD > 2.25 ? 'none' : 'auto';

      card.classList.toggle('v4-is-center', isCenter);
      card.classList.toggle('v4-is-near', !isCenter && absD <= 1.25);
      card.setAttribute('aria-current', i === active ? 'true' : 'false');
    }
  }

  function applyViewState(state, mode, remember) {
    if (!state || !state.menuWrap) return;
    var menuWrap = state.menuWrap;
    if (remember) state.preferredView = mode;

    var effective = isSeniorMode() ? 'grid' : (mode === 'grid' ? 'grid' : 'deck');
    state.view = effective;

    menuWrap.classList.toggle('cm-deck-active', effective === 'deck');
    menuWrap.classList.toggle('cm-grid-active', effective === 'grid');
    menuWrap.setAttribute('data-v4-view', effective);

    if (state.btnDeck) {
      state.btnDeck.classList.toggle('is-active', effective === 'deck');
      state.btnDeck.setAttribute('aria-pressed', effective === 'deck' ? 'true' : 'false');
    }
    if (state.btnGrid) {
      state.btnGrid.classList.toggle('is-active', effective === 'grid');
      state.btnGrid.setAttribute('aria-pressed', effective === 'grid' ? 'true' : 'false');
    }

    layout(state);
  }

  function setView(menuWrap, mode) {
    if (!menuWrap) return;
    var state = getState(menuWrap) || enhance(menuWrap);
    if (!state) return;
    var target = mode === 'grid' ? 'grid' : 'deck';
    applyViewState(state, target, true);
  }

  function goTo(menuWrap, index) {
    var state = getState(menuWrap);
    if (!state || !state.cards.length) return;
    var clamped = Math.max(0, Math.min(state.cards.length - 1, parseInt(index, 10) || 0));
    state.activeIndex = clamped;
    state.dragOffsetPx = 0;
    layout(state);
  }

  function prev(menuWrap) {
    var state = getState(menuWrap);
    if (!state) return;
    if (state.activeIndex > 0) goTo(menuWrap, state.activeIndex - 1);
  }

  function next(menuWrap) {
    var state = getState(menuWrap);
    if (!state) return;
    if (state.activeIndex < state.cards.length - 1) goTo(menuWrap, state.activeIndex + 1);
  }

  function enhanceBackButtons(root) {
    if (!root) return;
    var backs = root.querySelectorAll('.cm-back');
    var senior = isSeniorMode();
    for (var i = 0; i < backs.length; i++) {
      var btn = backs[i];
      if (!btn.getAttribute('data-v4-orig-text')) {
        btn.setAttribute('data-v4-orig-text', btn.textContent || '← กลับไปหน้าเมนู');
      }
      if (senior) {
        btn.textContent = btn.getAttribute('data-v4-orig-text');
      } else {
        btn.textContent = '← กลับหน้าสำรับไพ่';
      }
    }
  }

  function bindSwipeAndControls(state) {
    var menuWrap = state.menuWrap;
    var stage = state.stage;
    var cards = state.cards;

    state.btnDeck.addEventListener('click', function () {
      setView(menuWrap, 'deck');
    });
    state.btnGrid.addEventListener('click', function () {
      setView(menuWrap, 'grid');
    });

    state.prevBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      prev(menuWrap);
    });
    state.nextBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      next(menuWrap);
    });

    state.dotsWrap.addEventListener('click', function (ev) {
      var dot = ev.target && ev.target.closest ? ev.target.closest('.v4-deck-dot') : null;
      if (!dot) return;
      var idx = parseInt(dot.getAttribute('data-v4-dot'), 10);
      if (!isNaN(idx)) goTo(menuWrap, idx);
    });

    // Intercept clicks in capture phase so side cards center smoothly
    // while center active card clicks bubble directly to card-menu.js
    menuWrap.addEventListener('click', function (ev) {
      if (!menuWrap.classList.contains('cm-deck-active') || isSeniorMode()) return;
      var card = ev.target && ev.target.closest ? ev.target.closest('.cm-card') : null;
      if (!card) return;

      if (state.suppressClick) {
        ev.preventDefault();
        ev.stopPropagation();
        if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        return;
      }

      var idx = cards.indexOf(card);
      if (idx === -1) return;

      if (idx !== state.activeIndex) {
        ev.preventDefault();
        ev.stopPropagation();
        if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        goTo(menuWrap, idx);
      }
    }, true);

    // Drag / swipe (PointerEvents with Touch fallback)
    var pointerId = null;
    var startX = 0;
    var startY = 0;
    var startTime = 0;
    var axis = null;
    var rafId = 0;

    function scheduleDragLayout() {
      if (rafId) return;
      var raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : function (fn) { return setTimeout(fn, 16); };
      rafId = raf(function () {
        rafId = 0;
        layout(state);
      });
    }

    function startDrag(x, y, pid) {
      pointerId = pid;
      startX = x;
      startY = y;
      startTime = Date.now();
      axis = null;
      state.dragOffsetPx = 0;
    }

    function moveDrag(x, y, ev) {
      if (pointerId === null) return;
      var dx = x - startX;
      var dy = y - startY;

      if (!axis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.15) {
          axis = 'y';
          pointerId = null;
          return;
        }
        axis = 'x';
        state.isDragging = true;
        stage.classList.add('is-dragging');
        if (ev && ev.pointerId != null && stage.setPointerCapture) {
          try { stage.setPointerCapture(ev.pointerId); } catch (_) {}
        }
      }

      if (axis === 'x') {
        if (ev && ev.cancelable) ev.preventDefault();
        if ((state.activeIndex === 0 && dx > 0) || (state.activeIndex === cards.length - 1 && dx < 0)) {
          dx = dx * 0.35;
        }
        state.dragOffsetPx = dx;
        scheduleDragLayout();
      }
    }

    function endDrag(ev) {
      if (pointerId === null && !state.isDragging) return;
      var pid = pointerId;
      pointerId = null;
      axis = null;

      if (!state.isDragging) return;
      state.isDragging = false;
      stage.classList.remove('is-dragging');

      if (ev && pid != null && stage.releasePointerCapture) {
        try { stage.releasePointerCapture(pid); } catch (_) {}
      }

      var dx = state.dragOffsetPx;
      state.dragOffsetPx = 0;

      if (Math.abs(dx) > 10) {
        state.suppressClick = true;
        setTimeout(function () { state.suppressClick = false; }, 90);
      }

      var dt = Date.now() - startTime;
      var threshold = dt < 280 ? 28 : 48;
      if (dx < -threshold && state.activeIndex < cards.length - 1) {
        goTo(menuWrap, state.activeIndex + 1);
      } else if (dx > threshold && state.activeIndex > 0) {
        goTo(menuWrap, state.activeIndex - 1);
      } else {
        layout(state);
      }
    }

    if (typeof window !== 'undefined' && window.PointerEvent) {
      stage.addEventListener('pointerdown', function (ev) {
        if (!menuWrap.classList.contains('cm-deck-active') || isSeniorMode()) return;
        if (ev.button !== undefined && ev.button !== 0) return;
        if (ev.target && ev.target.closest && ev.target.closest('.v4-deck-nav')) return;
        startDrag(ev.clientX, ev.clientY, ev.pointerId);
      });
      stage.addEventListener('pointermove', function (ev) {
        if (ev.pointerId !== pointerId) return;
        moveDrag(ev.clientX, ev.clientY, ev);
      }, { passive: false });
      stage.addEventListener('pointerup', endDrag);
      stage.addEventListener('pointercancel', endDrag);
    } else {
      stage.addEventListener('touchstart', function (ev) {
        if (!menuWrap.classList.contains('cm-deck-active') || isSeniorMode()) return;
        if (!ev.touches || !ev.touches.length) return;
        if (ev.target && ev.target.closest && ev.target.closest('.v4-deck-nav')) return;
        startDrag(ev.touches[0].clientX, ev.touches[0].clientY, 'touch');
      }, { passive: true });
      stage.addEventListener('touchmove', function (ev) {
        if (pointerId !== 'touch' || !ev.touches || !ev.touches.length) return;
        moveDrag(ev.touches[0].clientX, ev.touches[0].clientY, ev);
      }, { passive: false });
      stage.addEventListener('touchend', endDrag);
      stage.addEventListener('touchcancel', endDrag);
    }

    // Horizontal trackpad / wheel navigation
    var lastWheel = 0;
    stage.addEventListener('wheel', function (ev) {
      if (!menuWrap.classList.contains('cm-deck-active') || isSeniorMode()) return;
      var horiz = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : (ev.shiftKey ? ev.deltaY : 0);
      if (Math.abs(horiz) < 12) return;
      ev.preventDefault();
      var now = Date.now();
      if (now - lastWheel < 200) return;
      lastWheel = now;
      if (horiz > 0) next(menuWrap);
      else prev(menuWrap);
    }, { passive: false });

    // Local keyboard arrow navigation
    menuWrap.addEventListener('keydown', function (ev) {
      if (!menuWrap.classList.contains('cm-deck-active') || isSeniorMode()) return;
      if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        next(menuWrap);
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        prev(menuWrap);
      } else if (ev.key === 'Home') {
        ev.preventDefault();
        goTo(menuWrap, 0);
      } else if (ev.key === 'End') {
        ev.preventDefault();
        goTo(menuWrap, cards.length - 1);
      }
    });
  }

  function enhance(menuWrap) {
    if (!menuWrap || typeof document === 'undefined') return null;
    var existing = getState(menuWrap);
    if (existing) {
      applyViewState(existing, existing.preferredView || 'deck', false);
      return existing;
    }

    var grid = menuWrap.querySelector('.cm-grid');
    if (!grid) return null;
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.cm-card'));
    if (!cards.length) return null;

    menuWrap.setAttribute('data-v4-enhanced', '1');

    var totalStr = padTwo(cards.length);
    for (var i = 0; i < cards.length; i++) {
      cards[i].setAttribute('data-v4-num', padTwo(i + 1));
      cards[i].setAttribute('data-v4-total', totalStr);
    }

    // View switcher bar
    var bar = document.createElement('div');
    bar.className = 'v4-deck-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'ตัวเลือกมุมมองสำรับไพ่');

    var sw = document.createElement('div');
    sw.className = 'v4-view-switch';
    sw.setAttribute('role', 'group');
    sw.setAttribute('aria-label', 'สลับมุมมอง');

    var btnDeck = document.createElement('button');
    btnDeck.type = 'button';
    btnDeck.className = 'v4-view-btn is-active';
    btnDeck.setAttribute('data-v4-view', 'deck');
    btnDeck.setAttribute('aria-pressed', 'true');
    btnDeck.textContent = '🃏 มุมมองไพ่ 3 มิติ';

    var btnGrid = document.createElement('button');
    btnGrid.type = 'button';
    btnGrid.className = 'v4-view-btn';
    btnGrid.setAttribute('data-v4-view', 'grid');
    btnGrid.setAttribute('aria-pressed', 'false');
    btnGrid.textContent = '▦ มุมมองตาราง';

    sw.appendChild(btnDeck);
    sw.appendChild(btnGrid);

    var counterEl = document.createElement('div');
    counterEl.className = 'v4-deck-counter';
    counterEl.setAttribute('aria-live', 'polite');
    var curEl = document.createElement('span');
    curEl.className = 'v4-cnt-cur';
    curEl.textContent = '1';
    var totEl = document.createElement('span');
    totEl.className = 'v4-cnt-tot';
    totEl.textContent = String(cards.length);
    counterEl.appendChild(document.createTextNode('ใบที่ '));
    counterEl.appendChild(curEl);
    counterEl.appendChild(document.createTextNode(' / '));
    counterEl.appendChild(totEl);

    bar.appendChild(sw);
    bar.appendChild(counterEl);

    // 3D Stage wrapping .cm-grid
    var stage = document.createElement('div');
    stage.className = 'v4-deck-stage';
    stage.setAttribute('tabindex', '0');
    stage.setAttribute('role', 'region');
    stage.setAttribute('aria-roledescription', 'carousel');
    stage.setAttribute('aria-label', 'สำรับไพ่คำทำนาย 3 มิติ');

    grid.parentNode.insertBefore(bar, grid);
    grid.parentNode.insertBefore(stage, grid);
    stage.appendChild(grid);

    var prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'v4-deck-nav v4-deck-prev';
    prevBtn.setAttribute('aria-label', 'ไพ่ใบก่อนหน้า');
    prevBtn.textContent = '‹';

    var nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'v4-deck-nav v4-deck-next';
    nextBtn.setAttribute('aria-label', 'ไพ่ใบถัดไป');
    nextBtn.textContent = '›';

    stage.appendChild(prevBtn);
    stage.appendChild(nextBtn);

    // Progress dots
    var dotsWrap = document.createElement('div');
    dotsWrap.className = 'v4-deck-dots';
    dotsWrap.setAttribute('role', 'group');
    dotsWrap.setAttribute('aria-label', 'เลือกตำแหน่งไพ่');
    var dots = [];
    for (var j = 0; j < cards.length; j++) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'v4-deck-dot' + (j === 0 ? ' is-active' : '');
      dot.setAttribute('data-v4-dot', String(j));
      dot.setAttribute('aria-label', 'ไพ่ใบที่ ' + (j + 1));
      dot.setAttribute('aria-pressed', j === 0 ? 'true' : 'false');
      dotsWrap.appendChild(dot);
      dots.push(dot);
    }

    // Swipe hint
    var hintEl = document.createElement('div');
    hintEl.className = 'v4-deck-hint';
    hintEl.textContent = '← ปัดซ้าย-ขวาเลือกเรื่อง · แตะใบกลางเพื่อเปิดอ่าน →';

    if (stage.nextSibling) {
      menuWrap.insertBefore(dotsWrap, stage.nextSibling);
      menuWrap.insertBefore(hintEl, dotsWrap.nextSibling);
    } else {
      menuWrap.appendChild(dotsWrap);
      menuWrap.appendChild(hintEl);
    }

    var state = {
      menuWrap: menuWrap,
      stage: stage,
      grid: grid,
      cards: cards,
      bar: bar,
      btnDeck: btnDeck,
      btnGrid: btnGrid,
      counterEl: counterEl,
      curEl: curEl,
      totEl: totEl,
      prevBtn: prevBtn,
      nextBtn: nextBtn,
      dotsWrap: dotsWrap,
      dots: dots,
      hintEl: hintEl,
      activeIndex: 0,
      preferredView: 'deck',
      view: isSeniorMode() ? 'grid' : 'deck',
      dragOffsetPx: 0,
      isDragging: false,
      suppressClick: false
    };

    setState(menuWrap, state);
    bindSwipeAndControls(state);
    applyViewState(state, state.preferredView, false);

    return state;
  }

  function scanRoot(root) {
    if (!root) return;
    var menuWrap = root.querySelector('.cm-menu-wrap');
    if (menuWrap) enhance(menuWrap);
    enhanceBackButtons(root);
  }

  function refreshAllMenus() {
    for (var i = 0; i < trackedMenus.length; i++) {
      var menu = trackedMenus[i];
      if (!menu || !menu.isConnected) continue;
      var st = getState(menu);
      if (st) applyViewState(st, st.preferredView || 'deck', false);
    }
    for (var r = 0; r < ROOT_IDS.length; r++) {
      var root = document.getElementById(ROOT_IDS[r]);
      if (root) enhanceBackButtons(root);
    }
  }

  function bindGlobalListeners() {
    if (globalListenersBound || typeof window === 'undefined') return;
    globalListenersBound = true;

    var resizeRaf = 0;
    window.addEventListener('resize', function () {
      if (resizeRaf) return;
      var raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : function (fn) { return setTimeout(fn, 16); };
      resizeRaf = raf(function () {
        resizeRaf = 0;
        for (var i = 0; i < trackedMenus.length; i++) {
          var st = getState(trackedMenus[i]);
          if (st && st.menuWrap.classList.contains('cm-deck-active')) layout(st);
        }
      });
    }, { passive: true });

    // Global keyboard arrow convenience when a deck is visible in active mode
    document.addEventListener('keydown', function (ev) {
      if (isSeniorMode()) return;
      if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (ev.target && ev.target.closest && ev.target.closest('.cm-menu-wrap')) return;

      for (var r = 0; r < ROOT_IDS.length; r++) {
        var root = document.getElementById(ROOT_IDS[r]);
        if (!root || !root.classList.contains('cm-menu')) continue;
        var modeEl = root.closest ? root.closest('.mode') : null;
        if (modeEl && !modeEl.classList.contains('on')) continue;
        var menuWrap = root.querySelector('.cm-menu-wrap.cm-deck-active');
        if (!menuWrap) continue;
        ev.preventDefault();
        if (ev.key === 'ArrowRight') next(menuWrap);
        else prev(menuWrap);
        break;
      }
    });
  }

  function initObservers() {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return;

    ROOT_IDS.forEach(function (id) {
      var root = document.getElementById(id);
      if (!root) return;
      scanRoot(root);

      var obs = new MutationObserver(function (mutations) {
        var shouldScan = false;
        var shouldLayout = false;
        for (var m = 0; m < mutations.length; m++) {
          if (mutations[m].type === 'childList') shouldScan = true;
          else if (mutations[m].type === 'attributes') shouldLayout = true;
        }
        if (shouldScan) scanRoot(root);
        if (shouldLayout && root.classList.contains('cm-menu')) {
          var mw = root.querySelector('.cm-menu-wrap');
          var st = mw ? getState(mw) : null;
          if (st) {
            var raf = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : function (fn) { return setTimeout(fn, 16); };
            raf(function () { layout(st); });
          }
        }
      });
      obs.observe(root, { childList: true, attributes: true, attributeFilter: ['class'] });
    });

    if (document.body) {
      var bodyObs = new MutationObserver(function () {
        refreshAllMenus();
      });
      bodyObs.observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
  }

  function init() {
    bindGlobalListeners();
    initObservers();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  }

  if (typeof window !== 'undefined') {
    window.V4SwipeDeck = {
      enhance: enhance,
      setView: setView,
      goTo: goTo,
      next: next,
      prev: prev
    };
  }
})();
