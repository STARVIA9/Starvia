// Couple reading renderer (Mode 1)
// Provides: renderCouple, go1
// ===== MODE 1: Couple =====
function go1(){
  var da=document.getElementById('d1a').value, db=document.getElementById('d1b').value;
  if(!da)return;
  // โควต้ารายวัน (พรีเมียมไม่จำกัด)
  if (!premiumIsUnlocked()) {
    if (!canReadFree()) { renderQuotaLock(document.getElementById('r1')); return; }
    incrementDailyReadCount();
  }
  var u=U(), PL2=getPL(), RA2=getRA();
  var def=u.def||['คนที่หนึ่ง','คนที่สอง'];
  var na=document.getElementById('n1a').value||def[0];
  var ta=document.getElementById('t1a').value||'06:00';
  var pa=PL2[new Date(da).getDay()];
  var ria=getRasi(da);
  var lia=getLagna(da,ta);

  // ✨ Smooth transition: fade out form first
  var formCard = document.getElementById('fc1');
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

        if(!db){
          renderSingleLoveOpportunity(na,pa,RA2[ria],RA2[lia],ria,lia,u,RA2,da);
          var r1 = document.getElementById('r1');
          if(r1) {
            var targetY = r1.getBoundingClientRect().top + window.scrollY - 20;
            window.scrollTo({ top: targetY, behavior: 'smooth' });
            if (window.StarviaStats) { window.StarviaStats.pingReport('m1'); window.StarviaStats.mountVote(r1, 'm1'); }
          }
          return;
        }
        var nb=document.getElementById('n1b').value||def[1];
        var taRaw=document.getElementById('t1a')?document.getElementById('t1a').value:'';
        var tbRaw=document.getElementById('t1b')?document.getElementById('t1b').value:'';
        var tb=tbRaw||'06:00';
        var pb=PL2[new Date(db).getDay()];
        var rib=getRasi(db), lib=getLagna(db,tb);
        renderCouple(na,pa,RA2[ria],RA2[lia],ria,lia,nb,pb,RA2[rib],RA2[lib],rib,lib,u,RA2,da,db,Boolean(taRaw&&tbRaw));
        var r1 = document.getElementById('r1');
        if(r1) {
          var targetY = r1.getBoundingClientRect().top + window.scrollY - 20;
          window.scrollTo({ top: targetY, behavior: 'smooth' });
          if (window.StarviaStats) { window.StarviaStats.pingReport('m1'); window.StarviaStats.mountVote(r1, 'm1'); }
        }
      }, 400);
    }, 900);
  }, 300);
}

function parseBirthDateSafe(value){
  if(!value) return null;
  var d = new Date(value + 'T12:00:00');
  return isNaN(d.getTime()) ? null : d;
}

function getAgeFromBirthDate(value){
  var d = parseBirthDateSafe(value);
  if(!d) return null;
  var today = new Date();
  var age = today.getFullYear() - d.getFullYear();
  var hadBirthday = today.getMonth() > d.getMonth() || (today.getMonth() === d.getMonth() && today.getDate() >= d.getDate());
  return hadBirthday ? age : age - 1;
}

// แปลงคะแนนสูตรภายในเป็นคำพูด (กฎพ่อ: ห้ามโชว์ % ลอยๆ ที่ไม่ได้มาจากสถิติจริง)
function scoreWord(s){
  s = Math.round(s);
  if(s >= 90) return 'สูงมาก';
  if(s >= 80) return 'สูง';
  if(s >= 70) return 'ค่อนข้างสูง';
  if(s >= 60) return 'ปานกลาง';
  return 'ต้องดูแลเป็นพิเศษ';
}

function loveMoodFor(el){
  var moodMap = {
    'ไฟ': 'คึกคัก เอเนอร์จี้นำ หน้างานสนุก ชวนคุยเปิดประเด็นเก่งจนใจเต้นตั้งแต่แรกเจอ',
    'น้ำ': 'อบอุ่น เงียบสงบ แสงไฟนวล คุยกันได้ลึกโดยไม่ต้องเสียงดัง',
    'ลม': 'ผ่อนคลาย เปิดกว้าง ได้คุยแลกเปลี่ยนความคิดกับคนหลากหลาย',
    'ดิน': 'มั่นคง เป็นกันเอง เจอกันบ่อยจนคุ้นเคย ไว้ใจกันทีละนิด'
  };
  return moodMap[el] || moodMap['ลม'];
}

function loveDigitFromDate(value){
  var d = parseBirthDateSafe(value);
  if(!d) return 6;
  var raw = String(d.getFullYear()) + String(d.getMonth()+1) + String(d.getDate());
  var sum = raw.split('').reduce(function(acc,ch){ return acc + (parseInt(ch,10)||0); },0);
  while(sum > 9) sum = String(sum).split('').reduce(function(acc,ch){ return acc + (parseInt(ch,10)||0); },0);
  return sum || 6;
}

function loveWindowForPerson(dateValue, planetIndex, rasiIndex, offset){
  var age = getAgeFromBirthDate(dateValue);
  var digit = loveDigitFromDate(dateValue);
  var base = 18 + ((digit * 3 + planetIndex * 2 + rasiIndex + offset) % 16);
  var target = base;
  var safety = 0;
  while(age !== null && target < age - 1 && safety < 8){
    target += 7;
    safety++;
  }
  return {
    age: age,
    baseStart: base,
    baseEnd: base + 2,
    cyclesShifted: safety,
    shiftedFromPast: safety > 0,
    start: target,
    end: target + 2,
    label: target + '–' + (target + 2) + ' ปี',
    baseLabel: base + '–' + (base + 2) + ' ปี'
  };
}

