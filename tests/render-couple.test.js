import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

function loadContext(dom, overrides = {}) {
  const contentSource = fs.readFileSync(path.resolve('data/thai-astrology-content.js'), 'utf8');
  const helperSource = fs.readFileSync(path.resolve('js/reading-helpers.js'), 'utf8');
  const rendererSources = [
    'js/renderer-shared.js',
    'js/renderer-individual.js',
    'js/renderer-couple.js',
    'js/renderer-auspicious.js',
  ].map((file) => [file, fs.readFileSync(path.resolve(file), 'utf8')]);
  const context = {
    window: dom.window,
    document: dom.window.document,
    CL: 'th',
    setTimeout: () => {},
    scrollTo: () => {},
    getPL: () => [],
    isPremiumUnlocked: () => false,
    ...overrides,
  };
  vm.createContext(context);
  vm.runInContext(contentSource, context, { filename: 'data/thai-astrology-content.js' });
  vm.runInContext(helperSource, context, { filename: 'js/reading-helpers.js' });
  for (const [filename, source] of rendererSources) {
    vm.runInContext(source, context, { filename });
  }
  return context;
}

function planet(name, element, ei, symbol = '☉') {
  return { n: name, el: element, ei, s: symbol };
}

function sign(name = 'เมษ', symbol = '♈', el = 0) {
  return { n: name, s: symbol, add: 'พลังเสริมความสัมพันธ์', el };
}

function coupleUi() {
  return {
    ec: 'เคมีธาตุ', pc: 'ดาวคู่', rc: 'ราศีคู่', lc: 'ลัคนาคู่',
    ct: ['ภาพรวม', 'ธาตุ', 'ราศี', 'ลัคนา'],
    cs: ['ภาพรวม', 'ธาตุ', 'ราศี', 'ลัคนา'],
    rf: 'อ้างอิง:', cm: 'คำแนะนำคู่', cv2: 'รักที่ดีคือการเติบโตไปด้วยกัน', r1: 'เริ่มใหม่',
  };
}

