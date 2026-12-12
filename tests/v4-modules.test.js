import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

function loadIntoDom(dom, relPath) {
  const source = fs.readFileSync(path.resolve(relPath), 'utf8');
  const context = {
    window: dom.window,
    document: dom.window.document,
    MutationObserver: dom.window.MutationObserver,
    PointerEvent: dom.window.PointerEvent,
    requestAnimationFrame: (fn) => setTimeout(fn, 0),
    setTimeout,
    clearTimeout,
    Date,
    Math,
    parseInt,
    isNaN,
    Array,
    Object,
    String,
    WeakMap,
  };
  vm.createContext(context);
  vm.runInContext(source, context, { filename: relPath });
  if (dom.window.document.readyState === 'loading') {
    dom.window.document.dispatchEvent(new dom.window.Event('DOMContentLoaded'));
  }
  return context.window;
}

describe('V4 Zodiac Astrolabe Wheel (js/v4-zodiac-wheel.js)', () => {
  function createHeroDom(bodyClass = 'normal') {
    return new JSDOM(
      `<!doctype html><html lang="th"><body class="${bodyClass}">
        <header class="brand-slim">
          <div class="sv3-orbit"></div>
          <a class="hd-tag" href="#fc0">✦ ค้นพบตัวเองผ่านดวงดาว ✦</a>
          <h1 class="brand-slim-logo">STARVIA</h1>
          <p class="brand-promise">ดาวไม่ได้ตัดสินชีวิตคุณ</p>
          <div class="hero-actions"><a class="hero-primary" href="#fc0">เริ่มดูดวงฟรี</a></div>
        </header>
      </body></html>`,
      { url: 'http://localhost' }
    );
  }

  it('mounts interactive 12-zodiac astrolabe wheel inside header.brand-slim', () => {
    const dom = createHeroDom('normal');
    const win = loadIntoDom(dom, 'js/v4-zodiac-wheel.js');
    const doc = dom.window.document;

    expect(win.V4ZodiacWheel).toBeTruthy();
    expect(win.V4ZodiacWheel.SIGNS).toHaveLength(12);

    const header = doc.querySelector('header.brand-slim');
    expect(header.classList.contains('v4-hero-split')).toBe(true);
    expect(header.querySelector('.v4-hero-editorial h1.brand-slim-logo')).toBeTruthy();
    expect(header.querySelector('.v4-hero-observatory .v4-wheel-svg')).toBeTruthy();

    const nodes = header.querySelectorAll('.v4-znode');
    expect(nodes).toHaveLength(12);
    expect(nodes[0].querySelector('.v4-znode-name').textContent).toBe('เมษ');
    expect(nodes[11].querySelector('.v4-znode-name').textContent).toBe('มีน');
  });

  it('detects Thai solar zodiac sign accurately and handles sign selection', () => {
    const dom = createHeroDom('normal');
    const win = loadIntoDom(dom, 'js/v4-zodiac-wheel.js');
    const doc = dom.window.document;

    // June 15 -> Gemini (index 2), Jan 20 -> Capricorn (index 9)
    expect(win.V4ZodiacWheel.getCurrentSunSignIndex(new Date(2026, 5, 15))).toBe(2);
    expect(win.V4ZodiacWheel.getCurrentSunSignIndex(new Date(2026, 0, 20))).toBe(9);

    const nodes = doc.querySelectorAll('.v4-znode');
    // Pick a non-current sign (toggle between 0 and 6 to ensure different from today)
    const targetIdx = nodes[0].classList.contains('is-sun') ? 6 : 0;
    nodes[targetIdx].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));

    expect(nodes[targetIdx].classList.contains('is-active')).toBe(true);
    expect(nodes[targetIdx].getAttribute('aria-pressed')).toBe('true');
    expect(doc.querySelector('.v4-core-title').textContent).toBe(win.V4ZodiacWheel.SIGNS[targetIdx].full);
    expect(doc.querySelector('.v4-whisper-text').textContent).toContain(win.V4ZodiacWheel.SIGNS[targetIdx].whisper);

    const resetBtn = doc.querySelector('.v4-whisper-reset');
    expect(resetBtn.hidden).toBe(false);
    resetBtn.click();
    expect(resetBtn.hidden).toBe(true);
  });

  it('stays safe and skips hover switching in body.senior mode', () => {
    const dom = createHeroDom('senior');
    const win = loadIntoDom(dom, 'js/v4-zodiac-wheel.js');
    const doc = dom.window.document;

    const nodes = doc.querySelectorAll('.v4-znode');
    expect(nodes).toHaveLength(12);

    const sunIdx = win.V4ZodiacWheel.getCurrentSunSignIndex(new Date());
    const otherIdx = (sunIdx + 3) % 12;
    nodes[otherIdx].dispatchEvent(new dom.window.MouseEvent('mouseenter', { bubbles: false }));

    // Hover should not auto-switch while in senior mode
    expect(nodes[sunIdx].classList.contains('is-active')).toBe(true);
    expect(nodes[otherIdx].classList.contains('is-active')).toBe(false);
  });
});

