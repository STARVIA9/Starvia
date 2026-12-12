// Individual reading renderer (Mode 0)
// Provides: buildDailyBrief, renderInd, go0, life timeline helpers
// Renderers extracted from app.js
// Shared helpers (rasiIconHtml, escapeHTML) are loaded from js/reading-helpers.js.

function buildDailyBrief(p, dayOfWeek, personalColor, birthDayOfWeek) {
  var content = (typeof THAI_ASTRO_CONTENT !== 'undefined') ? THAI_ASTRO_CONTENT : null;
  var db = content && content.dailyBrief ? content.dailyBrief : null;
  if (!db) {
    db = {
      weekdayLabel: ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'],
      weekdayDeity: ['-', '-', '-', '-', '-', '-', '-'],
      weekdayElement: ['-', '-', '-', '-', '-', '-', '-'],
      weekdayEnergy: ['พลังงานวันนี้: มีพลังงานดีสำหรับการเริ่มต้นใหม่'],
      weekdayFocus: ['โฟกัส: สิ่งที่สำคัญที่สุดวันนี้'],
      weekdayWarning: ['ระวัง: อย่ารีบตัดสินใจ'],
      weekdayAction: ['สิ่งที่ควรทำวันนี้: หยุดพักสักครู่']
    };
  }
  // 13 ต.ค.69: โฟกัส/ระวัง/ทำเลย แยกเฉพาะคนตามวันเกิด [วันปัจจุบัน][วันเกิด]
  // รองรับข้อมูลเก่าแบบราบด้วย (fallback)
  function pick(arr, fb) {
    if (!arr) return fb;
    if (Array.isArray(arr[dayOfWeek])) {
      var row = arr[dayOfWeek];
      var b = (typeof birthDayOfWeek === 'number' && birthDayOfWeek >= 0 && birthDayOfWeek <= 6) ? birthDayOfWeek : 0;
      return row[b] || row[0] || fb;
    }
    return arr[dayOfWeek] || arr[0] || fb;
  }
  var label = db.weekdayLabel[dayOfWeek] || db.weekdayLabel[0];
  var deity = db.weekdayDeity[dayOfWeek] || db.weekdayDeity[0];
  var elName = db.weekdayElement[dayOfWeek] || db.weekdayElement[0];
  var energy = db.weekdayEnergy[dayOfWeek] || db.weekdayEnergy[0];
  var focus = pick(db.weekdayFocus, 'โฟกัส: สิ่งที่สำคัญที่สุดวันนี้');
  var warning = pick(db.weekdayWarning, 'ระวัง: อย่ารีบตัดสินใจ');
  var action = pick(db.weekdayAction, 'สิ่งที่ควรทำวันนี้: หยุดพักสักครู่');
  var colorName = personalColor ? personalColor.name : '';
  var colorHex = personalColor ? personalColor.hex : '#C9A227';
  return { label: label, deity: deity, element: elName, energy: energy, colorName: colorName, colorHex: colorHex, focus: focus, warning: warning, action: action };
}



// ═══ Conversion CTA Builder (ระบบชิมก่อนซื้อ) ═══
function buildPremiumPriceAnchor(compact){
  return '<div class="premium-price-anchor" aria-label="ราคา Premium">'
    + '<div class="ppa-kicker">EARLY ACCESS PREMIUM</div>'
    + '<div class="ppa-price-row"><span class="ppa-old">590 บาท</span><strong>199 บาท/เดือน</strong></div>'
    + '<div class="ppa-save">ประหยัด 391 บาทในช่วงเปิดตัว · ตกวันละประมาณ 7 บาท</div>'
    + (compact ? '' : '<div class="ppa-value"><span>รายงานเต็ม</span><span>เลขลาภลอย</span><span>หมอทักรายเดือน</span><span>คำแนะนำแก้ดวงครบ 6 ด้าน</span></div>')
    + '</div>';
}

function buildConversionCta(hook, desc, proof, buttonLabel) {
  var label = buttonLabel || '✦ ปลดล็อกรายงานเต็ม ✦';
  return '<div class="conversion-cta">'
    + '<div class="cta-hook">' + hook + '</div>'
    + '<div class="cta-desc">' + desc + '</div>'
    + (proof ? '<div class="cta-proof">' + proof + '</div>' : '')
    + buildPremiumPriceAnchor(true)
    + '<button class="cta-btn" data-action="unlock-premium">' + label + '</button>'
    + '<div class="cta-price">Early Access 199 บาท/เดือน · ถูกกว่าดูดวงส่วนตัว 1 ครั้ง</div>'
    + '</div>';
}

function buildDailyFortuneCta(){
  return '<div class="daily-fortune-cta">'
    + '<div class="dfc-kicker">อ่านต่อจากดวงวันนี้</div>'
    + '<div class="dfc-title">วันนี้คือ “สัญญาณแรก” — รายงานเต็มจะบอกว่าควรระวังและแก้ตรงไหน</div>'
    + '<div class="dfc-desc">ถ้าดวงวันนี้สะกิดใจ ให้เปิดหมอทักรายเดือน + เลขลาภลอย + วิธีแก้ดวงเฉพาะตัว เพื่อใช้วางแผนวันนี้ให้แม่นขึ้น</div>'
    + '<button class="dfc-btn" data-action="unlock-premium">ดูคำเตือนและวิธีแก้เฉพาะตัว</button>'
    + '</div>';
}

function buildPremiumPreviewSummary(){
  return '<div class="premium-preview-summary">'
    + '<div class="pps-kicker">ใน Premium จะได้อ่านต่อ</div>'
    + '<div class="pps-title">สิ่งที่ถูกล็อกไว้ไม่ใช่แค่ “คำทำนาย” แต่คือแผนใช้งานจริง</div>'
    + '<div class="pps-grid">'
    + '<div class="pps-item"><strong>เลขลาภลอยครบ</strong><span>เลข 3 ชุด + วิธีใช้แบบไม่เสี่ยงเกินตัว</span></div>'
    + '<div class="pps-item"><strong>หมอทักรายเดือน</strong><span>5 ด้านชีวิต · สัญญาณเตือน · วิธีแก้</span></div>'
    + '<div class="pps-item"><strong>คัมภีร์ 6 ด้าน</strong><span>โชค เงิน สุขภาพ ความรัก งาน บริวาร</span></div>'
    + '<div class="pps-item"><strong>วันดี/วันต้องระวัง</strong><span>ใช้วางแผนก่อนตัดสินใจเรื่องสำคัญ</span></div>'
    + '</div>'
    + '<div class="pps-trust">ใช้เป็นแผนที่สะท้อนจังหวะชีวิต ไม่ใช่การฟันธงแทนการตัดสินใจของคุณ</div>'
    + '</div>';
}

function buildWarningTeaser(text) {
  return '<div class="warning-teaser">'
    + '<span class="wt-icon">⚠️</span>'
    + '<span class="wt-text">' + text + '</span>'
    + '</div>';
}

function buildTeaserReveal(label, text) {
  return '<div class="teaser-reveal">'
    + '<div class="teaser-label">' + label + '</div>'
    + '<div class="teaser-text">' + text + '</div>'
    + '</div>';
}

function maskWindfallNumber(number, index){
  var text = String(number || '00');
  if (index % 2 === 0) return text.charAt(0) + '●';
  return '●' + text.charAt(1);
}

function buildWindfallNumberHtml(number, index, premiumUnlocked){
  var fullNumber = escapeHTML(number);
  if (premiumUnlocked) return '<strong class="wfl-full-number">' + fullNumber + '</strong>';
  return '<strong class="wfl-mask-number">' + escapeHTML(maskWindfallNumber(number, index)) + '</strong>'
    + '<strong class="wfl-full-number" aria-hidden="true">' + fullNumber + '</strong>';
}

function maskWindfallText(text, luckyNumbers){
  var maskedText = String(text || '');
  luckyNumbers.forEach(function(number, index){
    maskedText = maskedText.split(number).join(maskWindfallNumber(number, index));
  });
  return maskedText;
}

function buildWindfallDetailHtml(guide, premiumUnlocked){
  var fullStepsHtml = guide.ritualSteps.map(function(step){ return '<li>' + escapeHTML(step) + '</li>'; }).join('');
  if (premiumUnlocked) return '<ol>' + fullStepsHtml + '</ol>';
  var maskedStepsHtml = guide.ritualSteps.map(function(step){
    return '<li>' + escapeHTML(maskWindfallText(step, guide.luckyNumbers)) + '</li>';
  }).join('');
  return '<ol class="wfl-mask-detail">' + maskedStepsHtml + '</ol>'
    + '<ol class="wfl-full-detail" aria-hidden="true">' + fullStepsHtml + '</ol>';
}

// Helper: คำนวณหวยงวดถัดไป (ออกทุกวันที่ 1 และ 16)
// ถ้าวันนี้เป็นวันหวยออก ยังถือว่างวดนี้ขายได้จนถึง 16:00 น.
function getNextLotteryDraw(){
  var now = new Date();
  var day = now.getDate();
  var hour = now.getHours();
  var nextDraw;
  
  // หวยออกวันที่ 1 หรือ 16 — ถ้ายังไม่เลย 16:00 น. ยังขายได้
  if (day === 1 && hour < 16) {
    // งวดวันที่ 1 ยังไม่ออก → แสดงงวดนี้
    nextDraw = new Date(now.getFullYear(), now.getMonth(), 1);
  } else if (day === 16 && hour < 16) {
    // งวดวันที่ 16 ยังไม่ออก → แสดงงวดนี้
    nextDraw = new Date(now.getFullYear(), now.getMonth(), 16);
  } else if (day < 16) {
    nextDraw = new Date(now.getFullYear(), now.getMonth(), 16);
  } else {
    nextDraw = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  }
  
  var diff = Math.ceil((nextDraw - now) / (1000 * 60 * 60 * 24));
  var monthNames = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  var label = nextDraw.getDate() + ' ' + monthNames[nextDraw.getMonth()] + ' ' + (nextDraw.getFullYear() + 543);
  
  // ถ้าวันนี้หวยออก ให้แสดง "วันนี้!" แทนจำนวนวัน
  if (diff <= 0 || (day === nextDraw.getDate() && now.getMonth() === nextDraw.getMonth())) {
    return { daysLeft: 0, label: label, isToday: true };
  }
  return { daysLeft: diff, label: label, isToday: false };
}

