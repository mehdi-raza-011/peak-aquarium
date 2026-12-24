'use strict';
/* Every picture in Peak Aquarium is drawn here, in code. */

const TAU = Math.PI * 2;
const mixed = new Map();
function mix(a, b, t) { const id = a + b + t; let q = mixed.get(id); if (!q) { if (mixed.size > 5000) mixed.clear(); mixed.set(id, q = blend(a, b, t)); } return q; }
function blend(a, b, t) {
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
let iris = '#6a48cc', shut = null;
function eye(c, x, y, r, t, sad) {
  r *= .92; if (shut === null ? (t + x) % 4.3 < .13 : shut) return stroke(c, '#33223f', 2.4, c => c.arc(x, y, r * .8, .2, Math.PI - .2));
  shape(c, 'rgba(30,15,40,.28)', oval(x, y, r * 1.2, r * 1.28)); inked(c, '#fbf7f0', oval(x, y, r, r * 1.07), '#33223f', 1.2);
  const X = x + r * .14, Y = y + r * .06, g = c.createRadialGradient(X, Y + r * .3, r * .15, X, Y, r * .82); g.addColorStop(0, light(iris, .5)); g.addColorStop(.6, iris); g.addColorStop(1, dark(iris, .65));
  shape(c, g, oval(X, Y, r * .78, r * .86)); shape(c, '#150b22', oval(X + r * .03, Y, r * .47, r * .54));
  shape(c, '#ffffff', oval(x + r * .38, y - r * .32, r * .25, r * .27)); shape(c, 'rgba(255,255,255,.8)', oval(x - r * .16, y + r * .42, r * .12, r * .12));
  stroke(c, 'rgba(30,15,40,.45)', 1.6, c => c.ellipse(x, y, r * 1.08, r * 1.14, 0, Math.PI * 1.1, Math.PI * 1.85));
  if (sad) stroke(c, '#33223f', 2.4, c => { c.moveTo(x - r * .9, y - r * 1.25); c.lineTo(x + r * .5, y - r * 1.65); });
}
function face(c, x, y, r, t, o, mx = x + 14, my = y + 17) {
  eye(c, x, y, r, t, o.sad);
  shape(c, 'rgba(255,90,120,.26)', oval(x - r * .4, my - 1, r * .5, r * .3));
  if (o.sad) stroke(c, '#3a1f5c', 2.6, c => { c.moveTo(mx - 5, my + 3); c.quadraticCurveTo(mx, my - 3, mx + 5, my + 3); });
  else if (o.happy) { inked(c, '#8d1f4f', c => { c.moveTo(mx - 6, my - 2); c.quadraticCurveTo(mx, my + 9, mx + 6, my - 3); c.quadraticCurveTo(mx, my, mx - 6, my - 2); }, '#33223f', 1.5); shape(c, '#e8788c', oval(mx + .5, my + 2, 2.4, 1.1)); }
  else stroke(c, '#3a1f5c', 2.6, c => { c.moveTo(mx - 6, my - 2); c.quadraticCurveTo(mx, my + 6, mx + 6, my - 2); });
}
// Rows of overlapping scales, fading toward the face.
function scales(c, color, top, bottom) {
  for (const [from, to, a] of [[-52, -6, .5], [-6, 10, .36], [10, 24, .18]]) {
    c.globalAlpha = a;
    for (const [q, w, d, r0, r1] of [[dark(color, .42), 1.1, 0, -1.2, 1.2], [light(color, .7), .9, -1.5, -.9, .35]]) stroke(c, q, w, c => {
      for (let row = 0, y = top + 4; y < bottom; y += 5.6, row++) for (let x = -52 + (row % 2) * 3.7; x < to; x += 7.4) if (x >= from) { c.moveTo(x + d + Math.cos(r0) * 4, y + Math.sin(r0) * 4); c.arc(x + d, y, 4, r0, r1); }
    });
  }
  c.globalAlpha = 1;
}
function body(c, color, look, top, bottom, path, scaly, mark) {
  const h = bottom - top;
  shape(c, ramp(c, color, top, bottom), path);
  c.save(); c.beginPath(); path(c); c.clip();
  if (scaly) {
    shape(c, light(color, .55) + 'aa', oval(8, bottom, 40, (bottom - top) * .3));
  }
  if (mark) mark();
  if (scaly) { scales(c, color, top, bottom); c.globalAlpha = .4; stroke(c, dark(color, .5), 1.1, c => { c.moveTo(12, top + h * .42); c.quadraticCurveTo(-16, top + h * .36, -46, top + h * .5); }); c.globalAlpha = 1; }
  // Darker back, pale belly and light falling from above, the way real fish are shaded
  const sh = c.createLinearGradient(0, top, 0, bottom); sh.addColorStop(0, alpha(dark(color, .55), .5)); sh.addColorStop(.3, alpha(dark(color, .4), .06)); sh.addColorStop(.62, 'rgba(255,255,255,.1)'); sh.addColorStop(.84, 'rgba(255,255,255,.2)'); sh.addColorStop(1, alpha(dark(color, .6), .42)); shape(c, sh, c => c.rect(-70, top - 6, 140, h + 12));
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
  const hi = c.createRadialGradient(2, top + h * .24, 1, 2, top + h * .24, 30); hi.addColorStop(0, 'rgba(255,255,255,.55)'); hi.addColorStop(1, 'rgba(255,255,255,0)'); shape(c, hi, oval(2, top + h * .24, 30, h * .13, -.05));
  c.restore();
  c.strokeStyle = dark(color, .6); c.lineWidth = 1.5; c.lineJoin = 'round'; c.beginPath(); path(c); c.stroke();
}
// Fish are about 110 units long, face right, and are centred on 0,0. o: { sad, happy, look }
function drawFish(c, kind, t, o = {}) {
  const look = o.look, b = look ? look.body : SPECIES[kind].body, f = look ? look.fin : SPECIES[kind].fin;
  const ph = o.phase === undefined ? t * 7 : o.phase; shut = o.phase === undefined ? null : !!o.blink;
  const w = Math.sin(ph) * 6, fl = Math.sin(ph + 1) * 5, line = dark(f, .5), fin = p => {
    c.globalAlpha = .9; shape(c, ramp(c, f, -46, 46), p); c.globalAlpha = 1; c.save(); c.beginPath(); p(c); c.clip();
    c.globalAlpha = .5; stroke(c, light(f, .75), 8, p); c.globalAlpha = .4;
    for (const [q, d, lw] of [[line, 0, 1.1], [light(f, .8), .03, .9]]) stroke(c, q, lw, c => { for (let i = 0; i < 64; i++) { const a = i * TAU / 64 + d; c.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); c.lineTo(Math.cos(a) * 125, Math.sin(a) * 125); } });
    const near = c.createRadialGradient(0, 0, 18, 0, 0, 62); near.addColorStop(0, dark(f, .55)); near.addColorStop(1, alpha(dark(f, .4), 0)); c.globalAlpha = .55; shape(c, near, c => c.rect(-130, -130, 260, 260));
    c.globalAlpha = 1; c.restore(); c.strokeStyle = line; c.lineWidth = 1.5; c.lineJoin = 'round'; c.beginPath(); p(c); c.stroke();
  }, gill = (x, r) => stroke(c, dark(b, .4), 2.2, c => c.arc(x, 2, r, 2.2, 4)), dots = (q, ...p) => { for (let i = 0; i < p.length; i += 3) shape(c, q, oval(p[i], p[i + 1], p[i + 2], p[i + 2])); };
  iris = dark(mix(f, '#c98a2e', .45), .2);
  if (SPECIES[kind].form) return drawForm(c, SPECIES[kind], b, f, t, o, { fin, gill, dots, ph }, kind);
  if (CREATURE[kind]) CREATURE[kind](c, b, f, t, o, { fin, gill, ph }, SPECIES[kind].c3);
  else if (kind === 'blandfin') {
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
    const y = x => Math.sin(x / 14 - ph) * 11 * (30 - x) / 95, run = d => c => { for (let x = -66; x <= 30; x += 4) c.lineTo(x, y(x) + d(x)); };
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
    body(c, b, look, -35, 35, c => { c.moveTo(43, 4); c.bezierCurveTo(40, -42, -26, -44, -36, 0); c.bezierCurveTo(-26, 44, 40, 42, 43, 4); }, true); gill(10, 21); for (let i = 0; i < 5; i++) { const x = -26 + i * 8, y = -9 - Math.sin(i * .8) * 7, q = .55 + .45 * Math.sin(ph + i); dots(`rgba(255,242,122,${q * .35})`, x, y, 5.5); dots(`rgba(255,250,190,${.4 + q * .6})`, x, y, 2.4); }
    fin(blob(-14, 8, -30, 12 + fl, -20, 26 + fl, -4, 18)); face(c, 16, -7, 12, t, o);
  } else if (kind === 'jelly') {
    const p = Math.sin(ph) * 3;
    for (let i = -3; i <= 3; i++) stroke(c, i % 2 ? f : light(b, .25), i % 2 ? 8 : 5, c => { for (let y = 8; y <= (i % 2 ? 42 : 56); y += 4) c.lineTo(i * 10 + Math.sin(y / 8 + ph + i) * 5, y); });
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

/* ---------- Pip and coins ---------- */
// Pip the clam stays shut, and opens for a moment when you take his coins.
const shells = {}, SHELL = '#8f8fd6', SHELL_INK = '#3f3470';
function paintLid(c) {
  const n = 7, a0 = -Math.PI * .96, da = Math.PI * .92 / n, R = 60, at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r], rim = r => c => { c.moveTo(...at(a0, r * .8)); for (let i = 0; i < n; i++) { const a = a0 + da * i, k = 1 - Math.abs(i - 3) * .035; c.quadraticCurveTo(...at(a + da / 2, r * 1.2 * k), ...at(a + da, r * (i === n - 1 ? .8 : .95))); } c.quadraticCurveTo(30, 4, 0, 6); c.quadraticCurveTo(-30, 4, ...at(a0, r * .8)); c.closePath(); };
  inked(c, ramp(c, SHELL, -70, 6), rim(R), SHELL_INK, 2);
  const g = c.createRadialGradient(0, 0, 8, 0, 0, 62); g.addColorStop(0, dark(SHELL, .3)); g.addColorStop(.55, light(SHELL, .38)); g.addColorStop(1, light(SHELL, .62));
  for (let i = 0; i < n; i++) { const a = a0 + da * i, m = a + da / 2, k = 1 - Math.abs(i - 3) * .035; shape(c, g, c => { c.moveTo(...at(m, 12)); c.lineTo(...at(a + da * .14, R * .82 * k)); c.quadraticCurveTo(...at(m, R * 1.06 * k), ...at(a + da * .86, R * .82 * k)); c.closePath(); }); stroke(c, 'rgba(255,255,255,.4)', 1.4, c => { c.moveTo(...at(a + da * .3, R * .45)); c.lineTo(...at(a + da * .24, R * .78 * k)); }); }
}
function paintBowl(c) {
  const p = c => { c.moveTo(-51, -20); for (let i = 0; i < 7; i++) c.quadraticCurveTo(-51 + (i + .5) * 102 / 7, -11 + Math.sin((i + .5) / 7 * Math.PI) * 7, -51 + (i + 1) * 102 / 7, -20 + Math.sin((i + 1) / 7 * Math.PI) * 7); c.bezierCurveTo(50, -2, 24, 7, 0, 7); c.bezierCurveTo(-24, 7, -50, -2, -51, -20); c.closePath(); };
  inked(c, ramp(c, SHELL, -22, 8), p, SHELL_INK, 2); c.save(); c.beginPath(); p(c); c.clip();
  for (let i = 1; i < 7; i++) { const x = -51 + i * 102 / 7; stroke(c, alpha(SHELL_INK, .45), 1.6, c => { c.moveTo(x, -18 + Math.sin(i / 7 * Math.PI) * 7); c.quadraticCurveTo(x * .8, 0, x * .4, 8); }); stroke(c, 'rgba(255,255,255,.35)', 1.6, c => { c.moveTo(x + 2.5, -16 + Math.sin(i / 7 * Math.PI) * 7); c.quadraticCurveTo(x * .8 + 2, 0, x * .4 + 1.5, 8); }); } c.restore();
}
// The outside of the lid, seen from the front while he is shut
function paintCap(c) {
  const X = i => -51 + i * 102 / 7, Y = i => -20 + Math.sin(i / 7 * Math.PI) * 7, p = c => { c.moveTo(-51, -20); for (let i = 0; i < 7; i++) c.quadraticCurveTo(X(i + .5), Y(i + .5) + 9, X(i + 1), Y(i + 1)); c.bezierCurveTo(52, -38, 30, -53, 0, -53); c.bezierCurveTo(-30, -53, -52, -38, -51, -20); c.closePath(); };
  inked(c, ramp(c, SHELL, -54, -8), p, SHELL_INK, 2); c.save(); c.beginPath(); p(c); c.clip();
  for (const y of [-22, -31, -40]) stroke(c, alpha(SHELL_INK, .16), 2.4, c => { c.moveTo(-56, y - 2); c.quadraticCurveTo(0, y + 14, 56, y - 2); });
  for (let i = 1; i < 7; i++) for (const [d, q] of [[0, alpha(SHELL_INK, .45)], [2.5, 'rgba(255,255,255,.4)']]) stroke(c, q, 1.6, c => { c.moveTo(X(i) + d, Y(i)); c.quadraticCurveTo(X(i) * .95 + d, -38, X(i) * .3 + d * .5, -54); });
  shape(c, 'rgba(255,255,255,.28)', oval(-20, -45, 13, 3.4, -.25)); c.restore();
}
// open runs from 0, shut, to 1, wide open
function drawClam(c, full, t, open = 0, coins = 0) {
  const part = (k, fn) => { if (!shells[k]) { const s = shells[k] = sheet(390, 270), q = s.getContext('2d'); q.scale(3, 3); q.translate(65, 76); fn(q); } c.drawImage(shells[k], -65, -76, 130, 90); };
  shape(c, 'rgba(30,20,50,.25)', oval(0, 6, 50, 7));
  if (open > .02) {
    c.save(); c.translate(0, -17); c.scale(1, .4 + .6 * Math.max(0, (open - .35) / .65)); part('lid', paintLid); c.restore();
    for (let i = 0; i < coins; i++) { const s = i % 2 ? 1 : -1, k = Math.ceil(i / 2); coin(c, s * k * 8.4, -34 - (4 - k) * 2.4 * open - (i % 3), 7); }
    // The soft pink inside, with his pearl
    inked(c, ramp(c, '#f27fae', -38, -6), c => { c.moveTo(-43, -16); c.bezierCurveTo(-47, -31, -30, -38, -15, -34); c.quadraticCurveTo(-6, -32, 0, -27); c.quadraticCurveTo(6, -32, 15, -34); c.bezierCurveTo(30, -38, 47, -31, 43, -16); c.quadraticCurveTo(0, 2, -43, -16); c.closePath(); }, '#a83e6c', 1.6); shape(c, 'rgba(255,255,255,.45)', oval(-28, -30, 8, 2.6, -.2));
    const g = c.createRadialGradient(-3, -39, 1, 0, -35, 10); g.addColorStop(0, '#ffffff'); g.addColorStop(.6, '#f6ecea'); g.addColorStop(1, '#cdbfd6'); inked(c, g, oval(0, -35, 8.6, 8.6), '#8d7fa8', 1.2);
  }
  part('bowl', paintBowl);
  if (open < .35) { const k = 1 - open / .35; c.save(); c.translate(0, -53); c.scale(1, Math.max(.05, k)); c.translate(0, 53); part('cap', paintCap); c.restore(); }
  const was = shut, tint = iris; shut = t % 4.3 < .13; iris = '#6a48cc'; eye(c, -13, -5, 7.4, t, false); eye(c, 13, -5, 7.4, t, false); shut = was; iris = tint;
  // A coin bobs above him when he is full
  if (full >= 1 && open < .02) coin(c, 0, -68 + Math.sin(t * 3) * 3, 8);
}
function coin(c, x, y, r) { inked(c, '#ffd23e', oval(x, y, r, r), '#c97a10', Math.max(1.4, r * .16)); shape(c, '#fff0a0', oval(x, y, r * .66, r * .66)); shape(c, '#eda420', star(x, y, r * .5)); }

