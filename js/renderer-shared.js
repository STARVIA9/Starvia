// Shared renderer utilities (buildTabs, resetM)
// Loaded after reading-helpers.js and before individual/couple/auspicious renderers.
function premiumIsUnlocked(){
  return (typeof isPremiumUnlocked === 'function') ? isPremiumUnlocked() : false;
}

function buildPremiumLockOverlay(title, description){
  return '<div class="lock-overlay">'
    + '<div style="font-size:35px; margin-bottom:10px; filter:drop-shadow(0 2px 5px rgba(0,0,0,0.5));">🔒</div>'
    + '<div style="color:#C9A227; font-size:16px; font-weight:700; margin-bottom:5px;">' + title + '</div>'
    + '<div style="color:#b8a8d8; font-size:13px; margin-bottom:15px; max-width:300px; line-height:1.6;">' + description + '</div>'
    + '<button class="pdf-btn" data-action="open-payment" style="padding:10px 24px; font-size:13px; box-shadow:0 4px 15px rgba(201,162,39,0.3);">ปลดล็อกรีพอร์ตฉบับเต็ม 199/เดือน</button>'
    + '</div>';
}

function premiumLockedCard(className, teaserHtml, title, description, previewText){
  var previewHtml = '';
  if (previewText) {
    previewHtml = '<div class="lock-preview-text">' + previewText + '</div>';
  }
  return '<div class="' + className + ' is-locked">'
    + previewHtml
    + teaserHtml
    + buildPremiumLockOverlay(title || 'เนื้อหาเจาะลึกเฉพาะคุณ (Premium)', description || 'ปลดล็อกรีพอร์ตฉบับเต็มเพื่ออ่านคำวิเคราะห์เชิงลึกและคำแนะนำที่นำไปใช้ได้จริง')
    + '</div>';
}

// ===== Teaser for Locked Tabs =====
// สร้างข้อความ teaser ที่น่าสนใจ ให้ผู้ใช้อยากปลดล็อค
function buildTabTeaser(tb, i, p) {
  // ดึงข้อความจากเนื้อหาเต็ม เอาแค่ 1-2 ประโยคแรก
  var fullContent = '';
  if (tb.secs && tb.secs[0] && tb.secs[0].c) {
    fullContent = String(tb.secs[0].c);
  }

  // Strip HTML tags + decode entities
  var plain = fullContent
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

  // เอาแค่ 120 ตัวอักษรแรก
  var teaserText = plain.length > 120 ? plain.substring(0, 120) + '...' : plain;

  // เพิ่มคำชวนปลดล็อคตามแต่ละแท็บ
  var hooks = {
    'คู่สัมพันธ์': {
      hook: '💕 คุณกับคนรัก...',
      question: 'คุณเข้ากันได้แค่ไหน? ปลดล็อกเพื่อดูคำทำนายความสัมพันธ์เชิงลึก',
      icon: '💞'
    },
    'การงาน': {
      hook: '💼 สายอาชีพที่ใช่...',
      question: 'คุณเหมาะกับงานแบบไหน? ดูเส้นทางอาชีพ + โอกาสที่รออยู่',
      icon: '💼'
    },
    'การเงิน': {
      hook: '💰 พิมพ์เขียวความมั่งคั่ง...',
      question: 'เงินของคุณไหลไปทางไหน? ดูแผนการเงินเฉพาะตัว',
      icon: '💰'
    }
  };

  var label = tb.lb;
  var hook = hooks[label] || {
    hook: '🔮 เนื้อหาเจาะลึก...',
    question: 'ปลดล็อกเพื่อดูคำทำนายเต็ม',
    icon: '✦'
  };

  // สร้าง HTML teaser
  return ''
    + '<div class="teaser-icon">' + hook.icon + '</div>'
    + '<div class="teaser-hook">' + hook.hook + '</div>'
    + '<div class="teaser-content">' + escapeHtml(teaserText) + '</div>'
    + '<div class="teaser-question">' + hook.question + '</div>'
    + '<div class="teaser-cta">🔒 ปลดล็อกเพื่ออ่านต่อ →</div>';
}

