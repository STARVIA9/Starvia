import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const SVG_METHODS = {
  mode0: [
    'natalAstrolabe',
    'dailyCompass',
    'enhancerCompass',
    'domainRadar',
    'rahuEclipse',
    'luckyConstellation',
    'lunarWave',
    'lifeArcSpline',
    'thaksaWheel',
    'tabMedallion',
  ],
  mode1: [
    'synastryOrbit',
    'singleLoveCompass',
    'loveTimingWave',
    'threeStepArc',
    'fiveLayerRings',
  ],
  mode2: [
    'auspEnergyGauge',
    'weeklyAuraStrip',
    'bioClock24h',
    'rusikEnneagram',
    'directionMandala',
  ],
  extras: [
    'tarotFrame',
    'pickFortuneWave',
    'memberCrest',
    'lunarDial',
    'quizElementRadar',
  ],
};

const ALL_METHODS = [
  ...SVG_METHODS.mode0,
  ...SVG_METHODS.mode1,
  ...SVG_METHODS.mode2,
  ...SVG_METHODS.extras,
];

const SAMPLE_ARGS = {
  natalAstrolabe: [{ planetSymbol: '☉', planetColor: '#d4af37', element: 'ไฟ', rasiIdx: 6, lagnaIdx: 2, hasTime: true }],
  dailyCompass: [{ birthEl: 'ไฟ', todayEl: 'น้ำ', score: 82, topDomains: ['การงาน', 'การเงิน'] }],
  enhancerCompass: [{ direction: 'ตะวันออก', color1: '#d4af37', color2: '#34d399', numbers: [3, 8, 9], locked: false }],
  domainRadar: [{ domains: [{ label: 'การงาน', score: 85 }, { label: 'การเงิน', score: 78 }, { label: 'ความรัก', score: 90 }, { label: 'สุขภาพ', score: 72 }, { label: 'โชคลาภ', score: 80 }, { label: 'ผู้สนับสนุน', score: 88 }], unlocked: true }],
  rahuEclipse: [{ rahuSign: 'กุมภ์', ketuSign: 'สิงห์', planetSymbol: '☊', trends: ['โอกาสใหม่', 'ปรับตัว'] }],
  luckyConstellation: [{ numbers: [14, 27, 89], sacredTime: '09:09', direction: 'เหนือ', locked: false }],
  lunarWave: [{ todayDay: 12, daysInMonth: 30, cautionDays: [4, 18], peakDays: [10, 15, 25] }],
  lifeArcSpline: [{ points: [65, 72, 88, 76, 91], pivotAges: [28, 36], currentAge: 34, periods: ['ช่วงวางรากฐาน', 'ช่วงทะยาน'] }],
  thaksaWheel: [{ birthDayIdx: 4, power: 84, strengthPlanet: 'พฤหัสบดี', weaknessPlanet: 'เสาร์' }],
  tabMedallion: ['overview', '#d4af37'],
  synastryOrbit: [{ pa: { name: 'A', element: 'ไฟ' }, pb: { name: 'B', element: 'ลม' }, total: 88, grade: 'A+', angDeg: 120, scores: [85, 90, 82] }],
  singleLoveCompass: [{ userRasiIdx: 6, partnerRasiIdx: 10, partnerEl: 'ลม', monthHint: 'ธันวาคม', chance: 82 }],
  loveTimingWave: [{ wa: [70, 82, 90, 78], wb: [75, 80, 88, 84], hasOverlap: true, coupleLabel: 'จังหวะประสาน', colorA: '#f472b6', colorB: '#8b5cf6' }],
  threeStepArc: [{ colorA: '#d4af37', colorB: '#f472b6' }],
  fiveLayerRings: [{ layerFlags: [true, true, false, true, true] }],
  auspEnergyGauge: [{ birthEl: 'ดิน', todayEl: 'ไฟ', score: 86, planetSymbol: '☀', colors: ['#d4af37', '#f472b6'], colorsLocked: false }],
  weeklyAuraStrip: [{ days: [{ label: 'อา', score: 88 }, { label: 'จ', score: 74 }, { label: 'อ', score: 92 }, { label: 'พ', score: 80 }, { label: 'พฤ', score: 85 }, { label: 'ศ', score: 79 }, { label: 'ส', score: 83 }] }],
  bioClock24h: [{ element: 'น้ำ', currentHour: 14, yamSlots: [{ hour: 6, label: 'ยามเช้า', score: 85 }] }],
  rusikEnneagram: [{ activeIdx: 3 }],
  directionMandala: [{ direction: 'ตะวันออกเฉียงเหนือ', element: 'ดิน' }],
  tarotFrame: [{ id: 17, symbol: '★', orientation: 'upright' }],
  pickFortuneWave: [{ pos: 2, slug: 'the-star' }],
  memberCrest: [{ element: 'ไฟ', rarity: 'legendary' }],
  lunarDial: [{ active: true, daysToNext: 4, zodiac: 'ตุลย์' }],
  quizElementRadar: [{ counts: { 'ไฟ': 3, 'ดิน': 2, 'ลม': 4, 'น้ำ': 1 }, birthElement: 'ลม' }],
};

