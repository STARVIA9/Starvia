// ============================================
// STARVIA — ฤกษ์ยามตามวันเกิด
// Cosmic timing for life's important moments
// ============================================

var AUSPICIOUS_TIMING = {

  // === ฤกษ์ 9 ฤกษ์ ===
  rusik: [
    { name: 'ทลิทโท', numbers: '1,10,19', meaning: 'เริ่มต้นใหม่', bestFor: 'เปิดร้าน เริ่มธุรกิจ แต่งงาน ย้ายบ้าน' },
    { name: 'มหัทธโน', numbers: '2,11,20', meaning: 'เจริญรุ่งเรือง', bestFor: 'ลงทุน เริ่มงานใหญ่ ซื้อทรัพย์สิน' },
    { name: 'โจโร', numbers: '3,12,21', meaning: 'ทำลายอุปสรรค', bestFor: 'ฟ้องร้อง เลิกหุ้น เอาคืน' },
    { name: 'สุธน', numbers: '4,13,22', meaning: 'สร้างสรรค์สิ่งดี', bestFor: 'เริ่มงานศิลปะ สร้างบ้าน ปลูกต้นไม้' },
    { name: 'สุโหนกคต', numbers: '5,14,23', meaning: 'สำเร็จลุล่วง', bestFor: 'สอบ จบโปรเจกต์ เซ็นสัญญา' },
    { name: 'ภูมิปาโล', numbers: '6,15,24', meaning: 'มั่นคงแข็งแกร่ง', bestFor: 'สร้างรากฐาน ซื้อที่ดิน เปิดบัญชี' },
    { name: 'เอกสัปต', numbers: '7,16,25', meaning: 'เป็นหนึ่ง', bestFor: 'ประกวด ประมูล เปิดตัวสินค้า' },
    { name: 'อินทรเดชะ', numbers: '8,17,26', meaning: 'คุ้มครองป้องกัน', bestFor: 'เสริมพลังใจ ป้องกันอุปสรรค ตั้งเจตนาดี' },
    { name: 'เรวัติ', numbers: '9,18,27', meaning: 'เดินทางปลอดภัย', bestFor: 'เดินทาง ย้ายที่อยู่' }
  ],

  // === ยาม 8 ยามประจำวัน ===
  yam: [
    { number: 1, time: '06:00-07:30', planet: 'อาทิตย์', bestFor: 'ออกกำลังกาย ตื่น เริ่มวัน' },
    { number: 2, time: '07:30-09:00', planet: 'จันทร์', bestFor: 'วางแผน ประชุมกับคนใกล้ชิด' },
    { number: 3, time: '09:00-10:30', planet: 'อังคาร', bestFor: 'ทำงานหนัก เจรจาต่อรอง' },
    { number: 4, time: '10:30-12:00', planet: 'พุธ', bestFor: 'ค้าขาย ติดต่อลูกค้า ดีที่สุด' },
    { number: 5, time: '12:00-13:30', planet: 'พฤหัส', bestFor: 'ปรึกษาผู้ใหญ่ เรียนหนังสือ' },
    { number: 6, time: '13:30-15:00', planet: 'ศุกร์', bestFor: 'งานสร้างสรรค์ ลังเล' },
    { number: 7, time: '15:00-16:30', planet: 'เสาร์', bestFor: 'ทำงานประจำ เคลียร์งานค้าง' },
    { number: 8, time: '16:30-18:00', planet: 'ราหู', bestFor: 'เปลี่ยนแปลง ควรพัก อย่าตัดสินใจ' }
  ],

  // === วันดี/วันควรระวังตามวันเกิด ===
  dayTable: {
    'อาทิตย์': {
      'อาทิตย์': { rating: 'ปานกลาง', suitable: 'ทำงาน แต่ผ่อนคลาย' },
      'จันทร์': { rating: 'ดี', suitable: 'สร้าง connection' },
      'อังคาร': { rating: 'ระวัง', suitable: 'อย่าเถียง อย่าตัดสินใจใหญ่' },
      'พุธ': { rating: 'ดี', suitable: 'ค้าขาย เจรจา' },
      'พฤหัส': { rating: 'ดีที่สุด', suitable: 'เริ่มโปรเจกต์ ตัดสินใจ' },
      'ศุกร์': { rating: 'ดี', suitable: 'ความรัก การเงิน' },
      'เสาร์': { rating: 'ปานกลาง', suitable: 'พัก สะสม' }
    },
    'จันทร์': {
      'อาทิตย์': { rating: 'ระวัง', suitable: 'อ่อนไหว อย่าตัดสินใจ' },
      'จันทร์': { rating: 'ปานกลาง', suitable: 'อยู่กับครอบครัว' },
      'อังคาร': { rating: 'ดี', suitable: 'ทำงานที่ต้องใช้พลัง' },
      'พุธ': { rating: 'ดีที่สุด', suitable: 'ค้าขาย ติดต่อธุรกิจ' },
      'พฤหัส': { rating: 'ระวัง', suitable: 'อย่าเชื่อใครง่าย' },
      'ศุกร์': { rating: 'ดี', suitable: 'ความรัก การเงิน' },
      'เสาร์': { rating: 'ดี', suitable: 'วางแผน เก็บเงิน' }
    },
    'อังคาร': {
      'อาทิตย์': { rating: 'ระวัง', suitable: 'ขัดแย้ง อย่าเถียง' },
      'จันทร์': { rating: 'ดี', suitable: 'สร้างสัมพันธ์' },
      'อังคาร': { rating: 'ปานกลาง', suitable: 'ทำงาน แต่ไม่เสี่ยง' },
      'พุธ': { rating: 'ดี', suitable: 'เจรจา ค้าขาย' },
      'พฤหัส': { rating: 'ดีที่สุด', suitable: 'ลงทุน ตัดสินใจ' },
      'ศุกร์': { rating: 'ดีที่สุด', suitable: 'ความรัก การเงิน' },
      'เสาร์': { rating: 'ระวัง', suitable: 'สุขภาพ งานหนัก' }
    },
    'พุธ': {
      'อาทิตย์': { rating: 'ดีที่สุด', suitable: 'เปิดตัว เสนอผลงาน' },
      'จันทร์': { rating: 'ดีที่สุด', suitable: 'การเงิน ครอบครัว' },
      'อังคาร': { rating: 'ปานกลาง', suitable: 'ทำงาน แต่อย่าทะเลาะ' },
      'พุธ': { rating: 'ปานกลาง', suitable: 'ระวังคำพูด' },
      'พฤหัส': { rating: 'ดี', suitable: 'เรียนรู้ สอนคน' },
      'ศุกร์': { rating: 'ดี', suitable: 'การเงิน' },
      'เสาร์': { rating: 'ระวัง', suitable: 'เปลี่ยนเยอะ อย่าเสี่ยง' }
    },
    'พฤหัส': {
      'อาทิตย์': { rating: 'ดีที่สุด', suitable: 'มีบารมี เปิดตัว' },
      'จันทร์': { rating: 'ระวัง', suitable: 'ถูกหลอกได้' },
      'อังคาร': { rating: 'ดี', suitable: 'มีพลัง ทำงานหนัก' },
      'พุธ': { rating: 'ดี', suitable: 'สื่อสาร เจรจา' },
      'พฤหัส': { rating: 'ปานกลาง', suitable: 'เรียนรู้ ไม่ทำงานใหญ่' },
      'ศุกร์': { rating: 'ดี', suitable: 'โชคลาภ การเงิน' },
      'เสาร์': { rating: 'ดี', suitable: 'ชื่อเสียง มั่นคง' }
    },
    'ศุกร์': {
      'อาทิตย์': { rating: 'ดี', suitable: 'ผู้นำ เปิดตัว' },
      'จันทร์': { rating: 'ดี', suitable: 'ครอบครัว อารมณ์ดี' },
      'อังคาร': { rating: 'ดีที่สุด', suitable: 'ความรุ่งเรือง ธุรกิจ' },
      'พุธ': { rating: 'ระวัง', suitable: 'เสี่ยงเสียเงิน' },
      'พฤหัส': { rating: 'ดี', suitable: 'ปัญญา โชคลาภ' },
      'ศุกร์': { rating: 'ปานกลาง', suitable: 'พักผ่อน' },
      'เสาร์': { rating: 'ระวัง', suitable: 'เครียด หนัก' }
    },
    'เสาร์': {
      'อาทิตย์': { rating: 'ดี', suitable: 'มีพลังผู้นำ' },
      'จันทร์': { rating: 'ดีที่สุด', suitable: 'การเงิน ความรัก' },
      'อังคาร': { rating: 'ระวัง', suitable: 'อุบัติเหตุ ทะเลาะ' },
      'พุธ': { rating: 'ดี', suitable: 'ค้าขาย เจรจา' },
      'พฤหัส': { rating: 'ดี', suitable: 'ปัญญา' },
      'ศุกร์': { rating: 'ระวัง', suitable: 'เสียเงิน เสียความรัก' },
      'เสาร์': { rating: 'ปานกลาง', suitable: 'ทำงานหนัก แต่อึดอัด' }
    }
  },

  // === ฤกษ์แต่งงาน ===
  wedding: [
    { couple: 'อาทิตย์-จันทร์', goodDays: 'พฤหัส, ศุกร์', goodYam: 'ยาม 4 (พุธ)' },
    { couple: 'อาทิตย์-พุธ', goodDays: 'จันทร์, พฤหัส', goodYam: 'ยาม 1-2' },
    { couple: 'จันทร์-ศุกร์', goodDays: 'อังคาร, เสาร์', goodYam: 'ยาม 5-6' },
    { couple: 'พุธ-พฤหัส', goodDays: 'อาทิตย์, ศุกร์', goodYam: 'ยาม 4-5' },
    { couple: 'อังคาร-เสาร์', goodDays: 'พฤหัส, ศุกร์', goodYam: 'ยาม 4' },
    { couple: 'ศุกร์-เสาร์', goodDays: 'จันทร์, พุธ', goodYam: 'ยาม 2' }
  ],

  // === ฤกษ์เปิดร้าน/เริ่มธุรกิจ ===
  business: [
    { day: 'อาทิตย์', goodDays: 'พฤหัส, ศุกร์', yam: 'ยาม 4 (10:30-12:00)' },
    { day: 'จันทร์', goodDays: 'พุธ, อังคาร', yam: 'ยาม 4' },
    { day: 'อังคาร', goodDays: 'พฤหัส, ศุกร์', yam: 'ยาม 1' },
    { day: 'พุธ', goodDays: 'อาทิตย์, จันทร์', yam: 'ยาม 5' },
    { day: 'พฤหัส', goodDays: 'อาทิตย์, ศุกร์', yam: 'ยาม 4' },
    { day: 'ศุกร์', goodDays: 'อังคาร, พฤหัส', yam: 'ยาม 4' },
    { day: 'เสาร์', goodDays: 'จันทร์, พุธ', yam: 'ยาม 4' }
  ],

  // === สูตรกลางให้คะแนน 7 วัน (ใช้ร่วมกันระหว่าง 7-day strip และ dayTable) ===
  dayNames: ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัส', 'ศุกร์', 'เสาร์'],
  dayElements: ['ไฟ', 'น้ำ', 'ไฟ', 'ลม', 'ดิน', 'น้ำ', 'ดิน'],
  elementScore: {
    'ไฟ':  { 'ไฟ': 86, 'น้ำ': 62, 'ลม': 90, 'ดิน': 78 },
    'น้ำ': { 'ไฟ': 65, 'น้ำ': 84, 'ลม': 78, 'ดิน': 90 },
    'ลม':  { 'ไฟ': 90, 'น้ำ': 78, 'ลม': 74, 'ดิน': 64 },
    'ดิน': { 'ไฟ': 78, 'น้ำ': 90, 'ลม': 66, 'ดิน': 84 }
  },
  evaluateWeek: function(birthDayIdx, birthEl, todayIdx) {
    var DAY_NAMES = this.dayNames;
    var DAY_ELEMENTS = this.dayElements;
    var EL_SCORE = this.elementScore;
    var birthName = DAY_NAMES[birthDayIdx] || 'อาทิตย์';
    var table = (this.dayTable && this.dayTable[birthName]) || {};
    var elRow = EL_SCORE[birthEl] || EL_SCORE['ไฟ'];
    var activeToday = typeof todayIdx === 'number' ? todayIdx : new Date().getDay();
    var out = [];
    for (var i = 0; i < 7; i++) {
      var targetName = DAY_NAMES[i];
      var dEl = DAY_ELEMENTS[i];
      var elScore = elRow[dEl] || 75;
      var row = table[targetName] || null;
      var rating = row ? row.rating : (elScore >= 86 ? 'ดีที่สุด' : elScore >= 78 ? 'ดี' : elScore >= 70 ? 'ปานกลาง' : 'ระวัง');
      var nudge = Math.round((elScore - 75) / 5);
      var score;
      var tier;
      var badgeLabel;
      var tableClass;
      if (rating === 'ดีที่สุด') {
        score = Math.max(88, Math.min(97, 92 + nudge));
        tier = 'good';
        badgeLabel = '✦ ดีมาก';
        tableClass = 'at-best';
      } else if (rating === 'ดี') {
        score = Math.max(78, Math.min(86, 82 + nudge));
        tier = 'good';
        badgeLabel = '✦ ดี';
        tableClass = 'at-good';
      } else if (rating === 'ระวัง') {
        score = Math.max(55, Math.min(66, 61 + nudge));
        tier = 'bad';
        badgeLabel = '△ ระวัง';
        tableClass = 'at-bad';
      } else {
        score = Math.max(70, Math.min(77, 73 + nudge));
        tier = 'mid';
        badgeLabel = '◇ ปานกลาง';
        tableClass = 'at-mid';
      }
      out.push({
        idx: i,
        dayName: targetName,
        dayEl: dEl,
        rating: rating,
        score: score,
        tier: tier,
        badgeLabel: badgeLabel,
        tableClass: tableClass,
        suitable: row ? row.suitable : (score < 70 ? 'ชะลอการตัดสินใจใหญ่' : 'ดำเนินงานตามแผน'),
        isToday: i === activeToday
      });
    }
    return out;
  }
};
