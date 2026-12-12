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
        'ปลดล็อกเพื่ออ่านกระจกกรรม วิเคราะห์ 6 ด้าน อดีต-ปัจจุบัน-อนาคต และคำแนะนำที่นำไปใช้ได้จริง'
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
        'ปลดล็อกเพื่ออ่านกระจกกรรม วิเคราะห์ 6 ด้าน อดีต-ปัจจุบัน-อนาคต และคำแนะนำที่นำไปใช้ได้จริง'
      ) + '</div>';
    }
    sec.innerHTML = html;
    host.appendChild(sec);
  });
}

// ===== แผนปรับสมดุลธาตุและพลังงาน 7 วัน (ฟรีสำหรับทุกคน) =====
// Shared between individual reading (mode 0) and auspicious reading (mode 2)
// Data: การแบ่งปัน · ความตั้งมั่น · พลังความปรารถนาดี · สติและมุมมอง — personalized by birth element
function buildVinaiSection(p, now) {
  if (!now) now = new Date();
  var nextPeakCycle = (typeof getNextWanPhra === 'function') ? getNextWanPhra(now) : { dateStr: 'เช็คปฏิทิน', dayName: '' };
  var VINAI = {
    'ไฟ': {
      title: '🔥 แผนปรับสมดุลพลังงานธาตุไฟ',
      subtitle: 'เปลี่ยนความร้อนแรงเป็นพลังนำทางที่มั่นคง',
      steps: [
        { icon: '💧', name: 'การแบ่งปัน — เติมพลังความเย็น', action: 'แบ่งปันน้ำดื่ม 3 ขวดให้คนทำงานกลางแดด รปภ. หรือแม่บ้าน — ธาตุไฟเสริมธาตุน้ำ = ลดความร้อนรุ่มในใจ', why: 'การส่งต่อสิ่งจำเป็นช่วยปรับคลื่นอารมณ์ให้สมดุลและเปิดรับพลังงานบวก', level: 'การแบ่งปันรอบตัว · พลังงานแห่งความใส่ใจ' },
        { icon: '✨', name: 'ความตั้งมั่น + จูนพลังวันจันทรคติเด่น', action: 'ตั้งเจตนาชัดเจนทุกเช้า — และจูนพลังจิตในวันจันทรคติเด่นถัดไป ' + nextPeakCycle.dateStr + ' (' + nextPeakCycle.dayName + ')', why: 'การตั้งเป้าหมายชัดเจนช่วยรวมพลังไฟที่กระจัดกระจายให้เป็นโฟกัสที่ทรงพลัง', level: 'ความตั้งมั่นรายวัน + จูนพลังวันจันทรคติเด่น' },
        { icon: '💛', name: 'ความปรารถนาดี — ดับไฟอารมณ์ในใจ', action: 'ก่อนนอนคืนนี้ หลับตา 3 นาที หายใจลึกๆ แล้วบอกตัวเองว่า "ฉันมีความสุข ฉันปลอดภัย ฉันส่งพลังงานดีออกไป"', why: 'การส่งพลังงานดีให้ตัวเองช่วยปรับคลื่นสมอง หลับลึก ตื่นมาสดใส', level: 'พลังงานจักรวาล · เริ่มจากตัวเองแล้วขยายสู่คนรอบข้าง' },
        { icon: '🧠', name: 'สติและมุมมอง — กำหนดลมหายใจ', action: 'นั่งนิ่ง 5 นาที หายใจเข้า-ออกช้าๆ ไม่บังคับลม ปล่อยให้ใจนิ่งเอง — ความคิดฟุ้งก็แค่กลับมาที่ลมหายใจ', why: 'การกำหนดลมหายใจช่วยปรับคลื่นสมองให้นิ่ง พลังงานที่ดีจะไหลเวียนได้สะดวก', level: 'สมดุลความคิด · ฝึกหายใจมีสติ 5-10 นาที/วัน' }
      ],
      weekChallenge: '🎯 แผนปรับพลัง 7 วันธาตุไฟ:\nจันทร์: นั่งนิ่ง 3 นาทีก่อนเริ่มงาน ตั้งโฟกัสให้นิ่ง\nอังคาร: แบ่งปันน้ำดื่ม 1 ขวดกับคนทำงานกลางแดด\nพุธ: ส่งพลังความปรารถนาดีให้คนที่ทำให้หงุดหงิด 3 นาที\nพฤหัส: งดพูดคำร้อนตลอดวัน สื่อสารอย่างใจเย็น\nศุกร์: แชร์ความรู้ 1 เรื่องให้คนที่ต้องการ\nเสาร์: ฝึกหายใจสงบใจ 10 นาที + เข้านอนก่อน 4 ทุ่ม\nอาทิตย์: เขียน 3 สิ่งที่ขอบคุณ + ส่งพลังบวกให้คนรอบตัว'
    },
    'น้ำ': {
      title: '💧 แผนปรับสมดุลพลังงานธาตุน้ำ',
      subtitle: 'เปลี่ยนความอ่อนไหวเป็นความเข้าใจที่ลุ่มลึก',
      steps: [
        { icon: '🍲', name: 'การแบ่งปัน — เติมความอบอุ่นให้ผู้คน', action: 'แบ่งปันอาหารหรือขนมให้ผู้สูงอายุหรือเด็กที่อยู่ใกล้ตัว — ธาตุน้ำหล่อเลี้ยงชีวิตและเชื่อมใจผู้คน', why: 'การแบ่งปันสิ่งจำเป็นด้วยใจที่เปิดกว้างช่วยสร้างคลื่นความอบอุ่นรอบตัว', level: 'การแบ่งปันรอบตัว · พลังงานแห่งความห่วงใย' },
        { icon: '✨', name: 'ความตั้งมั่น + งดคำพูดลบ 7 วัน', action: 'รักษาความใสของใจทุกวัน — และงดพูดคำลบหรือตำหนิผู้อื่น 7 วันติด ไม่ว่าสถานการณ์จะตึงเครียดแค่ไหน', why: 'น้ำนิ่ง = ใจนิ่ง การงดคำพูดลบ 7 วันช่วยลดแรงปะทะทางคำพูดและดึงดูดมิตรภาพ', level: 'ความตั้งมั่นรายวัน + สื่อสารเชิงบวก 7 วัน' },
        { icon: '💛', name: 'ความปรารถนาดี — เติมพลังให้ตัวเองก่อน', action: 'ก่อนนอนคืนนี้ หลับตา 3 นาที แล้วพูดกับตัวเองเบาๆ: "ขอให้ใจฉันสงบ เบาสบาย และปลอดภัยจากความกังวลทั้งปวง"', why: 'คนธาตุน้ำรับอารมณ์คนอื่นมาเยอะ — ต้องเติมพลังงานดีให้ตัวเองก่อน จึงจะมีแรงดูแลคนอื่น', level: 'คลื่นพลังใจ · เริ่มจากตัวเอง → คนใกล้ชิด → คนรอบข้าง' },
        { icon: '🧠', name: 'สติและมุมมอง — สังเกตคลื่นอารมณ์', action: 'เมื่อรู้สึกท่วมท้น หยุดถามตัวเองว่า: "ความรู้สึกนี้จะอยู่ตลอดไปไหม?" — เห็นว่าอารมณ์มาแล้วก็ผ่านไป ไม่ต้องจม', why: 'ทุกความรู้สึกเปลี่ยนแปลงตามเวลา การเห็นจังหวะขึ้นลงช่วยให้อยู่เหนืออารมณ์ได้', level: 'มุมมองสมดุล · สังเกตอารมณ์โดยไม่ตัดสิน' }
      ],
      weekChallenge: '🎯 แผนปรับพลัง 7 วันธาตุน้ำ:\nจันทร์: ให้เวลาคนที่ต้องการคนรับฟัง 15 นาที แค่ฟังไม่ต้องแก้\nอังคาร: ส่งพลังงานดีให้ตัวเอง 3 นาทีก่อนนอน\nพุธ: งดคำพูดลบวันแรก — ถ้าเผลอ หยุดแล้วเปลี่ยนเรื่อง\nพฤหัส: ตั้งใจสงบใจเต็มวัน + เขียน "วันนี้ปล่อยวางอะไรได้ 1 อย่าง"\nศุกร์: แบ่งปันอาหาร/ขนมให้ผู้สูงอายุหรือเด็ก 1 คน\nเสาร์: ฝึกหายใจสงบใจ 5 นาที กำหนดจังหวะช้าๆ\nอาทิตย์: ส่งพลังปรารถนาดีให้คนรอบข้าง + เขียนขอบคุณ 3 สิ่ง'
    },
    'ลม': {
      title: '💨 แผนปรับสมดุลพลังงานธาตุลม',
      subtitle: 'เปลี่ยนความคิดฟุ้งกระจายให้เป็นความคมชัด',
      steps: [
        { icon: '💡', name: 'การแบ่งปัน — ส่งต่อความรู้และไอเดีย', action: 'สอนหรือแบ่งปันความรู้ 1 เรื่องให้คนที่ต้องการโดยไม่หวังผลตอบแทน — การให้ความรู้ต่อยอดได้ไม่มีวันหมด', why: 'ความรู้ที่ส่งต่อช่วยสร้างคุณค่าให้ผู้คนและดึงดูดโอกาสใหม่กลับมาหาคุณ', level: 'การแบ่งปันความรู้ · ขยายพลังความคิดสร้างสรรค์' },
        { icon: '✨', name: 'ความตั้งมั่น + ฝึกโฟกัสลมหายใจทุกวัน', action: 'รักษาสมาธิในงานประจำวัน — และฝึกหายใจลึกๆ 5 นาทีติดกัน 7 วัน โดยเฉพาะในวันจันทรคติเด่นถัดไป ' + nextPeakCycle.dateStr, why: 'ลมหายใจนิ่ง = ความคิดนิ่ง การฝึกโฟกัสช่วยรวมพลังที่กระจัดกระจายให้คมชัด', level: 'ความตั้งมั่นรายวัน + ฝึกโฟกัส 5 นาที/วัน' },
        { icon: '💛', name: 'ความปรารถนาดี — ก่อนตอบ เว้น 1 จังหวะ', action: 'ก่อนพูดทุกครั้งวันนี้ หยุด 1 ลมหายใจ ถามตัวเองว่า "คำนี้จะสร้างสะพานหรือกำแพง?" แล้วค่อยตอบ', why: 'คนธาตุลมคิดเร็ว พูดเร็ว — เว้น 1 จังหวะช่วยให้ใช้สติคัดกรองคำพูด', level: 'สติในชีวิตประจำวัน · สื่อสารอย่างมีน้ำหนัก' },
        { icon: '🧠', name: 'สติและมุมมอง — นั่งนิ่ง 3 นาที', action: 'นั่งนิ่ง 3 นาที สังเกตลมหายใจ ไม่ต้องเร่งคิดอะไร แค่รู้จังหวะเข้า-ออก ใจฟุ้งก็แค่ดึงกลับมา', why: 'การหยุดพักความคิด 3 นาทีช่วยรีเซ็ตสมอง เหมาะกับคนธาตุลมที่คิดหลายเรื่องพร้อมกัน', level: 'สมดุลความคิด · รีเซ็ตจังหวะลมหายใจ' }
      ],
      weekChallenge: '🎯 แผนปรับพลัง 7 วันธาตุลม:\nจันทร์: แบ่งปันความรู้ 1 เรื่องให้คนที่ต้องการ\nอังคาร: ฝึกหายใจช้าๆ 5 นาที เพื่อรวมสมาธิ\nพุธ: ก่อนพูดทุกครั้ง เว้น 1 จังหวะลมหายใจ\nพฤหัส: จัดระเบียบความคิดเต็มวัน + ฝึกโฟกัส 5 นาที\nศุกร์: เลือก 1 เป้าหมาย ทำให้คืบหน้า ปิดสิ่งรบกวน 45 นาที\nเสาร์: ส่งพลังความปรารถนาดีให้คนที่ขัดใจ 3 นาที\nอาทิตย์: ฝึกหายใจสงบใจ 10 นาที + เขียนขอบคุณ 3 สิ่ง'
    },
    'ดิน': {
      title: '🪨 แผนปรับสมดุลพลังงานธาตุดิน',
      subtitle: 'เปลี่ยนความหนักแน่นให้ยืดหยุ่นและเบาสบาย',
      steps: [
        { icon: '🤝', name: 'การแบ่งปัน — ช่วยแรงกายและลงมือทำ', action: 'ช่วยคนใกล้ตัวย้ายของ จัดระเบียบพื้นที่ส่วนรวม หรือช่วยงานจิตอาสา 1 อย่าง — ธาตุดินใช้การลงมือทำสร้างพลังบวก', why: 'การลงมือช่วยผู้อื่นด้วยแรงกายช่วยปลดปล่อยความตึงเครียดและเปิดพลังใหม่', level: 'การแบ่งปันแรงกาย · เชื่อมโยงกับชุมชนรอบตัว' },
        { icon: '✨', name: 'ความตั้งมั่น + ตื่นเช้า 7 วัน', action: 'รักษาวินัยในทุกวัน — และตื่นก่อน 6 โมงเช้า 7 วันติด รวมถึงจูนพลังวันจันทรคติเด่นถัดไป ' + nextPeakCycle.dateStr, why: 'ดินมั่นคง = วินัยที่สม่ำเสมอ การตื่นเช้าช่วยให้เริ่มต้นวันอย่างโปร่งเบาและมีระบบ', level: 'ความตั้งมั่นรายวัน + วินัยยามเช้า 7 วัน' },
        { icon: '💛', name: 'ความปรารถนาดี — ชมและขอบคุณ 1 คน', action: 'กล่าวคำชมหรือขอบคุณคนใกล้ตัว 1 คนอย่างจริงใจวันนี้ — "ขอบคุณที่อยู่ข้างๆ" หรือ "วันนี้ทำได้ดีมาก"', why: 'คนธาตุดินเก่งเรื่องลงมือทำแต่ไม่ค่อยพูดความรู้สึก คำขอบคุณช่วยเปิดหัวใจทั้งสองฝ่าย', level: 'คลื่นพลังใจ · แสดงความห่วงใยอย่างชัดเจน' },
        { icon: '🧠', name: 'สติและมุมมอง — เดินช้าๆ มีสติ 10 นาที', action: 'เดินผ่อนคลายช้าๆ 10 นาที สังเกตจังหวะก้าวและเท้าที่สัมผัสพื้น — วางเรื่องงานชั่วคราว แค่รับรู้ปัจจุบัน', why: 'การเดินอย่างมีสติช่วยให้ธาตุดินผ่อนคลายความตึงตัวและเห็นทางออกชัดขึ้น', level: 'สมดุลร่างกาย · เดินผ่อนคลายอย่างมีสติ' }
      ],
      weekChallenge: '🎯 แผนปรับพลัง 7 วันธาตุดิน:\nจันทร์: มอบหมายงาน 1 อย่างที่เคยแบกคนเดียว\nอังคาร: ตื่นก่อน 6 โมงเช้า + ส่งพลังงานดีให้ตัวเอง 3 นาที\nพุธ: ช่วยคนย้ายของหรือจัดระเบียบพื้นที่ 1 อย่าง\nพฤหัส: ตั้งสติและชม/ขอบคุณคนใกล้ตัว 1 คน\nศุกร์: เดินช้าๆ มีสติ 10 นาที สังเกตก้าวเดิน\nเสาร์: ฝึกหายใจสงบใจ 5 นาที ลดความตึงเครียด\nอาทิตย์: ส่งพลังปรารถนาดีให้คนรอบตัว + เขียนขอบคุณ 3 สิ่ง'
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

  // ===== แผนปรับพลัง 7 วัน — สไตล์พลังงานจักรวาล =====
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
    + '<div class="avc-dharma-blessing">"การปรับสมดุลวันละนิดตลอด 7 วัน คือจุดเริ่มต้นของจังหวะชีวิตที่มั่นคงและโปร่งเบา"</div>'
    + '<div class="avc-days-grid">' + daysHtml + '</div>'
    + '<div class="avc-dharma-seal">✦ ขอให้พลังงานที่ดีนำทางและเติมเต็มทุกก้าวของคุณ</div>'
    + '</div>'
    + '<div class="avc-ref">พลังงานจักรวาล 4 แกน — แบ่งปัน → ตั้งมั่น → ปรารถนาดี → สติและสมดุล</div>'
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
    + '<div class="mc-t">"ดวงของคุณมีค่า อย่าใช้หมดในวันเดียว"</div>'
    + '<p style="font-size:14px;line-height:1.9;color:var(--tx2)">วันนี้ดูครบ ' + READ_FREE_PER_DAY + ' ดวงแล้ว กลับมาใหม่พรุ่งนี้ หรือปลดล็อกดูไม่จำกัด</p>'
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