function loadStarviaSvg() {
  const source = fs.readFileSync(path.resolve('js/starvia-svg.js'), 'utf8');
  const dom = new JSDOM('<!doctype html><html lang="th"><body></body></html>', {
    url: 'http://localhost',
  });
  const context = {
    window: dom.window,
    document: dom.window.document,
    globalThis: null,
    Math,
    Number,
    String,
    Array,
    Object,
    JSON,
    Date,
    RegExp,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(source, context, { filename: 'js/starvia-svg.js' });
  return {
    windowApi: dom.window.StarviaSVG,
    globalApi: context.StarviaSVG,
  };
}

function extractIds(svg) {
  const ids = [];
  const regex = /\bid=["']([^"']+)["']/g;
  let match;
  while ((match = regex.exec(svg)) !== null) {
    ids.push(match[1]);
  }
  return ids;
}

describe('STARVIA code-drawn SVG engine (js/starvia-svg.js)', () => {
  it('exposes all 25 SVG generator methods on window.StarviaSVG and globalThis.StarviaSVG', () => {
    const { windowApi, globalApi } = loadStarviaSvg();
    expect(windowApi).toBeTruthy();
    expect(globalApi).toBeTruthy();
    expect(ALL_METHODS).toHaveLength(25);

    for (const method of ALL_METHODS) {
      expect(typeof windowApi[method]).toBe('function');
      expect(typeof globalApi[method]).toBe('function');
    }
  });

  it.each(ALL_METHODS)('%s returns valid <svg>...</svg>, handles {}/undefined safely, and produces unique IDs across calls', (method) => {
    const { windowApi } = loadStarviaSvg();
    const fn = windowApi[method];

    const sampleSvg1 = fn(...(SAMPLE_ARGS[method] || [{}]));
    const sampleSvg2 = fn(...(SAMPLE_ARGS[method] || [{}]));
    const emptySvg = method === 'tabMedallion' ? fn('', '') : fn({});
    const undefSvg = fn(undefined);

    for (const svg of [sampleSvg1, sampleSvg2, emptySvg, undefSvg]) {
      expect(typeof svg).toBe('string');
      const trimmed = svg.trim();
      expect(trimmed).toMatch(/^<svg[\s>]/);
      expect(trimmed).toMatch(/<\/svg>$/);
      expect(trimmed).toContain('viewBox=');
      expect(trimmed).not.toContain('<script');
    }

    const ids1 = extractIds(sampleSvg1);
    const ids2 = extractIds(sampleSvg2);
    if (ids1.length > 0 && ids2.length > 0) {
      const set1 = new Set(ids1);
      const collisions = ids2.filter((id) => set1.has(id));
      expect(collisions).toEqual([]);
    }
  });
});

describe('STARVIA non-Buddhist cosmic copy & clean active source regression', () => {
  const FORBIDDEN_TERMS = [
    'นะโมพุทธายะ',
    'อิติปิโส',
    'พุทโธ',
    'พระไตรปิฎก',
    'อานาปานสติ',
    'หลวงปู่ชา',
    'คู่เวรคู่กรรม',
    'นิททุกโข',
    'lotus.png',
    '精明',
    'โทสะ',
    'กิเลส',
    'ปลุกปล้น',
    'คู่คว้า',
    'ผัวหาบเมียคอน',
    'ดูลูกดูหลาน',
    'abundance',
    'paranoid',
    '✨ tonight',
    'กรุณาวันเกิด',
    'แต่บางก็',
    'จักรพรรดิ์',
    'โกหกเก่ง เจ้าชู้',
    'จังหวัดที่เกิด',
  ];

  function collectActiveFiles() {
    const files = [];
    const rootFiles = [
      'index.html',
      'quiz.html',
      'share.html',
      'about.html',
      'terms.html',
      'privacy.html',
      'app.js',
      'astrology-core.js',
      'ui-actions.js',
    ];
    for (const rel of rootFiles) {
      if (fs.existsSync(path.resolve(rel))) files.push(rel);
    }

    for (const dir of ['js', 'data', 'public/pick-a-card', 'public/pick-a-card/data']) {
      const absDir = path.resolve(dir);
      if (!fs.existsSync(absDir)) continue;
      for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
        if (!entry.isFile()) continue;
        if (/\.(js|html)$/i.test(entry.name)) {
          files.push(`${dir}/${entry.name}`);
        }
      }
    }
    return files;
  }

  it('contains zero forbidden Buddhist terms, lotus.png references, or stray Chinese characters across active JS/data/HTML files', () => {
    const files = collectActiveFiles();
    expect(files.length).toBeGreaterThan(20);

    const violations = [];
    for (const rel of files) {
      const content = fs.readFileSync(path.resolve(rel), 'utf8');
      for (const term of FORBIDDEN_TERMS) {
        if (content.includes(term)) {
          violations.push(`${rel} contains "${term}"`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});

describe('STARVIA interactive SVG tooltips & accessibility polish', () => {
  const INTERACTIVE_METHODS = [
    'lifeArcSpline',
    'bioClock24h',
    'domainRadar',
    'weeklyAuraStrip',
    'thaksaWheel',
    'rusikEnneagram',
  ];

  it.each(INTERACTIVE_METHODS)('%s emits .sv-hit interactive targets with clean data-sv-tip attributes', (method) => {
    const { windowApi } = loadStarviaSvg();
    const svg = windowApi[method](...(SAMPLE_ARGS[method] || [{}]));
    expect(svg).toContain('sv-hit');
    expect(svg).toContain('data-sv-tip="');
    expect(svg).toContain('role="button"');
  });

  it('creates/updates .sv-tip-bar and toggles .is-active when clicking a .sv-hit node in JSDOM', () => {
    const source = fs.readFileSync(path.resolve('js/starvia-svg.js'), 'utf8');
    const dom = new JSDOM('<!doctype html><html lang="th"><body><div id="mount" class="sv-svg-wrap"></div></body></html>', {
      url: 'http://localhost',
      runScripts: 'outside-only',
    });
    const ctx = dom.getInternalVMContext();
    vm.runInContext(source, ctx, { filename: 'js/starvia-svg.js' });

    const mount = dom.window.document.getElementById('mount');
    mount.innerHTML = dom.window.StarviaSVG.lifeArcSpline({
      points: [60, 82, 74, 90],
      pivotAges: [28, 36],
      currentAge: 34,
      periods: ['วางรากฐาน', 'ทะยาน'],
    });

    const hits = mount.querySelectorAll('.sv-hit[data-sv-tip]');
    expect(hits.length).toBeGreaterThanOrEqual(4);

    const firstHit = hits[0];
    const expectedTip = firstHit.getAttribute('data-sv-tip');
    firstHit.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));

    const tipBar = mount.querySelector('.sv-tip-bar');
    expect(tipBar).toBeTruthy();
    expect(tipBar.textContent).toContain(expectedTip);
    expect(firstHit.classList.contains('is-active')).toBe(true);

    const secondHit = hits[1];
    secondHit.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(firstHit.classList.contains('is-active')).toBe(false);
    expect(secondHit.classList.contains('is-active')).toBe(true);
    expect(tipBar.textContent).toContain(secondHit.getAttribute('data-sv-tip'));
  });
});
