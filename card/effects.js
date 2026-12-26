/* ==========================================================================
   도율파더 10초 카드 v2 — effects.js
   움직이는 카드(GIF)용 반짝이·눈송이·꽃잎 파티클
   · 모든 움직임이 3초(D.GIF_LOOP)마다 제자리로 돌아오는 완벽 루프
   · 미리보기(rAF)와 GIF 저장 같은 함수(D.drawEffect)를 함께 사용
   ========================================================================== */
window.DFC = window.DFC || {};
(function (D) {
  'use strict';

  var TAU = Math.PI * 2;
  var LOOP = D.GIF_LOOP || 3.0;

  function rnd32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ── ✨ 황금 반짝이 ─────────────────────────────────── */
  var SPARKLES = (function () {
    var r = rnd32(9001), arr = [], i;
    for (i = 0; i < 36; i++) {
      var x, y;
      if (r() < 0.64) {            /* 가장자리 위주로 배치해 글씨를 가리지 않음 */
        if (r() < 0.5) { x = r() * 0.2 + (r() < 0.5 ? 0 : 0.8); y = r(); }
        else { x = r(); y = r() * 0.22 + (r() < 0.5 ? 0 : 0.78); }
      } else { x = r(); y = r(); }
      arr.push({
        x: x, y: y,
        r: 6 + r() * 19,
        phase: r(),
        tw: 1 + Math.floor(r() * 3),     /* 3초 동안 1~3번 반짝임 (정수 → 루프) */
        drift: (r() - 0.5) * 0.03,
        dot: r() < 0.28
      });
    }
    return arr;
  })();

  function sparkleShape(c, cx, cy, r, color, alpha) {
    c.save();
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.beginPath();
    for (var i = 0; i < 8; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 4;
      var rad = (i % 2 === 0) ? r : r * 0.26;
      var x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath(); c.fill();
    c.restore();
  }

  function drawSparkle(c, W, H, t) {
    var s = Math.min(W, H) / 1080;
    var ph = t / LOOP;
    for (var i = 0; i < SPARKLES.length; i++) {
      var p = SPARKLES[i];
      var wave = 0.5 + 0.5 * Math.sin(TAU * (p.tw * ph + p.phase));
      var a = Math.pow(wave, 1.45);
      if (a < 0.02) continue;
      var cx = (p.x + p.drift * Math.sin(TAU * (ph + p.phase))) * W;
      var cy = p.y * H;
      var rad = p.r * s * (0.55 + 0.5 * a);

      /* 부드러운 금빛 후광 */
      var glowR = rad * 3.2;
      var g = c.createRadialGradient(cx, cy, 0, cx, cy, glowR);
      g.addColorStop(0, 'rgba(255,230,160,' + (0.5 * a) + ')');
      g.addColorStop(0.5, 'rgba(255,205,110,' + (0.18 * a) + ')');
      g.addColorStop(1, 'rgba(255,200,100,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(cx, cy, glowR, 0, TAU); c.fill();

      if (p.dot) {
        c.save();
        c.globalAlpha = 0.35 + 0.65 * a;
        c.fillStyle = '#fff3cf';
        c.beginPath(); c.arc(cx, cy, Math.max(1.5, rad * 0.42), 0, TAU); c.fill();
        c.restore();
      } else {
        sparkleShape(c, cx, cy, rad, '#fff0bd', 0.35 + 0.65 * a);
        sparkleShape(c, cx, cy, rad * 0.55, '#ffe08a', 0.5 + 0.5 * a);
      }
    }
  }

  /* ── ❄️ 부드러운 눈송이 ─────────────────────────────── */
  var SNOW = (function () {
    var r = rnd32(4242), arr = [], i;
    for (i = 0; i < 44; i++) {
      arr.push({
        x0: r(),
        phase: r(),
        cycles: 1 + Math.floor(r() * 2),          /* 3초에 1~2바퀴 낙하 */
        r: 2.2 + r() * 7.5,
        sway: 8 + r() * 22,
        swayCycles: 1 + Math.floor(r() * 2),
        rot: r() * TAU,
        spin: (r() < 0.5 ? 1 : -1) * (0.5 + Math.floor(r() * 2)),
        star: r() < 0.34
      });
    }
    return arr;
  })();

  function snowStar(c, x, y, rad, alpha, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.lineCap = 'round';
    for (var pass = 0; pass < 2; pass++) {
      /* pass 0 = 옅은 푸른 그림자(밝은 배경에서도 눈결정이 또렷하게) / pass 1 = 흰 눈결정 */
      var grow = pass === 0 ? 1.12 : 1;
      c.strokeStyle = pass === 0 ? 'rgba(84,116,156,.34)' : '#ffffff';
      c.globalAlpha = pass === 0 ? alpha * 0.8 : alpha;
      for (var i = 0; i < 6; i++) {
        c.rotate(Math.PI / 3);
        c.lineWidth = Math.max(1.1, rad * 0.14) * grow;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -rad * grow); c.stroke();
        c.beginPath();
        c.moveTo(0, -rad * grow * 0.58); c.lineTo(rad * grow * 0.26, -rad * grow * 0.82);
        c.moveTo(0, -rad * grow * 0.58); c.lineTo(-rad * grow * 0.26, -rad * grow * 0.82);
        c.stroke();
      }
    }
    c.restore();
  }

  function drawSnow(c, W, H, t) {
    var s = Math.min(W, H) / 1080;
    var ph = t / LOOP;
    for (var i = 0; i < SNOW.length; i++) {
      var p = SNOW[i];
      var prog = (p.phase + p.cycles * ph) % 1;
      var y = prog * (H + 100 * s) - 50 * s;
      var x = p.x0 * W + Math.sin(TAU * (p.swayCycles * ph + p.phase)) * p.sway * s;
      var rad = p.r * s;
      var a = 0.58 + 0.38 * (0.5 + 0.5 * Math.sin(TAU * (ph + p.phase)));

      /* 부드러운 후광 */
      var glowR = rad * 1.9 + 3 * s;
      var g = c.createRadialGradient(x, y, 0, x, y, glowR);
      g.addColorStop(0, 'rgba(255,255,255,' + (0.24 * a) + ')');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(x, y, glowR, 0, TAU); c.fill();

      if (p.star) {
        snowStar(c, x, y, rad * 1.35, 0.9 * a, p.rot + p.spin * TAU * ph);
      } else {
        c.save();
        /* 밝은 배경에서도 보이도록 옅은 푸른 그림자 한 겹 */
        c.globalAlpha = 0.3 * a;
        c.fillStyle = '#5b7ba3';
        c.beginPath(); c.arc(x + rad * 0.1, y + rad * 0.12, rad * 0.72, 0, TAU); c.fill();
        c.globalAlpha = a;
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(x, y, rad * 0.62, 0, TAU); c.fill();
        c.restore();
      }
    }
  }

  /* ── 🌸 봄날 꽃잎 ───────────────────────────────────── */
  var PETALS = (function () {
    var r = rnd32(777), arr = [], i;
    var cols = ['#ffc7d2', '#ffb3c2', '#ffdbe3', '#f9a6b8', '#ffd0c9'];
    for (i = 0; i < 30; i++) {
      arr.push({
        x0: r(),
        phase: r(),
        cycles: 1,
        size: 9 + r() * 13,
        sway: 24 + r() * 46,
        swayCycles: 1 + Math.floor(r() * 2),
        rot: r() * TAU,
        spin: (r() < 0.5 ? 1 : -1) * (0.5 + Math.floor(r() * 2)),
        col: cols[Math.floor(r() * cols.length)],
        blossom: r() < 0.22
      });
    }
    return arr;
  })();

  function drawPetals(c, W, H, t) {
    var s = Math.min(W, H) / 1080;
    var ph = t / LOOP;
    for (var i = 0; i < PETALS.length; i++) {
      var p = PETALS[i];
      var prog = (p.phase + p.cycles * ph) % 1;
      var y = prog * (H + 120 * s) - 60 * s;
      var x = p.x0 * W + Math.sin(TAU * (p.swayCycles * ph + p.phase)) * p.sway * s;
      var sz = p.size * s;
      var flutter = 0.55 + 0.45 * Math.sin(TAU * (2 * ph + p.phase));

      c.save();
      c.translate(x, y);
      c.rotate(p.rot + p.spin * TAU * ph);
      c.globalAlpha = 0.86;
      if (p.blossom) {
        /* 다섯 송이 작은 꽃 */
        for (var k = 0; k < 5; k++) {
          c.save();
          c.rotate(k * TAU / 5);
          c.fillStyle = p.col;
          c.beginPath();
          c.ellipse(0, -sz * 0.42, sz * 0.3, sz * 0.42, 0, 0, TAU);
          c.fill();
          c.restore();
        }
        c.fillStyle = '#ffe39a';
        c.beginPath(); c.arc(0, 0, sz * 0.17, 0, TAU); c.fill();
      } else {
        c.fillStyle = p.col;
        c.beginPath();
        c.moveTo(0, -sz);
        c.bezierCurveTo(sz * 0.95 * flutter, -sz * 0.55, sz * 0.8 * flutter, sz * 0.5, 0, sz);
        c.bezierCurveTo(-sz * 0.8 * flutter, sz * 0.5, -sz * 0.95 * flutter, -sz * 0.55, 0, -sz);
        c.fill();
        c.strokeStyle = 'rgba(255,255,255,.55)';
        c.lineWidth = Math.max(1, sz * 0.08);
        c.beginPath(); c.moveTo(0, -sz * 0.7); c.lineTo(0, sz * 0.7); c.stroke();
      }
      c.restore();
    }
  }

  /* ── 공통 진입점 ────────────────────────────────────── */

  D.drawEffect = function (c, W, H, id, t) {
    if (id === 'sparkle') drawSparkle(c, W, H, t);
    else if (id === 'snow') drawSnow(c, W, H, t);
    else if (id === 'petal') drawPetals(c, W, H, t);
  };

  D.EFFECT_CSS = { none: '', sparkle: '✨', snow: '❄️', petal: '🌸' };

})(window.DFC);
