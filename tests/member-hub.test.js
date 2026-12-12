import { describe, expect, it, beforeEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

function loadHub(dom, extra = {}) {
  const source = fs.readFileSync(path.resolve('js/member-hub.js'), 'utf8');
  const context = {
    window: dom.window,
    document: dom.window.document,
    localStorage: dom.window.localStorage,
    atob: dom.window.atob.bind(dom.window),
    setTimeout: () => {},
    ...extra,
  };
  vm.createContext(context);
  vm.runInContext(source, context, { filename: 'js/member-hub.js' });
  return context.window.MemberHub;
}

function ymNow() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}

describe('member hub', () => {
  let dom;
  beforeEach(() => {
    dom = new JSDOM('<!doctype html><section id="member-hub"></section>', { url: 'http://localhost' });
    dom.window.localStorage.clear();
  });

  it('rolls deterministically per user+month', () => {
    const hub = loadHub(dom);
    const a = hub.rollPack('2026-10', 'u123');
    const b = hub.rollPack('2026-10', 'u123');
    const c = hub.rollPack('2026-11', 'u123');
    expect(a).toEqual(b);
    expect(['common', 'rare', 'legendary']).toContain(a.rarity);
    expect(a.god).toBeTruthy();
    // different month usually differs (sanity, not strict)
    expect(JSON.stringify(a) === JSON.stringify(c) && JSON.stringify(a) === JSON.stringify(hub.rollPack('2026-12', 'u123'))).toBe(false);
  });

  it('claims once per month and grows the album', () => {
    const hub = loadHub(dom);
    dom.window.localStorage.setItem('starvia_premium', 'true');
    const p1 = hub.claimPack();
    const p2 = hub.claimPack();
    expect(p1).toEqual(p2);
    expect(hub.getAlbum().length).toBe(1);
    expect(hub.getAlbum()[0].ym).toBe(ymNow());
  });

  it('shows lock teaser for non-members, pack for members', () => {
    loadHub(dom);
    expect(dom.window.document.getElementById('member-hub').textContent).toContain('สมาชิกเท่านั้น');
    dom.window.localStorage.setItem('starvia_premium', 'true');
    const hub2 = loadHub(dom);
    hub2.render();
    expect(dom.window.document.getElementById('member-hub').textContent).toContain('เปิดซองดวงเดือนนี้');
  });

  it('sees same-session paid unlock via memory flag', () => {
    const hub = loadHub(dom);
    expect(hub.isMember()).toBe(false);
    dom.window.isPremiumUnlockedFlag = true;
    expect(hub.isMember()).toBe(true);
  });

  it('hides member key by default, reveals on tap, copies without throwing', () => {
    dom.window.localStorage.setItem('starvia_premium', 'true');
    dom.window.localStorage.setItem('starviaPremiumPIN', 'STAR-TEST1234');
    const hub = loadHub(dom);
    hub.render();
    const hubEl = dom.window.document.getElementById('member-hub');
    const btn = hubEl.querySelector('.member-toggle');
    const wrap = hubEl.querySelector('.member-status-wrap');
    expect(btn).toBeTruthy();
    expect(wrap.style.display).toBe('none');
    expect(wrap.textContent).toContain('STAR-TEST1234');
    hub.toggleStatus(btn); // JSDOM ไม่รัน inline onclick — เรียกฟังก์ชันตัวเดียวกับปุ่ม
    expect(wrap.style.display).toBe('');
    expect(() => hub.copyPin()).not.toThrow();
    // no saved PIN -> no key line
    dom.window.localStorage.removeItem('starviaPremiumPIN');
    hub.render();
    expect(dom.window.document.getElementById('member-hub').querySelector('.member-key')).toBeNull();
  });

  it('gives every god 5 fortune effects, a story, a mark and an element', () => {
    const hub = loadHub(dom);
    expect(hub.GODS.length).toBe(12);
    hub.GODS.forEach((g) => {
      expect(Array.isArray(g.fx)).toBe(true);
      expect(g.fx.length).toBe(5);
      expect(g.fx.join(' ')).toMatch(/งาน.*เงิน.*รัก.*สุขภาพ.*โชคลาภ/s);
      expect(g.fx.join(' ')).not.toMatch(/[💼💰💕📜✉️💎🌟👑]/);
      expect(typeof g.story).toBe('string');
      expect(g.story.length).toBeGreaterThan(30);
      expect(g.story).toContain('ผู้ที่ได้ไพ่ใบนี้');
      expect(typeof g.mark).toBe('string');
      expect(g.mark.length).toBeGreaterThan(5);
      expect(['fire', 'earth', 'air', 'water']).toContain(g.el);
    });
  });

  it('renders gold icons instead of emoji', () => {
    const hub = loadHub(dom);
    dom.window.localStorage.setItem('starvia_premium', 'true');
    hub.claimPack();
    hub.render();
    const html = dom.window.document.getElementById('member-hub').innerHTML;
    expect(html).toContain('assets/icons/work.png');
    expect(html).toContain('assets/icons/money.png');
    expect(html).toContain('assets/icons/love.png');
    expect(html).toContain('assets/icons/story.png');
  });

  it('shows sample gods before claiming', () => {
    const hub = loadHub(dom);
    dom.window.localStorage.setItem('starvia_premium', 'true');
    hub.render();
    const html = dom.window.document.getElementById('member-hub').innerHTML;
    expect(html).toContain('ตัวอย่างไพ่ที่รอคุณ');
    expect((html.match(/pack-sample-cell/g) || []).length).toBe(3);
  });

  it('shows a show-off button after claiming', () => {
    const hub = loadHub(dom);
    dom.window.localStorage.setItem('starvia_premium', 'true');
    hub.claimPack();
    hub.render();
    const btn = dom.window.document.querySelector('[data-action="pack-share"]');
    expect(btn).toBeTruthy();
    expect(btn.textContent).toContain('อวดไพ่');
    expect(typeof hub.sharePack).toBe('function');
  });

  it('detects full-moon events from GENERATED_EVENTS', () => {
    const d = new Date();
    const today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const hub = loadHub(dom, { GENERATED_EVENTS: [{ start: today, end: today, phase: 'full', title: 'Full Moon', zodiac: 'เมษ' }] });
    const st = hub.moonState();
    expect(st.active).toBeTruthy();
    expect(st.msg.length).toBeGreaterThan(10);
  });

  it('tracks monthly check-in and rewards gold at 20 days', () => {
    const hub = loadHub(dom);
    const m = ymNow();
    const todayDD = String(new Date().getDate()).padStart(2, '0');
    // 19 days excluding today → checkin() adds today = 20 → reward
    const days = [];
    for (let i = 1; i <= 31 && days.length < 19; i++) {
      const dd = String(i).padStart(2, '0');
      if (dd !== todayDD) days.push(dd);
    }
    dom.window.localStorage.setItem('starvia_month_checkin', JSON.stringify({ m, days, rewarded: false }));
    hub.checkin();
    const after = JSON.parse(dom.window.localStorage.getItem('starvia_month_checkin'));
    expect(after.days.length).toBe(20);
    expect(after.rewarded).toBe(true);
    expect(JSON.stringify(hub.getAlbum())).toContain('ไพ่ทอง');
    const prog = hub.checkinProgress();
    expect(prog.days).toBe(20);
    expect(prog.rewarded).toBe(true);
  });

  it('caps album counter at 12/12 even with duplicates and gold card', () => {
    const hub = loadHub(dom);
    dom.window.localStorage.setItem('starvia_premium', 'true');
    const album = hub.GODS.map((g, i) => ({ ym: `2025-${String(i + 1).padStart(2, '0')}`, god: g.z, gicon: g.e, rarity: 'common' }));
    // Add duplicate god + gold card
    album.push({ ym: '2026-01', god: hub.GODS[0].z, gicon: hub.GODS[0].e, rarity: 'rare' });
    album.push({ ym: '2026-01', god: 'ไพ่ทอง', gicon: '👑', rarity: 'gold' });
    dom.window.localStorage.setItem('starvia_pack_album', JSON.stringify(album));
    hub.claimPack();
    hub.render();
    const html = dom.window.document.getElementById('member-hub').innerHTML;
    expect(html).toContain('12/12');
    expect(html).not.toContain('13/12');
    expect(html).not.toContain('14/12');
  });

  it('reads both starvia_premium_token and starviaPremiumToken for remaining days', () => {
    const makeJwt = (expSec) => {
      const hdr = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
      const pay = Buffer.from(JSON.stringify({ exp: expSec })).toString('base64url');
      return `${hdr}.${pay}.sig`;
    };
    const futureExp = Math.floor(Date.now() / 1000) + 12 * 86400;
    dom.window.localStorage.setItem('starvia_premium', 'true');
    dom.window.localStorage.setItem('starvia_premium_token', makeJwt(futureExp));
    const hub = loadHub(dom);
    hub.render();
    let statusText = dom.window.document.querySelector('.member-status').textContent;
    expect(statusText).toMatch(/เหลืออีก (12|13) วัน/);

    dom.window.localStorage.removeItem('starvia_premium_token');
    dom.window.localStorage.setItem('starviaPremiumToken', makeJwt(futureExp));
    hub.render();
    statusText = dom.window.document.querySelector('.member-status').textContent;
    expect(statusText).toMatch(/เหลืออีก (12|13) วัน/);
  });

  it('contains zero Buddhist chants or lotus icons and labels monthly boost role', () => {
    const src = fs.readFileSync(path.resolve('js/member-hub.js'), 'utf8');
    expect(src).not.toMatch(/นะโมพุทธายะ|อิติปิโส|พุทโธ|คาถา|lotus\.png|'lotus'/);
    const hub = loadHub(dom);
    dom.window.localStorage.setItem('starvia_premium', 'true');
    hub.claimPack();
    hub.render();
    const html = dom.window.document.getElementById('member-hub').innerHTML;
    expect(html).toContain('พลังหนุนเสริมประจำเดือน');
    expect(html).not.toContain('lotus.png');
    expect(html).toContain('assets/icons/sun.png');
  });

  it('renders StarviaSVG memberCrest and lunarDial when available', () => {
    dom.window.StarviaSVG = {
      memberCrest: ({ element, rarity }) => `<svg data-test="crest" data-el="${element}" data-rar="${rarity}"></svg>`,
      lunarDial: ({ active, daysToNext }) => `<svg data-test="lunar" data-active="${active}" data-days="${daysToNext}"></svg>`,
    };
    const hub = loadHub(dom);
    dom.window.localStorage.setItem('starvia_premium', 'true');
    hub.claimPack();
    hub.render();
    const hubEl = dom.window.document.getElementById('member-hub');
    expect(hubEl.querySelector('svg[data-test="crest"]')).toBeTruthy();
    expect(hubEl.querySelector('svg[data-test="lunar"]')).toBeTruthy();
  });
});