function escapeHtml(str) {
  var div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function buildTabs(tid,sid,pre,TB,p,u){
  var tt=document.getElementById(tid), ts2=document.getElementById(sid);
  // Icon map for each tab position
  var tabIcons = ['👤', '💞', '💼', '💰'];

  // ★ ARIA: กำหนด role="tablist" + aria-label ให้กับ container
  if (tt) {
    tt.setAttribute('role', 'tablist');
    if (!tt.getAttribute('aria-label')) {
      tt.setAttribute('aria-label', 'หมวดคำทำนาย');
    }
  }
  
  TB.forEach(function(tb,i){
    var btn=document.createElement('button');
    btn.className='tab'+(i===0?' on':'');
    var lockSpan = '<span class="tab-lock">🔒</span>';
    btn.innerHTML = '<span class="tab-icon">' + (tabIcons[i] || '✦') + '</span><span class="tab-text">' + tb.lb + '</span>' + lockSpan;

    // ★ ARIA: แต่ละ tab button ต้องมี role="tab", aria-selected, aria-controls
    var panelId = pre + i;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', (i === 0) ? 'true' : 'false');
    btn.setAttribute('aria-controls', panelId);
    // tabindex management: roving tabindex pattern — tab ที่ active เท่านั้นที่ tabbable
    btn.setAttribute('tabindex', (i === 0) ? '0' : '-1');
    // ผูก id ของ tab เพื่อให้ panel ใช้ aria-labelledby ชี้กลับมา
    btn.id = (tid || 'tabs') + '-tab-' + i;

    btn.addEventListener('click', function(){
      var nextSec = document.getElementById(pre+i);
      // Smooth tab switching: fade-out old, fade-in new via CSS animation
      document.querySelectorAll('#'+tid+' .tab').forEach(function(t){
        t.classList.remove('on');
        // อัปเดต aria-selected + tabindex พร้อมกัน
        t.setAttribute('aria-selected', 'false');
        t.setAttribute('tabindex', '-1');
      });
      // ★ ARIA: อัปเดต aria-hidden บน panel — panel ที่ไม่ active ให้ซ่อนจาก screen reader
      var prevSecs = document.querySelectorAll('#'+sid+' .sec.on');
      for(var pi=0; pi<prevSecs.length; pi++){
        prevSecs[pi].classList.add('tab-exit');
        prevSecs[pi].classList.remove('on');
        prevSecs[pi].setAttribute('aria-hidden', 'true');
      }
      btn.classList.add('on');
      btn.setAttribute('aria-selected', 'true');
      btn.setAttribute('tabindex', '0');
      nextSec.classList.add('on');
      nextSec.setAttribute('aria-hidden', 'false');
      // Clean up exit class after animation completes
      setTimeout(function(){
        var exits = document.querySelectorAll('#'+sid+' .sec.tab-exit');
        for(var ei=0; ei<exits.length; ei++) exits[ei].classList.remove('tab-exit');
      }, 250);
    });
    tt.appendChild(btn);
    
    var sec=document.createElement('div');
    sec.className='sec'+(i===0?' on':'');
    sec.id=pre+i;

    // ★ ARIA: แต่ละ panel ต้องมี role="tabpanel" + aria-labelledby ชี้กลับไปที่ tab
    sec.setAttribute('role', 'tabpanel');
    sec.setAttribute('aria-labelledby', (tid || 'tabs') + '-tab-' + i);
    // tabpanel ที่ไม่ได้ active ให้ hidden เพื่อให้ screen reader ข้าม
    if (i !== 0) {
      sec.setAttribute('aria-hidden', 'true');
    } else {
      sec.setAttribute('aria-hidden', 'false');
    }

    var isPremiumTab = true; // Option A: ทุกแท็บ = Premium, เฉพาะส่วนสรุปด้านบนที่ฟรี
    var isLocked = isPremiumTab && !premiumIsUnlocked();
    if (isLocked) {
       sec.classList.add('is-locked');
    }

    // ★ Teaser แยกออกมา ไม่อยู่ใน .is-locked เพื่อไม่ให้ overlay ทับ
    if (isLocked) {
      var teaser = buildTabTeaser(tb, i, p);
      if (teaser) {
        sec.insertAdjacentHTML('beforeend', '<div class="lock-preview-text">' + teaser + '</div>');
      }
      // Wrap content ที่จะ blur ใน .locked-content
      var lockedWrapper = document.createElement('div');
      lockedWrapper.className = 'locked-content';
      sec.appendChild(lockedWrapper);
    }

    var html='';
    tb.secs.forEach(function(s){
      html += '<div class="tab-section-card">'
        + '<div class="tsc-header"><span class="tsc-icon">✦</span><span class="tsc-title">' + s.t + '</span></div>'
        + '<div class="tsc-body">';
      if(s.c==='habits'){
        p.hb.forEach(function(h,n){ html+='<div class="hi"><div class="hn">'+(n+1)+'</div><div class="ht">'+h+'</div></div>'; });
      } else {
        html += '<div class="rb">'+s.c+'</div>';
      }
      html += '<div class="tsc-ref"><span class="tsc-ref-dot">🔍</span>' + u.rf + ' ' + s.rf + '</div>'
        + '</div></div>';
    });

    // ใส่ content ใน locked wrapper (ถ้ามี) หรือ sec ตรงๆ (ถ้าฟรี)
    if (isLocked) {
      var lockedWrapperEl = sec.querySelector('.locked-content');
      lockedWrapperEl.innerHTML = html;
      // เพิ่ม overlay ใน locked wrapper
      lockedWrapperEl.insertAdjacentHTML('beforeend', buildPremiumLockOverlay(
        'เนื้อหาเจาะลึกเฉพาะคุณ (Premium)',
        'ปลดล็อกเพื่ออ่านเจาะลึกจุดเปลี่ยนชีวิต วิเคราะห์ 6 ด้าน อดีต-ปัจจุบัน-อนาคต และคำแนะนำที่นำไปใช้ได้จริง'
      ));
    } else {
      sec.innerHTML += html;
    }

    ts2.appendChild(sec);
  });

  // ★ ARIA: keyboard navigation สำหรับ tab list (Arrow Left/Right, Home, End)
  // เป็นไปตาม WAI-ARIA Authoring Practices Guide (tablist pattern)
  if (tt && TB && TB.length > 0) {
    tt.addEventListener('keydown', function(e) {
      // ตรวจสอบ key ที่เกี่ยวข้องเท่านั้น
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' &&
          e.key !== 'Home' && e.key !== 'End') {
        return;
      }
      var tabs = Array.prototype.slice.call(tt.querySelectorAll('[role="tab"]'));
      if (tabs.length === 0) return;
      var currentIdx = tabs.indexOf(document.activeElement);
      // ถ้า focus ยังไม่อยู่ที่ tab ใดเลย ให้ถือว่าอยู่ที่ tab แรก
      if (currentIdx < 0) currentIdx = 0;
      var targetTab = null;
      if (e.key === 'ArrowRight') {
        targetTab = tabs[(currentIdx + 1) % tabs.length];
      } else if (e.key === 'ArrowLeft') {
        targetTab = tabs[(currentIdx - 1 + tabs.length) % tabs.length];
      } else if (e.key === 'Home') {
        targetTab = tabs[0];
      } else if (e.key === 'End') {
        targetTab = tabs[tabs.length - 1];
      }
      if (targetTab) {
        e.preventDefault();
        targetTab.focus();
        // Activate the tab — ใช้ click() เพื่อ trigger handler ที่มีอยู่ (เปลี่ยน aria-selected, tabindex, panel)
        try { targetTab.click(); } catch (_) {}
      }
    });
  }
}