function buildLoveDestinyModel(dateA,dateB,total,elS,plS,angS,lgS,pa,pb,ria,rib){
  var piA = Math.max(0, getPL().indexOf(pa));
  var piB = Math.max(0, getPL().indexOf(pb));
  var wa = loveWindowForPerson(dateA, piA, ria || 0, 0);
  var wb = loveWindowForPerson(dateB, piB, rib || 0, 3);
  var overlapStart = Math.max(wa.start, wb.start);
  var overlapEnd = Math.min(wa.end, wb.end);
  var hasOverlap = overlapStart <= overlapEnd;
  var coupleStart = hasOverlap ? overlapStart : Math.round((wa.start + wb.start) / 2);
  var coupleEnd = hasOverlap ? overlapEnd : coupleStart + 2;
  var shiftedText = [];
  if(wa.shiftedFromPast) shiftedText.push('รอบเดิมของคนที่หนึ่ง (' + wa.baseLabel + ') ผ่านไปแล้ว ระบบอ่านรอบถัดไป');
  if(wb.shiftedFromPast) shiftedText.push('รอบเดิมของคนที่สอง (' + wb.baseLabel + ') ผ่านไปแล้ว ระบบอ่านรอบถัดไป');
  var timingStatus = hasOverlap
    ? 'จังหวะรักของทั้งคู่ซ้อนกันจริงในช่วงนี้ จึงเหมาะกับการขยับความสัมพันธ์หรือวางแผนอนาคตร่วมกัน'
    : 'จังหวะรักของทั้งคู่มาไม่พร้อมกัน — ต้องนัด ต้องคุย ต้องเปิดโอกาส อย่าปล่อยให้เวลาพาไปเอง';
  if(shiftedText.length) timingStatus += ' · ' + shiftedText.join(' · ');
  var openness = Math.max(48, Math.min(96, Math.round(total * .42 + elS * .18 + plS * .16 + angS * .16 + lgS * .08)));
  var channelMap = {
    'ไฟ': 'กิจกรรมที่มีพลังร่วมกัน งานอีเวนต์ กีฬา โปรเจกต์ที่ต้องตัดสินใจเร็ว หรือพื้นที่ที่ได้แสดงตัวตน',
    'น้ำ': 'วงเพื่อนสนิท ครอบครัว งานดูแลผู้คน คอมมูนิตี้เล็ก ๆ หรือบทสนทนาที่เปิดใจลึก',
    'ลม': 'ออนไลน์ การเรียน คอร์ส เวิร์กช็อป งานสื่อสาร และพื้นที่ที่ได้คุยแลกเปลี่ยนความคิด',
    'ดิน': 'ที่ทำงาน โปรเจกต์สายงานเดียวกัน สายการเงิน-การลงทุน หรือร้านประจำที่เจอกันบ่อยจนคุ้นเคย'
  };
  var mainEl = elS >= 78 ? pa.el : pb.el;
  var risk = pa.ei === pb.ei ? 'อารมณ์หรือรูปแบบเดิมของทั้งคู่คล้ายกันมาก จึงควรระวังการย้ำแผลเดิมซ้ำ ๆ' : 'แรงดึงดูดมาจากความต่าง จึงต้องแปลความต่างให้เป็นการเติมเต็ม ไม่ใช่การเอาชนะ';
  var premiumPlan = [
    'เปิดพื้นที่เจอคนใหม่อย่างน้อยสัปดาห์ละ 1 ครั้งในช่องทางที่ธาตุเด่นสนับสนุน',
    'ใช้กติกา 3 คำถามก่อนเริ่มสัมพันธ์จริงจัง: คุยกันรู้เรื่องไหม, รู้สึกปลอดภัยไหม, เป้าหมายชีวิตไม่ชนกันเกินไปไหม',
    'ถ้าเริ่มคุยแล้ว ให้ดูความสม่ำเสมอ 21 วัน มากกว่าคำหวานช่วงแรก'
  ];
  return {
    wa: wa,
    wb: wb,
    hasOverlap: hasOverlap,
    timingStatus: timingStatus,
    coupleLabel: coupleStart + '–' + coupleEnd + ' ปี',
    openness: openness,
    channel: channelMap[mainEl] || channelMap['ลม'],
    mood: loveMoodFor(mainEl),
    risk: risk,
    premiumPlan: premiumPlan,
    reference: 'อ้างอิงเชิงระบบ: วันเกิด → ดาวประจำวัน/ธาตุ, ราศีสัมพันธ์, ลัคนา และวงรอบ 7 ปีของจังหวะชีวิต ใช้เป็นแนวโน้มเพื่อวางแผนความสัมพันธ์ ไม่ใช่คำทำนายตายตัว'
  };
}

