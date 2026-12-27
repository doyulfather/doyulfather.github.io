/* ==========================================================================
   도율파더 10초 카드 v2 — app.js
   · 100% 브라우저 로컬 처리 (사진 업로드 0% · 서버·AI 호출 없음)
   · 배경 12종 + 내 사진 · 사이즈 3종(1:1 / 9:16 / 16:9) · 움직이는 효과 4종
   · 고화질 JPG 저장 · 움직이는 3초 루프 GIF 저장 · 봉투에서 꺼내 보기
   · 문구 6상황 × 4관계 × 6종 = 144개
   ========================================================================== */
(function () {
  'use strict';

  var D = window.DFC;
  var SITUATIONS = D.SITUATIONS;
  var RELATIONS = D.RELATIONS;
  var THEMES = D.THEMES;
  var SIZES = D.SIZES;
  var MESSAGES = D.MESSAGES;

  var SANS = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR",sans-serif';
  var SERIF = '"Noto Serif KR","Nanum Myeongjo","Noto Serif CJK KR","Apple SD Gothic Neo",serif';

  var CARD_URL = 'https://doyulfather.github.io/card/';
  var CARD_EXT_URL = CARD_URL + '?v=20261227d';   /* 카톡 인앱 → 크롬·인터넷 등 외부 브라우저로 열 때 */
  var JPEG_Q = 0.92;   /* 정지 이미지(JPG) 저장 화질 */
  var KMONG_SONG = 'https://kmong.com/gig/967505';
  var KMONG_SHORTS = 'https://kmong.com/gig/977071';
  var OX_GAME = 'https://doyulfather.github.io/bible-speed-ox/';
  var YT_1HOUR = 'https://youtu.be/E7a8UXGFWtA';

  /* ── 1. 상태 ───────────────────────────────────────── */

  var state = {
    situation: 'newyear',
    relation: 'friend',
    theme: 'sunrise-pine',
    themeManual: false,
    font: 'serif',
    recipient: '',
    sender: '',
    msgIndex: 0,
    body: MESSAGES.newyear.friend[0],
    lastTruncated: false,
    size: 'square',
    effect: 'none',
    photo: null,          /* { img, url, name }  — 절대 서버로 보내지 않음 */
    photoName: '',
    photoDim: 45
  };

  /* ── 2. DOM ────────────────────────────────────────── */

  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('cardCanvas');
  var ctx = canvas.getContext('2d');
  var baseCanvas = document.createElement('canvas');
  var baseCtx = baseCanvas.getContext('2d');

  var tabsEl = $('tabs');
  var relationsEl = $('relations');
  var themesEl = $('themes');
  var recipientEl = $('recipient');
  var senderEl = $('sender');
  var msgText = $('msgText');
  var msgNote = $('msgNote');
  var rerollBtn = $('rerollBtn');
  var saveBtn = $('saveBtn');
  var gifBtn = $('gifBtn');
  var gifProgress = $('gifProgress');
  var gifProgressFill = $('gifProgressFill');
  var gifProgressText = $('gifProgressText');
  var envelopeBtn = $('envelopeBtn');
  var copyBtn = $('copyBtn');
  var shareBtn = $('shareBtn');
  var saveHelpBtn = $('saveHelpBtn');
  var previewCap = $('previewCap');
  var actionNote = $('actionNote');
  var toastEl = $('toast');
  var ctaTitle = $('cta-title');
  var sampleAudio = $('sampleAudio');
  var sampleBtn = $('sampleBtn');
  var sampleBtnIcon = $('sampleBtnIcon');
  var sampleBtnText = $('sampleBtnText');
  var sampleFill = $('sampleFill');
  var sampleTime = $('sampleTime');
  var sampleTrackBar = $('sampleTrackBar');
  var samplePlayer = $('samplePlayer');
  var modalEl = $('saveModal');
  var modalTitle = $('saveModalTitle');
  var modalDesc = $('saveModalDesc');
  var modalImg = $('modalImg');
  var modalShareBtn = $('modalShareBtn');
  var modalClose = $('modalClose');
  var modalCard = $('saveModalCard');
  var modalOpenExt = $('modalOpenExt');
  var modalExtHint = $('modalExtHint');
  var modalExtHintText = $('modalExtHintText');
  var modalCopyUrl = $('modalCopyUrl');

  var fontBtns = Array.prototype.slice.call(document.querySelectorAll('[data-font]'));
  var sizeSeg = $('sizeSeg');
  var effectSeg = $('effectSeg');
  var sizeBtns = Array.prototype.slice.call(sizeSeg.querySelectorAll('button'));
  var effectBtns = Array.prototype.slice.call(effectSeg.querySelectorAll('button'));

  var photoInput = $('photoInput');
  var photoRemoveBtn = $('photoRemoveBtn');
  var photoNameEl = $('photoName');
  var photoSliderRow = $('photoSliderRow');
  var photoDimInput = $('photoDim');
  var photoDimOut = $('photoDimOut');

  var envModal = $('envModal');
  var envelope = $('envelope');
  var envCard = $('envCard');
  var envImg = $('envImg');
  var envClose = $('envClose');
  var envReplay = $('envReplay');

  /* ── 3. 작은 유틸 ──────────────────────────────────── */

  var msgCount = 0;
  Object.keys(MESSAGES).forEach(function (s) {
    Object.keys(MESSAGES[s]).forEach(function (r) { msgCount += MESSAGES[s][r].length; });
  });
  var msgCountEl = $('msgCount');
  if (msgCountEl) msgCountEl.textContent = String(msgCount);

  function findSituation(id) {
    for (var i = 0; i < SITUATIONS.length; i++) if (SITUATIONS[i].id === id) return SITUATIONS[i];
    return SITUATIONS[0];
  }

  /* 받침(조사) 문제 없는 안전한 호칭: '민수님', '어머니', '김부장님' */
  function honorific(raw) {
    var n = String(raw || '').replace(/\s+/g, ' ').trim();
    if (!n) return '';
    if (/(님|씨|께)$/.test(n)) return n;
    if (/(어머니|아버지|할머니|할아버지|외할머니|외할아버지|엄마|아빠|부모님|형|누나|오빠|언니|삼촌|이모|고모)$/.test(n)) return n;
    if (/(야|아)$/.test(n)) return n;
    return n + '님';
  }

  function namePrefix() {
    var h = honorific(state.recipient);
    return h ? h + ', ' : '';
  }

  function fullText() {
    return (namePrefix() + state.body).replace(/\s+$/, '');
  }

  function sizeCfg() { return SIZES[state.size] || SIZES.square; }
  function themeObj() { return D.findTheme(state.theme); }

  /* ── 4. 글자 그리기 도우미 ─────────────────────────── */

  function spaced(c, text, cx, y, spacing) {
    var chars = Array.from(String(text));
    var total = 0, ws = [], i;
    for (i = 0; i < chars.length; i++) { var w = c.measureText(chars[i]).width; ws.push(w); total += w; }
    total += spacing * Math.max(0, chars.length - 1);
    var x = cx - total / 2;
    var prevAlign = c.textAlign;
    c.textAlign = 'left';
    for (i = 0; i < chars.length; i++) { c.fillText(chars[i], x, y); x += ws[i] + spacing; }
    c.textAlign = prevAlign;
  }

  function diamondShape(c, cx, cy, r, color) {
    c.save();
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(cx, cy - r); c.lineTo(cx + r, cy); c.lineTo(cx, cy + r); c.lineTo(cx - r, cy);
    c.closePath(); c.fill();
    c.restore();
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
    /* 줄 첫머리에 마침표·느낌표 등이 오지 않게 앞 줄로 넘김 */
    for (var li = 1; li < lines.length; li++) {
      while (lines[li] && /^[.,!?~…)\]}”’」』]/.test(lines[li]) && lines[li - 1].length) {
        lines[li - 1] += lines[li].charAt(0);
        lines[li] = lines[li].slice(1).replace(/^\s+/, '');
      }
      if (!lines[li]) { lines.splice(li, 1); li--; }
    }
    return lines;
  }

  function layoutBody(c, text, weight, family, maxW, maxH, sizes) {
    var i, size, lh, lines;
    for (i = 0; i < sizes.length; i++) {
      size = sizes[i];
      lh = Math.round(size * 1.5);
      c.font = weight + ' ' + size + 'px ' + family;
      lines = wrapText(c, text, maxW);
      if (lines.length * lh <= maxH) return { size: size, lh: lh, lines: lines, truncated: false };
    }
    size = sizes[sizes.length - 1]; lh = Math.round(size * 1.5);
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

  /* ── 5. 배경 이미지 캐시 (모두 로컬 파일) ──────────── */

  var imgCache = {};

  function getThemeImage(th) {
    if (!th || th.kind !== 'image') return null;
    var e = imgCache[th.id];
    if (e) return e.ready ? e.img : null;
    var img = new Image();
    e = imgCache[th.id] = { img: img, ready: false };
    img.onload = function () {
      e.ready = true;
      if (state.theme === th.id) scheduleRender(0);
      if (typeof window.__cardV2OnImage === 'function') window.__cardV2OnImage(th.id);
    };
    img.onerror = function () { e.ready = false; };
    img.src = th.src;
    return null;
  }

  function drawPlaceholder(c, cfg, th) {
    var W = cfg.w, H = cfg.h;
    var g = c.createLinearGradient(0, 0, 0, H);
    if (th.pal.shadow) { g.addColorStop(0, '#13203f'); g.addColorStop(1, '#0a1228'); }
    else { g.addColorStop(0, '#fff7e6'); g.addColorStop(1, '#f0dfc0'); }
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  }

  /* ── 6. 카드 그리기 (배경 + 글자) ──────────────────── */

  /* 배경 밝기 측정 — 워터마크 글자색을 자동으로 밝게/어둡게 (16×16 축소 샘플링) */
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

  function drawText(c, cfg, th) {
    var pal = th.pal, W = cfg.w, H = cfg.h, fs = cfg.fs;
    var sit = findSituation(state.situation);
    var family = state.font === 'serif' ? SERIF : SANS;
    var weight = state.font === 'serif' ? 600 : 700;
    var weightBold = state.font === 'serif' ? 700 : 800;
    var shColor = pal.shadow ? 'rgba(0,0,0,.5)' : (pal.glow ? 'rgba(255,252,244,.92)' : null);
    var cx = W / 2;

    /* 키커 */
    c.save();
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.fillStyle = pal.kicker;
    c.font = '800 ' + Math.round(25 * fs) + 'px ' + SANS;
    if (shColor) { c.shadowColor = shColor; c.shadowBlur = pal.shadow ? 12 : 12; c.shadowOffsetY = pal.shadow ? 2 : 0; }
    spaced(c, sit.kicker, cx, cfg.kicker, 9 * fs);
    c.restore();

    /* To. 받는 사람 */
    var toText = state.recipient.trim() ? ('To. ' + honorific(state.recipient)) : '';
    if (toText) {
      c.save();
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.fillStyle = pal.to;
      c.font = weightBold + ' ' + Math.round(46 * fs) + 'px ' + family;
      c.font = (function () {
        var f = weightBold + ' ' + Math.round(46 * fs) + 'px ' + family;
        c.font = f;
        var tw = c.measureText(toText).width + 1.5 * fs * (Array.from(toText).length - 1);
        if (tw > cfg.maxW) c.font = weightBold + ' ' + Math.round(46 * fs * cfg.maxW / tw) + 'px ' + family;
        return c.font;
      })();
      if (shColor) { c.shadowColor = shColor; c.shadowBlur = 14; c.shadowOffsetY = pal.shadow ? 3 : 0; }
      spaced(c, toText, cx, cfg.to, 1.5 * fs);
      c.restore();
    }

    /* 본문 */
    var bodyText = String(state.body || '').trim();
    c.save();
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.fillStyle = pal.body;
    var bodyTop = toText ? cfg.bodyTopName : cfg.bodyTopNoName;
    var regionH = cfg.bodyBottom - bodyTop;
    var layout = layoutBody(c, bodyText, weight, family, cfg.maxW, regionH, cfg.sizes);
    state.lastTruncated = layout.truncated;
    c.font = weight + ' ' + layout.size + 'px ' + family;
    if (shColor) { c.shadowColor = shColor; c.shadowBlur = pal.shadow ? 16 : 14; c.shadowOffsetY = pal.shadow ? 3 : 0; }
    var totalH = layout.lines.length * layout.lh;
    var y = bodyTop + (regionH - totalH) / 2 + layout.lh / 2;
    for (var i = 0; i < layout.lines.length; i++) {
      if (layout.lines[i]) c.fillText(layout.lines[i], cx, y);
      y += layout.lh;
    }
    c.restore();

    /* 구분선 장식 */
    c.save();
    c.strokeStyle = pal.divider;
    c.lineWidth = 2.2;
    c.lineCap = 'round';
    if (shColor) { c.shadowColor = shColor; c.shadowBlur = 8; c.shadowOffsetY = 0; }
    c.beginPath();
    c.moveTo(cx - 148 * fs, cfg.divider); c.lineTo(cx - 30 * fs, cfg.divider);
    c.moveTo(cx + 30 * fs, cfg.divider); c.lineTo(cx + 148 * fs, cfg.divider);
    c.stroke();
    c.restore();
    diamondShape(c, cx, cfg.divider, 8, pal.divider);

    /* From. 보내는 사람 */
    var fromText = state.sender.trim() ? ('From. ' + state.sender.trim()) : '';
    if (fromText) {
      c.save();
      c.textBaseline = 'middle';
      c.textAlign = 'center';
      c.fillStyle = pal.from;
      c.font = weightBold + ' ' + Math.round(40 * fs) + 'px ' + family;
      if (shColor) { c.shadowColor = shColor; c.shadowBlur = 12; c.shadowOffsetY = pal.shadow ? 2 : 0; }
      var fw = c.measureText(fromText).width;
      if (fw > cfg.maxW) {
        c.font = weightBold + ' ' + Math.round(40 * fs * cfg.maxW / fw) + 'px ' + family;
      }
      c.fillText(fromText, cx, cfg.from);
      c.restore();
    }

    /* 하단 워터마크 — 사진·일러스트 위에서는 바탕 밝기를 재서 글자색을 자동 선택 */
    var wmColor = pal.wm, wmDark = false;
    if (th.kind === 'image' || th.kind === 'photo') {
      var lum = avgLum(c, cx - 235 * fs, cfg.wm - 24 * fs, 470 * fs, 48 * fs);
      wmDark = lum > 126;
      wmColor = wmDark ? 'rgba(28,32,48,.62)' : 'rgba(255,246,228,.82)';
    }
    c.save();
    c.textBaseline = 'middle';
    c.textAlign = 'center';
    c.fillStyle = wmColor;
    c.font = '600 ' + Math.round(22 * fs) + 'px ' + SANS;
    if (shColor) {
      c.shadowColor = wmDark ? 'rgba(255,255,255,.6)' : shColor;
      c.shadowBlur = 8; c.shadowOffsetY = 0;
    }
    spaced(c, 'doyulfather.github.io/card', cx, cfg.wm, 2.5 * fs);
    c.restore();
  }

  function drawCard(c, cfg, th) {
    var W = cfg.w, H = cfg.h;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, W, H);
    if (th.kind === 'canvas') {
      D.CANVAS_THEMES[th.id](c, W, H, cfg);
    } else if (th.kind === 'image') {
      var img = getThemeImage(th);
      if (img) D.drawImageTheme(c, W, H, cfg, th, img);
      else drawPlaceholder(c, cfg, th);
    } else if (th.kind === 'photo') {
      if (state.photo && state.photo.img) D.drawPhotoTheme(c, W, H, cfg, state.photo.img, state.photoDim);
      else drawPlaceholder(c, cfg, th);
    }
    drawText(c, cfg, th);
  }

  function renderCard() {
    var cfg = sizeCfg();
    var th = themeObj();
    if (canvas.width !== cfg.w || canvas.height !== cfg.h) { canvas.width = cfg.w; canvas.height = cfg.h; }
    if (baseCanvas.width !== cfg.w || baseCanvas.height !== cfg.h) { baseCanvas.width = cfg.w; baseCanvas.height = cfg.h; }

    drawCard(ctx, cfg, th);

    /* 정지 이미지/공유/GIF의 원본이 되는 베이스 캔버스 (효과 제외) */
    baseCtx.setTransform(1, 0, 0, 1, 0, 0);
    baseCtx.clearRect(0, 0, cfg.w, cfg.h);
    baseCtx.drawImage(canvas, 0, 0);

    /* 접근성 라벨 */
    var nm = state.recipient.trim();
    var bodyText = String(state.body || '').trim();
    canvas.setAttribute('aria-label', '완성된 카드 미리보기 (' + cfg.full + '): ' + (nm ? nm + '님께 보내는 ' : '') + findSituation(state.situation).label + ' 카드 — ' + bodyText.replace(/\n/g, ' '));

    /* 미리보기 안내 */
    if (previewCap) {
      if (cfg.id === 'square') previewCap.innerHTML = '위 미리보기 그대로 <b>1080×1080 JPG</b>로 저장돼요 · 카카오톡에서 잘리지 않아요';
      else if (cfg.id === 'story') previewCap.innerHTML = '위 미리보기 그대로 <b>1080×1920 (9:16) JPG</b>로 저장돼요 · 프사·스토리·배경화면에 딱!';
      else previewCap.innerHTML = '위 미리보기 그대로 <b>1920×1080 (16:9) JPG</b>로 저장돼요 · 가로 인사장·배너에 딱!';
    }
    if (actionNote) {
      var eff = D.byId(D.EFFECTS, state.effect);
      actionNote.innerHTML = '지금 고른 <b>' + cfg.full + ' · ' + th.name + '</b> 그대로 저장돼요. ' +
        (state.effect === 'none'
          ? 'GIF로 움직이는 카드를 만들려면 <b>움직이는 효과</b>를 골라 주세요.'
          : '<b>' + eff.emoji + ' ' + eff.name + '</b> 효과로 3초 루프 GIF가 만들어져요.');
    }

    if (msgNote) {
      if (state.lastTruncated) {
        msgNote.textContent = '⚠️ 문구가 길어서 카드에는 앞부분까지만 들어가요. 조금 줄이면 전부 들어가요.';
        msgNote.classList.add('warn');
      } else {
        msgNote.textContent = '마음에 안 들면 직접 고쳐도 돼요. 고치는 대로 카드에 바로 반영돼요.';
        msgNote.classList.remove('warn');
      }
    }

    if (state.effect !== 'none' && !rafId) startAnim();
    if (state.effect !== 'none' && rafId) { /* 다음 rAF 프레임에서 base + 효과가 그려짐 */ }
  }

  /* ── 7. 움직이는 미리보기 (rAF) ────────────────────── */

  var rafId = 0;
  var animStart = 0;

  function drawBaseToVisible() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(baseCanvas, 0, 0);
  }

  function animTick(now) {
    rafId = 0;
    if (state.effect === 'none') { drawBaseToVisible(); return; }
    if (!animStart) animStart = now;
    var t = ((now - animStart) / 1000) % D.GIF_LOOP;
    drawBaseToVisible();
    D.drawEffect(ctx, canvas.width, canvas.height, state.effect, t);
    rafId = requestAnimationFrame(animTick);
  }

  function startAnim() {
    if (rafId) return;
    rafId = requestAnimationFrame(animTick);
  }

  function stopAnim() {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    drawBaseToVisible();
  }

  /* ── 8. 폰트 로드 후 렌더 ──────────────────────────── */

  var renderSeq = 0;
  var renderTimer = 0;

  function loadFontsForCard() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var sit = findSituation(state.situation);
    var sample = [sit.kicker, state.body, state.recipient, state.sender, 'To. From. 0123456789 doyulfather.github.io/card …'].join(' ');
    var jobs = [];
    try {
      jobs.push(document.fonts.load('600 68px "Noto Serif KR"', sample));
      jobs.push(document.fonts.load('700 68px "Noto Serif KR"', sample));
      jobs.push(document.fonts.load('600 68px "Noto Sans KR"', sample));
      jobs.push(document.fonts.load('700 68px "Noto Sans KR"', sample));
      jobs.push(document.fonts.load('800 26px "Noto Sans KR"', sample));
    } catch (e) { /* 폰트 API 미지원 환경 */ }
    return Promise.all(jobs).catch(function () {}).then(function () {
      return document.fonts.ready;
    }).catch(function () {});
  }

  function refreshCard() {
    var seq = ++renderSeq;
    return loadFontsForCard().then(function () {
      if (seq !== renderSeq) return;
      renderCard();
    });
  }

  function scheduleRender(delay) {
    if (renderTimer) clearTimeout(renderTimer);
    renderTimer = setTimeout(function () {
      renderTimer = 0;
      refreshCard();
    }, delay == null ? 30 : delay);
  }

  /* ── 9. UI 동기화 ──────────────────────────────────── */

  function autosize() {
    msgText.style.height = 'auto';
    var h = Math.max(128, Math.min(340, msgText.scrollHeight + 4));
    msgText.style.height = h + 'px';
  }

  function syncTextarea() {
    msgText.value = namePrefix() + state.body;
    autosize();
  }

  function syncPressed(container, attr, activeId) {
    var btns = container.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute(attr) === activeId ? 'true' : 'false');
    }
  }

  function syncThemeButtons() {
    var btns = themesEl.querySelectorAll('[data-theme]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-theme') === state.theme ? 'true' : 'false');
    }
  }

  function syncFontButtons() {
    for (var i = 0; i < fontBtns.length; i++) {
      fontBtns[i].setAttribute('aria-pressed', fontBtns[i].getAttribute('data-font') === state.font ? 'true' : 'false');
    }
  }

  function syncPhotoUI() {
    var hasPhoto = !!(state.photo && state.photo.img);
    photoRemoveBtn.hidden = !hasPhoto;
    photoNameEl.textContent = hasPhoto ? (state.photo.name || '내 사진') : '';
    photoSliderRow.hidden = !(hasPhoto && state.theme === 'photo');
    photoDimInput.value = String(state.photoDim);
    photoDimOut.textContent = String(state.photoDim);
    var tile = themesEl.querySelector('[data-theme="photo"]');
    if (tile) {
      tile.classList.toggle('has-photo', hasPhoto);
      var add = tile.querySelector('.ph-add');
      if (add) add.textContent = hasPhoto ? '내 사진 사용' : '사진 넣기';
    }
  }

  function updateCTA() {
    var nm = state.recipient.trim();
    var label = '"' + (nm || '소중한 분') + '"';
    ctaTitle.textContent = '🎵 방금 만든 카드에, ';
    var b = document.createElement('b');
    b.textContent = label;
    ctaTitle.appendChild(b);
    ctaTitle.appendChild(document.createTextNode(' 이름 넣은 1분 맞춤 노래 어때요?'));
  }

  /* ── 9-1. 맞춤 노래 샘플 미니 플레이어 (15초 미리듣기) ── */
  var SAMPLE_LABEL_PLAY = '실제 맞춤 노래 샘플 들어보기 (15초 미리듣기)';
  var SAMPLE_LABEL_PAUSE = '일시정지';
  var SAMPLE_LABEL_RESUME = '계속 듣기 (15초 미리듣기)';
  var SAMPLE_LABEL_AGAIN = '다시 듣기 (15초 미리듣기)';

  function sampleDur() {
    var d = sampleAudio ? sampleAudio.duration : 0;
    return (isFinite(d) && d > 0) ? d : 15;
  }
  function fmtSec(s) {
    s = Math.max(0, Math.floor(s));
    return '0:' + (s < 10 ? '0' : '') + s;
  }
  function syncSampleUI() {
    if (!sampleAudio) return;
    var d = sampleDur();
    var total = Math.round(d);
    var cur = sampleAudio.ended ? total : Math.min(total, Math.floor(sampleAudio.currentTime || 0));
    var pct = Math.max(0, Math.min(100, ((sampleAudio.currentTime || 0) / d) * 100));
    if (sampleFill) sampleFill.style.width = pct.toFixed(1) + '%';
    if (sampleTime) sampleTime.textContent = fmtSec(cur) + ' / ' + fmtSec(total);
    if (sampleTrackBar) sampleTrackBar.setAttribute('aria-valuenow', String(Math.round(pct)));
  }
  function setSampleState(st) {
    if (!sampleBtn) return;
    var playing = st === 'playing';
    samplePlayer.classList.toggle('is-playing', playing);
    sampleBtn.setAttribute('aria-pressed', playing ? 'true' : 'false');
    sampleBtnIcon.textContent = playing ? '⏸' : '▶';
    sampleBtnText.textContent = playing ? SAMPLE_LABEL_PAUSE
      : st === 'paused' ? SAMPLE_LABEL_RESUME
      : st === 'ended' ? SAMPLE_LABEL_AGAIN
      : SAMPLE_LABEL_PLAY;
  }
  if (sampleAudio && sampleBtn) {
    sampleBtn.addEventListener('click', function () {
      if (sampleAudio.paused) {
        if (sampleAudio.ended) { try { sampleAudio.currentTime = 0; } catch (e) {} }
        var pr = sampleAudio.play();
        if (pr && pr.catch) {
          pr.catch(function () {
            setSampleState('idle');
            syncSampleUI();
          });
        }
      } else {
        sampleAudio.pause();
      }
    });
    sampleAudio.addEventListener('play', function () { setSampleState('playing'); });
    sampleAudio.addEventListener('pause', function () {
      setSampleState(sampleAudio.ended ? 'ended' : 'paused');
      syncSampleUI();
    });
    sampleAudio.addEventListener('ended', function () { setSampleState('ended'); syncSampleUI(); });
    sampleAudio.addEventListener('timeupdate', syncSampleUI);
    sampleAudio.addEventListener('loadedmetadata', syncSampleUI);
    sampleAudio.addEventListener('error', function () {
      setSampleState('idle');
      var cap = $('sampleCaption');
      if (cap) cap.textContent = '샘플을 불러오지 못했어요. 잠시 후 다시 눌러 주세요.';
    });
    syncSampleUI();
  }

  /* ── 10. 토스트 / 모달 ─────────────────────────────── */

  var toastTimer = 0;
  function showToast(text, ms) {
    toastEl.textContent = text;
    toastEl.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 2600);
  }

  var modalUrl = null;
  function openModal(url, kind, extMode) {
    /* blob: URL(GIF)만 해제 대상 — JPG는 data: URL이라 해제하지 않음 */
    if (modalUrl && modalUrl.indexOf('blob:') === 0 && modalUrl !== url) { try { URL.revokeObjectURL(modalUrl); } catch (e) {} }
    if (url) modalUrl = url;
    if (modalUrl) modalImg.src = modalUrl;
    /* extMode 생략 시 UA로 자동 판정 — 카톡·인스타 등 인앱이면 외부 브라우저 버튼을 띄운다 */
    var inApp = (extMode === undefined) ? isInAppBrowser() : !!extMode;
    if (kind === 'gif') {
      modalTitle.textContent = '✨ 움직이는 카드가 완성됐어요!';
      modalDesc.innerHTML = inApp
        ? '카톡 안에서는 GIF 파일이 바로 저장되지 않아요. 아래 움직이는 카드를 <strong>길게 눌러</strong> 저장해 보시고, 안 되면 <strong>크롬·인터넷으로 열어서</strong> 저장해 주세요.'
        : '아래 <strong>움직이는 카드(GIF)</strong>를 <strong>1~2초 길게 눌러</strong> ‘사진 저장’을 누르면 카톡·인스타·밴드에서 바로 움직여요.';
    } else if (inApp) {
      modalTitle.textContent = '📱 카톡에서는 이렇게 저장해요';
      modalDesc.innerHTML = '카톡 안에서는 파일이 바로 저장되지 않아요. 아래 이미지를 <strong>1~2초 길게 눌러</strong> ‘이미지 저장’을 누르거나, <strong>크롬·인터넷으로 열어서 저장</strong>해 주세요.';
    } else {
      modalTitle.textContent = '📱 휴대폰에 사진으로 저장하기';
      modalDesc.innerHTML = '아래 <strong>고화질 JPG 이미지</strong>를 <strong>1~2초 길게 눌러</strong> ‘사진 저장’(또는 ‘이미지 저장’)을 눌러 주세요. 카톡·삼성 인터넷에서도 바로 저장돼요. PC에서는 ‘📥 고화질 이미지 저장 (JPG)’을 누르면 다운로드 폴더에 저장돼요.';
    }
    if (modalCard) {
      modalCard.classList.toggle('is-ext', inApp);
      modalCard.scrollTop = 0;
    }
    if (modalOpenExt) modalOpenExt.hidden = !inApp;
    if (modalExtHint) modalExtHint.hidden = !inApp;
    if (modalCopyUrl) modalCopyUrl.hidden = !inApp;
    if (modalExtHintText) {
      modalExtHintText.innerHTML = isIOS()
        ? '버튼이 안 열리면 오른쪽 위 <b>⋮</b> → ‘Safari에서 열기’'
        : '버튼이 안 열리면 오른쪽 위 <b>⋮</b> → ‘다른 브라우저로 열기’';
    }
    /* 카톡 인앱에서는 ‘외부 브라우저로 열어 저장’이 주 버튼 — 파일 공유 버튼은 숨겨 공간을 아낀다 */
    if (modalShareBtn) modalShareBtn.hidden = (kind === 'gif') || inApp;
    modalEl.hidden = false;
    modalClose.focus();
  }
  function closeModal() {
    modalEl.hidden = true;
    saveBtn.focus();
  }
  modalClose.addEventListener('click', closeModal);
  modalEl.addEventListener('click', function (e) { if (e.target === modalEl) closeModal(); });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!modalEl.hidden) closeModal();
    if (!envModal.hidden) closeEnvelope();
  });

  function isTouchDevice() {
    try {
      if (window.matchMedia && window.matchMedia('(pointer:coarse)').matches) return true;
    } catch (e) {}
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  }

  /* 카카오톡 인앱 브라우저: a.download(blob: 다운로드)가 막히고 "지원하지 않는 파일 형식입니다." 토스트가 뜬다 */
  function isKakaoInApp() {
    return /KAKAOTALK/i.test(navigator.userAgent || '');
  }
  /* 일반 인앱 브라우저(페이스북·인스타그램·네이버 앱·라인)도 다운로드가 막히므로 같게 안전 처리 */
  function isInAppBrowser() {
    if (isKakaoInApp()) return true;
    return /FBAN|FBAV|Instagram|NAVER\(inapp|Line\//i.test(navigator.userAgent || '');
  }
  function isAndroid() { return /Android/i.test(navigator.userAgent || ''); }
  function isIOS() { return /iPhone|iPad|iPod/i.test(navigator.userAgent || ''); }

  /* ── 11. 저장 / 복사 / 공유 ────────────────────────── */

  function baseBlob(type, quality) {
    return new Promise(function (resolve) {
      try {
        if (baseCanvas.toBlob) baseCanvas.toBlob(function (b) { resolve(b); }, type || 'image/jpeg', quality || JPEG_Q);
        else resolve(null);
      } catch (e) { resolve(null); }
    });
  }

  function sizeSuffix() {
    var cfg = sizeCfg();
    return cfg.id === 'square' ? '' : (cfg.id === 'story' ? '-9x16' : '-16x9');
  }

  function jpgName() {
    var sit = findSituation(state.situation);
    return 'doyulfather-card-' + sit.file + sizeSuffix() + '.jpg';
  }

  function gifName() {
    var sit = findSituation(state.situation);
    return 'doyulfather-card-' + sit.file + sizeSuffix() + '-' + state.effect + '.gif';
  }

  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    /* 안전장치: 카톡·인스타 등 인앱 브라우저에서는 a.download를 절대 실행하지 않는다.
       (a.download 클릭이 카톡 WebView에서 "지원하지 않는 파일 형식입니다." 오류를 띄움 → URL만 돌려줌) */
    if (isInAppBrowser()) return url;
    var a = document.createElement('a');
    a.href = url; a.download = name; a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    return url;
  }

  /* ── 카톡 인앱 → 외부 브라우저(크롬·인터넷)로 열어서 저장 ── */
  function extUrlWithState() {
    var c = encodeExtState();
    return c ? (CARD_EXT_URL + '&c=' + c) : CARD_EXT_URL;
  }
  function extIntentUrl() {
    /* intent://doyulfather.github.io/card/?v=20261227d&c=...#Intent;scheme=https;S.browser_fallback_url=...;end */
    var u = extUrlWithState();
    var noScheme = u.replace(/^https:\/\//, '');
    return 'intent://' + noScheme + '#Intent;scheme=https;S.browser_fallback_url=' + encodeURIComponent(u) + ';end';
  }
  function openInExtBrowser() {
    if (isAndroid()) {
      /* 안드로이드: 크롬·삼성 인터넷 등 기본/선택 브라우저로 바로 열기 */
      try { window.location.href = extIntentUrl(); } catch (e) {}
      return;
    }
    /* iOS 등 intent를 못 쓰는 인앱: 주소를 복사해 외부 브라우저에서 열도록 안내 */
    Promise.resolve(copyText(extUrlWithState())).then(function (ok) {
      showToast(ok
        ? '주소를 복사했어요! 오른쪽 위 ⋮ → ‘다른 브라우저로 열기’를 누르거나, 크롬·사파리 주소창에 붙여넣어 열어 주세요.'
        : '오른쪽 위 ⋮ → ‘다른 브라우저로 열기’를 눌러 주세요.', 4200);
    });
  }

  function doSave() {
    refreshCard().then(function () {
      return baseBlob('image/jpeg', JPEG_Q);
    }).then(function (blob) {
      if (!blob) { showToast('저장에 실패했어요. 잠시 후 다시 눌러 주세요.', 3000); return; }
      var nm = state.recipient.trim();
      var cfg = sizeCfg();
      var name = jpgName();
      var jpgData = baseCanvas.toDataURL('image/jpeg', JPEG_Q);
      var touch = isTouchDevice();
      var inApp = isInAppBrowser();
      window.__lastSaveInfo = { name: name, type: blob.type, bytes: blob.size, w: cfg.w, h: cfg.h, touch: touch, inApp: inApp, download: !inApp };
      if (inApp) {
        /* 카톡·인스타 등 인앱: downloadBlob(a.download)을 절대 호출하지 않는다.
           → "지원하지 않는 파일 형식입니다." 오류 원천 차단. 곧바로 저장 모달(data: JPG + 외부 브라우저 열기 버튼) */
        openModal(jpgData, 'jpg', true);
        return;
      }
      if (!touch) {
        downloadBlob(blob, name);
        showToast('카드 저장 완료! 🎉 ' + cfg.label + ' ' + cfg.w + '×' + cfg.h + (nm ? ' · "' + nm + '" 이름 넣은 ' : ' · ') + '맞춤 노래도 아래에서 볼 수 있어요.', 4200);
        return;
      }
      /* 모바일(크롬·삼성 인터넷·사파리): 다운로드(안드로이드 크롬 등)를 먼저 시도하되, 막혀도 오류 없이 JPG 저장 모달(data: URL)을 띄운다 */
      try { downloadBlob(blob, name); } catch (e) {}
      openModal(jpgData, 'jpg', false);
      showToast('고화질 JPG 카드 완성! 🎉 ' + cfg.label + ' ' + cfg.w + '×' + cfg.h + ' · 아래 안내창에서 길게 눌러 사진 저장을 눌러 주세요.', 4200);
    });
  }

  saveBtn.addEventListener('click', doSave);

  saveHelpBtn.addEventListener('click', function () {
    refreshCard().then(function () {
      openModal(baseCanvas.toDataURL('image/jpeg', JPEG_Q), 'jpg');
    });
  });

  if (modalOpenExt) modalOpenExt.addEventListener('click', openInExtBrowser);
  if (modalCopyUrl) {
    modalCopyUrl.addEventListener('click', function () {
      Promise.resolve(copyText(extUrlWithState())).then(function (ok) {
        showToast(ok ? '주소를 복사했어요! 크롬·인터넷 주소창에 붙여넣어 열어 주세요.' : '주소를 복사하지 못했어요. 오른쪽 위 ⋮ → ‘다른 브라우저로 열기’를 눌러 주세요.', 3600);
      });
    });
  }

  /* ── 12. 움직이는 GIF 저장 (gifenc · 100% 브라우저 로컬) ── */

  var gifBusy = false;

  function setGifProgress(pct) {
    if (gifProgressFill) gifProgressFill.style.width = Math.max(0, Math.min(100, pct)) + '%';
    if (gifProgressText) gifProgressText.textContent = '움직이는 카드 만드는 중… ' + pct + '%';
  }

  function generateGif(onProgress) {
    return new Promise(function (resolve, reject) {
      var G = window.GIFENC;
      if (!G || !G.GIFEncoder) { reject(new Error('gif-encoder-missing')); return; }
      var cfg = sizeCfg();
      var gw = cfg.gifW, gh = cfg.gifH;
      var n = D.GIF_FRAMES;
      var delayMs = Math.round((D.GIF_LOOP * 1000) / n);   /* 83ms → GIF 지연 8cs */
      var gcan = document.createElement('canvas');
      gcan.width = gw; gcan.height = gh;
      var gctx = gcan.getContext('2d', { willReadFrequently: true });
      var enc = G.GIFEncoder();
      var palette = null, prev = null;
      var TRANSP = 255;
      var frames = n;
      var i = 0;
      var effect = state.effect;

      function step() {
        try {
          var end = Math.min(n, i + 3);
          for (; i < end; i++) {
            var t = D.GIF_LOOP * i / n;
            gctx.setTransform(1, 0, 0, 1, 0, 0);
            gctx.clearRect(0, 0, gw, gh);
            gctx.drawImage(baseCanvas, 0, 0, gw, gh);
            if (effect !== 'none') D.drawEffect(gctx, gw, gh, effect, t);
            var rgba = gctx.getImageData(0, 0, gw, gh).data;
            if (i === 0) {
              palette = G.quantize(rgba, 255, { format: 'rgb565' });
              palette.push([0, 0, 0]);                       /* 255번 = 투명(변화 없는 픽셀) */
              var idx0 = G.applyPalette(rgba, palette, 'rgb565');
              enc.writeFrame(idx0, gw, gh, { palette: palette, delay: delayMs, repeat: 0, dispose: 1 });
              prev = idx0;
            } else {
              var idx = G.applyPalette(rgba, palette, 'rgb565');
              var out = new Uint8Array(idx.length);
              for (var p = 0; p < idx.length; p++) {
                out[p] = (idx[p] === prev[p]) ? TRANSP : idx[p];   /* 달라진 픽셀만 기록 → 용량 대폭 절감 */
              }
              enc.writeFrame(out, gw, gh, { delay: delayMs, transparent: true, transparentIndex: TRANSP, dispose: 1 });
              prev = idx;
            }
          }
          if (onProgress) onProgress(Math.round((i / n) * 100));
          if (i < n) { setTimeout(step, 0); return; }
          enc.finish();
          var bytes = enc.bytes();
          resolve({ blob: new Blob([bytes], { type: 'image/gif' }), frames: frames, w: gw, h: gh, delayMs: delayMs });
        } catch (err) { reject(err); }
      }
      step();
    });
  }

  function doGif() {
    if (gifBusy) return;
    if (state.effect === 'none') {
      showToast('먼저 움직이는 효과를 골라 주세요! ✨ 황금 반짝이 · ❄️ 눈송이 · 🌸 꽃잎', 3600);
      effectSeg.classList.remove('flash');
      void effectSeg.offsetWidth;
      effectSeg.classList.add('flash');
      try { effectSeg.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      return;
    }
    gifBusy = true;
    gifBtn.disabled = true;
    gifBtn.classList.add('busy');
    gifProgress.hidden = false;
    setGifProgress(0);
    var t0 = performance.now();
    refreshCard().then(function () {
      return generateGif(function (pct) { setGifProgress(pct); });
    }).then(function (res) {
      var ms = Math.round(performance.now() - t0);
      var info = { bytes: res.blob.size, kb: Math.round(res.blob.size / 1024), frames: res.frames, ms: ms, w: res.w, h: res.h, delayMs: res.delayMs, effect: state.effect, size: state.size };
      window.__lastGifInfo = info;
      setGifProgress(100);
      if (isInAppBrowser()) {
        /* 카톡·인스타 등 인앱: downloadBlob(a.download) 금지 → 다운로드 시도 없이 미리보기 URL만 만들어 모달로 */
        var inAppUrl = URL.createObjectURL(res.blob);
        openModal(inAppUrl, 'gif', true);
      } else {
        var url = downloadBlob(res.blob, gifName());
        showToast('움직이는 카드 완성! ✨ ' + info.kb.toLocaleString() + 'KB · ' + res.frames + '프레임 · 3초 루프 GIF', 4600);
        if (isTouchDevice()) openModal(url, 'gif', false);
      }
    }).catch(function (err) {
      showToast('GIF를 만들지 못했어요. 잠시 후 다시 눌러 주세요. (' + (err && err.message ? err.message : '오류') + ')', 3600);
    }).then(function () {
      gifBusy = false;
      gifBtn.disabled = false;
      gifBtn.classList.remove('busy');
      setTimeout(function () { gifProgress.hidden = true; }, 900);
    });
  }

  gifBtn.addEventListener('click', doGif);

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacyCopy(text); });
    }
    return Promise.resolve(legacyCopy(text));
  }
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  copyBtn.addEventListener('click', function () {
    var txt = fullText();
    if (!txt) { showToast('복사할 문구가 비어 있어요. 문구를 먼저 적어 주세요.', 2600); return; }
    Promise.resolve(copyText(txt)).then(function (ok) {
      if (ok) showToast('문구를 복사했어요! 카톡에 붙여넣기만 하면 돼요 📋', 2600);
      else showToast('복사가 잘 안 됐어요. 문구 칸을 길게 눌러 직접 복사해 주세요.', 3200);
    });
  });

  function shareCardFile(onFail) {
    var shareText = fullText() + '\n\n🎁 10초 만에 카드 만들기 → ' + CARD_URL;
    var canFileShare = false, file = null;
    refreshCard().then(function () { return baseBlob('image/jpeg', JPEG_Q); }).then(function (blob) {
      if (blob && typeof File === 'function' && navigator.canShare) {
        try {
          file = new File([blob], jpgName(), { type: 'image/jpeg' });
          canFileShare = navigator.canShare({ files: [file] });
        } catch (e) { canFileShare = false; }
      }
      if (canFileShare && navigator.share) {
        return navigator.share({ files: [file], title: '도율파더 카드', text: shareText }).then(function () { return 'shared'; });
      }
      if (navigator.share) {
        return navigator.share({ title: '도율파더 카드', text: shareText }).then(function () { return 'shared'; });
      }
      return 'fallback';
    }).catch(function (err) {
      if (err && err.name === 'AbortError') return 'aborted';
      return 'fallback';
    }).then(function (result) {
      if (result === 'shared' || result === 'aborted') return;
      if (onFail) onFail(shareText);
    });
  }

  shareBtn.addEventListener('click', function () {
    shareCardFile(function (shareText) {
      Promise.resolve(copyText(shareText)).then(function (ok) {
        if (ok) showToast('공유 문구와 링크를 복사했어요. 카톡·문자에 붙여넣기 하세요! 📤', 3000);
        else showToast('공유가 안 되면 📋 문구만 복사하기를 눌러 보내 주세요.', 3000);
      });
    });
  });

  if (modalShareBtn) {
    modalShareBtn.addEventListener('click', function () {
      shareCardFile(function () {
        showToast('이 브라우저에서는 파일 공유가 안 돼요. 창을 닫고 위 이미지를 1~2초 길게 눌러 사진 저장을 눌러 주세요.', 3600);
      });
    });
  }

  /* ── 13. 💌 봉투에서 꺼내 보기 ─────────────────────── */

  function openEnvelope() {
    refreshCard().then(function () {
      var cfg = sizeCfg();
      envImg.src = baseCanvas.toDataURL('image/png');
      envImg.alt = '봉투에서 꺼낸 완성 카드';
      var w = cfg.id === 'story' ? 150 : (cfg.id === 'banner' ? 262 : 196);
      envCard.style.width = w + 'px';
      var cardH = w * cfg.h / cfg.w;
      var rise = Math.round(Math.min(cardH + 26, 330));
      envelope.style.setProperty('--rise', rise + 'px');
      envelope.style.marginTop = (rise + 26) + 'px';
      envModal.hidden = false;
      playEnvelope();
      envClose.focus();
    });
  }

  var flapTimer = 0;
  function playEnvelope() {
    envelope.classList.remove('play', 'opened');
    void envelope.offsetWidth;
    var reduce = false;
    try { reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    envelope.classList.toggle('reduced', !!reduce);
    envelope.classList.add('play');
    if (flapTimer) clearTimeout(flapTimer);
    /* 봉투 뚜껑이 열린 뒤에는 카드 뒤로 숨겨 카드가 뚜껑에 가리지 않게 */
    flapTimer = setTimeout(function () { envelope.classList.add('opened'); }, reduce ? 0 : 620);
  }

  function closeEnvelope() {
    envModal.hidden = true;
    envelopeBtn.focus();
  }

  envelopeBtn.addEventListener('click', openEnvelope);
  envReplay.addEventListener('click', playEnvelope);
  envClose.addEventListener('click', closeEnvelope);
  envModal.addEventListener('click', function (e) { if (e.target === envModal) closeEnvelope(); });

  /* ── 14. 선택 이벤트 ───────────────────────────────── */

  function selectSituation(id) {
    var next = findSituation(id);
    if (!next || next.id === state.situation) return;
    state.situation = next.id;
    state.msgIndex = 0;
    state.body = MESSAGES[state.situation][state.relation][0];
    if (!state.themeManual) state.theme = next.theme;
    syncPressed(tabsEl, 'data-situation', state.situation);
    syncThemeButtons();
    syncPhotoUI();
    syncTextarea();
    scheduleRender(10);
  }

  function selectRelation(id) {
    if (id === state.relation) return;
    var found = false, i;
    for (i = 0; i < RELATIONS.length; i++) if (RELATIONS[i].id === id) found = true;
    if (!found) return;
    state.relation = id;
    state.msgIndex = 0;
    state.body = MESSAGES[state.situation][state.relation][0];
    syncPressed(relationsEl, 'data-relation', state.relation);
    syncTextarea();
    scheduleRender(10);
  }

  tabsEl.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-situation]') : null;
    if (btn) selectSituation(btn.getAttribute('data-situation'));
  });

  relationsEl.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-relation]') : null;
    if (btn) selectRelation(btn.getAttribute('data-relation'));
  });

  themesEl.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('[data-theme]') : null;
    if (!btn) return;
    var id = btn.getAttribute('data-theme');
    if (id === 'photo' && !(state.photo && state.photo.img)) {
      photoInput.click();
      return;
    }
    if (state.theme !== id) {
      state.theme = id;
      state.themeManual = true;
      state.photoDim = state.photoDim;   /* 유지 */
      syncThemeButtons();
      syncPhotoUI();
      scheduleRender(0);
    }
  });

  fontBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.font = btn.getAttribute('data-font') === 'sans' ? 'sans' : 'serif';
      syncFontButtons();
      scheduleRender(0);
    });
  });

  sizeBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-size');
      if (!SIZES[id] || id === state.size) return;
      state.size = id;
      syncPressed(sizeSeg, 'data-size', id);
      scheduleRender(0);
    });
  });

  effectBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var id = btn.getAttribute('data-effect');
      if (id === state.effect) return;
      state.effect = id;
      animStart = 0;
      syncPressed(effectSeg, 'data-effect', id);
      gifBtn.classList.toggle('ready', id !== 'none');
      if (id === 'none') stopAnim(); else startAnim();
      scheduleRender(0);
    });
  });

  /* ── 15. 📸 내 사진 올리기 (100% 로컬) ─────────────── */

  photoInput.addEventListener('change', function () {
    var f = photoInput.files && photoInput.files[0];
    if (!f) return;
    if (f.type && !/^image\//.test(f.type)) {
      showToast('사진 파일(jpg·png 등)만 올릴 수 있어요.', 3000);
      photoInput.value = '';
      return;
    }
    var url = URL.createObjectURL(f);
    var img = new Image();
    img.onload = function () {
      if (state.photo && state.photo.url) { try { URL.revokeObjectURL(state.photo.url); } catch (e) {} }
      state.photo = { img: img, url: url, name: f.name };
      state.photoName = f.name;
      state.theme = 'photo';
      state.themeManual = true;
      syncThemeButtons();
      syncPhotoUI();
      scheduleRender(0);
      showToast('사진을 카드 배경으로 올렸어요! 📸 내 휴대폰 안에서만 합성돼요.', 3200);
      photoInput.value = '';
    };
    img.onerror = function () {
      try { URL.revokeObjectURL(url); } catch (e) {}
      showToast('사진을 불러오지 못했어요. 다른 사진으로 해 보세요.', 3000);
      photoInput.value = '';
    };
    img.src = url;
  });

  photoRemoveBtn.addEventListener('click', function () {
    if (state.photo && state.photo.url) { try { URL.revokeObjectURL(state.photo.url); } catch (e) {} }
    state.photo = null;
    state.photoName = '';
    if (state.theme === 'photo') {
      state.theme = findSituation(state.situation).theme;
      state.themeManual = false;
    }
    syncThemeButtons();
    syncPhotoUI();
    scheduleRender(0);
    showToast('사진을 뺐어요. 디자인 배경으로 돌아왔어요.', 2400);
  });

  photoDimInput.addEventListener('input', function () {
    state.photoDim = Number(photoDimInput.value) || 0;
    photoDimOut.textContent = String(state.photoDim);
    scheduleRender(10);
  });

  rerollBtn.addEventListener('click', function () {
    var pool = MESSAGES[state.situation][state.relation];
    state.msgIndex = (state.msgIndex + 1) % pool.length;
    state.body = pool[state.msgIndex];
    syncTextarea();
    scheduleRender(0);
    showToast('새 문구를 골랐어요! 마음에 들면 저장하세요 ✨', 1700);
  });

  recipientEl.addEventListener('input', function () {
    state.recipient = recipientEl.value;
    syncTextarea();
    updateCTA();
    scheduleRender(40);
  });

  senderEl.addEventListener('input', function () {
    state.sender = senderEl.value;
    scheduleRender(40);
  });

  msgText.addEventListener('input', function () {
    var v = msgText.value;
    var p = namePrefix();
    state.body = (p && v.indexOf(p) === 0) ? v.slice(p.length) : v;
    autosize();
    scheduleRender(60);
  });

  /* ── 16. 초기화 ────────────────────────────────────── */

  /* 카톡 인앱 → 크롬·인터넷으로 열 때 ?c= 로 카드 설정(상황·관계·배경·문구·이름·크기·효과)을 이어받는다.
     (내 사진은 기기 로컬이라 넘어가지 않음) */
  function encodeExtState() {
    try {
      var payload = {
        v: 1, s: state.situation, r: state.relation, t: state.theme, f: state.font,
        to: state.recipient, fr: state.sender, b: state.body, z: state.size, e: state.effect
      };
      var json = JSON.stringify(payload);
      return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) { return ''; }
  }

  function decodeExtState(str) {
    try {
      var b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      return JSON.parse(decodeURIComponent(escape(atob(b64))));
    } catch (e) { return null; }
  }

  function restoreFromUrl() {
    try {
      if (!window.URLSearchParams) return false;
      var c = new URLSearchParams(window.location.search).get('c');
      if (!c) return false;
      var p = decodeExtState(c);
      if (!p || typeof p !== 'object') return false;
      var has = function (list, id) {
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return true;
        return false;
      };
      var ok = false;
      if (p.s && has(SITUATIONS, p.s)) { state.situation = p.s; ok = true; }
      if (p.r && has(RELATIONS, p.r)) state.relation = p.r;
      if (p.t && p.t !== 'photo' && has(THEMES, p.t)) { state.theme = p.t; state.themeManual = true; }
      if (p.f === 'sans' || p.f === 'serif') state.font = p.f;
      if (typeof p.to === 'string' && p.to.length <= 20) state.recipient = p.to;
      if (typeof p.fr === 'string' && p.fr.length <= 20) state.sender = p.fr;
      if (typeof p.b === 'string' && p.b.trim() && p.b.length <= 400) state.body = p.b;
      if (p.z && SIZES[p.z]) state.size = p.z;
      if (p.e && D.EFFECTS && has(D.EFFECTS, p.e)) state.effect = p.e;
      return ok;
    } catch (e) { return false; }
  }

  function preloadRest() {
    /* 첫 화면이 뜬 뒤 나머지 배경 그림을 조용히 미리 받아 둠 (로컬 파일) */
    THEMES.forEach(function (th) {
      if (th.kind === 'image') getThemeImage(th);
    });
  }

  function init() {
    var restored = restoreFromUrl();   /* ?c= 로 넘어온 카드 설정 이어받기 */
    if (restored) {
      recipientEl.value = state.recipient;
      senderEl.value = state.sender;
    }
    syncPressed(tabsEl, 'data-situation', state.situation);
    syncPressed(relationsEl, 'data-relation', state.relation);
    syncPressed(sizeSeg, 'data-size', state.size);
    syncPressed(effectSeg, 'data-effect', state.effect);
    syncThemeButtons();
    syncFontButtons();
    syncPhotoUI();
    syncTextarea();
    gifBtn.classList.toggle('ready', state.effect !== 'none');
    updateCTA();
    renderCard();               /* 폰트 준비 전 기본 폰트로 즉시 1차 렌더 */
    refreshCard();              /* 폰트 로드 완료 후 다시 렌더 */
    if (document.fonts && document.fonts.addEventListener) {
      try { document.fonts.addEventListener('loadingdone', function () { scheduleRender(10); }); } catch (e) {}
    }
    setTimeout(preloadRest, 1200);
    if (restored) showToast('카톡에서 고른 카드 설정을 그대로 불러왔어요! 이제 ‘📥 고화질 이미지 저장 (JPG)’을 눌러 주세요.', 4200);
  }

  /* 테스트·디버그용 (화면에는 영향 없음) */
  window.__cardV2 = {
    state: state,
    sizes: SIZES,
    getThemeImage: getThemeImage,
    renderNow: function () { return refreshCard(); },
    renderSync: renderCard,
    getLastGif: function () { return window.__lastGifInfo || null; },
    isKakaoInApp: isKakaoInApp,
    isInAppBrowser: isInAppBrowser,
    extUrlWithState: extUrlWithState,
    extIntentUrl: extIntentUrl
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