// ===== รายละเอียดแบบหน้ายาว (13 ต.ค.69 พ่อสั่ง: จิ้มครั้งเดียวเห็นหมด) =====
// แทน buildTabs สำหรับรีพอร์ตดูดวงตัวเอง — เรนเดอร์ทั้ง 4 หมวดต่อกันยาวๆ
// ไม่ต้องจิ้มแท็ปข้างในอีก ใช้ teaser/lock เดิมต่อหมวดเหมือน buildTabs
function buildStackedDetail(sid, pre, TB, p, u){
  var host = document.getElementById(sid);
  if (!host || !TB) return;
  var secIcons = ['👤', '💞', '💼', '💰'];
  TB.forEach(function(tb, i){
    var sec = document.createElement('section');
    sec.className = 'stack-sec';
    sec.id = pre + i;
    var isLocked = !premiumIsUnlocked(); // ทุกหมวด = Premium เหมือน buildTabs
    if (isLocked) sec.classList.add('is-locked');
    var html = '<div class="stack-sec-head"><span class="stack-sec-icon" aria-hidden="true">'
      + (secIcons[i] || '✦') + '</span><h3 class="stack-sec-title">' + tb.lb + '</h3></div>';
    if (isLocked) {
      var teaser = buildTabTeaser(tb, i, p);
      if (teaser) html += '<div class="lock-preview-text">' + teaser + '</div>';
      html += '<div class="locked-content">';
    }
    tb.secs.forEach(function(s){
      html += '<div class="tab-section-card">'
        + '<div class="tsc-header"><span class="tsc-icon">✦</span><span class="tsc-title">' + s.t + '</span></div>'
        + '<div class="tsc-body">';
      if (s.c === 'habits') {
        p.hb.forEach(function(h, n){ html += '<div class="hi"><div class="hn">' + (n+1) + '</div><div class="ht">' + h + '</div></div>'; });
      } else {
        html += '<div class="rb">' + s.c + '</div>';
      }
      html += '<div class="tsc-ref"><span class="tsc-ref-dot">🔍</span>' + u.rf + ' ' + s.rf + '</div>'
        + '</div></div>';
    });
    if (isLocked) {
      html += buildPremiumLockOverlay(
        'เนื้อหาเจาะลึกเฉพาะคุณ (Premium)',
        'ปลดล็อกเพื่ออ่านเจาะลึกจุดเปลี่ยนชีวิต วิเคราะห์ 6 ด้าน อดีต-ปัจจุบัน-อนาคต และคำแนะนำที่นำไปใช้ได้จริง'
      ) + '</div>';
    }
    sec.innerHTML = html;
    host.appendChild(sec);
  });
}