function buildSingleLoveOpportunityModel(dateA, pa, ra, la, ria, lia, RA2){
  var piA = Math.max(0, getPL().indexOf(pa));
  var windowA = loveWindowForPerson(dateA, piA, ria || 0, 2);
  var digit = loveDigitFromDate(dateA);
  var signIdx = (digit + piA + (ria || 0) + (lia || 0)) % 12;
  var fallbackSigns = ['เมษ','พฤษภ','เมถุน','กรกฎ','สิงห์','กันย์','ตุลย์','พิจิก','ธนู','มังกร','กุมภ์','มีน'];
  var partnerSign = RA2 && RA2[signIdx] ? RA2[signIdx] : { n: fallbackSigns[signIdx], s: '', el: signIdx % 4 };
  var elNames = ['ไฟ','ดิน','ลม','น้ำ'];
  var partnerEl = typeof partnerSign.el === 'number' ? elNames[partnerSign.el % 4] : (partnerSign.el || pa.el || 'ลม');
  var channelMap = {
    'ไฟ': 'งานอีเวนต์ กิจกรรมที่ได้แสดงตัวตน กีฬา โปรเจกต์ใหม่ หรือพื้นที่ที่ต้องใช้ความกล้า',
    'น้ำ': 'วงเพื่อนสนิท ครอบครัว งานดูแลผู้คน คาเฟ่เงียบ ๆ หรือบทสนทนาที่ได้เปิดใจลึก',
    'ลม': 'ออนไลน์ คอร์สเรียน เวิร์กช็อป งานสื่อสาร คอมมูนิตี้ความรู้ หรือการเดินทางสั้น ๆ',
    'ดิน': 'ที่ทำงาน โปรเจกต์สายงานเดียวกัน วงการเงิน-การลงทุน คาเฟ่หรือยิมประจำที่เจอกันสม่ำเสมอ'
  };
  var traitMap = {
    'ไฟ': 'ตรงไปตรงมา มีแพสชัน ชอบคนจริงใจ ตัดสินใจเร็ว แต่บางครั้งใจร้อน',
    'น้ำ': 'อ่อนโยน ลึกซึ้ง อ่านบรรยากาศเก่ง ต้องการความปลอดภัยทางใจ',
    'ลม': 'คุยสนุก ฉลาด ชอบแลกเปลี่ยนความคิด รักอิสระและไม่ชอบความสัมพันธ์ที่อึดอัด',
    'ดิน': 'มั่นคง รับผิดชอบ รักจริงแบบค่อยเป็นค่อยไป ชอบความชัดเจนและไว้ใจได้'
  };
  var chance = Math.max(52, Math.min(94, 58 + (digit * 3) + (piA * 2) + ((ria || 0) % 9)));
  var monthHints = ['ม.ค.–มี.ค.', 'เม.ย.–มิ.ย.', 'ก.ค.–ก.ย.', 'ต.ค.–ธ.ค.'];
  var monthHint = monthHints[(digit + piA) % monthHints.length];
  var telCls = {'ไฟ': 'tel-fire', 'น้ำ': 'tel-water', 'ลม': 'tel-wind', 'ดิน': 'tel-earth'}[partnerEl] || 'tel-wind';
  return {
    window: windowA,
    chance: chance,
    monthHint: monthHint,
    partnerSignName: partnerSign.n || fallbackSigns[signIdx],
    partnerSignIndex: signIdx,
    partnerSignSymbol: partnerSign.s || '',
    partnerTrait: partnerSign.trait || '',
    partnerApply: partnerSign.apply || '',
    partnerTel: telCls,
    partnerElement: partnerEl,
    channel: channelMap[partnerEl] || channelMap['ลม'],
    mood: loveMoodFor(partnerEl),
    traits: traitMap[partnerEl] || traitMap['ลม'],
    signal: 'สัญญาณที่ควรสังเกตคือคนที่คุยแล้วใจนิ่งขึ้น ไม่เร่งให้ตัดสินใจ และมีความสม่ำเสมอมากกว่าคำหวานช่วงแรก',
    reference: 'อ้างอิงเชิงระบบ: วันเกิด → ดาวประจำวัน/ธาตุ, ราศีเกิด, ลัคนา และวงรอบ 7 ปีของจังหวะความรัก ใช้เป็นแนวโน้มเพื่อเปิดโอกาส ไม่ใช่คำฟันธงตายตัว'
  };
}

function renderCoupleSvg(methodName, opts){
  var svg = (typeof window !== 'undefined' && window.StarviaSVG && typeof window.StarviaSVG[methodName] === 'function')
    ? window.StarviaSVG[methodName](opts)
    : '';
  return svg ? '<div class="sv-svg-wrap">' + svg + '</div>' : '';
}

function buildTimingWavePoints(win){
  var base = (win && typeof win.start === 'number') ? win.start : 24;
  var pts = [];
  for(var i = 0; i < 7; i++){
    var dist = Math.abs(i - 3);
    var shift = ((base + i * 3) % 9) - 4;
    var val = Math.max(38, Math.min(96, 88 - dist * 11 + shift));
    pts.push(val);
  }
  return pts;
}

