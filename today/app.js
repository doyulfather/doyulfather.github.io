/* ==========================================================================
   도율파더 「오늘 살아갈 한 줄」 — app.js
   · 날짜 시드 기반 오늘의 카드 (KST) + [다른 한 줄 뽑기]
   · 1080×1080 Canvas 카드 → PNG 저장 (배경은 ../card/assets/ 재사용)
   · 문구 복사 · 오늘의 다짐(localStorage) · 연속 출석일 🔥
   ========================================================================== */
(function () {
  'use strict';

  var DATA = window.DF_TODAY && window.DF_TODAY.QUOTES;
  if (!DATA) return;

  var SITE = 'https://doyulfather.github.io/today/';
  var BG_BASE = '../card/assets/';
  var STORE_KEY = 'doyul_today_v1';
  var SANS = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

  /* ── 1. 배경 6종 (card v2 수채화·전통 일러스트 재사용) ───────────── */
  var THEMES = [
    {
      id: 'sunrise-pine', name: '황금 소나무 해돋이', file: 'bg-sunrise-pine.jpg', dark: false,
      accent: '#a8361a', body: '#3b2412', source: '#7c3d12', date: '#8a4a1e',
      scrim: { rgb: '255,244,224', alpha: .60 }, tint: 'rgba(255,206,130,.10)'
    },
    {
      id: 'hanok-snow', name: '눈 내린 한옥 처마', file: 'bg-hanok-snow.jpg', dark: true,
      accent: '#ffd98a', body: '#fffaf0', source: '#ffe9bd', date: '#f3d391',
      scrim: { rgb: '10,24,48', alpha: .56 }, tint: 'rgba(16,30,64,.14)'
    },
    {
      id: 'cherry-blossom', name: '봄날 벚꽃 수채화', file: 'bg-cherry-blossom.jpg', dark: false,
      accent: '#b8475a', body: '#40292b', source: '#8a3a46', date: '#9a4a55',
      scrim: { rgb: '255,248,243', alpha: .60 }, tint: 'rgba(255,196,206,.08)'
    },
    {
      id: 'bouquet-cream', name: '크림빛 꽃다발', file: 'bg-bouquet-cream.jpg', dark: false,
      accent: '#a65a3c', body: '#43301f', source: '#7a4a2c', date: '#8a5a3a',
      scrim: { rgb: '255,247,235', alpha: .72 }, tint: 'rgba(255,222,200,.08)'
    },
    {
      id: 'fireworks-night', name: '황금 불꽃놀이', file: 'bg-fireworks-night.jpg', dark: true,
      accent: '#ffd980', body: '#fffaf0', source: '#ffe7ae', date: '#f5d48f',
      scrim: { rgb: '8,18,40', alpha: .44 }, tint: 'rgba(14,26,60,.12)'
    },
    {
      id: 'warm-coffee', name: '창가의 따뜻한 커피', file: 'bg-warm-coffee.jpg', dark: false,
      accent: '#9a5a28', body: '#3a2717', source: '#6e4220', date: '#7a4a22',
      scrim: { rgb: '255,246,228', alpha: .68 }, tint: 'rgba(255,224,178,.10)'
    }
  ];

  /* ── 2. 날짜 (한국 시간 기준 · 요일 표기 없음) ──────────────────── */
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  function kstToday() {
    var now = new Date();
    var k = new Date(now.getTime() + now.getTimezoneOffset() * 60000 + 9 * 3600000);
    var y = k.getFullYear(), m = k.getMonth() + 1, d = k.getDate();
    return {
      y: y, m: m, d: d,
      dayNum: Math.floor(Date.UTC(y, m - 1, d) / 86400000),
      iso: y + '-' + pad2(m) + '-' + pad2(d),
      label: y + '년 ' + m + '월 ' + d + '일'
    };
  }

  /* ── 3. 상태 · 저장소 ──────────────────────────────────────────── */
  function loadStore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var o = raw ? JSON.parse(raw) : null;
      if (o && typeof o === 'object') {
        return {
          theme: typeof o.theme === 'string' ? o.theme : 'auto',
          pledges: (o.pledges && typeof o.pledges === 'object') ? o.pledges : {}
        };
      }
    } catch (e) {}
    return { theme: 'auto', pledges: {} };
  }

  var today = kstToday();
  var store = loadStore();

  function saveStore() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {}
  }

  function quotesFor(tab) { return tab === 'bible' ? DATA.bible : DATA.general; }

  function dailyIndex(tab) {
    var len = quotesFor(tab).length;
    if (!len) return 0;
    return tab === 'bible' ? (today.dayNum + 23) % len : today.dayNum % len;
  }

  function findTheme(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return null;
  }

  function normalizeTheme(id) { return (id !== 'auto' && findTheme(id)) ? id : 'auto'; }

  var state = {
    tab: 'general',
    idx: { general: dailyIndex('general'), bible: dailyIndex('bible') },
    theme: normalizeTheme(store.theme)
  };

  function currentQuote() {
    var list = quotesFor(state.tab);
    return list[state.idx[state.tab] % list.length];
  }

  function autoTheme(q) {
    var h = 5381;
    for (var i = 0; i < q.t.length; i++) h = ((h << 5) + h + q.t.charCodeAt(i)) >>> 0;
    return THEMES[h % THEMES.length];
  }

  function activeTheme(q) {
    if (state.theme !== 'auto') {
      var t = findTheme(state.theme);
      if (t) return t;
    }
    return autoTheme(q);
  }

  /* ── 4. DOM ───────────────────────────────────────────────────── */
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('cardCanvas');
  var ctx = canvas.getContext('2d');
  var cardWrap = $('cardWrap');
  var cardPanel = $('cardPanel');
  var cardCaption = $('cardCaption');
  var dateBadge = $('dateBadge');
  var tabsEl = document.querySelector('.tabs');
  var tabGeneral = $('tab-general');
  var tabBible = $('tab-bible');
  var themePicker = $('themePicker');
  var btnDraw = $('btnDraw');
  var btnSave = $('btnSave');
  var btnCopy = $('btnCopy');
  var pledgeInput = $('pledgeInput');
  var btnPledge = $('btnPledge');
  var btnUseQuote = $('btnUseQuote');
  var pledgeSaved = $('pledgeSaved');
  var streakBadge = $('streakBadge');
  var streakNote = $('streakNote');
  var toastEl = $('toast');

  var W = 1080, H = 1080;
  var QUOTE_TOP = 292, QUOTE_BOTTOM = 790, QUOTE_MAXW = 820;
  var FOOTER_Y = 1008;

  /* ── 5. Canvas 그리기 도우미 ──────────────────────────────────── */
  var probeCanvas = document.createElement('canvas');
  probeCanvas.width = 16; probeCanvas.height = 16;
  var probeCtx = probeCanvas.getContext('2d', { willReadFrequently: true });

  function avgLum(c, x, y, w, h) {
    x = Math.max(0, Math.round(x)); y = Math.max(0, Math.round(y));
    w = Math.min(c.canvas.width - x, Math.round(w)); h = Math.min(c.canvas.height - y, Math.round(h));
    if (w <= 0 || h <= 0) return 0;
    try {
      probeCtx.clearRect(0, 0, 16, 16);
      probeCtx.drawImage(c.canvas, x, y, w, h, 0, 0, 16, 16);
      var d = probeCtx.getImageData(0, 0, 16, 16).data;
      var s = 0, n = 0;
      for (var i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 8) continue;
        s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; n++;
      }
      return n ? s / n : 0;
    } catch (e) { return 0; }
  }

  function frame(c, color, alpha, lw, inset, radius) {
    c.save();
    c.globalAlpha = alpha;
    c.strokeStyle = color;
    c.lineWidth = lw;
    c.beginPath();
    var x = inset, y = inset, w = W - inset * 2, h = H - inset * 2, r = radius;
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    c.stroke();
    c.restore();
  }

  function diamond(c, cx, cy, r, color, alpha) {
    c.save();
    c.globalAlpha = alpha == null ? 1 : alpha;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(cx, cy - r); c.lineTo(cx + r, cy); c.lineTo(cx, cy + r); c.lineTo(cx - r, cy);
    c.closePath(); c.fill();
    c.restore();
  }

  function fillRound(c, x, y, w, h, r, color) {
    c.save();
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
    c.fill();
    c.restore();
  }

  function spaced(c, text, cx, y, spacing) {
    var chars = Array.from(String(text));
    var total = 0, ws = [], i;
    for (i = 0; i < chars.length; i++) { var w = c.measureText(chars[i]).width; ws.push(w); total += w; }
    total += spacing * Math.max(0, chars.length - 1);
    var x = cx - total / 2;
    var prev = c.textAlign;
    c.textAlign = 'left';
    for (i = 0; i < chars.length; i++) { c.fillText(chars[i], x, y); x += ws[i] + spacing; }
    c.textAlign = prev;
  }

  function wrapText(c, text, maxW) {
    var paras = String(text == null ? '' : text).replace(/\r/g, '').split('\n');
    var lines = [];
    for (var pi = 0; pi < paras.length; pi++) {
      var p = paras[pi].trim();
      if (!p) { lines.push(''); continue; }
      var words = p.split(/\s+/);
      var cur = '';
      for (var wi = 0; wi < words.length; wi++) {
        var word = words[wi];
        var trial = cur ? cur + ' ' + word : word;
        if (c.measureText(trial).width <= maxW) { cur = trial; continue; }
        if (cur) { lines.push(cur); cur = ''; }
        if (c.measureText(word).width <= maxW) { cur = word; continue; }
        var chunk = '';
        var chars = Array.from(word);
        for (var ci = 0; ci < chars.length; ci++) {
          if (chunk && c.measureText(chunk + chars[ci]).width > maxW) { lines.push(chunk); chunk = chars[ci]; }
          else chunk += chars[ci];
        }
        cur = chunk;
      }
      if (cur) lines.push(cur);
    }
    /* 줄 첫머리에 마침표·따옴표 등이 오지 않게 앞 줄로 넘김 */
    for (var li = 1; li < lines.length; li++) {
      while (lines[li] && /^[.,!?~…)\]}”’」』]/.test(lines[li]) && lines[li - 1].length) {
        lines[li - 1] += lines[li].charAt(0);
        lines[li] = lines[li].slice(1).replace(/^\s+/, '');
      }
      if (!lines[li]) { lines.splice(li, 1); li--; }
    }
    return lines;
  }

  function layoutQuote(c, text, weight, family, maxW, maxH, sizes) {
    var i, size, lh, lines;
    for (i = 0; i < sizes.length; i++) {
      size = sizes[i];
      lh = Math.round(size * 1.42);
      c.font = weight + ' ' + size + 'px ' + family;
      lines = wrapText(c, text, maxW);
      if (lines.length * lh <= maxH) return { size: size, lh: lh, lines: lines, truncated: false };
    }
    size = sizes[sizes.length - 1];
    lh = Math.round(size * 1.42);
    c.font = weight + ' ' + size + 'px ' + family;
    lines = wrapText(c, text, maxW);
    var maxLines = Math.floor(maxH / lh);
    var truncated = lines.length > maxLines;
    if (truncated) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s+$/, '') + '…';
    }
    return { size: size, lh: lh, lines: lines, truncated: truncated };
  }

  /* ── 6. 배경 이미지 (../card/assets/ 재사용 · 필요할 때만 로드) ── */
  var imgCache = {};

  function getImage(theme) {
    var e = imgCache[theme.id];
    if (e) return e;
    var img = new Image();
    e = imgCache[theme.id] = { img: img, ready: false };
    img.onload = function () {
      e.ready = true;
      var q = currentQuote();
      if (activeTheme(q).id === theme.id) renderCard();
    };
    img.onerror = function () { e.ready = false; };
    img.src = BG_BASE + theme.file;
    return e;
  }

  function drawCover(c, img) {
    var iw = img.naturalWidth || img.width || 1024;
    var ih = img.naturalHeight || img.height || 1024;
    var scale = Math.max(W / iw, H / ih);
    var dw = iw * scale, dh = ih * scale;
    c.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
  }

  function drawPlaceholder(c, theme) {
    var g = c.createLinearGradient(0, 0, 0, H);
    if (theme.dark) { g.addColorStop(0, '#1a2c50'); g.addColorStop(1, '#0c1730'); }
    else { g.addColorStop(0, '#fff6e3'); g.addColorStop(1, '#f0ddb9'); }
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }

  function drawScrim(c, theme) {
    var cy = (QUOTE_TOP + QUOTE_BOTTOM) / 2;
    var rx = W * 0.60, ry = 392;
    c.save();
    c.translate(W / 2, cy);
    c.scale(rx, ry);
    var g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    var a = theme.scrim.alpha;
    g.addColorStop(0, 'rgba(' + theme.scrim.rgb + ',' + a + ')');
    g.addColorStop(.62, 'rgba(' + theme.scrim.rgb + ',' + (a * 0.94) + ')');
    g.addColorStop(.86, 'rgba(' + theme.scrim.rgb + ',' + (a * 0.55) + ')');
    g.addColorStop(1, 'rgba(' + theme.scrim.rgb + ',0)');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  /* ── 7. 카드 그리기 ───────────────────────────────────────────── */
  function drawCard(c, q, tab, theme, img) {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);

    if (img) drawCover(c, img); else drawPlaceholder(c, theme);

    /* 부드러운 틴트 */
    c.fillStyle = theme.tint;
    c.fillRect(0, 0, W, H);

    /* 은은한 가장자리 비네트 */
    var vg = c.createRadialGradient(W / 2, H / 2, W * 0.34, W / 2, H / 2, W * 0.78);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, theme.dark ? 'rgba(0,0,0,.28)' : 'rgba(60,36,8,.10)');
    c.fillStyle = vg;
    c.fillRect(0, 0, W, H);

    /* 글자 뒤 타원형 스크림 — 어떤 그림 위에서도 글씨가 또렷하게 */
    drawScrim(c, theme);

    /* 이중 프레임 + 모서리 다이아몬드 */
    frame(c, theme.accent, .60, 2.6, 30, 36);
    frame(c, theme.accent, .26, 1.3, 50, 26);
    var corners = [[30, 30], [W - 30, 30], [30, H - 30], [W - 30, H - 30]];
    for (var j = 0; j < corners.length; j++) diamond(c, corners[j][0], corners[j][1], 9, theme.accent, .95);

    /* 상단 장식 */
    c.save();
    c.strokeStyle = theme.accent; c.globalAlpha = .62; c.lineWidth = 2; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(W / 2 - 170, 120); c.lineTo(W / 2 - 26, 120);
    c.moveTo(W / 2 + 26, 120); c.lineTo(W / 2 + 170, 120);
    c.stroke();
    c.restore();
    diamond(c, W / 2, 120, 10, theme.accent, .95);

    var textShadow = theme.dark ? 'rgba(0,0,0,.5)' : 'rgba(255,252,244,.9)';

    /* 키커 */
    c.save();
    c.textBaseline = 'middle'; c.textAlign = 'center';
    c.fillStyle = theme.accent;
    c.font = '800 30px ' + SANS;
    c.shadowColor = textShadow; c.shadowBlur = theme.dark ? 12 : 10; c.shadowOffsetY = theme.dark ? 2 : 0;
    spaced(c, tab === 'bible' ? '오늘의 말씀' : '오늘 살아갈 한 줄', W / 2, 176, 9);
    c.restore();

    /* 날짜 (요일 표기 없음) */
    c.save();
    c.textBaseline = 'middle'; c.textAlign = 'center';
    c.fillStyle = theme.date;
    c.globalAlpha = .95;
    c.font = '600 26px ' + SANS;
    c.shadowColor = textShadow; c.shadowBlur = 8; c.shadowOffsetY = 0;
    spaced(c, today.label, W / 2, 228, 2.5);
    c.restore();

    /* 본문 */
    var quoteText = tab === 'bible' ? q.t : '“' + q.t + '”';
    c.save();
    c.textBaseline = 'middle'; c.textAlign = 'center';
    c.fillStyle = theme.body;
    var layout = layoutQuote(c, quoteText, '800', SANS, QUOTE_MAXW, QUOTE_BOTTOM - QUOTE_TOP,
      [84, 78, 72, 66, 60, 55, 50, 46, 42, 38]);
    c.font = '800 ' + layout.size + 'px ' + SANS;
    c.shadowColor = textShadow; c.shadowBlur = theme.dark ? 16 : 14; c.shadowOffsetY = theme.dark ? 3 : 2;
    var totalH = layout.lines.length * layout.lh;
    var y = QUOTE_TOP + (QUOTE_BOTTOM - QUOTE_TOP - totalH) / 2 + layout.lh / 2;
    for (var i = 0; i < layout.lines.length; i++) {
      if (layout.lines[i]) c.fillText(layout.lines[i], W / 2, y);
      y += layout.lh;
    }
    c.restore();

    /* 구분선 */
    c.save();
    c.strokeStyle = theme.accent; c.globalAlpha = .85; c.lineWidth = 2.4; c.lineCap = 'round';
    c.shadowColor = textShadow; c.shadowBlur = 8; c.shadowOffsetY = 0;
    c.beginPath();
    c.moveTo(W / 2 - 170, 846); c.lineTo(W / 2 - 32, 846);
    c.moveTo(W / 2 + 32, 846); c.lineTo(W / 2 + 170, 846);
    c.stroke();
    c.restore();
    diamond(c, W / 2, 846, 9, theme.accent, .95);

    /* 출처 (성경 장절 / 명언 출처) */
    c.save();
    c.textBaseline = 'middle'; c.textAlign = 'center';
    c.fillStyle = theme.source;
    c.font = '700 38px ' + SANS;
    c.shadowColor = textShadow; c.shadowBlur = 10; c.shadowOffsetY = theme.dark ? 2 : 0;
    var src = '— ' + (tab === 'bible' ? q.ref : q.by);
    var sw = c.measureText(src).width;
    if (sw > 860) c.font = '700 ' + Math.round(38 * 860 / sw) + 'px ' + SANS;
    c.fillText(src, W / 2, 902);
    c.restore();

    /* 하단 워터마크 — 바탕 밝기를 재서 글자색 자동 선택 + 반투명 띠로 받침 */
    var lum = avgLum(c, W / 2 - 320, FOOTER_Y - 26, 640, 52);
    var wmLight = lum < 140;
    fillRound(c, W / 2 - 300, FOOTER_Y - 23, 600, 46, 23, wmLight ? 'rgba(10,18,36,.32)' : 'rgba(255,250,240,.60)');
    c.save();
    c.textBaseline = 'middle'; c.textAlign = 'center';
    c.fillStyle = wmLight ? 'rgba(255,246,228,.92)' : 'rgba(30,26,18,.72)';
    c.font = '600 24px ' + SANS;
    c.fillText('도율파더 · doyulfather.github.io/today', W / 2, FOOTER_Y);
    c.restore();
  }

  function cardLabel(q, tab) {
    var body = tab === 'bible' ? ('“' + q.t + '” — ' + q.ref) : ('“' + q.t + '” — ' + q.by);
    return (tab === 'bible' ? '오늘의 말씀 카드' : '오늘 살아갈 한 줄 카드') + ': ' + body + ' (' + today.label + ')';
  }

  function captionText(q, tab, theme) {
    var head = tab === 'bible' ? '🙏 오늘의 말씀' : '☀️ 힘 나는 한 줄';
    return head + ' · 배경 ' + theme.name;
  }

  function renderCard() {
    var q = currentQuote();
    var tab = state.tab;
    var theme = activeTheme(q);
    var e = getImage(theme);
    drawCard(ctx, q, tab, theme, e.ready ? e.img : null);
    cardCaption.textContent = captionText(q, tab, theme);
    canvas.setAttribute('aria-label', cardLabel(q, tab));
    syncThemeButtons(theme);
  }

  /* ── 8. 웹폰트 준비 ──────────────────────────────────────────── */
  function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var sample = '오늘 살아갈 한 줄 2026년 12월 26일';
    return Promise.all([
      document.fonts.load('800 40px "Noto Sans KR"', sample),
      document.fonts.load('700 40px "Noto Sans KR"', sample),
      document.fonts.load('600 40px "Noto Sans KR"', sample),
      document.fonts.load('900 40px "Noto Sans KR"', sample)
    ]).catch(function () {}).then(function () {
      return document.fonts.ready ? document.fonts.ready.catch(function () {}) : null;
    }).catch(function () {});
  }

  /* ── 9. 카드 뒤집기 애니메이션 ───────────────────────────────── */
  var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var swapping = false;

  function animateSwap(fn) {
    if (reduced) { fn(); return; }
    swapping = true;
    cardWrap.classList.remove('flip-in');
    cardWrap.classList.add('flip-out');
    window.setTimeout(function () {
      fn();
      cardWrap.classList.remove('flip-out');
      void cardWrap.offsetWidth; /* 애니메이션 재시작 */
      cardWrap.classList.add('flip-in');
      window.setTimeout(function () {
        cardWrap.classList.remove('flip-in');
        swapping = false;
      }, 450);
    }, 205);
  }

  /* ── 10. 탭 ──────────────────────────────────────────────────── */
  function syncTabs() {
    [tabGeneral, tabBible].forEach(function (b) {
      var on = b.getAttribute('data-tab') === state.tab;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    cardPanel.setAttribute('aria-labelledby', state.tab === 'bible' ? 'tab-bible' : 'tab-general');
  }

  function selectTab(tab) {
    if (tab === state.tab || swapping) return;
    state.tab = tab;
    syncTabs();
    animateSwap(renderCard);
  }

  tabsEl.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.tab') : null;
    if (!btn) return;
    selectTab(btn.getAttribute('data-tab'));
  });

  tabsEl.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'Home' && e.key !== 'End') return;
    var tabs = [tabGeneral, tabBible];
    var i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    var next = e.key === 'ArrowLeft' || e.key === 'Home' ? tabs[0] : tabs[1];
    next.focus();
    selectTab(next.getAttribute('data-tab'));
  });

  /* ── 11. 배경 고르기 ─────────────────────────────────────────── */
  function syncThemeButtons(theme) {
    var btns = themePicker.querySelectorAll('.theme-btn');
    for (var i = 0; i < btns.length; i++) {
      var id = btns[i].getAttribute('data-theme');
      var on = (id === 'auto') ? (state.theme === 'auto') : (state.theme === id);
      btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      if (id !== 'auto' && theme && id === theme.id) btns[i].classList.add('is-current');
      else btns[i].classList.remove('is-current');
    }
  }

  themePicker.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.theme-btn') : null;
    if (!btn || swapping) return;
    var id = normalizeTheme(btn.getAttribute('data-theme'));
    state.theme = id;
    store.theme = id;
    saveStore();
    renderCard();
  });

  /* ── 12. 다른 한 줄 뽑기 · 저장 · 복사 ───────────────────────── */
  function pickAnother() {
    if (swapping) return;
    var list = quotesFor(state.tab);
    var cur = state.idx[state.tab];
    if (list.length > 1) {
      var n;
      do { n = Math.floor(Math.random() * list.length); } while (n === cur);
      state.idx[state.tab] = n;
    }
    animateSwap(renderCard);
  }

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  function pngName() {
    return (state.tab === 'bible' ? '오늘의-말씀-' : '오늘의-한줄-') + today.iso + '.png';
  }

  function saveCard() {
    ensureFonts().then(function () {
      renderCard();
      var name = pngName();
      if (canvas.toBlob) {
        canvas.toBlob(function (blob) {
          if (blob) {
            downloadBlob(blob, name);
            toast('오늘 카드 이미지를 저장했어요 📥 사진첩·다운로드 폴더를 확인해 주세요.');
          } else {
            toast('이미지를 만들지 못했어요. 다시 한 번 눌러 주세요.');
          }
        }, 'image/png');
      } else {
        try {
          var a = document.createElement('a');
          a.href = canvas.toDataURL('image/png');
          a.download = name;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          toast('오늘 카드 이미지를 저장했어요 📥');
        } catch (err) {
          toast('저장이 어려우면 화면을 길게 눌러 이미지를 저장해 주세요.');
        }
      }
    });
  }

  function shareText() {
    var q = currentQuote();
    if (state.tab === 'bible') {
      return '🙏 오늘의 말씀\n\n“' + q.t + '”\n— ' + q.ref + '\n\n매일 아침 새 말씀으로 하루를 시작해 보세요.\n👉 ' + SITE;
    }
    return '☀️ 오늘 살아갈 한 줄\n\n“' + q.t + '”\n— ' + q.by + '\n\n매일 아침, 오늘의 한 줄이 새로 바뀝니다.\n👉 ' + SITE;
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.left = '0';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function copyShare() {
    var text = shareText();
    function done() { toast('문구를 복사했어요 📋 카톡 단톡방에 붙여 넣어 보세요.'); }
    function fail() { toast('복사가 안 되면 문구를 길게 눌러 복사해 주세요.'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        if (fallbackCopy(text)) done(); else fail();
      });
    } else {
      if (fallbackCopy(text)) done(); else fail();
    }
  }

  /* ── 13. 오늘의 다짐 + 연속 출석일 ───────────────────────────── */
  function calcStreak(pledges, t) {
    var d = new Date(Date.UTC(t.y, t.m - 1, t.d));
    var hasToday = !!(pledges[t.iso] && String(pledges[t.iso]).trim());
    if (!hasToday) d.setUTCDate(d.getUTCDate() - 1);
    var n = 0;
    for (var guard = 0; guard < 3660; guard++) {
      var iso = d.toISOString().slice(0, 10);
      if (pledges[iso] && String(pledges[iso]).trim()) {
        n++;
        d.setUTCDate(d.getUTCDate() - 1);
      } else break;
    }
    return { n: n, hasToday: hasToday };
  }

  function renderPledge() {
    var pledges = store.pledges || {};
    var cur = pledges[today.iso] ? String(pledges[today.iso]) : '';
    var st = calcStreak(pledges, today);

    streakBadge.textContent = '🔥 ' + st.n + '일째';
    if (st.n > 0) streakBadge.classList.add('is-on'); else streakBadge.classList.remove('is-on');

    if (st.hasToday) streakNote.textContent = '오늘도 다짐을 남겼어요! 내일 다시 오면 불꽃이 이어져요.';
    else if (st.n > 0) streakNote.textContent = '어제까지 ' + st.n + '일째 불꽃이 켜져 있어요. 오늘의 다짐을 남기면 이어집니다.';
    else streakNote.textContent = '오늘의 작은 다짐 한 줄을 남기면 불꽃이 켜져요. (이 기기에만 저장돼요)';

    if (cur) {
      if (document.activeElement !== pledgeInput) pledgeInput.value = cur;
      btnPledge.textContent = '✔ 오늘의 다짐 저장됨 · 고쳐서 다시 저장';
      pledgeSaved.hidden = false;
      pledgeSaved.textContent = '오늘의 다짐 · “' + cur + '”';
    } else {
      btnPledge.textContent = '✔ 오늘의 다짐 남기기';
      pledgeSaved.hidden = true;
      pledgeSaved.textContent = '';
    }
  }

  function savePledge() {
    var v = (pledgeInput.value || '').trim();
    if (!v) {
      toast('오늘 나에게 건네는 한마디를 먼저 적어 주세요 ✍️');
      pledgeInput.focus();
      return;
    }
    store.pledges[today.iso] = v;
    saveStore();
    renderPledge();
    var st = calcStreak(store.pledges, today);
    toast('오늘의 다짐을 저장했어요 🌱 ' + (st.n > 1 ? '연속 ' + st.n + '일째 이어가요!' : '첫 불꽃이 켜졌어요!'));
  }

  function useQuoteAsPledge() {
    var q = currentQuote();
    pledgeInput.value = q.t;
    pledgeInput.focus();
    try { pledgeInput.setSelectionRange(q.t.length, q.t.length); } catch (e) {}
    toast('이 한 줄을 다짐 칸에 담았어요. 저장 버튼을 눌러 주세요 ✍️');
  }

  /* ── 14. 토스트 ──────────────────────────────────────────────── */
  var toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  /* ── 15. 이벤트 연결 · 시작 ──────────────────────────────────── */
  btnDraw.addEventListener('click', pickAnother);
  btnSave.addEventListener('click', saveCard);
  btnCopy.addEventListener('click', copyShare);
  btnPledge.addEventListener('click', savePledge);
  btnUseQuote.addEventListener('click', useQuoteAsPledge);
  pledgeInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') { e.preventDefault(); savePledge(); }
  });

  /* 자정이 지나면 날짜·오늘의 카드 자동 갱신 */
  function checkDay() {
    var t = kstToday();
    if (t.iso === today.iso) return;
    today = t;
    dateBadge.textContent = today.label;
    state.idx.general = dailyIndex('general');
    state.idx.bible = dailyIndex('bible');
    renderCard();
    renderPledge();
  }
  window.setInterval(checkDay, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) checkDay(); });

  dateBadge.textContent = today.label;
  syncTabs();
  renderCard();
  renderPledge();
  ensureFonts().then(function () { renderCard(); });
})();
