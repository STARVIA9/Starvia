// ===== PERSONALIZED DAILY FORTUNE ENGINE v2 =====
// Barnum Effect + Variable Reward + Personalization
// Uses birth data from onboarding to create "feels personal" daily fortunes
// Lucky numbers, colors, times are seeded → same user sees same result all day
// but different every day and different from other users

(function() {
  'use strict';

  // ===== CONSTANTS =====
  var STREAK_KEY = 'starvia_streak';
  var ONBOARDING_KEY = 'starvia_onboarding';

  // ===== ELEMENT DATA =====
  // Birth day-of-week → element (Thai astrology: นพเคราะห์)
  var DAY_ELEMENT = ['ไฟ','น้ำ','ไฟ','ลม','ดิน','น้ำ','ดิน']; // Sun=0..Sat=6
  var DAY_DEITY  = ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
  var DAY_PLANET = ['ดวงอาทิตย์','ดวงจันทร์','ดาวอังคาร','ดาวพุธ','ดาวพฤหัส','ดาวศุกร์','ดาวเสาร์'];

  // Element colors (Thai traditional)
  var ELEMENT_COLORS = {
    'ไฟ': { name: 'แดง-ส้ม', hex: '#E85D3A', accent: '#FFB84D' },
    'ดิน': { name: 'เหลือง-ทอง', hex: '#C9A227', accent: '#F5D76E' },
    'ลม':  { name: 'เขียว-ม่วง', hex: '#7B68EE', accent: '#98D8C8' },
    'น้ำ': { name: 'น้ำเงิน-เงิน', hex: '#4A90D9', accent: '#B8D4E3' }
  };

  // ===== POOLS =====

  // Personalized quotes — keyed by [birthElement][todayElement]
  // Each pool has 3 variants → seeded pick so same user sees same quote all day
  var QUOTES = {
    'ไฟ': {
      'ไฟ': [
        'วันนี้พลังธาตุไฟของคุณลุกสว่างเต็มที่ — ดวงเปิดรับคนที่กล้าหยิบเรื่องค้างมาปั้นให้จบจริง',
        'ไฟในตัวกำลังพุ่งแรง — ความมั่นใจที่เคยแผ่วจะกลับมา เชื่อสัญชาตญาณแรกของตัวเองได้เลย',
        'ดาวธาตุไฟโคจรหนุนกันตรง ๆ — ถึงเวลาลงมือเรื่องที่เล็งไว้ มีเกณฑ์เห็นความคืบหน้าไวเกินคาด'
      ],
      'น้ำ': [
        'ไฟกับน้ำโคจรมาเจอกันวันนี้ — ลองใช้ความรู้สึกนำหน้าเหตุผลสักนิด แล้วคำตอบจะชัดขึ้น',
        'กระแสธาตุน้ำรอบตัวแรง — ถ้าอารมณ์แกว่งนิดหน่อยแปลว่าคุณกำลังแคร์เรื่องนี้จริง อย่าเพิ่งฝืนตัวเอง',
        'ดาวน้ำแตะธาตุไฟของคุณ — เหมาะกับการเปิดใจคุยเรื่องที่ค้างคาแบบนุ่มนวลแต่มั่นคง'
      ],
      'ลม': [
        'ธาตุลมพัดเติมไฟวันนี้ — ไอเดียดี ๆ จะพุ่งเข้ามาไม่หยุด รีบจดไว้ก่อนจะหลุดมือ',
        'วันนี้ลมช่วยโหมไฟให้สว่าง — แรงบันดาลใจและข่าวดีมีเกณฑ์มาจากทิศทางที่ไม่คาดคิด',
        'ดาวลมหนุนดาวไฟเจ้าชะตา — การสื่อสาร พรีเซนต์ หรือต่อรองวันนี้มีพลังดึงดูดสูงมาก'
      ],
      'ดิน': [
        'ธาตุดินช่วยประคองไฟของคุณให้นิ่ง — วันนี้ความมุ่งมั่นจะเปลี่ยนเป็นผลงานที่จับต้องได้',
        'ดินช่วยเก็บพลังไฟไม่ให้วูบวาบ — ลงมือทำอะไรวันนี้มีเกณฑ์รุ่งและมั่นคงระยะยาว',
        'ดาวดินหนุนธาตุไฟ — มีเกณฑ์ผู้ใหญ่หนุนหรือคนรอบตัวพร้อมช่วยผลักดันสิ่งที่คุณตั้งใจ'
      ]
    },
    'น้ำ': {
      'ไฟ': [
        'วันนี้ไฟมาเติมความอบอุ่นให้น้ำในตัวคุณ — ความอ่อนโยนที่จริงใจจะกลายเป็นเสน่ห์ที่คนสัมผัสได้',
        'ธาตุไฟช่วยจุดความกล้าให้ธาตุน้ำ — ถึงเวลาพูดในสิ่งที่คิดมานานอย่างชัดเจนและใจเย็น',
        'ดาวไฟแตะน้ำเจ้าชะตา — เรื่องที่เก็บไว้ในใจมานานมีเกณฑ์คลี่คลายจนใจเบาขึ้น'
      ],
      'น้ำ': [
        'สายน้ำสองสายไหลรวมกัน — วันนี้ใจนิ่งและคมเป็นพิเศษ เหมาะกับการฟังตัวเองและดูแลความรู้สึก',
        'ธาตุน้ำโคจรเสริมกัน — ความเข้าใจคนอื่นของคุณกำลังดึงดูดโอกาสดี ๆ และคนจริงใจเข้ามา',
        'ดาวน้ำหนุนเต็มกำลัง — เซนส์วันนี้แม่นมาก ลองเชื่อลางสังหรณ์แรกที่แวบเข้ามาในหัว'
      ],
      'ลม': [
        'ลมพัดผิวน้ำให้เคลื่อนไหว — ความคิดแล่นลื่น เหมาะกับการเขียน วางแผน หรือทักเปิดบทสนทนาใหม่',
        'ธาตุลมช่วยพัดความกังวลให้จางลง — เรื่องที่เคยหนักอกวันนี้จะเริ่มเห็นทางออกง่ายขึ้น',
        'ดาวลมเสริมน้ำเจ้าชะตา — คำพูดของคุณวันนี้อ่อนโยนแต่มีน้ำหนัก ดึงดูดความร่วมมือได้ดี'
      ],
      'ดิน': [
        'ดินช่วยโอบอุ้มสายน้ำให้นิ่ง — ความรู้สึกจะมั่นคงขึ้น ไม่แกว่งตามบรรยากาศรอบข้างง่าย ๆ',
        'ธาตุดินหนุนธาตุน้ำ — เหมาะกับการจัดระเบียบงาน เงิน และเรื่องค้างคาให้เข้าที่เข้าทาง',
        'ดาวดินพยุงน้ำเจ้าชะตา — ความสบายใจวันนี้เกิดจากการลงมือเคลียร์ทีละขั้น ไม่ใช่การคิดวน'
      ]
    },
    'ลม': {
      'ไฟ': [
        'ไฟเติมพลังให้ลมวันนี้ — ความคิดที่เคยฟุ้งกระจายจะจับโฟกัสและพุ่งตรงเป้าหมายชัดขึ้น',
        'ธาตุไฟจุดประกายธาตุลม — มีเกณฑ์ได้แรงบันดาลใจหรือโอกาสปิ๊งไอเดียทำเงินแบบไม่ทันตั้งตัว',
        'ดาวไฟเสริมลมเจ้าชะตา — ฟ้าเปิดให้คุณนำเสนอไอเดียที่เก็บไว้ออกมาโชว์เต็มที่'
      ],
      'น้ำ': [
        'น้ำช่วยเติมมิติให้ธาตุลมวันนี้ — ความคิดของคุณจะลึกซึ้งและเข้าถึงใจคนฟังมากขึ้น',
        'ธาตุน้ำแตะธาตุลม — อารมณ์ละมุน ๆ จะช่วยเติมเสน่ห์ให้งานสร้างสรรค์และการสื่อสาร',
        'ดาวน้ำหนุนลมเจ้าชะตา — วันนี้ลองฟังให้มากกว่าพูด แล้วจะได้ข้อมูลสำคัญที่ช่วยพลิกเกม'
      ],
      'ลม': [
        'กระแสลมสองสายพัดเสริมกัน — สมองแล่นไวกว่าปกติ มีอะไรปิ๊งขึ้นมาให้รีบจดไว้ทันที',
        'วันนี้ธาตุลมแรง — ถ้าเลือกโฟกัสเพียงเรื่องเดียวให้จบ จะทำสำเร็จได้ไกลกว่าที่คิด',
        'ดาวลมโคจรคู่กัน — ดวงเปิดด้านการเจรจา การขาย และแชตดีลสำคัญมีเกณฑ์สมปรารถนา'
      ],
      'ดิน': [
        'ดินช่วยจับลมให้อยู่กับที่ — ไอเดียในหัววันนี้สามารถปั้นให้เกิดขึ้นจริงได้ไม่ยาก',
        'ธาตุดินช่วยรวบรวมพลังธาตุลม — โฟกัสจะคมขึ้น งานที่ค้างอยู่จะเดินหน้าไว',
        'ดาวดินหนุนลมเจ้าชะตา — ถึงเวลาลงรายละเอียดและเปลี่ยนแพลนในโน้ตให้เป็นผลลัพธ์จริง'
      ]
    },
    'ดิน': {
      'ไฟ': [
        'ไฟช่วยเติมความอุ่นให้ดินวันนี้ — ความมั่นคงของคุณจะมาพร้อมความกล้าขยับตัวมากขึ้น',
        'ธาตุไฟจุดพลังธาตุดิน — เหมาะกับการลุยงานสำคัญที่ต้องอาศัยทั้งความอึดและความเฉียบคม',
        'ดาวไฟเสริมดินเจ้าชะตา — ความทุ่มเทที่คุณทำเงียบ ๆ กำลังถูกมองเห็นและผู้ใหญ่หนุน'
      ],
      'น้ำ': [
        'น้ำช่วยชุ่มชื่นธาตุดินวันนี้ — ความหนักแน่นของคุณจะยืดหยุ่นและเข้าถึงง่ายขึ้น',
        'ธาตุน้ำแตะธาตุดิน — เซนส์และความรู้สึกดี ๆ จะช่วยให้ตัดสินใจเรื่องคนได้แม่นขึ้น',
        'ดาวน้ำหนุนดินเจ้าชะตา — เหมาะกับการดูแลคนใกล้ตัวและเติมความอบอุ่นให้ความสัมพันธ์'
      ],
      'ลม': [
        'ลมช่วยพัดเปิดทางให้ดินวันนี้ — การวางแผนจะเป็นระบบและเห็นภาพรวมกว้างขึ้น',
        'ธาตุลมเสริมธาตุดิน — คำพูดของคุณวันนี้ชัดเจน น่าเชื่อถือ และปิดดีลง่ายขึ้น',
        'ดาวลมหนุนดินเจ้าชะตา — ดวงเปิดด้านการเจรจา ต่อรอง หรือคุยเงื่อนไขสำคัญให้ลงตัว'
      ],
      'ดิน': [
        'พลังธาตุดินเสริมฐานแน่น — วันนี้ความมั่นคงของคุณจะหนักแน่นและดึงดูดเรื่องดีระยะยาว',
        'ธาตุดินโคจรหนุนกัน — ความสม่ำเสมอของคุณกำลังจะพลิกเป็นผลลัพธ์ที่คุ้มค่าเหนื่อย',
        'ดาวดินคู่กัน — เหมาะกับงานที่ต้องการความละเอียด รอบคอบ และการวางแผนเงินระยะยาว'
      ]
    }
  };

  // Lucky colors — 10 pools, seeded pick per day
  var LUCKY_COLORS = [
    { name: 'แดงเพลิง', hex: '#E85D3A', meaning: 'เสริมพลังความกล้าและความมั่นใจ' },
    { name: 'ทองอร่าม', hex: '#C9A227', meaning: 'ดึงดูดทรัพย์และจังหวะลาภลอย' },
    { name: 'เขียวมรกต', hex: '#2ECC71', meaning: 'เสริมสุขภาพและความรุ่งเรืองคล่องตัว' },
    { name: 'น้ำเงินคราม', hex: '#3498DB', meaning: 'เสริมความนิ่ง ความชัด และวิสัยทัศน์' },
    { name: 'ม่วงอเมทิสต์', hex: '#9B59B6', meaning: 'เสริมเซนส์แม่นยำและแรงดึงดูดพิเศษ' },
    { name: 'ชมพูโรสควอตซ์', hex: '#E91E8C', meaning: 'เสริมเสน่ห์ความรักและดึงดูดคนจริงใจ' },
    { name: 'ส้มอำพัน', hex: '#F39C12', meaning: 'เสริมความคิดสร้างสรรค์และแรงบันดาลใจ' },
    { name: 'เงินมุก', hex: '#C0C0C0', meaning: 'เสริมเกราะคุ้มกันและตัดพลังงานรบกวน' },
    { name: 'ขาวมุก', hex: '#F5F5F5', meaning: 'เสริมความสบายใจและพลังงานโปร่งเบา' },
    { name: 'ครีมงาช้าง', hex: '#FFFFF0', meaning: 'เสริมความอบอุ่นและเสน่ห์น่าเข้าหา' }
  ];

  // Lucky times — 8 pools
  var LUCKY_TIMES = [
    { time: '06:00-08:00', reason: 'ยามพระอาทิตย์ขึ้น — พลังเริ่มต้นใหม่' },
    { time: '08:00-10:00', reason: 'ยามพุธ — เหมาะกับการเจรจาและปิดดีล' },
    { time: '10:00-12:00', reason: 'ยามพฤหัส — เสริมความชัดและผู้ใหญ่หนุน' },
    { time: '12:00-14:00', reason: 'ยามเสาร์ — เหมาะกับการลงมือทำจริงจัง' },
    { time: '14:00-16:00', reason: 'ยามราหู — รอบคอบไว้แต่มีเกณฑ์โชคซ่อนอยู่' },
    { time: '16:00-18:00', reason: 'ยามศุกร์ — เสริมความรัก เสน่ห์ และความละมุนใจ' },
    { time: '18:00-20:00', reason: 'ยามจันทร์ — เหมาะกับการพักใจและทบทวนตัวเอง' },
    { time: '20:00-22:00', reason: 'ยามอังคาร — พลังกล้าแกร่ง คลี่คลายปัญหาเฉพาะหน้า' }
  ];

  // Fortune Cards — 22 ใบ (เหมือน Major Arcana)
  var FORTUNE_CARDS = [
    { id: 1,  icon: '☀️', name: 'จักรพรรดิ', meaning: 'วันนี้คุณมีอำนาจต่อรองสูง — ยืนหยัดในจุดยืนอย่างแฟร์ ๆ แล้วจะได้เปรียบ' },
    { id: 2,  icon: '🌙', name: 'จักรพรรดินี', meaning: 'ความอ่อนโยนคือพลังวันนี้ — ดูแลหัวใจตัวเองให้เต็มก่อนดูแลคนอื่น' },
    { id: 3,  icon: '⭐', name: 'ดวงดาว', meaning: 'ความหวังที่เคยแผ่วกำลังสว่างขึ้นอีกครั้ง — ฟ้าเปิดให้เห็นทางไปต่อชัดขึ้น' },
    { id: 4,  icon: '🔥', name: 'หอคอย', meaning: 'สิ่งที่พังหรือหลุดมือไปคือของที่ไม่ควรยื้อ — ปลดออกแล้วเริ่มใหม่ให้เบากว่าเดิม' },
    { id: 5,  icon: '🌊', name: 'ความยุติธรรม', meaning: 'ความจริงจะคลี่คลายเอง — ไม่ต้องอธิบายเกินจำเป็น แค่ทำให้ถูกต้องในส่วนของเรา' },
    { id: 6,  icon: '👑', name: 'มงกุฎผู้นำ', meaning: 'ภาวะผู้นำของคุณกำลังถูกทดสอบ — นิ่งให้พอ แล้วตัดสินใจด้วยเหตุผลที่คมชัด' },
    { id: 7,  icon: '🔮', name: 'ประทีปในความเงียบ', meaning: 'คำตอบไม่ได้อยู่ในเสียงรอบตัว — พักนิ่งสักครู่แล้วจะได้ยินเสียงหัวใจชัดขึ้น' },
    { id: 8,  icon: '🎡', name: 'วงล้อแห่งโชค', meaning: 'จังหวะจักรวาลกำลังหมุนเข้าข้าง — สิ่งที่เคยเสียไปมีเกณฑ์กลับมาในรูปโอกาสใหม่' },
    { id: 9,  icon: '💪', name: 'ความแข็งแกร่ง', meaning: 'คุณรับมือเก่งกว่าที่ตัวเองคิดไว้เยอะ — วันนี้จะพิสูจน์ให้เห็นกับตา' },
    { id: 10, icon: '🧙', name: 'นักมายากล', meaning: 'คุณมีเครื่องมือและทักษะครบมือแล้ว — เหลือแค่ลงมือทำจริงวันนี้' },
    { id: 11, icon: '❤️', name: 'คนรัก', meaning: 'วันนี้พลังงานความสัมพันธ์โดดเด่นเป็นพิเศษ — ให้เวลาคุณภาพกับคนที่สำคัญจริง ๆ' },
    { id: 12, icon: '🦅', name: 'นักเดินทาง', meaning: 'เส้นทางใหม่ที่ไม่เคยลองกำลังดึงดูดเรื่องดี ๆ และมุมมองสดใหม่เข้ามา' },
    { id: 13, icon: '⚖️', name: 'ความสมดุล', meaning: 'วันนี้ต้องจัดสมดุลให้ชัดระหว่างงานที่เร่งกับเวลาพักของหัวใจตัวเอง' },
    { id: 14, icon: '🦋', name: 'การเปลี่ยนแปลง', meaning: 'เรื่องที่เคยกลัวกำลังจะพลิกเป็นจุดแข็ง — เปิดรับการเปลี่ยนผ่านแล้วจะโตไว' },
    { id: 15, icon: '🌙', name: 'ความลับ', meaning: 'ยังมีข้อมูลบางส่วนซ่อนอยู่ใต้ผิวน้ำ — ฟังให้ลึกและสังเกตสัญญาณก่อนตัดสินใจ' },
    { id: 16, icon: '☀️', name: 'ดวงอาทิตย์', meaning: 'วันนี้พลังบวกส่องสว่างเต็มที่ — ความสบายใจและความเฮงอยู่ใกล้กว่าที่คิด' },
    { id: 17, icon: '✨', name: 'ความปรารถนา', meaning: 'สิ่งที่เคยตั้งใจและเฝ้ารอไว้กำลังเริ่มเป็นรูปเป็นร่างชัดเจนขึ้น' },
    { id: 18, icon: '🌊', name: 'สายน้ำ', meaning: 'ปล่อยให้จังหวะชีวิตไหลไปอย่างเป็นธรรมชาติ ไม่ต้องฝืนทุกเรื่องให้เหนื่อย' },
    { id: 19, icon: '🌍', name: 'โลก', meaning: 'วันนี้คุณจะเห็นภาพใหญ่ชัดขึ้น — ทุกจิ๊กซอว์ที่ทำมาเริ่มต่อติดกันแล้ว' },
    { id: 20, icon: '👁️', name: 'ตาทิพย์', meaning: 'สัญชาตญาณของคุณวันนี้แม่นยำเป็นพิเศษ — เชื่อความรู้สึกแรกของตัวเอง' },
    { id: 21, icon: '💎', name: 'อัญมณี', meaning: 'คุณค่าและฝีมือของคุณกำลังเปล่งแสงให้คนรอบข้างเห็นชัดขึ้นอย่างน่าภูมิใจ' },
    { id: 22, icon: '🌟', name: 'ดาวนำทาง', meaning: 'มีแสงนำทางรออยู่ข้างหน้าเสมอ — ถึงเวลาเดินต่อด้วยความมั่นใจ' }
  ];

  // ===== HELPERS =====

  function getLS() {
    return (typeof localStorage !== 'undefined') ? localStorage : (window && window.localStorage);
  }

  function safeJSON(str) {
    try { return JSON.parse(str); } catch(e) { return null; }
  }

  function escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getTodayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  // Deterministic hash: same inputs → same output (0-999)
  function seededRandom(seed) {
    var h = 0;
    for (var i = 0; i < seed.length; i++) {
      h = ((h << 5) - h + seed.charCodeAt(i)) | 0;
    }
    return Math.abs(h);
  }

  function pickSeeded(arr, seed, offset) {
    var hash = seededRandom(seed + ':' + (offset || 0));
    return arr[hash % arr.length];
  }

  // ===== BIRTH DATA =====

  function getBirthData() {
    try {
      var raw = getLS().getItem(ONBOARDING_KEY);
      var data = safeJSON(raw);
      if (data && data.birthData) return data.birthData;
    } catch(e) {}
    return null;
  }

  function getBirthDayOfWeek(dob) {
    if (!dob) return 0; // default Sunday
    var d = new Date(dob);
    if (isNaN(d.getTime())) return 0;
    return d.getDay();
  }

  function getBirthElement(dob) {
    var dow = getBirthDayOfWeek(dob);
    return DAY_ELEMENT[dow];
  }

  // ===== LUCKY NUMBER GENERATOR =====
  // Deterministic: same user + same day = same number
  function generateLuckyNumbers(birthData, dateKey) {
    var seed = (birthData && birthData.dob ? birthData.dob : 'default') + ':' + dateKey;
    var numbers = [];
    for (var i = 0; i < 3; i++) {
      var hash = seededRandom(seed + ':num' + i);
      var num = (hash % 90) + 10; // 10-99
      numbers.push(String(num));
    }
    return numbers;
  }

  // ===== PERSONALIZED FORTUNE =====

  function buildPersonalizedFortune(birthData) {
    var today = new Date();
    var dayOfWeek = today.getDay();
    var dateKey = getTodayKey();
    var todayElement = DAY_ELEMENT[dayOfWeek];
    var todayDeity = DAY_DEITY[dayOfWeek];
    var todayPlanet = DAY_PLANET[dayOfWeek];

    var birthElement = getBirthElement(birthData ? birthData.dob : null);
    var birthDow = getBirthDayOfWeek(birthData ? birthData.dob : null);
    var birthDeity = DAY_DEITY[birthDow];

    // Seed: birthDOB + today → deterministic
    var seed = (birthData && birthData.dob ? birthData.dob : 'default') + ':' + dateKey;

    // Pick personalized quote
    var quotePool = QUOTES[birthElement] ? QUOTES[birthElement][todayElement] : null;
    var quote;
    if (quotePool) {
      quote = pickSeeded(quotePool, seed, 0);
    } else {
      // fallback
      quote = 'วันนี้ดาว' + todayDeity + 'โคจรผ่าน — พลังงานรอบตัวกำลังขยับ เปิดใจรับสัญญาณดี ๆ แล้วจะเห็นทางชัด';
    }

    // If we have birth data, personalize further
    if (birthData && birthData.dob) {
      quote = 'คนเกิดวัน' + birthDeity + ' (ธาตุ' + birthElement + ') — ' + quote;
    }

    // Lucky color
    var luckyColor = pickSeeded(LUCKY_COLORS, seed, 1);

    // Lucky time
    var luckyTime = pickSeeded(LUCKY_TIMES, seed, 2);

    // Lucky numbers
    var luckyNumbers = generateLuckyNumbers(birthData, dateKey);

    // Fortune card
    var fortuneCard = pickSeeded(FORTUNE_CARDS, seed, 3);

    // Focus & Warning (from element interaction)
    var focusWarning = getFocusWarning(birthElement, todayElement, seed);

    return {
      quote: quote,
      todayElement: todayElement,
      todayDeity: todayDeity,
      todayPlanet: todayPlanet,
      birthElement: birthElement,
      luckyColor: luckyColor,
      luckyTime: luckyTime,
      luckyNumbers: luckyNumbers,
      fortuneCard: fortuneCard,
      focus: focusWarning.focus,
      warning: focusWarning.warning,
      hasBirthData: !!(birthData && birthData.dob)
    };
  }

  function getFocusWarning(birthEl, todayEl, seed) {
    var focuses = {
      'ไฟ': { focus: 'เริ่มต้นสิ่งใหม่, ตัดสินใจเรื่องค้าง, แสดงภาวะผู้นำ', warning: 'อย่าหุนหัน — พักตั้งหลัก 3 วินาทีก่อนลงมือ' },
      'น้ำ': { focus: 'ดูแลความสัมพันธ์, รับฟัง, รักษาตัวเอง', warning: 'อย่ารับอารมณ์คนอื่นมาแบก — ขอบเขตคือความรักตัวเอง' },
      'ลม':  { focus: 'สื่อสาร, เจรจา, วางแผน, เขียน', warning: 'อย่ากระจาย — เลือกโฟกัส 1 เรื่องสำคัญที่สุด' },
      'ดิน': { focus: 'ลงมือทำ, จัดระบบ, ดูแลสุขภาพ', warning: 'อย่าแบกทุกอย่างคนเดียว — มอบหมายได้' }
    };
    var todayFocus = focuses[todayEl] || focuses['ไฟ'];

    // Cross-element warning
    var crossWarnings = {
      'ไฟ-น้ำ': 'อารมณ์จะแรงวันนี้ — ใช้ความรู้สึกนำทาง แต่อย่าตัดสินด้วยอารมณ์ชั่ววูบ',
      'ไฟ-ลม': 'ความคิดจะแล่นเร็ว — จดไว้ก่อนจะลืม แล้วเลือกทำแค่ 1 อย่าง',
      'ไฟ-ดิน': 'พลังจะนิ่งและมั่นคง — ลงมือทำวันนี้จะได้ผลลัพธ์ดี',
      'น้ำ-ไฟ': 'ความมั่นใจจะมาพร้อมอารมณ์ — ใช้ให้เป็นพลัง อย่าให้เป็นไฟ',
      'น้ำ-ลม': 'ความคิดจะลึกซึ้ง — เหมาะกับการเขียนบันทึกหรือคุยเรื่องสำคัญ',
      'น้ำ-ดิน': 'จิตใจจะสงบ — เหมาะกับการจัดการเรื่องที่ค้างคา',
      'ลม-ไฟ': 'แรงบันดาลใจจะพุ่งพล่าน — ลงมือทำทันทีก่อนจะหมดไฟ',
      'ลม-น้ำ': 'ความเห็นอกเห็นใจจะเพิ่มขึ้น — วันนี้เหมาะกับการรับฟัง',
      'ลม-ดิน': 'ความคิดจะเป็นระบบ — เหมาะกับการวางแผนและจัดระเบียบ',
      'ดิน-ไฟ': 'ความมุ่งมั่นจะแข็งแกร่ง — ลุยงานที่ท้าทายได้เลย',
      'ดิน-น้ำ': 'ความอ่อนโยนจะเสริมความมั่นคง — ดูแลคนรอบข้าง',
      'ดิน-ลม': 'การสื่อสารจะชัดเจน — เจรจาต่อรองจะสำเร็จ'
    };

    var crossKey = birthEl + '-' + todayEl;
    var crossWarning = crossWarnings[crossKey] || '';

    return {
      focus: todayFocus.focus,
      warning: crossWarning || todayFocus.warning
    };
  }

  // ===== STREAK SYSTEM =====
  function getStreakData() {
    try {
      var raw = getLS().getItem(STREAK_KEY);
      if (!raw) return { count: 0, lastDate: null };
      return JSON.parse(raw);
    } catch (e) {
      return { count: 0, lastDate: null };
    }
  }

  function saveStreakData(data) {
    try {
      getLS().setItem(STREAK_KEY, JSON.stringify(data));
    } catch (e) { /* quota exceeded, ignore */ }
  }

  function updateStreak() {
    var data = getStreakData();
    var today = getTodayKey();

    if (data.lastDate === today) {
      return data;
    }

    if (data.lastDate) {
      var lastDate = new Date(data.lastDate + 'T00:00:00');
      var todayDate = new Date(today + 'T00:00:00');
      var diffDays = Math.round((todayDate - lastDate) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        data.count += 1;
      } else {
        data.count = 1;
      }
    } else {
      data.count = 1;
    }

    data.lastDate = today;
    saveStreakData(data);
    return data;
  }

  function getStreakBadge(count) {
    if (count >= 30) return { emoji: '👑', label: 'เจ้าแห่งดวงดาว' };
    if (count >= 14) return { emoji: '🌟', label: 'หมอดูประจำตัว' };
    if (count >= 7)  return { emoji: '⭐', label: 'สายมูตัวจริง' };
    if (count >= 3)  return { emoji: '🔥', label: 'นักดูดวงมือใหม่' };
    return { emoji: '🌱', label: 'เริ่มต้นเดินทาง' };
  }

  // ===== RENDERING =====

  function renderStreak() {
    var streakData = updateStreak();
    var badge = getStreakBadge(streakData.count);

    var streakEl = document.getElementById('df-streak');
    if (streakEl) {
      streakEl.innerHTML = '<span class="df-streak-emoji">' + badge.emoji + '</span>' +
        '<span class="df-streak-count">' + streakData.count + ' วัน</span>';
      streakEl.title = badge.label;
    }

    var footerEl = document.getElementById('df-footer-msg');
    if (footerEl) {
      if (streakData.count === 1) {
        footerEl.textContent = '🎉 ยินดีด้วย! นี่คือวันแรกของการเดินทาง ✨ กลับมาพรุ่งนี้เพื่อไม่ให้สตรีคขาดนะ';
      } else if (streakData.count === 3) {
        footerEl.textContent = '🔮 ครบ 3 วันแล้ว! คุณเริ่มเห็นรูปแบบของดวงดาวชัดขึ้น — กลับมาต่อวันพรุ่งนี้ ✨';
      } else if (streakData.count === 7) {
        footerEl.textContent = '⭐ ครบ 7 วันแล้ว! พลังดวงของคุณแข็งแกร่งขึ้นทุกวัน — อย่าหยุดนะ ✨';
      } else if (streakData.count === 14) {
        footerEl.textContent = '🌙 ครบ 14 วัน! คุณคือนักดูดวงตัวจริง — ดวงของคุณกำลังเปลี่ยนแปลง!';
      } else if (streakData.count === 30) {
        footerEl.textContent = '👑 ครบ 30 วัน! คุณคือเจ้าแห่งดวงดาว — STARVIA ภูมิใจในตัวคุณ ✨';
      } else {
        footerEl.textContent = 'อัปเดตทุกวัน — กลับมาเช็กใหม่พรุ่งนี้เพื่อรักษาสตรีค ' + badge.emoji + ' ✨';
      }
    }
  }

  function renderDailyFortune() {
    var birthData = getBirthData();
    var fortune = buildPersonalizedFortune(birthData);

    // Date display
    var dfDate = document.getElementById('df-date');
    if (dfDate) {
      var monthNames = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      var d = new Date();
      dfDate.textContent = d.getDate() + ' ' + monthNames[d.getMonth()] + ' ' + (d.getFullYear() + 543);
    }

    // Personalized quote
    var dfQuote = document.getElementById('df-quote');
    if (dfQuote) {
      if (fortune.hasBirthData) {
        dfQuote.innerHTML = '<span class="df-personal-tag">🔮 เฉพาะคุณ</span> "' + escapeHTML(fortune.quote) + '"';
      } else {
        dfQuote.textContent = '"' + fortune.quote + '"';
      }
    }

    // Element
    var dfElement = document.getElementById('df-element');
    if (dfElement) {
      dfElement.textContent = fortune.todayElement + ' (ดาว' + fortune.todayDeity + ')';
    }

    // Focus
    var dfFocus = document.getElementById('df-focus');
    if (dfFocus) dfFocus.textContent = fortune.focus;

    // Warning
    var dfWarning = document.getElementById('df-warning');
    if (dfWarning) dfWarning.textContent = fortune.warning;

    // === NEW SECTIONS ===
    renderLuckySection(fortune);
    renderFortuneCard(fortune);
  }

  function renderLuckySection(fortune) {
    var container = document.getElementById('df-lucky-section');
    if (!container) return;

    var premiumUnlocked = (typeof premiumIsUnlocked === 'function') && premiumIsUnlocked();

    if (!premiumUnlocked) {
      // FREE: แสดงเฉพาะ teaser ชวนปลดล็อก
      container.innerHTML = '<div class="df-lucky-teaser" style="text-align:center;padding:16px;margin-top:8px;border-top:1px solid rgba(201,162,39,0.2);">'
        + '<div style="font-size:13px;color:#7a6a9a;margin-bottom:6px;">🔒 สีมงคล · เลขนำโชค · เวลาเฮง</div>'
        + '<div style="font-size:12px;color:#b8a8d8;line-height:1.6;">ปลดล็อก <strong style="color:#C9A227;">Premium</strong> เพื่อดูสีมงคล เลขนำโชค และจังหวะเวลาเฮงประจำวันนี้</div>'
        + '<button class="cta-btn" data-action="unlock-premium" style="margin-top:10px;font-size:12px;padding:8px 20px;">ปลดล็อก 199 บาท/เดือน</button>'
        + '</div>';
      return;
    }

    var html = '<div class="df-lucky-grid">';

    // Lucky Color
    html += '<div class="df-lucky-item">'
      + '<div class="df-lucky-icon" style="background:' + fortune.luckyColor.hex + ';width:28px;height:28px;border-radius:50%;display:inline-block;vertical-align:middle;box-shadow:0 0 8px ' + fortune.luckyColor.hex + '40"></div>'
      + '<div class="df-lucky-label">สีมงคล</div>'
      + '<div class="df-lucky-value">' + escapeHTML(fortune.luckyColor.name) + '</div>'
      + '<div class="df-lucky-meaning">' + escapeHTML(fortune.luckyColor.meaning) + '</div>'
      + '</div>';

    // Lucky Numbers
    html += '<div class="df-lucky-item">'
      + '<div class="df-lucky-icon">🔢</div>'
      + '<div class="df-lucky-label">เลขนำโชค</div>'
      + '<div class="df-lucky-value df-lucky-numbers">'
      + fortune.luckyNumbers.map(function(n) { return '<span class="df-lucky-num">' + n + '</span>'; }).join('')
      + '</div>'
      + '<div class="df-lucky-meaning">เลขที่ดาวส่งมาให้วันนี้</div>'
      + '</div>';

    // Lucky Time
    html += '<div class="df-lucky-item">'
      + '<div class="df-lucky-icon">⏰</div>'
      + '<div class="df-lucky-label">เวลาเฮง</div>'
      + '<div class="df-lucky-value">' + escapeHTML(fortune.luckyTime.time) + '</div>'
      + '<div class="df-lucky-meaning">' + escapeHTML(fortune.luckyTime.reason) + '</div>'
      + '</div>';

    html += '</div>';
    container.innerHTML = html;
  }

  function renderFortuneCard(fortune) {
    var container = document.getElementById('df-fortune-card');
    if (!container) return;

    var card = fortune.fortuneCard;
    var html = '<div class="df-card-inner">'
      + '<div class="df-card-icon">' + card.icon + '</div>'
      + '<div class="df-card-name">' + escapeHTML(card.name) + '</div>'
      + '<div class="df-card-meaning">"' + escapeHTML(card.meaning) + '"</div>'
      + '</div>';
    container.innerHTML = html;
  }

  // ===== INIT =====
  function init() {
    renderDailyFortune();
    renderStreak();
  }

  // Run when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // ===== PUBLIC API (for tests) =====
  window.PersonalizedFortune = {
    buildPersonalizedFortune: buildPersonalizedFortune,
    getBirthData: getBirthData,
    getBirthElement: getBirthElement,
    getBirthDayOfWeek: getBirthDayOfWeek,
    generateLuckyNumbers: generateLuckyNumbers,
    seededRandom: seededRandom,
    pickSeeded: pickSeeded,
    QUOTES: QUOTES,
    LUCKY_COLORS: LUCKY_COLORS,
    LUCKY_TIMES: LUCKY_TIMES,
    FORTUNE_CARDS: FORTUNE_CARDS
  };
})();