function renderSingleLoveOpportunity(na,pa,ra,la,ria,lia,u,RA2,dateA){
  var wrap=document.getElementById('r1');
  na = escapeHTML(na);
  var model = buildSingleLoveOpportunityModel(dateA, pa, ra, la, ria, lia, RA2);
  // Option A: ฟรีดูภาพรวมและราศีที่มีแนวโน้มเข้ามา, แผนเปิดทางความรัก 3 ขั้นล็อค Premium
  var singleCompassSvg = renderCoupleSvg('singleLoveCompass', {
    userRasiIdx: ria,
    partnerRasiIdx: model.partnerSignIndex,
    partnerEl: model.partnerElement,
    monthHint: model.monthHint,
    chance: model.chance
  });
  var loveTimingHtml = '<div class="love-destiny-premium">'
    + '<div class="ld-section-title">แผนเปิดทางความรัก 3 ขั้น</div>'
    + '<ol>'
    + '<li>เลือกออกไปอยู่ในพื้นที่ที่ตรงกับธาตุของคนที่มีแนวโน้มเข้ามา: ' + escapeHTML(model.channel) + '</li>'
    + '<li>ตั้งกติกาคัดคน: คุยแล้วสบายใจไหม, สม่ำเสมอไหม, เป้าหมายชีวิตไปทางเดียวกันไหม</li>'
    + '<li>ช่วง ' + escapeHTML(model.monthHint) + ' ให้เพิ่มโอกาสเจอคนใหม่อย่างน้อยสัปดาห์ละ 1 ครั้ง</li>'
    + '</ol>'
    + '<div class="ld-note"><strong>สัญญาณคนที่ควรให้โอกาส:</strong> ' + escapeHTML(model.signal) + '</div>'
    + '</div>';
  wrap.innerHTML = '<div class="love-destiny-card single-love-card">'
    + '<div class="ld-kicker">Single Love Timing</div>'
    + '<div class="ld-title">💖 โอกาสเจอคู่ของคุณ</div>'
    + '<div class="ld-summary"><strong>' + na + '</strong> ยังไม่ต้องมีข้อมูลอีกฝ่าย ก็อ่านจังหวะรักจากดวงตัวเองได้ — ช่วงเด่นคือ <span>' + escapeHTML(model.window.label) + '</span></div>'
    + singleCompassSvg
    + '<div class="ld-grid">'
    + '<div class="ld-box"><small>โอกาสเปิดใจ/เจอคนใหม่</small><strong>' + escapeHTML(scoreWord(model.chance)) + '</strong><p>เด่นเป็นพิเศษช่วง ' + escapeHTML(model.monthHint) + ' ของรอบปีที่จังหวะรักเปิด</p></div>'
    + '<div class="ld-box"><small>มีแนวโน้มเจอที่ไหน</small><p>' + escapeHTML(model.channel) + '</p><p>✦ บรรยากาศที่น่าเจอ: <strong class="' + model.partnerTel + '">' + escapeHTML(model.mood) + '</strong></p></div>'
    + '</div>'
    + '<div class="ld-two">'
    + '<div><b>ราศี/พลังที่มีแนวโน้มเข้ามา</b><br>' + rasiIconHtml(model.partnerSignIndex, model.partnerSignName, 28) + ' <strong>' + escapeHTML(model.partnerSignName) + '</strong> · ธาตุ' + escapeHTML(model.partnerElement) + '</div>'
    + '<div class="' + model.partnerTel + '"><b>นิสัยคนที่มีแนวโน้มเข้ากัน</b><br>' + escapeHTML(model.traits) + '</div>'
    + (model.partnerTrait ? '<div class="' + model.partnerTel + '" style="grid-column:1/-1"><b>ตัวตนราศี' + escapeHTML(model.partnerSignName) + ' — ' + escapeHTML(model.partnerTrait) + '</b><br>' + escapeHTML(model.partnerApply) + '</div>' : '')
    + '</div>'
    + (premiumIsUnlocked() ? loveTimingHtml : buildConversionCta(
        '💕 ดูแผนเปิดทางความรัก 3 ขั้น',
        'วิธีคัดคน · สัญญาณคนที่ใช่ · จังหวะเปิดใจ',
        '',
        '✦ ปลดล็อกแผนความรัก ✦'
      ))
    + '<div class="ld-ref">' + escapeHTML(model.reference) + '</div>'
    + '<div class="ld-note" style="margin-top:10px;">🔭 ถ้าอยากดูดวงตัวเองล้วนๆ ไม่เกี่ยวกับความรัก กดปุ่ม "ดูแค่ดวงตัวเอง" ด้านล่างได้เลย</div>'
    + '</div>'
    + '<div class="rbt"><button class="rbtn" data-action="reset-mode" data-mode="1">' + (u.r1 || 'เริ่มใหม่') + '</button> <button class="rbtn rbtn-clear" data-action="clear-mode" data-mode="1">🗑 ล้างข้อมูล</button> <button class="rbtn" onclick="document.getElementById(\'mn0\').click()">✦ ดูแค่ดวงตัวเอง</button></div>';
}

