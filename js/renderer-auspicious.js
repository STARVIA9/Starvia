// Auspicious reading renderer v2 (Mode 2)
// Redesigned: "ฤกษ์ยามวันดี" → personalized by birth element × today element
// Replaced: generic คาถา → "เหตุเสริม" จากพลังงานจักรวาล 5 ระดับ
// Added: แบบฝึก 7 วัน — practical life exercises

function go2(){
  var ds=document.getElementById('d2').value; if(!ds)return;
  // โควต้ารายวัน (พรีเมียมไม่จำกัด)
  if (!premiumIsUnlocked()) {
    if (!canReadFree()) { renderQuotaLock(document.getElementById('r2')); return; }
    incrementDailyReadCount();
  }
  var u=U(), PL2=getPL();
  var nm=document.getElementById('n2').value||(u.pdef||'บุคคลนี้');
  var pw=new Date(ds).getDay(), p=PL2[pw];

  // ✨ Smooth transition: fade out form first
  var formCard = document.getElementById('fc2');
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

    if (document.body && document.body.classList) document.body.classList.add('has-report');
    setTimeout(function(){
      // ✨ Smooth transition: fade out skeleton
      loadEl.style.opacity = '0';
      setTimeout(function(){
        hideLoad();
        loadEl.style.opacity = '';
        loadEl.style.transition = '';

        renderAusp(nm,p,pw,u);
        var r2 = document.getElementById('r2');
        if(r2) {
          var targetY = r2.getBoundingClientRect().top + window.scrollY - 20;
          window.scrollTo({ top: targetY, behavior: 'smooth' });
          if (window.StarviaStats) { window.StarviaStats.pingReport('m2'); window.StarviaStats.mountVote(r2, 'm2'); }
        }
      }, 400);
    }, 700);
  }, 300);
}

function renderAuspSvg(methodName, opts) {
  var svg = (typeof window !== 'undefined' && window.StarviaSVG && typeof window.StarviaSVG[methodName] === 'function')
    ? window.StarviaSVG[methodName](opts)
    : '';
  return svg ? '<div class="sv-svg-wrap">' + svg + '</div>' : '';
}

function buildUnifiedAuspWeek(pw, birthEl, todayIdx) {
  if (typeof AUSPICIOUS_TIMING !== 'undefined' && typeof AUSPICIOUS_TIMING.evaluateWeek === 'function') {
    return AUSPICIOUS_TIMING.evaluateWeek(pw, birthEl, todayIdx);
  }
  var DAY_NAMES = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัส', 'ศุกร์', 'เสาร์'];
  var DAY_ELEMENTS = ['ไฟ', 'น้ำ', 'ไฟ', 'ลม', 'ดิน', 'น้ำ', 'ดิน'];
  var EL_SCORE = {
    'ไฟ':  { 'ไฟ': 86, 'น้ำ': 62, 'ลม': 90, 'ดิน': 78 },
    'น้ำ': { 'ไฟ': 65, 'น้ำ': 84, 'ลม': 78, 'ดิน': 90 },
    'ลม':  { 'ไฟ': 90, 'น้ำ': 78, 'ลม': 74, 'ดิน': 64 },
    'ดิน': { 'ไฟ': 78, 'น้ำ': 90, 'ลม': 66, 'ดิน': 84 }
  };
  var elRow = EL_SCORE[birthEl] || EL_SCORE['ไฟ'];
  var out = [];
  for (var i = 0; i < 7; i++) {
    var dEl = DAY_ELEMENTS[i];
    var score = elRow[dEl] || 75;
    var rating = score >= 88 ? 'ดีที่สุด' : score >= 78 ? 'ดี' : score >= 70 ? 'ปานกลาง' : 'ระวัง';
    var tier = score >= 78 ? 'good' : score >= 70 ? 'mid' : 'bad';
    var badgeLabel = score >= 88 ? '✦ ดีมาก' : score >= 78 ? '✦ ดี' : score >= 70 ? '◇ ปานกลาง' : '△ ระวัง';
    var tableClass = score >= 88 ? 'at-best' : score >= 78 ? 'at-good' : score >= 70 ? 'at-mid' : 'at-bad';
    out.push({
      idx: i,
      dayName: DAY_NAMES[i],
      dayEl: dEl,
      rating: rating,
      score: score,
      tier: tier,
      badgeLabel: badgeLabel,
      tableClass: tableClass,
      suitable: score < 70 ? 'ชะลอการตัดสินใจใหญ่' : 'ดำเนินงานตามแผน',
      isToday: i === todayIdx
    });
  }
  return out;
}

