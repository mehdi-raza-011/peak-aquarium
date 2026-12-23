'use strict';
/* Mid Aquarium: an original fish tank game. All art is drawn in code, all sound is synthesized. */

const SPECIES = {
  blandfin: { name: 'Blandfin', cost: 20, sell: 48, grow: 60, lvl: 1, body: '#d9b48a', fin: '#a9774f', note: 'Beige. Reliable. Beige.' },
  shrug: { name: 'Shrugtail', cost: 45, sell: 105, grow: 110, lvl: 2, body: '#7fa8a0', fin: '#e0a02f', note: 'Big fins, no strong opinions.' },
  loaf: { name: 'Loaf Puffer', cost: 90, sell: 205, grow: 170, lvl: 3, body: '#c98442', fin: '#7d4a26', note: 'Shaped like bread. Not bread.' },
  noodle: { name: 'Desk Noodle', cost: 160, sell: 370, grow: 240, lvl: 4, body: '#b8492f', fin: '#f3e6cf', note: 'An eel with a nine-to-five.' },
  lamp: { name: 'Lampling', cost: 280, sell: 650, grow: 330, lvl: 6, body: '#4a3b66', fin: '#f2c14e', note: 'Leaves the light on.' },
  jelly: { name: 'Mehlly', cost: 450, sell: 1080, grow: 450, lvl: 8, body: '#d98fa0', fin: '#f3e6cf', note: 'A jelly who has seen better.' },
};
const DECOR = {
  fern: { name: 'Office fern', cost: 30, joy: 2 },
  mug: { name: 'Sunken mug', cost: 75, joy: 4 },
  cone: { name: 'Traffic cone', cost: 140, joy: 6 },
  sofa: { name: 'Curbside sofa', cost: 320, joy: 10 },
  trophy: { name: '4th place trophy', cost: 700, joy: 16 },
};
// A trick is practised by repeating a sequence of signals. Levels run 0 to 3.
const TRICKS = { flip: 'Slow flip', twirl: 'Desk-chair twirl', leap: 'Big leap', ring: 'Bubble ring' };
const SIGNALS = [['ArrowLeft', '\u2190', 'Left'], ['ArrowUp', '\u2191', 'Up'], ['ArrowDown', '\u2193', 'Down'], ['ArrowRight', '\u2192', 'Right']];
const PATTERNS = { spots: 1.4, stripes: 1.6, stars: 2.2 };
const QUESTS = {
  feed: ['Serve snacks', 10, 30], scrub: ['Scrub algae spots', 4, 35], pop: ['Pop coin bubbles', 6, 30],
  train: ['Finish a trick practice', 2, 45], sell: ['Sell fish', 2, 40], show: ['Put on a show', 1, 40], box: ['Empty the lunchbox', 1, 25],
};
const RANKS = ['Mid', 'Decent', 'Solid', 'Peak'];
const NAMES = 'Gary Doug Pam Lint Beans Kevin Tuesday Crouton Linda Stapler Moth Pickle Todd Gravel Brenda Soup'.split(' ');
const KEY = 'mid-aquarium-v1';

const $ = s => document.querySelector(s);
const cv = $('#tank'), g = cv.getContext('2d'), panel = $('#panel');
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];

let S, W = 1, H = 1, tool = 'hand', view = null, selected = null, check = null, practice = null;
let pellets = [], bubbles = [], drag = null, pointer = null, clock = 0;

/* ---------- state ---------- */
function newFish(kind, growth = 0) {
  return { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), kind, name: pick(NAMES),
    growth, food: 0.7, rank: 0, rest: 0, tricks: {}, tired: 0, date: 0, look: null, coin: rnd(10, 25),
    x: rnd(.2, .8), y: rnd(.2, .65), tx: .5, ty: .5, dir: 1, wait: 0 };
}
function fresh() {
  return { coins: 60, xp: 0, level: 1, mute: false, at: Date.now(),
    fish: [newFish('blandfin', .5), newFish('blandfin')],
    decor: [{ kind: 'fern', x: .16 }], algae: [], nextAlgae: 12, box: 10, stage: 0, day: '', streak: 0, quests: [] };
}
function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d && Array.isArray(d.fish)) {
      d.fish = d.fish.filter(f => SPECIES[f.kind]);
      d.decor = d.decor.filter(o => DECOR[o.kind]);
      d.fish.forEach(f => { f.tricks = f.tricks || {}; f.tired = f.tired || 0; f.date = f.date || 0; f.look = f.look || null; delete f.act; });
      return { ...fresh(), ...d };
    }
  } catch (e) { /* unreadable save: start over */ }
  return fresh();
}
function save() {
  S.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ }
}

const clean = () => clamp(1 - S.algae.reduce((t, a) => t + a.a, 0) / 14, 0, 1);
const joy = () => S.decor.reduce((t, d) => t + DECOR[d.kind].joy, 0);
const mood = f => clamp(f.food * .6 + clean() * .4 + Math.min(joy(), 40) / 200, 0, 1);
const moodWord = f => { const m = mood(f); return m > .75 ? 'Content' : m > .45 ? 'Fine, I guess' : 'Sulking'; };
const price = f => Math.round(SPECIES[f.kind].sell * (.25 + .75 * f.growth) * (1 + f.rank * .35) * (f.look && PATTERNS[f.look.pat] || 1) * (1 + skill(f) * .04));
const skill = f => Object.values(f.tricks).reduce((a, b) => a + b, 0);
const boxMax = () => 30 + S.level * 10;
const need = () => 40 + S.level * 35;

function addXp(n) {
  S.xp += n;
  while (S.xp >= need()) {
    S.xp -= need(); S.level++; S.coins += 15 * S.level;
    const s = Object.values(SPECIES).find(s => s.lvl === S.level);
    say(`Level ${S.level}! Bonus ${15 * S.level} coins.${s ? ` ${s.name} is now in the shop.` : ''}`);
    beep([392, 494, 587]);
    if (view === 'fish') show('fish');
  }
}
function addAlgae() {
  if (S.algae.length < 28) S.algae.push({ x: rnd(.04, .96), y: rnd(.06, .84), r: rnd(.05, .1), a: .25, s: Math.random() * 9 });
}
// Fish never die. Hungry fish sulk and stop growing.
function live(dt) {
  S.box = Math.min(boxMax(), S.box + dt / 10); S.stage = Math.max(0, S.stage - dt);
  for (const f of S.fish) {
    f.food = Math.max(0, f.food - dt / 200);
    for (const k of ['rest', 'tired', 'date']) f[k] = Math.max(0, f[k] - dt);
    if (f.food > .15) f.growth = Math.min(1, f.growth + dt / SPECIES[f.kind].grow * (.4 + .6 * mood(f)));
  }
  for (const a of S.algae) a.a = Math.min(1, a.a + dt / 90);
  S.nextAlgae -= dt;
  if (S.nextAlgae <= 0) { addAlgae(); S.nextAlgae = rnd(14, 26); }
}