function buildCoupleBlueprintExtras(pa, pb, dharma){
  var elA = (pa && pa.el) || 'ลม';
  var elB = (pb && pb.el) || 'ลม';
  var sameEl = elA === elB;
  var pairKey = [elA, elB].sort().join('-');
  var strengthMap = {
    'ไฟ-ไฟ': 'เคมีธาตุไฟคู่กันช่วยให้ลุยเป้าหมายและตัดสินใจเรื่องใหญ่ได้ไว แค่ผลัดกันเป็นฝ่ายฟังตอนอีกคนหัวร้อน',
    'น้ำ-น้ำ': 'เคมีธาตุน้ำคู่กันทำให้อ่านอารมณ์กันออกแม้ในวันที่อีกฝ่ายตอบแชตสั้นกว่าปกติ',
    'ลม-ลม': 'เคมีธาตุลมคู่กันช่วยให้คุยแลกเปลี่ยนไอเดียได้ไม่รู้เบื่อ ทั้งเรื่องงาน เรื่องเที่ยว และมุมมองชีวิต',
    'ดิน-ดิน': 'เคมีธาตุดินคู่กันทำให้วางแผนการเงินและเป้าหมายระยะยาวร่วมกันได้นิ่งและเชื่อใจได้จริง',
    'ลม-ไฟ': 'พลังไฟกับลมช่วยให้ไอเดียดีๆ กลายเป็นการลงมือทำจริง เหมาะทั้งเป็นแฟนและทีมซัพพอร์ตงาน',
    'ดิน-น้ำ': 'พลังดินกับน้ำช่วยผสานความเอาใจใส่เข้ากับความมั่นคง ทำให้อีกฝ่ายรู้สึกปลอดภัยและวางแผนอนาคตได้ชัด',
    'น้ำ-ไฟ': 'พลังไฟกับน้ำสร้างแรงดึงดูดต่างขั้วที่เติมสีสันให้กัน คนหนึ่งจุดประกาย ส่วนอีกคนช่วยเบรกให้รอบคอบ',
    'ดิน-ไฟ': 'พลังไฟกับดินช่วยดึงสปีดกับความนิ่งมาบาลานซ์กัน ฝ่ายหนึ่งกล้าเปิดทาง อีกฝ่ายช่วยปิดงานให้จบสวย',
    'น้ำ-ลม': 'พลังน้ำกับลมช่วยผสานเหตุผลกับความเข้าใจใจ ทำให้บทสนทนาทั้งสนุกและลึกซึ้ง',
    'ดิน-ลม': 'พลังลมกับดินช่วยต่อยอดไอเดียใหม่ให้ลงระบบจริงได้ ต่างคนต่างปิดจุดบอดให้อีกฝ่ายได้อย่างดี'
  };
  var cooldownTip = sameEl
    ? 'เมื่อแชตหรือบทสนทนาเริ่มตึง ให้กดพัก 15 นาที หายใจลึกๆ แล้วค่อยพิมพ์คุยใหม่ด้วยคำถามแทนการประชด'
    : (elA === 'ไฟ' || elB === 'ไฟ')
      ? 'จังหวะที่อารมณ์พุ่ง ให้วางมือถือพักเบรก 15 นาทีก่อนตอบ LINE เพื่อไม่ให้คำพูดตอนร้อนทำลายความไว้ใจ'
      : (elA === 'น้ำ' || elB === 'น้ำ')
        ? 'ถ้ารู้สึกนอยด์หรือเหนื่อยจากงาน ให้ขอเวลาตั้งหลัก 15 นาที แล้วบอกตรงๆ ว่าอยากได้ความเข้าใจแบบไหน แทนการเงียบหาย'
        : 'เมื่อมุมมองเริ่มสวนทาง ให้พักเบรก 15 นาทีแล้วกลับมาสรุปทีละประเด็น จะช่วยลดความเข้าใจผิดได้เร็วขึ้น';
  var starPrefixMap = {
    supportive: 'จังหวะดาวหนุนให้คู่นี้โตไปด้วยกัน โฟกัสที่การเช็กอินเป้าหมายร่วมกัน: ',
    mirror: 'คู่นี้สะท้อนมุมที่ต้องฮีลใจให้กันได้ชัดที่สุด กุญแจสำคัญคือ: ',
    fire: 'แรงดึงดูดของคู่นี้แรงพอที่จะพาไปได้ไกล แค่คุมจังหวะพักให้พอดี: ',
    lesson: 'ความต่างของคู่นี้กำลังสอนเรื่องขอบเขตและการให้เกียรติกัน: ',
    builder: 'จุดแข็งของคู่นี้คือการค่อยๆ สร้างฐานชีวิตและการเงินไปด้วยกัน: '
  };
  var key = (dharma && dharma.key) || 'builder';
  return {
    strengthTail: strengthMap[pairKey] || strengthMap['ลม-ไฟ'],
    cooldownTip: cooldownTip,
    starTip: (starPrefixMap[key] || starPrefixMap.builder) + ((dharma && dharma.advice) || '')
  };
}