// ===== แผนปรับสมดุลธาตุและพลังงาน 7 วัน (ฟรีสำหรับทุกคน) =====
// Shared between individual reading (mode 0) and auspicious reading (mode 2)
// Data: Modern urban energy habits — boundaries, digital detox, focus reset, social recharge
function buildVinaiSection(p, now) {
  if (!now) now = new Date();
  var VINAI = {
    'ไฟ': {
      title: '🔥 แผนปรับสมดุลพลังงานธาตุไฟ',
      subtitle: 'เปลี่ยนความเร่งรีบและอาการหัวร้อน เป็นพลังโฟกัสที่คมชัด',
      steps: [
        { icon: '☕', name: 'Social Recharge — ส่งต่อพลังบวกเล็กๆ', action: 'เลี้ยงกาแฟหรือเครื่องดื่มเย็นๆ เพื่อนร่วมงาน 1 แก้ว หรือทักชมคนที่ช่วยปิดงานด้วยกัน — ธาตุไฟที่แบ่งความอบอุ่นจะดึงดูดพันธมิตรดีๆ', why: 'ลดความตึงเครียดจากการลุยงานหนักและเปิดรับคอนเนกชันที่ซัพพอร์ตกันจริง', level: 'พลังทีมเวิร์ก · เติมความเย็นให้จังหวะงาน' },
        { icon: '🔕', name: 'Boundaries — ปิดแจ้งเตือนงานหลัง 2 ทุ่ม', action: 'ตั้งโหมด Do Not Disturb ให้แชต LINE งานหลัง 20:00 น. แล้วเคลียร์ Top 3 งานสำคัญแค่ช่วงเช้า', why: 'ไฟที่เปิดตลอดเวลาจะ burnout ไว การมีเส้นแบ่งเวลาทำงานช่วยรักษาไฟสร้างสรรค์ได้ยาวกว่า', level: 'ขอบเขตเวลา · กันภาวะหมดไฟ' },
        { icon: '🧊', name: 'Cool-Down — กฎ 15 นาทีเมื่อแชตเริ่มตึง', action: 'ถ้าเจอข้อความที่ทำให้อยากสวนกลับทันที ให้วางมือถือพัก 15 นาที ดื่มน้ำเย็น แล้วค่อยตอบด้วยข้อเท็จจริง', why: 'เว้นจังหวะคูลดาวน์ช่วยลดความขัดแย้งในทีมและความสัมพันธ์โดยไม่เสียความน่าเชื่อถือ', level: 'คุมจังหวะอารมณ์ · สื่อสารอย่างมืออาชีพ' },
        { icon: '🌬️', name: 'Mindful Reset — รีเซ็ตลมหายใจ 5 นาที', action: 'นั่งห่างจากหน้าจอ 5 นาที หายใจเข้า 4 วินาที ออก 6 วินาที ปล่อยความเร่งรีบลงก่อนเริ่มช่วงถัดไป', why: 'รีเซ็ตระบบประสาทให้สมองกลับมาคมชัด ตัดสินใจเรื่องเงินและงานได้แม่นขึ้น', level: 'สมดุลพลังใจ · รีเซ็ต 5 นาที/วัน' }
      ],
      weekChallenge: '🎯 แผนปรับพลัง 7 วันธาตุไฟ:\nจันทร์: เลือกงานหลัก 1 ชิ้นแล้วปิดให้จบก่อนเปิดแท็บใหม่\nอังคาร: เลี้ยงกาแฟหรือส่งข้อความขอบคุณเพื่อนร่วมงาน 1 คน\nพุธ: ใช้กฎพัก 15 นาทีก่อนตอบแชตหรืออีเมลที่ทำให้หงุดหงิด\nพฤหัส: ปิดแจ้งเตือนแชตงานหลัง 20:00 น. ทั้งคืน\nศุกร์: แชร์ไอเดียหรือเครื่องมือช่วยงานดีๆ ให้คนในทีม\nเสาร์: พักหน้าจอ 1 ชั่วโมงเต็ม ออกไปยืดเส้นยืดสายนอกบ้าน\nอาทิตย์: ทำ brain dump 5 นาที แล้วเลือก 3 เรื่องที่ภูมิใจในสัปดาห์นี้'
    },
    'น้ำ': {
      title: '💧 แผนปรับสมดุลพลังงานธาตุน้ำ',
      subtitle: 'เปลี่ยนความอ่อนไหวและการแบกอารมณ์คนอื่น เป็นความนิ่งที่มั่นใจ',
      steps: [
        { icon: '🎧', name: 'Emotional Hygiene — เติมพลังตัวเองก่อนซับพอร์ตใคร', action: 'ก่อนรับฟังปัญหาของเพื่อนหรือคนรัก ลองเช็กแบตใจตัวเองก่อน ถ้าล้าให้บอกตรงๆ ว่าขอพัก 30 นาที', why: 'คนธาตุน้ำดูดซับบรรยากาศรอบตัวไว การเช็กอินตัวเองช่วยไม่ให้ใจหมดแรงแทนคนอื่น', level: 'เซฟโซนตัวเอง · ดูแลพลังงานใจ' },
        { icon: '🛡️', name: 'Healthy Boundaries — กล้าพูดว่าขอเช็กตารางก่อน', action: 'ฝึกตอบคำขอที่ไม่เร่งด่วนด้วยคำว่า "ขอเช็กงานที่ค้างก่อนนะ เดี๋ยวตอบกลับเย็นนี้" แทนการรับปากทันที', why: 'ลดการแบกภาระเกินตัว และสร้างความสัมพันธ์ที่เคารพเวลาซึ่งกันและกัน', level: 'ขอบเขตที่ชัด · ไม่ฝืนเอาใจทุกคน' },
        { icon: '📝', name: 'Brain Dump — ระบายความกังวลลงกระดาษ', action: 'ก่อนนอน 5 นาที จดเรื่องที่วนในหัวทั้งหมดลงโน้ต เพื่อแยกให้ออกว่าเรื่องไหนคุมได้ เรื่องไหนควรวางลง', why: 'เปลี่ยนความรู้สึกค้างคาให้เป็นภาพที่จับต้องได้ ช่วยให้หลับลึกขึ้นโดยไม่เก็บไปฝัน', level: 'เคลียร์พื้นที่หัว · ก่อนเข้านอน' },
        { icon: '🛁', name: 'Mindful Reset — ล้างความล้าหลังเลิกงาน', action: 'อาบน้ำอุ่น เปิดเพลย์ลิสต์ที่ชอบ 10 นาที และวางมือถือไว้นอกระยะเอื้อมเพื่อตัดโหมดงานออกจากใจ', why: 'สร้างสัญญาณให้ร่างกายรู้ว่าหมดเวลางานแล้ว พลังงานจะฟื้นตัวไวในเช้าวันถัดไป', level: 'สมดุลอารมณ์ · คืนความโปร่งสบาย' }
      ],
      weekChallenge: '🎯 แผนปรับพลัง 7 วันธาตุน้ำ:\nจันทร์: เช็กพลังใจตัวเองก่อนรับปากช่วยงานเพิ่ม\nอังคาร: อาบน้ำอุ่นและวางมือถือห่างเตียง 20 นาทีก่อนนอน\nพุธ: พูดความต้องการของตัวเองตรงๆ 1 เรื่องโดยไม่เกรงใจเกินเหตุ\nพฤหัส: ทำ brain dump 5 นาที เขียนสิ่งที่อยากวางลงในสัปดาห์นี้\nศุกร์: ส่งของว่างหรือกาแฟให้เพื่อนที่กำลังงานยุ่งเพื่อเติมพลังใจ\nเสาร์: ใช้เวลาคนเดียวแบบเงียบๆ 1 ชั่วโมงโดยไม่ไถฟีดโซเชียล\nอาทิตย์: จด 3 เรื่องเล็กๆ ที่รู้สึกขอบคุณตัวเองในสัปดาห์นี้'
    },
    'ลม': {
      title: '💨 แผนปรับสมดุลพลังงานธาตุลม',
      subtitle: 'เปลี่ยนไอเดียล้นหัวและโฟกัสกระจัดกระจาย ให้เป็นผลงานที่จับต้องได้',
      steps: [
        { icon: '📋', name: 'Brain Dump — เทไอเดียออกจากหัวใน 5 นาที', action: 'เปิดโน้ตเขียนทุกอย่างที่คิดค้างไว้ใน 5 นาที แล้ววงกลมแค่ 1 งานที่จะทำจริงวันนี้ ที่เหลือเก็บเข้า backlog', why: 'คนธาตุลมหัวแล่นเร็วแต่ลืมง่าย การเทออกจากหัวช่วยลดความล้าทางสมองทันที', level: 'จัดระเบียบไอเดีย · โฟกัสทีละเรื่อง' },
        { icon: '⏱️', name: 'Deep Focus — บล็อกเวลาปิดแจ้งเตือน 45 นาที', action: 'ปิดแจ้งเตือนแชตและป๊อปอัปทั้งหมด 45 นาที เพื่อลุยงานสำคัญ 1 ชิ้นให้เสร็จเป็นรูปธรรม', why: 'เปลี่ยนความคิดฟุ้งหลายทางให้กลายเป็นผลลัพธ์จริงที่สร้างความก้าวหน้าและรายได้', level: 'โฟกัสเชิงลึก · 45 นาที/วัน' },
        { icon: '🤝', name: 'Value Share — ส่งต่อเทมเพลตหรือทริคที่เวิร์ก', action: 'แชร์สรุปความรู้ เทมเพลต หรือลิงก์ดีๆ ให้เพื่อนร่วมงาน 1 อย่าง เพื่อเปลี่ยนไอเดียให้เป็นคุณค่ากับคนรอบตัว', why: 'การส่งต่อสิ่งที่ใช้ได้จริงช่วยเสริมความน่าเชื่อถือและเปิดโอกาสใหม่เข้ามาเสมอ', level: 'พลังเครือข่าย · สร้างคอนเนกชันคุณภาพ' },
        { icon: '🌿', name: 'Digital Detox — พักฟีดโซเชียลช่วงค่ำ', action: 'งดไถฟีดรับข่าวหรือดราม่าหลัง 21:00 น. แล้วเปลี่ยนไปยืดเหยียดหรืออ่านหนังสือเบาๆ 10 นาที', why: 'หยุดรับข้อมูลล้นเกินก่อนนอน เพื่อให้สมองได้ประมวลผลและตื่นมาแบบหัวโล่ง', level: 'สมดุลข้อมูล · พักสมองยามค่ำ' }
      ],
      weekChallenge: '🎯 แผนปรับพลัง 7 วันธาตุลม:\nจันทร์: ทำ brain dump 5 นาที แล้วเลือกปิด 1 งานให้จบจริง\nอังคาร: แชร์ทริคหรือเทมเพลตดีๆ ให้เพื่อนร่วมงาน 1 คน\nพุธ: เว้นจังหวะ 1 ลมหายใจก่อนตอบแชตสำคัญ เพื่อเช็กความชัดเจน\nพฤหัส: บล็อกเวลา Deep Focus 45 นาทีแบบปิดแจ้งเตือนทั้งหมด\nศุกร์: ลบไฟล์หรือเคลียร์แท็บเบราว์เซอร์ที่ค้างเกิน 20 แท็บ\nเสาร์: งดไถโซเชียล 2 ชั่วโมง ออกไปคาเฟ่หรือเดินเล่นเปลี่ยนบรรยากาศ\nอาทิตย์: รีวิวเป้าหมายสัปดาห์หน้าแบบกระชับไม่เกิน 3 ข้อ'
    },
    'ดิน': {
      title: '🪨 แผนปรับสมดุลพลังงานธาตุดิน',
      subtitle: 'เปลี่ยนความตึงและนิสัยแบกทุกอย่างคนเดียว ให้เบาและยืดหยุ่นขึ้น',
      steps: [
        { icon: '🤲', name: 'Delegate & Share — แบ่งงานที่ไม่ต้องแบกเอง', action: 'เลือก 1 งานหรือ 1 ธุระที่เคยทำคนเดียว แล้วส่งต่อให้ทีมหรือใช้ตัวช่วยจัดการ เพื่อคืนเวลาให้ตัวเอง', why: 'คนธาตุดินมักเชื่อมือตัวเองที่สุดจนเหนื่อยสะสม การแบ่งงานช่วยให้ระบบโตต่อได้จริง', level: 'ลดภาระสะสม · บริหารพลังอย่างฉลาด' },
        { icon: '🌙', name: 'Hard Stop — ปิดคอมตรงเวลาและเคารพเวลาพัก', action: 'ตั้งเวลาปิดโหมดงานให้ชัด และไม่เปิดไฟล์งานเช็กซ้ำก่อนนอน เพื่อให้สมองแยกเวลาพักออกจากหน้าที่', why: 'ความมั่นคงระยะยาวไม่ได้วัดจากชั่วโมงทำงาน แต่มาจากคุณภาพการฟื้นตัวทุกคืน', level: 'วินัยการพัก · ยั่งยืนระยะยาว' },
        { icon: '💬', name: 'Warm Check-in — พูดคำชมให้คนใกล้ตัวได้ยิน', action: 'บอกขอบคุณหรือชมคนใกล้ตัว 1 ประโยคตรงๆ เช่น "วันนี้เธอเก่งมาก" หรือ "ขอบคุณที่ช่วยซัพพอร์ตนะ"', why: 'คนธาตุดินเก่งเรื่องลงมือทำแต่มักพูดความรู้สึกน้อย คำพูดสั้นๆ ช่วยให้ความสัมพันธ์อุ่นขึ้นทันที', level: 'เชื่อมใจคนใกล้ตัว · สื่อสารความรู้สึก' },
        { icon: '🚶', name: 'Mindful Reset — ยืดเหยียดและขยับตัว 10 นาที', action: 'ลุกจากเก้าอี้เดินเปลี่ยนมุมหรือยืดกล้ามเนื้อคอบ่าไหล่ 10 นาที โดยไม่ถือมือถือไปด้วย', why: 'คลายความตึงตัวของร่างกายที่นั่งโฟกัสนาน ช่วยให้คิดทางออกใหม่ๆ ได้ไวขึ้น', level: 'สมดุลร่างกาย · เติมความยืดหยุ่น' }
      ],
      weekChallenge: '🎯 แผนปรับพลัง 7 วันธาตุดิน:\nจันทร์: มอบหมายหรือแบ่งงาน 1 อย่างที่เคยแบกไว้คนเดียว\nอังคาร: ปิดคอมตามเวลาที่ตั้งไว้ แล้วพักสายตาจากหน้าจอ 30 นาที\nพุธ: เคลียร์พื้นที่โต๊ะทำงานหรือกระเป๋าให้โล่งขึ้น 1 จุด\nพฤหัส: พูดขอบคุณหรือชมคนในทีม/คนใกล้ตัว 1 คนอย่างจริงใจ\nศุกร์: ลุกเดินยืดเส้นยืดสาย 10 นาทีช่วงบ่ายโดยไม่พกมือถือ\nเสาร์: ให้รางวัลตัวเองด้วยมื้ออร่อยหรือกิจกรรมผ่อนคลายนอกรูทีน\nอาทิตย์: รีวิวงบการเงินสัปดาห์นี้แบบสบายๆ 5 นาที แล้วพักผ่อนเต็มที่'
    }
  };

  var vinai = VINAI[p.el] || VINAI['ไฟ'];
  // Add structured days array for the 7-day cosmic challenge
  vinai.days = [
    { day: 'จันทร์', action: vinai.weekChallenge.split('\n')[1].replace('จันทร์: ', '') },
    { day: 'อังคาร', action: vinai.weekChallenge.split('\n')[2].replace('อังคาร: ', '') },
    { day: 'พุธ', action: vinai.weekChallenge.split('\n')[3].replace('พุธ: ', '') },
    { day: 'พฤหัสบดี', action: vinai.weekChallenge.split('\n')[4].replace('พฤหัส: ', '') },
    { day: 'ศุกร์', action: vinai.weekChallenge.split('\n')[5].replace('ศุกร์: ', '') },
    { day: 'เสาร์', action: vinai.weekChallenge.split('\n')[6].replace('เสาร์: ', '') },
    { day: 'อาทิตย์', action: vinai.weekChallenge.split('\n')[7].replace('อาทิตย์: ', '') }
  ];

  var html = '<div class="ausp-vinai-card">'
    + '<div class="avc-header">'
    + '<div class="avc-title">' + vinai.title + '</div>'
    + '<div class="avc-subtitle">' + vinai.subtitle + '</div>'
    + '</div>';

  vinai.steps.forEach(function(step) {
    html += '<div class="avc-step">'
      + '<div class="avc-step-icon">' + step.icon + '</div>'
      + '<div class="avc-step-content">'
      + '<div class="avc-step-name">' + step.name + '</div>'
      + '<div class="avc-step-action">' + step.action + '</div>'
      + '<div class="avc-step-why">เหตุผล: ' + step.why + '</div>'
      + (step.level ? '<div class="avc-step-level">✦ ' + step.level + '</div>' : '')
      + '</div></div>';
  });

  // ===== แผนปรับพลัง 7 วัน — รูทีนปรับพลังงานสำหรับคนเมือง =====
  var daysHtml = '';
  var dayIcons = ['🌄','🌞','🌤','🌅','🌇','🌙','✨'];
  vinai.days.forEach(function(d, i) {
    daysHtml += '<div class="avc-day-compact">'
      + '<div class="avc-day-num">' + dayIcons[i] + ' ' + (i + 1) + '</div>'
      + '<div class="avc-day-content">'
      + '<div class="avc-day-label">' + d.day + '</div>'
      + '<div class="avc-day-action">' + d.action + '</div>'
      + '</div></div>';
  });

  var elName = p.el || 'ธาตุ';
  html += '<div class="avc-challenge">'
    + '<div class="avc-challenge-title">✨ แผนปรับพลังธาตุ 7 วัน (' + elName + ')<span>เริ่มจากวันนี้ — ทำวันละนิด</span></div>'
    + '<div class="avc-dharma-blessing">"รูทีนเล็กๆ ที่ทำได้จริงในชีวิตประจำวัน คือวิธีคืนความนิ่งและความมั่นใจให้พลังงานของคุณ"</div>'
    + '<div class="avc-days-grid">' + daysHtml + '</div>'
    + '<div class="avc-dharma-seal">✦ ขอให้จังหวะชีวิตในสัปดาห์นี้คล่องตัวและเบาใจขึ้นในทุกก้าว</div>'
    + '</div>'
    + '<div class="avc-ref">4 แกนปรับพลังคนเมือง — เติมพลังทีม → ตั้งขอบเขตชัด → รีเซ็ตอารมณ์ → โฟกัสสมดุล</div>'
    + '</div>';
  return html;
}

