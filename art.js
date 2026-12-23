'use strict';
/* Every picture in Mid Aquarium is drawn here, in code. */

const TAU = Math.PI * 2;
function mix(a, b, t) {
  const v = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = v(a), y = v(b);
  return '#' + x.map((n, i) => Math.round(n + (y[i] - n) * t).toString(16).padStart(2, '0')).join('');
}
const light = (h, t) => mix(h, '#ffffff', t), dark = (h, t) => mix(h, '#3a1f5c', t);
const oval = (x, y, rx, ry, r = 0) => c => c.ellipse(x, y, rx, ry, r, 0, TAU);
const poly = (...p) => c => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
// Smooth closed blob through a list of points.
const blob = (...p) => c => {
  const n = p.length / 2, at = i => [p[(i % n) * 2], p[(i % n) * 2 + 1]], mid = i => { const a = at(i), b = at(i + 1); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  c.moveTo(...mid(0)); for (let i = 1; i <= n; i++) c.quadraticCurveTo(...at(i), ...mid(i)); c.closePath();
};
function shape(c, fill, path) { c.fillStyle = fill; c.beginPath(); path(c); c.fill(); }
function inked(c, fill, path, line, w = 2.6) { shape(c, fill, path); c.strokeStyle = line; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(); }
function stroke(c, color, w, path) { c.strokeStyle = color; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke(); }
function ramp(c, color, top, bottom) { const g = c.createLinearGradient(0, top, 0, bottom); g.addColorStop(0, light(color, .42)); g.addColorStop(.5, color); g.addColorStop(1, dark(color, .2)); return g; }
const star = (x, y, r, k = .48) => c => { c.moveTo(x, y - r); for (let i = 1; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? r * k : r; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } c.closePath(); };
const heart = (x, y, r) => c => { c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.7, y - r * .2, x - r * .8, y - r * 1.3, x, y - r * .45); c.bezierCurveTo(x + r * .8, y - r * 1.3, x + r * 1.7, y - r * .2, x, y + r); c.closePath(); };