/* ---------- sound and messages ---------- */
let audio;
function beep(notes, type = 'triangle') {
  if (S.mute) return;
  try {
    audio = audio || new AudioContext();
    notes.forEach((n, i) => {
      const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + i * .08;
      o.type = type; o.frequency.value = n;
      v.gain.setValueAtTime(.07, t); v.gain.exponentialRampToValueAtTime(.001, t + .16);
      o.connect(v).connect(audio.destination); o.start(t); o.stop(t + .17);
    });
  } catch (e) { /* no audio available */ }
}
let toastTimer;
function say(t) {
  const e = $('#toast'); e.textContent = t; e.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 3200);
}

/* ---------- drawing ---------- */
function shape(c, fill, path) { c.fillStyle = fill; c.beginPath(); path(c); c.fill(); }
const oval = (x, y, rx, ry) => c => c.ellipse(x, y, rx, ry, 0, 0, 7);
const poly = (...p) => c => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };

function mix(a, b, t) {
  const v = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = v(a), y = v(b);
  return '#' + x.map((n, i) => Math.round(n + (y[i] - n) * t).toString(16).padStart(2, '0')).join('');
}
const light = (h, t) => mix(h, '#ffffff', t), dark = (h, t) => mix(h, '#2b2333', t);

// Half-lidded eye: the house style.
function eye(c, x, y, r, lid, sad) {
  r *= 1.25;
  shape(c, '#ffffff', oval(x, y, r, r));
  shape(c, '#2b2333', oval(x + r * .25, y + r * .18, r * .58, r * .58));
  shape(c, '#ffffff', oval(x + r * .45, y + r * .02, r * .2, r * .2));
  c.fillStyle = lid; c.beginPath(); c.arc(x, y, r * 1.1, Math.PI, 0); c.lineTo(x + r * 1.1, y + (sad ? r * .3 : -r * .2)); c.closePath(); c.fill();
}
function mouth(c, x, y, w, sad) {
  c.strokeStyle = '#2b2333'; c.lineWidth = 2.4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y + (sad ? -4 : 5), x + w, y); c.stroke();
}
function star(c, x, y, r) { c.moveTo(x, y - r); for (let i = 1; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? r * .45 : r; c.lineTo(x + Math.sin(a) * q, y - Math.cos(a) * q); } c.closePath(); }
// Glossy body: gradient, inherited pattern, then a highlight, all clipped to the outline.
function bodyFill(c, color, look, top, bottom, path) {
  const h = bottom - top, gr = c.createLinearGradient(0, top, 0, bottom);
  gr.addColorStop(0, light(color, .4)); gr.addColorStop(.5, color); gr.addColorStop(1, dark(color, .22));
  shape(c, gr, path);
  c.save(); c.beginPath(); path(c); c.clip();
  if (look && look.pat) {
    c.fillStyle = look.ink; c.globalAlpha = .85;
    for (let i = 0; i < 9; i++) {
      const x = -34 + i * 9, y = top + h * [.3, .68, .45][i % 3];
      c.beginPath();
      if (look.pat === 'spots') c.ellipse(x, y, 4.5, 4.5, 0, 0, 7);
      else if (look.pat === 'stripes') { if (i % 2) continue; c.rect(x - 3, top, 6, h); }
      else star(c, x, y, 6);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  shape(c, 'rgba(255,255,255,.38)', oval(-6, top + h * .16, 24, h * .09));
  c.restore();
}
// Draws a fish about 100 units long, facing right, centred on 0,0.
function drawFish(c, kind, t, sad, look) {
  const b = look ? look.body : SPECIES[kind].body, f = look ? look.fin : SPECIES[kind].fin, w = Math.sin(t * 6) * 7;
  const lid = dark(b, .3), body = (top, bottom, path) => bodyFill(c, b, look, top, bottom, path);
  if (kind === 'blandfin') {
    shape(c, f, c => { c.moveTo(-28, 0); c.quadraticCurveTo(-50, -30 + w, -58, -18 + w); c.quadraticCurveTo(-46, 0 + w, -58, 18 + w); c.quadraticCurveTo(-50, 30 + w, -28, 0); });
    shape(c, f, c => { c.moveTo(-18, -18); c.quadraticCurveTo(-4, -42, 14, -18); });
    body(-25, 25, c => c.roundRect(-38, -25, 80, 50, 25));
    shape(c, dark(f, .12), oval(-10, 9 + w / 6, 11, 6));
    eye(c, 20, -5, 8, lid, sad); mouth(c, 31, 11, 5, sad);
  } else if (kind === 'shrug') {
    shape(c, f, c => { c.moveTo(-18, 0); c.quadraticCurveTo(-40, -50 + w, -62, -30 + w); c.quadraticCurveTo(-44, 0, -62, 30 + w); c.quadraticCurveTo(-40, 50 + w, -18, 0); });
    shape(c, f, c => { c.moveTo(8, -18); c.quadraticCurveTo(-2, -52 - w, -18, -40 - w); c.lineTo(-18, -12); });
    shape(c, f, c => { c.moveTo(8, 18); c.quadraticCurveTo(-2, 52 + w, -18, 40 + w); c.lineTo(-18, 12); });
    body(-27, 27, c => { c.moveTo(44, 2); c.quadraticCurveTo(26, -28, 4, -27); c.quadraticCurveTo(-24, -24, -28, 0); c.quadraticCurveTo(-24, 24, 4, 27); c.quadraticCurveTo(26, 28, 44, 2); });
    eye(c, 17, -5, 8, lid, sad); mouth(c, 28, 10, 4, sad);
  } else if (kind === 'loaf') {
    shape(c, f, c => { c.moveTo(-32, 4); c.quadraticCurveTo(-52, -22 + w, -58, -8 + w); c.quadraticCurveTo(-50, 4 + w, -58, 18 + w); c.quadraticCurveTo(-50, 28 + w, -32, 4); });
    body(-34, 30, c => { c.roundRect(-38, -20, 78, 50, 18); c.roundRect(-42, -34, 86, 32, 16); });
    c.strokeStyle = light(b, .55); c.lineWidth = 5; c.lineCap = 'round';
    for (const x of [-22, -4, 14]) { c.beginPath(); c.moveTo(x, -27); c.lineTo(x + 7, -15); c.stroke(); }
    shape(c, f, oval(-8, 14, 11, 5 + Math.abs(w) / 2));
    eye(c, 23, 0, 8, lid, sad); mouth(c, 30, 17, 5, sad);
  } else if (kind === 'noodle') {
    c.lineCap = 'round'; c.lineJoin = 'round';
    const wave = o => { c.beginPath(); for (let x = -56; x <= 34; x += 5) c.lineTo(x, o + Math.sin(x / 13 - t * 5) * 9 * (34 - x) / 90); c.stroke(); };
    c.strokeStyle = dark(b, .2); c.lineWidth = 23; wave(1); c.strokeStyle = b; c.lineWidth = 19; wave(-1);
    c.strokeStyle = look && look.pat ? look.ink : f; c.lineWidth = look && look.pat ? 7 : 3; c.setLineDash(look && look.pat === 'stripes' ? [5, 11] : look && look.pat ? [.1, 12] : [7, 9]); wave(0); c.setLineDash([]);
    body(-16, 16, oval(36, 0, 20, 16));
    shape(c, f, poly(20, 12, 29, 12, 27, 31, 24, 35, 20, 30)); // necktie
    eye(c, 40, -5, 6.5, lid, sad); mouth(c, 46, 7, 3, sad);
  } else if (kind === 'lamp') {
    const gl = c.createRadialGradient(50, -30, 2, 50, -30, 44);
    gl.addColorStop(0, 'rgba(255,220,110,.85)'); gl.addColorStop(1, 'rgba(255,220,110,0)');
    shape(c, gl, oval(50, -30, 44, 44));
    c.strokeStyle = b; c.lineWidth = 4; c.beginPath(); c.moveTo(6, -24); c.quadraticCurveTo(24, -58, 50, -40); c.stroke();
    shape(c, f, poly(43, -42, 57, -42, 64, -26, 36, -26));
    const fin = light(b, .3);
    shape(c, fin, c => { c.moveTo(-28, 0); c.quadraticCurveTo(-50, -32 + w, -58, -20 + w); c.quadraticCurveTo(-46, 2 + w, -58, 22 + w); c.quadraticCurveTo(-50, 32 + w, -28, 0); });
    body(-30, 30, c => { c.moveTo(-36, 0); c.bezierCurveTo(-24, -38, 24, -38, 40, -6); c.quadraticCurveTo(46, 10, 34, 18); c.quadraticCurveTo(0, 42, -36, 0); });
    shape(c, fin, oval(-10, 10 + w / 6, 11, 6));
    eye(c, 17, -6, 9, fin, sad); mouth(c, 28, 13, 7, sad);
  } else {
    c.strokeStyle = light(b, .2); c.lineWidth = 6; c.lineCap = 'round';
    for (let i = -2; i <= 2; i++) { c.beginPath(); for (let y = 0; y <= 40; y += 5) c.lineTo(i * 12 + Math.sin(y / 9 + t * 3 + i) * 4, y); c.stroke(); }
    const p = Math.sin(t * 3) * 3;
    body(-40, 14, c => { c.moveTo(-36 - p, 6); c.bezierCurveTo(-36, -56 + p, 36, -56 + p, 36 + p, 6); c.quadraticCurveTo(0, 18, -36 - p, 6); });
    eye(c, 0, -8, 7, lid, sad); eye(c, 20, -8, 7, lid, sad); mouth(c, 11, 6, 4, sad);
  }
}
// The lost lunchbox slowly fills with coins.
function drawBox(c, full) {
  if (full > .15) for (let i = 0; i < Math.ceil(full * 7); i++) shape(c, i % 2 ? '#ffd35c' : '#e9a92c', oval(-27 + i * 9, -44 - (i % 3) * 5, 8, 8));
  c.strokeStyle = '#2b2333'; c.lineWidth = 5; c.beginPath(); c.arc(0, -78, 13, Math.PI, 0); c.stroke();
  c.save(); c.translate(0, full > .15 ? -20 : 0); shape(c, '#ff8f6b', c => c.roundRect(-40, -78 + 20, 80, 20, [14, 14, 3, 3])); c.restore();
  shape(c, '#f0633f', c => c.roundRect(-40, -40, 80, 40, 6));
  shape(c, '#fff4dc', c => c.roundRect(-24, -30, 48, 18, 4));
  c.fillStyle = '#2b2333'; c.font = '700 12px Georgia'; c.textAlign = 'center'; c.fillText('LUNCH', 0, -17);
}
// Decor stands on 0,0 and rises to about -90.
function drawDecor(c, kind, t) {
  if (kind === 'fern') {
    c.strokeStyle = '#6f8f3f'; c.lineWidth = 7; c.lineCap = 'round';
    for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(i * 5, -66, i * 14 + Math.sin(t + i) * 4, -88 + Math.abs(i) * 11); c.stroke(); }
    shape(c, '#b8492f', poly(-22, -28, 22, -28, 16, 0, -16, 0));
  } else if (kind === 'mug') {
    c.strokeStyle = '#f3e6cf'; c.lineWidth = 9; c.beginPath(); c.arc(30, -32, 15, -1.6, 1.6); c.stroke();
    shape(c, '#f3e6cf', c => c.roundRect(-32, -64, 62, 64, 7)); shape(c, '#4d3326', oval(-1, -62, 28, 6));
    c.fillStyle = '#b8492f'; c.font = '700 20px Georgia'; c.textAlign = 'center'; c.fillText('MID', -1, -24);
  } else if (kind === 'cone') {
    shape(c, '#d9682b', poly(-7, -80, 7, -80, 25, -8, -25, -8)); shape(c, '#f3e6cf', poly(-13, -56, 13, -56, 18, -36, -18, -36));
    shape(c, '#a84a1c', c => c.roundRect(-36, -10, 72, 10, 3));
  } else if (kind === 'sofa') {
    shape(c, '#6e4a63', c => c.roundRect(-62, -66, 124, 56, 12)); shape(c, '#8b6180', c => c.roundRect(-46, -36, 92, 22, 6));
    shape(c, '#5a3a51', c => { c.roundRect(-74, -46, 28, 42, 10); c.roundRect(46, -46, 28, 42, 10); });
    shape(c, '#e0a02f', poly(-34, -54, -10, -58, -8, -36, -32, -34));
  } else {
    c.strokeStyle = '#a9815a'; c.lineWidth = 6; c.beginPath(); c.arc(0, -66, 27, .1, 3.04); c.stroke();
    shape(c, '#c59a6c', c => { c.moveTo(-22, -88); c.lineTo(22, -88); c.quadraticCurveTo(20, -42, 0, -40); c.quadraticCurveTo(-20, -42, -22, -88); });
    shape(c, '#a9815a', poly(-4, -44, 4, -44, 7, -18, -7, -18)); shape(c, '#2b2333', c => c.rect(-24, -20, 48, 20));
    c.fillStyle = '#2b2333'; c.font = '700 24px Georgia'; c.textAlign = 'center'; c.fillText('4', 0, -61);
  }
}
const unit = () => clamp(Math.min(W, H * 1.6) / 900, .5, 1.3);
const size = f => unit() * (.5 + .7 * f.growth);
const floorY = () => H * .9;

function draw() {
  const u = unit(), c = clean();
  const sky = g.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#8fe9dc'); sky.addColorStop(.5, '#35bdc4'); sky.addColorStop(1, '#1b83a6');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  // Slow light beams, far dunes and swaying weeds
  for (let i = 0; i < 5; i++) {
    const x = W * (.05 + i * .22) + Math.sin(clock * .25 + i * 2) * W * .03;
    const beam = g.createLinearGradient(0, 0, 0, H * .85); beam.addColorStop(0, 'rgba(255,255,230,.26)'); beam.addColorStop(1, 'rgba(255,255,230,0)');
    shape(g, beam, poly(x, 0, x + W * .07, 0, x + W * .2, H * .85, x + W * .03, H * .85));
  }
  shape(g, 'rgba(20,110,150,.35)', q => { q.moveTo(0, H); q.lineTo(0, H * .7); q.quadraticCurveTo(W * .2, H * .55, W * .42, H * .74); q.quadraticCurveTo(W * .7, H * .6, W, H * .76); q.lineTo(W, H); });
  g.lineCap = 'round';
  for (let i = 0; i < 12; i++) {
    const x = W * (.03 + (i * .6180339 % 1) * .94), h = H * (.13 + (i * .37 % 1) * .17), sw = Math.sin(clock * .9 + i) * 14 * u;
    g.strokeStyle = i % 3 ? 'rgba(32,140,120,.55)' : 'rgba(235,110,120,.45)'; g.lineWidth = 11 * u;
    g.beginPath(); g.moveTo(x, H * .9); g.bezierCurveTo(x - 14 * u, H * .9 - h * .4, x + 14 * u + sw / 2, H * .9 - h * .7, x + sw, H * .9 - h); g.stroke();
  }
  // Pebble floor
  shape(g, '#f0cd92', q => { q.moveTo(0, H); q.lineTo(0, H * .88); q.quadraticCurveTo(W * .3, H * .84, W * .55, H * .88); q.quadraticCurveTo(W * .8, H * .91, W, H * .86); q.lineTo(W, H); });
  for (let i = 0; i < 70; i++) shape(g, ['#ff9d7a', '#fff0cf', '#7fcfc4', '#dba964'][i % 4], oval(W * ((i * .6180339) % 1), H * (.915 + (i * .37 % 1) * .08), 8 * u, 5 * u));

  g.save(); g.translate(W * .5, floorY() + 14 * u); g.scale(u, u); drawBox(g, S.box / boxMax()); g.restore();
  for (const d of S.decor) { g.save(); g.translate(d.x * W, floorY() + 8 * u); g.scale(u * 1.35, u * 1.35); drawDecor(g, d.kind, clock); g.restore(); }
  for (const p of pellets) shape(g, '#e0a02f', oval(p.x * W, p.y * H, 4.5 * u, 4 * u));
  for (const f of S.fish) {
    const s = size(f), sad = mood(f) < .45;
    g.save(); g.translate(f.x * W, f.y * H + Math.sin(clock * 2 + f.x * 9) * 3);
    if (selected === f.id) { g.strokeStyle = '#f3e6cf'; g.lineWidth = 2; g.setLineDash([6, 6]); g.beginPath(); g.ellipse(0, 0, 72 * s, 56 * s, 0, 0, 7); g.stroke(); g.setLineDash([]); }
    if (f.food < .3) { g.fillStyle = '#f3e6cf'; g.font = `700 ${15 * u}px "Trebuchet MS"`; g.textAlign = 'center'; g.fillText('hungry', 0, -54 * s); }
    if (f.act) {
      const q = clamp(f.act.t / 1.3, 0, 1), e = q * q * (3 - 2 * q);
      if (f.act.kind === 'flip') g.rotate(e * Math.PI * 2 * Math.sign(f.dir || 1));
      if (f.act.kind === 'twirl') g.scale(Math.cos(e * Math.PI * 4), 1);
      if (f.act.kind === 'leap') { g.translate(0, -Math.sin(q * Math.PI) * H * .22); g.rotate((q - .5) * 1.2 * Math.sign(f.dir || 1)); }
    }
    g.scale(s * f.dir, s); drawFish(g, f.kind, clock + f.y * 5, sad, f.look); g.restore();
  }
  for (const b of bubbles) {
    const x = b.x * W, y = b.y * H, r = b.r * u;
    g.strokeStyle = 'rgba(243,230,207,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
    if (b.coins) { shape(g, '#e0a02f', oval(x, y, r * .62, r * .62)); g.fillStyle = '#2b2333'; g.font = `700 ${r * .8}px Georgia`; g.textAlign = 'center'; g.fillText(b.coins, x, y + r * .28); }
  }
  g.fillStyle = `rgba(92,104,40,${(1 - c) * .45})`; g.fillRect(0, 0, W, H);
  for (const a of S.algae) {
    g.globalAlpha = a.a * .75;
    for (let i = 0; i < 5; i++) shape(g, i % 2 ? '#75853a' : '#5c6b2c', oval(a.x * W + Math.cos(a.s + i * 1.3) * a.r * H * .5, a.y * H + Math.sin(a.s + i * 1.3) * a.r * H * .5, a.r * H * .55, a.r * H * .45));
    g.globalAlpha = 1;
  }
  if (tool === 'scrub' && pointer) {
    g.save(); g.translate(pointer.x * W, pointer.y * H);
    shape(g, '#e0a02f', q => q.roundRect(-32, -20, 64, 26, 5)); shape(g, '#35756f', q => q.roundRect(-32, 4, 64, 14, 4)); g.restore();
  }
}

/* ---------- simulation ---------- */
function step(dt) {
  clock += dt; live(dt);
  for (const p of pellets) { p.y = Math.min(.92, p.y + dt * .07); p.age += dt; }
  for (const p of pellets) if (p.age > 24) { p.gone = true; addAlgae(); } // leftovers rot
  for (const f of S.fish) {
    if (f.act && (f.act.t += dt) > 1.3) delete f.act;
    let target = null, best = 9;
    if (f.food < .95) for (const p of pellets) { const d = Math.hypot(p.x - f.x, p.y - f.y); if (!p.gone && d < best) { best = d; target = p; } }
    if (target) { f.tx = target.x; f.ty = target.y; f.wait = 0; }
    else if ((f.wait -= dt) <= 0) { f.tx = rnd(.07, .93); f.ty = rnd(.12, .8); f.wait = rnd(4, 9); }
    const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
    if (d > .01) {
      const v = Math.min(d, (target ? .24 : .05 + .04 * mood(f)) * dt);
      f.x += dx / d * v; f.y += dy / d * v;
      if (Math.abs(dx) > .01) f.dir = clamp(f.dir + Math.sign(dx) * dt * 5, -1, 1);
    } else if (Math.abs(f.dir) < 1) f.dir = f.dir < 0 ? -1 : 1;
    if (target && best < .035) { target.gone = true; f.food = Math.min(1, f.food + .22); addXp(1); did('feed'); beep([220], 'sine'); }
    if (f.growth >= .4 && mood(f) > .45 && (f.coin -= dt) <= 0) {
      f.coin = rnd(18, 34);
      bubbles.push({ x: f.x, y: f.y, r: 17, coins: Math.max(1, Math.round(SPECIES[f.kind].sell * .04 * (1 + f.rank * .5))) });
    }
  }
  pellets = pellets.filter(p => !p.gone);
  if (Math.random() < dt * .8) bubbles.push({ x: .9, y: .9, r: rnd(3, 7), coins: 0 });
  for (const b of bubbles) { b.y -= dt * (b.coins ? .035 : .12); if (b.coins) b.y = Math.max(.06, b.y); b.x += Math.sin(clock * 2 + b.r) * dt * .006; b.age = (b.age || 0) + dt; }
  bubbles = bubbles.filter(b => b.y > -.05 && b.age < 60);
  // Never leave the player stuck with nothing.
  if (!S.fish.length && S.coins < SPECIES.blandfin.cost) { S.fish.push(newFish('blandfin')); say('A Blandfin wandered in. No one knows how.'); }
}

/* ---------- panels ---------- */
function el(tag, props = {}, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }
function icon(fn, scale, dy) {
  const c = el('canvas', { width: 124, height: 92 }), q = c.getContext('2d');
  q.translate(62, dy); q.scale(scale, scale); fn(q); return c;
}
const bar = v => { const b = el('b'); b.style.width = Math.round(v * 100) + '%'; return el('div', { className: 'bar' }, b); };

function show(name) {
  if (name !== 'check') check = null;
  if (name !== 'practice') practice = null;
  if (!['one', 'check', 'practice', 'tricks', 'pair'].includes(name)) selected = null;
  view = name; panel.replaceChildren(); panel.hidden = !name;
  if (!name) return;
  const title = t => panel.append(el('h2', { textContent: t }), el('button', { className: 'close', textContent: 'Close', onclick: () => show(null) }));
  if (name === 'fish') {
    title('Fish shop');
    for (const [k, s] of Object.entries(SPECIES)) {
      const locked = S.level < s.lvl;
      panel.append(el('div', { className: 'row' }, icon(q => drawFish(q, k, 0), .95, 50),
        el('div', {}, el('b', { textContent: s.name }), el('small', { textContent: s.note })),
        el('button', { textContent: locked ? `Level ${s.lvl}` : `${s.cost}`, disabled: locked, ariaLabel: locked ? `${s.name} unlocks at level ${s.lvl}` : `Buy ${s.name} for ${s.cost} coins`, onclick: () => buyFish(k) })));
    }
  } else if (name === 'decor') {
    title('Decor');
    panel.append(el('p', { textContent: 'Lifts everyone\'s mood. Drag it along the floor with the Hand.' }));
    for (const [k, d] of Object.entries(DECOR)) {
      panel.append(el('div', { className: 'row' }, icon(q => drawDecor(q, k, 0), .82, 84),
        el('div', {}, el('b', { textContent: d.name }), el('small', { textContent: `+${d.joy} mood` })),
        el('button', { textContent: d.cost, ariaLabel: `Buy ${d.name} for ${d.cost} coins`, onclick: () => buyDecor(k) })));
    }
  } else if (name === 'mine') {
    title(`My fish (${S.fish.length} of ${capacity()})`);
    for (const f of S.fish) panel.append(el('div', { className: 'row' }, icon(q => drawFish(q, f.kind, 0, false, f.look), .95, 50),
      el('div', {}, el('b', { textContent: f.name }), el('small', { textContent: `${RANKS[f.rank]} ${kindName(f)}` })),
      el('button', { textContent: 'View', ariaLabel: `View ${f.name}`, onclick: () => openFish(f) })));
  } else if (name === 'one') {
    const f = S.fish.find(f => f.id === selected); if (!f) return show(null);
    const top = f.rank === RANKS.length - 1, young = f.growth < .5;
    title(f.name);
    panel.append(
      el('p', { textContent: `${RANKS[f.rank]} ${kindName(f)}. ${moodWord(f)}.` }),
      el('p', { textContent: f.growth >= 1 ? 'Fully grown' : `Growth ${Math.floor(f.growth * 100)}%` }), bar(f.growth),
      el('p', { textContent: `Fullness ${Math.round(f.food * 100)}%` }), bar(f.food),
      el('div', { className: 'acts' },
        el('button', { textContent: top ? 'Already Peak' : young ? 'Too young to vibe' : f.rest > 0 ? `Resting ${Math.ceil(f.rest)}s` : 'Vibe check', disabled: top || young || f.rest > 0, onclick: () => startCheck(f) }),
        el('button', { textContent: 'Tricks', onclick: () => show('tricks') }),
        el('button', { textContent: f.growth < 1 ? 'Pair up when grown' : f.date > 0 ? `Pair up in ${Math.ceil(f.date)}s` : 'Pair up', disabled: f.growth < 1 || f.date > 0, onclick: () => show('pair') }),
        el('button', { textContent: `Sell for ${price(f)}`, onclick: () => sell(f) }),
        el('button', { textContent: 'Rename', onclick: () => rename(f) })));
  } else if (name === 'tricks') {
    const f = S.fish.find(f => f.id === selected); if (!f) return show(null);
    title(`${f.name}'s tricks`);
    panel.append(el('p', { textContent: f.growth < .4 ? 'Too small to train yet. Try again at 40% growth.' : f.tired > 0 ? `Catching breath for ${Math.ceil(f.tired)}s.` : 'Watch the signals, then repeat them. Tricks raise the sale price and earn coins in shows.' }));
    for (const [k, label] of Object.entries(TRICKS)) {
      const lv = f.tricks[k] || 0;
      panel.append(el('div', { className: 'row' }, el('div', {}, el('b', { textContent: label }), el('small', { textContent: `Skill ${lv} of 3` })),
        lv ? el('button', { textContent: 'Do it', ariaLabel: `Perform ${label}`, onclick: () => perform(f, k) }) : '',
        el('button', { textContent: lv === 3 ? 'Mastered' : 'Practise', ariaLabel: `Practise ${label}`, disabled: lv === 3 || f.growth < .4 || f.tired > 0, onclick: () => startPractice(f, k) })));
    }
    panel.append(el('div', { className: 'acts' }, el('button', { textContent: 'Back', onclick: () => show('one') })));
  } else if (name === 'practice') {
    const k = practice;
    title(TRICKS[k.trick]);
    k.info = el('p', { textContent: 'Watch closely.', role: 'status' });
    k.keys = SIGNALS.map((sg, i) => el('button', { textContent: sg[1], ariaLabel: sg[2], disabled: true, onclick: () => signal(i) }));
    panel.append(k.info, el('div', { className: 'signals' }, ...k.keys));
  } else if (name === 'pair') {
    const f = S.fish.find(f => f.id === selected); if (!f) return show(null);
    title(`Pair up ${f.name}`);
    const mates = S.fish.filter(m => m !== f && m.growth >= 1 && m.date <= 0);
    panel.append(el('p', { textContent: mates.length ? 'Any two grown fish can pair. The baby blends their colors, and sometimes gets a rare pattern.' : 'No other grown fish is free right now.' }));
    for (const m of mates) panel.append(el('div', { className: 'row' }, icon(q => drawFish(q, m.kind, 0, false, m.look), .95, 50),
      el('div', {}, el('b', { textContent: m.name }), el('small', { textContent: kindName(m) })),
      el('button', { textContent: pairCost(f, m), ariaLabel: `Pair with ${m.name} for ${pairCost(f, m)} coins`, onclick: () => pair(f, m) })));
    panel.append(el('div', { className: 'acts' }, el('button', { textContent: 'Back', onclick: () => show('one') })));
  } else if (name === 'today') {
    title('Today');
    panel.append(el('p', { textContent: `Day ${S.streak} in a row. Tomorrow's bonus is ${bonus(S.streak + 1)} coins.` }));
    for (const q of S.quests) {
      const [label, goal, prize] = QUESTS[q.k], ready = q.n >= goal;
      panel.append(el('div', { className: 'row' }, el('div', {}, el('b', { textContent: label }), el('small', { textContent: `${Math.min(q.n, goal)} of ${goal}` }), bar(Math.min(1, q.n / goal))),
        el('button', { textContent: q.got ? 'Claimed' : `+${prize}`, ariaLabel: q.got ? 'Claimed' : `Claim ${prize} coins`, disabled: q.got || !ready, onclick: () => { q.got = true; S.coins += prize; addXp(12); beep([523, 659, 784]); save(); show('today'); } })));
    }
    panel.append(el('p', { textContent: S.stage > 0 ? `The stage is free again in ${Math.ceil(S.stage / 60)} min.` : 'The stage is free. Any fish that knows a trick can perform.' }),
      el('div', { className: 'acts' }, el('button', { textContent: 'Put on a show', disabled: S.stage > 0, onclick: putOnShow })));
  } else if (name === 'check') {
    title('Vibe check');
    const zone = el('div', { className: 'zone' }), pin = el('div', { className: 'pin' });
    check.zoneEl = zone; check.pin = pin; check.info = el('p'); placeZone();
    const go = el('button', { textContent: 'Now', onclick: hit });
    panel.append(el('p', { textContent: 'Press Now while the marker is in the green. Three hits to rank up, two misses and it\'s over.' }),
      el('div', { className: 'meter' }, zone, pin), check.info, go);
    go.focus();
  } else {
    title('How it works');
    for (const t of ['Feed: tap the water to drop food. It\'s free, but leftovers turn into algae.', 'Scrub: drag over algae to clean the glass.', 'Hand: pop coin bubbles, tap a fish to see it, drag decor around.', 'Fed fish in clean water grow faster. Sell them grown for a profit.', 'Tricks: tap a fish, then practise by repeating the signals. Trained fish can put on a show from Today.', 'Pair up two grown fish for a baby with blended colors.', 'The lunchbox on the floor fills with coins. Tap it with the Hand.', 'Pass vibe checks to rank a fish from Mid to Peak. Higher ranks sell for more.', 'Fish never die here. They just get disappointed.'])
      panel.append(el('p', { textContent: t }));
    let sure = false;
    panel.append(el('div', { className: 'acts' }, el('button', { textContent: 'Start over', onclick: e => {
      if (!sure) { sure = true; e.target.textContent = 'Erase my tank?'; return; }
      S = fresh(); pellets = []; bubbles = []; daily(); show(null); say('Fresh tank.');
    } })));
  }
}
/* ---------- tricks, pairing, daily rewards ---------- */
const kindName = f => (f.look && f.look.pat ? { spots: 'spotted ', stripes: 'striped ', stars: 'starry ' }[f.look.pat] : '') + SPECIES[f.kind].name;
function perform(f, kind) {
  f.act = { kind, t: 0 }; beep([440, 660, 550, 880]);
  if (kind === 'ring') for (let i = 0; i < 14; i++) bubbles.push({ x: f.x + Math.cos(i * .449) * 60 * unit() / W, y: f.y - .08 + Math.sin(i * .449) * 60 * unit() / H, r: 6, coins: 0 });
}
function startPractice(f, trick) {
  const seq = Array.from({ length: 3 + (f.tricks[trick] || 0) }, () => Math.floor(Math.random() * 4));
  practice = { f, trick, seq, at: 0, open: false }; show('practice');
  const k = practice;
  seq.forEach((n, i) => {
    setTimeout(() => { if (practice === k) { k.keys[n].classList.add('lit'); beep([330 + n * 90]); } }, 600 + i * 650);
    setTimeout(() => k.keys[n].classList.remove('lit'), 1030 + i * 650);
  });
  setTimeout(() => { if (practice === k) { k.open = true; k.keys.forEach(b => { b.disabled = false; }); k.info.textContent = 'Your turn. Tap them in the same order.'; k.keys[0].focus(); } }, 600 + seq.length * 650);
}
function signal(n) {
  const k = practice; if (!k || !k.open) return;
  beep([330 + n * 90]);
  if (k.seq[k.at] !== n) { k.f.tired = 15; say(`${k.f.name} did something else entirely.`); return show('tricks'); }
  if (++k.at < k.seq.length) { k.info.textContent = `${k.at} of ${k.seq.length}. Keep going.`; return; }
  k.f.tricks[k.trick] = (k.f.tricks[k.trick] || 0) + 1; k.f.tired = 30;
  addXp(12); did('train'); perform(k.f, k.trick); say(`${k.f.name} improved at the ${TRICKS[k.trick].toLowerCase()}.`); save(); show('tricks');
}
function putOnShow() {
  const cast = S.fish.filter(skill);
  if (!cast.length) return say('No one knows a trick yet. Tap a fish and choose Tricks.');
  let i = 0, total = 0;
  for (const f of cast) {
    total += Math.round(skill(f) * 6 * (1 + f.rank * .25));
    for (const k in f.tricks) setTimeout(() => { if (S.fish.includes(f)) perform(f, k); }, 300 + i++ * 450);
  }
  S.coins += total; S.stage = 240; addXp(10 + cast.length * 3); did('show'); save(); show(null);
  say(`The show earned ${total} coins and some polite clapping.`);
}
const pairCost = (a, b) => Math.round((SPECIES[a.kind].cost + SPECIES[b.kind].cost) / 3);
function pair(a, b) {
  if (S.fish.length >= capacity()) return say('The tank is full. Sell someone or level up.');
  if (!pay(pairCost(a, b))) return;
  const la = a.look || SPECIES[a.kind], lb = b.look || SPECIES[b.kind], kid = newFish(pick([a, b]).kind);
  const inherited = pick([a, b]).look, roll = Math.random();
  const pat = inherited && inherited.pat && Math.random() < .5 ? inherited.pat : roll < .04 ? 'stars' : roll < .12 ? 'stripes' : roll < .24 ? 'spots' : '';
  const body = mix(la.body, lb.body, rnd(.25, .75));
  kid.look = { body, fin: mix(la.fin, lb.fin, rnd(.25, .75)), pat, ink: pat === 'stars' ? '#ffe27a' : pick(['#fff4dc', dark(body, .5), '#ff8f6b']) };
  kid.x = (a.x + b.x) / 2; kid.y = (a.y + b.y) / 2; a.date = b.date = 180;
  S.fish.push(kid); addXp(15); beep([392, 523, 659, 784]); openFish(kid);
  say(`${a.name} and ${b.name} have a ${kindName(kid)}: ${kid.name}.${pat ? ' That pattern is rare!' : ''}`); save();
}
function did(k, n = 1) { for (const q of S.quests) if (q.k === k && !q.got) { const was = q.n; q.n += n; if (was < QUESTS[k][1] && q.n >= QUESTS[k][1]) say(`Task done: ${QUESTS[k][0].toLowerCase()}. Claim it in Today.`); } }
const bonus = n => 10 + Math.min(n, 7) * 10;
function daily() {
  const now = new Date(), today = now.toDateString(); if (S.day === today) return false;
  now.setDate(now.getDate() - 1);
  S.streak = S.day === now.toDateString() ? S.streak + 1 : 1; S.day = today; S.coins += bonus(S.streak);
  S.quests = Object.keys(QUESTS).sort(() => Math.random() - .5).slice(0, 3).map(k => ({ k, n: 0, got: false }));
  say(`Daily bonus: ${bonus(S.streak)} coins.`); return true;
}
const capacity = () => 6 + S.level * 2;
function pay(n) { if (S.coins < n) { say(`You need ${n - S.coins} more coins.`); beep([160, 130]); return false; } S.coins -= n; return true; }
function buyFish(k) {
  if (S.fish.length >= capacity()) return say('The tank is full. Sell someone or level up.');
  if (!pay(SPECIES[k].cost)) return;
  const f = newFish(k); S.fish.push(f); addXp(5); beep([330, 440]); say(`${f.name} the ${SPECIES[k].name} has arrived.`); save();
}
function buyDecor(k) {
  if (S.decor.length >= 12) return say('There is no floor left.');
  if (!pay(DECOR[k].cost)) return;
  S.decor.push({ kind: k, x: rnd(.12, .88) }); addXp(8); beep([330, 440]); say(`${DECOR[k].name} placed.`); save();
}
function openFish(f) { selected = f.id; show('one'); }
function sell(f) {
  const p = price(f); S.coins += p; S.fish = S.fish.filter(x => x !== f);
  did('sell'); addXp(Math.round(4 + 14 * f.growth * (1 + f.rank))); beep([523, 659]); say(`${f.name} sold for ${p} coins.`); show(null); save();
}
function rename(f) {
  const input = el('input', { value: f.name, maxLength: 16, ariaLabel: 'New name' });
  const form = el('form', { className: 'acts', onsubmit: e => { e.preventDefault(); f.name = input.value.trim() || f.name; save(); show('one'); } }, input, el('button', { textContent: 'Save' }));
  input.style.cssText = 'font:inherit;padding:6px;width:150px'; view = 'rename'; panel.append(form); input.select();
}
function startCheck(f) { check = { f, hits: 0, miss: 0, t: 0 }; show('check'); }
function placeZone() {
  check.w = .26 - check.f.rank * .05 - check.hits * .02; check.z = rnd(.05, .95 - check.w);
  check.zoneEl.style.left = check.z * 100 + '%'; check.zoneEl.style.width = check.w * 100 + '%';
  check.info.textContent = `Hits ${check.hits} of 3. Misses ${check.miss} of 2.`;
}
function hit() {
  const k = check; if (!k) return;
  if (k.pos >= k.z && k.pos <= k.z + k.w) { k.hits++; beep([500 + k.hits * 90]); } else { k.miss++; beep([170]); }
  if (k.hits === 3) { k.f.rank++; k.f.rest = 60; addXp(15); say(`${k.f.name} is now ${RANKS[k.f.rank]}.`); beep([440, 554, 659]); save(); show('one'); }
  else if (k.miss === 2) { k.f.rest = 20; say(`${k.f.name} was not feeling it.`); show('one'); }
  else placeZone();
}

/* ---------- input ---------- */
function setTool(t) { tool = t; document.querySelectorAll('[data-tool]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === t)); cv.style.cursor = t === 'scrub' ? 'none' : t === 'feed' ? 'crosshair' : 'pointer'; }
const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left - cv.clientLeft) / W, y: (e.clientY - r.top - cv.clientTop) / H }; };
function scrub(p) {
  const had = S.algae.length;
  for (const a of S.algae) if (Math.hypot((a.x - p.x) * W, (a.y - p.y) * H) < a.r * H + 30) a.a -= .09;
  S.algae = S.algae.filter(a => a.a > .02);
  const n = had - S.algae.length; if (n) { did('scrub', n); addXp(2 * n); S.coins += n; beep([700, 880], 'sine'); }
}
cv.addEventListener('pointerdown', e => {
  const p = pointer = at(e);
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
  if (tool === 'scrub') { drag = { scrub: true }; return scrub(p); }
  if (tool === 'feed') {
    if (pellets.length < 24) for (let i = 0; i < 3; i++) pellets.push({ x: clamp(p.x + rnd(-.025, .025), .03, .97), y: clamp(p.y + rnd(-.02, .02), .02, .9), age: 0 });
    return;
  }
  const dist = o => Math.hypot((o.x - p.x) * W, (o.y - p.y) * H);
  const b = bubbles.find(b => b.coins && dist(b) < b.r * unit() + 10);
  if (b) { bubbles = bubbles.filter(x => x !== b); S.coins += b.coins; did('pop'); addXp(1); return beep([660, 880]); }
  const f = S.fish.filter(f => dist(f) < 52 * size(f) + 6).sort((a, b) => dist(a) - dist(b))[0];
  if (f) return openFish(f);
  if (Math.abs(p.x - .5) * W < 44 * unit() && p.y * H > floorY() - 80 * unit()) {
    const n = Math.floor(S.box); if (n < 5) return say('Just crumbs so far. Check back later.');
    S.coins += n; S.box -= n; did('box'); beep([523, 659, 784]); say(`${n} coins from the lunchbox.`); return save();
  }
  const d = [...S.decor].reverse().find(d => Math.abs(d.x - p.x) * W < 55 * unit() && p.y * H > floorY() - 125 * unit());
  if (d) drag = { d, off: d.x - p.x };
});
cv.addEventListener('pointermove', e => {
  pointer = at(e); if (!drag) return;
  if (drag.scrub) scrub(pointer); else drag.d.x = clamp(pointer.x + drag.off, .05, .95);
});
for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { drag = null; });
cv.addEventListener('pointerleave', () => { pointer = null; });
document.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => setTool(b.dataset.tool));
document.querySelectorAll('[data-panel]').forEach(b => b.onclick = () => show(view === b.dataset.panel ? null : b.dataset.panel));
addEventListener('keydown', e => { if (e.key === 'Escape') show(null);
  const n = SIGNALS.findIndex(x => x[0] === e.key); if (practice && n >= 0) { e.preventDefault(); signal(n); }
});
function muteLabel() { $('#mute').textContent = S.mute ? 'Sound off' : 'Sound on'; $('#mute').setAttribute('aria-pressed', S.mute); }
$('#mute').onclick = () => { S.mute = !S.mute; muteLabel(); save(); };