function resetM(mode){
  var fc=['fc0','fc1','fc2'][mode], r=['r0','r1','r2'][mode];
  if (document.body && document.body.classList) document.body.classList.remove('has-report');

  // ✨ Smooth transition: fade out report first
  var reportEl = document.getElementById(r);
  reportEl.style.transition = 'opacity .3s ease, transform .3s ease';
  reportEl.style.opacity = '0';
  reportEl.style.transform = 'translateY(10px)';

  setTimeout(function(){
    reportEl.innerHTML='';
    reportEl.style.opacity = '';
    reportEl.style.transform = '';
    reportEl.style.transition = '';

    // Show form with fade-in
    var formCard = document.getElementById(fc);
    formCard.style.opacity = '0';
    formCard.style.transition = 'opacity .4s ease';
    formCard.style.display='block';
    requestAnimationFrame(function(){
      formCard.style.opacity = '1';
    });

    setTimeout(function(){
      formCard.style.opacity = '';
      formCard.style.transition = '';
    }, 400);

    scrollTo({top:0,behavior:'smooth'});
  }, 300);
}

// ponytail: one clear path for all modes — wipe mode inputs + saved state, then show form
var CLEAR_FIELDS = [['n0','g0','d0','t0'],['n1a','g1a','d1a','t1a','n1b','g1b','d1b','t1b'],['n2','g2','d2']];
function clearM(mode){
  var fields = CLEAR_FIELDS[mode] || [];
  for(var i=0;i<fields.length;i++){
    var el = document.getElementById(fields[i]);
    if(el) el.value = '';
  }
  try {
    var raw = localStorage.getItem('starvia_form_state_v1');
    if(raw){
      var s = JSON.parse(raw);
      for(var j=0;j<fields.length;j++){ delete s[fields[j]]; }
      localStorage.setItem('starvia_form_state_v1', JSON.stringify(s));
    }
  } catch(_){}
  resetM(mode);
}

