'use strict';
/* Pocket-sized sea animals, and lights you can switch on and off. Loaded after reef.js. */

/* ---------- sea animals: each has its own drawing ---------- */
const SEA = {
  axo: { name: 'Frills', cost: 130, sell: 300, grow: 200, lvl: 3, body: '#ffb3c7', fin: '#f0608f', note: 'A smiley axolotl with feathery gills.' },
  octo: { name: 'Tangles', cost: 240, sell: 560, grow: 300, lvl: 5, body: '#e8694a', fin: '#ffc2a0', note: 'An octopus who gives great hugs.' },
  dolphin: { name: 'Breezy', cost: 400, sell: 960, grow: 420, lvl: 6, body: '#6f9fc4', fin: '#5484ab', c3: '#eef5fa', note: 'A pocket dolphin, always up for a race.' },
  sword: { name: 'Fencer', cost: 550, sell: 1320, grow: 500, lvl: 8, body: '#3a5f9e', fin: '#2c4a86', c3: '#e3edf5', note: 'A swordfish with very good manners.' },
  hammer: { name: 'Mallet', cost: 750, sell: 1820, grow: 580, lvl: 10, body: '#7f929c', fin: '#677a86', c3: '#f0f3f2', note: 'A hammerhead shark. Never hammers.' },
  narwhal: { name: 'Tusket', cost: 900, sell: 2230, grow: 630, lvl: 12, body: '#a9b9c9', fin: '#8296ab', c3: '#f5f8fb', note: 'A narwhal, or maybe a sea unicorn.' },
  orca: { name: 'Domino', cost: 1150, sell: 2900, grow: 710, lvl: 14, body: '#2c3142', fin: '#232736', c3: '#fbfcfd', note: 'A baby orca in a tidy little suit.' },
  whale: { name: 'Little Blue', cost: 1600, sell: 4100, grow: 820, lvl: 16, body: '#4b86bd', fin: '#3b6fa3', c3: '#dcebf5', note: 'A blue whale. Little for a whale, anyway.' },
};
Object.assign(HEADS, { axo: [24, -23, .05, 40, -7, 6.5], octo: [0, -56, 0, 13, -20, 9], dolphin: [22, -24, .3, 34, -6, 7], sword: [16, -19, .15, 30, -5, 8], hammer: [22, -18, .1, 53, -25, 8], narwhal: [20, -27, .25, 36, -6, 7], orca: [18, -30, .2, 40, -5, 7], whale: [16, -39, .15, 36, 1, 7] });

