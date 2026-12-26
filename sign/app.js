/* ==========================================================================
   도율파더 무료 서명(사인) 맛보기·연습기 — app.js
   · 순수 정적 JS (서버·유료 API·AI 호출 없음 · 이름은 브라우저 밖으로 나가지 않음)
   · HTML5 Canvas 서명 렌더링 — 무료 상업용 Google Fonts 24종 (한글 8 / 영문 8 / 이니셜 8)
   · 따라 쓰기 연습 패드 + 무료 PNG 저장(워터마크) + 크몽 맞춤 서명 전환 퍼널
   ========================================================================== */
(function () {
  'use strict';

  /* ── 0. 설정 상수 ─────────────────────────────────── */

  /* ★ 크몽 「맞춤 서명」 상품 판매 URL.
     상품 승인 후 이 주소 한 줄만 바꾸면 페이지의 CTA 버튼이 바로 교체됩니다.
     (승인 전에는 없는 번호를 만들지 않고 공식 링크 허브로 안전하게 연결) */
  var KMONG_SIGN_URL = 'https://doyulfather.github.io/';

  var WATERMARK = 'doyulfather.github.io/sign';
  var PREVIEW_W = 1200, PREVIEW_H = 420;   /* 미리보기·무료 저장 PNG (1200px) */
  var CARD_W = 600, CARD_H = 220;          /* 시안 카드 미리보기 캔버스 */
  var PRACTICE_W = 1200, PRACTICE_H = 520; /* 따라 쓰기 연습 패드 */

  /* ── 1. 서명 스타일 데이터 ────────────────────────── */

  var KINDS = {
    ko:      { label: '한글 서명',   sample: '김민수',     hint: '붓글씨·펜글씨 등 한글 8가지 손글씨 스타일이에요.' },
    en:      { label: '영문 필기체', sample: 'Minsoo Kim', hint: '캘리그라피·필기체 등 영문 8가지 스타일이에요. 한글 이름을 넣으시면 영문으로 자동 변환해 드려요! (다른 스펠링은 직접 영어로 입력 가능)' },
    initial: { label: '이니셜·심플', sample: 'MS',         hint: '영문 이니셜(예: MS)이나 짧은 닉네임에 어울리는 8가지 스타일이에요. 한글 이름을 넣으시면 영문으로 자동 변환해 드려요! (다른 스펠링은 직접 영어로 입력 가능)' }
  };

  /* weight: 폰트 굵기(로드된 굵기만 사용) · italic: 기울임 폰트 여부
     slant: 기본 기울기(도) · tracking: 기본 자간(%) · stroke: 기본 획 굵기(0~8) */
  var STYLES = [
    /* 한글 서명 8종 */
    { id: 'k1', kind: 'ko', name: '붓글씨 감성',   font: 'Nanum Brush Script', weight: 400, italic: false, slant: 8, tracking: 2, stroke: 1 },
    { id: 'k2', kind: 'ko', name: '단정한 펜글씨', font: 'Nanum Pen Script',   weight: 400, italic: false, slant: 5, tracking: 3, stroke: 1 },
    { id: 'k3', kind: 'ko', name: '우아한 캘리',   font: 'Grandiflora One',    weight: 400, italic: false, slant: 3, tracking: 5, stroke: 4 },
    { id: 'k4', kind: 'ko', name: '동글동글 개성', font: 'Hi Melody',          weight: 400, italic: false, slant: 3, tracking: 3, stroke: 1 },
    { id: 'k5', kind: 'ko', name: '또렷한 필기',   font: 'Gaegu',              weight: 700, italic: false, slant: 7, tracking: 2, stroke: 1 },
    { id: 'k6', kind: 'ko', name: '꽃길 서명',     font: 'Gamja Flower',       weight: 400, italic: false, slant: 5, tracking: 3, stroke: 1 },
    { id: 'k7', kind: 'ko', name: '힘찬 붓터치',   font: 'Yeon Sung',          weight: 400, italic: false, slant: 5, tracking: 2, stroke: 1 },
    { id: 'k8', kind: 'ko', name: '단아한 명조',   font: 'Gowun Batang',       weight: 700, italic: false, slant: 2, tracking: 5, stroke: 0 },

    /* 영문 필기체 8종 */
    { id: 'e1', kind: 'en', name: '클래식 캘리',     font: 'Great Vibes',    weight: 400, italic: false, slant: 0, tracking: 1, stroke: 1 },
    { id: 'e2', kind: 'en', name: '가벼운 모노라인', font: 'Sacramento',     weight: 400, italic: false, slant: 0, tracking: 2, stroke: 1 },
    { id: 'e3', kind: 'en', name: '굵은 붓 캘리',    font: 'Alex Brush',     weight: 400, italic: false, slant: 0, tracking: 1, stroke: 1 },
    { id: 'e4', kind: 'en', name: '우아한 필기',     font: 'Allura',         weight: 400, italic: false, slant: 0, tracking: 2, stroke: 1 },
    { id: 'e5', kind: 'en', name: '생동감 필기',     font: 'Dancing Script', weight: 600, italic: false, slant: 2, tracking: 1, stroke: 1 },
    { id: 'e6', kind: 'en', name: '캐주얼 굵은 펜',  font: 'Pacifico',       weight: 400, italic: false, slant: 5, tracking: 0, stroke: 0 },
    { id: 'e7', kind: 'en', name: '파리지앵 감성',   font: 'Parisienne',     weight: 400, italic: false, slant: 0, tracking: 2, stroke: 1 },
    { id: 'e8', kind: 'en', name: '격식 있는 로고',  font: 'Pinyon Script',  weight: 400, italic: false, slant: 0, tracking: 2, stroke: 1 },

    /* 이니셜·심플 8종 */
    { id: 'i1', kind: 'initial', name: '캘리 모노그램',   font: 'Pinyon Script',      weight: 400, italic: false, slant: 0, tracking: 5,  stroke: 1 },
    { id: 'i2', kind: 'initial', name: '클래식 모노그램', font: 'Mrs Saint Delafield', weight: 400, italic: false, slant: 0, tracking: 4,  stroke: 1 },
    { id: 'i3', kind: 'initial', name: '로맨틱 이니셜',   font: 'Herr Von Muellerhoff', weight: 400, italic: false, slant: 0, tracking: 5,  stroke: 2 },
    { id: 'i4', kind: 'initial', name: '로마 대문자',     font: 'Cinzel',             weight: 600, italic: false, slant: 0, tracking: 12, stroke: 0 },
    { id: 'i5', kind: 'initial', name: '이탤릭 세리프',   font: 'Playfair Display',   weight: 700, italic: true,  slant: 5, tracking: 8,  stroke: 0 },
    { id: 'i6', kind: 'initial', name: '모던 산스',       font: 'Montserrat',         weight: 800, italic: false, slant: 0, tracking: 12, stroke: 0 },
    { id: 'i7', kind: 'initial', name: '스포티 콘덴스드', font: 'Oswald',             weight: 700, italic: false, slant: 3, tracking: 8,  stroke: 0 },
    { id: 'i8', kind: 'initial', name: '우아한 이탤릭',   font: 'Cormorant Garamond', weight: 600, italic: true,  slant: 4, tracking: 8,  stroke: 0 }
  ];

  /* 글꼴이 아직 안 떴을 때 / 다른 문자권 텍스트를 쓸 때 대체 글꼴 */
  var FALLBACK = {
    ko: '"Noto Sans KR", "Apple SD Gothic Neo", sans-serif',
    en: '"Nanum Pen Script", "Noto Sans KR", cursive',
    initial: '"Yeon Sung", "Noto Sans KR", serif'
  };

  var WEIGHT_LABELS = ['가늘게', '가늘게', '보통', '보통', '보통', '굵게', '굵게', '아주 굵게', '아주 굵게'];

  /* ── 2. 상태 ──────────────────────────────────────── */

  var state = {
    name: '',
    kind: 'ko',
    styleId: 'k1',
    ink: '#1b1c20',
    inkName: '블랙',
    slant: 8,
    weight: 1,
    tracking: 2,
    deco: 'none',
    bg: 'transparent',
    guide: true
  };
  var userPickedKind = false;

  /* ── 3. DOM ───────────────────────────────────────── */

  var $ = function (id) { return document.getElementById(id); };

  var signName = $('signName');
  var nameChips = $('nameChips');
  var kindTabs = $('kindTabs');
  var kindHint = $('kindHint');
  var stylesGrid = $('stylesGrid');
  var previewStage = $('previewStage');
  var previewCanvas = $('previewCanvas');
  var stageLoading = $('stageLoading');
  var sampleWarn = $('sampleWarn');
  var inkSwatches = $('inkSwatches');
  var inkName = $('inkName');
  var slantRange = $('slantRange');
  var slantOut = $('slantOut');
  var weightRange = $('weightRange');
  var weightOut = $('weightOut');
  var trackRange = $('trackRange');
  var trackOut = $('trackOut');
  var decoBtns = $('decoBtns');
  var bgBtns = document.querySelectorAll('.bg-btn');
  var saveBtn = $('saveBtn');
  var saveHelpBtn = $('saveHelpBtn');
  var styleNameLabel = $('styleNameLabel');
  var practiceCanvas = $('practiceCanvas');
  var clearBtn = $('clearBtn');
  var guideBtn = $('guideBtn');
  var savePracticeBtn = $('savePracticeBtn');
  var ctaTitle = $('cta-title');
  var ctaMainLink = $('ctaMainLink');
  var toastEl = $('toast');
  var modalEl = $('saveModal');
  var modalImg = $('modalImg');
  var modalClose = $('modalClose');

  var previewCtx = previewCanvas.getContext('2d');
  var practiceCtx = practiceCanvas.getContext('2d');

  /* 연습 패드 가이드용 오프스크린 캔버스 */
  var guideCanvas = document.createElement('canvas');
  guideCanvas.width = PREVIEW_W; guideCanvas.height = PREVIEW_H;
  var guideCtx = guideCanvas.getContext('2d');

  /* ── 4. 공통 도우미 ───────────────────────────────── */

  function findStyle(id) {
    for (var i = 0; i < STYLES.length; i++) if (STYLES[i].id === id) return STYLES[i];
    return STYLES[0];
  }
  function stylesOfKind(kind) {
    return STYLES.filter(function (s) { return s.kind === kind; });
  }
  function currentStyle() { return findStyle(state.styleId); }

  /* ── 4-1. 한글 → 영문 로마자 · 이니셜 자동 변환 ─────── */

  /* 대표 성씨 관용 표기 (국어의 로마자 표기법 관용을 반영) */
  var SURNAMES = {
    '김': 'Kim', '이': 'Lee', '박': 'Park', '최': 'Choi', '정': 'Jung', '강': 'Kang',
    '조': 'Cho', '윤': 'Yoon', '장': 'Jang', '임': 'Lim', '한': 'Han', '오': 'Oh',
    '서': 'Seo', '신': 'Shin', '권': 'Kwon', '황': 'Hwang', '안': 'Ahn', '송': 'Song',
    '류': 'Ryu', '유': 'Yoo', '홍': 'Hong', '전': 'Jeon', '고': 'Ko', '문': 'Moon',
    '양': 'Yang', '손': 'Son', '배': 'Bae', '백': 'Baek', '허': 'Heo', '남': 'Nam',
    '심': 'Shim', '노': 'Noh', '하': 'Ha', '곽': 'Kwak', '성': 'Seong', '차': 'Cha',
    '주': 'Joo', '우': 'Woo', '구': 'Koo', '민': 'Min', '진': 'Jin', '나': 'Na',
    '지': 'Ji', '엄': 'Eom', '채': 'Chae', '원': 'Won', '천': 'Chun', '방': 'Bang',
    '공': 'Kong', '현': 'Hyun', '함': 'Ham', '변': 'Byun', '염': 'Yeom', '여': 'Yeo',
    '추': 'Chu', '도': 'Do', '소': 'So', '석': 'Seok', '선': 'Seon', '설': 'Seol',
    '마': 'Ma', '길': 'Gil', '연': 'Yeon', '위': 'Wi', '표': 'Pyo', '명': 'Myung',
    '기': 'Ki', '반': 'Ban', '왕': 'Wang', '금': 'Geum', '옥': 'Ok', '육': 'Yook',
    '인': 'In', '맹': 'Maeng', '탁': 'Tak', '국': 'Kook', '어': 'Eo', '은': 'Eun',
    '편': 'Pyun', '용': 'Yong', '예': 'Ye', '경': 'Kyung', '복': 'Bok', '계': 'Kye',
    '피': 'Pi', '두': 'Doo', '감': 'Kam', '제': 'Je'
  };
  var COMPOUND_SURNAMES = {
    '남궁': 'Namgung', '황보': 'Hwangbo', '제갈': 'Jegal', '사공': 'Sagong',
    '선우': 'Sunwoo', '서문': 'Seomun', '독고': 'Dokgo', '동방': 'Dongbang'
  };

  /* 국어의 로마자 표기법 — 초성 19 / 중성 21 / 종성 28 */
  var CHO_RR  = ['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'];
  var JUNG_RR = ['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
  var JONG_RR = ['','k','k','ks','n','nj','nh','t','l','k','lm','lb','ls','lt','lp','lh','m','p','bs','t','t','ng','t','t','k','t','p','t'];

  var HANGUL_SYL_RE = /[가-힣]/;
  var HANGUL_ANY_RE = /[가-힣ㄱ-ㅎㅏ-ㅣ]/;

  function syllableRR(ch) {
    var c = ch.charCodeAt(0);
    if (c < 0xAC00 || c > 0xD7A3) return ch;
    var n = c - 0xAC00;
    return CHO_RR[Math.floor(n / 588)] + JUNG_RR[Math.floor((n % 588) / 28)] + JONG_RR[n % 28];
  }

  function romanizeWord(word) {
    var out = '';
    for (var i = 0; i < word.length; i++) out += syllableRR(word.charAt(i));
    return out;
  }

  function capFirst(s) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';
  }

  /* "김민수" · "김 민수" → 성(관용 표기) + 이름(로마자) 분리 */
  function splitKoreanName(raw) {
    var joined = raw.replace(/\s+/g, '');
    if (!joined) return null;
    if (joined.length === 1) return { surname: '', given: joined };
    if (joined.length >= 3 && COMPOUND_SURNAMES[joined.slice(0, 2)]) {
      return { surname: joined.slice(0, 2), given: joined.slice(2) };
    }
    return { surname: joined.charAt(0), given: joined.slice(1) };
  }

  /**
   * 한글 이름 → 영문 로마자 (이름 먼저 + 성, 예: 김민수 → "Minsoo Kim")
   * 이미 영문인 입력은 그대로 돌려준다.
   */
  function toEnglishName(raw) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    if (!HANGUL_SYL_RE.test(s)) return s;   /* 이미 영문(또는 한글 음절 없음) → 그대로 */
    if (!/^[가-힣\s]+$/.test(s)) {
      /* 한글·영문이 섞인 입력은 한글 부분만 음절별로 변환 */
      return s.replace(/[가-힣]+/g, function (w) { return capFirst(romanizeWord(w)); });
    }
    var parts = splitKoreanName(s);
    if (!parts) return s;
    var givenEn = capFirst(romanizeWord(parts.given));
    if (!parts.surname) return givenEn || s;
    var surEn = SURNAMES[parts.surname] || capFirst(romanizeWord(parts.surname));
    return givenEn ? (givenEn + ' ' + surEn) : surEn;
  }

  /**
   * 한글 이름 → 이니셜 (이름 글자마다 첫 글자, 예: 김민수 → "MS", 박지영 → "JY")
   * 이미 영문인 입력은 그대로 돌려준다.
   */
  function toInitials(raw) {
    var s = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!s) return '';
    if (!HANGUL_SYL_RE.test(s)) return s;
    var syls = s.replace(/[^가-힣]/g, '');
    var parts = splitKoreanName(syls);
    if (!parts) return s;
    var src = parts.given || parts.surname;
    var out = '';
    for (var i = 0; i < src.length; i++) {
      var r = syllableRR(src.charAt(i));
      if (r) out += r.charAt(0).toUpperCase();
    }
    return out || s;
  }

  /** 탭(kind)에 맞게 화면에 그릴 텍스트를 돌려준다. 입력칸의 원래 값(state.name)은 건드리지 않는다. */
  function textForKind(name, kind) {
    var nm = String(name || '').replace(/\s+/g, ' ').trim();
    if (!nm) return KINDS[kind].sample;
    if (!HANGUL_SYL_RE.test(nm)) return nm;   /* 영문·숫자 등은 깨지지 않게 그대로 */
    if (kind === 'en') return toEnglishName(nm) || nm;
    if (kind === 'initial') return toInitials(nm) || nm;
    return nm;                                 /* 한글 서명 탭 → 원래 한글 그대로 */
  }

  function currentText() {
    return textForKind(state.name, state.kind);
  }
  function fontSpec(s, size) {
    return (s.italic ? 'italic ' : '') + s.weight + ' ' + size + 'px "' + s.font + '", ' + FALLBACK[s.kind];
  }

  /* ── 5. 서명 렌더러 (Canvas) ───────────────────────── */

  /**
   * 캔버스에 서명을 그린다.
   * o = { ink, slant, weight, tracking, deco, bg('transparent'|'white'|'none'), watermark }
   */
  function paintSignature(ctx, W, H, text, style, o) {
    o = o || {};
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    if (o.bg === 'white') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
    }

    var ink = o.ink || '#1b1c20';
    var slant = typeof o.slant === 'number' ? o.slant : style.slant;
    var weight = typeof o.weight === 'number' ? o.weight : style.stroke;
    var trackingPct = typeof o.tracking === 'number' ? o.tracking : style.tracking;
    var deco = o.deco || 'none';

    var chars = Array.from(text || ' ');
    var n = chars.length;

    var maxW = W * (deco === 'swash' ? 0.68 : (deco === 'curve' ? 0.76 : 0.80));
    var size = H * 0.50;
    var maxSize = H * 0.70;

    function layout(sz) {
      ctx.font = fontSpec(style, sz);
      var tr = sz * (trackingPct / 100);
      var widths = [];
      var total = 0;
      for (var i = 0; i < n; i++) {
        var cw = ctx.measureText(chars[i]).width;
        widths.push(cw);
        total += cw;
      }
      total += tr * Math.max(0, n - 1);
      return { tr: tr, widths: widths, total: total };
    }

    var L = layout(size);
    if (L.total > maxW) {
      size = size * maxW / L.total;
      L = layout(size);
    } else if (L.total < maxW * 0.5 && size < maxSize) {
      var grow = Math.min((maxW * 0.72) / L.total, maxSize / size);
      if (grow > 1.02) { size = size * grow; L = layout(size); }
    }

    /* 상·하 여백: 위아래로 꼬리(플러리시)가 길게 뻗는 이니셜 스크립트(Mrs Saint Delafield,
       Herr Von Muellerhoff 등)도 윗부분이 잘리지 않도록 0.12H / 0.10H 를 확보한다 */
    var padTop = H * 0.12;
    var padBottom = H * 0.10;
    var usableH = H - padTop - padBottom;

    function vMetrics(sz) {
      ctx.font = fontSpec(style, sz);
      var mm = ctx.measureText(text);
      return {
        asc: mm.actualBoundingBoxAscent || sz * 0.76,
        desc: mm.actualBoundingBoxDescent || sz * 0.24
      };
    }

    var v = vMetrics(size);
    /* 잉크 높이(위+아래)가 세로 여유를 넘으면 글자 크기를 줄여서 맞춘다
       (예: 이니셜 2자 'JY'·'SY'·'YH'·'YJ' — 클래식 모노그램·로맨틱 이니셜) */
    var fitTries = 0;
    while (v.asc + v.desc > usableH && fitTries < 4 && size > 14) {
      size = size * (usableH / (v.asc + v.desc)) * 0.97;
      L = layout(size);
      v = vMetrics(size);
      fitTries++;
    }

    /* 세로 위치: 실제 잉크 범위(위·아래)로 가운데 정렬 — 위아래 경계를 모두 지킨다 */
    var asc = v.asc;
    var desc = v.desc;
    var cy = H * 0.47;
    var baseline = cy + (asc - desc) / 2;
    if (baseline - asc < padTop) baseline = padTop + asc;
    if (baseline + desc > H - padBottom) baseline = H - padBottom - desc;

    var startX = (W - L.total) / 2;

    /* 기울기: 기준선 중심으로 전단(shear) 변환 — 양수면 오른쪽으로 기움 */
    ctx.translate(W / 2, baseline);
    ctx.transform(1, 0, -Math.tan(slant * Math.PI / 180), 1, 0, 0);
    ctx.translate(-W / 2, -baseline);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    var strokeW = size * (weight / 8) * 0.045;

    var x = startX;
    for (var i = 0; i < n; i++) {
      if (strokeW > 0.25) {
        ctx.lineWidth = strokeW;
        ctx.strokeText(chars[i], x, baseline);
      }
      ctx.fillText(chars[i], x, baseline);
      x += L.widths[i] + L.tr;
    }

    /* 밑줄 장식 */
    if (deco !== 'none') {
      var xL = startX - size * 0.03;
      var xR = startX + L.total;
      var yB = baseline + size * 0.115;
      ctx.lineWidth = Math.max(1.6, size * 0.035);
      ctx.beginPath();
      if (deco === 'line') {
        ctx.moveTo(xL, yB);
        ctx.lineTo(xR + size * 0.04, yB - size * 0.012);
      } else if (deco === 'curve') {
        ctx.moveTo(xL, yB - size * 0.03);
        ctx.quadraticCurveTo((xL + xR) / 2, yB + size * 0.18, xR + size * 0.07, yB - size * 0.06);
      } else if (deco === 'swash') {
        ctx.moveTo(xL, yB);
        ctx.lineTo(xR + size * 0.01, yB - size * 0.005);
        ctx.bezierCurveTo(xR + size * 0.10, yB - size * 0.01, xR + size * 0.17, yB - size * 0.09, xR + size * 0.24, yB - size * 0.33);
      }
      ctx.stroke();
    }

    ctx.restore();

    /* 워터마크 (무료 저장본 전용 · 기울기 변환 밖) */
    if (o.watermark) {
      var ws = Math.max(11, Math.round(H * 0.036));
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.font = '500 ' + ws + 'px "Noto Sans KR", "Apple SD Gothic Neo", sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = o.bg === 'white' ? 'rgba(60,64,80,.42)' : 'rgba(64,70,88,.55)';
      ctx.fillText(WATERMARK, W - Math.round(H * 0.05), H - Math.round(H * 0.045));
      ctx.restore();
    }
  }

  function optsFor(kindDefaults) {
    if (kindDefaults) {
      var s = currentStyle();
      return {
        ink: state.ink,
        slant: s.slant,
        weight: s.stroke,
        tracking: s.tracking,
        deco: state.deco,
        bg: 'transparent',
        watermark: false
      };
    }
    return {
      ink: state.ink,
      slant: state.slant,
      weight: state.weight,
      tracking: state.tracking,
      deco: state.deco,
      bg: 'transparent',
      watermark: true
    };
  }

  /* ── 6. 렌더링 ────────────────────────────────────── */

  function renderPreviewNow() {
    paintSignature(previewCtx, PREVIEW_W, PREVIEW_H, currentText(), currentStyle(), optsFor(false));
    var s = currentStyle();
    previewCanvas.setAttribute('aria-label', currentText() + ' 서명 미리보기 — ' + s.name + ' 스타일');
    sampleWarn.hidden = state.name.trim() !== '';
    styleNameLabel.textContent = s.name;
  }

  function buildCards() {
    stylesGrid.innerHTML = '';
    stylesOfKind(state.kind).forEach(function (s) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'style-card';
      btn.setAttribute('data-style', s.id);
      btn.setAttribute('aria-pressed', s.id === state.styleId ? 'true' : 'false');

      var cv = document.createElement('canvas');
      cv.width = CARD_W; cv.height = CARD_H;
      cv.className = 'style-canvas';
      cv.setAttribute('aria-hidden', 'true');

      var meta = document.createElement('span');
      meta.className = 'style-meta';
      var nm = document.createElement('span');
      nm.className = 'style-name';
      nm.textContent = s.name;
      var ck = document.createElement('span');
      ck.className = 'style-check';
      ck.setAttribute('aria-hidden', 'true');
      ck.textContent = '✓';
      meta.appendChild(nm); meta.appendChild(ck);

      btn.appendChild(cv); btn.appendChild(meta);
      stylesGrid.appendChild(btn);
    });
    renderCards();
  }

  function renderCards() {
    var text = currentText();
    var list = stylesGrid.children;
    for (var i = 0; i < list.length; i++) {
      var btn = list[i];
      var s = findStyle(btn.getAttribute('data-style'));
      var selected = s.id === state.styleId;
      var ctx = btn.querySelector('canvas').getContext('2d');
      paintSignature(ctx, CARD_W, CARD_H, text, s, {
        ink: state.ink,
        slant: selected ? state.slant : s.slant,
        weight: selected ? state.weight : s.stroke,
        tracking: selected ? state.tracking : s.tracking,
        deco: state.deco,
        bg: 'transparent',
        watermark: false
      });
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    }
  }

  function renderGuide() {
    paintSignature(guideCtx, PREVIEW_W, PREVIEW_H, currentText(), currentStyle(), {
      ink: 'rgba(100,112,136,0.30)',
      slant: state.slant,
      weight: state.weight,
      tracking: state.tracking,
      deco: state.deco,
      bg: 'transparent',
      watermark: false
    });
  }

  /* ── 7. 따라 쓰기 연습 패드 ───────────────────────── */

  var strokes = [];
  var activeStroke = null;
  var drawing = false;

  function drawRuledLines(ctx) {
    ctx.strokeStyle = '#e8ebf1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(36, 120); ctx.lineTo(PRACTICE_W - 36, 120);
    ctx.moveTo(36, 400); ctx.lineTo(PRACTICE_W - 36, 400);
    ctx.stroke();
  }

  function drawStrokes(ctx) {
    if (!strokes.length) return;
    ctx.strokeStyle = state.ink;
    ctx.fillStyle = state.ink;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (var i = 0; i < strokes.length; i++) {
      var st = strokes[i];
      if (!st.length) continue;
      if (st.length === 1) {
        ctx.beginPath();
        ctx.arc(st[0].x, st[0].y, 4, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(st[0].x, st[0].y);
      for (var j = 1; j < st.length; j++) ctx.lineTo(st[j].x, st[j].y);
      ctx.stroke();
    }
  }

  function drawPracticeBase() {
    var ctx = practiceCtx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, PRACTICE_W, PRACTICE_H);
    ctx.fillStyle = '#fffefb';
    ctx.fillRect(0, 0, PRACTICE_W, PRACTICE_H);
    drawRuledLines(ctx);
    if (state.guide) ctx.drawImage(guideCanvas, 0, 52, PRACTICE_W, 416);
    drawStrokes(ctx);
  }

  function redrawPractice() {
    renderGuide();
    drawPracticeBase();
  }

  function padPoint(e) {
    var r = practiceCanvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (PRACTICE_W / r.width),
      y: (e.clientY - r.top) * (PRACTICE_H / r.height)
    };
  }

  function padDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    drawing = true;
    activeStroke = [];
    strokes.push(activeStroke);
    try { practiceCanvas.setPointerCapture(e.pointerId); } catch (err) {}
    var p = padPoint(e);
    activeStroke.push(p);
    var ctx = practiceCtx;
    ctx.fillStyle = state.ink;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function padMove(e) {
    if (!drawing || !activeStroke) return;
    if (e.pointerType === 'mouse' && e.buttons === 0) { padEnd(e); return; }
    e.preventDefault();
    var p = padPoint(e);
    var prev = activeStroke[activeStroke.length - 1];
    activeStroke.push(p);
    var ctx = practiceCtx;
    ctx.strokeStyle = state.ink;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  function padEnd(e) {
    if (!drawing) return;
    drawing = false;
    activeStroke = null;
    try { practiceCanvas.releasePointerCapture(e.pointerId); } catch (err) {}
  }

  /* ── 8. UI 동기화 ─────────────────────────────────── */

  function syncPressed(container, attr, value) {
    if (!container || !container.querySelectorAll) return;
    var btns = container.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute(attr) === value ? 'true' : 'false');
    }
  }

  function syncTabs() {
    var btns = kindTabs.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-kind') === state.kind ? 'true' : 'false');
    }
  }

  function syncControls() {
    slantRange.value = state.slant;
    slantOut.textContent = state.slant + '°';
    weightRange.value = state.weight;
    weightOut.textContent = WEIGHT_LABELS[state.weight] || '보통';
    trackRange.value = state.tracking;
    trackOut.textContent = state.tracking === 0 ? '기본' : state.tracking + '%';
    inkName.textContent = state.inkName;
    syncPressed(inkSwatches, 'data-ink', state.ink);
    syncPressed(decoBtns, 'data-deco', state.deco);
    for (var i = 0; i < bgBtns.length; i++) {
      bgBtns[i].setAttribute('aria-pressed', bgBtns[i].getAttribute('data-bg') === state.bg ? 'true' : 'false');
    }
    previewStage.classList.toggle('checker', state.bg === 'transparent');
    previewStage.classList.toggle('white', state.bg === 'white');
    guideBtn.setAttribute('aria-pressed', state.guide ? 'true' : 'false');
    guideBtn.textContent = state.guide ? '👁 가이드 숨기기' : '👁 가이드 보기';
    styleNameLabel.textContent = currentStyle().name;
  }

  function updateCTA() {
    var nm = state.name.replace(/\s+/g, ' ').trim() || '내 이름';
    ctaTitle.textContent = '✍️ ';
    var b = document.createElement('b');
    b.textContent = '"' + nm + '"';
    ctaTitle.appendChild(b);
    ctaTitle.appendChild(document.createTextNode(' 평생 쓰는 진짜 맞춤 사인, 9,000원에 받아 가세요!'));
  }

  function updateHints() {
    var t = state.name.trim();
    var hasHangul = HANGUL_ANY_RE.test(t);
    var hasLatin = /[A-Za-z]/.test(t);
    var msg = KINDS[state.kind].hint;
    var warn = false;
    if (t) {
      if (state.kind !== 'ko' && HANGUL_SYL_RE.test(t)) {
        /* 한글 이름 → 영문/이니셜 자동 변환 안내 */
        var conv = currentText();
        msg = '한글 이름을 ' + (state.kind === 'initial' ? '이니셜 ' : '영문 ') + '“' + conv + '”(으)로 자동 변환했어요! 다른 스펠링은 직접 영어로 입력할 수 있어요.';
      } else if (state.kind === 'ko' && hasLatin && !hasHangul) {
        msg = '영문 이름은 ‘영문 필기체’ 탭이 더 잘 어울려요.';
        warn = true;
      } else if (state.kind === 'initial' && hasLatin && t.replace(/\s/g, '').length > 4) {
        msg = '이니셜·심플은 2~4글자 짧은 이니셜에 가장 잘 어울려요.';
      }
    }
    kindHint.textContent = msg;
    kindHint.classList.toggle('warn', warn);
  }

  /* ── 9. 폰트 로드 후 렌더 ─────────────────────────── */

  var fontSeq = 0;
  var fontTimer = 0;
  var fontsShown = false;

  function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var text = currentText() + ' ' + KINDS[state.kind].sample + ' MS 김민수 0123456789 ' + WATERMARK;
    var jobs = [];
    var list = stylesOfKind(state.kind);
    for (var i = 0; i < list.length; i++) {
      try { jobs.push(document.fonts.load(fontSpec(list[i], 40), text)); } catch (e) {}
    }
    try {
      jobs.push(document.fonts.load('400 16px "Noto Sans KR"', '가나다 123'));
      jobs.push(document.fonts.load('500 16px "Noto Sans KR"', '가나다 123'));
    } catch (e) {}
    return Promise.all(jobs.map(function (p) { return p.catch(function () {}); }))
      .then(function () { return document.fonts.ready; })
      .catch(function () {});
  }

  function hideLoading() {
    fontsShown = true;
    stageLoading.hidden = true;
  }

  function refreshFontsAndRender() {
    var seq = ++fontSeq;
    return ensureFonts().then(function () {
      if (seq !== fontSeq) return;
      hideLoading();
      renderPreviewNow();
      renderCards();
      redrawPractice();
    });
  }

  function scheduleFontRefresh(delay) {
    if (fontTimer) clearTimeout(fontTimer);
    fontTimer = setTimeout(function () {
      fontTimer = 0;
      refreshFontsAndRender();
    }, delay == null ? 70 : delay);
  }

  /* 시각 요소(미리보기·시안·연습 가이드)를 한 프레임에 모아 갱신 */
  var rafPending = false;
  function scheduleVisual() {
    if (rafPending) return;
    rafPending = true;
    var run = function () {
      rafPending = false;
      renderPreviewNow();
      renderCards();
      redrawPractice();
    };
    if (window.requestAnimationFrame) window.requestAnimationFrame(run);
    else setTimeout(run, 16);
  }

  /* ── 10. 상태 변경 동작 ───────────────────────────── */

  function detectKind(name) {
    var s = name.trim();
    if (!s) return null;
    if (/[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(s)) return 'ko';
    if (/^[A-Za-z]{1,3}$/.test(s)) return 'initial';
    if (/^[A-Za-z][A-Za-z\s.'-]*$/.test(s)) return 'en';
    return null;
  }

  function applyStyleDefaults(s) {
    state.styleId = s.id;
    state.slant = s.slant;
    state.weight = s.stroke;
    state.tracking = s.tracking;
  }

  function switchKind(kind) {
    if (kind === state.kind) return;
    state.kind = kind;
    var list = stylesOfKind(kind);
    applyStyleDefaults(list[0]);
    syncTabs();
    syncControls();
    buildCards();
    updateHints();
    updateCTA();
    scheduleVisual();
    scheduleFontRefresh(20);
  }

  function selectStyle(id) {
    var s = findStyle(id);
    if (s.kind !== state.kind) return;
    applyStyleDefaults(s);
    syncControls();
    renderPreviewNow();
    renderCards();
    redrawPractice();
  }

  function setNameValue(v) {
    signName.value = v;
    state.name = v;
    if (!userPickedKind) {
      var dk = detectKind(v);
      if (dk && dk !== state.kind) switchKind(dk);
    }
    updateCTA();
    updateHints();
    scheduleVisual();
    scheduleFontRefresh(90);
  }

  /* ── 11. 토스트 / 모달 ────────────────────────────── */

  var toastTimer = 0;
  function showToast(text, ms) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 2600);
  }

  var modalUrl = null;
  function openModal(url) {
    if (modalUrl && modalUrl !== url) { try { URL.revokeObjectURL(modalUrl); } catch (e) {} }
    if (url) modalUrl = url;
    if (modalUrl) modalImg.src = modalUrl;
    modalEl.hidden = false;
    modalClose.focus();
  }
  function closeModal() {
    modalEl.hidden = true;
  }

  function isTouchDevice() {
    try {
      if (window.matchMedia && window.matchMedia('(pointer:coarse)').matches) return true;
    } catch (e) {}
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  }

  /* ── 12. 저장 ─────────────────────────────────────── */

  function canvasToBlob(canvas) {
    return new Promise(function (resolve) {
      try {
        if (canvas.toBlob) canvas.toBlob(function (b) { resolve(b); }, 'image/png');
        else resolve(null);
      } catch (e) { resolve(null); }
    });
  }

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return url;
  }

  function signFileName() {
    var raw = state.name.replace(/\s+/g, ' ').trim();
    if (!raw) return 'doyulfather-sign-sample.png';
    var nm = currentText();   /* 탭에 맞게 변환된 이름(영문·이니셜 포함)으로 파일명 생성 */
    var safe = nm.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '-');
    return 'doyulfather-sign-' + safe + '.png';
  }

  function buildFreeCanvas() {
    var c = document.createElement('canvas');
    c.width = PREVIEW_W; c.height = PREVIEW_H;
    var ctx = c.getContext('2d');
    paintSignature(ctx, PREVIEW_W, PREVIEW_H, currentText(), currentStyle(), {
      ink: state.ink,
      slant: state.slant,
      weight: state.weight,
      tracking: state.tracking,
      deco: state.deco,
      bg: state.bg,
      watermark: true
    });
    return c;
  }

  var saveSeq = 0;
  function doSave() {
    var seq = ++saveSeq;
    ensureFonts().then(function () {
      if (seq !== saveSeq) return;
      hideLoading();
      renderPreviewNow();
      renderCards();
      redrawPractice();
      return canvasToBlob(buildFreeCanvas());
    }).then(function (blob) {
      if (!blob) { showToast('저장에 실패했어요. 잠시 후 다시 눌러 주세요.', 3000); return; }
      var url = downloadBlob(blob, signFileName());
      var nm = currentText();
      showToast('"' + nm + '" 서명을 저장했어요! 🖋️ 워터마크 없는 고화질은 아래 크몽에서', 4200);
      if (isTouchDevice()) openModal(url);
    });
  }

  function doSaveHelp() {
    ensureFonts().then(function () {
      return canvasToBlob(buildFreeCanvas());
    }).then(function (blob) {
      openModal(blob ? URL.createObjectURL(blob) : buildFreeCanvas().toDataURL('image/png'));
    });
  }

  function savePractice() {
    if (!strokes.length) {
      showToast('먼저 연습 패드에 서명을 따라 그려 보세요! ✍️', 2800);
      return;
    }
    var c = document.createElement('canvas');
    c.width = PRACTICE_W; c.height = PRACTICE_H;
    var ctx = c.getContext('2d');
    ctx.fillStyle = '#fffefb';
    ctx.fillRect(0, 0, PRACTICE_W, PRACTICE_H);
    drawRuledLines(ctx);
    if (state.guide) {
      renderGuide();
      ctx.drawImage(guideCanvas, 0, 52, PRACTICE_W, 416);
    }
    drawStrokes(ctx);
    canvasToBlob(c).then(function (blob) {
      if (!blob) { showToast('저장에 실패했어요. 잠시 후 다시 눌러 주세요.', 3000); return; }
      var url = downloadBlob(blob, 'doyulfather-sign-practice.png');
      showToast('연습한 서명을 저장했어요! 🖋️', 2800);
      if (isTouchDevice()) openModal(url);
    });
  }

  /* ── 13. 이벤트 연결 ──────────────────────────────── */

  signName.addEventListener('input', function () {
    state.name = signName.value;
    if (!userPickedKind) {
      var dk = detectKind(state.name);
      if (dk && dk !== state.kind) switchKind(dk);
    }
    updateCTA();
    updateHints();
    scheduleVisual();
    scheduleFontRefresh(90);
  });

  nameChips.addEventListener('click', function (e) {
    var chip = e.target.closest ? e.target.closest('.name-chip') : null;
    if (!chip) return;
    setNameValue(chip.getAttribute('data-name') || '');
    signName.focus();
  });

  kindTabs.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.tab') : null;
    if (!btn) return;
    userPickedKind = true;
    switchKind(btn.getAttribute('data-kind'));
  });

  stylesGrid.addEventListener('click', function (e) {
    var card = e.target.closest ? e.target.closest('.style-card') : null;
    if (!card) return;
    selectStyle(card.getAttribute('data-style'));
  });

  inkSwatches.addEventListener('click', function (e) {
    var sw = e.target.closest ? e.target.closest('.swatch') : null;
    if (!sw) return;
    state.ink = sw.getAttribute('data-ink');
    state.inkName = sw.getAttribute('data-name');
    syncControls();
    scheduleVisual();
  });

  slantRange.addEventListener('input', function () {
    state.slant = Number(slantRange.value);
    slantOut.textContent = state.slant + '°';
    scheduleVisual();
  });

  weightRange.addEventListener('input', function () {
    state.weight = Number(weightRange.value);
    weightOut.textContent = WEIGHT_LABELS[state.weight] || '보통';
    scheduleVisual();
  });

  trackRange.addEventListener('input', function () {
    state.tracking = Number(trackRange.value);
    trackOut.textContent = state.tracking === 0 ? '기본' : state.tracking + '%';
    scheduleVisual();
  });

  decoBtns.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.deco-btn') : null;
    if (!btn) return;
    state.deco = btn.getAttribute('data-deco');
    syncControls();
    scheduleVisual();
  });

  for (var b = 0; b < bgBtns.length; b++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        state.bg = btn.getAttribute('data-bg');
        syncControls();
        renderPreviewNow();
      });
    })(bgBtns[b]);
  }

  saveBtn.addEventListener('click', doSave);
  saveHelpBtn.addEventListener('click', doSaveHelp);
  modalClose.addEventListener('click', closeModal);
  modalEl.addEventListener('click', function (e) { if (e.target === modalEl) closeModal(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modalEl.hidden) closeModal();
  });

  practiceCanvas.addEventListener('pointerdown', padDown);
  practiceCanvas.addEventListener('pointermove', padMove);
  practiceCanvas.addEventListener('pointerup', padEnd);
  practiceCanvas.addEventListener('pointercancel', padEnd);
  practiceCanvas.addEventListener('pointerleave', function (e) { if (drawing) padEnd(e); });
  practiceCanvas.addEventListener('touchstart', function (e) { e.preventDefault(); }, { passive: false });

  clearBtn.addEventListener('click', function () {
    strokes = [];
    activeStroke = null;
    drawing = false;
    redrawPractice();
    showToast('연습 패드를 지웠어요. 다시 따라 써 보세요! 🧽', 2200);
  });

  guideBtn.addEventListener('click', function () {
    state.guide = !state.guide;
    syncControls();
    drawPracticeBase();
  });

  savePracticeBtn.addEventListener('click', savePractice);

  /* ── 14. 초기화 ───────────────────────────────────── */

  function init() {
    ctaMainLink.href = KMONG_SIGN_URL;
    state.styleId = stylesOfKind(state.kind)[0].id;
    applyStyleDefaults(currentStyle());
    syncTabs();
    syncControls();
    buildCards();
    updateCTA();
    updateHints();

    /* 첫 렌더(폴백 글꼴) → 폰트 로드 완료 후 다시 렌더 */
    renderPreviewNow();
    redrawPractice();
    refreshFontsAndRender();
    setTimeout(function () { if (!fontsShown) hideLoading(); }, 6000);
  }

  init();
})();