// ===== Daily Reading Quota (12 ต.ค.69) =====
// ฟรีวันละ 3 ดวง (ทุกโหมดรวมกัน) พรีเมียมไม่จำกัด แชร์แลกเพิ่มได้สูงสุด +2/วัน
// pattern เดียวกับ tarot free tier (starvia_tarot_count)
var READ_FREE_PER_DAY = 3;
var READ_BONUS_PER_DAY = 2;
var READ_COUNT_KEY = 'starvia_read_count';

function readQuotaToday(){
  var d = new Date();
  var today = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  var data = { date: today, count: 0, bonus: 0 };
  try {
    var raw = localStorage.getItem(READ_COUNT_KEY);
    if (raw) {
      var s = JSON.parse(raw);
      if (s && s.date === today) {
        data.count = s.count | 0;
        data.bonus = Math.min(s.bonus | 0, READ_BONUS_PER_DAY);
      }
    }
  } catch (_) {}
  return data;
}

function getDailyReadCount(){ return readQuotaToday().count; }

function getRemainingReads(){
  var q = readQuotaToday();
  return Math.max(0, READ_FREE_PER_DAY + q.bonus - q.count);
}

function canReadFree(){ return getRemainingReads() > 0; }

function incrementDailyReadCount(){
  var q = readQuotaToday();
  q.count++;
  try { localStorage.setItem(READ_COUNT_KEY, JSON.stringify(q)); } catch (_) {}
  updateQuotaMeters();
}