const limb = (c, q, path) => inked(c, ramp(c, q, -40, 40), path, dark(q, .55), 1.5);
const grin = (c, o, x0, y0, x1, y1, dip) => stroke(c, '#33223f', 2.2, c => { c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 + (o.sad ? -dip * .6 : dip), x1, y1); });
const blush = (c, x, y) => shape(c, 'rgba(255,90,120,.28)', oval(x, y, 6, 3.4));
// Whales and dolphins beat their tails up and down
const fluke = (c, q, x, w) => limb(c, q, c => { c.moveTo(x + 6, -4 + w); c.bezierCurveTo(x - 4, -10 + w * 1.2, x - 14, -21 + w * 1.6, x - 25, -19 + w * 1.9); c.quadraticCurveTo(x - 19, -8 + w * 1.7, x - 13, w * 1.5); c.quadraticCurveTo(x - 17, 9 + w * 1.7, x - 22, 17 + w * 1.9); c.bezierCurveTo(x - 10, 18 + w * 1.5, x - 2, 10 + w * 1.2, x + 6, 5 + w); c.closePath(); });
const pale = (c, q, top, bot) => { const g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, alpha(q, 0)); g.addColorStop(.45, q); shape(c, g, c => c.rect(-90, top, 180, 70)); };
const CREATURE = {
  dolphin(c, b, f, t, o, k, c3) {
    const w = Math.sin(k.ph) * 6, fl = Math.sin(k.ph + 1) * 4; fluke(c, f, -62, w);
    limb(c, f, c => { c.moveTo(8, -22); c.quadraticCurveTo(-8, -42, -26, -47); c.quadraticCurveTo(-19, -34, -23, -18); c.closePath(); });
    body(c, b, o.look, -27, 25, c => { c.moveTo(66, 7); c.quadraticCurveTo(58, 1, 48, -1); c.bezierCurveTo(43, -20, 22, -27, 0, -26); c.bezierCurveTo(-28, -25, -46, -12, -66, -4 + w); c.lineTo(-66, 5 + w); c.bezierCurveTo(-44, 13, -24, 23, 4, 23); c.bezierCurveTo(28, 23, 42, 17, 50, 13); c.quadraticCurveTo(62, 14, 66, 7); }, false, () => { pale(c, c3, 2, 24); shape(c, alpha(light(b, .45), .7), c => { c.moveTo(24, 3); c.bezierCurveTo(0, -12, -26, -8, -60, w); c.bezierCurveTo(-26, 4, -4, 8, 24, 3); }); });
    limb(c, f, c => { c.moveTo(20, 9); c.quadraticCurveTo(8, 24, -8, 37 + fl); c.quadraticCurveTo(-7, 20, 3, 9); c.closePath(); });
    eye(c, 34, -6, 7, t, o.sad); blush(c, 33, 6); grin(c, o, 64, 8, 40, 5, 5);
  },
  orca(c, b, f, t, o, k, c3) {
    const w = Math.sin(k.ph) * 6, fl = Math.sin(k.ph + 1) * 4; fluke(c, f, -62, w);
    limb(c, f, c => { c.moveTo(12, -28); c.quadraticCurveTo(2, -52, -16, -72); c.quadraticCurveTo(-15, -46, -22, -24); c.closePath(); });
    body(c, b, o.look, -32, 28, c => { c.moveTo(62, 5); c.bezierCurveTo(60, -16, 40, -31, 8, -31); c.bezierCurveTo(-26, -30, -46, -13, -66, -5 + w); c.lineTo(-66, 6 + w); c.bezierCurveTo(-46, 17, -22, 28, 8, 28); c.bezierCurveTo(38, 27, 60, 20, 62, 5); }, false, () => { shape(c, c3, c => { c.moveTo(66, 6); c.bezierCurveTo(44, 12, 26, 10, 6, 16); c.bezierCurveTo(-12, 20, -20, 6, -44, 2); c.bezierCurveTo(-36, 14, -40, 18, -52, 14); c.lineTo(-40, 40); c.lineTo(66, 40); c.closePath(); }); shape(c, c3, oval(27, -15, 11, 5.4, -.22)); shape(c, 'rgba(190,200,220,.6)', c => { c.moveTo(-4, -34); c.bezierCurveTo(-12, -16, -30, -14, -38, -16); c.lineTo(-34, -36); c.closePath(); }); });
    limb(c, f, c => { c.moveTo(20, 11); c.bezierCurveTo(20, 28, 4, 42 + fl, -10, 38 + fl); c.bezierCurveTo(-12, 28, -4, 18, 0, 10); c.closePath(); });
    eye(c, 42, -4, 7, t, o.sad); grin(c, o, 61, 8, 42, 9, 5);
  },
  narwhal(c, b, f, t, o, k, c3) {
    const w = Math.sin(k.ph) * 6, fl = Math.sin(k.ph + 1) * 4, tusk = c => { c.moveTo(50, -9); c.lineTo(99, -27); c.lineTo(53, -2); c.closePath(); }; fluke(c, f, -64, w);
    shape(c, ramp(c, '#f3e6c4', -26, 0), tusk); c.save(); c.beginPath(); tusk(c); c.clip(); for (let i = 0; i < 9; i++) stroke(c, 'rgba(150,115,70,.7)', 1.5, c => { c.moveTo(52 + i * 5.4, -14 - i * 1.7); c.lineTo(57 + i * 5.4, 0 - i * 2.4); }); c.restore(); stroke(c, '#7a6248', 1.3, tusk);
    body(c, b, o.look, -29, 28, c => { c.moveTo(60, 4); c.bezierCurveTo(60, -16, 44, -28, 16, -28); c.bezierCurveTo(-22, -28, -46, -12, -68, -4 + w); c.lineTo(-68, 5 + w); c.bezierCurveTo(-46, 16, -20, 28, 10, 27); c.bezierCurveTo(40, 26, 58, 18, 60, 4); }, false, () => { pale(c, c3, 0, 26); const R = seeded(29); for (let i = 0; i < 44; i++) { const r = .9 + R() * 2.3; shape(c, alpha(dark(b, .55), .5), oval(-58 + R() * 96, -28 + R() * R() * 34, r * 1.3, r)); } });
    limb(c, f, c => { c.moveTo(20, 13); c.quadraticCurveTo(12, 29, -4, 37 + fl); c.quadraticCurveTo(-8, 26, 2, 13); c.closePath(); });
    eye(c, 36, -6, 7, t, o.sad); blush(c, 35, 7); grin(c, o, 58, 8, 43, 8, 5);
  },
  whale(c, b, f, t, o, k, c3) {
    const w = Math.sin(k.ph) * 6, fl = Math.sin(k.ph + 1) * 4; fluke(c, f, -64, w);
    limb(c, f, c => { c.moveTo(-26, -29); c.quadraticCurveTo(-38, -39, -47, -39); c.quadraticCurveTo(-42, -30, -43, -19); c.closePath(); });
    body(c, b, o.look, -41, 38, c => { c.moveTo(64, 6); c.bezierCurveTo(64, -26, 38, -41, 6, -41); c.bezierCurveTo(-28, -40, -44, -15, -68, -6 + w); c.lineTo(-68, 6 + w); c.bezierCurveTo(-48, 15, -30, 37, 6, 38); c.bezierCurveTo(44, 38, 64, 26, 64, 6); }, false, () => { shape(c, c3, c => { c.moveTo(68, 8); c.bezierCurveTo(40, 16, 20, 14, 0, 18); c.bezierCurveTo(-20, 22, -30, 20, -44, 14); c.lineTo(-30, 50); c.lineTo(68, 50); c.closePath(); }); for (let i = 0; i < 6; i++) stroke(c, alpha(dark(b, .2), .5), 1.4, c => { c.moveTo(64 - i * 2, 14 + i * 4); c.quadraticCurveTo(24, 20 + i * 4.4, -30 + i * 5, 22 + i * 3.4); }); const R = seeded(53); for (let i = 0; i < 22; i++) shape(c, 'rgba(225,242,255,.4)', oval(-44 + R() * 84, -36 + R() * 26, 1 + R() * 2.2, 1 + R() * 1.8)); });
    limb(c, f, c => { c.moveTo(16, 17); c.quadraticCurveTo(6, 38, -14, 47 + fl); c.quadraticCurveTo(-18, 33, -4, 17); c.closePath(); });
    eye(c, 36, 1, 7, t, o.sad); blush(c, 30, 12); grin(c, o, 63, 10, 44, 12, 4);
    for (const [x, y, r] of [[10, -50, 4], [4, -60, 3], [14, -66, 2.2]]) { const d = Math.sin(k.ph + y) * 2; shape(c, 'rgba(255,255,255,.35)', oval(x + d, y, r, r)); stroke(c, 'rgba(255,255,255,.8)', 1, oval(x + d, y, r, r)); }
  },
  hammer(c, b, f, t, o, k, c3) {
    const w = Math.sin(k.ph) * 6, fl = Math.sin(k.ph + 1) * 4;
    limb(c, f, c => { c.moveTo(-52, -5 + w * .4); c.quadraticCurveTo(-66, -14 + w, -86, -42 + w); c.quadraticCurveTo(-78, -12 + w, -68, 2 + w); c.quadraticCurveTo(-70, 12 + w, -78, 24 + w); c.quadraticCurveTo(-62, 16 + w, -52, 5 + w * .4); c.closePath(); });
    limb(c, f, c => { c.moveTo(12, -16); c.quadraticCurveTo(-2, -36, -20, -52); c.quadraticCurveTo(-17, -32, -21, -14); c.closePath(); }); limb(c, f, c => { c.moveTo(-34, -9); c.lineTo(-46, -20); c.lineTo(-45, -6); c.closePath(); });
    body(c, b, o.look, -21, 21, c => { c.moveTo(52, -10); c.bezierCurveTo(24, -23, -14, -22, -58, -5 + w * .4); c.lineTo(-58, 5 + w * .4); c.bezierCurveTo(-16, 21, 24, 22, 52, 11); c.closePath(); }, false, () => pale(c, c3, -2, 20));
    for (let i = 0; i < 4; i++) stroke(c, dark(b, .45), 1.5, c => { c.moveTo(18 - i * 5, -5); c.quadraticCurveTo(14 - i * 5, 2, 18 - i * 5, 9); });
    limb(c, f, c => { c.moveTo(12, 11); c.quadraticCurveTo(-2, 26, -18, 36 + fl); c.quadraticCurveTo(-16, 20, -8, 12); c.closePath(); });
    // The hammer: a wide bar with an eye at each end
    body(c, b, null, -38, 36, c => { c.moveTo(43, -34); c.quadraticCurveTo(52, -41, 62, -34); c.quadraticCurveTo(66, -26, 62, -14); c.quadraticCurveTo(70, 0, 62, 13); c.quadraticCurveTo(66, 26, 61, 33); c.quadraticCurveTo(52, 39, 43, 32); c.quadraticCurveTo(39, 23, 45, 12); c.quadraticCurveTo(40, 0, 45, -13); c.quadraticCurveTo(39, -26, 43, -34); c.closePath(); }, false);
    eye(c, 53, -25, 8, t, o.sad); eye(c, 53, 23, 8, t + .01, false); for (const y of [-6, 5]) shape(c, dark(b, .6), oval(63, y, 1.3, 1.8)); grin(c, o, 40, 10, 24, 11, 6); blush(c, 31, 4);
  },
  sword(c, b, f, t, o, k, c3) {
    const w = Math.sin(k.ph) * 6, fl = Math.sin(k.ph + 1) * 4, bill = c => { c.moveTo(42, -6); c.quadraticCurveTo(70, -5, 99, -7); c.quadraticCurveTo(70, 1, 44, 4); c.closePath(); };
    limb(c, f, c => { c.moveTo(-50, -4 + w * .4); c.quadraticCurveTo(-60, -16 + w, -80, -38 + w); c.quadraticCurveTo(-68, -12 + w, -66, w); c.quadraticCurveTo(-68, 12 + w, -80, 36 + w); c.quadraticCurveTo(-60, 16 + w, -50, 4 + w * .4); c.closePath(); });
    k.fin(c => { c.moveTo(24, -15); c.quadraticCurveTo(16, -44, -4, -56 + fl * .4); c.bezierCurveTo(-6, -36, -20, -26, -40, -22 + fl * .5); c.lineTo(-38, -9); c.closePath(); }); inked(c, ramp(c, mix(b, '#dfe8f0', .3), -7, 4), bill, dark(b, .6), 1.4);
    body(c, b, o.look, -20, 19, c => { c.moveTo(50, -1); c.bezierCurveTo(38, -17, 8, -23, -18, -16); c.quadraticCurveTo(-42, -9, -56, -4 + w * .4); c.lineTo(-56, 4 + w * .4); c.bezierCurveTo(-34, 11, -10, 19, 14, 18); c.bezierCurveTo(34, 17, 46, 9, 50, -1); }, false, () => { pale(c, c3, -3, 17); stroke(c, alpha(light(b, .6), .7), 2, c => { c.moveTo(20, -5); c.quadraticCurveTo(-16, -9, -56, w * .4); }); });
    k.gill(13, 13); limb(c, f, c => { c.moveTo(8, 9); c.quadraticCurveTo(-6, 22, -22, 33 + fl); c.quadraticCurveTo(-18, 17, -8, 8); c.closePath(); }); eye(c, 30, -4, 8, t, o.sad); grin(c, o, 47, 5, 33, 9, 3.5); blush(c, 24, 6);
  },
  octo(c, b, f, t, o, k) {
    const arm = (i, back) => { const L = [], M = [], S = []; for (let j = 0; j <= 14; j++) { const q = j / 14, x = i * 9.5 + i * 9 * q + Math.sin(q * 4.6 + k.ph + i * 1.3) * 9 * q, y = -2 + q * (56 - Math.abs(i) * 4) - Math.max(0, q - .75) * 40 * (Math.abs(i) > 1 ? 1 : .3), r = 8.4 * (1 - q) + 2.4; L.push([x - r, y]); M.unshift([x + r, y]); if (j > 2 && j % 2) S.push([x, y, r]); }
      inked(c, back ? dark(b, .28) : ramp(c, b, -20, 60), c => { [...L, ...M].forEach(p => c.lineTo(...p)); c.closePath(); }, dark(b, .6), 1.5); if (!back) for (const [x, y, r] of S) { shape(c, f, oval(x, y, r * .5, r * .42)); shape(c, dark(f, .3), oval(x, y, r * .2, r * .17)); } };
    for (const i of [-2.5, -.6, .6, 2.5]) arm(i, true); for (const i of [-3, -1.6, 0, 1.6, 3]) arm(i, false);
    const p = Math.sin(k.ph) * 1.5; body(c, b, o.look, -62, 10, c => { c.moveTo(0, -62 - p); c.bezierCurveTo(42, -62 - p, 42, -28, 31, -8); c.quadraticCurveTo(28, 9, 0, 9); c.quadraticCurveTo(-28, 9, -31, -8); c.bezierCurveTo(-42, -28, -42, -62 - p, 0, -62 - p); }, false, () => { const R = seeded(37); for (let i = 0; i < 18; i++) { const r = 1.5 + R() * 3; shape(c, alpha(dark(b, .3), .45), oval(-32 + R() * 64, -60 + R() * 26, r * 1.2, r)); } });
    eye(c, -11, -20, 9, t, o.sad); eye(c, 13, -20, 9, t + .01, o.sad); blush(c, -20, -8); blush(c, 22, -8); grin(c, o, -5, -6, 7, -6, 7);
  },
  axo(c, b, f, t, o, k) {
    const w = Math.sin(k.ph) * 6, fl = Math.sin(k.ph + 1) * 4, leg = (x, y, s, q) => { for (const [lw, col] of [[8.5, dark(b, .5)], [6, q]]) { stroke(c, col, lw, c => { c.moveTo(x, y); c.quadraticCurveTo(x - 3, y + 9, x - 9 + s, y + 14); }); for (const d of [-4, 0, 4]) stroke(c, col, lw * .42, c => { c.moveTo(x - 9 + s, y + 14); c.lineTo(x - 13 + s + d, y + 20 - Math.abs(d) * .3); }); } };
    const plume = (x, y, a, l, q) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; for (const [lw, col] of [[4.4, dark(f, .45)], [2.8, q]]) stroke(c, col, lw, c => { c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + .35) * l * .6, y + Math.sin(a + .35) * l * .6, X, Y); }); for (let i = 2; i < 9; i++) for (const s of [-1, 1]) { const m = i / 8, px = x + (X - x) * m, py = y + (Y - y) * m, n = 8.5 * (1.15 - m * .5); stroke(c, q, 2, c => { c.moveTo(px, py); c.lineTo(px + Math.cos(a + s * 1.05) * n, py + Math.sin(a + s * 1.05) * n); }); } };
    limb(c, light(f, .35), c => { c.moveTo(-8, -13); c.bezierCurveTo(-30, -27, -62, -27 + w, -86, -4 + w * 1.7); c.bezierCurveTo(-64, 19 + w, -40, 17, -16, 13); c.closePath(); });
    leg(8, 9, -fl, dark(b, .18)); leg(-30, 6, fl, dark(b, .18)); const sway = fl * .02; for (const [a, l] of [[-2.05, 25], [-2.6, 28], [-3.15, 24]]) plume(7, -13, a + sway, l, dark(f, .15));
    body(c, b, o.look, -20, 19, c => { c.moveTo(24, -16); c.bezierCurveTo(-4, -19, -34, -15, -78, -2 + w * 1.5); c.bezierCurveTo(-40, 13, -8, 21, 20, 17); c.closePath(); }, false, () => { for (let i = 0; i < 6; i++) stroke(c, alpha(dark(b, .3), .35), 1.4, c => c.arc(-2 - i * 9, 2, 12, -.8, .8)); });
    leg(0, 12, fl, b); leg(-24, 9, -fl, b);
    body(c, b, null, -24, 20, c => { c.moveTo(30, -23); c.bezierCurveTo(52, -23, 62, -10, 60, 1); c.bezierCurveTo(58, 16, 42, 19, 28, 19); c.bezierCurveTo(12, 19, 1, 12, 1, -2); c.bezierCurveTo(1, -16, 12, -23, 30, -23); }, false, () => { const R = seeded(61); for (let i = 0; i < 14; i++) shape(c, alpha(f, .35), oval(6 + R() * 44, -22 + R() * 15, 1 + R() * 1.4, 1 + R())); });
    for (const [a, l] of [[-2.2, 22], [-2.8, 25], [2.95, 21]]) plume(8, -4, a - sway, l, f); eye(c, 21, -5, 6.5, t, o.sad); eye(c, 47, -5, 6.5, t + .01, o.sad); blush(c, 17, 6); blush(c, 51, 6); grin(c, o, 25, 5, 43, 5, 8);
  },
};