function renderAusp(nm,p,pw,u){
  var wrap=document.getElementById('r2');
  nm = escapeHTML(nm);
  var premiumUnlocked = premiumIsUnlocked();
  var elementEmoji = p.el === 'ไฟ' ? '🔥' : p.el === 'ดิน' ? '🪨' : p.el === 'ลม' ? '💨' : '💧';
  var now = new Date();
  var DN=u.dn;
  var SHORT_DAYS=['อา','จ','อ','พ','พฤ','ศ','ส'];
  var DS=['☉','☽','♂','☿','♃','♀','♄'];
  var DC=['#FFB84D','#C8DCF0','#E8534A','#6EC89A','#F5A623','#E8A0CF','#9B8AB8'];

  var DAY_GOOD_AT = {
    'ไฟ': { main: 'เริ่มต้นสิ่งใหม่, ตัดสินใจ, แสดงภาวะผู้นำ', sub: 'จุดไฟพลังงาน — วันแห่งการลงมือทำ' },
    'น้ำ': { main: 'ดูแลความสัมพันธ์, รับฟัง, รักษาตัวเอง', sub: 'หล่อเลี้ยงใจ — วันแห่งการเชื่อมโยง' },
    'ลม': { main: 'สื่อสาร, เจรจา, วางแผน, เรียนรู้', sub: 'เปิดรับไอเดีย — วันแห่งความคิดสร้างสรรค์' },
    'ดิน': { main: 'ลงมือทำ, จัดระบบ, ดูแลสุขภาพ', sub: 'สร้างรากฐาน — วันแห่งความมั่นคง' }
  };

  var CROSS_ADVICE = {
    'ไฟ-น้ำ': 'อารมณ์จะลึก — ใช้ความรู้สึกนำทาง แต่อย่าตัดสินด้วยอารมณ์ชั่ววูบ',
    'ไฟ-ลม': 'ความคิดแล่นเร็ว — จดไว้ก่อนจะลืม แล้วเลือกทำ 1 อย่าง',
    'ไฟ-ดิน': 'พลังนิ่งและมั่นคง — ลงมือทำวันนี้ ผลลัพธ์จะยั่งยืน',
    'น้ำ-ไฟ': 'ความมั่นใจจะมาพร้อมอารมณ์ — ใช้ให้เป็นพลังอย่างมีสติ',
    'น้ำ-ลม': 'ความคิดจะลึกซึ้ง — เหมาะกับเขียนบันทึกหรือคุยเรื่องสำคัญ',
    'น้ำ-ดิน': 'จิตใจจะสงบ — เหมาะกับจัดการเรื่องที่ค้างคา',
    'ลม-ไฟ': 'แรงบันดาลใจพุ่ง — ลงมือทำทันทีก่อนจะหมดไฟ',
    'ลม-น้ำ': 'ความเห็นอกเห็นใจเพิ่มขึ้น — วันนี้เหมาะรับฟัง',
    'ลม-ดิน': 'ความคิดเป็นระบบ — เหมาะวางแผนและจัดระเบียบ',
    'ดิน-ไฟ': 'ความมุ่งมั่นแข็งแกร่ง — ลุยงานที่ท้าทาย',
    'ดิน-น้ำ': 'ความอ่อนโยนเสริมความมั่นคง — ดูแลคนรอบข้าง',
    'ดิน-ลม': 'การสื่อสารชัดเจน — เจรจาต่อรองจะสำเร็จ'
  };

  // สูตรกลางเดียวสำหรับ 7 วัน — ทั้ง ausp-today, ausp-week, weeklyAuraStrip และ dayTable ใช้ชุดเดียวกัน 100%
  var todayIdx = now.getDay();
  var weekDays = buildUnifiedAuspWeek(pw, p.el, todayIdx);
  for (var wi = 0; wi < weekDays.length; wi++) {
    weekDays[wi].shortName = SHORT_DAYS[wi];
    weekDays[wi].displayName = DN[wi] || weekDays[wi].dayName;
    weekDays[wi].symbol = DS[wi];
    weekDays[wi].color = DC[wi];
    weekDays[wi].goodAt = DAY_GOOD_AT[weekDays[wi].dayEl] || DAY_GOOD_AT['ไฟ'];
  }

  var todayData = weekDays[todayIdx];
  var todayEl = todayData.dayEl;
  var score = todayData.score;
  var crossKey = p.el + '-' + todayEl;
  var advice = CROSS_ADVICE[crossKey] || 'วันนี้พลังธาตุสมดุล — ทำตามแผนที่วางไว้ได้เลย';
  var goodAt = todayData.goodAt;
  var todayStatusText = score >= 88 ? '✦ วันดีมาก' : score >= 78 ? '✦ วันดี' : score >= 70 ? '◇ วันปานกลาง' : '△ วันต้องระวัง';

  var TODAY_COLORS = [
    { d: 'อาทิตย์', luck: '#4CAF50', luckN: 'เขียว (รับทรัพย์)', work: '#9C27B0', workN: 'ม่วง (ผู้ใหญ่เอ็นดู)', bad: '#2196F3', badN: 'ฟ้า/น้ำเงิน (เลี่ยง)' },
    { d: 'จันทร์', luck: '#9C27B0', luckN: 'ม่วง (รับทรัพย์)', work: '#FF9800', workN: 'ส้ม (ผู้ใหญ่เอ็นดู)', bad: '#F44336', badN: 'แดง (เลี่ยง)' },
    { d: 'อังคาร', luck: '#FF9800', luckN: 'ส้ม (รับทรัพย์)', work: '#424242', workN: 'เทา/ดำ (ผู้ใหญ่เอ็นดู)', bad: '#FFFFFF', badN: 'ขาว/เหลือง (เลี่ยง)' },
    { d: 'พุธ', luck: '#424242', luckN: 'เทา/ดำ (รับทรัพย์)', work: '#2196F3', workN: 'ฟ้า/น้ำเงิน (ผู้ใหญ่เอ็นดู)', bad: '#E91E63', badN: 'ชมพู (เลี่ยง)' },
    { d: 'พฤหัสบดี', luck: '#F44336', luckN: 'แดง (รับทรัพย์)', work: '#FFFFFF', workN: 'ขาว/ครีม (ผู้ใหญ่เอ็นดู)', bad: '#9C27B0', badN: 'ม่วง (เลี่ยง)' },
    { d: 'ศุกร์', luck: '#E91E63', luckN: 'ชมพู (รับทรัพย์)', work: '#4CAF50', workN: 'เขียว (ผู้ใหญ่เอ็นดู)', bad: '#424242', badN: 'เทา/ดำ (เลี่ยง)' },
    { d: 'เสาร์', luck: '#2196F3', luckN: 'ฟ้า/น้ำเงิน (รับทรัพย์)', work: '#F44336', workN: 'แดง (ผู้ใหญ่เอ็นดู)', bad: '#4CAF50', badN: 'เขียว (เลี่ยง)' }
  ];
  var tc = TODAY_COLORS[todayIdx];

  // ===== การ์ด 1/4: พลังงานวันนี้ & สีเสริมดวง (.ausp-energy-card) =====
  var energyGaugeSvg = renderAuspSvg('auspEnergyGauge', {
    birthEl: p.el,
    todayEl: todayEl,
    score: score,
    planetSymbol: p.s,
    colors: [tc.luck, tc.work, tc.bad],
    colorsLocked: !premiumUnlocked
  });

  var colorSectionHtml = premiumUnlocked
    ? '<div class="color-day" style="margin-top:14px;padding-top:12px;border-top:1px dashed rgba(201,162,39,.25);">'
      + '<div class="wc-title" style="margin-bottom:10px;"><span style="font-size:16px;">✨</span> พลังงานสีประจำวันนี้ (วัน' + tc.d + ')</div>'
      + '<div class="cd-row">'
      + '<div class="cd-item"><div class="cd-dot" style="background:' + tc.luck + ';"></div><div class="cd-lbl" style="color:var(--g);">' + tc.luckN + '</div></div>'
      + '<div class="cd-item"><div class="cd-dot" style="background:' + tc.work + ';"></div><div class="cd-lbl" style="color:var(--g);">' + tc.workN + '</div></div>'
      + '<div class="cd-item"><div class="cd-dot" style="background:' + tc.bad + '; border-color:rgba(255,0,0,0.4);"></div><div class="cd-lbl" style="color:#c06080">' + tc.badN + '</div></div>'
      + '</div></div>'
    : '<div class="awc-locked-hint" style="margin-top:12px;">🔒 ปลดล็อก Premium เพื่อดูชุดสีเสริมจังหวะประจำวัน' + tc.d + '</div>';

  var energyCardHtml = '<div class="ausp-energy-card ausp-today-card">'
    + '<div class="ausp-header-card">'
    + '<div class="ahp-planet" style="color:' + p.c + '">' + p.s + '</div>'
    + '<div class="ahp-info">'
    + '<div class="ahp-name">' + nm + ' — ธาตุ' + p.el + ' ' + elementEmoji + '</div>'
    + '<div class="ahp-connection">พลังงานจากดาว' + p.n + ' (' + p.el + ') เสริมจังหวะชีวิตของคุณ</div>'
    + '</div></div>'
    + '<div class="atc-header">'
    + '<div class="atc-title">✦ พลังงานวันนี้ &amp; สีเสริมดวง ✦</div>'
    + '<div class="atc-subtitle">ธาตุ' + p.el + ' (คุณ) × ธาตุ' + todayEl + ' (วัน' + tc.d + ')</div>'
    + '</div>'
    + energyGaugeSvg
    + '<div class="atc-score">'
    + '<div class="atc-score-bar"><div class="atc-score-fill" style="width:' + score + '%"></div></div>'
    + '<div class="atc-score-text">' + score + '/100 — ' + todayStatusText + '</div>'
    + '</div>'
    + '<div class="atc-good-at"><strong>เหมาะกับ:</strong> ' + goodAt.main + '<br><strong>จังหวะวันนี้:</strong> ' + escapeHTML(todayData.suitable) + '</div>'
    + '<div class="atc-advice">' + advice + '</div>'
    + '<div class="atc-element-tag">' + goodAt.sub + '</div>'
    + colorSectionHtml
    + '</div>';

  // ===== การ์ด 2/4: ปฏิทิน 7 วันมงคลเฉพาะคุณ (Unified ausp-week + dayTable) =====
  var weeklyStripSvg = renderAuspSvg('weeklyAuraStrip', {
    days: weekDays.map(function(d){
      return { label: d.shortName, score: d.score, isToday: d.isToday };
    })
  });
  var dayNameBirth = (typeof AUSPICIOUS_TIMING !== 'undefined' && AUSPICIOUS_TIMING.dayNames && AUSPICIOUS_TIMING.dayNames[pw]) || 'อาทิตย์';

  var weekHtml = '<div class="ausp-week-card' + (premiumUnlocked ? '' : ' is-locked') + '">'
    + '<div class="awc-title">📅 ปฏิทิน 7 วันมงคลเฉพาะคุณ</div>'
    + '<div class="awc-subtitle">ผสานวันเกิด (วัน' + dayNameBirth + ') × ธาตุ' + p.el + ' — สูตรเดียวตลอดทั้ง 7 วัน</div>'
    + weeklyStripSvg;

  if (premiumUnlocked) {
    weekHtml += '<div class="awc-grid">';
    weekDays.forEach(function(d) {
      weekHtml += '<div class="awc-day' + (d.isToday ? ' awc-today' : '') + '">'
        + '<div class="awc-day-name">' + d.displayName + '</div>'
        + '<div class="awc-day-symbol" style="color:' + d.color + '">' + d.symbol + '</div>'
        + '<div class="awc-day-element">' + d.dayEl + ' · ' + d.score + '</div>'
        + '<div class="awc-day-score awc-' + d.tier + '">' + d.badgeLabel + '</div>'
        + '<div class="awc-day-focus">' + escapeHTML(d.suitable) + '</div>'
        + (d.isToday ? '<div class="awc-today-badge">วันนี้</div>' : '')
        + '</div>';
    });
    weekHtml += '</div>';

    // ตารางวันดี/วันระวัง ใช้ weekDays ชุดเดียวกัน — ไม่มีวันขัดแย้งกัน
    weekHtml += '<div class="at-section" style="margin-top:16px;"><div class="at-subtitle">📋 ตารางเจาะลึก 7 วันสำหรับคนเกิดวัน' + dayNameBirth + '</div>'
      + '<table class="at-table"><thead><tr><th>วัน</th><th>ระดับพลังงาน</th><th>คะแนน</th><th>แนวทางวันนี้</th></tr></thead><tbody>';
    weekDays.forEach(function(d) {
      weekHtml += '<tr><td>' + escapeHTML(d.dayName) + (d.isToday ? ' (วันนี้)' : '') + '</td>'
        + '<td class="' + d.tableClass + '">' + escapeHTML(d.rating) + '</td>'
        + '<td>' + d.score + '/100</td>'
        + '<td>' + escapeHTML(d.suitable) + '</td></tr>';
    });
    weekHtml += '</tbody></table></div>';
  } else {
    weekHtml += '<div class="awc-preview">'
      + '<div class="awc-day"><div class="awc-day-name">' + todayData.displayName + '</div><div class="awc-day-symbol" style="color:' + todayData.color + '">' + todayData.symbol + '</div><div class="awc-day-element">' + todayEl + ' · ' + score + '</div><div class="awc-day-score awc-' + todayData.tier + '">' + todayData.badgeLabel + '</div></div>'
      + '<div class="awc-locked-hint">ปลดล็อก Premium เพื่อดูปฏิทินและตารางวันดี-วันระวังครบทั้ง 7 วัน</div>'
      + '</div>';
    weekHtml += buildPremiumLockOverlay('ปลดล็อกปฏิทิน 7 วันมงคล', 'ดูวันดีที่สุดและวันควรระวังครบทั้ง 7 วัน เฉพาะวันเกิดและธาตุของคุณ');
  }
  weekHtml += '</div>';

  // ===== การ์ด 3/4: นาฬิกาชีวิต & ฤกษ์ยาม 24 ชม. (Cosmic Routine + 8 Yam + 9 Rusik + Wedding/Business) =====
  var routines = {
    'ไฟ': [
      { t: '06:00 - 08:00', d: '<strong>Ignite (ปลุกพลัง):</strong> ออกกำลังกายเรียกเหงื่อ หรือตั้งเป้าหมาย 3 อย่างที่ต้องทำให้สำเร็จในวันนี้' },
      { t: '09:00 - 14:00', d: '<strong>Blaze (ลุยงาน):</strong> ช่วงพลังสูงสุด! จัดการงานที่ยากที่สุดหรือต้องใช้ความกล้าหาญ' },
      { t: '15:00 - 17:00', d: '<strong>Radiate (กระจายแสง):</strong> ประชุมทีม สื่อสารสร้างเครือข่าย หรือให้ความช่วยเหลือคนรอบข้าง' },
      { t: '19:00 เป็นต้นไป', d: '<strong>Ember (พักฟื้น):</strong> ลดการใช้หน้าจอ อาบน้ำอุ่น ปล่อยให้ความใจร้อนค่อยๆ สงบลง' }
    ],
    'ดิน': [
      { t: '06:00 - 08:00', d: '<strong>Ground (ตั้งหลัก):</strong> ยืดเหยียดร่างกาย ดื่มน้ำเปล่า จัดลำดับงานอย่างช้าๆ' },
      { t: '09:00 - 15:00', d: '<strong>Build (สร้างสรรค์):</strong> ช่วง Deep Work ทำงานที่ต้องใช้โฟกัสและความละเอียดรอบคอบสูง' },
      { t: '16:00 - 18:00', d: '<strong>Organize (จัดระเบียบ):</strong> สะสางอีเมล จัดโต๊ะทำงาน หรือวางแผนสำหรับวันพรุ่งนี้' },
      { t: '19:00 เป็นต้นไป', d: '<strong>Settle (สงบใจ):</strong> ทานอาหารมื้ออร่อย อยู่กับคนที่รัก คลายกล้ามเนื้อที่ตึงเครียด' }
    ],
    'ลม': [
      { t: '06:00 - 08:00', d: '<strong>Breathe (เปิดรับ):</strong> อ่านบทความ ฟังพอดแคสต์ หรือเขียน Journal ระบายความคิด' },
      { t: '09:00 - 12:00', d: '<strong>Flow (ลื่นไหล):</strong> ระดมสมอง คิดงานครีเอทีฟ หรือเริ่มเรียนรู้สิ่งใหม่' },
      { t: '13:00 - 16:00', d: '<strong>Connect (เชื่อมโยง):</strong> นัดหมายลูกค้า นำเสนองาน หรือแลกเปลี่ยนไอเดีย' },
      { t: '19:00 เป็นต้นไป', d: '<strong>Still (หยุดนิ่ง):</strong> งดรับข้อมูล ฝึกหายใจจัดสมดุลใจ ทำกิจกรรมที่ต้องโฟกัสสิ่งเดียว' }
    ],
    'น้ำ': [
      { t: '06:00 - 08:00', d: '<strong>Reflect (สะท้อนใจ):</strong> ฝึกหายใจช้าๆ ฟังเพลงบรรเลง เช็กความรู้สึกก่อนเริ่มวัน' },
      { t: '09:00 - 12:00', d: '<strong>Nurture (ดูแล):</strong> ทำงานที่ต้องใช้ความเห็นอกเห็นใจ ดูแลลูกค้า หรือซัพพอร์ตทีม' },
      { t: '13:00 - 16:00', d: '<strong>Create (สร้างผลงาน):</strong> ใช้สัญชาตญาณและอารมณ์ศิลป์สร้างสรรค์ผลงาน' },
      { t: '19:00 เป็นต้นไป', d: '<strong>Cleanse (ชำระล้าง):</strong> แช่น้ำอุ่น เขียนบันทึกขอบคุณ ปล่อยวางความรู้สึกที่แบกรับมา' }
    ]
  };
  var myRoutine = routines[p.el] || routines['ไฟ'];
  var atData = (typeof AUSPICIOUS_TIMING !== 'undefined') ? AUSPICIOUS_TIMING : null;
  var yamSlots = (atData && atData.yam ? atData.yam : []).map(function(y){
    var q = (y.bestFor && y.bestFor.indexOf('ดีที่สุด') !== -1) ? 'peak'
      : (y.bestFor && (y.bestFor.indexOf('อย่าตัดสินใจ') !== -1 || y.bestFor.indexOf('ลังเล') !== -1)) ? 'caution'
      : 'good';
    return { hour: 6 + (y.number - 1) * 1.5, label: 'ยาม ' + y.number, quality: q };
  });
  var activeRusikIdx = (now.getDate() + pw) % 9;
  var bioClockSvg = renderAuspSvg('bioClock24h', {
    element: p.el,
    currentHour: now.getHours(),
    yamSlots: yamSlots
  });
  var rusikSvg = renderAuspSvg('rusikEnneagram', { activeIdx: activeRusikIdx });

  var routineHtml = '<div class="wellness-card cosmic-routine-card' + (premiumUnlocked ? '' : ' is-locked') + '">'
    + '<div class="wc-title"><span style="font-size:16px;">⏳</span> นาฬิกาชีวิต &amp; ฤกษ์ยาม 24 ชม. (Cosmic Routine)</div>'
    + '<div style="font-size:11.5px; color:var(--tx2); margin-bottom:14px; text-align:center; line-height:1.6;">ตารางเวลาธาตุ' + p.el + ' ผสานยาม 8 ยาม ฤกษ์ 9 ฤกษ์ และฤกษ์สำคัญ</div>'
    + bioClockSvg;

  if (premiumUnlocked) {
    myRoutine.forEach(function(rt){
      routineHtml += '<div class="time-block act-time-window"><div class="tb-time">⏰ ' + rt.t + '</div><div class="tb-desc">' + rt.d + '</div></div>';
    });
    routineHtml += buildAuspiciousTimingSectionHtml(pw, activeRusikIdx, rusikSvg);
  } else {
    routineHtml += '<div class="time-block"><div class="tb-time">Premium</div><div class="tb-desc">ปลดล็อกเพื่อดูนาฬิกาชีวิต 24 ชม. ยาม 8 ยาม ฤกษ์ 9 ฤกษ์ และฤกษ์แต่งงาน-เปิดร้าน</div></div>';
    if (atData && atData.rusik && atData.rusik.length) {
      routineHtml += '<div class="at-rusik-free" style="margin:10px 0;">';
      atData.rusik.forEach(function(r){
        routineHtml += '<span class="at-rusik-chip">' + escapeHTML(r.name) + '</span> ';
      });
      routineHtml += '</div>';
    }
    routineHtml += buildPremiumLockOverlay('ปลดล็อก Cosmic Routine & ฤกษ์ยาม 24 ชม.', 'ดูตารางชีวิตตามธาตุ ยาม 8 ยาม ฤกษ์ 9 ฤกษ์ และฤกษ์เปิดร้าน-แต่งงาน');
  }
  routineHtml += '</div>';

  // ===== การ์ด 4/4: แผนปรับพลังธาตุ 7 วัน (buildVinaiSection + directionMandala + คำนำทางจักรวาล) =====
  var dirMap = {
    'ไฟ': 'ทิศตะวันออก',
    'ดิน': 'ทิศตะวันออกเฉียงเหนือ',
    'ลม': 'ทิศเหนือ',
    'น้ำ': 'ทิศตะวันตก'
  };
  var mandalaSvg = renderAuspSvg('directionMandala', {
    direction: dirMap[p.el] || 'ทิศตะวันออก',
    element: p.el
  });
  var vinaiBaseHtml = buildVinaiSection(p, now);
  var closingGuidanceHtml = '<div class="mc" style="margin-top:14px;margin-bottom:0;"><div class="mc-l">✦ คำนำทางประจำวัน ✦</div>'
    + '<div class="mc-t" style="font-size:13px; line-height:1.9; font-weight:normal;">'
    + '"จังหวะชีวิตที่ดีขึ้นเกิดจากการลงมือทำด้วยใจที่ตั้งมั่น — เริ่มจากการแบ่งปันด้วยความปรารถนาดี วินัยที่สร้างความมั่นคง ความอ่อนโยนที่ทำให้ใจสงบ และความเข้าใจที่มองเห็นจังหวะการเปลี่ยนแปลงของดวงดาว"'
    + '<div style="font-size:10px;color:#7a6a9a;margin-top:6px;letter-spacing:.04em;">— พลังงานแห่งจักรวาล</div>'
    + '</div></div>';
  var insertAnchor = '<div class="avc-ref">';
  var vinaiHtml = vinaiBaseHtml.indexOf(insertAnchor) !== -1
    ? vinaiBaseHtml.replace(insertAnchor, mandalaSvg + closingGuidanceHtml + insertAnchor)
    : vinaiBaseHtml + mandalaSvg + closingGuidanceHtml;

  // ===== Render 4 conflict-free cards =====
  wrap.innerHTML = energyCardHtml
    + weekHtml
    + routineHtml
    + vinaiHtml
    + '<div class="rbt"><button class="rbtn" data-action="reset-mode" data-mode="2">' + u.r2 + '</button> <button class="rbtn rbtn-clear" data-action="clear-mode" data-mode="2">🗑 ล้างข้อมูลดูใหม่</button></div>';
  // ✨ Scroll-triggered reveal
  (function(){
    var cards = wrap.querySelectorAll(':scope > .card, :scope > .mc, :scope > .ausp-energy-card, :scope > .ausp-week-card, :scope > .cosmic-routine-card, :scope > .ausp-vinai-card, :scope > .collapsible-section');
    for(var ci = 0; ci < cards.length; ci++){
      cards[ci].classList.add('reveal');
      cards[ci].style.transitionDelay = (ci * 0.06) + 's';
    }
    if(typeof window._revealObserver !== 'undefined') {
      cards.forEach(function(el){ window._revealObserver.observe(el); });
    }
  })();
  if (typeof CardMenu !== 'undefined' && CardMenu.build) CardMenu.build('r2');
}