function grantShareBonus(){
  var q = readQuotaToday();
  if (q.bonus >= READ_BONUS_PER_DAY) return false;
  q.bonus++;
  try { localStorage.setItem(READ_COUNT_KEY, JSON.stringify(q)); } catch (_) {}
  updateQuotaMeters();
  return true;
}

function updateQuotaMeters(){
  var premium = false;
  try { if (typeof premiumIsUnlocked === 'function' && premiumIsUnlocked()) premium = true; } catch (_) {}
  var left = getRemainingReads();
  var ids = ['q0', 'q1', 'q2'];
  for (var i = 0; i < ids.length; i++) {
    var el = (typeof document !== 'undefined') ? document.getElementById(ids[i]) : null;
    if (el) el.textContent = premium ? 'สมาชิก: ดูไม่จำกัด ✦' : 'โควต้าดูฟรีวันนี้ เหลือ ' + left + '/' + READ_FREE_PER_DAY + ' ดวง';
  }
}

// การ์ดล็อกเมื่อโควต้าหมด — มีทางออก 2 ทาง (จ่าย / แชร์แลกเพิ่ม)
function renderQuotaLock(wrap){
  var bonusLeft = READ_BONUS_PER_DAY - readQuotaToday().bonus;
  wrap.innerHTML = '<div class="mc"><div class="mc-l">✦ โควต้าวันนี้หมดแล้ว ✦</div>'
    + '<div class="mc-t">"พักเบรกเติมพลังสักนิด — วันนี้คุณเปิดดูครบโควต้าฟรีแล้ว"</div>'
    + '<p style="font-size:14px;line-height:1.9;color:var(--tx2)">วันนี้เปิดดูครบ ' + READ_FREE_PER_DAY + ' ครั้งแล้ว รอรีเซ็ตพรุ่งนี้ หรือปลดล็อกดูได้ไม่จำกัดทันที</p>'
    + '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px">'
    + '<button class="rbtn rbtn-clear" data-action="open-payment">✦ ปลดล็อกไม่จำกัด 199/เดือน</button>'
    + (bonusLeft > 0 ? '<button class="rbtn" data-action="quota-share">📤 แชร์แลกดูเพิ่ม (เหลือ ' + bonusLeft + ')</button>' : '')
    + '</div></div>';
  if (typeof CardMenu !== 'undefined' && CardMenu.build) { try { CardMenu.build(wrap.id); } catch (_) {} }
}