/* ---------- lights: tap one to switch it on or off ---------- */
const SWITCH = 'Tap to switch it on or off, hold to sell';
Object.assign(MORE_DECOR, {
  lamp: { name: 'Cozy lamp', cost: 80, joy: 4, lvl: 1, light: 1, tip: SWITCH }, fairy: { name: 'Fairy lights', cost: 180, joy: 7, lvl: 2, light: 1, tip: SWITCH }, lava: { name: 'Lava lamp', cost: 320, joy: 10, lvl: 4, light: 1, tip: SWITCH },
  neon: { name: 'Neon fish sign', cost: 480, joy: 13, lvl: 6, light: 1, tip: SWITCH }, moon: { name: 'Moon lamp', cost: 650, joy: 15, lvl: 8, light: 1, big: 1.1, tip: SWITCH },
}); Object.assign(MORE_DECOR.lantern, { light: 1, tip: SWITCH });
Object.assign(LIT, { lamp: [[0, -98, 74, '#ffd58a']], fairy: [[-34, -78, 40, '#ff9fae'], [0, -64, 42, '#ffe28a'], [34, -78, 40, '#8fdcff']], lava: [[0, -62, 62, '#ff8a5c']], neon: [[0, -84, 74, '#ff7fd0']], moon: [[0, -72, 82, '#dfe8ff']] });
const BULBS = Array.from({ length: 9 }, (_, i) => { const k = i / 8, x = -52 + k * 104; return [x, -104 + Math.sin(k * Math.PI) * 38 + 6, ['#ff7f8f', '#ffd75c', '#7fe39a', '#7fc8ff', '#d59bff'][i % 5]]; });
const SHADE = c => { c.moveTo(-17, -138); c.lineTo(17, -138); c.lineTo(33, -96); c.quadraticCurveTo(0, -89, -33, -96); c.closePath(); };
const GLASS = c => { c.moveTo(-9, -112); c.lineTo(9, -112); c.lineTo(20, -46); c.lineTo(13, -26); c.lineTo(-13, -26); c.lineTo(-20, -46); c.closePath(); };
const NEON = [c => { c.moveTo(34, -84); c.bezierCurveTo(20, -108, -8, -106, -24, -84); c.lineTo(-42, -100); c.quadraticCurveTo(-36, -84, -42, -68); c.lineTo(-24, -84); c.bezierCurveTo(-8, -62, 20, -60, 34, -84); }, c => { c.arc(17, -88, 2.6, 0, TAU); c.moveTo(2, -97); c.quadraticCurveTo(-5, -84, 2, -71); }];
Object.assign(PAINT, {
  lamp(c, R) { shape(c, ramp(c, '#7a5638', -8, 8), oval(0, 3, 25, 6)); tube(c, 0, 5, -98, 2, '#b98a58'); for (const y of [-34, -66]) shape(c, ramp(c, '#d9b070', y - 4, y + 4), oval(0, y, 5, 4)); stroke(c, '#8a6a48', 1.2, c => { c.moveTo(16, -95); c.lineTo(16, -74); }); shape(c, '#e8c27a', oval(16, -72, 2.4, 3)); inked(c, ramp(c, '#cfae8c', -138, -92), SHADE, '#5b4034', 1.6); for (let i = -4; i <= 4; i++) stroke(c, 'rgba(90,60,45,.28)', 1, c => { c.moveTo(i * 3.6, -137); c.lineTo(i * 7, -93); }); },
  fairy(c, R) { for (const x of [-54, 54]) { tube(c, x, 6, -108, 6, '#8a6547'); shape(c, '#c9a070', oval(x, -109, 5, 4)); boulder(c, x, 10, 26, 12, '#85878f', R); } stroke(c, '#3c4a3a', 2, c => { c.moveTo(-54, -104); c.quadraticCurveTo(0, -30, 54, -104); }); for (const [x, y, q] of BULBS) { shape(c, '#3c4a3a', c => c.rect(x - 2, y - 4, 4, 5)); shape(c, dark(q, .35), oval(x, y + 5, 4.2, 5.6)); } },
  lava(c) { shape(c, ramp(c, '#6a5a9c', -28, 6), poly(-13, -27, 13, -27, 22, 5, -22, 5)); stroke(c, 'rgba(255,255,255,.4)', 1.6, c => { c.moveTo(-9, -24); c.lineTo(-15, 2); }); shape(c, ramp(c, '#5a3a6a', -112, -26), GLASS); shape(c, ramp(c, '#6a5a9c', -130, -110), poly(-6, -128, 6, -128, 10, -111, -10, -111)); },
  neon(c, R) { for (const x of [-34, 34]) tube(c, x, 5, -60, 6, '#5a5566'); boulder(c, -34, 10, 24, 10, '#75727e', R); boulder(c, 34, 10, 24, 10, '#75727e', R); shape(c, ramp(c, '#33304a', -118, -50), c => c.roundRect(-54, -118, 108, 68, 8)); stroke(c, '#16142a', 2, c => c.roundRect(-54, -118, 108, 68, 8)); stroke(c, 'rgba(255,255,255,.14)', 1.2, c => c.roundRect(-49, -113, 98, 58, 5)); for (const p of NEON) stroke(c, '#7d7590', 3, p); },
  moon(c, R) { shape(c, ramp(c, '#7d5a3e', -10, 7), c => c.roundRect(-26, -7, 52, 13, 4)); for (const s of [-1, 1]) stroke(c, '#8a6547', 5, c => { c.moveTo(s * 20, -5); c.quadraticCurveTo(s * 34, -26, s * 27, -44); }); const g = c.createRadialGradient(-12, -86, 4, 0, -72, 42); g.addColorStop(0, '#cfd2d6'); g.addColorStop(.6, '#a4a8b2'); g.addColorStop(1, '#686d80'); shape(c, g, oval(0, -72, 38, 38)); for (const [x, y, r] of [[-14, -86, 8], [12, -92, 5], [16, -66, 9], [-8, -56, 6], [-24, -68, 4], [2, -76, 4], [24, -84, 3], [8, -46, 4]]) { shape(c, 'rgba(70,75,100,.3)', oval(x, y, r, r * .92)); stroke(c, 'rgba(255,255,255,.35)', 1, c => c.arc(x, y, r, .4, 2.4)); } },
});
// The part of a light that changes with its switch
const GLOW = {
  lamp(c, t, on) { if (!on) return; const g = c.createLinearGradient(0, -138, 0, -90); g.addColorStop(0, 'rgba(255,214,130,.75)'); g.addColorStop(1, 'rgba(255,248,214,.95)'); shape(c, g, SHADE); const d = c.createLinearGradient(0, -94, 0, 4); d.addColorStop(0, 'rgba(255,232,160,.42)'); d.addColorStop(1, 'rgba(255,232,160,0)'); shape(c, d, poly(-31, -94, 31, -94, 54, 4, -54, 4)); },
  fairy(c, t, on) { if (on) BULBS.forEach(([x, y, q], i) => { const v = .65 + .35 * Math.sin(t * 2.2 + i * 2.1); shape(c, alpha(q, .28 * v), oval(x, y + 5, 11, 12)); shape(c, light(q, .25 + .3 * v), oval(x, y + 5, 4.2, 5.6)); shape(c, 'rgba(255,255,255,.85)', oval(x - 1, y + 3.6, 1.5, 2)); }); },
  lava(c, t, on) {
    c.save(); c.beginPath(); GLASS(c); c.clip(); if (on) { const g = c.createLinearGradient(0, -112, 0, -26); g.addColorStop(0, '#b0327a'); g.addColorStop(1, '#ff9a4c'); shape(c, g, GLASS); }
    const q = on ? '#ffe06a' : '#8a5570', s = on ? t : 0; shape(c, q, oval(0, -27, 17, 7)); for (let i = 0; i < 4; i++) { const y = -66 + Math.sin(s * .32 + i * 1.9) * 34, r = 6.5 - i * .8 + Math.sin(s * .7 + i) * .8; shape(c, q, oval(Math.sin(s * .4 + i * 2) * 5, y, r, r * (1.15 + .2 * Math.sin(s * .5 + i)))); } c.restore();
    stroke(c, 'rgba(255,255,255,.5)', 2, c => { c.moveTo(-6, -106); c.lineTo(-14, -50); });
  },
  neon(c, t, on) { if (on) for (const [p, q] of [[NEON[0], '#ff5fc0'], [NEON[1], '#5cf0ff']]) for (const [w, col] of [[11, alpha(q, .2)], [6, alpha(q, .4)], [3, light(q, .35)], [1.2, '#ffffff']]) stroke(c, col, w, p); },
  moon(c, t, on) { if (!on) return; const g = c.createRadialGradient(-8, -80, 4, 0, -72, 39); g.addColorStop(0, 'rgba(255,253,235,.92)'); g.addColorStop(.7, 'rgba(255,246,208,.72)'); g.addColorStop(1, 'rgba(250,232,180,.6)'); shape(c, g, oval(0, -72, 38, 38)); },
  light(c, t, on) { if (!on) shape(c, 'rgba(38,40,62,.78)', c => c.rect(-11, -126, 22, 22)); },
  lantern(c, t, on) { if (!on) shape(c, 'rgba(38,40,52,.78)', c => c.roundRect(-12, -76, 24, 21, 4)); },
};
/* The wizard castle: towers on a cliff, a great hall and a bridge. Its windows light up, and a little magic drifts around it. */
Object.assign(MORE_DECOR, { castle: { name: 'Wizard castle', cost: 1100, joy: 24, lvl: 9, light: 1, big: 1.5, tip: SWITCH } });
LIT.castle = [[-14, -86, 46, '#ffd27a'], [-34, -34, 44, '#ffc66b'], [42, -44, 44, '#ffd27a']];
// x, width, top of the wall, foot of the wall, height of the roof
const TOWERS = [[-14, 19, -100, -24, 40], [-2, 8, -92, -56, 24], [36, 15, -78, -24, 32], [-46, 14, -72, -24, 30], [14, 12, -64, -22, 26], [60, 13, -52, -14, 26], [-68, 15, -44, -8, 26], [46, 8, -70, -46, 18]];
const PANES = [...TOWERS.flatMap(([x, w, top, foot]) => Array.from({ length: Math.max(1, Math.floor((foot - top - 8) / 17)) }, (_, i) => [x + (w > 12 ? (i % 2 ? 2.6 : -2.6) : 0), top + 9 + i * 17, 2.7, 6])).filter(([x, y]) => x < -58 || x > -4 || y < -69), ...[0, 1, 2, 3, 4].map(i => [-49 + i * 9.4, -34, 4.6, 15]), ...[0, 1, 2].map(i => [27 + i * 10, -28, 3, 6])];
const pane = ([x, y, w, h]) => c => { c.moveTo(x - w / 2, y + h); c.lineTo(x - w / 2, y + w * .4); c.quadraticCurveTo(x - w / 2, y - w * .1, x, y - w * .6); c.quadraticCurveTo(x + w / 2, y - w * .1, x + w / 2, y + w * .4); c.lineTo(x + w / 2, y + h); c.closePath(); };
PAINT.castle = (c, R) => {
  const st = '#b3a188', slate = '#4c5a78', line = 'rgba(50,38,48,.6)', bricks = (x, y, w, h) => { for (let i = 0; i < w * h / 26; i++) shape(c, R() < .5 ? 'rgba(60,45,45,.2)' : 'rgba(255,245,225,.24)', c => c.rect(x + R() * (w - 3), y + R() * (h - 1.6), 2 + R() * 2, 1.3)); };
  const crenels = (x0, x1, y) => { for (let x = x0; x < x1 - 1; x += 4.4) shape(c, light(st, .14), c => c.rect(x, y - 3, 2.6, 3.4)); };
  const cone = (x, w, y, h) => { const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, dark(slate, .15)); g.addColorStop(.32, light(slate, .42)); g.addColorStop(.6, slate); g.addColorStop(1, dark(slate, .5)); const p = c => { c.moveTo(x - w * .72, y); c.quadraticCurveTo(x - w * .2, y - h * .42, x, y - h); c.quadraticCurveTo(x + w * .2, y - h * .42, x + w * .72, y); c.quadraticCurveTo(x, y + 3, x - w * .72, y); }; shape(c, g, p); for (let k = 1; k < 5; k++) stroke(c, 'rgba(20,22,45,.28)', .7, c => { const s = w * .72 * Math.pow(1 - k / 5, 1.35); c.moveTo(x - s, y - h * k / 5.4); c.quadraticCurveTo(x, y - h * k / 5.4 + 2, x + s, y - h * k / 5.4); }); stroke(c, line, .9, p); stroke(c, '#d9b45c', 1, c => { c.moveTo(x, y - h); c.lineTo(x, y - h - 5); }); };
  const tower = ([x, w, top, foot, h]) => { tube(c, x, w, top, foot, st); bricks(x - w / 2, top, w, foot - top); stroke(c, line, .9, c => c.rect(x - w / 2, top, w, foot - top)); tube(c, x, w * 1.14, top - 2, top + 4, light(st, .12), w * 1.3); cone(x, w, top - 1, h); };
  for (const i of [0, 1, 2, 3, 7]) tower(TOWERS[i]);
  // Castle wall between the towers
  shape(c, ramp(c, st, -36, -10), c => c.rect(20, -36, 42, 28)); bricks(20, -36, 42, 28); crenels(20, 62, -36); stroke(c, line, .8, c => c.rect(20, -36, 42, 28));
  // Great hall: tall windows, buttresses and a steep roof
  shape(c, ramp(c, st, -42, -8), c => c.rect(-55, -42, 48, 34)); bricks(-55, -42, 48, 34); const roof = poly(-58, -41, -51, -61, -11, -61, -4, -41); shape(c, ramp(c, slate, -62, -40), roof); for (let k = 1; k < 5; k++) stroke(c, 'rgba(20,22,45,.28)', .7, c => { c.moveTo(-57 + k * 1.5, -41 - k * 4); c.lineTo(-5 - k * 1.5, -41 - k * 4); }); stroke(c, line, .9, roof); for (let i = 0; i < 6; i++) { const x = -53.7 + i * 9.4; shape(c, light(st, .2), poly(x - 1.3, -8, x - 1.1, -40, x + 1.1, -40, x + 1.3, -8)); shape(c, light(slate, .25), poly(x - 1.4, -61, x, -67, x + 1.4, -61)); }
  tower(TOWERS[4]); tower(TOWERS[5]);
  // Bridge to the far rocks
  const span = c => { c.moveTo(64, -21); c.lineTo(100, -19); c.lineTo(100, 7); for (let i = 0; i < 3; i++) { const x = 98 - i * 11.4; c.lineTo(x, 7); c.lineTo(x, -7); c.bezierCurveTo(x - 1, -15, x - 8, -15, x - 9, -7); c.lineTo(x - 9, 7); } c.lineTo(64, 7); c.closePath(); }; shape(c, ramp(c, st, -21, 8), span); stroke(c, line, .8, span); crenels(66, 99, -19.6);
  // Cliff
  rockTexture(c, -4, 9, 176, 30, '#77747c', R, c => { for (const [x, y] of [[-92, 9], [-86, -4], [-77, -9], [-60, -8], [-50, -11], [-28, -8], [-8, -12], [12, -9], [30, -12], [52, -10], [68, -9], [73, 0], [80, 9]]) c.lineTo(x, y); c.closePath(); }, 1.2); tower(TOWERS[6]); boulder(c, -74, 10, 40, 19, '#7f7b80', R); boulder(c, 99, 10, 26, 15, '#7f7b80', R); boulder(c, 2, 11, 44, 13, '#85818a', R);
  shape(c, '#54392c', pane([20.5, -19, 7, 10])); stroke(c, light(st, .25), 1.2, pane([20.5, -19, 7, 10])); for (const p of PANES) { shape(c, '#39405c', pane(p)); stroke(c, 'rgba(255,240,215,.45)', .6, pane(p)); }
  for (let i = 0; i < 60; i++) shape(c, pick3(R, '#6f9a48', '#8db255', '#4f7f45'), oval(-84 + R() * 154, -7 + R() * 9, 1.2 + R() * 2.6, 1 + R() * 1.3));
};
GLOW.castle = (c, t, on) => {
  if (!on) return; PANES.forEach((p, i) => { const v = .85 + .15 * Math.sin(t * 2.6 + i * 1.7); shape(c, alpha('#ffb648', .25 * v), oval(p[0], p[1] + p[3] * .5, p[2] * 1.5, p[3] * .95)); shape(c, alpha('#ffdf8a', v), pane(p)); });
  for (let i = 0; i < 9; i++) { const a = t * .22 + i * TAU / 9, v = .5 + .5 * Math.sin(t * 2 + i * 2.3); shape(c, alpha(['#fff3b0', '#bfe4ff', '#e4c8ff'][i % 3], v), star(-6 + Math.cos(a) * 70, -88 + Math.sin(a) * 26 + Math.sin(t + i) * 5, 1.6 + v * 2.4, .3)); }
};
let flicked = false;
function flick(d) { d.off = !d.off; beep(d.off ? [330, 247] : [494, 740], 'sine'); if (!d.off) burst('star', d.x * W, floorY() + d.y * H - 90 * unit(), 5); if (!flicked) { flicked = true; say(`${DECOR[d.kind].name} ${d.off ? 'off' : 'on'}. Press and hold it if you want to sell it.`); } save(); }
