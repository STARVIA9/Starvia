/*! STARVIA V4.1 — Pure Code-Drawn Inline SVG Engine (Zero external images) */
(function (root) {
  'use strict';

  var _uidSeq = 0;
  function uid(prefix) {
    _uidSeq += 1;
    return (prefix || 'sv') + '-' + _uidSeq;
  }

  function esc(val) {
    if (val === null || val === undefined) return '';
    return String(val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function num(v, fallback) {
    var n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function obj(arg) {
    return arg && typeof arg === 'object' ? arg : {};
  }

  function polar(cx, cy, r, deg) {
    var rad = ((deg - 90) * Math.PI) / 180;
    return {
      x: +(cx + r * Math.cos(rad)).toFixed(1),
      y: +(cy + r * Math.sin(rad)).toFixed(1)
    };
  }

  function arcPath(cx, cy, r, startDeg, endDeg) {
    var s = polar(cx, cy, r, startDeg);
    var e = polar(cx, cy, r, endDeg);
    var sweep = endDeg - startDeg;
    if (Math.abs(sweep) >= 359.9) {
      var mid = polar(cx, cy, r, startDeg + 180);
      return (
        'M ' + s.x + ' ' + s.y +
        ' A ' + r + ' ' + r + ' 0 1 1 ' + mid.x + ' ' + mid.y +
        ' A ' + r + ' ' + r + ' 0 1 1 ' + e.x + ' ' + e.y
      );
    }
    var largeArc = Math.abs(sweep) > 180 ? 1 : 0;
    var dir = sweep >= 0 ? 1 : 0;
    return 'M ' + s.x + ' ' + s.y + ' A ' + r + ' ' + r + ' 0 ' + largeArc + ' ' + dir + ' ' + e.x + ' ' + e.y;
  }

  var COLOR_MAP = {
    'ทอง': '#d4af37',
    'เหลือง': '#f6dc88',
    'ส้ม': '#fb923c',
    'แดง': '#f87171',
    'ชมพู': '#f472b6',
    'ม่วง': '#8b5cf6',
    'น้ำเงิน': '#3b82f6',
    'ฟ้า': '#38bdf8',
    'เขียว': '#34d399',
    'มรกต': '#34d399',
    'ขาว': '#f8fafc',
    'ครีม': '#fef3c7',
    'เทา': '#94a3b8',
    'ดำ': '#334155',
    'น้ำตาล': '#b45309'
  };

  function resolveColor(input, fallback) {
    var fb = fallback || '#d4af37';
    if (!input) return fb;
    var raw = typeof input === 'object' ? (input.hex || input.color || input.name || '') : String(input);
    raw = raw.trim();
    if (!raw) return fb;
    if (/^#[0-9a-fA-F]{3,8}$/.test(raw)) return raw;
    if (/^rgba?\(\s*\d+\s*,\s*\d+\s*,\s*\d+(?:\s*,\s*[\d.]+)?\s*\)$/i.test(raw)) return raw;
    var keys = Object.keys(COLOR_MAP);
    for (var i = 0; i < keys.length; i += 1) {
      if (raw.indexOf(keys[i]) !== -1) return COLOR_MAP[keys[i]];
    }
    return fb;
  }

  function colorLabel(input, fallback) {
    if (!input) return fallback || 'ทอง';
    if (typeof input === 'object') return esc(input.name || input.label || fallback || 'สีมงคล');
    return esc(String(input));
  }

  var ELEMENT_META = {
    fire: { key: 'fire', th: 'ไฟ', color: '#fb923c', icon: '▲' },
    earth: { key: 'earth', th: 'ดิน', color: '#34d399', icon: '▼' },
    air: { key: 'air', th: 'ลม', color: '#8b5cf6', icon: '◆' },
    water: { key: 'water', th: 'น้ำ', color: '#38bdf8', icon: '●' },
    gold: { key: 'gold', th: 'ทอง', color: '#d4af37', icon: '✦' },
    wood: { key: 'wood', th: 'ไม้', color: '#34d399', icon: '❖' }
  };

  function resolveElement(el) {
    var s = String(el || '').trim().toLowerCase();
    if (s.indexOf('ไฟ') !== -1 || s.indexOf('fire') !== -1) return ELEMENT_META.fire;
    if (s.indexOf('ดิน') !== -1 || s.indexOf('earth') !== -1) return ELEMENT_META.earth;
    if (s.indexOf('ลม') !== -1 || s.indexOf('air') !== -1 || s.indexOf('wind') !== -1) return ELEMENT_META.air;
    if (s.indexOf('น้ำ') !== -1 || s.indexOf('water') !== -1) return ELEMENT_META.water;
    if (s.indexOf('ไม้') !== -1 || s.indexOf('wood') !== -1) return ELEMENT_META.wood;
    if (s.indexOf('ทอง') !== -1 || s.indexOf('gold') !== -1 || s.indexOf('metal') !== -1) return ELEMENT_META.gold;
    return { key: 'gold', th: el ? String(el) : 'ไฟ', color: '#d4af37', icon: '✦' };
  }

  var DIRECTION_ANGLES = [
    { match: ['ตะวันออกเฉียงเหนือ', 'อีสาน', 'ne'], deg: 45, short: 'ตอ.น' },
    { match: ['ตะวันออกเฉียงใต้', 'se'], deg: 135, short: 'ตอ.ต' },
    { match: ['ตะวันตกเฉียงใต้', 'sw'], deg: 225, short: 'ตต.ต' },
    { match: ['ตะวันตกเฉียงเหนือ', 'nw'], deg: 315, short: 'ตต.น' },
    { match: ['ตะวันออก', 'east', 'e'], deg: 90, short: 'ตอ' },
    { match: ['ตะวันตก', 'west', 'w'], deg: 270, short: 'ตต' },
    { match: ['เหนือ', 'north', 'n'], deg: 0, short: 'น' },
    { match: ['ใต้', 'south', 's'], deg: 180, short: 'ต' }
  ];

  function resolveDirectionDeg(dir) {
    var s = String(dir || '').trim().toLowerCase();
    for (var i = 0; i < DIRECTION_ANGLES.length; i += 1) {
      var entry = DIRECTION_ANGLES[i];
      for (var j = 0; j < entry.match.length; j += 1) {
        if (s === entry.match[j] || s.indexOf(entry.match[j]) !== -1) {
          return entry.deg;
        }
      }
    }
    return 45;
  }

  var ZODIAC_GLYPHS = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
  var ZODIAC_TH = ['เมษ', 'พฤษภ', 'เมถุน', 'กรกฎ', 'สิงห์', 'กันย์', 'ตุล', 'พิจิก', 'ธนู', 'มังกร', 'กุมภ์', 'มีน'];

  function resolveZodiacIdx(val, fallback) {
    if (typeof val === 'number' && Number.isFinite(val)) {
      return ((Math.round(val) % 12) + 12) % 12;
    }
    var s = String(val || '').trim();
    if (!s) return fallback;
    if (/^\d+$/.test(s)) return ((parseInt(s, 10) % 12) + 12) % 12;
    for (var i = 0; i < ZODIAC_TH.length; i += 1) {
      if (s.indexOf(ZODIAC_TH[i]) !== -1) return i;
    }
    return fallback;
  }

  function svgShell(w, h, modClass, ariaLabel, body) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" ' +
      'class="sv-svg sv-svg--' + esc(modClass) + '" role="img" aria-label="' + esc(ariaLabel) + '">' +
      body +
      '</svg>'
    );
  }

  function smoothPath(pts) {
    if (!pts.length) return '';
    if (pts.length === 1) return 'M ' + pts[0].x + ' ' + pts[0].y;
    var d = 'M ' + pts[0].x + ' ' + pts[0].y;
    for (var i = 0; i < pts.length - 1; i += 1) {
      var p0 = pts[i === 0 ? 0 : i - 1];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[i + 2 < pts.length ? i + 2 : pts.length - 1];
      var cp1x = +(p1.x + (p2.x - p0.x) / 6).toFixed(1);
      var cp1y = +(p1.y + (p2.y - p0.y) / 6).toFixed(1);
      var cp2x = +(p2.x - (p3.x - p1.x) / 6).toFixed(1);
      var cp2y = +(p2.y - (p3.y - p1.y) / 6).toFixed(1);
      d += ' C ' + cp1x + ' ' + cp1y + ', ' + cp2x + ' ' + cp2y + ', ' + p2.x + ' ' + p2.y;
    }
    return d;
  }

  function hashStr(str) {
    var s = String(str || 'starvia');
    var h = 2166136261;
    for (var i = 0; i < s.length; i += 1) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function hitAttrs(extraClass, tipText) {
    var safeTip = esc(tipText);
    var cls = extraClass ? (extraClass + ' sv-hit') : 'sv-hit';
    return (
      ' class="' + cls + '"' +
      ' tabindex="0"' +
      ' role="button"' +
      ' aria-label="' + safeTip + '"' +
      ' data-sv-tip="' + safeTip + '"'
    );
  }

  function interpCurveY(coords, targetX, fallbackY) {
    if (!Array.isArray(coords) || !coords.length) return fallbackY;
    if (targetX <= coords[0].x) return coords[0].y;
    var last = coords[coords.length - 1];
    if (targetX >= last.x) return last.y;
    for (var i = 0; i < coords.length - 1; i += 1) {
      var a = coords[i];
      var b = coords[i + 1];
      if (targetX >= a.x && targetX <= b.x) {
        var span = b.x - a.x;
        if (span <= 0.001) return a.y;
        var t = (targetX - a.x) / span;
        return +(a.y + (b.y - a.y) * t).toFixed(1);
      }
    }
    return fallbackY;
  }

  // =========================================================================
  // MODE 0 (10 methods)
  // =========================================================================

  function natalAstrolabe(opts) {
    var o = obj(opts);
    var symbol = esc(o.planetSymbol || '☉');
    var pColor = resolveColor(o.planetColor, '#d4af37');
    var el = resolveElement(o.element || 'ไฟ');
    var rasiIdx = resolveZodiacIdx(o.rasiIdx, 0);
    var hasTime = o.hasTime !== false && o.lagnaIdx !== undefined && o.lagnaIdx !== null;
    var lagnaIdx = hasTime ? resolveZodiacIdx(o.lagnaIdx, (rasiIdx + 4) % 12) : null;

    var gBg = uid('na-bg');
    var gGlow = uid('na-glow');
    var cx = 160;
    var cy = 114;

    var ticks = '';
    for (var t = 0; t < 36; t += 1) {
      var p1 = polar(cx, cy, 98, t * 10);
      var p2 = polar(cx, cy, t % 3 === 0 ? 91 : 95, t * 10);
      ticks += '<line x1="' + p1.x + '" y1="' + p1.y + '" x2="' + p2.x + '" y2="' + p2.y + '" class="sv-ring" stroke-opacity="' + (t % 3 === 0 ? '0.55' : '0.25') + '" stroke-width="1"/>';
    }

    var nodes = '';
    for (var i = 0; i < 12; i += 1) {
      var deg = i * 30;
      var pt = polar(cx, cy, 78, deg);
      var isRasi = i === rasiIdx;
      var isLagna = hasTime && i === lagnaIdx;
      var r = isRasi || isLagna ? 12.5 : 8.5;
      var nodeCls = isRasi ? 'sv-node sv-node--gold' : (isLagna ? 'sv-node sv-node--emerald' : 'sv-node');
      nodes += '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="' + r + '" class="' + nodeCls + '" stroke-width="' + (isRasi || isLagna ? '1.8' : '1') + '"/>';
      nodes += '<text x="' + pt.x + '" y="' + (pt.y + 3.5) + '" text-anchor="middle" font-size="' + (isRasi || isLagna ? '11' : '9.5') + '" class="' + (isRasi || isLagna ? 'sv-txt-strong' : 'sv-txt-muted') + '">' + ZODIAC_GLYPHS[i] + '</text>';
    }

    var aspectLine = '';
    var subLabel = 'ราศี' + ZODIAC_TH[rasiIdx] + ' · ธาตุ' + el.th;
    if (hasTime) {
      var diff = Math.abs(rasiIdx - lagnaIdx);
      if (diff > 6) diff = 12 - diff;
      var ang = diff * 30;
      var aspectName = ang === 0 ? 'กุมลัคน์' : ang === 60 ? 'โยคเสริม' : ang === 90 ? 'มุมท้าทาย' : ang === 120 ? 'ไตรมุมเสริม' : ang === 180 ? 'เล็งสมดุล' : 'มุมสัมพันธ์';
      var pr = polar(cx, cy, 78, rasiIdx * 30);
      var pl = polar(cx, cy, 78, lagnaIdx * 30);
      if (rasiIdx !== lagnaIdx) {
        aspectLine = '<line x1="' + pr.x + '" y1="' + pr.y + '" x2="' + pl.x + '" y2="' + pl.y + '" stroke="#34d399" stroke-width="1.8" stroke-dasharray="4 3" class="sv-accent-emerald"/>';
      }
      subLabel = ang + '° ' + aspectName + ' · ลัคนา' + ZODIAC_TH[lagnaIdx];
    }

    var body =
      '<defs>' +
        '<radialGradient id="' + gBg + '" cx="50%" cy="46%" r="55%"><stop offset="0%" stop-color="#1e1545"/><stop offset="100%" stop-color="#0a0e22"/></radialGradient>' +
        '<radialGradient id="' + gGlow + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="' + pColor + '" stop-opacity="0.38"/><stop offset="100%" stop-color="' + pColor + '" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<rect x="4" y="4" width="312" height="232" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="98" fill="none" stroke="rgba(212,175,55,0.28)" stroke-dasharray="3 4" class="sv-ring"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="56" fill="url(#' + gGlow + ')" stroke="rgba(139,92,246,0.42)" stroke-width="1.2" class="sv-ring"/>' +
      ticks + aspectLine + nodes +
      '<circle cx="' + cx + '" cy="' + cy + '" r="29" fill="rgba(13,18,38,0.88)" stroke="' + pColor + '" stroke-width="2" class="sv-center-orb sv-anim-pulse"/>' +
      '<text x="' + cx + '" y="' + (cy + 5) + '" text-anchor="middle" font-size="23" class="sv-txt-strong">' + symbol + '</text>' +
      '<text x="' + cx + '" y="' + (cy + 20) + '" text-anchor="middle" font-size="8.5" class="sv-txt-muted">ธาตุ' + esc(el.th) + '</text>' +
      '<rect x="44" y="206" width="232" height="22" rx="11" fill="rgba(255,255,255,0.06)" stroke="rgba(212,175,55,0.35)" class="sv-pill"/>' +
      '<text x="' + cx + '" y="220.5" text-anchor="middle" font-size="10.5" font-weight="600" class="sv-txt">' + esc(subLabel) + '</text>';

    return svgShell(320, 240, 'astrolabe', 'แผนภูมิจักราศีกำเนิด ' + subLabel, body);
  }

  function dailyCompass(opts) {
    var o = obj(opts);
    var birth = resolveElement(o.birthEl || 'ไฟ');
    var today = resolveElement(o.todayEl || 'ทอง');
    var score = clamp(Math.round(num(o.score, 84)), 0, 100);
    var rawDomains = Array.isArray(o.topDomains) && o.topDomains.length
      ? o.topDomains
      : [{ label: 'การงาน', score: 88 }, { label: 'การเงิน', score: 82 }];

    var d1 = typeof rawDomains[0] === 'object'
      ? esc(rawDomains[0].label || rawDomains[0].name || 'การงาน') + ' ' + Math.round(num(rawDomains[0].score, 88)) + '%'
      : esc(rawDomains[0]);
    var d2 = rawDomains[1]
      ? (typeof rawDomains[1] === 'object'
          ? esc(rawDomains[1].label || rawDomains[1].name || 'การเงิน') + ' ' + Math.round(num(rawDomains[1].score, 82)) + '%'
          : esc(rawDomains[1]))
      : 'ภาพรวม ' + score + '%';

    var gArc = uid('dc-arc');
    var gBg = uid('dc-bg');
    var cx = 160;
    var cy = 128;
    var r = 98;
    var endDeg = -90 + (score / 100) * 180;
    var tip = polar(cx, cy, r, endDeg);

    var body =
      '<defs>' +
        '<linearGradient id="' + gBg + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#141033"/><stop offset="100%" stop-color="#090d1f"/></linearGradient>' +
        '<linearGradient id="' + gArc + '" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="' + birth.color + '"/><stop offset="55%" stop-color="#d4af37"/><stop offset="100%" stop-color="' + today.color + '"/></linearGradient>' +
      '</defs>' +
      '<rect x="4" y="4" width="312" height="182" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<path d="' + arcPath(cx, cy, r, -90, 90) + '" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="14" stroke-linecap="round" class="sv-track"/>' +
      '<path d="' + arcPath(cx, cy, r, -90, endDeg) + '" fill="none" stroke="url(#' + gArc + ')" stroke-width="14" stroke-linecap="round" class="sv-accent-gold"/>' +
      '<circle cx="' + tip.x + '" cy="' + tip.y + '" r="7" fill="#fff0b8" stroke="#0d1226" stroke-width="2" class="sv-dot-active"/>' +
      '<circle cx="88" cy="110" r="24" fill="rgba(255,255,255,0.05)" stroke="' + birth.color + '" stroke-width="1.8" class="sv-node"/>' +
      '<text x="88" y="106" text-anchor="middle" font-size="11.5" font-weight="700" class="sv-txt-strong">' + esc(birth.th) + '</text>' +
      '<text x="88" y="121" text-anchor="middle" font-size="8.5" class="sv-txt-muted">ธาตุเกิด</text>' +
      '<circle cx="232" cy="110" r="24" fill="rgba(255,255,255,0.05)" stroke="' + today.color + '" stroke-width="1.8" class="sv-node"/>' +
      '<text x="232" y="106" text-anchor="middle" font-size="11.5" font-weight="700" class="sv-txt-strong">' + esc(today.th) + '</text>' +
      '<text x="232" y="121" text-anchor="middle" font-size="8.5" class="sv-txt-muted">ธาตุวันนี้</text>' +
      '<text x="' + cx + '" y="88" text-anchor="middle" font-size="27" font-weight="700" class="sv-txt-num">' + score + '%</text>' +
      '<text x="' + cx + '" y="106" text-anchor="middle" font-size="9.5" class="sv-txt-muted">พลังสมพงษ์วันนี้</text>' +
      '<rect x="28" y="150" width="126" height="24" rx="12" fill="rgba(52,211,153,0.12)" stroke="rgba(52,211,153,0.45)" class="sv-pill"/>' +
      '<text x="91" y="165.5" text-anchor="middle" font-size="10.5" font-weight="600" class="sv-txt">' + d1 + '</text>' +
      '<rect x="166" y="150" width="126" height="24" rx="12" fill="rgba(212,175,55,0.12)" stroke="rgba(212,175,55,0.45)" class="sv-pill"/>' +
      '<text x="229" y="165.5" text-anchor="middle" font-size="10.5" font-weight="600" class="sv-txt">' + d2 + '</text>';

    return svgShell(320, 190, 'daily-compass', 'เข็มทิศพลังประจำวัน ' + score + '%', body);
  }

  function enhancerCompass(opts) {
    var o = obj(opts);
    var dirStr = o.direction || 'ตะวันออกเฉียงเหนือ';
    var deg = resolveDirectionDeg(dirStr);
    var c1 = resolveColor(o.color1, '#34d399');
    var c2 = resolveColor(o.color2, '#d4af37');
    var c1Txt = colorLabel(o.color1, 'สีเสริม 1');
    var c2Txt = colorLabel(o.color2, 'สีเสริม 2');
    var locked = Boolean(o.locked);
    var nums = Array.isArray(o.numbers) && o.numbers.length ? o.numbers.slice(0, 3) : [4, 7, 9];

    var gBg = uid('ec-bg');
    var cx = 112;
    var cy = 104;
    var dirLabels = ['น', 'ตอ.น', 'ตอ', 'ตอ.ต', 'ต', 'ตต.ต', 'ตต', 'ตต.น'];
    var lblSvg = '';
    for (var i = 0; i < 8; i += 1) {
      var pt = polar(cx, cy, 80, i * 45);
      var active = i * 45 === deg;
      lblSvg += '<text x="' + pt.x + '" y="' + (pt.y + 3.5) + '" text-anchor="middle" font-size="' + (active ? '10.5' : '9') + '" font-weight="' + (active ? '700' : '500') + '" class="' + (active ? 'sv-txt-strong' : 'sv-txt-muted') + '">' + dirLabels[i] + '</text>';
    }
    var tip = polar(cx, cy, 62, deg);
    var tail = polar(cx, cy, 20, deg + 180);

    var numChips = '';
    for (var n = 0; n < nums.length; n += 1) {
      var nx = 214 + n * 26;
      var txt = locked ? '••' : esc(nums[n]);
      numChips += '<circle cx="' + nx + '" cy="156" r="11" fill="rgba(212,175,55,0.16)" stroke="#d4af37" stroke-width="1.2" class="sv-node sv-node--gold"/>';
      numChips += '<text x="' + nx + '" y="160" text-anchor="middle" font-size="10" font-weight="700" class="sv-txt-num">' + txt + '</text>';
    }

    var body =
      '<defs><radialGradient id="' + gBg + '" cx="40%" cy="48%" r="65%"><stop offset="0%" stop-color="#1a1440"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<rect x="4" y="4" width="292" height="212" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="66" fill="none" stroke="rgba(212,175,55,0.3)" stroke-dasharray="2 3" class="sv-ring"/>' +
      '<polygon points="' + cx + ',48 ' + (cx + 12) + ',' + (cy - 12) + ' ' + (cx + 56) + ',' + cy + ' ' + (cx + 12) + ',' + (cy + 12) + ' ' + cx + ',160 ' + (cx - 12) + ',' + (cy + 12) + ' ' + (cx - 56) + ',' + cy + ' ' + (cx - 12) + ',' + (cy - 12) + '" fill="rgba(212,175,55,0.09)" stroke="rgba(212,175,55,0.42)" class="sv-ring"/>' +
      lblSvg +
      '<line x1="' + tail.x + '" y1="' + tail.y + '" x2="' + tip.x + '" y2="' + tip.y + '" stroke="#f6dc88" stroke-width="3.2" stroke-linecap="round" class="sv-accent-gold"/>' +
      '<circle cx="' + tip.x + '" cy="' + tip.y + '" r="5.5" fill="#fff0b8" class="sv-dot-active"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="6" fill="#d4af37" class="sv-dot-active"/>' +
      '<text x="210" y="46" font-size="10.5" class="sv-txt-muted">ทิศมงคล</text>' +
      '<text x="210" y="64" font-size="12" font-weight="700" class="sv-txt-strong">' + esc(dirStr) + '</text>' +
      '<text x="210" y="84" font-size="10.5" class="sv-txt-muted">สีออร่าประจำวัน</text>' +
      '<circle cx="220" cy="101" r="9" fill="' + c1 + '" stroke="#ffffff" stroke-width="1.4" class="sv-swatch"/>' +
      '<text x="235" y="104.5" font-size="10" class="sv-txt">' + c1Txt + '</text>' +
      '<circle cx="220" cy="122" r="9" fill="' + c2 + '" stroke="#ffffff" stroke-width="1.4" class="sv-swatch"/>' +
      '<text x="235" y="125.5" font-size="10" class="sv-txt">' + c2Txt + '</text>' +
      numChips +
      '<text x="240" y="184" text-anchor="middle" font-size="9" class="sv-txt-muted">' + (locked ? 'ปลดล็อกเพื่อดูเลขเด่น' : 'เลขเสริมพลัง') + '</text>';

    return svgShell(300, 220, 'enhancer-compass', 'เข็มทิศเสริมดวง ทิศ' + esc(dirStr), body);
  }

  function domainRadar(opts) {
    var o = obj(opts);
    var unlocked = o.unlocked !== false;
    var defaultList = [
      { label: 'โชคลาภ', score: 86 },
      { label: 'การเงิน', score: 78 },
      { label: 'สุขภาพ', score: 66 },
      { label: 'ความรัก', score: 84 },
      { label: 'การงาน', score: 90 },
      { label: 'บริวาร', score: 72 }
    ];

    var items = [];
    if (Array.isArray(o.domains) && o.domains.length >= 3) {
      for (var i = 0; i < o.domains.length; i += 1) {
        var d = o.domains[i];
        if (typeof d === 'object' && d !== null) {
          items.push({
            label: String(d.label || d.name || d.key || ('ด้าน ' + (i + 1))),
            score: clamp(Math.round(num(d.score !== undefined ? d.score : d.value, 75)), 10, 100),
            locked: d.locked !== undefined ? Boolean(d.locked) : (!unlocked && i >= 2)
          });
        } else {
          items.push({ label: String(d), score: 75, locked: !unlocked && i >= 2 });
        }
      }
    } else if (o.domains && typeof o.domains === 'object' && !Array.isArray(o.domains)) {
      var ks = Object.keys(o.domains);
      for (var k = 0; k < ks.length; k += 1) {
        items.push({
          label: ks[k],
          score: clamp(Math.round(num(o.domains[ks[k]], 75)), 10, 100),
          locked: !unlocked && k >= 2
        });
      }
      if (items.length < 3) items = defaultList;
    } else {
      items = defaultList.map(function (it, idx) {
        return { label: it.label, score: it.score, locked: !unlocked && idx >= 2 };
      });
    }

    var gBg = uid('dr-bg');
    var gPoly = uid('dr-poly');
    var cx = 160;
    var cy = 114;
    var maxR = 72;
    var n = items.length;
    var step = 360 / n;

    var web = '';
    var rings = [0.33, 0.66, 1];
    for (var rIdx = 0; rIdx < rings.length; rIdx += 1) {
      var ringPts = [];
      for (var a = 0; a < n; a += 1) {
        var rp = polar(cx, cy, maxR * rings[rIdx], a * step);
        ringPts.push(rp.x + ',' + rp.y);
      }
      web += '<polygon points="' + ringPts.join(' ') + '" fill="none" stroke="rgba(212,175,55,0.22)" stroke-dasharray="3 3" class="sv-grid"/>';
    }

    var polyPts = [];
    var axes = '';
    for (var idx = 0; idx < n; idx += 1) {
      var angle = idx * step;
      var outer = polar(cx, cy, maxR, angle);
      var lblPt = polar(cx, cy, maxR + 20, angle);
      var valPt = polar(cx, cy, maxR * (items[idx].score / 100), angle);
      polyPts.push(valPt.x + ',' + valPt.y);

      axes += '<line x1="' + cx + '" y1="' + cy + '" x2="' + outer.x + '" y2="' + outer.y + '" stroke="rgba(212,175,55,0.18)" class="sv-axis"/>';
      var tipDomain = items[idx].locked
        ? (items[idx].label + ': ปลดล็อกพรีเมียมเพื่อดูคะแนนเต็ม')
        : (items[idx].label + ': ' + items[idx].score + '%');
      axes += '<circle cx="' + valPt.x + '" cy="' + valPt.y + '" r="5" fill="' + (items[idx].locked ? '#8b5cf6' : '#f6dc88') + '"' + hitAttrs('sv-dot-active', tipDomain) + '/>';
      var anchor = Math.abs(lblPt.x - cx) < 12 ? 'middle' : (lblPt.x > cx ? 'start' : 'end');
      var lockSuffix = items[idx].locked ? ' 🔒' : (' ' + items[idx].score + '%');
      axes += '<text x="' + lblPt.x + '" y="' + (lblPt.y + 3.5) + '" text-anchor="' + anchor + '" font-size="10" font-weight="600" class="sv-txt">' + esc(items[idx].label) + lockSuffix + '</text>';
    }

    var body =
      '<defs>' +
        '<radialGradient id="' + gBg + '" cx="50%" cy="50%" r="60%"><stop offset="0%" stop-color="#19133c"/><stop offset="100%" stop-color="#090d1f"/></radialGradient>' +
        '<linearGradient id="' + gPoly + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#d4af37" stop-opacity="0.38"/><stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.28"/></linearGradient>' +
      '</defs>' +
      '<rect x="4" y="4" width="312" height="222" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      web +
      '<polygon points="' + polyPts.join(' ') + '" fill="url(#' + gPoly + ')" stroke="#d4af37" stroke-width="2" class="sv-accent-gold"/>' +
      axes;

    return svgShell(320, 230, 'domain-radar', 'เรดาร์คะแนนดวงชะตา ' + n + ' ด้าน', body);
  }

  function rahuEclipse(opts) {
    var o = obj(opts);
    var rahuSign = esc(o.rahuSign || 'กุมภ์');
    var ketuSign = esc(o.ketuSign || 'สิงห์');
    var symbol = esc(o.planetSymbol || '☉');
    var rawTrends = Array.isArray(o.trends) && o.trends.length
      ? o.trends
      : [
          { label: 'งาน', dir: 'up' },
          { label: 'เงิน', dir: 'flat' },
          { label: 'รัก', dir: 'up' },
          { label: 'สุขภาพ', dir: 'down' },
          { label: 'โชค', dir: 'up' }
        ];

    var gBg = uid('re-bg');
    var cx = 160;
    var cy = 96;
    var n1 = polar(cx, cy, 70, 305);
    var n2 = polar(cx, cy, 70, 125);

    var trendItems = '';
    var count = Math.min(5, rawTrends.length);
    var spacing = 58;
    var startX = cx - ((count - 1) * spacing) / 2;
    for (var i = 0; i < count; i += 1) {
      var tr = rawTrends[i];
      var lbl = typeof tr === 'object' ? (tr.label || tr.name || '') : String(tr);
      var dirRaw = typeof tr === 'object' ? String(tr.dir || tr.trend || 'up').toLowerCase() : 'up';
      var arrow = '▲';
      var cls = 'sv-accent-emerald';
      if (dirRaw === 'down' || dirRaw === '↓' || dirRaw === '-') {
        arrow = '▼';
        cls = 'sv-accent-rose';
      } else if (dirRaw === 'flat' || dirRaw === '→' || dirRaw === '=') {
        arrow = '◆';
        cls = 'sv-accent-gold';
      }
      var tx = startX + i * spacing;
      trendItems += '<rect x="' + (tx - 25) + '" y="182" width="50" height="24" rx="10" fill="rgba(255,255,255,0.05)" stroke="rgba(212,175,55,0.28)" class="sv-pill"/>';
      trendItems += '<text x="' + tx + '" y="197.5" text-anchor="middle" font-size="9.5" class="sv-txt">' + esc(lbl) + ' <tspan class="' + cls + '">' + arrow + '</tspan></text>';
    }

    var body =
      '<defs><radialGradient id="' + gBg + '" cx="50%" cy="44%" r="60%"><stop offset="0%" stop-color="#22123c"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<rect x="4" y="4" width="312" height="212" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="70" fill="none" stroke="rgba(212,175,55,0.28)" stroke-dasharray="4 4" class="sv-ring"/>' +
      '<line x1="' + n1.x + '" y1="' + n1.y + '" x2="' + n2.x + '" y2="' + n2.y + '" stroke="#f472b6" stroke-width="2" stroke-dasharray="5 3" class="sv-accent-rose"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="24" fill="#0d1226" stroke="#d4af37" stroke-width="1.8" class="sv-center-orb"/>' +
      '<circle cx="' + (cx + 6) + '" cy="' + (cy - 4) + '" r="17" fill="rgba(139,92,246,0.28)" class="sv-eclipse-shadow"/>' +
      '<text x="' + cx + '" y="' + (cy + 6) + '" text-anchor="middle" font-size="18" class="sv-txt-strong">' + symbol + '</text>' +
      '<rect x="' + (n1.x - 36) + '" y="' + (n1.y - 14) + '" width="72" height="26" rx="13" fill="#18103a" stroke="#d4af37" stroke-width="1.6" class="sv-pill"/>' +
      '<text x="' + n1.x + '" y="' + (n1.y + 3) + '" text-anchor="middle" font-size="10.5" font-weight="700" class="sv-txt-strong">☊ ราหู ' + rahuSign + '</text>' +
      '<rect x="' + (n2.x - 36) + '" y="' + (n2.y - 12) + '" width="72" height="26" rx="13" fill="#18103a" stroke="#8b5cf6" stroke-width="1.6" class="sv-pill"/>' +
      '<text x="' + n2.x + '" y="' + (n2.y + 5) + '" text-anchor="middle" font-size="10.5" font-weight="700" class="sv-txt">☋ เกตุ ' + ketuSign + '</text>' +
      trendItems;

    return svgShell(320, 220, 'rahu-eclipse', 'แกนราหู ' + rahuSign + ' และเกตุ ' + ketuSign, body);
  }

  function luckyConstellation(opts) {
    var o = obj(opts);
    var locked = Boolean(o.locked);
    var sacredTime = esc(o.sacredTime || '09:09 – 11:11 น.');
    var direction = esc(o.direction || 'ตะวันออก');
    var rawNums = Array.isArray(o.numbers)
      ? o.numbers
      : (typeof o.numbers === 'string' ? o.numbers.split(/[\s,]+/).filter(Boolean) : ['47', '83', '29']);
    if (!rawNums.length) rawNums = ['47', '83', '29'];
    var nums = rawNums.slice(0, 3);
    while (nums.length < 3) nums.push('•');

    var gBg = uid('lc-bg');
    var coords = [
      { x: 74, y: 82, r: 23 },
      { x: 160, y: 46, r: 27 },
      { x: 246, y: 82, r: 23 }
    ];

    var coins = '';
    for (var i = 0; i < 3; i += 1) {
      var c = coords[i];
      var disp = locked ? '🔒' : esc(nums[i]);
      coins += '<circle cx="' + c.x + '" cy="' + c.y + '" r="' + c.r + '" fill="rgba(212,175,55,0.16)" stroke="' + (i === 1 ? '#fff0b8' : '#d4af37') + '" stroke-width="2" class="sv-node sv-node--gold"/>';
      coins += '<text x="' + c.x + '" y="' + (c.y + 6) + '" text-anchor="middle" font-size="' + (locked ? '15' : (i === 1 ? '20' : '17')) + '" font-weight="700" class="sv-txt-num">' + disp + '</text>';
    }

    var body =
      '<defs><radialGradient id="' + gBg + '" cx="50%" cy="38%" r="65%"><stop offset="0%" stop-color="#1b1542"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<rect x="4" y="4" width="312" height="187" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<polyline points="74,82 160,46 246,82" fill="none" stroke="rgba(212,175,55,0.55)" stroke-dasharray="4 3" stroke-width="1.6" class="sv-accent-gold"/>' +
      coins +
      '<path d="M 42 142 Q 160 104 278 142" fill="none" stroke="#34d399" stroke-width="2.8" stroke-linecap="round" class="sv-accent-emerald"/>' +
      '<rect x="30" y="152" width="260" height="24" rx="12" fill="rgba(255,255,255,0.05)" stroke="rgba(52,211,153,0.4)" class="sv-pill"/>' +
      '<text x="160" y="167.5" text-anchor="middle" font-size="10" font-weight="600" class="sv-txt">ช่วงเวลาเด่น: ' + sacredTime + ' · ทิศ' + direction + '</text>';

    return svgShell(320, 195, 'lucky-constellation', 'กลุ่มดาวเลขมงคลและช่วงเวลาเด่น', body);
  }

  function lunarWave(opts) {
    var o = obj(opts);
    var daysInMonth = clamp(Math.round(num(o.daysInMonth, 30)), 28, 31);
    var todayDay = clamp(Math.round(num(o.todayDay, 14)), 1, daysInMonth);
    var cautionDays = Array.isArray(o.cautionDays) ? o.cautionDays : [5, 19, 26];
    var peakDays = Array.isArray(o.peakDays) ? o.peakDays : [8, 15, 22];

    var gBg = uid('lw-bg');
    var gArea = uid('lw-area');
    var x0 = 24;
    var x1 = 316;
    var span = x1 - x0;

    function xForDay(d) {
      return +(x0 + ((clamp(d, 1, daysInMonth) - 1) / Math.max(1, daysInMonth - 1)) * span).toFixed(1);
    }
    function yForDay(d) {
      var phase = ((d - 1) / daysInMonth) * Math.PI * 2;
      return +(78 - Math.sin(phase) * 28 - Math.cos(phase * 2) * 8).toFixed(1);
    }

    var wavePts = [];
    for (var d = 1; d <= daysInMonth; d += 2) {
      wavePts.push({ x: xForDay(d), y: yForDay(d) });
    }
    wavePts.push({ x: xForDay(daysInMonth), y: yForDay(daysInMonth) });
    var linePath = smoothPath(wavePts);
    var areaPath = linePath + ' L ' + x1 + ' 126 L ' + x0 + ' 126 Z';

    var todayX = xForDay(todayDay);
    var todayY = yForDay(todayDay);

    var markers = '';
    for (var p = 0; p < peakDays.length; p += 1) {
      var pd = num(peakDays[p], -1);
      if (pd >= 1 && pd <= daysInMonth) {
        markers += '<circle cx="' + xForDay(pd) + '" cy="' + yForDay(pd) + '" r="4.5" fill="#34d399" stroke="#0d1226" stroke-width="1.4" class="sv-accent-emerald"/>';
      }
    }
    for (var c = 0; c < cautionDays.length; c += 1) {
      var cd = num(cautionDays[c], -1);
      if (cd >= 1 && cd <= daysInMonth) {
        markers += '<circle cx="' + xForDay(cd) + '" cy="' + yForDay(cd) + '" r="4.5" fill="#f472b6" stroke="#0d1226" stroke-width="1.4" class="sv-accent-rose"/>';
      }
    }

    var phases = [
      { x: 54, label: 'ข้างขึ้น' },
      { x: 126, label: 'ครึ่งดวง' },
      { x: 214, label: 'จันทร์เพ็ญ' },
      { x: 286, label: 'ข้างแรม' }
    ];
    var phaseDots = '';
    for (var ph = 0; ph < phases.length; ph += 1) {
      phaseDots += '<circle cx="' + phases[ph].x + '" cy="138" r="6" fill="' + (ph === 2 ? '#fff0b8' : 'rgba(212,175,55,0.28)') + '" stroke="#d4af37" stroke-width="1.2" class="sv-node"/>';
      phaseDots += '<text x="' + phases[ph].x + '" y="156" text-anchor="middle" font-size="9" class="sv-txt-muted">' + phases[ph].label + '</text>';
    }

    var body =
      '<defs>' +
        '<linearGradient id="' + gBg + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#151038"/><stop offset="100%" stop-color="#090d1f"/></linearGradient>' +
        '<linearGradient id="' + gArea + '" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#d4af37" stop-opacity="0.32"/><stop offset="100%" stop-color="#d4af37" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      '<rect x="4" y="4" width="332" height="167" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<path d="' + areaPath + '" fill="url(#' + gArea + ')"/>' +
      '<path d="' + linePath + '" fill="none" stroke="#d4af37" stroke-width="2.4" class="sv-accent-gold"/>' +
      markers +
      '<line x1="' + todayX + '" y1="26" x2="' + todayX + '" y2="124" stroke="#34d399" stroke-width="1.6" stroke-dasharray="3 3" class="sv-accent-emerald"/>' +
      '<circle cx="' + todayX + '" cy="' + todayY + '" r="6" fill="#fff0b8" stroke="#34d399" stroke-width="2" class="sv-dot-active"/>' +
      '<text x="' + clamp(todayX, 56, 284) + '" y="21" text-anchor="middle" font-size="9.5" font-weight="700" class="sv-txt-strong">วันนี้ (วันที่ ' + todayDay + ')</text>' +
      phaseDots;

    return svgShell(340, 175, 'lunar-wave', 'คลื่นจังหวะจันทรคติประจำเดือน วันที่ ' + todayDay, body);
  }

  function lifeArcSpline(opts) {
    var o = obj(opts);
    var currentAge = clamp(Math.round(num(o.currentAge, 32)), 0, 84);
    var rawPts = Array.isArray(o.points) && o.points.length >= 2
      ? o.points
      : [56, 72, 62, 85, 76, 92, 68, 86, 78];
    var pivotAges = Array.isArray(o.pivotAges) ? o.pivotAges : [24, 36, 48];
    var periods = Array.isArray(o.periods) && o.periods.length
      ? o.periods.slice(0, 7)
      : ['ปฐมวัย', 'สร้างฐาน', 'รุ่งโรจน์', 'มั่นคง'];

    var gBg = uid('la-bg');
    var gFill = uid('la-fill');
    var x0 = 24;
    var x1 = 316;
    var baseY = 136;
    var topY = 36;

    var coords = [];
    for (var i = 0; i < rawPts.length; i += 1) {
      var item = rawPts[i];
      var score = typeof item === 'object' ? num(item.score !== undefined ? item.score : item.y, 70) : num(item, 70);
      var age = typeof item === 'object' && item.age !== undefined ? num(item.age, (i / (rawPts.length - 1)) * 84) : (i / (rawPts.length - 1)) * 84;
      var px = +(x0 + (clamp(age, 0, 84) / 84) * (x1 - x0)).toFixed(1);
      var py = +(baseY - (clamp(score, 10, 100) / 100) * (baseY - topY)).toFixed(1);
      coords.push({ x: px, y: py });
    }

    var spline = smoothPath(coords);
    var area = spline + ' L ' + coords[coords.length - 1].x + ' ' + baseY + ' L ' + coords[0].x + ' ' + baseY + ' Z';
    var curX = +(x0 + (currentAge / 84) * (x1 - x0)).toFixed(1);
    var curY = interpCurveY(coords, curX, 62);

    var pivots = '';
    for (var p = 0; p < pivotAges.length; p += 1) {
      var pa = clamp(Math.round(num(pivotAges[p], 30)), 0, 84);
      var px2 = +(x0 + (pa / 84) * (x1 - x0)).toFixed(1);
      var py2 = interpCurveY(coords, px2, baseY - 46);
      pivots += '<circle cx="' + px2 + '" cy="' + py2 + '" r="5" fill="#f472b6" stroke="#0d1226" stroke-width="1.2"' + hitAttrs('sv-accent-rose', 'จุดเปลี่ยนช่วงอายุ ' + pa + ' ปี · จังหวะปรับทิศทางชีวิต') + '/>';
    }

    var segColors = ['#38bdf8', '#f472b6', '#d4af37', '#34d399', '#8b5cf6', '#fb923c', '#f6dc88'];
    var segW = (x1 - x0) / periods.length;
    var segBar = '';
    for (var s = 0; s < periods.length; s += 1) {
      var sx = +(x0 + s * segW).toFixed(1);
      var pTxt = typeof periods[s] === 'object' ? (periods[s].label || periods[s].name || '') : periods[s];
      segBar += '<rect x="' + sx + '" y="144" width="' + (segW - 3).toFixed(1) + '" height="10" rx="4" fill="' + segColors[s % segColors.length] + '" fill-opacity="0.82"' + hitAttrs('', 'ช่วงทักษาที่ ' + (s + 1) + ': ' + String(pTxt || ('ช่วงที่ ' + (s + 1)))) + '/>';
      if (periods.length <= 5) {
        segBar += '<text x="' + (sx + segW / 2 - 1.5).toFixed(1) + '" y="168" text-anchor="middle" font-size="8.5" class="sv-txt-muted">' + esc(pTxt) + '</text>';
      }
    }

    var body =
      '<defs>' +
        '<linearGradient id="' + gBg + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#17113b"/><stop offset="100%" stop-color="#090d1f"/></linearGradient>' +
        '<linearGradient id="' + gFill + '" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#d4af37" stop-opacity="0.42"/><stop offset="100%" stop-color="#d4af37" stop-opacity="0"/></linearGradient>' +
      '</defs>' +
      '<rect x="4" y="4" width="332" height="192" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<line x1="' + x0 + '" y1="' + baseY + '" x2="' + x1 + '" y2="' + baseY + '" stroke="rgba(255,255,255,0.16)" class="sv-axis"/>' +
      '<path d="' + area + '" fill="url(#' + gFill + ')"/>' +
      '<path d="' + spline + '" fill="none" stroke="#f6dc88" stroke-width="2.4" class="sv-accent-gold"/>' +
      pivots +
      '<line x1="' + curX + '" y1="24" x2="' + curX + '" y2="' + baseY + '" stroke="#fff0b8" stroke-width="1.6" stroke-dasharray="3 2" class="sv-accent-emerald"/>' +
      '<circle cx="' + curX + '" cy="' + curY + '" r="6" fill="#fff0b8" stroke="#0d1226" stroke-width="1.8"' + hitAttrs('sv-dot-active', 'อายุปัจจุบัน ' + currentAge + ' ปี · ตำแหน่งของคุณบนเส้นกราฟ') + '/>' +
      '<text x="' + clamp(curX, 62, 278) + '" y="19" text-anchor="middle" font-size="9.5" font-weight="700" class="sv-txt-strong">อายุปัจจุบัน (' + currentAge + ' ปี)</text>' +
      segBar +
      '<text x="170" y="185" text-anchor="middle" font-size="9" class="sv-txt-muted">เส้นทางทักษา 0–84 ปี</text>';

    return svgShell(340, 200, 'life-arc', 'กราฟเส้นทางชีวิตและทักษาอายุ ' + currentAge + ' ปี', body);
  }

  function thaksaWheel(opts) {
    var o = obj(opts);
    var birthDayIdx = clamp(Math.round(num(o.birthDayIdx, 0)), 0, 6);
    var power = clamp(Math.round(num(o.power, 17)), 0, 21);
    var strengthPlanet = esc(o.strengthPlanet || 'ศรี');
    var weaknessPlanet = esc(o.weaknessPlanet || 'กาลกิณี');

    var houses = ['บริวาร', 'อายุ', 'เดช', 'ศรี', 'มูละ', 'อุตสาหะ', 'มนตรี', 'กาลกิณี'];
    var houseMeanings = {
      'บริวาร': 'คนรอบข้าง ครอบครัว และทีมงาน',
      'อายุ': 'พลังชีวิต สุขภาพ และจังหวะความเป็นอยู่',
      'เดช': 'พลังอำนาจ ความน่าเชื่อถือ และความกล้า',
      'ศรี': 'เสน่ห์ โชคลาภ และแรงดึงดูดสิ่งดี',
      'มูละ': 'รากฐาน ทรัพย์สิน และความมั่นคง',
      'อุตสาหะ': 'ความมุ่งมั่น การลงมือทำ และความก้าวหน้า',
      'มนตรี': 'ผู้สนับสนุน คนอุปถัมภ์ และโอกาสดี',
      'กาลกิณี': 'จุดควรระวัง อารมณ์ และการเลี่ยงปะทะ'
    };
    var gBg = uid('tw-bg');
    var cx = 150;
    var cy = 104;

    var nodes = '';
    for (var i = 0; i < 8; i += 1) {
      var houseIdx = (i - birthDayIdx + 8) % 8;
      var label = houses[houseIdx];
      var pt = polar(cx, cy, 74, i * 45);
      var isSri = label === 'ศรี';
      var isKal = label === 'กาลกิณี';
      var cls = isSri ? 'sv-node sv-node--gold' : (isKal ? 'sv-node sv-node--rose' : 'sv-node');
      var stroke = isSri ? '#f6dc88' : (isKal ? '#f472b6' : 'rgba(212,175,55,0.4)');
      var thaksaTip = 'ภูมิ' + label + ' · ' + (houseMeanings[label] || '');
      nodes += '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="19" fill="rgba(255,255,255,0.05)" stroke="' + stroke + '" stroke-width="' + (isSri || isKal ? '1.8' : '1.1') + '"' + hitAttrs(cls, thaksaTip) + '/>';
      nodes += '<text x="' + pt.x + '" y="' + (pt.y + 3.5) + '" pointer-events="none" text-anchor="middle" font-size="8.8" font-weight="' + (isSri || isKal ? '700' : '500') + '" class="' + (isSri || isKal ? 'sv-txt-strong' : 'sv-txt') + '">' + label + '</text>';
    }

    var body =
      '<defs><radialGradient id="' + gBg + '" cx="50%" cy="48%" r="60%"><stop offset="0%" stop-color="#19133e"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<rect x="4" y="4" width="292" height="212" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="74" fill="none" stroke="rgba(212,175,55,0.24)" class="sv-ring"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="38" fill="rgba(13,18,38,0.85)" stroke="#d4af37" stroke-width="1.6" class="sv-center-orb"/>' +
      nodes +
      '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" font-size="13" font-weight="700" class="sv-txt-num">พละ ' + power + '/21</text>' +
      '<text x="' + cx + '" y="' + (cy + 13) + '" text-anchor="middle" font-size="8.5" class="sv-txt-muted">ภูมิทักษา 8 ทิศ</text>' +
      '<text x="' + cx + '" y="203" text-anchor="middle" font-size="9.5" class="sv-txt">จุดเด่น: ' + strengthPlanet + ' · จุดระวัง: ' + weaknessPlanet + '</text>';

    return svgShell(300, 220, 'thaksa-wheel', 'วงล้อทักษา 8 ทิศ พละ ' + power + ' เต็ม 21', body);
  }

  function tabMedallion(tabKeyOrOpts, planetColorArg) {
    var key = 'overview';
    var pColor = '#d4af37';
    if (tabKeyOrOpts && typeof tabKeyOrOpts === 'object') {
      key = String(tabKeyOrOpts.tabKey || 'overview').toLowerCase();
      pColor = resolveColor(tabKeyOrOpts.planetColor, '#d4af37');
    } else {
      key = String(tabKeyOrOpts || 'overview').toLowerCase();
      pColor = resolveColor(planetColorArg, '#d4af37');
    }

    var gId = uid('tm-g');
    var glyph = '<polygon points="32,14 37,27 50,32 37,37 32,50 27,37 14,32 27,27" fill="none" stroke="' + pColor + '" stroke-width="2" class="sv-accent-gold"/>';
    if (key.indexOf('love') !== -1 || key.indexOf('heart') !== -1) {
      glyph = '<path d="M32 47 C20 38 16 29 21 23 C25 18 30 20 32 24 C34 20 39 18 43 23 C48 29 44 38 32 47 Z" fill="none" stroke="#f472b6" stroke-width="2.2" class="sv-accent-rose"/>';
    } else if (key.indexOf('work') !== -1 || key.indexOf('career') !== -1) {
      glyph = '<polygon points="32,15 47,43 17,43" fill="none" stroke="' + pColor + '" stroke-width="2.2" class="sv-accent-gold"/><circle cx="32" cy="34" r="4" fill="' + pColor + '"/>';
    } else if (key.indexOf('fin') !== -1 || key.indexOf('luck') !== -1 || key.indexOf('wealth') !== -1) {
      glyph = '<polygon points="32,14 48,32 32,50 16,32" fill="none" stroke="#34d399" stroke-width="2.2" class="sv-accent-emerald"/><circle cx="32" cy="32" r="5" fill="#d4af37"/>';
    } else if (key.indexOf('time') !== -1 || key.indexOf('cal') !== -1 || key.indexOf('ausp') !== -1) {
      glyph = '<circle cx="32" cy="32" r="14" fill="none" stroke="#38bdf8" stroke-width="2"/><line x1="32" y1="32" x2="32" y2="22" stroke="#f6dc88" stroke-width="2" stroke-linecap="round"/><line x1="32" y1="32" x2="40" y2="35" stroke="#f6dc88" stroke-width="2" stroke-linecap="round"/>';
    } else if (key.indexOf('life') !== -1 || key.indexOf('graph') !== -1) {
      glyph = '<polyline points="16,42 25,30 34,36 48,20" fill="none" stroke="#f6dc88" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" class="sv-accent-gold"/>';
    }

    var body =
      '<defs><radialGradient id="' + gId + '" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="' + pColor + '" stop-opacity="0.28"/><stop offset="100%" stop-color="#0d1226" stop-opacity="0.95"/></radialGradient></defs>' +
      '<circle cx="32" cy="32" r="29" fill="url(#' + gId + ')" stroke="' + pColor + '" stroke-width="1.8" class="sv-center-orb"/>' +
      '<circle cx="32" cy="32" r="24" fill="none" stroke="rgba(255,255,255,0.2)" stroke-dasharray="2 3" class="sv-ring"/>' +
      glyph;

    return svgShell(64, 64, 'tab-medallion', 'เหรียญสัญลักษณ์ ' + esc(key), body);
  }

  // =========================================================================
  // MODE 1 (5 methods)
  // =========================================================================

  function synastryOrbit(opts) {
    var o = obj(opts);
    var pa = o.pa && typeof o.pa === 'object' ? o.pa : { symbol: o.pa || '♀', label: 'คุณ', color: '#f472b6' };
    var pb = o.pb && typeof o.pb === 'object' ? o.pb : { symbol: o.pb || '♂', label: 'คู่ของคุณ', color: '#d4af37' };
    var symA = esc(pa.symbol || '♀');
    var symB = esc(pb.symbol || '♂');
    var colA = resolveColor(pa.color, '#f472b6');
    var colB = resolveColor(pb.color, '#d4af37');
    var total = clamp(Math.round(num(o.total, 86)), 0, 100);
    var grade = esc(o.grade || 'A+');
    var angDeg = Math.round(num(o.angDeg, 120));
    var scores = o.scores && typeof o.scores === 'object' ? o.scores : {};
    var sEl = Math.round(num(scores.element, 88));
    var sPl = Math.round(num(scores.planet, 84));
    var sZo = Math.round(num(scores.zodiac, 85));
    var sLg = Math.round(num(scores.lagna, 87));

    var gBg = uid('so-bg');
    var body =
      '<defs><radialGradient id="' + gBg + '" cx="50%" cy="48%" r="62%"><stop offset="0%" stop-color="#28123d"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<rect x="4" y="4" width="332" height="202" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<ellipse cx="170" cy="94" rx="116" ry="44" transform="rotate(-17 170 94)" fill="none" stroke="' + colA + '" stroke-opacity="0.55" stroke-width="1.8" class="sv-ring"/>' +
      '<ellipse cx="170" cy="94" rx="116" ry="44" transform="rotate(17 170 94)" fill="none" stroke="' + colB + '" stroke-opacity="0.55" stroke-width="1.8" class="sv-ring"/>' +
      '<circle cx="76" cy="94" r="24" fill="rgba(244,114,182,0.18)" stroke="' + colA + '" stroke-width="2" class="sv-node sv-node--rose"/>' +
      '<text x="76" y="100" text-anchor="middle" font-size="18" class="sv-txt-strong">' + symA + '</text>' +
      '<text x="76" y="132" text-anchor="middle" font-size="9" class="sv-txt-muted">' + esc(pa.label || 'คนที่ 1') + '</text>' +
      '<circle cx="264" cy="94" r="24" fill="rgba(212,175,55,0.18)" stroke="' + colB + '" stroke-width="2" class="sv-node sv-node--gold"/>' +
      '<text x="264" y="100" text-anchor="middle" font-size="18" class="sv-txt-strong">' + symB + '</text>' +
      '<text x="264" y="132" text-anchor="middle" font-size="9" class="sv-txt-muted">' + esc(pb.label || 'คนที่ 2') + '</text>' +
      '<circle cx="170" cy="94" r="30" fill="#130d2a" stroke="#fff0b8" stroke-width="2.2" class="sv-center-orb sv-anim-pulse"/>' +
      '<text x="170" y="96" text-anchor="middle" font-size="20" font-weight="700" class="sv-txt-num">' + grade + '</text>' +
      '<text x="170" y="111" text-anchor="middle" font-size="9.5" class="sv-txt">' + total + '% · ' + angDeg + '°</text>' +
      '<rect x="24" y="162" width="292" height="26" rx="13" fill="rgba(255,255,255,0.05)" stroke="rgba(244,114,182,0.38)" class="sv-pill"/>' +
      '<text x="170" y="178.5" text-anchor="middle" font-size="9.8" class="sv-txt">ธาตุ ' + sEl + '% · ดาว ' + sPl + '% · ราศี ' + sZo + '% · ลัคนา ' + sLg + '%</text>';

    return svgShell(340, 210, 'synastry-orbit', 'วงโคจรความสมพงษ์ ระดับ ' + grade + ' ' + total + '%', body);
  }

  function singleLoveCompass(opts) {
    var o = obj(opts);
    var userIdx = resolveZodiacIdx(o.userRasiIdx, 0);
    var partnerIdx = resolveZodiacIdx(o.partnerRasiIdx, (userIdx + 4) % 12);
    var partnerEl = resolveElement(o.partnerEl || 'ลม');
    var monthHint = esc(o.monthHint || 'เม.ย.–มิ.ย.');
    var chance = clamp(Math.round(num(o.chance, 82)), 0, 100);

    var gBg = uid('slc-bg');
    var cx = 140;
    var cy = 100;
    var ticks = '';
    for (var i = 0; i < 12; i += 1) {
      var pt = polar(cx, cy, 74, i * 30);
      var isP = i === partnerIdx;
      var isU = i === userIdx;
      ticks += '<circle cx="' + pt.x + '" cy="' + pt.y + '" r="' + (isP ? '10' : (isU ? '8' : '4')) + '" fill="' + (isP ? '#f472b6' : (isU ? '#d4af37' : 'rgba(255,255,255,0.12)')) + '" stroke="' + (isP || isU ? '#fff0b8' : 'none') + '" stroke-width="1.2" class="sv-node"/>';
      if (isP || isU) {
        ticks += '<text x="' + pt.x + '" y="' + (pt.y + 3.5) + '" text-anchor="middle" font-size="9" class="sv-txt-strong">' + ZODIAC_GLYPHS[i] + '</text>';
      }
    }

    var tip = polar(cx, cy, 58, partnerIdx * 30);
    var arcEnd = -90 + (chance / 100) * 180;

    var body =
      '<defs><radialGradient id="' + gBg + '" cx="50%" cy="46%" r="60%"><stop offset="0%" stop-color="#2a113b"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<rect x="4" y="4" width="272" height="212" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="74" fill="none" stroke="rgba(244,114,182,0.28)" class="sv-ring"/>' +
      '<path d="' + arcPath(cx, cy, 60, -90, arcEnd) + '" fill="none" stroke="#f472b6" stroke-width="5" stroke-linecap="round" class="sv-accent-rose"/>' +
      ticks +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + tip.x + '" y2="' + tip.y + '" stroke="#f472b6" stroke-width="3" stroke-linecap="round" class="sv-accent-rose"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="16" fill="#180d2d" stroke="#f472b6" stroke-width="1.8" class="sv-center-orb"/>' +
      '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="11" font-weight="700" class="sv-txt-num">' + chance + '%</text>' +
      '<rect x="20" y="182" width="240" height="24" rx="12" fill="rgba(244,114,182,0.12)" stroke="rgba(244,114,182,0.42)" class="sv-pill"/>' +
      '<text x="' + cx + '" y="197.5" text-anchor="middle" font-size="9.8" class="sv-txt">ทิศราศี' + ZODIAC_TH[partnerIdx] + ' (ธาตุ' + esc(partnerEl.th) + ') · เด่น ' + monthHint + '</text>';

    return svgShell(280, 220, 'single-love-compass', 'เข็มทิศคนโสด ราศี' + ZODIAC_TH[partnerIdx] + ' โอกาส ' + chance + '%', body);
  }

  function loveTimingWave(opts) {
    var o = obj(opts);
    var wa = Array.isArray(o.wa) && o.wa.length >= 2 ? o.wa : [48, 65, 76, 88, 72, 62, 80];
    var wb = Array.isArray(o.wb) && o.wb.length >= 2 ? o.wb : [54, 58, 74, 86, 82, 66, 70];
    var hasOverlap = o.hasOverlap !== false;
    var coupleLabel = esc(o.coupleLabel || 'จังหวะหัวใจประสานกัน');
    var colA = resolveColor(o.colorA, '#f472b6');
    var colB = resolveColor(o.colorB, '#d4af37');

    var gBg = uid('ltw-bg');
    var x0 = 24;
    var x1 = 316;
    var baseY = 132;
    var spanY = 96;

    function toPts(arr) {
      var res = [];
      for (var i = 0; i < arr.length; i += 1) {
        var v = typeof arr[i] === 'object' ? num(arr[i].score !== undefined ? arr[i].score : arr[i].v, 65) : num(arr[i], 65);
        var x = +(x0 + (i / Math.max(1, arr.length - 1)) * (x1 - x0)).toFixed(1);
        var y = +(baseY - (clamp(v, 5, 100) / 100) * spanY).toFixed(1);
        res.push({ x: x, y: y });
      }
      return res;
    }

    var ptsA = toPts(wa);
    var ptsB = toPts(wb);
    var overlapX = ptsA[Math.floor(ptsA.length / 2)].x - 28;

    var body =
      '<defs><linearGradient id="' + gBg + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#241038"/><stop offset="100%" stop-color="#090d1f"/></linearGradient></defs>' +
      '<rect x="4" y="4" width="332" height="167" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      (hasOverlap ? '<rect x="' + overlapX + '" y="26" width="56" height="106" rx="10" fill="rgba(212,175,55,0.16)" stroke="rgba(212,175,55,0.52)" stroke-dasharray="3 2" class="sv-pill"/>' : '') +
      '<path d="' + smoothPath(ptsA) + '" fill="none" stroke="' + colA + '" stroke-width="2.6" class="sv-accent-rose"/>' +
      '<path d="' + smoothPath(ptsB) + '" fill="none" stroke="' + colB + '" stroke-width="2.6" class="sv-accent-gold"/>' +
      '<text x="170" y="20" text-anchor="middle" font-size="10" font-weight="700" class="sv-txt-strong">' + (hasOverlap ? '✦ ' + coupleLabel : coupleLabel) + '</text>' +
      '<text x="170" y="155" text-anchor="middle" font-size="9.5" class="sv-txt-muted">คลื่นจังหวะความสัมพันธ์ตลอดรอบ 7 ช่วง</text>';

    return svgShell(340, 175, 'love-timing-wave', 'คลื่นจังหวะความรัก ' + coupleLabel, body);
  }

  function threeStepArc(opts) {
    var o = obj(opts);
    var colA = resolveColor(o.colorA, '#f472b6');
    var colB = resolveColor(o.colorB, '#d4af37');
    var gBg = uid('tsa-bg');
    var gLine = uid('tsa-line');

    var body =
      '<defs>' +
        '<linearGradient id="' + gBg + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#211038"/><stop offset="100%" stop-color="#090d1f"/></linearGradient>' +
        '<linearGradient id="' + gLine + '" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="' + colA + '"/><stop offset="100%" stop-color="' + colB + '"/></linearGradient>' +
      '</defs>' +
      '<rect x="4" y="4" width="312" height="132" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<path d="M 48 92 Q 160 22 272 92" fill="none" stroke="url(#' + gLine + ')" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="48" cy="92" r="18" fill="#180e2f" stroke="' + colA + '" stroke-width="2" class="sv-node sv-node--rose"/>' +
      '<text x="48" y="96" text-anchor="middle" font-size="11" font-weight="700" class="sv-txt-num">01</text>' +
      '<text x="48" y="122" text-anchor="middle" font-size="9" class="sv-txt">เปิดใจฟัง</text>' +
      '<circle cx="160" cy="57" r="20" fill="#180e2f" stroke="#fff0b8" stroke-width="2" class="sv-node sv-node--gold"/>' +
      '<text x="160" y="61" text-anchor="middle" font-size="12" font-weight="700" class="sv-txt-num">02</text>' +
      '<text x="160" y="90" text-anchor="middle" font-size="9" class="sv-txt-strong">ปรับจังหวะ</text>' +
      '<circle cx="272" cy="92" r="18" fill="#180e2f" stroke="' + colB + '" stroke-width="2" class="sv-node sv-node--gold"/>' +
      '<text x="272" y="96" text-anchor="middle" font-size="11" font-weight="700" class="sv-txt-num">03</text>' +
      '<text x="272" y="122" text-anchor="middle" font-size="9" class="sv-txt">เติบโตคู่</text>';

    return svgShell(320, 140, 'three-step-arc', 'สะพาน 3 ขั้นตอนพัฒนาความสัมพันธ์', body);
  }

  function fiveLayerRings(opts) {
    var o = obj(opts);
    var flags = Array.isArray(o.layerFlags) && o.layerFlags.length ? o.layerFlags : [true, true, true, false, true];
    var names = ['เนื้อคู่', 'อยู่ยืด', 'สร้างตัว', 'เยียวยาใจ', 'ถูกชะตา'];

    var gBg = uid('flr-bg');
    var cx = 140;
    var cy = 96;
    var radii = [26, 39, 52, 65, 78];
    var rings = '';
    var legend = '';

    for (var i = 0; i < 5; i += 1) {
      var raw = flags[i];
      var active = typeof raw === 'number' ? raw >= 65 : (typeof raw === 'object' && raw !== null ? raw.active !== false : Boolean(raw));
      var col = active ? (i < 3 ? '#f472b6' : '#d4af37') : '#8b5cf6';
      var dash = active ? '' : ' stroke-dasharray="5 4"';
      rings += '<circle cx="' + cx + '" cy="' + cy + '" r="' + radii[i] + '" fill="none" stroke="' + col + '" stroke-opacity="' + (active ? '0.88' : '0.35') + '" stroke-width="' + (active ? '2.4' : '1.4') + '"' + dash + ' class="sv-ring"/>';
      var lx = 34 + i * 53;
      legend += '<circle cx="' + (lx - 12) + '" cy="196" r="3.5" fill="' + (active ? '#34d399' : '#8b5cf6') + '"/>';
      legend += '<text x="' + (lx - 5) + '" y="199" font-size="8.5" class="' + (active ? 'sv-txt' : 'sv-txt-muted') + '">' + names[i] + '</text>';
    }

    var body =
      '<defs><radialGradient id="' + gBg + '" cx="50%" cy="46%" r="60%"><stop offset="0%" stop-color="#27113b"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<rect x="4" y="4" width="272" height="212" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      rings +
      '<text x="' + cx + '" y="' + (cy + 6) + '" text-anchor="middle" font-size="20" class="sv-accent-rose sv-txt-strong">♡</text>' +
      legend;

    return svgShell(280, 220, 'five-layer-rings', 'วงแหวนความสัมพันธ์ 5 มิติ', body);
  }

  // =========================================================================
  // MODE 2 (5 methods)
  // =========================================================================

  function auspEnergyGauge(opts) {
    var o = obj(opts);
    var birth = resolveElement(o.birthEl || 'ไฟ');
    var today = resolveElement(o.todayEl || 'น้ำ');
    var score = clamp(Math.round(num(o.score, 85)), 0, 100);
    var sym = esc(o.planetSymbol || '☉');
    var colorsLocked = Boolean(o.colorsLocked);
    var rawCols = Array.isArray(o.colors) && o.colors.length ? o.colors : ['#d4af37', '#34d399', '#f472b6'];

    var gBg = uid('aeg-bg');
    var gArc = uid('aeg-arc');
    var cx = 160;
    var cy = 128;
    var r = 96;
    var endDeg = -90 + (score / 100) * 180;
    var tip = polar(cx, cy, r, endDeg);

    var swatches = '';
    var count = Math.min(3, rawCols.length);
    for (var i = 0; i < count; i += 1) {
      var sx = cx + (i - 1) * 36;
      var colHex = colorsLocked ? '#334155' : resolveColor(rawCols[i], '#d4af37');
      swatches += '<circle cx="' + sx + '" cy="162" r="10" fill="' + colHex + '" stroke="#ffffff" stroke-width="1.5" class="sv-swatch"/>';
      if (colorsLocked) {
        swatches += '<text x="' + sx + '" y="165.5" text-anchor="middle" font-size="9" class="sv-txt">🔒</text>';
      }
    }

    var body =
      '<defs>' +
        '<linearGradient id="' + gBg + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#0d2336"/><stop offset="100%" stop-color="#090d1f"/></linearGradient>' +
        '<linearGradient id="' + gArc + '" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#38bdf8"/><stop offset="60%" stop-color="#34d399"/><stop offset="100%" stop-color="#f6dc88"/></linearGradient>' +
      '</defs>' +
      '<rect x="4" y="4" width="312" height="187" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<path d="' + arcPath(cx, cy, r, -90, 90) + '" fill="none" stroke="rgba(255,255,255,0.1)" stroke-width="14" stroke-linecap="round" class="sv-track"/>' +
      '<path d="' + arcPath(cx, cy, r, -90, endDeg) + '" fill="none" stroke="url(#' + gArc + ')" stroke-width="14" stroke-linecap="round" class="sv-accent-emerald"/>' +
      '<circle cx="' + tip.x + '" cy="' + tip.y + '" r="6.5" fill="#fff0b8" stroke="#090d1f" stroke-width="2" class="sv-dot-active"/>' +
      '<text x="' + cx + '" y="76" text-anchor="middle" font-size="16" class="sv-txt-strong">' + sym + '</text>' +
      '<text x="' + cx + '" y="106" text-anchor="middle" font-size="26" font-weight="700" class="sv-txt-num">' + score + '%</text>' +
      '<text x="' + cx + '" y="124" text-anchor="middle" font-size="10.5" class="sv-txt">ธาตุ' + esc(birth.th) + ' × ธาตุ' + esc(today.th) + '</text>' +
      swatches;

    return svgShell(320, 195, 'ausp-gauge', 'มาตรวัดพลังงานฤกษ์ดีวันนี้ ' + score + '%', body);
  }

  function weeklyAuraStrip(opts) {
    var o = obj(opts);
    var fallbackLabels = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส'];
    var fallbackScores = [78, 86, 62, 90, 84, 92, 74];
    var rawDays = Array.isArray(o.days) && o.days.length ? o.days.slice(0, 7) : null;

    var items = [];
    for (var i = 0; i < 7; i += 1) {
      var d = rawDays && rawDays[i] ? rawDays[i] : null;
      if (d && typeof d === 'object') {
        items.push({
          label: String(d.label || d.name || d.day || fallbackLabels[i]),
          score: clamp(Math.round(num(d.score !== undefined ? d.score : d.val, fallbackScores[i])), 10, 100),
          isToday: Boolean(d.isToday || d.today)
        });
      } else {
        items.push({
          label: fallbackLabels[i],
          score: d !== null && d !== undefined ? clamp(Math.round(num(d, fallbackScores[i])), 10, 100) : fallbackScores[i],
          isToday: i === 5
        });
      }
    }

    var gBg = uid('was-bg');
    var baseY = 122;
    var topY = 34;
    var pts = [];
    for (var j = 0; j < 7; j += 1) {
      var x = 36 + j * 44.5;
      var y = +(baseY - (items[j].score / 100) * (baseY - topY)).toFixed(1);
      pts.push({ x: x, y: y, item: items[j] });
    }

    var line = smoothPath(pts);
    var dots = '';
    for (var k = 0; k < pts.length; k += 1) {
      var p = pts[k];
      var s = p.item.score;
      var col = s >= 80 ? '#34d399' : (s >= 70 ? '#f6dc88' : '#f472b6');
      var dayLevel = s >= 80 ? 'ดีมาก' : (s >= 70 ? 'ราบรื่น' : 'ระวัง');
      var dayTip = 'วัน' + p.item.label + ': พลัง ' + s + '% (' + dayLevel + ')';
      dots += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (p.item.isToday ? '8.5' : '6') + '" fill="' + col + '" stroke="#0d1226" stroke-width="2"' + hitAttrs('sv-dot-active', dayTip) + '/>';
      dots += '<text x="' + p.x + '" y="148" text-anchor="middle" font-size="10.5" font-weight="' + (p.item.isToday ? '700' : '500') + '" class="' + (p.item.isToday ? 'sv-txt-strong' : 'sv-txt') + '">' + esc(p.item.label) + '</text>';
      dots += '<text x="' + p.x + '" y="' + (p.y - 12) + '" text-anchor="middle" font-size="8.8" class="sv-txt-muted">' + (p.item.isToday ? 'วันนี้' : (s + '%')) + '</text>';
    }

    var body =
      '<defs><linearGradient id="' + gBg + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#0d2336"/><stop offset="100%" stop-color="#090d1f"/></linearGradient></defs>' +
      '<rect x="4" y="4" width="332" height="162" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<line x1="24" y1="60" x2="316" y2="60" stroke="rgba(52,211,153,0.22)" stroke-dasharray="4 4" class="sv-grid"/>' +
      '<path d="' + line + '" fill="none" stroke="#34d399" stroke-width="2.4" class="sv-accent-emerald"/>' +
      dots;

    return svgShell(340, 170, 'weekly-aura', 'คลื่นพลังงานประจำสัปดาห์ 7 วัน', body);
  }

  function bioClock24h(opts) {
    var o = obj(opts);
    var el = resolveElement(o.element || 'ไฟ');
    var hour = ((num(o.currentHour, 10) % 24) + 24) % 24;
    var yamSlots = Array.isArray(o.yamSlots) ? o.yamSlots : [];

    var gBg = uid('bc-bg');
    var cx = 140;
    var cy = 110;
    var deg = (hour / 24) * 360;
    var tip = polar(cx, cy, 56, deg);

    var yamArcs = '';
    for (var i = 0; i < 8; i += 1) {
      var slot = yamSlots[i];
      var q = slot && typeof slot === 'object' ? String(slot.quality || slot.status || 'good').toLowerCase() : String(slot || (i % 3 === 0 ? 'peak' : 'good'));
      var col = q === 'caution' || q === 'bad' ? '#f472b6' : (q === 'peak' || q === 'best' ? '#f6dc88' : '#34d399');
      var yLevel = q === 'caution' || q === 'bad' ? 'ระวัง' : (q === 'peak' || q === 'best' ? 'ดีเยี่ยม' : 'ราบรื่น');
      var yStart = (i * 3);
      var yEnd = (i + 1) * 3;
      var yRange = (yStart < 10 ? '0' : '') + yStart + ':00–' + (yEnd < 10 ? '0' : '') + yEnd + ':00 น.';
      var yLabel = slot && typeof slot === 'object' && slot.label ? (' (' + String(slot.label) + ')') : '';
      var yamTip = 'ยามที่ ' + (i + 1) + ' (' + yRange + ')' + yLabel + ' · ระดับพลัง: ' + yLevel;
      yamArcs += '<path d="' + arcPath(cx, cy, 54, i * 45 + 3, (i + 1) * 45 - 3) + '" fill="none" stroke="' + col + '" stroke-opacity="0.72" stroke-width="9" stroke-linecap="round"' + hitAttrs('', yamTip) + '/>';
    }

    var hh = Math.floor(hour);
    var mm = Math.round((hour - hh) * 60);
    var timeTxt = (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm + ' น.';

    var body =
      '<defs><radialGradient id="' + gBg + '" cx="50%" cy="48%" r="60%"><stop offset="0%" stop-color="#0f2538"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<rect x="4" y="4" width="272" height="212" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<path d="' + arcPath(cx, cy, 76, 0, 88) + '" fill="none" stroke="#38bdf8" stroke-width="10" stroke-opacity="0.55"' + hitAttrs('', '00:00–06:00 น. · พักฟื้นพลังงาน') + '/>' +
      '<path d="' + arcPath(cx, cy, 76, 92, 178) + '" fill="none" stroke="#fb923c" stroke-width="10" stroke-opacity="0.65"' + hitAttrs('', '06:00–12:00 น. · ช่วงปลุกพลังเริ่มต้น') + '/>' +
      '<path d="' + arcPath(cx, cy, 76, 182, 268) + '" fill="none" stroke="#8b5cf6" stroke-width="10" stroke-opacity="0.55"' + hitAttrs('', '12:00–18:00 น. · ช่วงลุยงานและสื่อสาร') + '/>' +
      '<path d="' + arcPath(cx, cy, 76, 272, 358) + '" fill="none" stroke="#34d399" stroke-width="10" stroke-opacity="0.55"' + hitAttrs('', '18:00–24:00 น. · ช่วงผ่อนคลายและทบทวน') + '/>' +
      yamArcs +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + tip.x + '" y2="' + tip.y + '" stroke="#fff0b8" stroke-width="2.6" stroke-linecap="round" class="sv-accent-gold"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="8" fill="#34d399" stroke="#fff0b8" stroke-width="1.5"' + hitAttrs('sv-dot-active', 'เวลาปัจจุบัน ' + timeTxt + ' · พลังธาตุ' + String(el.th || '')) + '/>' +
      '<text x="' + cx + '" y="22" text-anchor="middle" font-size="9.5" class="sv-txt-muted">00:00</text>' +
      '<text x="238" y="113" text-anchor="middle" font-size="9.5" class="sv-txt-muted">06:00</text>' +
      '<text x="' + cx + '" y="204" text-anchor="middle" font-size="9.5" class="sv-txt-strong">12:00 · เวลา ' + timeTxt + ' (ธาตุ' + esc(el.th) + ')</text>' +
      '<text x="42" y="113" text-anchor="middle" font-size="9.5" class="sv-txt-muted">18:00</text>';

    return svgShell(280, 220, 'bio-clock', 'นาฬิกาชีวิต 24 ชั่วโมง ' + timeTxt, body);
  }

  function rusikEnneagram(opts) {
    var o = obj(opts);
    var activeIdx = ((Math.round(num(o.activeIdx, 0)) % 9) + 9) % 9;
    var rusikNames = ['ทลิทโท', 'มหัทธโน', 'โจโร', 'ภูมิปาโล', 'เทศาตรี', 'เทวี', 'เพชฌฆาต', 'ราชา', 'สมโณ'];
    var gBg = uid('re9-bg');
    var cx = 140;
    var cy = 100;

    var pts = [];
    for (var i = 0; i < 9; i += 1) {
      pts.push(polar(cx, cy, 72, i * 40));
    }

    var starPts = [];
    for (var s = 0; s < 9; s += 1) {
      var target = pts[(s * 4) % 9];
      starPts.push(target.x + ',' + target.y);
    }

    var rusikNotes = [
      'เด่นด้านขอความร่วมมือและเจรจา',
      'เด่นด้านการเงิน การลงทุน และขยายผล',
      'เด่นด้านการตัดสินใจไวและแก้เกม',
      'เด่นด้านความมั่นคง ที่ดิน และงานระยะยาว',
      'เด่นด้านการเดินทาง ติดต่อ และสื่อสาร',
      'เด่นด้านเสน่ห์ ศิลปะ และการเจรจานุ่มนวล',
      'เด่นด้านความเด็ดขาดและตัดสิ่งค้างคา',
      'เด่นด้านความเป็นผู้นำ และเปิดงานใหญ่',
      'เด่นด้านความสงบ การเรียนรู้ และวางแผนลึกซึ้ง'
    ];
    var nodes = '';
    for (var k = 0; k < 9; k += 1) {
      var p = pts[k];
      var act = k === activeIdx;
      var rusikTip = 'ฤกษ์ที่ ' + (k + 1) + ' · ' + rusikNames[k] + 'ฤกษ์ (' + rusikNotes[k] + ')';
      nodes += '<circle cx="' + p.x + '" cy="' + p.y + '" r="' + (act ? '11' : '8') + '" fill="' + (act ? '#f6dc88' : '#1b143d') + '" stroke="' + (act ? '#fff0b8' : '#d4af37') + '" stroke-width="' + (act ? '2' : '1.2') + '"' + hitAttrs('sv-node', rusikTip) + '/>';
      nodes += '<text x="' + p.x + '" y="' + (p.y + 3.5) + '" pointer-events="none" text-anchor="middle" font-size="' + (act ? '10' : '8.5') + '" font-weight="700" class="' + (act ? 'sv-txt-dark' : 'sv-txt') + '">' + (k + 1) + '</text>';
    }

    var activePt = pts[activeIdx];
    var body =
      '<defs><radialGradient id="' + gBg + '" cx="50%" cy="46%" r="60%"><stop offset="0%" stop-color="#14233d"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<rect x="4" y="4" width="272" height="212" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="72" fill="none" stroke="rgba(212,175,55,0.28)" class="sv-ring"/>' +
      '<polygon points="' + starPts.join(' ') + '" fill="none" stroke="rgba(52,211,153,0.58)" stroke-width="1.5" class="sv-accent-emerald"/>' +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + activePt.x + '" y2="' + activePt.y + '" stroke="#f6dc88" stroke-width="2" class="sv-accent-gold"/>' +
      nodes +
      '<text x="' + cx + '" y="201" text-anchor="middle" font-size="10" font-weight="600" class="sv-txt-strong">ฤกษ์เด่น #' + (activeIdx + 1) + ' · ' + rusikNames[activeIdx] + 'ฤกษ์</text>';

    return svgShell(280, 220, 'rusik-enneagram', 'ดาวเก้าแฉก 9 ฤกษ์ ' + rusikNames[activeIdx], body);
  }

  function directionMandala(opts) {
    var o = obj(opts);
    var dirStr = o.direction || 'ตะวันออก';
    var deg = resolveDirectionDeg(dirStr);
    var el = resolveElement(o.element || 'ไฟ');

    var gBg = uid('dm-bg');
    var cx = 140;
    var cy = 100;
    var tip = polar(cx, cy, 62, deg);

    var petals = '';
    for (var i = 0; i < 8; i += 1) {
      var p1 = polar(cx, cy, 70, i * 45);
      var p2 = polar(cx, cy, 34, i * 45 + 22.5);
      petals += '<line x1="' + cx + '" y1="' + cy + '" x2="' + p1.x + '" y2="' + p1.y + '" stroke="rgba(212,175,55,0.28)" stroke-width="1" class="sv-axis"/>';
      petals += '<circle cx="' + p2.x + '" cy="' + p2.y + '" r="2.2" fill="' + el.color + '" fill-opacity="0.7"/>';
    }

    var body =
      '<defs><radialGradient id="' + gBg + '" cx="50%" cy="46%" r="60%"><stop offset="0%" stop-color="#172042"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<rect x="4" y="4" width="272" height="207" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="74" fill="none" stroke="rgba(212,175,55,0.35)" stroke-dasharray="3 3" class="sv-ring"/>' +
      '<rect x="' + (cx - 46) + '" y="' + (cy - 46) + '" width="92" height="92" fill="none" stroke="rgba(212,175,55,0.45)" stroke-width="1.4" class="sv-ring"/>' +
      '<rect x="' + (cx - 46) + '" y="' + (cy - 46) + '" width="92" height="92" transform="rotate(45 ' + cx + ' ' + cy + ')" fill="none" stroke="' + el.color + '" stroke-opacity="0.55" stroke-width="1.4" class="sv-ring"/>' +
      petals +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + tip.x + '" y2="' + tip.y + '" stroke="#f6dc88" stroke-width="3" stroke-linecap="round" class="sv-accent-gold"/>' +
      '<circle cx="' + tip.x + '" cy="' + tip.y + '" r="5" fill="#fff0b8" class="sv-dot-active"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="20" fill="#0d1226" stroke="' + el.color + '" stroke-width="2" class="sv-center-orb"/>' +
      '<text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" font-size="11" font-weight="700" class="sv-txt-strong">' + esc(el.th) + '</text>' +
      '<text x="' + cx + '" y="196" text-anchor="middle" font-size="10" class="sv-txt">ทิศ' + esc(dirStr) + ' · พลังธาตุ' + esc(el.th) + '</text>';

    return svgShell(280, 215, 'direction-mandala', 'แผนผังทิศมงคล ทิศ' + esc(dirStr), body);
  }

  // =========================================================================
  // EXTRAS (5 methods)
  // =========================================================================

  function tarotFrame(opts) {
    var o = obj(opts);
    var id = Math.round(num(o.id, 0));
    var sym = esc(o.symbol || '✦');
    var oriRaw = String(o.orientation || 'upright').toLowerCase();
    var isRev = oriRaw.indexOf('rev') !== -1 || oriRaw.indexOf('กลับ') !== -1;

    var gBg = uid('tf-bg');
    var borderCol = isRev ? '#8b5cf6' : '#d4af37';
    var triPts = isRev ? '90,152 126,86 54,86' : '90,74 126,140 54,140';
    var badgeTxt = isRev ? '▽ กลับหัว' : '△ ตั้งตรง';

    var body =
      '<defs><linearGradient id="' + gBg + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#1c1440"/><stop offset="100%" stop-color="#090d1f"/></linearGradient></defs>' +
      '<rect x="6" y="6" width="168" height="228" rx="16" fill="url(#' + gBg + ')" stroke="' + borderCol + '" stroke-width="2.2" class="sv-card-bg"/>' +
      '<rect x="14" y="14" width="152" height="212" rx="11" fill="none" stroke="' + borderCol + '" stroke-opacity="0.4" stroke-dasharray="4 3" class="sv-ring"/>' +
      '<circle cx="90" cy="112" r="46" fill="none" stroke="' + borderCol + '" stroke-opacity="0.35" class="sv-ring"/>' +
      '<polygon points="' + triPts + '" fill="rgba(212,175,55,0.12)" stroke="' + borderCol + '" stroke-width="2" class="' + (isRev ? 'sv-accent-amethyst' : 'sv-accent-gold') + '"/>' +
      '<text x="90" y="34" text-anchor="middle" font-size="10" font-weight="700" class="sv-txt-muted">NO. ' + (id < 10 ? '0' : '') + id + '</text>' +
      '<text x="90" y="119" text-anchor="middle" font-size="24" class="sv-txt-strong">' + sym + '</text>' +
      '<rect x="38" y="188" width="104" height="24" rx="12" fill="rgba(255,255,255,0.06)" stroke="' + borderCol + '" class="sv-pill"/>' +
      '<text x="90" y="203.5" text-anchor="middle" font-size="10.5" font-weight="700" class="sv-txt">' + badgeTxt + '</text>';

    return svgShell(180, 240, 'tarot-frame', 'กรอบไพ่ทาโรต์ #' + id + ' ' + badgeTxt, body);
  }

  function pickFortuneWave(opts) {
    var o = obj(opts);
    var pos = clamp(Math.round(num(o.pos, 1)), 0, 99);
    var slug = String(o.slug || 'star-card');
    var seed = hashStr(slug + ':' + pos);

    var gBg = uid('pfw-bg');
    var pct = 82 + (seed % 16);
    var pts = [];
    for (var i = 0; i < 5; i += 1) {
      var h = hashStr(slug + ':' + i);
      var x = 44 + i * 58;
      var y = 112 - Math.round(((h % 60) + i * 10) * 0.72);
      pts.push({ x: x, y: clamp(y, 34, 122) });
    }
    var polyStr = pts.map(function (p) { return p.x + ',' + p.y; }).join(' ');
    var stars = '';
    for (var s = 0; s < pts.length; s += 1) {
      stars += '<circle cx="' + pts[s].x + '" cy="' + pts[s].y + '" r="' + (s === 4 ? '7.5' : '4.5') + '" fill="' + (s === 4 ? '#34d399' : '#fff0b8') + '" stroke="#0d1226" stroke-width="1.6" class="sv-dot-active"/>';
    }

    var body =
      '<defs><linearGradient id="' + gBg + '" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#1b1442"/><stop offset="100%" stop-color="#090d1f"/></linearGradient></defs>' +
      '<rect x="4" y="4" width="312" height="167" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<polyline points="' + polyStr + '" fill="none" stroke="rgba(52,211,153,0.55)" stroke-dasharray="3 3" stroke-width="1.5" class="sv-accent-emerald"/>' +
      '<path d="' + smoothPath(pts) + '" fill="none" stroke="#f6dc88" stroke-width="2.8" class="sv-accent-gold"/>' +
      stars +
      '<rect x="34" y="134" width="252" height="24" rx="12" fill="rgba(212,175,55,0.14)" stroke="rgba(212,175,55,0.45)" class="sv-pill"/>' +
      '<text x="160" y="149.5" text-anchor="middle" font-size="10.5" font-weight="700" class="sv-txt-strong">พลังมงคล ' + pct + '% · กลุ่มดาวประจำใบที่ ' + (pos + 1) + '</text>';

    return svgShell(320, 175, 'pick-fortune-wave', 'คลื่นความมงคลประจำไพ่ ' + pct + '%', body);
  }

  function memberCrest(opts) {
    var o = obj(opts);
    var el = resolveElement(o.element || 'ไฟ');
    var rarity = String(o.rarity || 'rare').toLowerCase();
    var isLegend = rarity.indexOf('legend') !== -1;
    var isEpic = rarity.indexOf('epic') !== -1;
    var isRare = rarity.indexOf('rare') !== -1;

    var gBg = uid('mc-bg');
    var frameCol = isLegend ? '#f6dc88' : (isEpic ? '#8b5cf6' : (isRare ? '#38bdf8' : '#d4af37'));
    var crown = isLegend || isEpic
      ? '<polygon points="80,14 86,25 74,25" fill="' + frameCol + '"/><circle cx="80" cy="80" r="64" fill="none" stroke="' + frameCol + '" stroke-dasharray="3 4" stroke-opacity="0.6" class="sv-ring"/>'
      : '';

    var sigil = '<polygon points="80,50 106,96 54,96" fill="rgba(212,175,55,0.16)" stroke="' + el.color + '" stroke-width="2.2"/>';
    if (el.key === 'water') {
      sigil = '<polygon points="80,100 106,54 54,54" fill="rgba(56,189,248,0.18)" stroke="' + el.color + '" stroke-width="2.2"/>';
    } else if (el.key === 'air') {
      sigil = '<polygon points="80,50 106,96 54,96" fill="rgba(139,92,246,0.18)" stroke="' + el.color + '" stroke-width="2.2"/><line x1="62" y1="68" x2="98" y2="68" stroke="' + el.color + '" stroke-width="2"/>';
    } else if (el.key === 'earth') {
      sigil = '<polygon points="80,100 106,54 54,54" fill="rgba(52,211,153,0.18)" stroke="' + el.color + '" stroke-width="2.2"/><line x1="62" y1="82" x2="98" y2="82" stroke="' + el.color + '" stroke-width="2"/>';
    }

    var body =
      '<defs><radialGradient id="' + gBg + '" cx="50%" cy="46%" r="55%"><stop offset="0%" stop-color="#20164a"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<circle cx="80" cy="80" r="74" fill="url(#' + gBg + ')" stroke="' + frameCol + '" stroke-width="2.2" class="sv-card-bg"/>' +
      crown +
      '<polygon points="80,24 128,52 128,108 80,136 32,108 32,52" fill="none" stroke="' + frameCol + '" stroke-opacity="0.55" stroke-width="1.6" class="sv-ring"/>' +
      sigil +
      '<text x="80" y="122" text-anchor="middle" font-size="10" font-weight="700" class="sv-txt-strong">ธาตุ' + esc(el.th) + ' · ' + esc(rarity.toUpperCase()) + '</text>';

    return svgShell(160, 160, 'member-crest', 'ตราประจำธาตุ' + esc(el.th) + ' ระดับ ' + esc(rarity), body);
  }

  function lunarDial(opts) {
    var o = obj(opts);
    var active = o.active !== false;
    var daysToNext = clamp(Math.round(num(o.daysToNext, 4)), 0, 29);
    var zodiac = esc(o.zodiac || 'กรกฎ');
    var gBg = uid('ld-bg');
    var cx = 100;
    var cy = 78;

    var innerCurve = Math.round(clamp(1 - daysToNext / 15, -1, 1) * 30);
    var sweepFlag = innerCurve >= 0 ? 0 : 1;
    var rx = Math.max(4, Math.abs(innerCurve));
    var moonPath = 'M ' + cx + ' ' + (cy - 34) + ' A 34 34 0 1 1 ' + cx + ' ' + (cy + 34) + ' A ' + rx + ' 34 0 1 ' + sweepFlag + ' ' + cx + ' ' + (cy - 34) + ' Z';

    var body =
      '<defs><radialGradient id="' + gBg + '" cx="50%" cy="46%" r="60%"><stop offset="0%" stop-color="#1b1442"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<rect x="4" y="4" width="192" height="172" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="48" fill="none" stroke="' + (active ? '#d4af37' : 'rgba(255,255,255,0.22)') + '" stroke-dasharray="4 4" stroke-width="1.6" class="sv-ring"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="35" fill="#140e30" stroke="#fff0b8" stroke-width="1.6" class="sv-node"/>' +
      '<path d="' + moonPath + '" fill="' + (active ? '#f6dc88' : '#94a3b8') + '" class="sv-accent-gold"/>' +
      '<text x="' + cx + '" y="144" text-anchor="middle" font-size="10.5" font-weight="700" class="sv-txt-strong">จันทร์ราศี' + zodiac + '</text>' +
      '<text x="' + cx + '" y="160" text-anchor="middle" font-size="9.5" class="sv-txt-muted">' + (daysToNext === 0 ? 'จันทร์เพ็ญเต็มดวงวันนี้' : ('อีก ' + daysToNext + ' วันสู่จันทร์เต็มดวง')) + '</text>';

    return svgShell(200, 180, 'lunar-dial', 'หน้าปัดดวงจันทร์ราศี' + zodiac, body);
  }

  function quizElementRadar(opts) {
    var o = obj(opts);
    var raw = o.counts;
    var f = 4;
    var a = 3;
    var w = 2;
    var e = 3;
    if (Array.isArray(raw)) {
      f = num(raw[0], 4);
      e = num(raw[1], 3);
      a = num(raw[2], 3);
      w = num(raw[3], 2);
    } else if (raw && typeof raw === 'object') {
      f = num(raw.fire !== undefined ? raw.fire : raw['ไฟ'], 4);
      a = num(raw.air !== undefined ? raw.air : raw['ลม'], 3);
      w = num(raw.water !== undefined ? raw.water : raw['น้ำ'], 2);
      e = num(raw.earth !== undefined ? raw.earth : raw['ดิน'], 3);
    }

    var maxVal = Math.max(4, f, a, w, e);
    var birth = resolveElement(o.birthElement || 'ไฟ');
    var gBg = uid('qer-bg');
    var cx = 140;
    var cy = 104;
    var maxR = 68;

    function normPt(val, deg) {
      return polar(cx, cy, maxR * clamp(val / maxVal, 0.2, 1), deg);
    }

    var qTop = normPt(f, 0);
    var qRight = normPt(a, 90);
    var qBot = normPt(w, 180);
    var qLeft = normPt(e, 270);
    var quizPoly = qTop.x + ',' + qTop.y + ' ' + qRight.x + ',' + qRight.y + ' ' + qBot.x + ',' + qBot.y + ' ' + qLeft.x + ',' + qLeft.y;

    var bf = birth.key === 'fire' ? maxVal : maxVal * 0.45;
    var ba = birth.key === 'air' ? maxVal : maxVal * 0.45;
    var bw = birth.key === 'water' ? maxVal : maxVal * 0.45;
    var be = birth.key === 'earth' ? maxVal : maxVal * 0.45;
    var bPts = [normPt(bf, 0), normPt(ba, 90), normPt(bw, 180), normPt(be, 270)]
      .map(function (p) { return p.x + ',' + p.y; }).join(' ');

    var body =
      '<defs><radialGradient id="' + gBg + '" cx="50%" cy="48%" r="60%"><stop offset="0%" stop-color="#19133e"/><stop offset="100%" stop-color="#090d1f"/></radialGradient></defs>' +
      '<rect x="4" y="4" width="272" height="207" rx="18" fill="url(#' + gBg + ')" class="sv-card-bg"/>' +
      '<polygon points="140,36 208,104 140,172 72,104" fill="none" stroke="rgba(212,175,55,0.24)" stroke-dasharray="3 3" class="sv-grid"/>' +
      '<polygon points="140,70 174,104 140,138 106,104" fill="none" stroke="rgba(212,175,55,0.18)" class="sv-grid"/>' +
      '<line x1="140" y1="36" x2="140" y2="172" stroke="rgba(255,255,255,0.12)" class="sv-axis"/>' +
      '<line x1="72" y1="104" x2="208" y2="104" stroke="rgba(255,255,255,0.12)" class="sv-axis"/>' +
      '<polygon points="' + quizPoly + '" fill="rgba(212,175,55,0.28)" stroke="#f6dc88" stroke-width="2" class="sv-accent-gold"/>' +
      '<polygon points="' + bPts + '" fill="none" stroke="#34d399" stroke-width="1.6" stroke-dasharray="4 3" class="sv-accent-emerald"/>' +
      '<text x="140" y="24" text-anchor="middle" font-size="10.5" font-weight="700" class="sv-txt">🔥 ไฟ (' + f + ')</text>' +
      '<text x="242" y="108" text-anchor="middle" font-size="10.5" font-weight="700" class="sv-txt">💨 ลม (' + a + ')</text>' +
      '<text x="140" y="192" text-anchor="middle" font-size="10.5" font-weight="700" class="sv-txt">💧 น้ำ (' + w + ')</text>' +
      '<text x="38" y="108" text-anchor="middle" font-size="10.5" font-weight="700" class="sv-txt">🪨 ดิน (' + e + ')</text>' +
      '<text x="140" y="206" text-anchor="middle" font-size="8.8" class="sv-txt-muted">เส้นทึบ: ธาตุนิสัย · เส้นประ: ธาตุเกิด (' + esc(birth.th) + ')</text>';

    return svgShell(280, 215, 'quiz-element-radar', 'เรดาร์ 4 ธาตุจากแบบทดสอบ', body);
  }

  function showHitTip(hitEl) {
    if (!hitEl || typeof hitEl.getAttribute !== 'function') return;
    var tipText = hitEl.getAttribute('data-sv-tip');
    if (!tipText) return;
    var svgEl = hitEl.closest ? hitEl.closest('svg.sv-svg') : null;
    if (!svgEl) return;

    var hits = svgEl.querySelectorAll('.sv-hit');
    for (var i = 0; i < hits.length; i += 1) {
      if (hits[i] === hitEl) hits[i].classList.add('is-active');
      else hits[i].classList.remove('is-active');
    }

    var wrapEl = svgEl.closest ? (svgEl.closest('.sv-svg-wrap') || svgEl.closest('.sv-svg-card') || svgEl.parentNode) : svgEl.parentNode;
    if (!wrapEl || !wrapEl.ownerDocument) return;

    var bar = wrapEl.querySelector('.sv-tip-bar');
    if (!bar) {
      bar = wrapEl.ownerDocument.createElement('div');
      bar.className = 'sv-tip-bar';
      bar.setAttribute('role', 'status');
      bar.setAttribute('aria-live', 'polite');
      if (svgEl.nextSibling) wrapEl.insertBefore(bar, svgEl.nextSibling);
      else wrapEl.appendChild(bar);
    }
    bar.textContent = '✦ ' + tipText;
  }

  function bindInteractive(rootDoc) {
    var doc = rootDoc || (typeof document !== 'undefined' ? document : null);
    if (!doc || typeof doc.addEventListener !== 'function') return false;
    if (doc._svInteractiveBound) return true;
    doc._svInteractiveBound = true;

    function resolveTarget(ev) {
      var t = ev && ev.target;
      return t && t.closest ? t.closest('.sv-svg .sv-hit[data-sv-tip]') : null;
    }

    doc.addEventListener('mouseover', function (ev) {
      var hit = resolveTarget(ev);
      if (hit) showHitTip(hit);
    });
    doc.addEventListener('click', function (ev) {
      var hit = resolveTarget(ev);
      if (hit) showHitTip(hit);
    });
    doc.addEventListener('focusin', function (ev) {
      var hit = resolveTarget(ev);
      if (hit) showHitTip(hit);
    });
    doc.addEventListener('keydown', function (ev) {
      if (!ev || (ev.key !== 'Enter' && ev.key !== ' ')) return;
      var hit = resolveTarget(ev);
      if (hit) {
        if (typeof ev.preventDefault === 'function') ev.preventDefault();
        showHitTip(hit);
      }
    });
    return true;
  }

  var StarviaSVG = {
    bindInteractive: bindInteractive,
    // Mode 0 (10)
    natalAstrolabe: natalAstrolabe,
    dailyCompass: dailyCompass,
    enhancerCompass: enhancerCompass,
    domainRadar: domainRadar,
    rahuEclipse: rahuEclipse,
    luckyConstellation: luckyConstellation,
    lunarWave: lunarWave,
    lifeArcSpline: lifeArcSpline,
    thaksaWheel: thaksaWheel,
    tabMedallion: tabMedallion,
    // Mode 1 (5)
    synastryOrbit: synastryOrbit,
    singleLoveCompass: singleLoveCompass,
    loveTimingWave: loveTimingWave,
    threeStepArc: threeStepArc,
    fiveLayerRings: fiveLayerRings,
    // Mode 2 (5)
    auspEnergyGauge: auspEnergyGauge,
    weeklyAuraStrip: weeklyAuraStrip,
    bioClock24h: bioClock24h,
    rusikEnneagram: rusikEnneagram,
    directionMandala: directionMandala,
    // Extras (5)
    tarotFrame: tarotFrame,
    pickFortuneWave: pickFortuneWave,
    memberCrest: memberCrest,
    lunarDial: lunarDial,
    quizElementRadar: quizElementRadar
  };

  if (typeof window !== 'undefined') window.StarviaSVG = StarviaSVG;
  if (typeof globalThis !== 'undefined') globalThis.StarviaSVG = StarviaSVG;
  if (typeof module !== 'undefined' && module.exports) module.exports = StarviaSVG;
  if (typeof document !== 'undefined') bindInteractive(document);
})(typeof globalThis !== 'undefined' ? globalThis : this);
