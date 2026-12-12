// ===== STARVIA V4 — Interactive 12-Zodiac Celestial Astrolabe Wheel =====
// Pure classic IIFE, zero external dependencies.
// Mounts inside <header class="brand-slim"> without altering existing handlers.
(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';

  // 12 Thai solar zodiac signs aligned with STARVIA astrology-core (RA_TH)
  var SIGNS = [
    {
      key: 'aries',
      name: 'เมษ',
      full: 'ราศีเมษ',
      glyph: '♈',
      element: 'ธาตุไฟ',
      planet: 'ดาวอังคาร',
      range: '14 เม.ย. – 14 พ.ค.',
      sm: [4, 14],
      em: [5, 14],
      whisper: 'ประกายไฟแห่งการเริ่มต้นกำลังส่องทาง — สิ่งที่ตั้งใจไว้รอเพียงก้าวแรกที่กล้าตัดสินใจของตัวเอง'
    },
    {
      key: 'taurus',
      name: 'พฤษภ',
      full: 'ราศีพฤษภ',
      glyph: '♉',
      element: 'ธาตุดิน',
      planet: 'ดาวศุกร์',
      range: '15 พ.ค. – 14 มิ.ย.',
      sm: [5, 15],
      em: [6, 14],
      whisper: 'จังหวะของดวงดาวชวนให้ค่อยๆ วางรากฐานอย่างมั่นคง ความสม่ำเสมอคือกุญแจดึงดูดความมั่งคั่ง'
    },
    {
      key: 'gemini',
      name: 'เมถุน',
      full: 'ราศีเมถุน',
      glyph: '♊',
      element: 'ธาตุลม',
      planet: 'ดาวพุธ',
      range: '15 มิ.ย. – 14 ก.ค.',
      sm: [6, 15],
      em: [7, 14],
      whisper: 'สายลมแห่งการสื่อสารพัดพาข่าวดีและบทสนทนาใหม่ๆ คำพูดที่จริงใจจะเปิดประตูโอกาสที่ไม่คาดคิด'
    },
    {
      key: 'cancer',
      name: 'กรกฎ',
      full: 'ราศีกรกฎ',
      glyph: '♋',
      element: 'ธาตุน้ำ',
      planet: 'ดวงจันทร์',
      range: '15 ก.ค. – 14 ส.ค.',
      sm: [7, 15],
      em: [8, 14],
      whisper: 'แสงจันทร์โอบอุ้มสัญชาตญาณให้คมชัดเป็นพิเศษ ฟังเสียงหัวใจตัวเองให้ลึก แล้วคำตอบจะปรากฏเอง'
    },
    {
      key: 'leo',
      name: 'สิงห์',
      full: 'ราศีสิงห์',
      glyph: '♌',
      element: 'ธาตุไฟ',
      planet: 'ดวงอาทิตย์',
      range: '15 ส.ค. – 14 ก.ย.',
      sm: [8, 15],
      em: [9, 14],
      whisper: 'ดวงอาทิตย์ส่องรัศมีแห่งความเชื่อมั่น เมื่อกล้ายืนในแสงของตัวเอง เวทีที่ใช่จะขยับเข้ามาหา'
    },
    {
      key: 'virgo',
      name: 'กันย์',
      full: 'ราศีกันย์',
      glyph: '♍',
      element: 'ธาตุดิน',
      planet: 'ดาวพุธ',
      range: '15 ก.ย. – 14 ต.ค.',
      sm: [9, 15],
      em: [10, 14],
      whisper: 'ความละเอียดอ่อนและสายตาที่มองเห็นรายละเอียดเล็กน้อย กำลังเปลี่ยนเรื่องธรรมดาให้กลายเป็นผลงานล้ำค่า'
    },
    {
      key: 'libra',
      name: 'ตุล',
      full: 'ราศีตุล',
      glyph: '♎',
      element: 'ธาตุลม',
      planet: 'ดาวศุกร์',
      range: '15 ต.ค. – 14 พ.ย.',
      sm: [10, 15],
      em: [11, 14],
      whisper: 'ตราชั่งแห่งจักรราศีกำลังปรับสมดุลระหว่างใจและเหตุผล ความสัมพันธ์และการเจรจาจะลงตัวอย่างงดงาม'
    },
    {
      key: 'scorpio',
      name: 'พิจิก',
      full: 'ราศีพิจิก',
      glyph: '♏',
      element: 'ธาตุน้ำ',
      planet: 'ดาวอังคาร',
      range: '15 พ.ย. – 14 ธ.ค.',
      sm: [11, 15],
      em: [12, 14],
      whisper: 'พลังลุ่มลึกใต้ผืนฟ้ายามค่ำปลุกไหวพริบให้เฉียบคม การเปลี่ยนแปลงครั้งสำคัญกำลังพาไปสู่บทใหม่ที่ทรงพลัง'
    },
    {
      key: 'sagittarius',
      name: 'ธนู',
      full: 'ราศีธนู',
      glyph: '♐',
      element: 'ธาตุไฟ',
      planet: 'ดาวพฤหัสบดี',
      range: '15 ธ.ค. – 14 ม.ค.',
      sm: [12, 15],
      em: [1, 14],
      whisper: 'ลูกศรแห่งวิสัยทัศน์ชี้สู่ขอบฟ้าไกล มองให้กว้างกว่ากรอบเดิม แล้วเส้นทางใหม่จะเปิดรออยู่ตรงหน้า'
    },
    {
      key: 'capricorn',
      name: 'มกร',
      full: 'ราศีมกร',
      glyph: '♑',
      element: 'ธาตุดิน',
      planet: 'ดาวเสาร์',
      range: '15 ม.ค. – 14 ก.พ.',
      sm: [1, 15],
      em: [2, 14],
      whisper: 'ความนิ่งและความเพียรที่สะสมมาอย่างเงียบงัน กำลังก่อตัวเป็นความสำเร็จที่มั่นคงดั่งยอดผาสูง'
    },
    {
      key: 'aquarius',
      name: 'กุมภ์',
      full: 'ราศีกุมภ์',
      glyph: '♒',
      element: 'ธาตุลม',
      planet: 'ดาวเสาร์',
      range: '15 ก.พ. – 14 มี.ค.',
      sm: [2, 15],
      em: [3, 14],
      whisper: 'คลื่นความคิดสร้างสรรค์ที่แตกต่างคือเสน่ห์เฉพาะตัว อย่ากลัวที่จะคิดนอกกรอบเพราะดาวกำลังหนุนคนกล้าลอง'
    },
    {
      key: 'pisces',
      name: 'มีน',
      full: 'ราศีมีน',
      glyph: '♓',
      element: 'ธาตุน้ำ',
      planet: 'ดาวพฤหัสบดี',
      range: '15 มี.ค. – 13 เม.ย.',
      sm: [3, 15],
      em: [4, 13],
      whisper: 'จินตนาการและความอ่อนโยนเปรียบเสมือนเข็มทิศแห่งดวงดาว สิ่งที่ฝันไว้กำลังค่อยๆ เชื่อมต่อเป็นความจริง'
    }
  ];

  function svgEl(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) {
          el.setAttribute(k, String(attrs[k]));
        }
      }
    }
    return el;
  }

  function getCurrentSunSignIndex(dateObj) {
    var d = dateObj || new Date();
    var m = d.getMonth() + 1;
    var dy = d.getDate();
    for (var i = 0; i < SIGNS.length; i++) {
      var s = SIGNS[i];
      var sm = s.sm[0], sd = s.sm[1], em = s.em[0], ed = s.em[1];
      if (sm <= em) {
        if ((m === sm && dy >= sd) || (m === em && dy <= ed) || (m > sm && m < em)) return i;
      } else {
        if ((m === sm && dy >= sd) || (m === em && dy <= ed) || m > sm || m < em) return i;
      }
    }
    return 0;
  }

  function polar(cx, cy, r, deg) {
    var rad = (deg - 90) * Math.PI / 180;
    return {
      x: Math.round((cx + r * Math.cos(rad)) * 100) / 100,
      y: Math.round((cy + r * Math.sin(rad)) * 100) / 100
    };
  }

  function prefersReducedMotion() {
    return typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function isSeniorMode() {
    return typeof document !== 'undefined' &&
      document.body &&
      document.body.classList.contains('senior');
  }

  var state = {
    mounted: false,
    sunIndex: 0,
    activeIndex: 0,
    currentAngle: 0,
    nodes: [],
    pointerGroup: null,
    constellationGroup: null,
    centerGlyph: null,
    centerTitle: null,
    centerSub: null,
    centerKicker: null,
    whisperSign: null,
    whisperMeta: null,
    whisperText: null,
    resetBtn: null
  };

  function buildAstrolabeSvg() {
    var CX = 210, CY = 210;
    var svg = svgEl('svg', {
      'class': 'v4-wheel-svg',
      'viewBox': '0 0 420 420',
      'role': 'img',
      'aria-label': 'วงแหวนจักรราศี 12 ราศี STARVIA'
    });

    // Defs
    var defs = svgEl('defs');

    var nebula = svgEl('radialGradient', { id: 'v4-nebula-grad', cx: '50%', cy: '50%', r: '50%' });
    nebula.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#e2be62', 'stop-opacity': '0.22' }));
    nebula.appendChild(svgEl('stop', { offset: '48%', 'stop-color': '#7248d1', 'stop-opacity': '0.14' }));
    nebula.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#060412', 'stop-opacity': '0' }));
    defs.appendChild(nebula);

    var goldGrad = svgEl('linearGradient', { id: 'v4-gold-grad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
    goldGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#fff2bd' }));
    goldGrad.appendChild(svgEl('stop', { offset: '45%', 'stop-color': '#e2be62' }));
    goldGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#9f7220' }));
    defs.appendChild(goldGrad);

    var coreGrad = svgEl('radialGradient', { id: 'v4-core-grad', cx: '50%', cy: '40%', r: '60%' });
    coreGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#1e1542', 'stop-opacity': '0.96' }));
    coreGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#090617', 'stop-opacity': '0.98' }));
    defs.appendChild(coreGrad);

    svg.appendChild(defs);

    // Ambient nebula glow behind wheel
    svg.appendChild(svgEl('circle', {
      cx: CX, cy: CY, r: 204,
      fill: 'url(#v4-nebula-grad)'
    }));

    // Outer astrolabe bezel rings
    svg.appendChild(svgEl('circle', {
      cx: CX, cy: CY, r: 198,
      fill: 'none',
      stroke: 'rgba(226, 190, 98, 0.32)',
      'stroke-width': '1'
    }));
    svg.appendChild(svgEl('circle', {
      cx: CX, cy: CY, r: 184,
      fill: 'none',
      stroke: 'rgba(226, 190, 98, 0.14)',
      'stroke-width': '1',
      'stroke-dasharray': '2 6'
    }));
    svg.appendChild(svgEl('circle', {
      cx: CX, cy: CY, r: 112,
      fill: 'none',
      stroke: 'rgba(226, 190, 98, 0.24)',
      'stroke-width': '1'
    }));

    // 72 crisp degree tick marks around outer bezel
    var ticksGroup = svgEl('g', { 'class': 'v4-wheel-ticks', 'aria-hidden': 'true' });
    for (var t = 0; t < 72; t++) {
      var deg = t * 5;
      var isMajor = (t % 6 === 0);
      var p1 = polar(CX, CY, isMajor ? 188 : 193, deg);
      var p2 = polar(CX, CY, 198, deg);
      ticksGroup.appendChild(svgEl('line', {
        x1: p1.x, y1: p1.y, x2: p2.x, y2: p2.y,
        stroke: isMajor ? 'rgba(246, 220, 136, 0.6)' : 'rgba(226, 190, 98, 0.22)',
        'stroke-width': isMajor ? '1.3' : '0.8'
      }));
    }
    svg.appendChild(ticksGroup);

    // Rotating constellation & sacred geometry ring (rotates on scroll / subtle drift)
    var constellationGroup = svgEl('g', {
      'class': 'v4-wheel-constellation',
      'aria-hidden': 'true'
    });
    constellationGroup.appendChild(svgEl('circle', {
      cx: CX, cy: CY, r: 152,
      fill: 'none',
      stroke: 'rgba(226, 190, 98, 0.16)',
      'stroke-width': '0.9'
    }));

    // 12 radial spokes + trine hexagram geometry
    for (var s = 0; s < 12; s++) {
      var angle = s * 30;
      var innerP = polar(CX, CY, 92, angle);
      var outerP = polar(CX, CY, 184, angle);
      constellationGroup.appendChild(svgEl('line', {
        x1: innerP.x, y1: innerP.y, x2: outerP.x, y2: outerP.y,
        stroke: 'rgba(226, 190, 98, 0.1)',
        'stroke-width': '0.8'
      }));

      // Constellation star dot at offset mid-ring
      var starP = polar(CX, CY, (s % 2 === 0) ? 124 : 118, angle + 15);
      constellationGroup.appendChild(svgEl('circle', {
        cx: starP.x, cy: starP.y,
        r: (s % 3 === 0) ? '1.8' : '1.1',
        fill: (s % 3 === 0) ? '#fff0b8' : 'rgba(201, 189, 223, 0.65)'
      }));
    }

    // Subtle 4-triangle sacred star polygon inside inner orbit
    for (var tri = 0; tri < 4; tri++) {
      var a1 = polar(CX, CY, 112, tri * 30);
      var a2 = polar(CX, CY, 112, tri * 30 + 120);
      var a3 = polar(CX, CY, 112, tri * 30 + 240);
      constellationGroup.appendChild(svgEl('polygon', {
        points: a1.x + ',' + a1.y + ' ' + a2.x + ',' + a2.y + ' ' + a3.x + ',' + a3.y,
        fill: 'none',
        stroke: 'rgba(226, 190, 98, 0.11)',
        'stroke-width': '0.75'
      }));
    }
    svg.appendChild(constellationGroup);
    state.constellationGroup = constellationGroup;

    // Active Sun-Sign Pointer Needle (points upward at 0deg by default, rotates via CSS transform)
    var pointerGroup = svgEl('g', {
      'class': 'v4-wheel-pointer',
      'aria-hidden': 'true'
    });
    pointerGroup.appendChild(svgEl('line', {
      x1: CX, y1: CY - 84, x2: CX, y2: CY - 122,
      stroke: 'url(#v4-gold-grad)',
      'stroke-width': '1.8',
      'stroke-linecap': 'round'
    }));
    pointerGroup.appendChild(svgEl('polygon', {
      points: CX + ',' + (CY - 125) + ' ' + (CX - 5) + ',' + (CY - 115) + ' ' + (CX + 5) + ',' + (CY - 115),
      fill: '#fff0b8'
    }));
    pointerGroup.appendChild(svgEl('circle', {
      cx: CX, cy: CY - 84, r: '3',
      fill: '#e2be62'
    }));
    svg.appendChild(pointerGroup);
    state.pointerGroup = pointerGroup;

    // 12 Interactive Zodiac Nodes
    var nodesGroup = svgEl('g', { 'class': 'v4-wheel-nodes' });
    state.nodes = [];

    SIGNS.forEach(function (sign, idx) {
      var pos = polar(CX, CY, 152, idx * 30);
      var node = svgEl('g', {
        'class': 'v4-znode',
        'role': 'button',
        'tabindex': '0',
        'data-sign-index': idx,
        'aria-label': sign.full + ' (' + sign.range + ')'
      });

      // Invisible comfortable hit area
      node.appendChild(svgEl('circle', {
        'class': 'v4-znode-hit',
        cx: pos.x, cy: pos.y, r: '27',
        fill: 'transparent'
      }));

      // Outer halo ring (visible when active or sun-sign)
      node.appendChild(svgEl('circle', {
        'class': 'v4-znode-halo',
        cx: pos.x, cy: pos.y, r: '25',
        fill: 'none',
        stroke: 'rgba(226, 190, 98, 0.55)',
        'stroke-width': '1'
      }));

      // Medallion disc
      node.appendChild(svgEl('circle', {
        'class': 'v4-znode-disc',
        cx: pos.x, cy: pos.y, r: '21.5',
        fill: '#0d0920',
        stroke: 'rgba(226, 190, 98, 0.36)',
        'stroke-width': '1.1'
      }));

      // Sun-sign tiny indicator dot on outer edge of medallion
      if (idx === state.sunIndex) {
        var dotPos = polar(CX, CY, 179, idx * 30);
        node.appendChild(svgEl('circle', {
          'class': 'v4-znode-sundot',
          cx: dotPos.x, cy: dotPos.y, r: '3.2',
          fill: '#fff0b8'
        }));
      }

      // Glyph symbol
      var glyphText = svgEl('text', {
        'class': 'v4-znode-glyph',
        x: pos.x,
        y: pos.y - 2,
        'text-anchor': 'middle',
        'dominant-baseline': 'central'
      });
      glyphText.textContent = sign.glyph;
      node.appendChild(glyphText);

      // Thai sign name
      var nameText = svgEl('text', {
        'class': 'v4-znode-name',
        x: pos.x,
        y: pos.y + 12,
        'text-anchor': 'middle',
        'dominant-baseline': 'central'
      });
      nameText.textContent = sign.name;
      node.appendChild(nameText);

      // Events
      node.addEventListener('click', function () {
        selectSign(idx);
      });
      node.addEventListener('mouseenter', function () {
        if (!isSeniorMode()) selectSign(idx);
      });
      node.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectSign(idx);
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          var nextIdx = (idx + 1) % 12;
          selectSign(nextIdx);
          if (state.nodes[nextIdx]) state.nodes[nextIdx].focus();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          var prevIdx = (idx + 11) % 12;
          selectSign(prevIdx);
          if (state.nodes[prevIdx]) state.nodes[prevIdx].focus();
        }
      });

      nodesGroup.appendChild(node);
      state.nodes.push(node);
    });
    svg.appendChild(nodesGroup);

    // Center Astrolabe Core Readout
    var coreGroup = svgEl('g', { 'class': 'v4-wheel-core' });
    coreGroup.appendChild(svgEl('circle', {
      cx: CX, cy: CY, r: '82',
      fill: 'url(#v4-core-grad)',
      stroke: 'url(#v4-gold-grad)',
      'stroke-width': '1.25'
    }));
    coreGroup.appendChild(svgEl('circle', {
      cx: CX, cy: CY, r: '74',
      fill: 'none',
      stroke: 'rgba(226, 190, 98, 0.2)',
      'stroke-width': '0.8',
      'stroke-dasharray': '2 4'
    }));

    var kicker = svgEl('text', {
      'class': 'v4-core-kicker',
      x: CX, y: CY - 34,
      'text-anchor': 'middle'
    });
    coreGroup.appendChild(kicker);
    state.centerKicker = kicker;

    var cGlyph = svgEl('text', {
      'class': 'v4-core-glyph',
      x: CX, y: CY - 4,
      'text-anchor': 'middle',
      'dominant-baseline': 'central'
    });
    coreGroup.appendChild(cGlyph);
    state.centerGlyph = cGlyph;

    var cTitle = svgEl('text', {
      'class': 'v4-core-title',
      x: CX, y: CY + 27,
      'text-anchor': 'middle'
    });
    coreGroup.appendChild(cTitle);
    state.centerTitle = cTitle;

    var cSub = svgEl('text', {
      'class': 'v4-core-sub',
      x: CX, y: CY + 46,
      'text-anchor': 'middle'
    });
    coreGroup.appendChild(cSub);
    state.centerSub = cSub;

    svg.appendChild(coreGroup);
    return svg;
  }

  function shortestAngleDelta(fromDeg, toDeg) {
    var diff = ((toDeg - fromDeg) % 360 + 540) % 360 - 180;
    return diff;
  }

  function selectSign(index) {
    var idx = ((index % 12) + 12) % 12;
    state.activeIndex = idx;
    var sign = SIGNS[idx];
    var isSunToday = (idx === state.sunIndex);

    // Update node states
    for (var i = 0; i < state.nodes.length; i++) {
      var node = state.nodes[i];
      var active = (i === idx);
      var sun = (i === state.sunIndex);
      node.classList.toggle('is-active', active);
      node.classList.toggle('is-sun', sun);
      node.setAttribute('aria-pressed', active ? 'true' : 'false');
    }

    // Rotate pointer along shortest arc
    if (state.pointerGroup) {
      var target = idx * 30;
      state.currentAngle += shortestAngleDelta(state.currentAngle, target);
      state.pointerGroup.style.transform = 'rotate(' + state.currentAngle + 'deg)';
    }

    // Update center astrolabe readout
    if (state.centerKicker) {
      state.centerKicker.textContent = isSunToday ? '✦ ราศีประจำวันนี้ ✦' : '✦ สำรวจจักรราศี ✦';
    }
    if (state.centerGlyph) state.centerGlyph.textContent = sign.glyph;
    if (state.centerTitle) state.centerTitle.textContent = sign.full;
    if (state.centerSub) state.centerSub.textContent = sign.element + ' · ' + sign.planet;

    // Update cosmic whisper readout below the wheel
    if (state.whisperSign) {
      state.whisperSign.textContent = sign.glyph + ' ' + sign.full + (isSunToday ? ' · ดาวประจำวันนี้' : '');
    }
    if (state.whisperMeta) {
      state.whisperMeta.textContent = sign.range + ' · ' + sign.element + ' · ' + sign.planet;
    }
    if (state.whisperText) {
      state.whisperText.textContent = '“' + sign.whisper + '”';
    }
    if (state.resetBtn) {
      state.resetBtn.hidden = isSunToday;
    }
  }

  function initScrollRotation() {
    if (typeof window === 'undefined') return;
    var ticking = false;

    function update() {
      ticking = false;
      if (!state.constellationGroup) return;
      if (prefersReducedMotion() || isSeniorMode()) {
        state.constellationGroup.style.transform = '';
        return;
      }
      var y = window.scrollY || window.pageYOffset || 0;
      var deg = Math.round((y * 0.06) * 100) / 100;
      state.constellationGroup.style.transform = 'rotate(' + deg + 'deg)';
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        if (window.requestAnimationFrame) {
          window.requestAnimationFrame(update);
        } else {
          setTimeout(update, 16);
        }
      }
    }, { passive: true });
  }

  function mount() {
    if (state.mounted || typeof document === 'undefined') return;
    var header = document.querySelector('header.brand-slim');
    if (!header) return;

    state.mounted = true;
    state.sunIndex = getCurrentSunSignIndex(new Date());
    state.activeIndex = state.sunIndex;

    // Wrap existing editorial nodes cleanly inside .v4-hero-editorial
    // without cloning or breaking any existing attributes/handlers
    var editorial = document.createElement('div');
    editorial.className = 'v4-hero-editorial';

    var children = Array.prototype.slice.call(header.children);
    children.forEach(function (child) {
      if (!child.classList.contains('sv3-orbit')) {
        editorial.appendChild(child);
      }
    });
    header.appendChild(editorial);

    // Build right-column Celestial Observatory stage
    var observatory = document.createElement('div');
    observatory.className = 'v4-hero-observatory';

    var wheelStage = document.createElement('div');
    wheelStage.className = 'v4-wheel-stage';
    wheelStage.appendChild(buildAstrolabeSvg());
    observatory.appendChild(wheelStage);

    // Live Cosmic Whisper readout below the wheel
    var whisperBox = document.createElement('div');
    whisperBox.className = 'v4-whisper-box';
    whisperBox.setAttribute('aria-live', 'polite');

    var whisperHead = document.createElement('div');
    whisperHead.className = 'v4-whisper-head';

    var whisperSign = document.createElement('span');
    whisperSign.className = 'v4-whisper-sign';
    state.whisperSign = whisperSign;

    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'v4-whisper-reset';
    resetBtn.textContent = 'กลับสู่วันนี้';
    resetBtn.hidden = true;
    resetBtn.addEventListener('click', function () {
      selectSign(state.sunIndex);
    });
    state.resetBtn = resetBtn;

    whisperHead.appendChild(whisperSign);
    whisperHead.appendChild(resetBtn);

    var whisperMeta = document.createElement('div');
    whisperMeta.className = 'v4-whisper-meta';
    state.whisperMeta = whisperMeta;

    var whisperText = document.createElement('p');
    whisperText.className = 'v4-whisper-text';
    state.whisperText = whisperText;

    var whisperHint = document.createElement('div');
    whisperHint.className = 'v4-whisper-hint';
    whisperHint.textContent = 'แตะหรือชี้ราศีบนวงแหวนเพื่ออ่านเสียงกระซิบแห่งดวงดาว';

    whisperBox.appendChild(whisperHead);
    whisperBox.appendChild(whisperMeta);
    whisperBox.appendChild(whisperText);
    whisperBox.appendChild(whisperHint);
    observatory.appendChild(whisperBox);

    header.appendChild(observatory);
    header.classList.add('v4-hero-split');

    selectSign(state.sunIndex);
    initScrollRotation();
  }

  if (typeof window !== 'undefined') {
    window.V4ZodiacWheel = {
      mount: mount,
      selectSign: selectSign,
      getCurrentSunSignIndex: getCurrentSunSignIndex,
      SIGNS: SIGNS
    };
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mount);
    } else {
      mount();
    }
  }
})();