// ═══ Lottery Results Card (cached in-flight promise prevents double-fetch) ═══
var _lotteryInFlight = null;
var _lotteryCache = null;

function fetchLotteryResults(apiBase) {
  if (_lotteryCache) return Promise.resolve(_lotteryCache);
  if (_lotteryInFlight) return _lotteryInFlight;
  _lotteryInFlight = fetch(apiBase + '/lottery/results')
    .then(function(r){ return r.json(); })
    .then(function(data){
      _lotteryInFlight = null;
      if (data && data.available && data.firstPrize) {
        _lotteryCache = data;
      }
      return data;
    })
    .catch(function(err){
      _lotteryInFlight = null;
      throw err;
    });
  return _lotteryInFlight;
}

function loadLotteryResults(){
  var section = document.getElementById('lottery-results-section');
  if(!section) return;
  if (!_lotteryCache && !section.querySelector('.lottery-card')) {
    section.innerHTML = '<div class="lottery-loading">🎰 กำลังโหลดผลสลาก...</div>';
  }
  var apiBase = (window.STARVIA_CONFIG && window.STARVIA_CONFIG.apiBaseUrl) || '/v1';
  fetchLotteryResults(apiBase)
    .then(function(data){
      var target = document.getElementById('lottery-results-section');
      if (!target) return;
      if(!data || !data.available || !data.firstPrize){
        var now = new Date(), day = now.getDate(), h = now.getHours();
        if((day === 1 || day === 16) && h >= 16){
          target.innerHTML = '<div class="lottery-waiting">'
            + '<div class="lottery-header">🎰 ผลสลากกินแบ่งรัฐบาล</div>'
            + '<p style="text-align:center;color:var(--tx2);font-size:13px;padding:14px;">⏳ กำลังรอผลการออกรางวัล... ระบบจะอัปเดตให้อัตโนมัติ</p></div>';
          setTimeout(loadLotteryResults, 30000);
        } else {
          target.innerHTML = '<div class="lottery-empty">'
            + '<div class="lottery-header">🎰 ผลสลากกินแบ่งรัฐบาล</div>'
            + '<p style="text-align:center;color:var(--tx2);font-size:13px;padding:14px;">ยังไม่มีผลหวยงวดล่าสุด — รออัปเดตเมื่อมีการออกรางวัล</p></div>';
        }
        return;
      }
      var dd = data.displayDate || {};
      var yr = dd.year ? (parseInt(dd.year,10)+543) : '';
      var dateStr = (dd.date||'')+'/'+(dd.month||'')+'/'+yr;
      var esc = (typeof escapeHtml === 'function') ? escapeHtml : function(s){ return String(s == null ? '' : s); };
      var html = '<div class="lottery-card">'
        + '<div class="lottery-header">🎰 ผลสลากกินแบ่งรัฐบาล</div>'
        + '<div class="lottery-date">งวดวันที่ ' + esc(dateStr) + '</div>'
        + '<div class="lottery-prize first-prize">'
        + '<div class="lp-label">รางวัลที่ 1</div>'
        + '<div class="lp-number">' + esc(data.firstPrize) + '</div>'
        + '<div class="lp-amount">6,000,000 บาท</div></div>'
        + '<div class="lottery-grid">'
        + '<div class="lottery-sub"><span class="ls-label">เลขหน้า 3 ตัว</span><span class="ls-nums">' + esc((data.last3f||[]).join(' · ')) + '</span></div>'
        + '<div class="lottery-sub"><span class="ls-label">เลขท้าย 3 ตัว</span><span class="ls-nums">' + esc((data.last3b||[]).join(' · ')) + '</span></div>'
        + '<div class="lottery-sub"><span class="ls-label">เลขท้าย 2 ตัว</span><span class="ls-nums">' + esc((data.last2||[]).join(' · ')) + '</span></div></div>'
        + '<div class="lottery-note">ข้อมูลจากสำนักงานสลากกินแบ่งรัฐบาล</div></div>';
      target.innerHTML = html;
    })
    .catch(function(){
      var target = document.getElementById('lottery-results-section');
      if (target) target.innerHTML = '';
    });
}

// Auto-load after report renders
(function(){
  var _origRenderInd = window.renderInd;
  if(typeof renderInd === 'function'){
    renderInd = function(){
      _origRenderInd.apply(this, arguments);
      setTimeout(loadLotteryResults, 600);
    };
  }
})();