function buildLoveDestinyAndBlueprintCard(model, na, nb, pa, pb, dharma, pitfallOne){
  // การ์ด 2/3: จังหวะรัก + พิมพ์เขียวความสัมพันธ์ (รวม love-destiny-card + action-plan-card เป็นการ์ดเดียว)
  var blueprintExtras = buildCoupleBlueprintExtras(pa, pb, dharma);
  var timingWaveSvg = renderCoupleSvg('loveTimingWave', {
    wa: buildTimingWavePoints(model.wa),
    wb: buildTimingWavePoints(model.wb),
    hasOverlap: model.hasOverlap,
    coupleLabel: model.coupleLabel,
    colorA: (pa && pa.c) || '#f472b6',
    colorB: (pb && pb.c) || '#d4af37'
  });
  var threeStepSvg = renderCoupleSvg('threeStepArc', {
    colorA: (pa && pa.c) || '#f472b6',
    colorB: (pb && pb.c) || '#d4af37'
  });
  var opennessScale = (Math.max(0, Math.min(100, model.openness || 70)) / 100).toFixed(2);
  var opennessHtml = '<div class="ld-openness-box" style="margin:10px 0;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,0.04);border:1px solid rgba(232,160,207,0.18);">'
    + '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:6px;">'
    + '<span>✨ ระดับจังหวะเปิดใจของคู่นี้</span>'
    + '<strong style="color:#f5d0e8;">' + escapeHTML(scoreWord(model.openness)) + ' (' + model.openness + '/100)</strong>'
    + '</div>'
    + '<div class="ld-openness-track" style="height:8px;border-radius:999px;background:rgba(255,255,255,0.1);overflow:hidden;">'
    + '<div class="ld-openness-fill" style="height:100%;width:100%;transform-origin:left center;transform:scaleX(' + opennessScale + ');background:linear-gradient(90deg,#f472b6,#d4af37);border-radius:999px;"></div>'
    + '</div>'
    + '</div>';
  var planListHtml = (model.premiumPlan && model.premiumPlan.length)
    ? '<div class="love-destiny-premium" style="margin-top:10px;">'
      + '<div class="ld-section-title">แผนขยับความสัมพันธ์ 3 ขั้น</div>'
      + '<ol>' + model.premiumPlan.map(function(step){ return '<li>' + escapeHTML(step) + '</li>'; }).join('') + '</ol>'
      + '</div>'
    : '';
  var blueprintInnerHtml = '<div class="action-plan-card" style="margin-top:14px;">'
    + '<div class="ap-title">✦ พิมพ์เขียวความสัมพันธ์ ✦</div>'
    + '<div class="dharma-chip">' + escapeHTML(dharma.label) + ' · ' + escapeHTML(dharma.title) + '</div>'
    + threeStepSvg
    + '<div class="ap-step"><div class="ap-num">1</div><div class="ap-content"><h4>จุดแข็งที่ต้องรักษา</h4><p>' + escapeHTML(dharma.meaning) + ' ' + escapeHTML(blueprintExtras.strengthTail) + '</p></div></div>'
    + '<div class="ap-step"><div class="ap-num">2</div><div class="ap-content"><h4>หลุมพรางเดียวที่ต้องระวัง</h4><p>' + escapeHTML(pitfallOne) + ' ' + escapeHTML(blueprintExtras.cooldownTip) + '</p></div></div>'
    + '<div class="ap-step"><div class="ap-num">3</div><div class="ap-content"><h4>คำแนะนำจากดวงดาว</h4><p>' + escapeHTML(blueprintExtras.starTip) + '</p></div></div>'
    + planListHtml
    + '</div>';

  return '<div class="love-destiny-card">'
    + '<div class="ld-kicker">Love Timing &amp; Relationship Blueprint</div>'
    + '<div class="ld-title">🕰 จังหวะรัก &amp; พิมพ์เขียวความสัมพันธ์</div>'
    + '<div class="ld-summary">ช่วงที่ดวงความรักของ <strong>' + na + '</strong> และ <strong>' + nb + '</strong> เปิดพร้อมกัน: <span>' + escapeHTML(model.coupleLabel) + '</span></div>'
    + timingWaveSvg
    + '<div class="ld-status ' + (model.hasOverlap ? 'ld-overlap' : 'ld-no-overlap') + '">' + escapeHTML(model.timingStatus) + '</div>'
    + opennessHtml
    + '<div class="ld-two">'
    + '<div><b>' + na + '</b><br>จังหวะเปิดเด่น: ' + escapeHTML(model.wa.label) + '</div>'
    + '<div><b>' + nb + '</b><br>จังหวะเปิดเด่น: ' + escapeHTML(model.wb.label) + '</div>'
    + '</div>'
    + '<div class="ld-note">📍 ทางที่มีโอกาสเจอและต่อยอด: ' + escapeHTML(model.channel) + '<br>✦ บรรยากาศ: <strong>' + escapeHTML(model.mood) + '</strong></div>'
    + blueprintInnerHtml
    + '<div class="ld-ref">' + escapeHTML(model.reference) + '</div>'
    + '</div>';
}

function buildFiveLayersCard(layerFlags, hasBothTimes){
  // อ่านจากต้นฉบับกลาง data/love-five-layers.js — แก้คำที่เดียว เปลี่ยนทั้งเว็บ
  if(typeof LOVE_FIVE_LAYERS === 'undefined' || !LOVE_FIVE_LAYERS.layers) return '';
  var flags = Array.isArray(layerFlags) && layerFlags.length === 5
    ? layerFlags
    : [true, true, true, true, true];
  var ringsSvg = renderCoupleSvg('fiveLayerRings', { layerFlags: flags });
  var items = LOVE_FIVE_LAYERS.layers.map(function(L, i){
    var isStrong = Boolean(flags[i]);
    var branch = isStrong ? L.strong : L.gentle;
    var badge = isStrong ? '✦ เข้าขาดี' : '◇ ค่อยๆ ปรับ';
    return '<details class="five-layer"' + (i === 0 ? ' open' : '') + '>'
      + '<summary>' + escapeHTML(L.title) + ' <span class="five-layer-badge" style="font-size:11px;opacity:.85;">(' + badge + ')</span></summary>'
      + '<p>' + escapeHTML(L.lead) + '</p>'
      + '<p>' + escapeHTML(branch) + '</p>'
      + '<p class="five-closing">🤍 ' + escapeHTML(L.closing) + '</p>'
      + '</details>';
  }).join('');
  var inviteHtml = (!hasBothTimes && LOVE_FIVE_LAYERS.inviteTime)
    ? '<div class="ld-note five-invite-time" style="margin-top:12px;">⏰ ' + escapeHTML(LOVE_FIVE_LAYERS.inviteTime) + '</div>'
    : '';
  return '<div class="love-five-card">'
    + '<div class="ld-kicker">ดวงคู่ 5 ข้อ</div>'
    + '<div class="ld-title">💕 เปิดดวงสมพงษ์ทั้ง 5 ข้อ</div>'
    + '<div class="ld-summary">อ่านจากดวงของทั้งคู่ แยกตามมิติจริงทั้ง 5 ด้าน กดแต่ละข้อเพื่ออ่านเต็มๆ</div>'
    + ringsSvg
    + items
    + inviteHtml
    + '</div>';
}

