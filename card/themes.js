/* ==========================================================================
   도율파더 10초 카드 v2 — themes.js
   · 코드로 그리는 프리미엄 Canvas 테마 6종 (1:1 / 9:16 / 16:9 자동 재계산)
   · AI 수채화 일러스트 배경 6종 (cover 크롭 + 글자 가독성 스크림)
   · 내 사진(📸) 배경 (cover 크롭 + 어두운 오버레이 + 금박/화이트 프레임)
   ========================================================================== */
window.DFC = window.DFC || {};
(function (D) {
  'use strict';

  /* ── 작은 그리기 도우미 ─────────────────────────────── */

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function frame(c, W, H, color, alpha, lw, inset, radius) {
    c.save();
    c.globalAlpha = alpha;
    c.strokeStyle = color;
    c.lineWidth = lw;
    rr(c, inset, inset, W - inset * 2, H - inset * 2, radius || 30);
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

  function sparkle(c, cx, cy, r, color, alpha) {
    c.save();
    c.globalAlpha = alpha == null ? 1 : alpha;
    c.fillStyle = color;
    c.beginPath();
    for (var i = 0; i < 8; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 4;
      var rad = (i % 2 === 0) ? r : r * 0.3;
      var x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath(); c.fill();
    c.restore();
  }

  function snowflake(c, x, y, r, alpha) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = '#ffffff';
    c.lineCap = 'round';
    c.globalAlpha = alpha;
    for (var i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      c.lineWidth = Math.max(1.3, r * 0.12);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -r); c.stroke();
      for (var k = 0; k < 2; k++) {
        var s = k === 0 ? 0.56 : 0.82;
        c.beginPath();
        c.moveTo(0, -r * s); c.lineTo(r * 0.22, -r * s - r * 0.2);
        c.moveTo(0, -r * s); c.lineTo(-r * 0.22, -r * s - r * 0.2);
        c.stroke();
      }
    }
    c.restore();
  }

  function flower(c, x, y, r, petal, center, alpha, petals) {
    c.save();
    c.translate(x, y);
    c.globalAlpha = alpha == null ? 1 : alpha;
    var n = petals || 5;
    for (var i = 0; i < n; i++) {
      c.save();
      c.rotate(i * Math.PI * 2 / n);
      c.fillStyle = petal;
      c.beginPath();
      c.ellipse(0, -r * 0.62, r * 0.42, r * 0.62, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
    c.fillStyle = center;
    c.beginPath(); c.arc(0, 0, r * 0.26, 0, Math.PI * 2); c.fill();
    c.restore();
  }

  function leaf(c, x, y, len, angle, color, alpha) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.globalAlpha = alpha == null ? 0.8 : alpha;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(len * 0.5, -len * 0.34, len, 0);
    c.quadraticCurveTo(len * 0.5, len * 0.34, 0, 0);
    c.fill();
    c.restore();
  }

  function drawRibbon(c, cx, cy, hw, hh) {
    c.save();
    /* 리본 꼬리 */
    c.fillStyle = '#c99a3d';
    c.beginPath();
    c.moveTo(cx - hw + 8, cy - hh + 10);
    c.lineTo(cx - hw - 58, cy - hh + 10);
    c.lineTo(cx - hw - 36, cy);
    c.lineTo(cx - hw - 58, cy + hh + 10);
    c.lineTo(cx - hw + 8, cy + hh + 10);
    c.closePath(); c.fill();
    c.beginPath();
    c.moveTo(cx + hw - 8, cy - hh + 10);
    c.lineTo(cx + hw + 58, cy - hh + 10);
    c.lineTo(cx + hw + 36, cy);
    c.lineTo(cx + hw + 58, cy + hh + 10);
    c.lineTo(cx + hw - 8, cy + hh + 10);
    c.closePath(); c.fill();
    /* 접힘 그림자 */
    c.fillStyle = 'rgba(120,80,20,.32)';
    c.beginPath();
    c.moveTo(cx - hw + 8, cy + hh - 6); c.lineTo(cx - hw + 8, cy + hh + 10); c.lineTo(cx - hw - 10, cy + hh + 10); c.closePath(); c.fill();
    c.beginPath();
    c.moveTo(cx + hw - 8, cy + hh - 6); c.lineTo(cx + hw - 8, cy + hh + 10); c.lineTo(cx + hw + 10, cy + hh + 10); c.closePath(); c.fill();
    /* 가운데 띠 */
    var bg = c.createLinearGradient(0, cy - hh, 0, cy + hh);
    bg.addColorStop(0, '#fbe39a');
    bg.addColorStop(.5, '#efc25a');
    bg.addColorStop(1, '#d9a53c');
    c.fillStyle = bg;
    rr(c, cx - hw, cy - hh, hw * 2, hh * 2, 18);
    c.fill();
    c.strokeStyle = 'rgba(120,80,20,.35)';
    c.lineWidth = 2;
    c.stroke();
    c.restore();
  }

  /* ── 1. 2027 골드 선라이즈 ───────────────────────────── */

  function drawSunrise(c, W, H, cfg) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#050b1e');
    g.addColorStop(.4, '#0c1b3e');
    g.addColorStop(.68, '#1b3367');
    g.addColorStop(.84, '#3a3460');
    g.addColorStop(1, '#0a1228');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    var area = (W * H) / (1080 * 1080);
    var rnd = mulberry32(2027);
    var nStars = Math.round(95 * Math.sqrt(area));
    for (var i = 0; i < nStars; i++) {
      var x = rnd() * W, y = rnd() * H * 0.48, r = 0.6 + rnd() * 1.7;
      c.globalAlpha = 0.16 + rnd() * 0.55;
      c.fillStyle = '#ffeab5';
      c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    }
    c.globalAlpha = 1;

    var horizon = H - 74;
    var R = H * 0.61;      /* 높이 기준 — 16:9에서도 해돋이 글로우가 글씨를 덮지 않음 */

    /* 해돋이 글로우 */
    var rg = c.createRadialGradient(W / 2, horizon, 20, W / 2, horizon, R);
    rg.addColorStop(0, 'rgba(255,224,146,.95)');
    rg.addColorStop(.2, 'rgba(255,176,74,.6)');
    rg.addColorStop(.55, 'rgba(255,138,58,.22)');
    rg.addColorStop(.8, 'rgba(255,120,40,.06)');
    rg.addColorStop(1, 'rgba(255,120,40,0)');
    c.fillStyle = rg; c.fillRect(0, 0, W, H);

    /* 햇살 */
    c.save();
    c.beginPath(); c.rect(0, 0, W, horizon); c.clip();
    for (var k = 0; k < 28; k++) {
      var a = Math.PI + (k + 0.5) / 28 * Math.PI;
      c.beginPath();
      c.moveTo(W / 2, horizon);
      c.lineTo(W / 2 + Math.cos(a) * R * 2.2, horizon + Math.sin(a) * R * 2.2);
      c.closePath();
      c.fillStyle = 'rgba(255,214,130,' + (0.03 + (k % 3) * 0.02) + ')';
      c.fill();
    }
    c.restore();

    /* 해 (반원) — 높이에 맞춰 커지므로 16:9에서도 From. 글씨를 가리지 않음 */
    var sunR = 92 * Math.min(1.8, H / 1080);
    var dg = c.createLinearGradient(0, horizon - sunR, 0, horizon);
    dg.addColorStop(0, '#fff7d6');
    dg.addColorStop(.6, '#ffd778');
    dg.addColorStop(1, '#ffab45');
    c.save();
    c.beginPath(); c.arc(W / 2, horizon, sunR, Math.PI, 2 * Math.PI); c.closePath();
    c.fillStyle = dg; c.fill();
    c.restore();

    /* 언덕 실루엣 */
    c.beginPath();
    c.moveTo(0, H); c.lineTo(0, H - 104);
    c.bezierCurveTo(W * .185, H - 162, W * .333, H - 142, W * .5, H - 118);
    c.bezierCurveTo(W * .667, H - 94, W * .806, H - 160, W, H - 114);
    c.lineTo(W, H); c.closePath();
    var hg = c.createLinearGradient(0, H - 160, 0, H);
    hg.addColorStop(0, '#0a1634'); hg.addColorStop(1, '#04081a');
    c.fillStyle = hg; c.fill();

    c.save();
    c.strokeStyle = 'rgba(255,206,120,.42)'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, H - 104);
    c.bezierCurveTo(W * .185, H - 162, W * .333, H - 142, W * .5, H - 118);
    c.bezierCurveTo(W * .667, H - 94, W * .806, H - 160, W, H - 114);
    c.stroke();
    c.restore();

    frame(c, W, H, '#e9c06a', .8, 2.5, 30, 34);
    frame(c, W, H, '#e9c06a', .3, 1.2, 48, 24);
    var corners = [[30, 30], [W - 30, 30], [30, H - 30], [W - 30, H - 30]];
    for (var j = 0; j < corners.length; j++) diamond(c, corners[j][0], corners[j][1], 7, '#ffd98a', .9);
    sparkle(c, W / 2, cfg.kicker - 80, 10, '#ffe4a1', .9);
  }

  /* ── 2. 겨울 눈밤 한지 ──────────────────────────────── */

  function drawHanji(c, W, H, cfg) {
    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#faf1df');
    g.addColorStop(.55, '#f2e4c9');
    g.addColorStop(1, '#e9d6b2');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    var area = (W * H) / (1080 * 1080);
    var rnd = mulberry32(1207);
    var nf = Math.round(420 * Math.sqrt(area));
    for (var i = 0; i < nf; i++) {
      var x = rnd() * W, y = rnd() * H, len = 8 + rnd() * 26, ang = rnd() * Math.PI * 2;
      c.strokeStyle = 'rgba(150,112,58,' + (0.03 + rnd() * 0.07) + ')';
      c.lineWidth = 0.8 + rnd() * 1.2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); c.stroke();
    }

    /* 따뜻한 비네트 */
    var vg = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.24, W / 2, H / 2, Math.max(W, H) * 0.74);
    vg.addColorStop(0, 'rgba(255,250,235,0)');
    vg.addColorStop(1, 'rgba(160,120,60,.22)');
    c.fillStyle = vg; c.fillRect(0, 0, W, H);

    /* 눈송이 보케 */
    var rnd2 = mulberry32(77);
    var nb = Math.round(26 * Math.sqrt(area));
    for (var b = 0; b < nb; b++) {
      var bx = rnd2() * W;
      var by = rnd2() < .5 ? rnd2() * H * 0.213 : H * 0.76 + rnd2() * H * 0.24;
      var br = 4 + rnd2() * 16;
      c.fillStyle = 'rgba(255,255,255,' + (0.25 + rnd2() * 0.4) + ')';
      c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2); c.fill();
    }

    /* 테두리 눈결정 (비율 좌표) */
    var flakes = [
      [.111, .278, 18, .55], [.891, .243, 22, .5], [.081, .704, 16, .45], [.922, .667, 20, .5],
      [.206, .139, 15, .5], [.794, .111, 17, .5], [.148, .891, 15, .45], [.861, .881, 18, .45],
      [.5, .081, 14, .45], [.067, .481, 13, .4], [.935, .481, 14, .42], [.278, .937, 12, .4], [.741, .937, 13, .4]
    ];
    for (var f = 0; f < flakes.length; f++) {
      snowflake(c, W * flakes[f][0], H * flakes[f][1], flakes[f][2], flakes[f][3]);
    }

    /* 아래쪽 눈더미 */
    c.save();
    c.fillStyle = 'rgba(255,255,255,.42)';
    c.beginPath();
    c.moveTo(0, H); c.lineTo(0, H - 64);
    c.bezierCurveTo(W * .167, H - 94, W * .333, H - 54, W * .5, H - 70);
    c.bezierCurveTo(W * .667, H - 86, W * .833, H - 48, W, H - 76);
    c.lineTo(W, H); c.closePath(); c.fill();
    c.restore();

    /* 금박 테두리 */
    frame(c, W, H, '#b08a3e', .85, 3, 30, 34);
    frame(c, W, H, '#b08a3e', .45, 1.2, 48, 24);
    var corners = [[30, 30], [W - 30, 30], [30, H - 30], [W - 30, H - 30]];
    for (var j = 0; j < corners.length; j++) diamond(c, corners[j][0], corners[j][1], 8, '#b08a3e', .9);
    sparkle(c, W / 2, cfg.kicker - 80, 11, '#b08a3e', .7);
  }

  /* ── 3. 봄날 수채화 꽃 ──────────────────────────────── */

  function drawBlossom(c, W, H, cfg) {
    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#fffaf3');
    g.addColorStop(.6, '#fff0e6');
    g.addColorStop(1, '#ffe4d8');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    var area = (W * H) / (1080 * 1080);
    var big = Math.max(W, H) / 1080;
    var blobs = [
      [.111, .074, 420, 'rgba(255,150,132,.36)'],
      [.935, .130, 440, 'rgba(255,190,150,.42)'],
      [.056, .935, 460, 'rgba(255,176,186,.34)'],
      [.926, .889, 420, 'rgba(255,142,128,.3)'],
      [.5, .5, 520, 'rgba(255,246,236,.5)']
    ];
    for (var i = 0; i < blobs.length; i++) {
      var b = blobs[i];
      var bx = W * b[0], by = H * b[1], br = b[2] * big;
      var rg = c.createRadialGradient(bx, by, 0, bx, by, br);
      rg.addColorStop(0, b[3]);
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = rg; c.fillRect(0, 0, W, H);
    }

    /* 흩날리는 꽃잎 (글자 영역은 비움) */
    var rnd = mulberry32(303);
    var np = Math.round(42 * Math.sqrt(area));
    var zx0 = W * .14, zx1 = W * .86, zy0 = cfg.bodyTopName - 26, zy1 = cfg.bodyBottom + 26;
    for (var p = 0; p < np; p++) {
      var x = rnd() * W, y = rnd() * H;
      if (x > zx0 && x < zx1 && y > zy0 && y < zy1) continue;
      c.save();
      c.translate(x, y);
      c.rotate(rnd() * Math.PI * 2);
      c.fillStyle = 'rgba(244,138,124,' + (0.25 + rnd() * 0.35) + ')';
      c.beginPath();
      c.ellipse(0, 0, 4 + rnd() * 7, 2 + rnd() * 3.5, 0, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }

    /* 모서리 꽃과 잎 */
    var fl = [
      [.870, .139, 78, '#f79d92', .95], [.941, .215, 40, '#ffc2b4', .9], [.122, .122, 58, '#ffb3a4', .9],
      [.117, .891, 72, '#f79d92', .95], [.196, .937, 36, '#ffc2b4', .9], [.893, .867, 56, '#ffb3a4', .9],
      [.804, .930, 30, '#f79d92', .85], [.057, .280, 22, '#ffffff', .85], [.948, .483, 24, '#ffffff', .85],
      [.065, .667, 20, '#ffffff', .8]
    ];
    for (var q = 0; q < fl.length; q++) flower(c, W * fl[q][0], H * fl[q][1], fl[q][2], fl[q][3], '#ffd88a', fl[q][4], 5);
    var lf = [
      [.833, .196, 70, -0.9, .75], [.917, .176, 60, -0.2, .7], [.176, .859, 66, 2.4, .7],
      [.089, .926, 60, 1.9, .7], [.917, .898, 54, .5, .65]
    ];
    for (var l = 0; l < lf.length; l++) leaf(c, W * lf[l][0], H * lf[l][1], lf[l][2], lf[l][3], '#93bf95', lf[l][4]);

    frame(c, W, H, '#e08672', .55, 2, 30, 34);
    frame(c, W, H, '#e08672', .25, 1, 48, 24);
  }

  /* ── 4. 생일 샴페인 골드 ────────────────────────────── */

  function drawBirthday(c, W, H, cfg) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#fffbf2');
    g.addColorStop(.55, '#fdf1d8');
    g.addColorStop(1, '#f6e2ba');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    var rg = c.createRadialGradient(W / 2, H * .11, 20, W / 2, H * .11, Math.max(W, H) * 0.68);
    rg.addColorStop(0, 'rgba(255,214,120,.5)');
    rg.addColorStop(1, 'rgba(255,214,120,0)');
    c.fillStyle = rg; c.fillRect(0, 0, W, H);

    /* 샴페인 골드 컨페티 (가운데 글자 영역은 비움) */
    var area = (W * H) / (1080 * 1080);
    var rnd = mulberry32(404);
    var cols = ['#e8b64a', '#f1cf78', '#e6776a', '#84b8aa', '#d9a441', '#f0a6b5'];
    var want = Math.round(120 * Math.sqrt(area));
    var placed = 0, guard = 0;
    var zx0 = W * .12, zx1 = W * .88, zy0 = cfg.bodyTopNoName - 10, zy1 = cfg.bodyBottom + 8;
    while (placed < want && guard < 4000) {
      guard++;
      var x = rnd() * W, y = rnd() * H;
      if (x > zx0 && x < zx1 && y > zy0 && y < zy1) continue;
      var col = cols[Math.floor(rnd() * cols.length)];
      var kind = rnd(), s = 5 + rnd() * 9;
      c.save();
      c.translate(x, y);
      c.rotate(rnd() * Math.PI * 2);
      c.globalAlpha = 0.45 + rnd() * 0.45;
      c.fillStyle = col;
      if (kind < .45) c.fillRect(-s / 2, -s / 4, s, s / 2);
      else if (kind < .8) { c.beginPath(); c.arc(0, 0, s / 2.4, 0, Math.PI * 2); c.fill(); }
      else { c.beginPath(); c.moveTo(0, -s / 2); c.lineTo(s / 2, s / 2); c.lineTo(-s / 2, s / 2); c.closePath(); c.fill(); }
      c.restore();
      placed++;
    }
    c.globalAlpha = 1;

    /* 축하 리본 (키커가 그 안에 들어감) */
    drawRibbon(c, W / 2, cfg.kicker, Math.round(300 * Math.min(1.12, W / 1080)), Math.round(46 * cfg.fs));

    frame(c, W, H, '#c79b45', .85, 3, 30, 34);
    frame(c, W, H, '#c79b45', .4, 1.2, 48, 24);
    var corners = [[30, 30], [W - 30, 30], [30, H - 30], [W - 30, H - 30]];
    for (var j = 0; j < corners.length; j++) diamond(c, corners[j][0], corners[j][1], 8, '#c79b45', .9);
  }

  /* ── 5. 숲속 민트 힐링 ──────────────────────────────── */

  function drawMint(c, W, H, cfg) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#f4fbf6');
    g.addColorStop(.5, '#e2f2e8');
    g.addColorStop(1, '#c8e3d3');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    /* 햇살 레이어 */
    c.save();
    var beams = [[-.037, .278, .157, .22], [.333, .574, .139, .16], [.630, .833, .167, .12]];
    for (var i = 0; i < beams.length; i++) {
      var bx = W * beams[i][0], ex = W * beams[i][1], bw = W * beams[i][2], ba = beams[i][3];
      var bg = c.createLinearGradient(bx, 0, ex, H * .648);
      bg.addColorStop(0, 'rgba(255,255,255,' + ba + ')');
      bg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = bg;
      c.beginPath();
      c.moveTo(bx, 0); c.lineTo(bx + bw, 0);
      c.lineTo(ex + bw + W * .259, H * .704); c.lineTo(ex + W * .259, H * .704);
      c.closePath(); c.fill();
    }
    c.restore();

    var R = Math.max(W, H) * 0.48;
    var rg = c.createRadialGradient(W * .815, H * .111, 10, W * .815, H * .111, R);
    rg.addColorStop(0, 'rgba(255,250,220,.55)');
    rg.addColorStop(1, 'rgba(255,250,220,0)');
    c.fillStyle = rg; c.fillRect(0, 0, W, H);

    /* 언덕 레이어 */
    c.save();
    c.fillStyle = 'rgba(151,196,172,.55)';
    c.beginPath();
    c.moveTo(0, H); c.lineTo(0, H - 28);
    c.bezierCurveTo(W * .222, H - 58, W * .389, H - 24, W * .593, H - 32);
    c.bezierCurveTo(W * .759, H - 40, W * .870, H - 18, W, H - 30);
    c.lineTo(W, H); c.closePath(); c.fill();
    c.restore();
    c.save();
    c.fillStyle = 'rgba(94,146,120,.42)';
    c.beginPath();
    c.moveTo(0, H); c.lineTo(0, H - 10);
    c.bezierCurveTo(W * .241, H - 26, W * .463, H - 4, W * .704, H - 14);
    c.bezierCurveTo(W * .833, H - 20, W * .926, H - 6, W, H - 12);
    c.lineTo(W, H); c.closePath(); c.fill();
    c.restore();

    /* 잎 장식 */
    var lf = [
      [.889, .111, 130, -2.4, '#4f8a6f', .8], [.926, .176, 100, -1.6, '#6ea58e', .7], [.963, .120, 90, -2.9, '#86b8a0', .65],
      [.111, .907, 130, -.9, '#4f8a6f', .8], [.074, .833, 100, -.2, '#6ea58e', .7], [.176, .944, 90, -.6, '#86b8a0', .65]
    ];
    for (var k = 0; k < lf.length; k++) leaf(c, W * lf[k][0], H * lf[k][1], lf[k][2], lf[k][3], lf[k][4], lf[k][5]);

    var area = (W * H) / (1080 * 1080);
    var rnd = mulberry32(505);
    var nd = Math.round(26 * Math.sqrt(area));
    var zx0 = W * .11, zx1 = W * .89, zy0 = cfg.bodyTopName - 16, zy1 = cfg.bodyBottom + 28;
    for (var d = 0; d < nd; d++) {
      var dx = rnd() * W, dy = rnd() * H;
      if (dx > zx0 && dx < zx1 && dy > zy0 && dy < zy1) continue;
      c.fillStyle = 'rgba(255,255,255,' + (0.3 + rnd() * 0.4) + ')';
      c.beginPath(); c.arc(dx, dy, 2 + rnd() * 5, 0, Math.PI * 2); c.fill();
    }

    frame(c, W, H, '#5d907a', .5, 2.2, 30, 34);
    frame(c, W, H, '#5d907a', .22, 1, 48, 24);
  }

  /* ── 6. 클래식 로열 네이비 ──────────────────────────── */

  function drawRoyal(c, W, H, cfg) {
    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#081226');
    g.addColorStop(.55, '#0e2146');
    g.addColorStop(1, '#0a1734');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    c.save();
    c.strokeStyle = 'rgba(255,255,255,.035)';
    c.lineWidth = 1;
    var span = W + H;
    for (var d = -H; d < W; d += 26) {
      c.beginPath(); c.moveTo(d, 0); c.lineTo(d + H, H); c.stroke();
    }
    c.restore();

    var R = Math.max(W, H) * 0.67;
    var rg = c.createRadialGradient(W / 2, 0, 10, W / 2, 0, R);
    rg.addColorStop(0, 'rgba(120,160,255,.16)');
    rg.addColorStop(1, 'rgba(120,160,255,0)');
    c.fillStyle = rg; c.fillRect(0, 0, W, H);

    /* 금색 모서리 브래킷 */
    c.save();
    c.strokeStyle = '#c8a65c';
    c.lineWidth = 3;
    c.globalAlpha = .9;
    var m = 30, len = 110;
    var br = [[m, m, 1, 1], [W - m, m, -1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]];
    for (var b = 0; b < br.length; b++) {
      var q = br[b];
      c.beginPath();
      c.moveTo(q[0] + q[2] * len, q[1]);
      c.lineTo(q[0], q[1]);
      c.lineTo(q[0], q[1] + q[3] * len);
      c.stroke();
    }
    c.restore();

    frame(c, W, H, '#c8a65c', .9, 2.5, 30, 10);
    frame(c, W, H, '#c8a65c', .35, 1.2, 48, 6);

    var oy = cfg.kicker - 80;
    diamond(c, W / 2, oy, 10, '#d9b96a', .95);
    c.save();
    c.strokeStyle = 'rgba(200,166,92,.6)';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(W / 2 - 160, oy); c.lineTo(W / 2 - 28, oy);
    c.moveTo(W / 2 + 28, oy); c.lineTo(W / 2 + 160, oy);
    c.stroke();
    c.restore();
  }

  D.CANVAS_THEMES = {
    sunrise: drawSunrise,
    hanji: drawHanji,
    blossom: drawBlossom,
    birthday: drawBirthday,
    mint: drawMint,
    royal: drawRoyal
  };

  /* ── AI 일러스트 배경 6종 ───────────────────────────── */

  function drawImageCover(c, img, W, H, focusX, focusY) {
    var iw = img.naturalWidth || img.width || 1024;
    var ih = img.naturalHeight || img.height || 1024;
    var scale = Math.max(W / iw, H / ih);
    var dw = iw * scale, dh = ih * scale;
    var fx = focusX == null ? 0.5 : focusX;
    var fy = focusY == null ? 0.5 : focusY;
    c.drawImage(img, -(dw - W) * fx, -(dh - H) * fy, dw, dh);
  }

  /* 글자 뒤 타원형 스크림 — 어떤 그림 위에서도 글씨가 또렷하게 */
  function drawScrim(c, W, H, cfg, rgb, alpha) {
    var cy = (cfg.to + cfg.from) / 2;
    var rx = W * 0.58;
    var ry = (cfg.from - cfg.kicker) / 2 + 120;
    c.save();
    c.translate(W / 2, cy);
    c.scale(rx, ry);
    var g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, 'rgba(' + rgb + ',' + alpha + ')');
    g.addColorStop(.62, 'rgba(' + rgb + ',' + (alpha * 0.94) + ')');
    g.addColorStop(.84, 'rgba(' + rgb + ',' + (alpha * 0.55) + ')');
    g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g;
    c.fillRect(-1, -1, 2, 2);
    c.restore();
  }

  function drawImageTheme(c, W, H, cfg, th, img) {
    drawImageCover(c, img, W, H, .5, th.focusY == null ? .5 : th.focusY);
    if (th.scrim) drawScrim(c, W, H, cfg, th.scrim.rgb, th.scrim.alpha);
    /* 은은한 테두리 — 그림을 카드처럼 */
    frame(c, W, H, th.pal.divider, .62, 2.4, 30, 34);
    frame(c, W, H, th.pal.divider, .28, 1.2, 48, 24);
    var corners = [[30, 30], [W - 30, 30], [30, H - 30], [W - 30, H - 30]];
    for (var j = 0; j < corners.length; j++) diamond(c, corners[j][0], corners[j][1], 8, th.pal.divider, .95);
    sparkle(c, W / 2, cfg.kicker - 76, 10, th.pal.divider, .9);
  }

  /* ── 내 사진 (📸) ───────────────────────────────────── */

  function drawPhotoTheme(c, W, H, cfg, img, dim) {
    drawImageCover(c, img, W, H, .5, .5);

    /* 어두운 감성 오버레이 (밝기/어둡기 슬라이더) */
    var a = (dim == null ? 45 : dim) / 100 * 0.78;
    if (a > 0) { c.fillStyle = 'rgba(8,12,26,' + a + ')'; c.fillRect(0, 0, W, H); }

    /* 비네트 — 가장자리를 살짝 어둡게 */
    var vg = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,.42)');
    c.fillStyle = vg; c.fillRect(0, 0, W, H);

    /* 은은한 금박 + 화이트 프레임 */
    frame(c, W, H, '#f6dca2', .95, 3, 30, 34);
    frame(c, W, H, '#ffffff', .55, 1.4, 50, 22);
    var corners = [[30, 30], [W - 30, 30], [30, H - 30], [W - 30, H - 30]];
    for (var j = 0; j < corners.length; j++) diamond(c, corners[j][0], corners[j][1], 8, '#ffe3a6', .95);
    sparkle(c, W / 2, cfg.kicker - 76, 11, '#ffe9bd', .92);
  }

  D.drawImageCover = drawImageCover;
  D.drawImageTheme = drawImageTheme;
  D.drawPhotoTheme = drawPhotoTheme;
  D.drawScrim = drawScrim;

})(window.DFC);