// Max date
['d0','d1a','d1b','d2'].forEach(function(id){
  var el=document.getElementById(id);
  if(el) el.max=new Date().toISOString().split('T')[0];
});

function buildAuspiciousTimingSectionHtml(dayOfWeek, activeRusikIdx, rusikSvg) {
  if (typeof AUSPICIOUS_TIMING === 'undefined') return '';
  var DAY_NAMES = ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัส','ศุกร์','เสาร์'];
  var dayName = DAY_NAMES[dayOfWeek] || 'อาทิตย์';
  var at = AUSPICIOUS_TIMING;
  var html = '';

  // Yam (8 ยาม)
  if (at.yam && at.yam.length) {
    html += '<div class="at-section" style="margin-top:16px;"><div class="at-subtitle">⏰ ยาม 8 ยามประจำวัน</div>';
    html += '<table class="at-table"><thead><tr><th>ยาม</th><th>เวลา</th><th>ดาว</th><th>เหมาะทำ</th></tr></thead><tbody>';
    at.yam.forEach(function(y) {
      html += '<tr><td>ยาม ' + y.number + '</td><td>' + escapeHTML(y.time) + '</td><td>' + escapeHTML(y.planet) + '</td><td>' + escapeHTML(y.bestFor) + '</td></tr>';
    });
    html += '</tbody></table></div>';
  }

  // Rusik (9 ฤกษ์) + rusikEnneagram SVG
  if (at.rusik && at.rusik.length) {
    html += '<div class="at-section" style="margin-top:16px;"><div class="at-subtitle">🕐 ฤกษ์ 9 ฤกษ์</div>';
    if (rusikSvg) html += rusikSvg;
    html += '<table class="at-table"><thead><tr><th>ฤกษ์</th><th>เลข</th><th>ความหมาย</th><th>เหมาะทำ</th></tr></thead><tbody>';
    at.rusik.forEach(function(r, idx) {
      var isAct = idx === activeRusikIdx;
      html += '<tr' + (isAct ? ' style="background:rgba(212,175,55,0.14);font-weight:700;"' : '') + '><td>' + escapeHTML(r.name) + (isAct ? ' ★' : '') + '</td><td>' + escapeHTML(r.numbers) + '</td><td>' + escapeHTML(r.meaning) + '</td><td>' + escapeHTML(r.bestFor) + '</td></tr>';
    });
    html += '</tbody></table></div>';
  }

  // ฤกษ์เปิดร้าน/เริ่มธุรกิจ (expose hidden AUSPICIOUS_TIMING.business)
  if (at.business && at.business.length) {
    var myBiz = at.business.filter(function(b){ return b.day === dayName; })[0] || at.business[0];
    html += '<div class="at-section" style="margin-top:16px;"><div class="at-subtitle">🏪 ฤกษ์เปิดร้าน · เริ่มธุรกิจสำหรับคนเกิดวัน' + escapeHTML(dayName) + '</div>';
    if (myBiz) {
      html += '<div class="atc-good-at" style="margin-bottom:8px;"><strong>วันเปิดกิจการแนะนำ:</strong> ' + escapeHTML(myBiz.goodDays) + ' · <strong>ช่วงยามเด่น:</strong> ' + escapeHTML(myBiz.yam) + '</div>';
    }
    html += '<table class="at-table"><thead><tr><th>วันเกิด</th><th>วันเปิดร้านดี</th><th>ยามมงคล</th></tr></thead><tbody>';
    at.business.forEach(function(b){
      var mine = b.day === dayName;
      html += '<tr' + (mine ? ' style="background:rgba(52,211,153,0.12);font-weight:700;"' : '') + '><td>' + escapeHTML(b.day) + (mine ? ' (คุณ)' : '') + '</td><td>' + escapeHTML(b.goodDays) + '</td><td>' + escapeHTML(b.yam) + '</td></tr>';
    });
    html += '</tbody></table></div>';
  }

  // ฤกษ์แต่งงาน (expose hidden AUSPICIOUS_TIMING.wedding)
  if (at.wedding && at.wedding.length) {
    html += '<div class="at-section" style="margin-top:16px;"><div class="at-subtitle">💍 ฤกษ์มงคลสมรส · วันคู่บ่าวสาว</div>';
    html += '<table class="at-table"><thead><tr><th>คู่วันเกิด</th><th>วันจัดงานดี</th><th>ช่วงยามเด่น</th></tr></thead><tbody>';
    at.wedding.forEach(function(w){
      var mine = w.couple && w.couple.indexOf(dayName) !== -1;
      html += '<tr' + (mine ? ' style="background:rgba(244,114,182,0.12);font-weight:700;"' : '') + '><td>' + escapeHTML(w.couple) + (mine ? ' ★' : '') + '</td><td>' + escapeHTML(w.goodDays) + '</td><td>' + escapeHTML(w.goodYam) + '</td></tr>';
    });
    html += '</tbody></table></div>';
  }

  return html;
}

function buildAuspiciousTimingHtml(dayOfWeek) {
  return buildAuspiciousTimingSectionHtml(dayOfWeek, 0, '');
}