function buildWindfallLuckHtml(guide, premiumUnlocked){
  var luckySvg = (typeof window !== 'undefined' && window.StarviaSVG && typeof window.StarviaSVG.luckyConstellation === 'function')
    ? '<div class="sv-svg-wrap">' + window.StarviaSVG.luckyConstellation({
        numbers: guide.luckyNumbers,
        sacredTime: guide.sacredTime,
        direction: (guide.direction || '').replace(/^ทิศ/, ''),
        locked: !premiumUnlocked
      }) + '</div>'
    : '';
  // === FREE ZONE: แสดงชัดเจนเสมอ ===
  var html = '<div class="windfall-luck' + (premiumUnlocked ? '' : ' windfall-luck-freemium') + '">'
    + '<div class="wfl-kicker">หวย · ลอตเตอรี่ · ลาภลอย</div>'
    + '<div class="wfl-title">✦ ' + escapeHTML(guide.title) + ' ✦</div>'
    + '<div class="wfl-desc">' + escapeHTML(guide.subtitle) + '</div>'
    + luckySvg
    + '<div class="wfl-numbers"><span>เลขที่ควรลอง</span>'
    + guide.luckyNumbers.map(function(number, index){ return buildWindfallNumberHtml(number, index, premiumUnlocked); }).join('')
    + '</div>'
    + '<div class="wfl-grid">'
    + '<div class="wfl-box"><small>จังหวะเฮง</small><b>' + escapeHTML(guide.sacredTime) + '</b></div>'
    + '<div class="wfl-box"><small>ทิศเปิดโชค</small><b>' + escapeHTML(guide.direction) + '</b></div>'
    + '</div>'
    + '<div class="wfl-line"><strong>หวย / ลอตเตอรี่:</strong> ' + escapeHTML(guide.lotteryFocus) + '</div>'
    + '<div class="wfl-line"><strong>สัญญาณเลข:</strong> ' + escapeHTML(guide.omen) + '</div>';

  // === LOCKED ZONE: เบลอเฉพาะส่วนนี้ ===
  if (!premiumUnlocked) {
    // นับถอยหลังหวยงวดถัดไป
    var nextLottery = getNextLotteryDraw();
    var countdownText = nextLottery.isToday
      ? '🔥 หวยงวดนี้ออก <strong>วันนี้!</strong> รีบดูก่อนหวยออก'
      : '📅 หวยงวดถัดไป: <strong>' + nextLottery.label + '</strong> (อีก <span class="wfl-countdown-num">' + nextLottery.daysLeft + '</span> วัน)';
    html += '<div class="wfl-countdown">' + countdownText + '</div>';
    
    // Social proof
    html += '<div class="wfl-social-proof">'
      + '💬 <em>"เลขวันเกิดตัวเอง ตรงกับที่ฝันเลย งวดที่แล้วถูก 2 ตัวบน"</em> — ผู้ใช้ STARVIA'
      + '</div>';
    
    // Locked content (blurred)
    html += '<div class="wfl-locked-zone">'
      + '<div class="wfl-section"><strong>พิธีเปิดทางโชค</strong>'
      + buildWindfallDetailHtml(guide, false)
      + '</div>'
      + '<div class="wfl-mantra"><span>คำตั้งพลังเรียกโชค</span>"' + escapeHTML(guide.mantra) + '"</div>'
      + '<div class="wfl-avoid"><strong>กันโชครั่ว:</strong> ' + escapeHTML(guide.avoid) + '</div>'
      + '</div>';
    
    // Teaser + CTA
    html += buildTeaserReveal('✦ ทิศเปิดโชคของคุณวันนี้ ✦',
      'ทิศ <span class="teaser-highlight">' + escapeHTML(guide.direction) + '</span> · จังหวะเฮง <span class="teaser-highlight">' + escapeHTML(guide.sacredTime) + '</span>')
    + buildWarningTeaser('เลขตัวที่ 2 ถูกซ่อนไว้ — เปิดดูครบทุกตัวก่อนหวยออก')
    + buildConversionCta(
      '🔮 เปิดเลขตัวที่ 2 ก่อนหวยออก · ปลดล็อก 199 บาท',
      'เลขนำโชคครบทุกตัว + พิธีเปิดทาง + คำตั้งพลังเรียกโชค + กันโชครั่ว',
      '94% ของคนที่ดูเลขตัวเอง บอกว่า "ตรงจนตกใจ"',
      'เปิดเลขตัวที่ 2 ก่อนหวยออก'
    );
  } else {
    // Premium unlocked — แสดงทั้งหมด
    html += '<div class="wfl-section"><strong>พิธีเปิดทางโชค</strong>'
      + buildWindfallDetailHtml(guide, true)
      + '</div>'
      + '<div class="wfl-mantra"><span>คำตั้งพลังเรียกโชค</span>"' + escapeHTML(guide.mantra) + '"</div>'
      + '<div class="wfl-avoid"><strong>กันโชครั่ว:</strong> ' + escapeHTML(guide.avoid) + '</div>';
  }
  html += '</div>';
  return html;
}

// Helper: สร้าง domain card สำหรับคัมภีร์ 6 ด้าน
function buildDomainCardV2(domain, isLocked){
  var remedy = domain.dhammaRemedy || {
    cause: domain.warning,
    fix: domain.remedy,
    boost: domain.currentPhase ? domain.currentPhase.text : domain.remedy,
    practice: 'ภารกิจ 7 วัน: เลือก 1 เรื่องที่ควบคุมได้ แล้วทำให้ต่อเนื่อง'
  };
  var practiceText = String(remedy.practice || '').replace(/^ภารกิจ 7 วัน:\s*/, '');
  
  var html = '<div class="domain-card domain-' + escapeHTML(domain.key) + (isLocked ? ' domain-card-locked' : '') + '">'
    + '<div class="domain-head-v2">'
    + '<span class="domain-icon-v2">' + escapeHTML(domain.icon) + '</span>'
    + '<div class="domain-head-info">'
    + '<div class="domain-label-v2">' + escapeHTML(domain.label) + '</div>'
    + '</div>'
    + '<div class="domain-score-badge" style="background:' + escapeHTML(domain.levelColor) + '20;color:' + escapeHTML(domain.levelColor) + ';border:1px solid ' + escapeHTML(domain.levelColor) + '40">'
    + '<span>' + escapeHTML(domain.levelIcon) + '</span>'
    + '<span>' + escapeHTML(domain.level) + '</span>'
    + '</div>'
    + '</div>';
  
  if (isLocked) {
    html += '<div class="domain-compact-body">'
      + '<div class="domain-compact-line domain-now" style="opacity:.4"><b>🌙</b><span>ปลดล็อกเพื่อดูรายละเอียด</span></div>'
      + '</div>';
  } else {
    html += '<div class="domain-compact-body">'
      + '<div class="domain-compact-line domain-now"><b>🌙 สถานะตอนนี้</b><span>' + escapeHTML(domain.current) + '</span></div>'
      + '<div class="domain-compact-line domain-caution"><b>⚡ ระวัง</b><span>' + escapeHTML(domain.warning) + '</span></div>'
      + '<div class="domain-compact-line domain-cause"><b>🔮 แก้เหตุ</b><span>' + escapeHTML(remedy.fix) + '</span></div>'
      + '<div class="domain-compact-line domain-boost"><b>✨ เสริมให้รุ่ง</b><span>' + escapeHTML(remedy.boost) + '</span></div>'
      + '<div class="domain-compact-line domain-practice"><b>ภารกิจ 7 วัน</b><span>' + escapeHTML(practiceText) + '</span></div>'
      + '</div>'
      + '<details class="domain-age-details">'
      + '<summary>ดูจังหวะ 15 ปีข้างหน้า</summary>'
      + '<div class="domain-ages">';
    domain.opportunities.forEach(function(opp){
      html += '<div class="domain-age-v2">'
        + '<span class="domain-age-chip" style="background:' + escapeHTML(opp.level === 'ปีทอง' ? '#FFD700' : opp.level === 'ปีดี' ? '#4CAF50' : opp.level === 'ปานกลาง' ? '#FFC107' : '#9E9E9E') + '20">' + escapeHTML(opp.ageRange) + '</span>'
        + '<p>' + escapeHTML(opp.text) + '</p>';
      if (opp.preparation) {
        html += '<p class="domain-age-prep">' + escapeHTML(opp.preparation) + '</p>';
      }
      html += '</div>';
    });
    html += '</div></details>';
  }
  html += '</div>';
  return html;
}

function buildMonthlyLifeMapHtml(model, premiumUnlocked){
  var todayDay = new Date().getDate();
  var daysInMonth = (model.calendarDays && model.calendarDays.length) ? model.calendarDays.length : 30;
  var cautionDays = (model.calendarDays || []).filter(function(d){ return d.tone === 'caution'; }).map(function(d){ return d.day; });
  var peakDays = (model.calendarDays || []).filter(function(d){ return d.tone === 'career' || d.tone === 'money'; }).slice(0, 6).map(function(d){ return d.day; });
  var lunarWaveSvg = (typeof window !== 'undefined' && window.StarviaSVG && typeof window.StarviaSVG.lunarWave === 'function')
    ? '<div class="sv-svg-wrap">' + window.StarviaSVG.lunarWave({
        todayDay: todayDay,
        daysInMonth: daysInMonth,
        cautionDays: cautionDays,
        peakDays: peakDays
      }) + '</div>'
    : '';

  var html = '<div class="monthly-life-map' + (premiumUnlocked ? '' : ' monthly-life-map-freemium') + '">'
    + '<div class="mlm-kicker">✦ ปฏิทินหมอทักประจำเดือน ✦</div>'
    + '<div class="mlm-title">🔮 ' + escapeHTML(model.title) + '</div>'
    + '<div class="mlm-mystic-intro">'
    + '<p class="mlm-mystic-quote">"ดาวกำลังบอกบางสิ่งกับคุณในเดือนนี้ — ฟังให้ดีแล้วจะเห็นทาง"</p>'
    + '<p class="mlm-mystic-sub">คลื่นจังหวะจันทรคติ · ปฏิทิน 30 วัน · จังหวะ 4 สัปดาห์</p>'
    + '</div>'
    + lunarWaveSvg
    + '<div class="mlm-summary"><strong>🌟 พลังงานหลักของเดือนนี้:</strong> ' + escapeHTML(model.elementFocus) + '</div>'
    + '<div class="mlm-grid">'
    + '<div class="mlm-pill mlm-pill-warn"><span>⚡ วันที่ควรระวัง</span>' + escapeHTML(model.elementWarning) + '</div>'
    + '<div class="mlm-pill mlm-pill-action"><span>✨ สิ่งที่ควรทำ</span>' + escapeHTML(model.elementAction) + '</div>'
    + '</div>';

  if (premiumUnlocked) {
    html += '<div class="mlm-section-title">📅 ปฏิทินวันดีรายเดือน (30 วัน) · <span style="font-size:12px;opacity:.85">รวมวันที่ควรระวัง ' + cautionDays.length + ' วัน</span></div><div class="mlm-calendar">';
    model.calendarDays.forEach(function(day){
      html += '<div class="mlm-cal-day mlm-' + escapeHTML(day.tone) + '"><strong>' + day.day + '</strong><span>' + escapeHTML(day.label) + '</span></div>';
    });
    html += '</div>';

    html += '<div class="mlm-section-title">✦ สรุปรายสัปดาห์ 4 สัปดาห์ ✦</div><div class="mlm-weeks">';
    model.weeklyBriefs.forEach(function(week){
      html += '<div class="mlm-week"><strong>' + escapeHTML(week.title) + '</strong><p>' + escapeHTML(week.brief) + '</p><span>' + escapeHTML(week.action) + '</span></div>';
    });
    html += '</div>';
  } else {
    html += '<div class="mlm-cal-locked" style="margin:12px 0;padding:12px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px dashed rgba(212,175,55,0.3);text-align:center;color:var(--tx2);font-size:13px;">'
      + '🔒 ปฏิทินวันดี-วันที่ควรระวังครบ 30 วัน และจังหวะรายสัปดาห์ 4 สัปดาห์ถูกซ่อนไว้'
      + '</div>'
      + buildWarningTeaser('มีวันที่ควรระวัง ' + cautionDays.length + ' วันในเดือนนี้ — เช็กปฏิทินเต็มก่อนนัดเรื่องสำคัญ')
      + buildConversionCta(
        '🔮 เปิดปฏิทินหมอทักครบ 30 วัน · ปลดล็อก 199 บาท',
        'ปฏิทินวันดี-วันระวังครบทั้งเดือน + สรุปจังหวะรายสัปดาห์ 4 สัปดาห์',
        'รู้ก่อน วางแผนก่อน — ไม่ต้องรอให้สะดุด',
        'ดูคำเตือนรายเดือนของฉัน'
      );
  }

  html += '</div>';
  return html;
}