/* ---------- fish ---------- */
function eye(c, x, y, r, t, sad) {
  if ((t + x) % 4.3 < .13) return stroke(c, '#3a1f5c', 3, c => c.arc(x, y, r * .8, .2, Math.PI - .2));
  inked(c, '#ffffff', oval(x, y, r, r * 1.12), '#3a1f5c', 1.8);
  shape(c, '#3a1f5c', oval(x + r * .16, y + r * .1, r * .74, r * .86));
  shape(c, '#6a48cc', oval(x + r * .16, y + r * .34, r * .58, r * .56)); shape(c, '#a98bff', oval(x + r * .16, y + r * .6, r * .4, r * .24)); shape(c, '#2a1445', oval(x + r * .18, y + r * .08, r * .4, r * .48));
  shape(c, '#ffffff', oval(x + r * .38, y - r * .3, r * .28, r * .3)); shape(c, '#ffffff', oval(x - r * .18, y + r * .42, r * .14, r * .14));
  if (sad) stroke(c, '#3a1f5c', 2.6, c => { c.moveTo(x - r * .9, y - r * 1.25); c.lineTo(x + r * .5, y - r * 1.65); });
}
function face(c, x, y, r, t, o, mx = x + 14, my = y + 17) {
  eye(c, x, y, r, t, o.sad);
  shape(c, 'rgba(255,90,130,.42)', oval(x - r * .5, my - 1, r * .52, r * .32));
  if (o.sad) stroke(c, '#3a1f5c', 2.6, c => { c.moveTo(mx - 5, my + 3); c.quadraticCurveTo(mx, my - 3, mx + 5, my + 3); });
  else if (o.happy) { inked(c, '#8d1f4f', c => { c.moveTo(mx - 7, my - 3); c.quadraticCurveTo(mx, my + 13, mx + 7, my - 3); c.closePath(); }, '#3a1f5c', 2); shape(c, '#ff7d96', oval(mx, my + 3, 3.4, 2)); }
  else stroke(c, '#3a1f5c', 2.6, c => { c.moveTo(mx - 6, my - 2); c.quadraticCurveTo(mx, my + 6, mx + 6, my - 2); });
}
// Rows of overlapping scales, fading toward the face.
function scales(c, color, top, bottom) {
  for (let row = 0, y = top + 7; y < bottom; y += 8.5, row++) for (let x = -40 + (row % 2) * 5.5; x < 12; x += 11) {
    c.globalAlpha = .5 * Math.min(1, (14 - x) / 26);
    stroke(c, dark(color, .32), 1.5, c => c.arc(x, y, 5.6, -1.25, 1.25)); stroke(c, light(color, .6), 1.1, c => c.arc(x - 1.8, y, 5.6, -.9, .3));
  }
  c.globalAlpha = 1;
}
function body(c, color, look, top, bottom, path, scaly) {
  const h = bottom - top;
  shape(c, ramp(c, color, top, bottom), path);
  c.save(); c.beginPath(); path(c); c.clip();
  if (scaly) {
    shape(c, light(color, .55) + 'aa', oval(8, bottom, 40, (bottom - top) * .3));
    scales(c, color, top, bottom);
  }
  shape(c, dark(color, .45) + '38', c => { c.rect(-60, top - 4, 120, h + 8); c.ellipse(2, top + h * .4, 52, h * .56, 0, 0, TAU, true); });
  if (look && look.pat) {
    c.globalAlpha = .9;
    for (let i = 0; i < 9; i++) {
      const x = -38 + i * 9.5, y = top + h * [.28, .7, .47][i % 3];
      if (look.pat === 'spots') shape(c, look.ink, oval(x, y, 5, 5));
      else if (look.pat === 'stripes') { if (!(i % 2)) shape(c, look.ink, c => c.rect(x - 3.5, top, 7, h)); }
      else shape(c, look.ink, star(x, y, 7));
    }
    c.globalAlpha = 1;
  }
  shape(c, 'rgba(255,255,255,.5)', oval(-4, top + h * .13, 22, h * .075, -.06)); shape(c, 'rgba(255,255,255,.7)', oval(-26, top + h * .24, 3.5, 3));
  c.restore();
  c.strokeStyle = dark(color, .55); c.lineWidth = 2.8; c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke();
}
// Fish are about 110 units long, face right, and are centred on 0,0. o: { sad, happy, look }
function drawFish(c, kind, t, o = {}) {
  const look = o.look, b = look ? look.body : SPECIES[kind].body, f = look ? look.fin : SPECIES[kind].fin;
  const w = Math.sin(t * 7) * 6, fl = Math.sin(t * 9) * 5, line = dark(f, .5), fin = p => {
    shape(c, ramp(c, f, -40, 40), p); c.save(); c.beginPath(); p(c); c.clip();
    stroke(c, light(f, .65), 7, p);
    c.globalAlpha = .42; for (let i = 0; i < 44; i++) { const a = i * TAU / 44; stroke(c, line, 1.4, c => { c.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); c.lineTo(Math.cos(a) * 105, Math.sin(a) * 105); }); }
    c.globalAlpha = 1; c.restore(); c.strokeStyle = line; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); p(c); c.stroke();
  }, gill = (x, r) => stroke(c, dark(b, .4), 2.2, c => c.arc(x, 2, r, 2.2, 4)), dots = (q, ...p) => { for (let i = 0; i < p.length; i += 3) shape(c, q, oval(p[i], p[i + 1], p[i + 2], p[i + 2])); };
  if (kind === 'blandfin') {
    fin(c => { c.moveTo(-28, 0); c.bezierCurveTo(-46, -36 + w, -76, -30 + w, -58, w); c.bezierCurveTo(-76, 30 + w, -46, 36 + w, -28, 0); });
    fin(c => { c.moveTo(-20, -25); c.bezierCurveTo(-18, -54, 6, -50, 14, -28); });
    body(c, b, look, -33, 33, oval(0, 0, 41, 32), true); gill(12, 21); dots(dark(b, .3), 6, -23, 1.8, 0, -20, 1.5, 11, -26, 1.4);
    fin(blob(-14, 6, -30, 12 + fl, -20, 24 + fl, -4, 16)); face(c, 17, -6, 11, t, o);
  } else if (kind === 'shrug') {
    fin(c => { c.moveTo(-22, 0); c.bezierCurveTo(-40, -30, -70, -60 + w, -88, -34 + w); c.bezierCurveTo(-72, -26, -84, -6 + w, -66, w); c.bezierCurveTo(-84, 14 + w, -72, 30, -88, 40 + w); c.bezierCurveTo(-66, 62 + w, -40, 30, -22, 0); });
    fin(c => { c.moveTo(16, -22); c.bezierCurveTo(6, -62, -34, -62 - fl, -46, -44 - fl); c.bezierCurveTo(-34, -40, -30, -30, -22, -18); });
    fin(c => { c.moveTo(4, 24); c.bezierCurveTo(-4, 48, -22, 56 + fl, -34, 50 + fl); c.bezierCurveTo(-26, 40, -24, 30, -20, 18); });
    body(c, b, look, -28, 28, c => { c.moveTo(42, 2); c.bezierCurveTo(32, -34, -18, -36, -34, 0); c.bezierCurveTo(-18, 36, 32, 34, 42, 2); }, true); gill(12, 19); dots(light(f, .75), -66, -34 + w, 3.4, -58, -20 + w, 2.6, -66, 36 + w, 3.4, -57, 22 + w, 2.6, -28, -47 - fl, 2.8, -18, -40, 2.2);
    face(c, 16, -5, 10, t, o);
  } else if (kind === 'loaf') {
    for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, x = Math.cos(a), y = Math.sin(a); shape(c, dark(b, .35), poly(x * 34 - y * 5, y * 34 + x * 5, x * 47, y * 47, x * 34 + y * 5, y * 34 - x * 5)); }
    fin(blob(-34, -4, -54, -20 + w, -60, w, -54, 20 + w, -34, 6));
    body(c, b, look, -39, 39, oval(0, 0, 39, 39));
    c.save(); c.beginPath(); c.arc(0, 0, 37, 0, TAU); c.clip(); shape(c, 'rgba(255,255,255,.55)', oval(6, 34, 36, 21)); c.globalAlpha = .5; for (let i = 0; i < 4; i++) stroke(c, dark(b, .2), 1.4, c => c.arc(6, 14 + i * 6, 20 - i * 3, .5, 2.6)); c.globalAlpha = 1; c.restore(); dots(dark(b, .28), -20, -20, 3.6, -11, -28, 2.8, -27, -9, 2.6, 0, -32, 2.4, -14, -14, 2, 13, -31, 2);
    fin(blob(-16, 0, -30, 2 + fl, -28, 16 + fl, -10, 12)); face(c, 14, -9, 13, t, o);
  } else if (kind === 'noodle') {
    const y = x => Math.sin(x / 14 - t * 5) * 11 * (30 - x) / 95, run = d => c => { for (let x = -66; x <= 30; x += 4) c.lineTo(x, y(x) + d(x)); };
    stroke(c, line, 13, run(x => -10 - Math.abs(Math.sin(x / 5)) * 5)); stroke(c, f, 8, run(x => -10 - Math.abs(Math.sin(x / 5)) * 5));
    stroke(c, dark(b, .55), 24, run(() => 0)); stroke(c, b, 19, run(() => 0)); stroke(c, light(b, .5), 4, run(() => -5));
    c.globalAlpha = .55; for (let x = -58; x < 20; x += 6) stroke(c, dark(b, .35), 1.5, c => c.arc(x - 4, y(x) + 1, 7, -.9, .9)); c.globalAlpha = 1; if (!look || !look.pat) for (let x = -56; x < 18; x += 12) dots(f, x, y(x) + 2, 2.8);
    if (look && look.pat) { c.setLineDash(look.pat === 'stripes' ? [4, 14] : [.1, 15]); stroke(c, look.ink, 8, run(() => 2)); c.setLineDash([]); }
    fin(c => { c.moveTo(24, -15); c.quadraticCurveTo(26, -40, 44, -34); c.quadraticCurveTo(40, -24, 44, -14); });
    body(c, b, null, -21, 21, oval(36, 0, 25, 21)); face(c, 41, -4, 9, t, o, 51, 10);
  } else if (kind === 'lamp') {
    const gl = c.createRadialGradient(52, -38, 2, 52, -38, 42); gl.addColorStop(0, 'rgba(255,246,150,.95)'); gl.addColorStop(1, 'rgba(255,230,110,0)'); shape(c, gl, oval(52, -38, 42, 42));
    stroke(c, dark(b, .4), 4, c => { c.moveTo(4, -28); c.quadraticCurveTo(20, -66, 48, -44); }); inked(c, '#fff27a', star(52, -38, 13 + fl * .3), '#d98a1c', 2);
    fin(blob(-30, 0, -50, -28 + w, -66, -18 + w, -56, w, -66, 18 + w, -50, 28 + w)); fin(blob(-20, -26, -18, -44, 0, -42, 4, -28));
    body(c, b, look, -35, 35, c => { c.moveTo(43, 4); c.bezierCurveTo(40, -42, -26, -44, -36, 0); c.bezierCurveTo(-26, 44, 40, 42, 43, 4); }, true); gill(10, 21); for (let i = 0; i < 5; i++) { const x = -26 + i * 8, y = -9 - Math.sin(i * .8) * 7, q = .55 + .45 * Math.sin(t * 3 + i); dots(`rgba(255,242,122,${q * .35})`, x, y, 5.5); dots(`rgba(255,250,190,${.4 + q * .6})`, x, y, 2.4); }
    fin(blob(-14, 8, -30, 12 + fl, -20, 26 + fl, -4, 18)); face(c, 16, -7, 12, t, o);
  } else if (kind === 'jelly') {
    const p = Math.sin(t * 3) * 3;
    for (let i = -3; i <= 3; i++) stroke(c, i % 2 ? f : light(b, .25), i % 2 ? 8 : 5, c => { for (let y = 8; y <= (i % 2 ? 42 : 56); y += 4) c.lineTo(i * 10 + Math.sin(y / 8 + t * 3 + i) * 5, y); });
    body(c, b, look, -44, 20, c => { c.moveTo(-42 - p, 10); c.bezierCurveTo(-46, -62 + p, 46, -62 + p, 42 + p, 10); for (let i = 3; i > -3; i--) c.quadraticCurveTo(i * 14 - 7, 24, i * 14 - 14, 10); c.closePath(); });
    c.globalAlpha = .45; for (const i of [-2, -1, 1, 2]) stroke(c, light(b, .7), 2, c => { c.moveTo(i * 5, -40 + Math.abs(i) * 3); c.quadraticCurveTo(i * 15, -24, i * 15, 6); }); c.globalAlpha = 1; dots(light(b, .7), -24, -20, 4, -30, -8, 2.8, -14, -31, 3, 30, -26, 2.8, 10, -36, 2.4); stroke(c, f, 3, c => { for (let i = -3; i <= 3; i++) c.lineTo(i * 13, i % 2 ? 11 : 7); });
    eye(c, -8, -10, 10, t, o.sad); face(c, 18, -10, 10, t, o, 5, 5);
  } else if (kind === 'horse') {
    stroke(c, dark(b, .55), 17, c => { c.moveTo(-6, 20); c.bezierCurveTo(-10, 50, 16, 62 + w * .4, 22, 44); c.bezierCurveTo(22, 34, 8, 36, 10, 46); });
    stroke(c, b, 12, c => { c.moveTo(-6, 20); c.bezierCurveTo(-10, 50, 16, 62 + w * .4, 22, 44); c.bezierCurveTo(22, 34, 8, 36, 10, 46); });
    fin(blob(-18, -6, -40, -16 + fl * 1.6, -44, 4, -36, 18 - fl, -16, 14)); for (let i = 0; i < 4; i++) fin(oval(-12 + i * 6, -52 + Math.abs(i - 1.5) * 3, 6, 9, i * .3 - .5));
    body(c, b, look, -20, 32, c => { c.moveTo(-14, -26); c.bezierCurveTo(-30, 0, -22, 34, 0, 32); c.bezierCurveTo(26, 28, 22, 0, 12, -18); });
    for (let i = 0; i < 3; i++) stroke(c, light(b, .6), 3, c => { c.moveTo(4, i * 10); c.quadraticCurveTo(12, 3 + i * 10, 18, i * 10); });
    for (let i = 0; i < 5; i++) stroke(c, dark(b, .3), 1.6, c => { c.moveTo(-17 + (i % 4) * 1.5, -12 + i * 9); c.quadraticCurveTo(-9, -8 + i * 9, -2, -11 + i * 9); }); dots(light(f, .3), -11, -6, 2.2, -12, 12, 2.2, -8, 22, 1.8);
    inked(c, b, c => c.roundRect(18, -34, 34, 13, 6), dark(b, .55)); body(c, b, null, -54, -12, oval(6, -32, 24, 21)); eye(c, 12, -35, 10, t, o.sad); shape(c, 'rgba(255,90,130,.42)', oval(12, -20, 6, 3.5));
  } else if (kind === 'ray') {
    stroke(c, dark(b, .4), 5, c => { c.moveTo(-26, 4); c.bezierCurveTo(-50, 10, -56, -10 + w, -84, w); });
    body(c, b, look, -40, 40, c => { c.moveTo(46, 0); c.bezierCurveTo(34, -20, 14, -26, -22, -54 - fl * 2); c.bezierCurveTo(-24, -26, -40, -14, -38, 2); c.bezierCurveTo(-40, 16, -24, 28, -20, 48 + fl * 2); c.bezierCurveTo(14, 26, 34, 22, 46, 0); });
    for (const [x, y] of [[-14, -24], [-22, -8], [-12, 24], [-24, 12]]) { inked(c, f, oval(x, y, 4.4, 4.4), dark(b, .3), 1.4); } c.globalAlpha = .4; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) stroke(c, dark(b, .4), 1.7, c => { c.moveTo(14 - i * 9, s * 8); c.quadraticCurveTo(-4 - i * 5, s * 20, -14 - i * 2, s * (42 - i * 6)); }); c.globalAlpha = 1; for (let i = 0; i < 3; i++) stroke(c, dark(b, .4), 1.8, c => c.arc(3 - i * 5, 10, 5, 2.3, 3.9)); dots(light(b, .5), -30, 2, 2, -6, -34, 2, -4, 32, 2); face(c, 17, -6, 10, t, o, 29, 9);
  } else if (kind === 'turtle') {
    const sk = p => inked(c, ramp(c, f, -20, 40), p, line);
    sk(blob(-30, 14, -54, 22 + fl, -50, 34 + fl, -26, 26)); sk(blob(14, 16, 4, 48 + w * 1.6, 18, 52 + w * 1.6, 32, 22)); sk(oval(40, -4, 22, 20));
    body(c, b, look, -38, 24, c => { c.moveTo(-42, 18); c.bezierCurveTo(-42, -54, 34, -54, 32, 18); c.quadraticCurveTo(-4, 30, -42, 18); });
    if (!look || !look.pat) for (const [x, y, r] of [[-6, -16, 12], [-27, -2, 9], [15, -2, 9], [-6, 9, 8]]) shape(c, light(b, .35), c => { for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos(i * TAU / 6) * r, y + Math.sin(i * TAU / 6) * r * .85); c.closePath(); });
    if (!look || !look.pat) for (const [x, y, r] of [[-6, -16, 7], [-27, -2, 5], [15, -2, 5], [-6, 9, 4]]) stroke(c, light(b, .7), 1.8, c => { for (let i = 0; i < 6; i++) c.lineTo(x + Math.cos(i * TAU / 6) * r, y + Math.sin(i * TAU / 6) * r * .85); c.closePath(); });
    stroke(c, light(b, .55), 4, c => { c.moveTo(-39, 17); c.quadraticCurveTo(-4, 28, 30, 17); }); for (let i = 0; i < 6; i++) stroke(c, dark(b, .45), 1.8, c => { c.moveTo(-32 + i * 11, 15 + Math.sin(i * .63) * 4); c.lineTo(-33 + i * 11, 21 + Math.sin(i * .63) * 4); }); dots(dark(f, .28), -42, 26 + fl, 2.6, -36, 22 + fl, 2, -46, 31 + fl, 1.8, 18, 40 + w * 1.6, 2.6, 14, 32 + w, 2, 34, -20, 2, 40, -21, 1.6);
    face(c, 44, -9, 9, t, o, 52, 7);
  } else {
    stroke(c, f, 4, c => { c.moveTo(-6, 44); c.quadraticCurveTo(-20 + w, 62, -34 + w, 74); }); stroke(c, f, 4, c => { c.moveTo(-6, -44); c.quadraticCurveTo(-22 - w, -62, -38 - w, -70); });
    fin(blob(-26, 0, -48, -20 + w, -56, w, -48, 20 + w)); fin(c => { c.moveTo(18, -26); c.quadraticCurveTo(-4, -70, -30, -62); c.quadraticCurveTo(-18, -40, -26, -14); }); fin(c => { c.moveTo(18, 26); c.quadraticCurveTo(-4, 70, -30, 62); c.quadraticCurveTo(-18, 40, -26, 14); });
    const p = c => { c.moveTo(44, 2); c.quadraticCurveTo(24, -36, 0, -42); c.quadraticCurveTo(-26, -24, -32, 0); c.quadraticCurveTo(-26, 24, 0, 42); c.quadraticCurveTo(24, 36, 44, 2); };
    body(c, b, look, -42, 42, p, true); if (!look || !look.pat) { c.save(); c.beginPath(); p(c); c.clip(); shape(c, f, c => c.rect(-22, -50, 9, 100)); shape(c, f, c => c.rect(-5, -50, 7, 100)); for (const x of [-23, -12, -6, 3]) stroke(c, light(f, .6), 1.4, c => { c.moveTo(x, -50); c.lineTo(x, 50); }); c.restore(); }
    face(c, 18, -6, 10, t, o);
  }
  if (o.hat) drawHat(c, kind, o.hat, t);
}