function renderCouple(na,pa,ra,la,ria,lia,nb,pb,rb,lb2,rib,lib,u,RA2,dateA,dateB,hasBothTimes){
  var wrap=document.getElementById('r1');
  na = escapeHTML(na);
  nb = escapeHTML(nb);
  if (typeof hasBothTimes === 'undefined') {
    var t1aEl = (typeof document !== 'undefined') ? document.getElementById('t1a') : null;
    var t1bEl = (typeof document !== 'undefined') ? document.getElementById('t1b') : null;
    hasBothTimes = Boolean(t1aEl && t1aEl.value && t1bEl && t1bEl.value);
  }
  // Option A: ฟรีดูแค่ระดับคำพูด + เคมีธาตุ, รายละเอียดล็อค Premium
  var premiumUnlocked = premiumIsUnlocked();
  var elS=ELC[pa.ei][pb.ei];
  var piA=getPL().indexOf(pa), piB=getPL().indexOf(pb);
  var plS=PLC[piA>=0?piA:0][piB>=0?piB:0];
  var ang=rasiAngle(ria,rib), angS=ang[0], angD=ang[1];
  var lgS=ELC[RA2[lia].el][RA2[lib].el];

  // คำนวณคะแนนความเข้ากันได้
  var total=Math.round(elS*.3+plS*.3+angS*.25+lgS*.15);
  var ELD=getELD();
  var elDesc=ELD[pa.ei][pb.ei];

  // ระบบตัดเกรด (S, A, B, C, D)
  var gradeLtr = total >= 90 ? 'S' : total >= 80 ? 'A' : total >= 70 ? 'B' : total >= 60 ? 'C' : 'D';
  var gradeLbl = total >= 90 ? 'Soulmate Sync (คู่เคมีตรงและหนุนกันสุด)' :
                 total >= 80 ? 'High Chemistry (คู่เข้าขาสบายใจ)' :
                 total >= 70 ? 'Growth Partners (คู่เรียนรู้และโตไปด้วยกัน)' :
                 total >= 60 ? 'Mindful Match (คู่ต้องจูนการสื่อสาร)' :
                               'Deep Contrast (คู่ต่างขั้วที่สอนเรื่องขอบเขต)';

  // ต้นฉบับกลางเรื่องธาตุคู่ (จุดเดียวที่อธิบายเคมีธาตุ)
  var pairKey = (typeof COUPLE_COMPATIBILITY !== 'undefined')
    ? (COUPLE_COMPATIBILITY[pa.el + '-' + pb.el] ? pa.el + '-' + pb.el : pb.el + '-' + pa.el) : null;
  var pairInfo = (pairKey && COUPLE_COMPATIBILITY[pairKey]) || null;
  var chemPara = pairInfo ? (pairInfo.meaning + ' 💡 ' + pairInfo.advice) : elDesc;
  var chemLove = pairInfo ? ('คู่นี้' + pairInfo.love) : gradeLbl;
  var bondLine = total >= 80 ? 'อินเนอร์แน่น — ผ่านช่วงงานยุ่งหรือหมดไฟได้ถ้าหมั่นเช็กอินใจกัน'
    : total >= 60 ? 'ไปต่อได้ยาวเมื่อสื่อสารกันตรงๆ ไม่ปล่อยให้แชตเงียบค้างคา'
    : 'คู่ต่างมุมมอง — อยู่ด้วยกันได้สบายขึ้นเมื่อเคารพพื้นที่และขอบเขตกัน';

  var loveDestiny = buildLoveDestinyModel(dateA, dateB, total, elS, plS, angS, lgS, pa, pb, ria, rib);
  var dharma = getCoupleDharmaType(total, elS, pa.ei === pb.ei);
  // หลุมพรางเดียว (รวมคำเตือนไว้ข้อเดียว ไม่ซ้ำซ้อน)
  var pitfallOne = loveDestiny.risk + ((pairInfo && pairInfo.warning) ? ' · ระวัง' + pairInfo.warning : '');
  var card2Html = buildLoveDestinyAndBlueprintCard(loveDestiny, na, nb, pa, pb, dharma, pitfallOne);

  // 4-dimensional score breakdown — always render in premium
  var scoreBreakdownHtml = '<div class="cg2">'
    +'<div class="ci2"><div class="ci2l">'+u.ec+'</div><div class="ci2s">'+pa.el+' + '+pb.el+'</div><div class="ci2v">'+escapeHTML(scoreWord(elS))+'</div></div>'
    +'<div class="ci2"><div class="ci2l">'+u.pc+'</div><div class="ci2s">'+pa.s+' + '+pb.s+'</div><div class="ci2v">'+escapeHTML(scoreWord(plS))+'</div></div>'
    +'<div class="ci2"><div class="ci2l">'+u.rc+'</div><div class="ci2s">'+ra.s+' + '+rb.s+'</div><div class="ci2v">'+escapeHTML(scoreWord(angS))+'</div></div>'
    +'<div class="ci2"><div class="ci2l">'+u.lc+'</div><div class="ci2s">'+RA2[lia].s+' + '+RA2[lib].s+'</div><div class="ci2v">'+escapeHTML(scoreWord(lgS))+'</div></div>'
    +'</div>';

  var diffRasi = Math.abs((ria || 0) - (rib || 0)) % 12;
  var angDeg = Math.min(diffRasi, 12 - diffRasi) * 30;
  var synastrySvg = renderCoupleSvg('synastryOrbit', {
    pa: { symbol: pa.s, label: na, color: pa.c || '#f472b6' },
    pb: { symbol: pb.s, label: nb, color: pb.c || '#d4af37' },
    total: total,
    grade: gradeLtr,
    angDeg: angDeg,
    scores: { element: elS, planet: plS, zodiac: angS, lagna: lgS }
  });

  // ปลดล็อก CTA ซ้อนไว้ในการ์ด 1 สำหรับฟรี เพื่อไม่ให้ conversion-cta แยกเป็นการ์ดเมนูอิสระ
  var unlockCtaHtml = !premiumUnlocked
    ? '<div class="couple-unlock-slot" style="margin-top:14px;">' + buildConversionCta(
        '💕 ดูจังหวะรัก + พิมพ์เขียว + ดวงคู่ 5 ข้อ',
        'จังหวะรัก · แผน 3 ขั้น · ดวงคู่ 5 ข้อเชิงลึก',
        'อ่านจากดวงของทั้งคู่ ไม่ใช่ดวงรวมทั่วไป',
        '✦ ปลดล็อกดวงคู่เต็ม ✦'
      ) + '</div>'
    : '';

  // การ์ด 1/3: Compatibility Matrix & เคมีธาตุ
  var matrixHtml = '<div class="matrix-card">'
    + '<div class="mx-names">'
    + '<div class="mx-person"><div class="mx-n">' + na + '</div><div class="mx-p">' + pa.s + ' ' + pa.n + ' · ธาตุ' + pa.el + '</div></div>'
    + '<div class="mx-heart">♡</div>'
    + '<div class="mx-person"><div class="mx-n">' + nb + '</div><div class="mx-p">' + pb.s + ' ' + pb.n + ' · ธาตุ' + pb.el + '</div></div>'
    + '</div>'
    + synastrySvg
    + '<div class="mx-score-wrap">'
    + '<div class="mx-title">The Compatibility Matrix</div>'
    + '<div class="mx-score">' + escapeHTML(scoreWord(total)) + ' <span class="mx-grade">' + gradeLtr + '</span></div>'
    + '<div class="mx-lbl">' + gradeLbl + '</div>'
    + '<div class="mx-lbl dharma-chip">' + escapeHTML(dharma.label) + '</div>'
    + '</div>'
    + '<div class="chem-box">'
    + '<div class="chem-title"><span style="font-size:14px">⚗️</span> เคมีธาตุของคู่นี้</div>'
    + '<div class="chem-desc">' + escapeHTML(chemPara) + '</div>'
    + '<div class="chem-desc">⚗️ เคมีดึงดูด: ' + escapeHTML(chemLove) + '</div>'
    + '<div class="chem-desc">🪐 พันธะระยะยาว: ' + escapeHTML(bondLine) + '</div>'
    + '</div>'
    + (premiumUnlocked ? scoreBreakdownHtml : '')
    + unlockCtaHtml
    + '</div>';

  // การ์ด 3/3: ดวงคู่ 5 ข้อเชิงลึก — ผูกคะแนนย่อย 5 ด้านไม่ซ้ำกัน
  var layerFlags = [
    angS >= 78,
    total >= 72,
    lgS >= 75,
    pa.ei === pb.ei,
    elS >= 75
  ];

  // 3 การ์ดคมชัด: (1) Compatibility Matrix & เคมีธาตุ (2) จังหวะรัก & พิมพ์เขียว (3) ดวงคู่ 5 ข้อ
  wrap.innerHTML = matrixHtml
    + (premiumUnlocked ? card2Html : '')
    + (premiumUnlocked ? buildFiveLayersCard(layerFlags, hasBothTimes) : '');

  // ปิดท้ายด้วย closing card + reset button
  wrap.insertAdjacentHTML('beforeend',
    '<div class="mc" style="margin-top:20px;"><div class="mc-l">✦ '+u.cm+' ✦</div>'
    +'<div class="mc-t">"'+u.cv2+'"</div></div>'
    +'<div class="rbt"><button class="rbtn" data-action="reset-mode" data-mode="1">'+u.r1+'</button> <button class="rbtn rbtn-clear" data-action="clear-mode" data-mode="1">🗑 ล้างข้อมูลดูคู่ใหม่</button></div>'
  );
  // ✨ Scroll-triggered reveal — all report cards float up when scrolled into view
  (function(){
    var cards = wrap.querySelectorAll(':scope > .card, :scope > .mc, :scope > .matrix-card, :scope > .love-destiny-card, :scope > .love-five-card, :scope > .collapsible-section');
    for(var ci = 0; ci < cards.length; ci++){
      cards[ci].classList.add('reveal');
      cards[ci].style.transitionDelay = (ci * 0.06) + 's';
    }
    // Re-observe new elements with IntersectionObserver
    if(typeof window._revealObserver !== 'undefined') {
      cards.forEach(function(el){ window._revealObserver.observe(el); });
    }
  })();
  // Card Menu จิ้มการ์ดดูทีละหน้า (12 ต.ค.69)
  if (typeof CardMenu !== 'undefined' && CardMenu.build) CardMenu.build('r1');
}