describe('V4 3D Coverflow Swipe Deck (js/v4-swipe-deck.js)', () => {
  function createDeckDom(bodyClass = 'normal') {
    return new JSDOM(
      `<!doctype html><html lang="th"><body class="${bodyClass}">
        <div class="mode on" id="m0">
          <div id="r0" class="cm-menu"></div>
        </div>
        <div id="r1"></div>
        <div id="r2"></div>
      </body></html>`,
      { url: 'http://localhost' }
    );
  }

  function buildSampleMenu(doc) {
    const wrap = doc.createElement('div');
    wrap.className = 'cm-menu-wrap';
    const grid = doc.createElement('div');
    grid.className = 'cm-grid';
    for (let i = 0; i < 4; i++) {
      const card = doc.createElement('button');
      card.type = 'button';
      card.className = 'cm-card';
      card.textContent = `บทที่ ${i + 1}`;
      grid.appendChild(card);
    }
    wrap.appendChild(grid);
    return wrap;
  }

  it('mounts 3D swipe deck and view switcher on .cm-menu-wrap and handles navigation', () => {
    const dom = createDeckDom('normal');
    const win = loadIntoDom(dom, 'js/v4-swipe-deck.js');
    const doc = dom.window.document;

    const r0 = doc.getElementById('r0');
    const wrap = buildSampleMenu(doc);
    r0.appendChild(wrap);
    win.V4SwipeDeck.enhance(wrap);

    expect(wrap.classList.contains('cm-deck-active')).toBe(true);
    expect(wrap.getAttribute('data-v4-view')).toBe('deck');
    expect(wrap.querySelector('.v4-deck-bar')).toBeTruthy();
    expect(wrap.querySelector('.v4-deck-stage')).toBeTruthy();
    expect(wrap.querySelectorAll('.v4-deck-dot')).toHaveLength(4);

    const cards = wrap.querySelectorAll('.cm-card');
    expect(cards[0].classList.contains('v4-is-center')).toBe(true);
    expect(cards[0].style.transform).toContain('translate3d(');
    expect(wrap.querySelector('.v4-cnt-cur').textContent).toBe('1');
    expect(wrap.querySelector('.v4-cnt-tot').textContent).toBe('4');

    // Navigate to next card
    wrap.querySelector('.v4-deck-next').click();
    expect(cards[1].classList.contains('v4-is-center')).toBe(true);
    expect(wrap.querySelector('.v4-cnt-cur').textContent).toBe('2');

    // Toggle to grid view and back to deck view
    const btnGrid = wrap.querySelector('.v4-view-btn[data-v4-view="grid"]');
    const btnDeck = wrap.querySelector('.v4-view-btn[data-v4-view="deck"]');
    btnGrid.click();
    expect(wrap.classList.contains('cm-grid-active')).toBe(true);
    expect(wrap.classList.contains('cm-deck-active')).toBe(false);
    expect(cards[1].style.transform).toBe('');

    btnDeck.click();
    expect(wrap.classList.contains('cm-deck-active')).toBe(true);
    expect(cards[1].style.transform).toContain('translate3d(');
  });

  it('centers side card on click without opening chapter, and opens center card natively', () => {
    const dom = createDeckDom('normal');
    const win = loadIntoDom(dom, 'js/v4-swipe-deck.js');
    const doc = dom.window.document;

    const wrap = buildSampleMenu(doc);
    doc.getElementById('r0').appendChild(wrap);

    const opened = [];
    const cards = wrap.querySelectorAll('.cm-card');
    cards.forEach((card, idx) => {
      card.addEventListener('click', () => opened.push(idx));
    });

    win.V4SwipeDeck.enhance(wrap);

    // Click side card #2 -> centers it, does NOT trigger native open handler
    cards[2].click();
    expect(opened).toEqual([]);
    expect(cards[2].classList.contains('v4-is-center')).toBe(true);

    // Click center card #2 again -> delegates to native handler
    cards[2].click();
    expect(opened).toEqual([2]);
  });

  it('auto-enhances .cm-menu-wrap inserted into #r0 via MutationObserver', async () => {
    const dom = createDeckDom('normal');
    loadIntoDom(dom, 'js/v4-swipe-deck.js');
    const doc = dom.window.document;

    const wrap = buildSampleMenu(doc);
    doc.getElementById('r0').appendChild(wrap);
    await new Promise((r) => setTimeout(r, 10));

    expect(wrap.getAttribute('data-v4-enhanced')).toBe('1');
    expect(wrap.classList.contains('cm-deck-active')).toBe(true);
  });

  it('forces accessible grid mode and clears 3D transforms in body.senior mode', () => {
    const dom = createDeckDom('senior');
    const win = loadIntoDom(dom, 'js/v4-swipe-deck.js');
    const doc = dom.window.document;

    const wrap = buildSampleMenu(doc);
    doc.getElementById('r0').appendChild(wrap);
    win.V4SwipeDeck.enhance(wrap);

    expect(wrap.classList.contains('cm-grid-active')).toBe(true);
    expect(wrap.classList.contains('cm-deck-active')).toBe(false);
    expect(wrap.getAttribute('data-v4-view')).toBe('grid');

    // Even calling setView('deck') in senior mode stays in grid mode safely
    win.V4SwipeDeck.setView(wrap, 'deck');
    expect(wrap.classList.contains('cm-grid-active')).toBe(true);
    expect(wrap.classList.contains('cm-deck-active')).toBe(false);
    wrap.querySelectorAll('.cm-card').forEach((card) => {
      expect(card.style.transform).toBe('');
    });
  });
});