/* ---------- decorations: stand on 0,0 and rise to about -110 ---------- */
function drawDecor(c, k, t) {
  const sway = i => Math.sin(t * 1.3 + i) * 6;
  if (k === 'grass') for (let i = -3; i <= 3; i++) { const h = 108 - Math.abs(i) * 14; inked(c, ['#3fc77a', '#7be05f', '#23a978'][(i + 3) % 3], c => { c.moveTo(i * 9 - 7, 0); c.bezierCurveTo(i * 9 - 16, -h * .4, i * 12 + sway(i), -h * .7, i * 14 + sway(i) * 1.5, -h); c.bezierCurveTo(i * 14 + sway(i) + 8, -h * .6, i * 9 - 2, -h * .4, i * 9 + 8, 0); }, '#0d6f5e'); }
  else if (k === 'fan') { const br = (x, y, a, l, w) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; stroke(c, '#ff5f8f', w, c => { c.moveTo(x, y); c.lineTo(X, Y); }); if (w > 3.5) for (const d of [-.42, 0, .42]) br(X, Y, a + d + sway(1) * .004, l * .74, w * .66); else shape(c, '#ffc0d2', oval(X, Y, 3.4, 3.4)); }; br(0, 0, -Math.PI / 2, 38, 13); }
  else if (k === 'tubes') for (const [x, h, w, q] of [[-28, 58, 24, '#ff9d3c'], [26, 66, 24, '#ffb63c'], [0, 96, 30, '#ff7d4a']]) { inked(c, ramp(c, q, -h, 0), c => { c.moveTo(x - w * .4, 4); c.lineTo(x - w / 2, -h); c.lineTo(x + w / 2, -h); c.lineTo(x + w * .4, 4); }, dark(q, .5)); inked(c, dark(q, .4), oval(x, -h, w / 2 + 3, 7), light(q, .4), 5); }
  else if (k === 'anemone') { for (let i = -5; i <= 5; i++) { const X = i * 11 + sway(i), Y = -74 + Math.abs(i) * 7; stroke(c, i % 2 ? '#c472f0' : '#e59bff', 10, c => { c.moveTo(i * 5, -16); c.quadraticCurveTo(i * 9, -44, X, Y); }); shape(c, '#fff0a8', oval(X, Y, 6, 6)); } inked(c, ramp(c, '#8a4fd3', -30, 4), blob(-34, 6, -34, -26, 0, -32, 34, -26, 34, 6), '#4b2388'); }
  else if (k === 'shell') { inked(c, ramp(c, '#ffa9c6', -66, 0), c => { c.moveTo(-12, 0); c.lineTo(-50, -34); for (let i = 0; i < 5; i++) c.quadraticCurveTo(-52 + i * 22, -66 - (2 - Math.abs(i - 2)) * 12, -30 + i * 20, -46 - (2 - Math.abs(i - 1.5)) * 8); c.lineTo(12, 0); c.closePath(); }, '#b83e78'); for (let i = -2; i <= 2; i++) stroke(c, '#ff7ba8', 4, c => { c.moveTo(i * 3, -6); c.lineTo(i * 16, -48 + Math.abs(i) * 6); }); }
  else if (k === 'arch') { inked(c, ramp(c, '#9c8bd0', -96, 0), c => { c.moveTo(-68, 6); c.bezierCurveTo(-78, -60, -50, -102, 0, -98); c.bezierCurveTo(52, -100, 76, -56, 68, 6); c.lineTo(30, 6); c.bezierCurveTo(38, -40, 24, -58, 0, -58); c.bezierCurveTo(-26, -58, -36, -36, -28, 6); c.closePath(); }, '#4e3d8c'); for (const [x, y, r] of [[-46, -52, 7], [46, -30, 6], [8, -80, 5], [-52, -18, 5]]) shape(c, '#b9abe6', oval(x, y, r * 1.4, r)); for (const [x, y] of [[-36, -82], [40, -76]]) for (let i = -1; i <= 1; i++) stroke(c, '#5ed67e', 6, c => { c.moveTo(x, y); c.lineTo(x + i * 9 + sway(i) * .4, y - 19); }); }
  else if (k === 'crystal') for (const [x, h, w, q] of [[-28, 58, 24, '#7fd8ff'], [28, 68, 24, '#b79bff'], [0, 106, 32, '#6ff0e0']]) { inked(c, ramp(c, q, -h, 0), poly(x - w / 2, 4, x - w / 2, -h + 20, x, -h, x + w / 2, -h + 20, x + w / 2, 4), dark(q, .5)); shape(c, 'rgba(255,255,255,.55)', poly(x - w / 2 + 3, 0, x - w / 2 + 3, -h + 21, x - 2, -h + 8, x - 5, 0)); shape(c, `rgba(255,255,255,${.5 + .5 * Math.sin(t * 2 + x)})`, star(x + 8, -h + 24, 8, .25)); }
  else if (k === 'glow') for (const [x, h, r, q] of [[-26, 46, 22, '#ff8ad0'], [28, 58, 22, '#7ad8ff'], [2, 84, 31, '#b98aff']]) { inked(c, '#fff3dc', c => c.roundRect(x - 7, -h, 14, h + 3, 6), '#a88a9c'); const g = c.createRadialGradient(x, -h, 4, x, -h, r * 2); g.addColorStop(0, q + 'aa'); g.addColorStop(1, q + '00'); shape(c, g, oval(x, -h, r * 2, r * 2)); inked(c, ramp(c, q, -h - r, -h + 5), c => { c.moveTo(x - r, -h + 4); c.bezierCurveTo(x - r, -h - r * 1.3, x + r, -h - r * 1.3, x + r, -h + 4); c.quadraticCurveTo(x, -h + 12, x - r, -h + 4); }, dark(q, .5)); for (const [a, b] of [[-.4, -.3], [.3, -.5], [.5, -.05]]) shape(c, '#fff8d8', oval(x + a * r, -h + b * r, 3.6, 3)); }
  else if (k === 'bottle') { c.save(); c.translate(0, -24); c.rotate(-.1); shape(c, '#c98a4e', c => { c.moveTo(-34, 4); c.lineTo(22, 4); c.lineTo(12, 18); c.lineTo(-26, 18); }); shape(c, '#fff6e0', poly(-8, -20, -8, 1, -28, 1)); shape(c, '#ff7d6b', poly(-4, -22, -4, 1, 16, 1)); inked(c, 'rgba(190,255,240,.35)', c => c.roundRect(-52, -30, 86, 54, 24), '#3a9a94', 3); inked(c, 'rgba(190,255,240,.5)', c => c.roundRect(33, -12, 22, 18, 4), '#3a9a94', 3); inked(c, '#d39a5c', c => c.roundRect(54, -10, 12, 14, 3), '#85552b'); shape(c, 'rgba(255,255,255,.7)', oval(-18, -22, 24, 3.5)); c.restore(); }
  else { // lighthouse
    const g = c.createRadialGradient(0, -108, 4, 0, -108, 54); g.addColorStop(0, `rgba(255,240,140,${.6 + .3 * Math.sin(t * 2)})`); g.addColorStop(1, 'rgba(255,240,140,0)'); shape(c, g, oval(0, -108, 54, 54));
    inked(c, '#8f83c4', blob(-48, 8, -38, -16, 0, -20, 38, -16, 48, 8), '#4e3d8c'); const p = poly(-25, -10, -16, -92, 16, -92, 25, -10); inked(c, '#fff8ec', p, '#6a4a7c');
    c.save(); c.beginPath(); p(c); c.clip(); shape(c, '#ff6b7d', c => { c.rect(-30, -78, 60, 17); c.rect(-30, -44, 60, 17); }); c.restore();
    inked(c, '#fff27a', c => c.rect(-12, -116, 24, 22), '#6a4a7c'); inked(c, '#3fa8d8', poly(-20, -114, 0, -136, 20, -114), '#1f5a86'); inked(c, '#3fa8d8', c => c.roundRect(-21, -96, 42, 7, 3), '#1f5a86'); inked(c, '#7a4b8c', c => c.roundRect(-7, -25, 14, 17, [7, 7, 0, 0]), '#4b2a5c', 2);
  }
}
// Pip the clam collects coins; it opens as it fills.
function drawClam(c, full, t) {
  const up = full > .15 ? .25 + full * .45 + Math.sin(t * 2) * .03 : .06;
  c.save(); c.translate(-44, -20); c.rotate(-up); inked(c, ramp(c, '#8fa4ff', -56, 0), c => { c.moveTo(0, 4); c.bezierCurveTo(2, -52, 84, -58, 94, 0); for (let i = 4; i > 0; i--) c.quadraticCurveTo(i * 22 - 5, 14, i * 22 - 17, 2); }, '#3f479c'); for (let i = 1; i < 4; i++) stroke(c, '#6d80ec', 4, c => { c.moveTo(46, -34); c.lineTo(i * 23, -6); }); c.restore();
  if (full > .15) { shape(c, '#ff9fbf', oval(2, -20, 40, 11)); for (let i = 0; i < Math.ceil(full * 8); i++) coin(c, -28 + i * 8, -25 - (i % 3) * 7, 8); }
  inked(c, ramp(c, '#8fa4ff', -24, 6), c => { c.moveTo(-46, -20); for (let i = 0; i < 4; i++) c.quadraticCurveTo(-34 + i * 24, -8, -22 + i * 24, -20); c.bezierCurveTo(46, 14, -40, 14, -46, -20); }, '#3f479c');
  for (const x of [-12, 14]) { shape(c, '#3a1f5c', oval(x, -4, 4, 5)); shape(c, '#fff', oval(x + 1.4, -6, 1.5, 1.6)); } stroke(c, '#3a1f5c', 2, c => { c.moveTo(-3, 0); c.quadraticCurveTo(1, 4, 5, 0); });
}
function coin(c, x, y, r) { inked(c, '#ffd23e', oval(x, y, r, r), '#c97a10', Math.max(1.4, r * .16)); shape(c, '#fff0a0', oval(x, y, r * .66, r * .66)); shape(c, '#eda420', star(x, y, r * .5)); }

