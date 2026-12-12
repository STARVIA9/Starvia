// ===== STARVIA Card Menu (จิ้มการ์ดดูทีละหน้า) — 12 ต.ค.69 =====
// แปลงรีพอร์ตยาวๆ เป็นเมนูการ์ด: กด 1 ใบ → ดู 1 เรื่อง → ปุ่มกลับเมนู
// ใช้กับ r0/r1/r2 (เรียก CardMenu.build('r0') ท้าย render แต่ละโหมด)
// ponytail: ไม่แตะ renderer เดิม — ซ่อน/โชว์ด้วย class อย่างเดียว
(function(){
  'use strict';

  // ชื่อเมนูภาษาบ้านๆ (พ่ออนุมัติ 12 ต.ค.69) — จับด้วยคำสำคัญในหัวข้อเดิม
  var TITLE_MAP = [
    // Mode 0: 7 consolidated pillars
    {k:'รหัสกำเนิด', t:'รหัสกำเนิด & เสริมดวง', d:'วันเกิด สีมงคล เลข ทิศ และพลังเดือนเกิด'},
    {k:'คัมภีร์แก้ดวง', t:'คัมภีร์แก้ดวง 6 ด้าน', d:'6 ด้านชีวิต จุดระวัง และภารกิจ 7 วัน'},
    {k:'แนวโน้มปีนี้', t:'แนวโน้มปีนี้ — ราหูเกตุ', d:'ราหูเกตุ จังหวะดาว 5 ด้าน และสิ่งที่ควรทำ'},
    {k:'ปฏิทินหมอทัก', t:'ปฏิทินหมอทักเดือนนี้', d:'ปฏิทิน 30 วันดี-ระวัง และจังหวะ 4 สัปดาห์'},
    {k:'ลาภลอย', t:'ลาภลอย & ผลสลากกินแบ่ง', d:'เลข ทิศ ช่วงเวลา และผลสลากกินแบ่งล่าสุด'},
    {k:'กราฟชีวิต', t:'กราฟชีวิต & ทักษา 12 ปี', d:'จุดเปลี่ยนชีวิตตามอายุและวงจรทักษา 12 ปี'},
    {k:'คัมภีร์ฉบับเต็ม', t:'คัมภีร์ฉบับเต็ม 4 หมวด', d:'ตัวตน รัก งาน เงิน และธาตุคู่สมพงษ์'},
    // Mode 1: Couple (3 consolidated cards) + Single Love
    {k:'matrix-card', t:'เคมีธาตุ & คะแนนคู่ของคุณ', d:'ความเข้ากันได้ของธาตุและเคมีคู่ของคุณ', byClass:true},
    {k:'single-love-card', t:'ดวงความรักคนโสด', d:'จังหวะเจอคนที่ใช่และธาตุที่เหมาะกับคุณ', byClass:true},
    {k:'love-destiny-card', t:'จังหวะรัก & พิมพ์เขียวความสัมพันธ์', d:'ช่วงดวงเปิด จุดแข็ง และวิธีดูแลใจกัน', byClass:true},
    {k:'action-plan-card', t:'จังหวะรัก & พิมพ์เขียวความสัมพันธ์', d:'ช่วงดวงเปิด จุดแข็ง และวิธีดูแลใจกัน', byClass:true},
    {k:'love-five-card', t:'ดวงคู่ 5 ข้อเชิงลึก', d:'เนื้อคู่ อยู่กันยืด แผลใจ ถูกชะตา', byClass:true},
    // Mode 2: Auspicious (4 conflict-free cards)
    {k:'ausp-energy-card', t:'พลังงานวันนี้ & สีเสริมดวง', d:'ภาพรวมตามธาตุและสีเสริมดวงวันนี้', byClass:true},
    {k:'ausp-week-card', t:'ปฏิทิน 7 วันมงคลเฉพาะคุณ', d:'วันไหนดี วันไหนควรระวัง ตามวันเกิดคุณ', byClass:true},
    {k:'ausp-week', t:'ปฏิทิน 7 วันมงคลเฉพาะคุณ', d:'วันไหนดี วันไหนควรระวัง ตามวันเกิดคุณ', byClass:true},
    {k:'cosmic-routine-card', t:'นาฬิกาชีวิต & ฤกษ์ยาม 24 ชม.', d:'ช่วงเวลาพลังสูง 8 ยาม และ 9 ฤกษ์', byClass:true},
    {k:'wellness-card', t:'นาฬิกาชีวิต & ฤกษ์ยาม 24 ชม.', d:'ช่วงเวลาพลังสูง 8 ยาม และ 9 ฤกษ์', byClass:true},
    {k:'ausp-vinai-card', t:'แผนปรับพลังธาตุ 7 วัน', d:'แนวทางปรับสมดุลพลังธาตุเฉพาะคุณ', byClass:true},
    {k:'ausp-vinai', t:'แผนปรับพลังธาตุ 7 วัน', d:'แนวทางปรับสมดุลพลังธาตุเฉพาะคุณ', byClass:true}
  ];

  function pickTitle(entry){
    var label = entry.label, cls = entry.cls;
    var i, m;
    for (i = 0; i < TITLE_MAP.length; i++){
      m = TITLE_MAP[i];
      if (m.byClass) { if (cls.indexOf(m.k) !== -1) return m; }
      else if (label.indexOf(m.k) !== -1) return m;
    }
    return {t: label.slice(0, 28) || 'เรื่องที่ ' + (entry.idx + 1), d: entry.hint.slice(0, 42)};
  }

  function firstEmoji(s){
    var m = String(s || '').match(/[\u{1F300}-\u{1FAFF}\u2728\u2648-\u2653\u2600-\u27BF\u2B50\uFE0F]/u);
    return m ? m[0] : '🔮';
  }

  function entryLabel(entry, el){
    var t = el.querySelector('.section-toggle-label');
    var h = el.querySelector('.section-toggle-hint');
    entry.label = t ? t.textContent.trim().replace(/^▼/, '').trim() : '';
    entry.hint = h ? h.textContent.trim() : '';
    if (!entry.label){
      var head = el.querySelector('h2,h3,.yt-title,.atc-title,.awc-title,.avc-title,.at-subtitle,.wc-title');
      entry.label = head ? head.textContent.trim().slice(0, 30) : '';
    }
  }

  function isEntry(el){
    if (el.classList.contains('collapsible-section')) return true;
    var c = el.className || '';
    return /matrix-card|love-destiny-card|action-plan-card|love-five-card|ausp-energy-card|ausp-week-card|ausp-vinai-card|wellness-card/.test(c)
      && el.textContent.trim().length > 50;
  }

  function scrollToEl(el){
    if (!el) return;
    try { el.scrollIntoView({behavior:'smooth', block:'start'}); }
    catch(e){ el.scrollIntoView(); }
  }

  function build(rootId){
    var root = document.getElementById(rootId);
    if (!root || root.querySelector('.cm-menu-wrap')) return; // สร้างแล้วไม่สร้างซ้ำ
    var kids = Array.prototype.slice.call(root.children);
    var entries = [];
    kids.forEach(function(el, i){
      if (el.nodeType !== 1) return;
      if (!isEntry(el)) return;
      var en = {el: el, idx: entries.length, cls: el.className || '', label: '', hint: ''};
      entryLabel(en, el);
      // ล็อกพรีเมียม?
      en.locked = !!el.querySelector('.lock-overlay,.is-locked') || el.classList.contains('is-locked');
      entries.push(en);
    });
    if (!entries.length) return;

    // ขยาย section ที่พับไว้ล่วงหน้า (เปิดเป็น doc ทีไรก็พร้อมอ่าน)
    entries.forEach(function(en){
      if (en.el.classList.contains('collapsible-section')) en.el.classList.remove('collapsed');
    });

    // สร้างเมนู
    var menu = document.createElement('div');
    menu.className = 'cm-menu-wrap';
    var html = '<div class="cm-menu-head">ดวงของคุณเปิดแล้ว ✨<span class="cm-menu-sub">จิ้มการ์ดดูทีละเรื่อง</span></div><div class="cm-grid">';
    entries.forEach(function(en, i){
      var named = pickTitle(en);
      var ico = firstEmoji(en.label) === '🔮' && named.t ? firstEmoji(named.t) : firstEmoji(en.label);
      // อิโมจิประจำใบ (กันซ้ำกับ ▼): ใช้ตัวแรกที่เจอในป้ายเดิม
      html += '<button type="button" class="cm-card" data-cm-i="' + i + '">'
        + '<span class="cm-ico" aria-hidden="true">' + ico + '</span>'
        + '<span class="cm-tx"><span class="cm-t">' + escapeCm(named.t) + '</span>'
        + '<span class="cm-d">' + escapeCm(named.d || en.hint) + '</span></span>'
        + (en.locked || named.lockName ? '<span class="cm-lock">🔒</span>' : '<span class="cm-go" aria-hidden="true">→</span>')
        + '</button>';
    });
    html += '</div>';
    menu.innerHTML = html;

    // วางเมนูหลัง easy-summary (ถ้ามี) ไม่งั้นไว้บนสุด
    var easy = root.querySelector('.easy-summary');
    if (easy && easy.nextSibling) root.insertBefore(menu, easy.nextSibling);
    else if (easy) root.appendChild(menu);
    else root.insertBefore(menu, root.firstChild);

    // ปุ่มกลับ 2 อัน (บน+ล่าง) ย้ายไปประกบหน้าที่เปิดอยู่
    var backTop = document.createElement('button');
    backTop.type = 'button'; backTop.className = 'cm-back'; backTop.textContent = '← กลับไปหน้าเมนู';
    var backBottom = backTop.cloneNode(true);
    backTop.addEventListener('click', function(){ goMenu(root); });
    backBottom.addEventListener('click', function(){ goMenu(root); });

    menu.addEventListener('click', function(ev){
      var btn = ev.target && ev.target.closest ? ev.target.closest('.cm-card') : null;
      if (!btn) return;
      openDoc(root, entries[parseInt(btn.getAttribute('data-cm-i'), 10)], backTop, backBottom);
    });

    // ปุ่ม "อ่านแบบละเอียด" ในการ์ดสรุป → เลื่อนมาเมนูแทน (ของเดิมเลื่อนไปหัวข้อที่ซ่อนอยู่)
    var easyBtn = root.querySelector('[data-action="easy-details"]');
    if (easyBtn) easyBtn.addEventListener('click', function(ev){
      if (root.classList.contains('cm-menu')) { ev.stopPropagation(); scrollToEl(menu); }
    }, true);

    root.classList.add('cm-menu');
    window.__cmRoots = window.__cmRoots || {};
    window.__cmRoots[rootId] = {root: root, menu: menu, entries: entries, backTop: backTop, backBottom: backBottom};
  }

  function openDoc(root, en, backTop, backBottom){
    if (!en) return;
    root.classList.remove('cm-menu');
    root.classList.add('cm-doc');
    en.el.classList.add('cm-open');
    // 13 ต.ค.69 พ่อสั่ง: จิ้มการ์ดแล้วต้องเห็นเนื้อหาเลย — กาง section ที่พับไว้ทุกครั้ง
    if (en.el.classList.contains('collapsible-section')) {
      en.el.classList.remove('collapsed');
      var eb = en.el.querySelector('.section-body');
      var et = en.el.querySelector('.section-toggle');
      if (et) et.setAttribute('aria-expanded', 'true');
      if (eb) {
        eb.style.removeProperty('--section-h');
        requestAnimationFrame(function(){ eb.style.setProperty('--section-h', eb.scrollHeight + 'px'); });
      }
    }
    if (typeof window !== 'undefined' && window.SocialProof && window.SocialProof.trackRead) {
      window.SocialProof.trackRead(root.id || 'r0');
    }
    root.insertBefore(backTop, en.el);
    if (en.el.nextSibling) root.insertBefore(backBottom, en.el.nextSibling);
    else root.appendChild(backBottom);
    scrollToEl(backTop);
  }

  function goMenu(root){
    root.classList.remove('cm-doc');
    root.classList.add('cm-menu');
    var open = root.querySelector('.cm-open');
    if (open) open.classList.remove('cm-open');
    var menu = root.querySelector('.cm-menu-wrap');
    scrollToEl(menu);
  }

  function escapeCm(s){
    return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  window.CardMenu = {build: build, goMenu: goMenu};
})();