// ===== MODE 0: Individual =====
function go0(){
  var ds=document.getElementById('d0').value; if(!ds)return;
  // โควต้ารายวัน (พรีเมียมไม่จำกัด)
  if (!premiumIsUnlocked()) {
    if (!canReadFree()) { renderQuotaLock(document.getElementById('r0')); return; }
    incrementDailyReadCount();
  }
  var u=U(), PL2=getPL(), RA2=getRA();
  var nm=document.getElementById('n0').value||(u.pdef||'บุคคลนี้');
  var gd=document.getElementById('g0').value;
  var ts=document.getElementById('t0').value||'';
  var bday = new Date(ds);
  var birthDay = bday.getDate();
  var birthMonth = bday.getMonth() + 1;
  var birthYearBE = bday.getFullYear() + 543;
  var p=PL2[new Date(ds).getDay()];
  var ri=getRasi(ds), li=ts ? getLagna(ds,ts) : ri;
  var r=RA2[ri], l=RA2[li];

  // ✨ Smooth transition: fade out form first
  var formCard = document.getElementById('fc0');
  formCard.style.transition = 'opacity .3s ease, transform .3s ease';
  formCard.style.opacity = '0';
  formCard.style.transform = 'translateY(-10px)';

  setTimeout(function(){
    formCard.style.display='none';
    formCard.style.opacity = '';
    formCard.style.transform = '';

    // Show skeleton with fade-in
    var loadEl = document.getElementById('load');
    loadEl.style.opacity = '0';
    loadEl.style.transition = 'opacity .4s ease';
    showLoad();
    requestAnimationFrame(function(){
      loadEl.style.opacity = '1';
    });

    // 💡 กลยุทธ์ Illusion of Labor (เปลี่ยนข้อความบิ้วด์อารมณ์)
    var loadTxt = document.getElementById('load-txt');
    loadTxt.innerHTML = '✨ กำลังคำนวณตำแหน่งดวงดาว...';
    setTimeout(function(){ loadTxt.innerHTML = '🔮 กำลังถอดรหัสราศีและลัคนา...'; }, 1000);
    setTimeout(function(){ loadTxt.innerHTML = '📜 กำลังสร้างพิมพ์เขียวชีวิตของคุณ...'; }, 2000);

    // ยืดเวลาโหลดเป็น 3 วินาทีเพื่อให้ลูกค้ารู้สึกว่าระบบทำงานลึกซึ้งจริงๆ
    setTimeout(function(){
      // ✨ Smooth transition: fade out skeleton
      loadEl.style.opacity = '0';
      setTimeout(function(){
        hideLoad();
        loadEl.style.opacity = '';
        loadEl.style.transition = '';

        // Render report
        renderInd(nm,gd,ds,ts,p,r,l,ri,li,u, birthDay, birthMonth, birthYearBE);

        // Auto-scroll to report with smooth animation
        var reportEl = document.getElementById('r0');
        if(reportEl) {
          var targetY = reportEl.getBoundingClientRect().top + window.scrollY - 20;
          window.scrollTo({ top: targetY, behavior: 'smooth' });
          // นับเปิดรายงานจริง + แปะกล่องโหวต "ตรงไหม"
          if (window.StarviaStats) { window.StarviaStats.pingReport('m0'); window.StarviaStats.mountVote(reportEl, 'm0'); }
        }
      }, 400);
    }, 3200);
  }, 300);
}

// V1 dead life graph & timeline code removed; V2 lives in js/life-graph.js.

var __collapsibleIdCounter = 0;
// ===== Easy summary (สรุปเข้าใจง่าย vs แบบละเอียด) — 11 ต.ค.69 =====
// การ์ดสั้น 3 ข้อสำหรับผู้สูงอายุ + ปุ่มฟังเสียง ไม่แตะ logic เดิม
function buildEasySummary(briefData, topDomains, compatScore){
  var esc = (typeof escapeHTML === 'function') ? escapeHTML : function(s){ return String(s == null ? '' : s); };
  // พ่อสั่ง 13 ต.ค.69: แถบสรุปเป็นเรื่องชีวิตประจำวัน ไม่เน้นการงาน
  var EASY_DOMAIN_SHORT = {luck:'โชค', money:'การเงิน', health:'สุขภาพ', relationship:'ความรัก', career:'การงาน', supporters:'คนอุปถัมภ์'};
  var topLine = '';
  if (topDomains && topDomains.length) {
    var names = topDomains.slice(0, 2).map(function(d){ var lbl = EASY_DOMAIN_SHORT[d.key] || d.label; return lbl + ' ' + d.score + '/100'; }).join(' · ');
    topLine = '<li><span class="easy-ico">🌟</span><span><strong>ช่วงนี้เด่นเรื่อง:</strong> ' + esc(names) + '</span></li>';
  }
  var dailyCompassSvg = (typeof window !== 'undefined' && window.StarviaSVG && typeof window.StarviaSVG.dailyCompass === 'function')
    ? '<div class="sv-svg-wrap">' + window.StarviaSVG.dailyCompass({
        birthEl: briefData.birthElement || briefData.element || 'ไฟ',
        todayEl: briefData.element || 'ไฟ',
        score: compatScore || 82,
        topDomains: (topDomains || []).slice(0, 2).map(function(d){
          return { label: EASY_DOMAIN_SHORT[d.key] || d.label, score: d.score };
        })
      }) + '</div>'
    : '';
  var html = '<div class="easy-summary" id="easy-summary">'
    + '<span class="easy-kicker">✦ สรุปเข้าใจง่ายใน 30 วินาที · ประจำ' + esc(briefData.label || 'วันนี้') + ' ✦</span>'
    + '<div class="easy-title">วันนี้ควรทำอะไร สรุปสั้นๆ</div>'
    + dailyCompassSvg
    + '<ul class="easy-list">'
    + '<li><span class="easy-ico">🎯</span><span><strong>ควรทำ:</strong> ' + esc(briefData.focus) + '</span></li>'
    + '<li><span class="easy-ico">⚠️</span><span><strong>ระวัง:</strong> ' + esc(briefData.warning) + '</span></li>'
    + '<li><span class="easy-ico">✨</span><span><strong>ทำเลย:</strong> ' + esc(briefData.action) + '</span></li>'
    + topLine
    + '</ul>'
    + '<div class="easy-btn-row">'
    + '<button class="easy-btn ghost" data-action="easy-details">📖 อ่านแบบละเอียด</button>'
    + '<button class="easy-btn" data-action="easy-speak">🔊 ฟังเสียงสรุป</button>'
    + '</div>'
    + '</div>';
  return html;
}

function speakEasySummary(){
  try {
    var el = document.getElementById('easy-summary');
    var text = el ? el.innerText.replace(/📖.*$/s, '').trim() : 'สรุปดวงวันนี้';
    var synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    var utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'th-TH';
    utter.rate = 0.9;
    synth.speak(utter);
  } catch (e) {}
}