/* ---------- scenes ---------- */
const THEMES = {
  lagoon: { name: 'Sunny Lagoon', sky: ['#b8fff0', '#3fd3e0', '#1a86cc'], far: '#2aa5cf', near: '#1b86ba', sand: '#ffe3a1', plant: ['#2fbf8f', '#ff8fae', '#ffb347'] },
  sunset: { name: 'Sunset Cove', sky: ['#ffe3a8', '#ff9fa8', '#8a5fd0'], far: '#d97ac0', near: '#a35fc4', sand: '#ffd0b0', plant: ['#ff7d9c', '#ffc45c', '#7f6be0'] },
  kelp: { name: 'Kelp Garden', sky: ['#efffb0', '#63d69a', '#137c78'], far: '#35ae84', near: '#1d8c74', sand: '#e9dc9a', plant: ['#8fdc4a', '#2fae5c', '#ffd35c'] },
  midnight: { name: 'Midnight Glow', sky: ['#6f8cf5', '#4148b8', '#1d1a5e'], far: '#3a3a9c', near: '#2b2a7c', sand: '#a99be8', plant: ['#5cf0e0', '#ff7de0', '#ffe66b'] },
};
function drawScene(g, W, H, u, t, themeKey) {
  const T = THEMES[themeKey], sky = g.createLinearGradient(0, 0, 0, H);
  T.sky.forEach((q, i) => sky.addColorStop(i / 2, q)); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 6; i++) { const x = W * (i * .19 - .02) + Math.sin(t * .25 + i * 2) * W * .03, b = g.createLinearGradient(0, 0, 0, H * .85); b.addColorStop(0, 'rgba(255,255,230,.36)'); b.addColorStop(1, 'rgba(255,255,230,0)'); shape(g, b, poly(x, 0, x + W * .06, 0, x + W * .22, H * .85, x + W * .05, H * .85)); }
  // Tiny shoal far away
  g.globalAlpha = .4; for (let i = 0; i < 9; i++) { const x = ((t * 14 + i * 27) % (W + 300)) - 60 + (i % 3) * 14, y = H * .3 + (i * 37 % 60) + Math.sin(t + i) * 5; shape(g, T.near, oval(x, y, 9 * u, 4.5 * u)); shape(g, T.near, poly(x - 7 * u, y, x - 15 * u, y - 5 * u, x - 15 * u, y + 5 * u)); } g.globalAlpha = 1;
  // Reef layers with round coral heads
  const reef = (color, base, amp, seed) => { shape(g, color, c => { c.moveTo(0, H); c.lineTo(0, H * base); for (let i = 0; i < 8; i++) { const h = Math.sin(i * 2.4 + seed) * amp; c.bezierCurveTo(W * i / 8 + W * .02, H * (base - .06 + h), W * (i + 1) / 8 - W * .02, H * (base - .06 + h), W * (i + 1) / 8, H * (base + Math.sin(i * 1.7 + seed) * .02)); } c.lineTo(W, H); }); };
  g.globalAlpha = .6; reef(T.far, .66, .12, 1); g.globalAlpha = .85; reef(T.near, .77, .08, 4); g.globalAlpha = 1;
  // Kelp at the sides
  for (let i = 0; i < 14; i++) {
    const side = i % 2, x = side ? W * (1 - (i * .013 + .005)) : W * (i * .013 + .005), h = H * (.24 + (i * .37 % 1) * .3), q = T.plant[i % 3];
    const pt = k => [x + Math.sin(t * .9 + i + k * 3) * 12 * u * k, H * .94 - h * k];
    stroke(g, dark(q, .25), 6 * u, c => { for (let k = 0; k <= 1; k += .1) c.lineTo(...pt(k)); });
    for (let k = .15; k < 1; k += .14) { const [a, b] = pt(k); for (const s of [-1, 1]) shape(g, q, oval(a + s * 11 * u, b, 12 * u, 5 * u, s * -.5)); }
  }
  const sand = g.createLinearGradient(0, H * .84, 0, H); sand.addColorStop(0, light(T.sand, .4)); sand.addColorStop(1, dark(T.sand, .15));
  shape(g, sand, c => { c.moveTo(0, H); c.lineTo(0, H * .87); c.quadraticCurveTo(W * .27, H * .82, W * .52, H * .87); c.quadraticCurveTo(W * .8, H * .91, W, H * .85); c.lineTo(W, H); });
  for (let i = 0; i < 8; i++) stroke(g, dark(T.sand, .12), 2.5 * u, c => { const x = W * (.04 + i * .125), y = H * (.91 + (i * .4 % 1) * .06); c.moveTo(x, y); c.quadraticCurveTo(x + 20 * u, y - 7 * u, x + 42 * u, y); c.quadraticCurveTo(x + 60 * u, y + 6 * u, x + 78 * u, y); });
  for (let i = 0; i < 26; i++) { const x = W * (i * .6180339 % 1), y = H * (.91 + (i * .37 % 1) * .08), q = ['#ff9fae', '#fffaf0', '#9be4dc', '#ffc56b'][i % 4]; if (i % 7) inked(g, q, oval(x, y, 7 * u, 5 * u), dark(q, .3), 1.4); else inked(g, '#ff8a5c', star(x, y, 13 * u, .5), '#c24a2a', 1.8); }
}