/* ---------- loop ---------- */
function resize() {
  const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth || 1; H = cv.clientHeight || 1;
  cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0);
}
new ResizeObserver(resize).observe(cv);
function hud() {
  $('#coins').textContent = S.coins; $('#level').textContent = S.level; $('#xp').value = S.xp / need(); $('#clean').textContent = Math.round(clean() * 100) + '%';
}
let last = performance.now(), slow = 0;
function frame(now) {
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  step(dt); draw(); hud();
  if (check) { check.t += dt * (.75 + check.f.rank * .2 + check.hits * .1); const m = check.t % 2; check.pos = m < 1 ? m : 2 - m; check.pin.style.left = check.pos * 100 + '%'; }
  if ((slow += dt) > 5) { slow = 0; daily(); save(); }
  requestAnimationFrame(frame);
}
// Refresh the open fish card without stealing focus from its buttons.
setInterval(() => { if ((view === 'one' || view === 'tricks') && !panel.contains(document.activeElement) && !panel.matches(':hover')) show('one'); }, 1000);
addEventListener('pagehide', save);

S = load();
const away = clamp((Date.now() - S.at) / 1000, 0, 4 * 3600);
if (away > 60) { for (let t = 0; t < away; t += 5) live(5); say('Welcome back. The fish noticed, a little.'); }
muteLabel(); setTool('hand'); resize();
let returning = false;
try { returning = !!localStorage.getItem(KEY); } catch (e) { /* storage blocked */ }
const newDay = daily();
if (!returning) show('help'); else if (newDay) show('today');
requestAnimationFrame(frame);