describe('Couple mode rendering', () => {
  it('renders matrix card with compatibility score and names', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div><div id="tt1"></div><div id="ts1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0, '☉');
    const pb = planet('เสาร์', 'ไฟ', 0, '♄');
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[78]],
      PLC: [[78, 78], [78, 78]],
      getELD: () => [['ไฟเจอไฟ แรงและดึงดูด']],
      rasiAngle: () => [78, 'มุมสัมพันธ์ที่สะท้อนกัน'],
    });
    const ra = sign('เมษ');
    const rb = sign('สิงห์');
    const RA2 = [ra, rb];

    context.renderCouple('สมชาย', pa, ra, ra, 0, 0, 'สมหญิง', pb, rb, rb, 1, 1, coupleUi(), RA2);

    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).toContain('Compatibility Matrix');
    expect(output).not.toContain('%');
    expect(output).toContain('สมชาย');
    expect(output).toContain('สมหญิง');
    expect(output).toContain('เคมีธาตุ');
  });

  it('escapes XSS in couple names', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div><div id="tt1"></div><div id="ts1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('เสาร์', 'ไฟ', 0);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[78]],
      PLC: [[78, 78], [78, 78]],
      getELD: () => [['ไฟเจอไฟ']],
      rasiAngle: () => [78, 'มุม'],
    });
    const ra = sign('เมษ');
    const rb = sign('สิงห์');
    const RA2 = [ra, rb];

    context.renderCouple('<script>alert(1)</script>', pa, ra, ra, 0, 0, 'แม่', pb, rb, rb, 1, 1, coupleUi(), RA2);

    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).toContain('&lt;script&gt;');
    expect(dom.window.document.querySelector('script')).toBeNull();
  });

  it('does not render detailed sub-tabs for couple results', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('เสาร์', 'ไฟ', 0);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[78]],
      PLC: [[78, 78], [78, 78]],
      getELD: () => [['ไฟเจอไฟ']],
      rasiAngle: () => [78, 'มุม'],
    });
    const ra = sign('เมษ');
    const rb = sign('สิงห์');
    const RA2 = [ra, rb];

    context.renderCouple('A', pa, ra, ra, 0, 0, 'B', pb, rb, rb, 1, 1, coupleUi(), RA2);

    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).not.toContain('tabs-w');
    expect(output).not.toContain('id="tt1"');
    expect(output).not.toContain('id="ts1"');
  });

  it('renders reset button at the end', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('เสาร์', 'ไฟ', 0);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[78]],
      PLC: [[78, 78], [78, 78]],
      getELD: () => [['ไฟเจอไฟ']],
      rasiAngle: () => [78, 'มุม'],
    });
    const ra = sign('เมษ');
    const rb = sign('สิงห์');
    const RA2 = [ra, rb];

    context.renderCouple('A', pa, ra, ra, 0, 0, 'B', pb, rb, rb, 1, 1, coupleUi(), RA2);

    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).toContain('data-action="reset-mode"');
    expect(output).toContain('data-mode="1"');
  });

  it('renders full couple dharma, score breakdown, and action plan for premium (Option A lock)', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div><div id="tt1"></div><div id="ts1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('เสาร์', 'ไฟ', 0);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[78]],
      PLC: [[78, 78], [78, 78]],
      getELD: () => [['ไฟเจอไฟ']],
      rasiAngle: () => [78, 'มุม'],
      // B (2026-09-24): couple full content is premium-locked (Option A).
      // Free sees matrix + CTA only. This test verifies premium view.
      isPremiumUnlocked: () => true,
    });
    const ra = sign('เมษ');
    const rb = sign('สิงห์');
    const RA2 = [ra, rb];

    // Premium context — renders full content
    context.renderCouple('A', pa, ra, ra, 0, 0, 'B', pb, rb, rb, 1, 1, coupleUi(), RA2);

    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).toContain('Compatibility Matrix');
    expect(output).toContain('คู่');
    // Premium content always visible (per user decision 2026-06-07)
    expect(output).toContain('จุดแข็งที่ต้องรักษา');
    expect(output).toContain('พิมพ์เขียวความสัมพันธ์');
    expect(output).toContain('คำแนะนำจากดวงดาว');
    // No lock wrappers in premium view
    expect(dom.window.document.querySelector('[class*="is-locked"]')).toBeNull();
    expect(dom.window.document.querySelector('.couple-premium-details')).toBeNull();
    expect(dom.window.document.querySelector('.lock-overlay')).toBeNull();
    expect(output).not.toContain('ปลดล็อกรีพอร์ตฉบับเต็ม');
  });

  it('locks couple details for free readers (matrix + CTA only)', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div><div id="tt1"></div><div id="ts1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('เสาร์', 'ไฟ', 0);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[78]],
      PLC: [[78, 78], [78, 78]],
      getELD: () => [['ไฟเจอไฟ']],
      rasiAngle: () => [78, 'มุม'],
      // default isPremiumUnlocked = false → free view
    });
    const ra = sign('เมษ');
    const rb = sign('สิงห์');
    const RA2 = [ra, rb];

    context.renderCouple('A', pa, ra, ra, 0, 0, 'B', pb, rb, rb, 1, 1, coupleUi(), RA2);

    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).toContain('Compatibility Matrix');
    expect(output).toContain('ปลดล็อกดวงคู่เต็ม');
    expect(output).not.toContain('สิ่งที่คู่นี้มาเรียนรู้ร่วมกัน');
  });

  it('renders couple full content without collapsible details (premium expanded mode)', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div><div id="tt1"></div><div id="ts1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('เสาร์', 'ไฟ', 0);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[78]],
      PLC: [[78, 78], [78, 78]],
      getELD: () => [['ไฟเจอไฟ']],
      rasiAngle: () => [78, 'มุม'],
      isPremiumUnlocked: () => true,
    });
    const ra = sign('เมษ');
    const rb = sign('สิงห์');
    const RA2 = [ra, rb];

    context.renderCouple('A', pa, ra, ra, 0, 0, 'B', pb, rb, rb, 1, 1, coupleUi(), RA2);

    // No <details> element at all — content is rendered directly
    expect(dom.window.document.querySelector('details.couple-premium-details')).toBeNull();
    // All 4 score breakdown boxes are visible (not hidden behind a details)
    const breakdown = dom.window.document.querySelectorAll('.cg2 .ci2');
    expect(breakdown.length).toBe(4);
  });

  it('renders couple premium content the same way regardless of unlock state', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div><div id="tt1"></div><div id="ts1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('เสาร์', 'ไฟ', 0);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[78]],
      PLC: [[78, 78], [78, 78]],
      getELD: () => [['ไฟเจอไฟ']],
      rasiAngle: () => [78, 'มุม'],
      isPremiumUnlocked: () => true,
    });
    const ra = sign('เมษ');
    const rb = sign('สิงห์');
    const RA2 = [ra, rb];

    context.renderCouple('A', pa, ra, ra, 0, 0, 'B', pb, rb, rb, 1, 1, coupleUi(), RA2);

    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).toContain('จุดแข็งที่ต้องรักษา');
    expect(output).toContain('พิมพ์เขียวความสัมพันธ์');
    expect(dom.window.document.querySelector('.cg2.is-locked')).toBeNull();
  });

  it('renders love timing as a visible flagship couple section for premium', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div><div id="tt1"></div><div id="ts1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('พุธ', 'ลม', 1);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[82, 74], [74, 80]],
      PLC: [[82, 74], [74, 80]],
      getELD: () => [['ไฟเจอไฟ', 'ไฟเจอลม'], ['ลมเจอไฟ', 'ลมเจอลม']],
      rasiAngle: () => [76, 'มุมส่งเสริม'],
      isPremiumUnlocked: () => true,
    });
    const ra = sign('เมษ');
    const rb = sign('เมถุน');
    const RA2 = [ra, rb];

    context.renderCouple('ดาว', pa, ra, ra, 0, 0, 'ฟ้า', pb, rb, rb, 1, 1, coupleUi(), RA2, '1998-04-12', '2000-09-20');

    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).toContain('จังหวะรัก &amp; พิมพ์เขียวความสัมพันธ์');
    expect(output).toContain('จังหวะเปิดเด่น');
    expect(output).toContain('หลุมพรางเดียวที่ต้องระวัง');
    expect(output).toContain('อ้างอิงเชิงระบบ');
    expect(output).toContain('ดาวประจำวัน/ธาตุ');
    expect(output).toContain('จังหวะรักของทั้งคู่');
    // Love timing plan merged into card 3 (blueprint) — single pitfall, no separate plan list.
    // Couple mode unlocked 2026-06-07 — content shows for premium members.
    expect(output).toContain('พิมพ์เขียวความสัมพันธ์');
    expect(output).toContain('หลุมพรางเดียวที่ต้องระวัง');
  });

  it('marks love timing cycles that already passed and shifts to the next 7-year window', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('พุธ', 'ลม', 1);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
    });

    const oldWindow = context.loveWindowForPerson('1970-01-01', 0, 0, 0);
    const model = context.buildLoveDestinyModel('1970-01-01', '1972-07-15', 78, 75, 78, 80, 82, pa, pb, 0, 6);

    expect(oldWindow.shiftedFromPast).toBe(true);
    expect(oldWindow.cyclesShifted).toBeGreaterThan(0);
    expect(model.timingStatus).toContain('ผ่านไปแล้ว');
    expect(model.timingStatus).toContain('ระบบอ่านรอบถัดไป');
  });

  it('renders love timing action plan for premium (Option A lock)', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div><div id="tt1"></div><div id="ts1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('พุธ', 'ลม', 1);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[82, 74], [74, 80]],
      PLC: [[82, 74], [74, 80]],
      getELD: () => [['ไฟเจอลม'], ['ลมเจอไฟ']],
      rasiAngle: () => [76, 'มุมส่งเสริม'],
      isPremiumUnlocked: () => true,
    });
    const ra = sign('เมษ');
    const rb = sign('เมถุน');
    const RA2 = [ra, rb];

    context.renderCouple('ดาว', pa, ra, ra, 0, 0, 'ฟ้า', pb, rb, rb, 1, 1, coupleUi(), RA2, '1998-04-12', '2000-09-20');

    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).toContain('พิมพ์เขียวความสัมพันธ์');
    expect(output).toContain('หลุมพรางเดียวที่ต้องระวัง');
    // No "unlock" CTA in couple mode
    expect(output).not.toContain('ปลดล็อกแผนความรักเฉพาะคู่');
  });

  it('renders single love opportunity when partner data is not provided', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const context = loadContext(dom, {
      getPL: () => [pa],
    });
    const signs = [
      sign('เมษ', '♈', 0), sign('พฤษภ', '♉', 1), sign('เมถุน', '♊', 2), sign('กรกฎ', '♋', 3),
      sign('สิงห์', '♌', 0), sign('กันย์', '♍', 1), sign('ตุลย์', '♎', 2), sign('พิจิก', '♏', 3),
      sign('ธนู', '♐', 0), sign('มังกร', '♑', 1), sign('กุมภ์', '♒', 2), sign('มีน', '♓', 3),
    ];

    context.renderSingleLoveOpportunity('ดาว', pa, signs[0], signs[0], 0, 0, coupleUi(), signs, '1998-04-12');

    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).toContain('โอกาสเจอคู่ของคุณ');
    expect(output).toContain('มีแนวโน้มเจอที่ไหน');
    expect(output).toContain('ราศี/พลังที่มีแนวโน้มเข้ามา');
    expect(output).toContain('นิสัยคนที่มีแนวโน้มเข้ากัน');
    expect(output).toContain('อ้างอิงเชิงระบบ');
    expect(output).toContain('แผนเปิดทางความรัก 3 ขั้น');
  });

  it('renders clear-data button in couple and single reports', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('เสาร์', 'ไฟ', 0);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[78]],
      PLC: [[78, 78], [78, 78]],
      getELD: () => [['ไฟเจอไฟ']],
      rasiAngle: () => [78, 'มุม'],
      isPremiumUnlocked: () => true,
    });
    const ra = sign('เมษ');
    const rb = sign('สิงห์');
    const RA2 = [ra, rb];

    context.renderCouple('A', pa, ra, ra, 0, 0, 'B', pb, rb, rb, 1, 1, coupleUi(), RA2);
    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).toContain('data-action="clear-mode"');
    expect(output).toContain('ล้างข้อมูลดูคู่ใหม่');
  });

  it('renders five-layers card from single-source data for premium', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('เสาร์', 'ไฟ', 0);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[78]],
      PLC: [[78, 78], [78, 78]],
      getELD: () => [['ไฟเจอไฟ']],
      rasiAngle: () => [78, 'มุม'],
      isPremiumUnlocked: () => true,
    });
    // โหลดต้นฉบับจริง (ไม่ใช่ข้อมูลจำลอง)
    vm.runInContext(fs.readFileSync(path.resolve('data/love-five-layers.js'), 'utf8'), context);
    const ra = sign('เมษ');
    const rb = sign('สิงห์');
    const RA2 = [ra, rb];

    context.renderCouple('A', pa, ra, ra, 0, 0, 'B', pb, rb, rb, 1, 1, coupleUi(), RA2);
    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).toContain('เปิดดวงสมพงษ์ทั้ง 5 ข้อ');
    expect(dom.window.document.querySelectorAll('#r1 details.five-layer').length).toBe(5);
    expect(output).toContain('เป็นเนื้อคู่กันไหม');
    expect(output).toContain('ถูกชะตากันไหม');
  });

  it('hides five-layers card for free readers', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('เสาร์', 'ไฟ', 0);
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[78]],
      PLC: [[78, 78], [78, 78]],
      getELD: () => [['ไฟเจอไฟ']],
      rasiAngle: () => [78, 'มุม'],
    });
    vm.runInContext(fs.readFileSync(path.resolve('data/love-five-layers.js'), 'utf8'), context);
    const ra = sign('เมษ');
    const rb = sign('สิงห์');
    const RA2 = [ra, rb];

    context.renderCouple('A', pa, ra, ra, 0, 0, 'B', pb, rb, rb, 1, 1, coupleUi(), RA2);
    const output = dom.window.document.getElementById('r1').innerHTML;
    expect(output).not.toContain('เปิดดวงสมพงษ์ทั้ง 5 ข้อ');
  });

  it('clearM wipes mode inputs and saved state', () => {
    const dom = new JSDOM('<!doctype html><div id="fc1"></div><div id="r1"></div>'
      + '<input id="n1a" value="A"><input id="d1a" value="2000-01-01">');
    const store = {
      starvia_form_state_v1: JSON.stringify({ n1a: 'A', d1a: '2000-01-01', n0: 'X' }),
    };
    const context = loadContext(dom, {
      localStorage: {
        getItem: (k) => store[k] || null,
        setItem: (k, v) => { store[k] = String(v); },
        removeItem: (k) => { delete store[k]; },
      },
    });

    context.clearM(1);

    expect(dom.window.document.getElementById('n1a').value).toBe('');
    expect(dom.window.document.getElementById('d1a').value).toBe('');
    const saved = JSON.parse(store.starvia_form_state_v1);
    expect(saved.n1a).toBeUndefined();
    expect(saved.d1a).toBeUndefined();
    expect(saved.n0).toBe('X');
  });

  it('consolidates Mode 1 Couple into 3 top-level cards, exposes openness & premiumPlan, and nests conversion CTA for free users', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('พุธ', 'ลม', 1);
    const ra = sign('เมษ', '♈', 0);
    const rb = sign('เมถุน', '♊', 2);
    const RA2 = [ra, rb];

    // Free view: no top-level .conversion-cta child
    const freeCtx = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[80, 90], [90, 80]],
      PLC: [[80, 85], [85, 80]],
      getELD: () => [['ไฟเจอไฟ', 'ไฟเจอลม'], ['ลมเจอไฟ', 'ลมเจอลม']],
      rasiAngle: () => [85, 'มุมดี'],
      isPremiumUnlocked: () => false,
    });
    freeCtx.renderCouple('ดาว', pa, ra, ra, 0, 0, 'ฟ้า', pb, rb, rb, 1, 1, coupleUi(), RA2, '1998-04-12', '2000-09-20');
    expect(dom.window.document.querySelector('#r1 > .conversion-cta')).toBeNull();
    expect(dom.window.document.querySelector('#r1 > .matrix-card .conversion-cta')).toBeTruthy();

    // Premium view: exactly 3 main cards (matrix-card, love-destiny-card, love-five-card)
    const premCtx = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[80, 90], [90, 80]],
      PLC: [[80, 85], [85, 80]],
      getELD: () => [['ไฟเจอไฟ', 'ไฟเจอลม'], ['ลมเจอไฟ', 'ลมเจอลม']],
      rasiAngle: () => [85, 'มุมดี'],
      isPremiumUnlocked: () => true,
    });
    vm.runInContext(fs.readFileSync(path.resolve('data/love-five-layers.js'), 'utf8'), premCtx);
    premCtx.renderCouple('ดาว', pa, ra, ra, 0, 0, 'ฟ้า', pb, rb, rb, 1, 1, coupleUi(), RA2, '1998-04-12', '2000-09-20');

    const r1 = dom.window.document.getElementById('r1');
    expect(r1.querySelectorAll(':scope > .matrix-card, :scope > .love-destiny-card, :scope > .love-five-card').length).toBe(3);
    expect(r1.querySelector(':scope > .love-destiny-card .action-plan-card')).toBeTruthy();
    expect(r1.innerHTML).toContain('ระดับจังหวะเปิดใจของคู่นี้');
    expect(r1.innerHTML).toContain('แผนขยับความสัมพันธ์ 3 ขั้น');
    expect(r1.innerHTML).toContain('15 นาที');
    expect(r1.innerHTML).toContain(premCtx.LOVE_FIVE_LAYERS.inviteTime.slice(0, 30));
  });

  it('binds each of the 5 love layers to its own sub-score independently', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('พุธ', 'ลม', 1); // different element -> layer 3 (wound) = gentle
    const ra = sign('เมษ', '♈', 0);
    const rb = sign('กรกฎ', '♋', 3);
    const RA2 = [ra, rb];
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[80, 90, 80, 60], [90, 80, 70, 85], [80, 70, 80, 80], [60, 85, 80, 80]],
      PLC: [[80, 85], [85, 80]],
      getELD: () => [['', 'ไฟเจอลม'], ['ลมเจอไฟ', '']],
      rasiAngle: () => [75, 'มุมท้าทาย'], // angS = 75 (< 78 -> layer 0 gentle), while elS = 90 (>= 75 -> layer 4 strong)
      isPremiumUnlocked: () => true,
    });
    vm.runInContext(fs.readFileSync(path.resolve('data/love-five-layers.js'), 'utf8'), context);

    context.renderCouple('A', pa, ra, ra, 0, 0, 'B', pb, rb, rb, 1, 1, coupleUi(), RA2, '1995-05-01', '1996-08-12', false);

    const layers = dom.window.document.querySelectorAll('#r1 details.five-layer');
    expect(layers.length).toBe(5);
    expect(layers[0].querySelector('.five-layer-badge').textContent).toContain('ค่อยๆ ปรับ'); // angS 75 < 78
    expect(layers[3].querySelector('.five-layer-badge').textContent).toContain('ค่อยๆ ปรับ'); // pa.ei !== pb.ei
    expect(layers[4].querySelector('.five-layer-badge').textContent).toContain('เข้าขาดี');   // elS 90 >= 75
  });

  it('renders all 5 Mode 1 StarviaSVG charts inside .sv-svg-wrap when StarviaSVG is available', () => {
    const dom = new JSDOM('<!doctype html><div id="r1"></div>');
    const pa = planet('อาทิตย์', 'ไฟ', 0);
    const pb = planet('พุธ', 'ลม', 1);
    const ra = sign('เมษ', '♈', 0);
    const rb = sign('เมถุน', '♊', 2);
    const RA2 = [ra, rb];
    const context = loadContext(dom, {
      getPL: () => [pa, pb],
      ELC: [[80, 90], [90, 80]],
      PLC: [[80, 85], [85, 80]],
      getELD: () => [['', 'ไฟเจอลม'], ['ลมเจอไฟ', '']],
      rasiAngle: () => [85, 'มุมดี'],
      isPremiumUnlocked: () => true,
    });
    vm.runInContext(fs.readFileSync(path.resolve('js/starvia-svg.js'), 'utf8'), context);
    vm.runInContext(fs.readFileSync(path.resolve('data/love-five-layers.js'), 'utf8'), context);

    context.renderCouple('A', pa, ra, ra, 0, 0, 'B', pb, rb, rb, 1, 1, coupleUi(), RA2, '1998-04-12', '2000-09-20', true);
    const coupleSvgs = dom.window.document.querySelectorAll('#r1 .sv-svg-wrap svg');
    expect(coupleSvgs.length).toBe(4); // synastryOrbit, loveTimingWave, threeStepArc, fiveLayerRings

    context.renderSingleLoveOpportunity('A', pa, ra, ra, 0, 0, coupleUi(), [ra, rb], '1998-04-12');
    const singleSvgs = dom.window.document.querySelectorAll('#r1 .sv-svg-wrap svg');
    expect(singleSvgs.length).toBe(1); // singleLoveCompass
    expect(dom.window.document.querySelectorAll('#r1 > .single-love-card').length).toBe(1);
  });

  it('caches in-flight lottery fetch promise and fixes #g2 / Sagittarius / Libra P0 bugs', async () => {
    const dom = new JSDOM('<!doctype html><div id="lottery-results-section"></div><select id="g2"><option value="ชาย">ชาย</option></select><input id="n2" value="ทดสอบ"><input id="d2" value="1995-01-01">');
    let fetchCalls = 0;
    const context = loadContext(dom, {
      fetch: () => {
        fetchCalls += 1;
        return Promise.resolve({
          json: () => Promise.resolve({
            available: true,
            firstPrize: '272375',
            displayDate: { date: '01', month: '12', year: '2026' },
            last3f: ['111'],
            last3b: ['222'],
            last2: ['75'],
          }),
        });
      },
    });
    context.loadLotteryResults();
    context.loadLotteryResults();
    await new Promise((r) => setTimeout(r, 20));
    expect(fetchCalls).toBe(1);
    expect(dom.window.document.getElementById('lottery-results-section').innerHTML).toContain('272375');

    // Verify CLEAR_FIELDS uses g2 (not g2x)
    expect(context.CLEAR_FIELDS[2]).toContain('g2');
    expect(context.CLEAR_FIELDS[2]).not.toContain('g2x');

    // Verify app.js Sagittarius element = 0 (Fire) & Libra = ตุลย์ & FIELDS has g2
    const appSource = fs.readFileSync(path.resolve('app.js'), 'utf8');
    expect(appSource).toMatch(/\{n:'ธนู'[^}]*el:0/);
    expect(appSource).toMatch(/\{n:'Sagittarius'[^}]*el:0/);
    expect(appSource).toMatch(/\{n:'ตุลย์'/);
    expect(appSource).not.toContain('"g2x"');
  });

});