if (typeof document !== 'undefined' && document.addEventListener) {
document.addEventListener('click', function(ev){
  var btn = ev.target && ev.target.closest ? ev.target.closest('[data-action="easy-details"],[data-action="easy-speak"]') : null;
  if (!btn) return;
  if (btn.getAttribute('data-action') === 'easy-speak') { speakEasySummary(); return; }
  var first = document.querySelector('.collapsible-section .section-toggle');
  if (first) { first.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
});
}

function wrapCollapsible(label, hint, content, startCollapsed) {
  var collapsedClass = startCollapsed ? ' collapsed' : '';
  var sectionId = 'colsec-' + (++__collapsibleIdCounter);
  var bodyId = sectionId + '-body';
  var ariaExpanded = startCollapsed ? 'false' : 'true';
  return '<div class="collapsible-section' + collapsedClass + '" id="' + sectionId + '">'
    + '<div class="section-toggle" role="button" tabindex="0" aria-expanded="' + ariaExpanded + '" aria-controls="' + bodyId + '">'
    + '<span class="section-toggle-arrow" aria-hidden="true">▼</span>'
    + '<div class="section-toggle-main">'
    + '<span class="section-toggle-label">' + label + '</span>'
    + '<span class="section-toggle-hint">' + hint + '</span>'
    + '</div>'
    + '<span class="section-toggle-cta" aria-hidden="true">ดูเพิ่มเติม →</span>'
    + '</div>'
    + '<div class="section-body" id="' + bodyId + '">' + content + '</div>'
    + '</div>';
}

// ===== ARIA LIVE ANNOUNCER =====
// Announce a message to screen readers via the polite live region.
function announce(message) {
  var announcer = document.getElementById('aria-live-announcer');
  if (announcer) {
    // Clear and set to ensure screen readers pick up changes
    announcer.textContent = '';
    setTimeout(function() { announcer.textContent = message; }, 50);
  }
}
window.announce = announce;

function renderInd(nm,gd,ds,ts,p,r,l,ri,li,u, birthDay, birthMonth, birthYearBE){
  // Fallback for tests that don't pass birth data
  if (birthDay === undefined) {
    var _bday = new Date(ds);
    birthDay = _bday.getDate();
    birthMonth = _bday.getMonth() + 1;
    birthYearBE = _bday.getFullYear() + 543;
  }
  var wrap=document.getElementById('r0');
  if (document.body && document.body.classList) document.body.classList.add('has-report');
  nm = escapeHTML(nm);
  gd = escapeHTML(gd);
  ts = escapeHTML(ts);
  var td=escapeHTML(fmtDate(ds));
  var tDisp = ts ? (escapeHTML(u.ti)+' '+ts+escapeHTML(u.tu)) : '';
  var dayOfWeek = new Date(ds).getDay();

  // คำนวณอายุ (ปี และ เดือน)
  var today = new Date();
  var bday = new Date(ds);
  var ageY = today.getFullYear() - bday.getFullYear();
  var ageM = today.getMonth() - bday.getMonth();
  if (ageM < 0 || (ageM === 0 && today.getDate() < bday.getDate())) { ageY--; ageM += 12; }
  if (today.getDate() < bday.getDate()) { ageM--; if (ageM < 0) ageM = 11; }
  var ageTxt = (CL === 'th') ? ('อายุ ' + ageY + ' ปี ' + ageM + ' เดือน') : ('Age ' + ageY + ' yrs ' + ageM + ' mos');
  var premiumUnlocked = premiumIsUnlocked();


  // 1. ทักษาปกรณ์
  var THAKSA = [
    { sri: 'การสื่อสารเฉียบคม ไหวพริบไว และการเจรจาปิดดีล (พลังของดาวพุธ)', kala: 'ความลังเล ติดสบายเกินพอดี หรือการใช้จ่ายตามใจตัวเอง (พลังเงาของดาวศุกร์)' }, // 0
    { sri: 'ความอึด วินัยแน่น และการวางแผนระยะยาวที่ไว้ใจได้ (พลังของดาวเสาร์)', kala: 'อีโก้สูง ความใจร้อน และความอยากคุมเกมคนเดียว (พลังเงาของดาวอาทิตย์)' }, // 1
    { sri: 'วิสัยทัศน์กว้าง ความจริงใจ และการมองเห็นโอกาสใหญ่ (พลังของดาวพฤหัสบดี)', kala: 'อารมณ์อ่อนไหวง่าย และการเก็บเรื่องเก่ามาคิดวนซ้ำ (พลังเงาของดาวจันทร์)' }, // 2
    { sri: 'การพลิกเกมไว ไอเดียนอกกรอบ และความกล้าลองทางใหม่ (พลังของราหู)', kala: 'ความหุนหันพลันแล่น และการตอบโต้ตอนอารมณ์เดือด (พลังเงาของดาวอังคาร)' }, // 3
    { sri: 'รสนิยมดี เสน่ห์เชื่อมคน และการสร้างบรรยากาศน่าอยู่ (พลังของดาวศุกร์)', kala: 'ความกังวลเกินเหตุ การกดดันตัวเอง และการกลัวผิดพลาด (พลังเงาของดาวเสาร์)' }, // 4
    { sri: 'เซนส์แม่นยำ ความเข้าใจคนลึกซึ้ง และการดูแลคนรอบตัว (พลังของดาวจันทร์)', kala: 'ความฟุ้งซ่าน คิดเข้าข้างตัวเอง หรือหลงเชื่อภาพลวงตา (พลังเงาของราหู)' }, // 5
    { sri: 'แรงขับเคลื่อนสูง ความกล้าลุย และการลงมือทำให้จบ (พลังของดาวอังคาร)', kala: 'คำพูดตรงแรงเกินจังหวะ และการรีบตัดสินใจก่อนเช็กข้อมูล (พลังเงาของดาวพุธ)' } // 6
  ];
  var tk = THAKSA[dayOfWeek];
  var thaksaHtml = '<strong class="hl-gold">✦ พรสวรรค์หนุนดวง :</strong><br>'
    + 'จุดแข็งที่จะเป็นแม่เหล็กดึงดูดความสำเร็จและจังหวะดีๆ เข้ามาในชีวิตคุณคือ <span class="hl-purple">' + tk.sri + '</span> ยิ่งคุณใช้จุดนี้ให้ถูกที่ถูกเวลา เส้นทางของคุณจะยิ่งดวงเปิดและคล่องตัวขึ้น<br><br>'
    + '<strong class="hl-gold">✦ เงาในใจที่ต้องก้าวข้าม :</strong><br>'
    + 'อุปสรรคที่ฉุดคุณไว้จริงไม่ได้มาจากใคร แต่มาจาก <span class="hl-purple">' + tk.kala + '</span> หากคุณรู้ทันและปรับจูนจุดนี้ได้ ชีวิตมีเกณฑ์พลิกสู่จังหวะที่เบาสบายและรุ่งกว่าเดิม';

  // 2. พิมพ์เขียวปรับฐานชีวิต (Action Plan)
  var elementInsight = ''; var elementAction = '';
  if (p.ei === 0) {
    elementInsight = 'พลังธาตุไฟ <span style="font-size:14px">🔥</span> ทำให้คุณมีแรงขับเคลื่อนสูงและลุยไว แต่มักเสียพลังไปกับความหงุดหงิดใจร้อน — อารมณ์เดือดชั่ววูบมักเผาทั้งโอกาสดีๆ และความสบายใจของคุณเอง';
    elementAction = 'พักหน้าจอแล้วหายใจลึกๆ <strong class="hl-gold">5 นาทีก่อนเปิดงานเช้า</strong> <span style="font-size:14px">☕</span> — เว้นจังหวะให้หัวใจนิ่งก่อนตอบแชตหรือรับมือเรื่องด่วน จะช่วยให้คุณคุมเกมได้คมกว่าเดิม';
  } else if (p.ei === 1) {
    elementInsight = 'พลังธาตุดิน <span style="font-size:14px">🌱</span> ทำให้คุณหนักแน่นและพึ่งพาได้ แต่ความกลัวพลาดมักทำให้ยึดติดแผนเดิมนานเกินไป — ทั้งที่โอกาสใหม่มักอยู่นอกกรอบที่คุ้นเคย';
    elementAction = 'เปลี่ยนบรรยากาศเดินยืดเส้นนอกโต๊ะ <strong class="hl-gold">10 นาที/วัน</strong> <span style="font-size:14px">🚶</span> — ขยับร่างกายโดยไม่หยิบมือถือขึ้นมาไถ ช่วยคลายความตึงและเปิดพื้นที่ให้ไอเดียใหม่ไหลเข้า';
  } else if (p.ei === 2) {
    elementInsight = 'พลังธาตุลม <span style="font-size:14px">💨</span> ทำให้หัวแล่นไวและเชื่อมไอเดียเก่ง แต่ถ้าไม่จัดลำดับ พลังงานจะแตกกระจายเหมือนเปิดสิบแท็บพร้อมกันจนล้า';
    elementAction = 'ปิดแจ้งเตือนแล้วเคลียร์งานสำคัญทีละชิ้น <strong class="hl-gold">ช่วงละ 25 นาที</strong> <span style="font-size:14px">🎯</span> — จบหนึ่งเรื่องค่อยเปิดเรื่องใหม่ หัวจะโล่งและงานเดินไวขึ้นทันตา';
  } else {
    elementInsight = 'พลังธาตุน้ำ <span style="font-size:14px">🌊</span> ทำให้คุณอ่านใจคนแม่นและใส่ใจลึกซึ้ง แต่ถ้าขอบเขตไม่ชัด คุณมักเผลอรับความเครียดของคนอื่นมาแบกจนหมดแรง';
    elementAction = 'ตัดโหมดทำงานและตั้งขอบเขตให้ตัวเอง <strong class="hl-gold">30 นาทีก่อนนอน</strong> <span style="font-size:14px">🫧</span> — ดื่มน้ำอุ่น ปิดแชตเรื่องงาน และเช็กความต้องการของใจตัวเองก่อนหลับ';
  }
  var wkFull = '<div style="font-size:14px; line-height:1.9; color:var(--tx); margin-bottom:15px;">'
    + 'สิ่งที่คุณมองว่าเป็นจุดอ่อน แท้จริงแล้วคือพลังงานแห่งดาว' + p.n + ' ที่ถูกใช้เกินจังหวะ — <span class="hl-purple">' + tk.kala + '</span><br><br>'
    + elementInsight
    + '</div>'
    + '<div class="action-plan-card">'
    + '<div class="ap-title">✦ พิมพ์เขียวเพื่อปรับฐานชีวิต ✦</div>'
    + '<div style="text-align:center; font-size:11px; color:#7a6a9a; margin-bottom:20px; letter-spacing:0.05em;"></div>'
    + '<div class="ap-step"><div class="ap-num">1</div><div class="ap-content"><h4><span style="font-size:15px; margin-right:4px;">👁️</span> สติรับรู้</h4><p>เมื่อไหร่ก็ตามที่คุณเริ่มรู้สึกว่า <strong class="hl-purple">"' + tk.kala + '"</strong> กำลังก่อตัวขึ้น ให้ถือว่านั่นคือสัญญาณเตือน — หยุด 3 ลมหายใจ รับรู้ว่าความรู้สึกนี้ไม่เที่ยง ทุกอย่างในจักรวาลเปลี่ยนแปลงเสมอ อย่ากล่าวโทษตัวเอง</p></div></div>'
    + '<div class="ap-step"><div class="ap-num">2</div><div class="ap-content"><h4><span style="font-size:15px; margin-right:4px;">🧭</span> ลงมือปรับจูน </h4><p><span class="hl-gold">✧</span> ' + p.wkfix + '<br><br><span class="hl-gold">✧</span> กุญแจสำคัญของคนธาตุ' + p.el + 'คือ <strong>' + elementAction + '</strong> <span style="font-size:13px">⏳</span> เริ่มต้นทำสิ่งนี้ให้เป็นนิสัยใน 21 วันข้างหน้า</p></div></div>'
    + '<div class="ap-step"><div class="ap-num">3</div><div class="ap-content"><h4><span style="font-size:15px; margin-right:4px;">🧘</span> เหตุเสริมจากพลังงานจักรวาล </h4><p>นั่งนิ่งกำหนดลมหายใจ <span class="hl-gold">3 นาที</span> ทุกวัน — การนั่งนิ่งช่วยสงบจิต เมื่อจิตสงบแล้ว พลังงานแห่ง <strong class="hl-gold">✨ ' + tk.sri + '</strong> จะถูกปลดล็อกเอง ผู้คน โอกาส และโชคลาภจะเข้ามาหาคุณอย่างเป็นธรรมชาติ</p></div></div>'
    + '<div class="ap-quote">"จุดอ่อนที่ถูกเยียวยา จะกลายเป็นจุดแข็งที่แข็งแกร่งที่สุดของคุณ <span style="font-style:normal">🤍</span>"</div>'
    + '</div>';

  // 7-day practice from ELEMENT_PRACTICES
  var ep = (typeof ELEMENT_PRACTICES !== 'undefined' && ELEMENT_PRACTICES[p.el]) ? ELEMENT_PRACTICES[p.el] : null;
  if (ep && ep.dailyPractices) {
    var practiceRows = ep.dailyPractices.map(function(d, i) {
      return '<div class="ep-day"><span class="ep-num">' + (i+1) + '</span><div><strong>' + escapeHTML(d.practice) + '</strong><br><span style="color:var(--tx2)">' + escapeHTML(d.focus) + '</span></div></div>';
    }).join('');
    wkFull += '<div class="ep-section"><div class="ep-title">✦ แบบฝึกหัด 7 วันสำหรับธาตุ' + p.el + ' ✦</div>' + practiceRows + '</div>';
  }

  // 3. พลังแห่งราศี (รองรับทั้ง 'ตุล' และ 'ตุลย์')
  var rLookup = (r && r.n === 'ตุล') ? 'ตุลย์' : (r && r.n === 'ตุลย์' ? 'ตุล' : (r && r.n));
  var zi = (typeof ZODIAC_IDENTITIES !== 'undefined' && r && r.n)
    ? (ZODIAC_IDENTITIES[r.n] || ZODIAC_IDENTITIES[rLookup] || null)
    : null;
  if (zi) {
    var replaceRows = (zi.replaceTable || []).map(function(t) {
      return '<tr><td>' + escapeHTML(t.old) + '</td><td>' + escapeHTML(t.new) + '</td></tr>';
    }).join('');
    var rasiHtml = '<div class="rasi-header">' + rasiIconHtml(ri, r.n, 36) + ' <strong class="hl-gold">✦ ' + zi.identity + ' — ' + r.n + '</strong></div>'
      + '<p style="margin:8px 0">' + escapeHTML(zi.description) + '</p>'
      + '<div class="zi-section"><strong class="hl-gold">จุดแข็ง:</strong> ' + escapeHTML(zi.strengths) + '</div>'
      + '<div class="zi-section"><strong class="hl-gold">จุดที่ควรปรับ:</strong> ' + escapeHTML(zi.growthEdge) + '</div>'
      + (replaceRows ? '<table class="zi-table"><thead><tr><th>พฤติกรรมเดิม</th><th>ลองปรับ</th></tr></thead><tbody>' + replaceRows + '</tbody></table>' : '')
      + '<blockquote class="zi-wisdom">' + escapeHTML(zi.wisdom) + '</blockquote>'
      + '<div class="zi-action"><strong class="hl-gold">สิ่งที่ควรทำวันนี้:</strong> ' + escapeHTML(zi.dailyAction) + '</div>';
  } else {
    // fallback to old brief version
    var rasiHtml = '<div class="rasi-header">' + rasiIconHtml(ri, r.n, 36) + ' <strong class="hl-gold">✦ พลังแห่งราศี' + r.n + ' :</strong></div>'
      + 'จักรราศีมอบ <span class="hl-purple">"' + (r.trait || 'พลังประจำตัว') + '"</span> ให้เป็นอาวุธประจำตัวของคุณ...'
      + '<span style="font-size:12px; color:var(--tx2);">' + (r.add || '') + '</span>';
  }

  // 4. พลังงานเสริมดวง (Single Source of Truth สำหรับ Pillar 1)
  var POWER_ELEMENTS = [
    { num: '1·4·5', c1: '#4CAF50', c1n: 'เขียว', c2: '#9C27B0', c2n: 'ม่วง' }, // 0
    { num: '2·4·6', c1: '#9C27B0', c1n: 'ม่วง', c2: '#FF9800', c2n: 'ส้ม' }, // 1
    { num: '3·5·8', c1: '#FF9800', c1n: 'ส้ม', c2: '#424242', c2n: 'ดำ/เทา' }, // 2
    { num: '2·4·5', c1: '#424242', c1n: 'ดำ/เทา', c2: '#2196F3', c2n: 'ฟ้า' }, // 3
    { num: '1·5·9', c1: '#F44336', c1n: 'แดง', c2: '#FFFFFF', c2n: 'ขาว' }, // 4
    { num: '2·3·6', c1: '#E91E63', c1n: 'ชมพู', c2: '#4CAF50', c2n: 'เขียว' }, // 5
    { num: '3·7·8', c1: '#2196F3', c1n: 'ฟ้า', c2: '#F44336', c2n: 'แดง' }  // 6
  ];
  var ENH_DAYS = ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัส','ศุกร์','เสาร์'];
  var enhDayName = ENH_DAYS[dayOfWeek] || 'อาทิตย์';
  var yeData = (typeof YEARLY_ENHANCEMENT !== 'undefined' && YEARLY_ENHANCEMENT[enhDayName]) ? YEARLY_ENHANCEMENT[enhDayName] : null;
  var pe = POWER_ELEMENTS[dayOfWeek] || POWER_ELEMENTS[0];
  var canonicalDirection = (yeData && yeData.direction) ? yeData.direction : 'ทิศตะวันออกเฉียงเหนือ';
  var enhancerCompassSvg = (typeof window !== 'undefined' && window.StarviaSVG && typeof window.StarviaSVG.enhancerCompass === 'function')
    ? '<div class="sv-svg-wrap">' + window.StarviaSVG.enhancerCompass({
        direction: canonicalDirection.replace(/^ทิศ/, ''),
        color1: { name: pe.c1n, hex: pe.c1 },
        color2: { name: pe.c2n, hex: pe.c2 },
        numbers: pe.num.split('·'),
        locked: !premiumUnlocked
      }) + '</div>'
    : '';
  var powerTip = premiumUnlocked
    ? '<div class="pc-desc"><span class="hl-gold">เคล็ดลับ:</span> ใช้เลข <strong>' + pe.num + '</strong> ต่อท้ายชื่อไลน์/รหัสผ่าน และใช้สี <strong>' + pe.c1n + '/' + pe.c2n + '</strong> เป็นภาพพื้นหลังมือถือในวันสำคัญ ร่วมกับ<strong>' + escapeHTML(canonicalDirection) + '</strong> เพื่อปรับคลื่นพลังงานดึงดูดความสำเร็จ</div>'
    : '<div class="pc-desc"><span class="hl-gold">ฟรี:</span> ทิศมงคลประจำวันเกิดคือ <strong>' + escapeHTML(canonicalDirection) + '</strong> · ปลดล็อกพรีเมียมเพื่อดูสีและเลขเสริมดวงครบชุด</div>';
  var powerCardHtml = '<div class="power-card">'
    + '<div class="pc-header"><span style="font-size:16px;">✨</span> พลังงานเสริมดวง · ทิศ สี และเลขมงคล</div>'
    + enhancerCompassSvg
    + '<div class="pc-grid">'
    + '<div class="pc-item"><div class="pc-title">🔢 เลขขับเคลื่อนชีวิต</div><div class="pc-value">' + (premiumUnlocked ? pe.num : '●-●-●') + '</div></div>'
    + '<div class="pc-item"><div class="pc-title">🧭 ทิศมงคลประจำวันเกิด</div><div class="pc-value" style="font-size:14px">' + escapeHTML(canonicalDirection) + '</div></div>'
    + '<div class="pc-item"><div class="pc-title">🎨 สีเสริมออร่า</div>'
    + '<div class="pc-colors">'
    + (premiumUnlocked
      ? '<div class="pc-color-wrap"><div class="pc-color-dot" style="background:' + pe.c1 + ';"></div><div class="pc-color-name">' + pe.c1n + '</div></div>'
        + '<div class="pc-color-wrap"><div class="pc-color-dot" style="background:' + pe.c2 + ';"></div><div class="pc-color-name">' + pe.c2n + '</div></div>'
      : '<div class="pc-lock-note" style="text-align:center;font-size:12px;color:#7a6a9a;padding:4px 0;">🔒 ปลดล็อกเพื่อดูสีและเลขเสริมดวง</div>')
    + '</div></div>'
    + '</div>'
    + powerTip
    + '</div>';

  // ═══ Life Graph V2 — คำนวณก่อน ใช้ร่วมกับ Domain ═══
  var lifeGraph = buildPersonalLifeGraphV2(birthDay, birthMonth, birthYearBE, ageY, p);
  var lifeGraphHtml = buildLifeGraphHtmlV2(lifeGraph);

  // ═══ Life Domain Forecast V2 — เฉพาะบุคคล เชื่อม Life Graph ═══
  var domainMatrix = buildLifeDomainForecastV2(birthDay, birthMonth, birthYearBE, ageY, p, lifeGraph);
  // เรียง domain ตาม score แล้วแสดงเฉพาะ top 2 สำหรับ free reader
  var sortedDomains = domainMatrix.domains.slice().sort(function(a, b){ return b.score - a.score; });
  var top2Keys = sortedDomains.slice(0, 2).map(function(d){ return d.key; });
  var domainRadarSvg = (typeof window !== 'undefined' && window.StarviaSVG && typeof window.StarviaSVG.domainRadar === 'function')
    ? '<div class="sv-svg-wrap">' + window.StarviaSVG.domainRadar({
        domains: domainMatrix.domains.map(function(d){
          return { label: d.label, score: d.score, locked: !premiumUnlocked && top2Keys.indexOf(d.key) < 0 };
        }),
        unlocked: premiumUnlocked
      }) + '</div>'
    : '';
  var domainIntro = premiumUnlocked
    ? domainMatrix.intro
    : 'ด้านที่เด่นที่สุด 2 อันดับแรกแสดงให้ดูฟรี — ปลดล็อกเพื่อดูครบทั้ง 6 ด้าน';
  var domainHtml = '<div class="domain-matrix">'
    + '<div class="domain-kicker">วิเคราะห์เฉพาะบุคคล</div>'
    + '<div class="domain-title">✦ ' + escapeHTML(domainMatrix.title) + ' ✦</div>'
    + '<div class="domain-desc">' + escapeHTML(domainIntro) + '</div>'
    + '<div class="domain-element-tone">' + escapeHTML(domainMatrix.elementSummary) + '</div>'
    + '<div class="domain-current-chip">🎯 วัยปัจจุบัน: ' + escapeHTML(domainMatrix.currentAgeRange) + '</div>'
    + domainRadarSvg;
  
  // === Top 2 domains: แสดงชัดเจน (นอก locked zone) ===
  domainHtml += '<div class="domain-grid">';
  domainMatrix.domains.forEach(function(domain){
    if (premiumUnlocked || top2Keys.indexOf(domain.key) >= 0) {
      domainHtml += buildDomainCardV2(domain, false);
    }
  });
  domainHtml += '</div>';
  
  // === ด้านอื่นๆ: อยู่ใน locked zone ===
  if (!premiumUnlocked) {
    domainHtml += '<div class="domain-locked-zone">';
    domainHtml += '<div class="domain-grid">';
    domainMatrix.domains.forEach(function(domain){
      if (top2Keys.indexOf(domain.key) < 0) {
        domainHtml += buildDomainCardV2(domain, true);
      }
    });
    domainHtml += '</div>';
    domainHtml += '</div>';
    
    // teaser + CTA
    var lowestDomain = domainMatrix.domains.reduce(function(min, d){ return d.score < min.score ? d : min; }, domainMatrix.domains[0]);
    domainHtml += buildTeaserReveal('✦ ด้านที่ต้องระวังที่สุด ✦',
      escapeHTML(lowestDomain.icon) + ' <span class="teaser-highlight">' + escapeHTML(lowestDomain.label) + '</span> จังหวะ' + escapeHTML(lowestDomain.level || 'ควรดูแล') + ' — "' + escapeHTML(lowestDomain.current) + '"')
    + buildWarningTeaser('คุณมีจุดอ่อนซ่อนอยู่ใน ' + escapeHTML(lowestDomain.label) + ' — รู้ก่อน แก้ก่อน')
    + buildConversionCta(
      '📖 ดูคัมภีร์แก้ดวง 6 ด้าน · ปลดล็อก 199 บาท',
      'โชค · การเงิน · สุขภาพ · ความรัก · การงาน · บริวาร — วิเคราะห์เฉพาะบุคคล',
      '94% บอกว่า "ตรงจนตกใจ"',
      'เปิดวิธีแก้ดวงเฉพาะตัวครบ 6 ด้าน'
    );
  }
  domainHtml += '</div>';
  var lifeGraphSectionHtml = '<div class="life-graph-section">' + lifeGraphHtml + '</div>';
  lifeGraphSectionHtml += '<div class="cross-section-link" onclick="var el=document.querySelector(\'.domain-matrix\');var col=el&&el.closest(\'.collapsible-section\');if(col){col.classList.remove(\'collapsed\');col.scrollIntoView({behavior:\'smooth\',block:\'start\'});}">🎯 ดูวิธีแก้ดวง 6 ด้าน →</div>';

  var monthlyLifeMap = buildMonthlyLifeMap(p, r, l, ds);
  var monthlyLifeMapHtml = buildMonthlyLifeMapHtml(monthlyLifeMap, premiumUnlocked);
  var windfallLuckGuide = buildWindfallLuckGuide(p, ds, dayOfWeek);
  var windfallLuckHtml = buildWindfallLuckHtml(windfallLuckGuide, premiumUnlocked);

  var birthWeekday = (ds ? new Date(ds).getDay() : dayOfWeek);
  var todayWeekday = today.getDay();
  // กำลังวันประจำตัว ใช้ birthWeekday; Easy Summary ใช้ todayWeekday × birthWeekday (ครบ 49 รูปแบบ)
  var briefData = buildDailyBrief(p, birthWeekday, { name: pe.c1n + ' · ' + pe.c2n, hex: pe.c1 }, birthWeekday);
  var todayBriefData = buildDailyBrief(p, todayWeekday, { name: pe.c1n + ' · ' + pe.c2n, hex: pe.c1 }, birthWeekday);
  todayBriefData.birthElement = p.el;
  var dailyCompatScore = Math.round(((sortedDomains[0] ? sortedDomains[0].score : 82) + (sortedDomains[1] ? sortedDomains[1].score : 78)) / 2);
  // กำลังวันประจำตัว — compact identity card
  var elementColors = { 'ไฟ': '#E8534A', 'น้ำ': '#5B9BD5', 'ลม': '#B8A8D8', 'ดิน': '#A0A060' };
  var ec = elementColors[briefData.element] || 'var(--g)';
  var cosmicBriefHtml = '<div class="weekday-power-card">'
    // Header badge — day + deity + element
    + '<div class="wpc-badge-row">'
    + '<div class="wpc-badge wpc-badge-day"><span class="wpc-badge-label">วันเกิด</span><span class="wpc-badge-value">' + briefData.label + '</span></div>'
    + '<div class="wpc-badge wpc-badge-deity"><span class="wpc-badge-label">เทวดาประจำวัน</span><span class="wpc-badge-value">' + briefData.deity + '</span></div>'
    + '<div class="wpc-badge wpc-badge-element" style="border-color:' + ec + '"><span class="wpc-badge-label">ธาตุ</span><span class="wpc-badge-value" style="color:' + ec + '">' + briefData.element + '</span></div>'
    + '</div>'
    // Title
    + '<div class="wpc-title">✦ กำลังวันประจำตัว ✦</div>'
    // Energy line — prominent
    + '<div class="wpc-energy">⚡ ' + briefData.energy + '</div>'
    // Color hint (single source of truth)
    + '<div class="wpc-color-hint">🎨 สีมงคล: <strong style="color:' + briefData.colorHex + '">' + briefData.colorName + '</strong></div>'
    // Three action items in a compact row
    + '<div class="wpc-actions">'
    + '<div class="wpc-action"><span class="wpc-action-icon">🎯</span><span class="wpc-action-label">โฟกัส</span><p>' + briefData.focus + '</p></div>'
    + '<div class="wpc-action"><span class="wpc-action-icon">⚠️</span><span class="wpc-action-label">ระวัง</span><p>' + briefData.warning + '</p></div>'
    + '<div class="wpc-action"><span class="wpc-action-icon">✨</span><span class="wpc-action-label">ปฏิบัติ</span><p>' + briefData.action + '</p></div>'
    + '</div>'
  + '</div>';

  // 5. ประกอบร่างการแสดงผล (Info + Power Elements + Radar)
  var natalAstrolabeSvg = (typeof window !== 'undefined' && window.StarviaSVG && typeof window.StarviaSVG.natalAstrolabe === 'function')
    ? '<div class="sv-svg-wrap">' + window.StarviaSVG.natalAstrolabe({
        planetSymbol: p.s,
        planetColor: p.c,
        element: p.el,
        rasiIdx: ri,
        lagnaIdx: li,
        hasTime: Boolean(ts)
      }) + '</div>'
    : '';

  // Blueprint Header Card
  var blueprintCardHtml = '<div class="blueprint-card">'
    + '<div class="bp-kicker">✦ พิมพ์เขียวชีวิตไทย ✦</div>'
    + '<div class="bp-hero">'
    + '<div class="bp-planet-main">'
    + '<span class="bp-planet-symbol" style="color:' + p.c + ';text-shadow:0 0 20px ' + p.c + '80">' + p.s + '</span>'
    + '<div><div class="bp-label">ดาวเจ้าชะตา</div><div class="bp-title">' + p.n + ' · ธาตุ' + p.el + '</div></div>'
    + '</div>'
    + '<div class="bp-age-meta"><span>เจ้าของดวง</span><strong>✦ ' + nm + ' ✦</strong><small>' + ageTxt + '</small></div>'
    + '</div>'
    + natalAstrolabeSvg
    + '<div class="bp-axis-grid">'
    + '<div class="bp-axis-card"><span class="bp-axis-label">ตัวตนภายนอก</span><div class="bp-axis-symbol rasi-symbol">' + rasiIconHtml(ri, r.n, 52) + '</div><strong style="color:' + r.c + '">' + r.n + '</strong><small>' + (r.trait || 'โทนบุคลิกและแรงขับหลัก') + '</small><p class="bp-axis-desc">' + (r.apply || '') + '</p></div>'
    + '<div class="bp-axis-card"><span class="bp-axis-label">วิธีที่โลกมองเห็น</span><div class="bp-axis-symbol rasi-symbol">' + rasiIconHtml(li, l.n, 52) + '</div><strong style="color:' + l.c + '">' + l.n + '</strong><small>' + (l.trait || 'ภาพแรกที่คนอื่นสัมผัสได้') + '</small>' + (ts ? '<p class="bp-axis-desc">' + (l.apply || '') + '</p>' : '<p class="bp-axis-hint">⚠️ ใส่เวลาเกิดเพื่อดูลัคนาที่แม่นยำ</p>') + '</div>'
    + '</div>'
    + '<div class="bp-summary">พิมพ์เขียวนี้สรุปแรงขับเดิมของคุณก่อนอ่านดวงรายเดือน — อายุเป็นเพียงบริบทเสริม ไม่ใช่ตัวตัดสินดวงทั้งหมด</div>'
    + '</div>';

  var tabMedallionsHtml = '';
  if (typeof window !== 'undefined' && window.StarviaSVG && typeof window.StarviaSVG.tabMedallion === 'function') {
    var tabDefs = [
      { key: 'overview', label: 'ตัวตน' },
      { key: 'love', label: 'คู่สัมพันธ์' },
      { key: 'career', label: 'การงาน' },
      { key: 'finance', label: 'การเงิน' }
    ];
    tabMedallionsHtml = '<div class="sv-svg-wrap sv-medallion-strip" style="flex-direction:row;flex-wrap:wrap;gap:14px;justify-content:center;">'
      + tabDefs.map(function(td){
          return '<div class="sv-medallion-item" style="display:flex;flex-direction:column;align-items:center;gap:4px;">'
            + window.StarviaSVG.tabMedallion(td.key, p.c)
            + '<span style="font-size:11px;font-weight:600;color:var(--tx2,#cec5e4);">' + td.label + '</span>'
            + '</div>';
        }).join('')
      + '</div>';
  }

  var detailTabsShellHtml = '<div class="detail-tabs-card">' + tabMedallionsHtml + '<div id="ts0" class="stacked-detail"></div>'
    + '</div>';

  var badgesHtml = '';
  if (typeof Gamification !== 'undefined') {
    var gState = Gamification.getState();
    var streak = Gamification.getStreak();
    if (gState.badges.length > 0 || streak > 0) {
      badgesHtml = '<div class="report-badges">'
        + '<div class="rb-title">🏆 ผลงานของคุณ</div>'
        + (streak > 0 ? Gamification.renderStreakBadge(streak) : '')
        + Gamification.renderBadges(gState.badges)
        + (gState.points > 0 ? Gamification.renderProgressBar(gState.points) : '')
        + '</div>';
    }
  }

  var pillar1Html = cosmicBriefHtml + powerCardHtml + buildYearlyEnhancementHtml(dayOfWeek, pe) + buildPlanetaryStrengthHtml(birthMonth, dayOfWeek);
  var pillar2Html = domainHtml;
  var pillar3Html = buildRahuKetuHtml(dayOfWeek, p) + buildYearlyTransitHtml(dayOfWeek);
  var pillar4Html = monthlyLifeMapHtml;
  var pillar5Html = windfallLuckHtml + '<div id="lottery-results-section" class="lottery-results-embedded" style="margin-top:16px;"></div>';
  var pillar6Html = lifeGraphSectionHtml + buildLifePeriodsHtml(dayOfWeek, ageY);
  var pillar7Html = detailTabsShellHtml + buildCoupleCompatibilityHtml(p.el);

  wrap.innerHTML = blueprintCardHtml
    + buildEasySummary(todayBriefData, sortedDomains.slice(0, 2), dailyCompatScore)
    + '<div class="streak-progress-anchor"></div>'
    + '<div class="streak-discount-anchor"></div>'
    + badgesHtml
    // ── 7 Consolidated Pillars ──
    + wrapCollapsible("✦ รหัสกำเนิด & เสริมดวง ✦", "กำลังวัน · สี/เลข/ทิศมงคล · พลังเดือนเกิด", pillar1Html)
    + wrapCollapsible("✦ คัมภีร์แก้ดวง 6 ด้าน ✦", "โชค · การเงิน · สุขภาพ · ความรัก · การงาน · บริวาร · ภารกิจ 7 วัน", pillar2Html, true)
    + wrapCollapsible("🌑 แนวโน้มปีนี้ — ราหูเกตุ + จังหวะดาว", "ราหูย้าย · เกตุ · จังหวะดาว 5 ด้าน · แผนปีนี้", pillar3Html, true)
    + wrapCollapsible("🔮 ปฏิทินหมอทักเดือนนี้", "ปฏิทิน 30 วัน · จังหวะ 4 สัปดาห์ · วันดี-วันระวัง", pillar4Html, true)
    + wrapCollapsible("🎰 ลาภลอย & ผลสลากกินแบ่ง", "เลขนำโชค · ทิศเปิดโชค · ผลสลากล่าสุด", pillar5Html, true)
    + wrapCollapsible("📊 กราฟชีวิต & ทักษา 12 ปี", "กราฟชีวิตเฉพาะตัว · วงจร 12 ปี · จุดเปลี่ยนอายุ", pillar6Html, true)
    + wrapCollapsible("📋 คัมภีร์ฉบับเต็ม 4 หมวด", "ตัวตน · ความสัมพันธ์ · การงาน · เงิน · ธาตุคู่สมพงษ์", pillar7Html, true);

  // ✨ Focus management: move keyboard focus to the report after it renders
  // (helps screen reader and keyboard users know the new content is ready)
  setTimeout(function() {
    if (!wrap) return;
    var firstHeading = wrap.querySelector('h1, h2, .blueprint-card');
    if (firstHeading) {
      if (!firstHeading.hasAttribute('tabindex')) {
        firstHeading.setAttribute('tabindex', '-1');
      }
      try { firstHeading.focus({ preventScroll: true }); } catch (e) { firstHeading.focus(); }
      announce('รายงานดวงชะตาของคุณพร้อมแล้ว');
    }
  }, 500);

  // 6. อ้างอิงและเนื้อหาใน Tabs
  var refDesc = {
    p_r_l: 'วิเคราะห์จาก <span class="hl-purple">ดาวเจ้าชะตา ('+p.n+')</span> ที่บอกแก่นแท้ ผสมผสานกับ <span class="hl-purple">ราศี ('+r.n+')</span> ที่บอกวิธีแสดงออก และ <span class="hl-purple">ลัคนา ('+l.n+')</span> ที่บอกตัวตนเบื้องลึก',
    thaksa: 'วิเคราะห์จาก <span class="hl-purple">หลักทักษาปกรณ์</span> ศาสตร์โบราณที่ถอดรหัสวันเกิด เพื่อหา "ศรี" (พลังงานที่เสริมมงคล) และ "กาลกิณี" (พลังงานเงาที่คอยฉุดรั้ง)',
    wk: 'วิเคราะห์จากมุมตั้งฉากและเรือนอริ/มรณะ ของ <span class="hl-purple">ดาว'+p.n+'</span> ซึ่งสะท้อนจุดเปราะบางที่ซ่อนอยู่ในจิตใต้สำนึก',
    lv: 'วิเคราะห์จากเรือนปัตนิ (คู่ครอง) ผสมผสานกับลักษณะธาตุ'+p.el+' ซึ่งควบคุมวิธีที่คุณมอบและรับความรัก',
    ca: 'วิเคราะห์จากเรือนกัมมะ (การงาน) ของ <span class="hl-purple">ดาว'+p.n+'</span> และ <span class="hl-purple">ลัคนา'+l.n+'</span> ซึ่งกำหนดพื้นที่ที่คุณจะเปล่งประกายได้ดีที่สุด',
    mn: 'วิเคราะห์จากเรือนกดุมภะ (การเงิน) และลักษณะการใช้ทรัพยากรของคนธาตุ'+p.el,
    past: 'วิเคราะห์จากไทม์ไลน์ช่วงอายุที่ผ่านมา เพื่อดูว่าช่วงไหนชีวิตสร้างนิสัยนี้ขึ้นมา และอะไรพาคุณรอดมาได้',
    pres: 'วิเคราะห์จากช่วงอายุปัจจุบัน เพื่ออ่านว่าชีวิตกำลังทดสอบอะไร และควรปรับอะไรทันที',
    fut: 'วิเคราะห์จากช่วงอายุถัดไปและแนวโน้มชีวิต เพื่อเตรียมตัวก่อนเหตุการณ์สำคัญจะเข้ามา'
  };

  var TB=[
    {lb:'ตัวตน', secs:[
      {t:u.s0[0], c:p.p, rf:refDesc.p_r_l},
      {t:'สไตล์การแสดงออก (ราศีเกิด)', c:rasiHtml, rf:'วิเคราะห์จากราศีเกิด ('+r.n+') ซึ่งเป็นรูปแบบพลังงานที่คุณใช้ขับเคลื่อนตัวเองบนโลกใบนี้'},
      {t:'รหัสผ่านชีวิต (ทักษาปกรณ์)', c:thaksaHtml, rf:refDesc.thaksa},
      {t:u.s0[1], c:p.str, rf:'วิเคราะห์จากพลังงานธาตุ'+p.el+' และลักษณะเด่นของดาว'+p.n},
      {t:u.s0[2], c:wkFull, rf:'วิเคราะห์จากมุมตั้งฉากและเรือนอริ/มรณะ ของ <span class="hl-purple">ดาว'+p.n+'</span> ซึ่งสะท้อนจุดเปราะบางที่ซ่อนอยู่ในจิตใต้สำนึก'}
    ]},
    {lb:'คู่สัมพันธ์', secs:[{t:'ความสัมพันธ์', c:p.lv, rf:refDesc.lv}]},
    {lb:'การงาน', secs:[{t:u.s0[4], c:p.ca, rf:refDesc.ca}]},
    {lb:'การเงิน', secs:[{t:u.s0[5], c:p.mn, rf:refDesc.mn}]}
  ];

  buildStackedDetail('ts0','s0_',TB,p,u);

  // 7. กล่องนัดหมายส่วนตัว (ลิงก์ Inbox ของคุณ)
  var consultHtml = '<div class="private-consult-card">'
    + '<div class="pcc-subtitle">การอ่านส่วนตัวแบบเจาะลึก</div>'
    + '<div class="pcc-title">✦ ปลดล็อกดวงชะตาแบบเจาะลึก ✦</div>'
    + '<div class="pcc-desc">ผลทำนายที่คุณเพิ่งอ่านเป็นเพียงเศษเสี้ยวของจักรวาลในตัวคุณ หากคุณกำลังเผชิญทางแยกของชีวิต หรือต้องการคำแนะนำแบบเจาะลึกเพื่อก้าวข้ามอุปสรรค... ให้ดวงดาวและเราช่วยนำทาง</div>'
    + '<a href="https://m.me/61573341702581" target="_blank" class="pcc-btn">จองคิวปรึกษาส่วนตัว</a>'
    + '</div>';

  if (typeof initCollapsibleSections === 'function') initCollapsibleSections();
  // ✨ Scroll-triggered reveal — all report cards float up when scrolled into view
  (function(){
    var cards = wrap.querySelectorAll(':scope > .card, :scope > .mc, :scope > .blueprint-card, :scope > .detail-tabs-card, :scope > .collapsible-section, :scope > .life-graph-card');
    for(var ci = 0; ci < cards.length; ci++){
      cards[ci].classList.add('reveal');
      cards[ci].style.transitionDelay = (ci * 0.06) + 's';
    }
    // Re-observe new elements with IntersectionObserver
    if(typeof window._revealObserver !== 'undefined') {
      cards.forEach(function(el){ window._revealObserver.observe(el); });
    }
  })();
  // Load lottery results once after report renders (deduplicated timer)
  if (typeof loadLotteryResults === 'function') {
    if (window._starviaLotteryTimer) clearTimeout(window._starviaLotteryTimer);
    window._starviaLotteryTimer = setTimeout(loadLotteryResults, 400);
  }
  
  // Insert closing block at report end (top-level) so buttons stay visible
  // in card-menu mode too (same pattern as renderer-couple.js)
  wrap.insertAdjacentHTML('beforeend',
    '<div class="mc"><div class="mc-l">✦ '+u.mn+' · '+nm+' ✦</div>'
    +'<div class="mc-t">"'+p.man+'"</div></div>'
    + '<div id="ind-share-section" class="ind-share-section"></div>'
    + consultHtml
    +'<div class="rbt"><button class="rbtn" data-action="reset-mode" data-mode="0">'+u.r0+'</button> <button class="rbtn rbtn-clear" data-action="clear-mode" data-mode="0">🗑 ล้างข้อมูล ดูคนใหม่</button></div>'
  );

  // Render personalized share buttons
  if (typeof ShareViral !== 'undefined' && ShareViral.renderPersonalizedShare) {
    ShareViral.renderPersonalizedShare('ind-share-section', p.man, nm);
  }

  // Card Menu จิ้มการ์ดดูทีละหน้า (12 ต.ค.69)
  var cmApi = (typeof CardMenu !== 'undefined') ? CardMenu : ((typeof window !== 'undefined' && window.CardMenu) ? window.CardMenu : null);
  if (cmApi && cmApi.build) cmApi.build('r0');
}

// ===== NEW CONTENT RENDERERS (Phase 2) =====

function buildYearlyTransitHtml(dayOfWeek) {
  if (typeof YEARLY_TRANSIT === 'undefined') return '<p style="color:var(--tx2)">ข้อมูลอยู่ระหว่างโหลด</p>';
  var DAY_NAMES = ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
  var dayName = DAY_NAMES[dayOfWeek] || 'อาทิตย์';
  var yt = YEARLY_TRANSIT[dayName] || (dayOfWeek === 4 ? YEARLY_TRANSIT['พฤหัส'] : null);
  if (!yt) return '';
  var domains = [
    {key:'career',icon:'💼',label:'การงาน'},
    {key:'money',icon:'💰',label:'การเงิน'},
    {key:'love',icon:'💕',label:'ความรัก'},
    {key:'health',icon:'🏃',label:'สุขภาพ'},
    {key:'luck',icon:'🍀',label:'โชคลาภ'}
  ];
  var trendIcon = {'ขึ้น':'📈','ลง':'📉','คงที่':'➡️'};
  var html = '<div class="yt-card">';
  html += '<div class="yt-title">✦ แนวโน้มชีวิตปีนี้ — คนเกิดวัน' + dayName + ' ✦</div>';
  if (yt.highlight) html += '<div class="yt-highlight">' + escapeHTML(yt.highlight) + '</div>';
  if (yt.star) html += '<div class="yt-star" style="margin:8px 0 12px;padding:8px 12px;border-radius:10px;background:rgba(212,175,55,0.1);border:1px solid rgba(212,175,55,0.28);font-size:13px;">🪐 <strong>ดาวจรสำคัญปีนี้:</strong> ' + escapeHTML(yt.star) + '</div>';
  domains.forEach(function(d) {
    var item = yt[d.key];
    if (!item) return;
    var trend = trendIcon[item.trend] || '➡️';
    html += '<div class="yt-domain">';
    html += '<div class="yt-domain-header"><span>' + d.icon + ' ' + d.label + '</span><span>' + trend + ' ' + escapeHTML(item.trend) + '</span></div>';
    html += '<div class="yt-detail">' + escapeHTML(item.detail) + '</div>';
    if (item.action) html += '<div class="yt-action"><strong>สิ่งที่ควรทำ:</strong> ' + escapeHTML(item.action) + '</div>';
    html += '</div>';
  });
  if (yt.todo && yt.todo.length) {
    html += '<div class="yt-todo" style="margin-top:12px;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(212,175,55,0.2);">'
      + '<div class="yt-todo-title" style="font-weight:700;color:var(--g,#d4af37);margin-bottom:6px;">✦ สิ่งที่ควรลงมือทำปีนี้ ✦</div>'
      + '<ul class="yt-todo-list" style="margin:0;padding-left:18px;font-size:13px;line-height:1.7;">'
      + yt.todo.map(function(t){ return '<li>' + escapeHTML(t) + '</li>'; }).join('')
      + '</ul></div>';
  }
  if (yt.advice) html += '<div class="yt-advice">✨ ' + escapeHTML(yt.advice) + '</div>';
  html += '</div>';
  return html;
}

function buildRahuKetuHtml(dayOfWeek, p) {
  if (typeof RAHU_KETU === 'undefined') return '';
  var DAY_NAMES = ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัส','ศุกร์','เสาร์'];
  var dayName = DAY_NAMES[dayOfWeek] || 'อาทิตย์';
  var rk = RAHU_KETU;
  var html = '<div class="rk-card">';

  // Rahu Eclipse SVG
  if (typeof window !== 'undefined' && window.StarviaSVG && typeof window.StarviaSVG.rahuEclipse === 'function') {
    var KETU_OPPOSITE = {
      'กุมภ์':'สิงห์','สิงห์':'กุมภ์','เมษ':'ตุลย์','ตุลย์':'เมษ',
      'พฤษภ':'พิจิก','พิจิก':'พฤษภ','เมถุน':'ธนู','ธนู':'เมถุน',
      'กรกฎ':'มกร','มกร':'กรกฎ','กันย์':'มีน','มีน':'กันย์'
    };
    var ytDayNames = ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
    var ytDay = ytDayNames[dayOfWeek] || 'อาทิตย์';
    var ytRow = (typeof YEARLY_TRANSIT !== 'undefined') ? (YEARLY_TRANSIT[ytDay] || YEARLY_TRANSIT[dayName]) : null;
    var mapDir = function(tr){ return tr === 'ขึ้น' ? 'up' : (tr === 'ลง' ? 'down' : 'flat'); };
    var trends = ytRow ? [
      { label: 'งาน', dir: mapDir(ytRow.career && ytRow.career.trend) },
      { label: 'เงิน', dir: mapDir(ytRow.money && ytRow.money.trend) },
      { label: 'รัก', dir: mapDir(ytRow.love && ytRow.love.trend) },
      { label: 'สุขภาพ', dir: mapDir(ytRow.health && ytRow.health.trend) },
      { label: 'โชค', dir: mapDir(ytRow.luck && ytRow.luck.trend) }
    ] : undefined;
    var rahuSign = (rk.currentTransit && rk.currentTransit.sign) || 'กุมภ์';
    html += '<div class="sv-svg-wrap">' + window.StarviaSVG.rahuEclipse({
      rahuSign: rahuSign,
      ketuSign: KETU_OPPOSITE[rahuSign] || 'สิงห์',
      planetSymbol: (p && p.s) ? p.s : '☉',
      trends: trends
    }) + '</div>';
  }

  // Intro
  if (rk.intro) html += '<div class="rk-intro">' + escapeHTML(rk.intro) + '</div>';

  // Current transit
  if (rk.currentTransit) {
    var ct = rk.currentTransit;
    html += '<div class="rk-section rk-current">';
    html += '<div class="rk-subtitle">🌐 ราหูปัจจุบัน ' + (ct.signEmoji||'') + ' ราศี' + escapeHTML(ct.sign||'') + '</div>';
    html += '<div class="rk-transit-period">⏱️ ' + escapeHTML(ct.period||'') + '</div>';
    html += '<div class="rk-transit-meaning">' + escapeHTML(ct.meaning||'') + '</div>';
    if (ct.affectedDays && ct.affectedDays.length) {
      html += '<div class="rk-transit-affected">⚠️ คนเกิดวัน<strong>' + ct.affectedDays.join('</strong>, <strong>') + '</strong> ได้รับผลมากในช่วงนี้</div>';
    }
    if (ct.advice) html += '<div class="rk-advice">💡 ' + escapeHTML(ct.advice) + '</div>';
    html += '</div>';
  }

  // Rahu by sign table
  if (rk.rahuBySign) {
    html += '<div class="rk-section">';
    html += '<div class="rk-subtitle">📊 ตาราง 12 ราศี — หาแถวราศีตัวเองอ่านบรรทัดเดียวพอ</div>';
    html += '<details class="rk-details"><summary>เปิดดูตารางทั้ง 12 ราศี</summary>';
    html += '<table class="rk-table"><thead><tr><th>ราศี</th><th>ได้ผลมาก</th><th>เปลี่ยนเรื่อง</th></tr></thead><tbody>';
    var signs = ['เมษ','พฤษภ','เมถุน','กรกฎ','สิงห์','กันย์','ตุลย์','พิจิก','ธนู','มังกร','กุมภ์','มีน'];
    signs.forEach(function(s) {
      var data = rk.rahuBySign[s];
      if (!data) return;
      var isCurrent = (rk.currentTransit && rk.currentTransit.sign === s);
      var rowCls = isCurrent ? 'rk-row-current' : '';
      html += '<tr class="' + rowCls + '"><td>' + (data.emoji||'') + ' ' + s + (isCurrent ? ' 🔵' : '') + '</td><td>' + escapeHTML(data.affected) + '</td><td>' + escapeHTML(data.topic) + '</td></tr>';
    });
    html += '</tbody></table></details></div>';
  }

  // Per-birth-day effects
  if (rk.rahu && rk.rahu[dayName]) {
    var rh = rk.rahu[dayName];
    html += '<div class="rk-section">';
    html += '<div class="rk-subtitle">🌑 ราหูกับคนเกิดวัน' + dayName + '</div>';
    html += '<div class="rk-impact"><strong>จะเกิดอะไร:</strong> ' + escapeHTML(rh.impact) + '</div>';
    html += '<div class="rk-change"><strong>เปลี่ยนเรื่อง:</strong> ' + escapeHTML(rh.change) + '</div>';
    if (rh.advice) html += '<div class="rk-advice"><strong>💡 วิธีรับมือ:</strong> ' + escapeHTML(rh.advice) + '</div>';
    html += '</div>';
  }

  // Ketu section
  if (rk.ketu && rk.ketu[dayName]) {
    var kt = rk.ketu[dayName];
    html += '<div class="rk-section">';
    html += '<div class="rk-subtitle">🌗 เกตุ — เรื่องที่คนเกิดวัน' + dayName + 'ควรปล่อย</div>';
    html += '<div class="rk-impact"><strong>ปล่อยเรื่อง:</strong> ' + escapeHTML(kt.impact) + '</div>';
    html += '<div class="rk-change"><strong>ทำอย่างไร:</strong> ' + escapeHTML(kt.change) + '</div>';
    if (kt.advice) html += '<div class="rk-advice"><strong>💡 บทเรียน:</strong> ' + escapeHTML(kt.advice) + '</div>';
    html += '</div>';
  }

  // Coping strategies
  if (rk.coping && rk.coping.length) {
    html += '<div class="rk-section">';
    html += '<div class="rk-subtitle">🧭 ถึงช่วงเปลี่ยน ทำแบบนี้</div>';
    rk.coping.forEach(function(c) {
      html += '<div class="rk-coping-item"><strong>' + escapeHTML(c.situation) + '</strong>: ' + escapeHTML(c.action) + '</div>';
    });
    html += '</div>';
  }

  // Wisdom
  if (rk.wisdom) html += '<div class="rk-wisdom"><blockquote>✨ ' + escapeHTML(rk.wisdom) + '</blockquote></div>';

  html += '</div>';
  return html;
}

function buildYearlyEnhancementHtml(dayOfWeek, canonicalPe) {
  if (typeof YEARLY_ENHANCEMENT === 'undefined') return '';
  var DAY_NAMES = ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัส','ศุกร์','เสาร์'];
  var dayName = DAY_NAMES[dayOfWeek] || 'อาทิตย์';
  var ye = YEARLY_ENHANCEMENT[dayName];
  if (!ye) return '';
  var itemsText = canonicalPe
    ? ('สี' + canonicalPe.c1n + ' สี' + canonicalPe.c2n + ' · เลข ' + canonicalPe.num + (ye.items ? ' · ' + ye.items.replace(/^สี[^,]+,\s*/, '') : ''))
    : ye.items;

  var html = '<div class="ye-card">';

  // === ส่วนที่ 1: Header ===
  html += '<div class="ye-header">'
    + '<div class="ye-title">✦ วิธีเสริมดวงปีนี้ ✦</div>'
    + '<div class="ye-subtitle">คนเกิดวัน' + dayName + ' · ' + escapeHTML(ye.currentTransit || '') + '</div>'
    + '</div>';

  // === ส่วนที่ 2: คำอธิบายความหมาย ===
  html += '<div class="ye-etymology">'
    + '<div class="ye-etym-label">📚 "เสริมดวง" คืออะไร?</div>'
    + '<div class="ye-etym-body">'
    + '"เสริมดวง" ในโหราศาสตร์ไทยโบราณ <strong>ไม่ใช่การ "เปลี่ยนดวง"</strong> แต่คือการ <em>ปรับสมดุลพลังงาน</em> ให้สอดคล้องกับจังหวะดาวที่โคจรอยู่'
    + '<br><br>'
    + 'หลักการสำคัญ: <strong>ดวงบอกแนวโน้ม แต่การกระทำคือตัวเปลี่ยนผลลัพธ์</strong>'
    + ' — ปีนี้ดาวอะไรเด่น → เสริมทางนั้น · ปีนี้ดาวอะไรอ่อน → ระวังทางนั้น'
    + '<br><br>'
    + 'การเสริมดวงมี 4 วิธีหลัก: <strong>สีมงคล</strong> (ปรับพลังสี) · <strong>ของมงคล</strong> (เครื่องราง/วัตถุ) · <strong>ทิศมงคล</strong> (ทิศที่ดาวส่งผลดี) · <strong>การกระทำ</strong> (พฤติกรรมที่เสริมพลัง)'
    + '</div>'
    + '</div>';

  // === ส่วนที่ 3: รายละเอียด ===
  if (itemsText) {
    html += '<div class="ye-detail-card ye-detail-items">'
      + '<div class="ye-detail-icon">🎁</div>'
      + '<div class="ye-detail-content">'
      + '<div class="ye-detail-label">ของเสริมมงคล</div>'
      + '<div class="ye-detail-text">' + escapeHTML(itemsText) + '</div>'
      + '</div>'
      + '</div>';
  }

  if (ye.direction) {
    html += '<div class="ye-detail-card ye-detail-direction">'
      + '<div class="ye-detail-icon">🧭</div>'
      + '<div class="ye-detail-content">'
      + '<div class="ye-detail-label">ทิศมงคล</div>'
      + '<div class="ye-detail-text">' + escapeHTML(ye.direction) + '</div>'
      + '</div>'
      + '</div>';
  }

  // === ส่วนที่ 4: Transit ตามดาวปีนี้ ===
  if (ye.transit) {
    html += '<div class="ye-transit-section">'
      + '<div class="ye-transit-title">🌟 ดาวปีนี้ส่งผลอย่างไร?</div>';

    var planetColors = {
      'อาทิตย์': '#FF6B35', 'จันทร์': '#C0C0C0', 'อังคาร': '#E63946',
      'พุธ': '#2EC4B6', 'ราหู': '#7B2D8E', 'เสาร์': '#1D3557', 'พฤหัส': '#F4A261'
    };

    var transitKeys = Object.keys(ye.transit);
    for (var i = 0; i < transitKeys.length; i++) {
      var planet = transitKeys[i];
      var advice = ye.transit[planet];
      var pColor = planetColors[planet] || '#7B68EE';
      html += '<div class="ye-transit-item">'
        + '<div class="ye-transit-dot" style="background:' + pColor + '"></div>'
        + '<div class="ye-transit-planet" style="color:' + pColor + '">' + escapeHTML(planet) + '</div>'
        + '<div class="ye-transit-advice">' + escapeHTML(advice) + '</div>'
        + '</div>';
    }
    html += '</div>';
  }

  // === ส่วนที่ 5: เชื่อมกลับ ===
  html += '<div class="ye-connect">'
    + '<div class="ye-connect-icon">🔗</div>'
    + '<div class="ye-connect-text">'
    + '<strong>ดูเพิ่มเติม:</strong> '
    + '<span class="ye-link" onclick="document.querySelector(\'.collapsible-toggle[data-section=\\\'yearlyTransit\'\']\')?.click()">แนวโน้มชีวิตปีนี้</span> · '
    + '<span class="ye-link" onclick="document.querySelector(\'.collapsible-toggle[data-section=\\\'domain\'\']\')?.click()">คัมภีร์แก้ดวง 6 ด้าน</span> · '
    + '<span class="ye-link" onclick="document.querySelector(\'.collapsible-toggle[data-section=\\\'rahuketu\'\']\')?.click()">ราหูเกตุ</span>'
    + '</div>'
    + '</div>';

  html += '</div>';
  return html;
}

function buildPlanetaryStrengthHtml(birthMonth, dayOfWeek) {
  if (typeof PLANETARY_STRENGTH === 'undefined') return '';
  var MONTH_NAMES = ['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม'];
  if (!birthMonth || birthMonth < 1 || birthMonth > 12) return '';
  var monthName = MONTH_NAMES[birthMonth - 1];
  var ps = PLANETARY_STRENGTH[monthName];
  if (!ps) return '';

  var planetColors = {
    'อาทิตย์': '#FF6B35', 'จันทร์': '#C0C0C0', 'อังคาร': '#E63946',
    'พุธ': '#2EC4B6', 'ราหู': '#7B2D8E', 'เสาร์': '#1D3557', 'พฤหัส': '#F4A261',
    'ศุกร์': '#E8A0BF'
  };

  // แยกดาวหลายดวง (เช่น "เสาร์ + ราหู")
  var strengthPlanets = (ps.strength || '').split('+').map(function(s){ return s.trim(); });
  var weaknessPlanets = (ps.weakness || '').split('+').map(function(s){ return s.trim(); });

  var html = '<div class="ps-card">';

  // === ส่วนที่ 1: Header ===
  html += '<div class="ps-header">'
    + '<div class="ps-title">✦ กำลังวันประจำเดือนเกิด ✦</div>'
    + '<div class="ps-subtitle">' + escapeHTML(monthName) + ' · ' + escapeHTML(ps.dateRange || '') + ' · ราศี' + escapeHTML(ps.zodiac || '') + '</div>'
    + '</div>';

  if (typeof window !== 'undefined' && window.StarviaSVG && typeof window.StarviaSVG.thaksaWheel === 'function') {
    html += '<div class="sv-svg-wrap">' + window.StarviaSVG.thaksaWheel({
      birthDayIdx: typeof dayOfWeek === 'number' ? dayOfWeek : 0,
      power: ps.power || 17,
      strengthPlanet: ps.strength || 'ศรี',
      weaknessPlanet: ps.weakness || 'กาลกิณี'
    }) + '</div>';
  }

  // === ส่วนที่ 2: คำอธิบายความหมาย ===
  html += '<div class="ps-etymology">'
    + '<div class="ps-etym-label">📚 "กำลังวัน" คืออะไร?</div>'
    + '<div class="ps-etym-body">'
    + '"กำลังวัน" ในโหราศาสตร์ไทยโบราณ หมายถึง <strong>พลังของดาวพระเคราะห์ที่กำกับวันเกิด</strong> '
    + 'ซึ่งส่งผลต่ออุปนิสัย จุดแข็ง จุดอ่อน และวิธีใช้ชีวิต'
    + '<br><br>'
    + 'แต่ละเดือนเกิดมี <strong>ดาวเจ้าปาง</strong> (ดาวที่ทรงพลังที่สุด) '
    + 'และ <strong>ดาวอ่อน</strong> (ดาวที่ต้องระวัง) — '
    + 'รู้จุดแข็ง → ใช้เป็นอาวุธ · รู้จุดอ่อน → เตรียมรับมือ'
    + '<br><br>'
    + 'ดาวเจ้าปางไม่ใช่แค่ "นิสัย" แต่คือ <em>พลังงานหลักที่ขับเคลื่อนชีวิต</em> — '
    + 'ยิ่งเข้าใจ ยิ่งใช้ชีวิตได้ตรงจุด'
    + '</div>'
    + '</div>';

  // === ส่วนที่ 3: ดาวเจ้าปาง + ความเชี่ยวชาญ (แสดงเสมอ — UI แบบ C) ===
  // แสดงแค่สิ่งที่อ่านง่าย ส่วนตัวเลข (power) ซ่อนไว้ใน toggle ด้านล่าง
  var mainPlanet = strengthPlanets[0] || ps.planet || '';
  var mainPlanetColor = planetColors[mainPlanet] || '#7B68EE';
  html += '<div class="ps-expertise">'
    + '<div class="ps-expertise-row">'
    + '<span class="ps-expertise-label">🪐 ดาวเจ้าปาง</span>'
    + '<span class="ps-expertise-value" style="color:' + mainPlanetColor + '">' + escapeHTML(mainPlanet) + '</span>'
    + '</div>'
    + '<div class="ps-expertise-row">'
    + '<span class="ps-expertise-label">📖 ความเชี่ยวชาญ</span>'
    + '<span class="ps-expertise-value">' + escapeHTML(ps.expertise || ps.description || '—') + '</span>'
    + '</div>'
    + '</div>';

  // === ส่วนที่ 4: Toggle — ดูค่าพละ (ซ่อนไว้ก่อน คลิกดู) ===
  if (ps.power) {
    html += '<details class="ps-power-detail">'
      + '<summary class="ps-power-toggle">🔍 ดูค่าพละ ' + ps.power + '/21 ตามคัมภีร์ →</summary>'
      + '<div class="ps-power-bar">'
      + '<div class="ps-power-label">กำลังวัน (พละ)</div>'
      + '<div class="ps-power-value-wrap">'
      + '<div class="ps-power-number">' + ps.power + '</div>'
      + '<div class="ps-power-bar-track"><div class="ps-power-bar-fill" style="width:' + Math.round(ps.power/21*100) + '%"></div></div>'
      + '<div class="ps-power-max">/ 21</div>'
      + '</div>'
      + '<div class="ps-power-desc">ค่าพละของดาว' + escapeHTML(ps.planet) + ' ตามคัมภีร์โหราศาสตร์ไทยมาตรฐาน — '
      + 'ค่านี้ไม่ได้บอกว่า "ดวงดี/ไม่ดี" แต่บอกว่า<strong>ดาวนี้เด่นเรื่องอะไร</strong> '
      + '(คะแนนเยอะ = เด่นเฉพาะทาง, คะแนนน้อย = เรื่องอื่นมากกว่า)</div>'
      + '</div>'
      + '</details>';
  }

  // === ส่วนที่ 4: ดาวเจ้าปาง + จุดอ่อน ===
  html += '<div class="ps-planet-cards">';

  // ดาวเจ้าปาง (จุดแข็ง)
  for (var i = 0; i < strengthPlanets.length; i++) {
    var sp = strengthPlanets[i];
    var spColor = planetColors[sp] || '#7B68EE';
    html += '<div class="ps-planet-card ps-strength-card" style="border-left-color:' + spColor + '">'
      + '<div class="ps-planet-icon" style="color:' + spColor + '">🪐</div>'
      + '<div class="ps-planet-info">'
      + '<div class="ps-planet-label">จุดแข็ง · ดาวเจ้าปาง</div>'
      + '<div class="ps-planet-name" style="color:' + spColor + '">' + escapeHTML(sp) + '</div>'
      + '</div>'
      + '</div>';
  }

  // ดาวอ่อน (จุดอ่อน)
  for (var j = 0; j < weaknessPlanets.length; j++) {
    var wp = weaknessPlanets[j];
    var wpColor = planetColors[wp] || '#7B68EE';
    html += '<div class="ps-planet-card ps-weakness-card" style="border-left-color:' + wpColor + '">'
      + '<div class="ps-planet-icon" style="color:' + wpColor + '">⚠️</div>'
      + '<div class="ps-planet-info">'
      + '<div class="ps-planet-label">จุดอ่อน · ดาวที่ต้องระวัง</div>'
      + '<div class="ps-planet-name" style="color:' + wpColor + '">' + escapeHTML(wp) + '</div>'
      + '</div>'
      + '</div>';
  }

  html += '</div>';

  // === ส่วนที่ 4: คำอธิบาย + คำแนะนำ ===
  if (ps.description) {
    html += '<div class="ps-detail-card">'
      + '<div class="ps-detail-icon">💎</div>'
      + '<div class="ps-detail-content">'
      + '<div class="ps-detail-label">ลักษณะเด่นของคุณ</div>'
      + '<div class="ps-detail-text">' + escapeHTML(ps.description) + '</div>'
      + '</div>'
      + '</div>';
  }

  if (ps.advice) {
    html += '<div class="ps-detail-card ps-advice-card">'
      + '<div class="ps-detail-icon">🧭</div>'
      + '<div class="ps-detail-content">'
      + '<div class="ps-detail-label">คำแนะนำจากดาวเจ้าปาง</div>'
      + '<div class="ps-detail-text">' + escapeHTML(ps.advice) + '</div>'
      + '</div>'
      + '</div>';
  }

  // === ส่วนที่ 5: เชื่อมกลับ ===
  html += '<div class="ps-connect">'
    + '<div class="ps-connect-icon">🔗</div>'
    + '<div class="ps-connect-text">'
    + '<strong>ดูเพิ่มเติม:</strong> '
    + '<span class="ps-link" onclick="document.querySelector(\'.collapsible-toggle[data-section=\\\'taksa\'\']\')?.click()">ทักษามหาอุติ — ช่วงชีวิตตามดาว</span> · '
    + '<span class="ps-link" onclick="document.querySelector(\'.collapsible-toggle[data-section=\\\'domain\'\']\')?.click()">คัมภีร์แก้ดวง 6 ด้าน</span>'
    + '</div>'
    + '</div>';

  html += '</div>';
  return html;
}
