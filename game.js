'use strict';
/* Peak Aquarium: an original fish tank game. Pictures live in art.js; all sound is synthesized here. */

const SPECIES = {
  blandfin: { name: 'Button', cost: 20, sell: 48, grow: 60, lvl: 1, body: '#ff9f45', fin: '#ffd84d', note: 'Round, bright and always hungry.' },
  shrug: { name: 'Ribbontail', cost: 45, sell: 105, grow: 110, lvl: 2, body: '#ff6fa8', fin: '#b884ff', note: 'Loves showing off those fins.' },
  loaf: { name: 'Puffling', cost: 90, sell: 205, grow: 170, lvl: 3, body: '#ffd23e', fin: '#ff8a5c', note: 'A happy little balloon.' },
  noodle: { name: 'Wiggles', cost: 160, sell: 370, grow: 240, lvl: 4, body: '#4f8dff', fin: '#ffe14d', note: 'Never swims in a straight line.' },
  kite: { name: 'Kitefin', cost: 220, sell: 505, grow: 280, lvl: 5, body: '#6fe0d0', fin: '#ff7d9c', note: 'Glides like a summer kite.' },
  lamp: { name: 'Glowbug', cost: 280, sell: 650, grow: 330, lvl: 6, body: '#8a5cf0', fin: '#5ce0ff', note: 'Carries its own star.' },
  horse: { name: 'Curlicue', cost: 360, sell: 850, grow: 390, lvl: 7, body: '#ff8a7a', fin: '#ffd76b', note: 'Holds hands with its tail.' },
  jelly: { name: 'Jellybell', cost: 450, sell: 1080, grow: 450, lvl: 8, body: '#ff9be0', fin: '#a9f0ff', note: 'Drifts about, humming.' },
  ray: { name: 'Skipray', cost: 600, sell: 1450, grow: 520, lvl: 10, body: '#4fb4f0', fin: '#fff09a', note: 'Flaps like it could fly.' },
  turtle: { name: 'Pebbleback', cost: 800, sell: 1980, grow: 600, lvl: 12, body: '#35b872', fin: '#b6ec6a', note: 'The kindest face in the sea.' },
};
const DECOR = {
  grass: { name: 'Ribbon grass', cost: 0, joy: 2, lvl: 1 }, shell: { name: 'Scallop shell', cost: 0, joy: 2, lvl: 1 },
  fan: { name: 'Pink fan coral', cost: 110, joy: 5, lvl: 2 }, tubes: { name: 'Tube coral', cost: 140, joy: 6, lvl: 2 },
  anemone: { name: 'Plum anemone', cost: 200, joy: 8, lvl: 3 }, arch: { name: 'Stone arch', cost: 320, joy: 10, lvl: 4 },
  glow: { name: 'Glow caps', cost: 420, joy: 12, lvl: 5 }, bottle: { name: 'Ship in a bottle', cost: 520, joy: 13, lvl: 6 },
  crystal: { name: 'Crystal cluster', cost: 700, joy: 16, lvl: 7 }, light: { name: 'Little lighthouse', cost: 1000, joy: 20, lvl: 9, light: 1, tip: SWITCH },
};
Object.assign(SPECIES, MORE_FISH, SEA, HYBRIDS); Object.assign(DECOR, MORE_DECOR);
// How big each kind is next to the others, from tiny Neonling to Nibbles the shark
const BUILD = {
  neon: .62, noodle: .63, horse: .7, shrug: .74, silk: .75, ember: .75, loaf: .78, citrine: .78, blandfin: .8, box: .8, lamp: .82, kite: .82, lace: .82, disc: .85, veil: .85, coral: .85, opal: .88,
  plume: .9, velvet: .9, frost: .92, jelly: .95, prism: .95, storm: .95, tang: 1, drift: 1, moss: 1.1, tiger: 1.12, koi: 1.15, ray: 1.2, turtle: 1.3, crown: 1.3, shark: 1.5,
  axo: .85, octo: 1.1, dolphin: 1.3, sword: 1.3, narwhal: 1.35, hammer: 1.4, orca: 1.55, whale: 1.75,
};
// How fast each kind swims. 1 is an ordinary fish; no two kinds are the same.
const PACE = {
  horse: .4, turtle: .46, jelly: .5, box: .56, moss: .6, loaf: .64, coral: .68, veil: .72, opal: .76, lace: .8, lamp: .84, velvet: .87, silk: .9, disc: .93, kite: .96, blandfin: 1,
  plume: 1.04, citrine: 1.08, koi: 1.12, drift: 1.16, shrug: 1.2, tiger: 1.26, frost: 1.32, noodle: 1.38, ember: 1.44, prism: 1.5, ray: 1.56, crown: 1.64, tang: 1.72, neon: 1.82, storm: 1.92, shark: 2.05,
  whale: .48, axo: .53, octo: .62, narwhal: 1.1, orca: 1.6, hammer: 1.76, dolphin: 1.88, sword: 2.2,
};
const paceWord = k => PACE[k] < .6 ? 'Very slow' : PACE[k] < .9 ? 'Slow' : PACE[k] < 1.2 ? 'Steady' : PACE[k] < 1.6 ? 'Fast' : 'Very fast';
const OLD_DECOR = { fern: 'grass', mug: 'shell', cone: 'tubes', sofa: 'arch', trophy: 'crystal' };
const TANKS = [{ cost: 0, lvl: 1 }, { cost: 250, lvl: 3 }, { cost: 800, lvl: 5 }, { cost: 2000, lvl: 8 }];
const TRICKS = { flip: 'Somersault', twirl: 'Twirl', leap: 'Big leap', ring: 'Bubble ring' };
const SIGNALS = [['ArrowLeft', '\u2190', 'Left'], ['ArrowUp', '\u2191', 'Up'], ['ArrowDown', '\u2193', 'Down'], ['ArrowRight', '\u2192', 'Right']];
const PATTERNS = { spots: 1.4, stripes: 1.6, stars: 2.2 };
const QUESTS = {
  feed: ['Feed your fish', 10, 30], scrub: ['Clear algae spots', 2, 35], pop: ['Collect coin bubbles', 8, 30], train: ['Teach trick lessons', 2, 45],
  sell: ['Sell fish', 2, 40], show: ['Put on a show', 1, 40], box: ['Collect from Pip the clam', 1, 25], cross: ['Pair two different kinds', 1, 50], game: ['Play mini-games', 2, 35], hatch: ['Hatch an egg', 1, 50],
};
const RANKS = ['Mid', 'Good', 'Great', 'Superstar'];
const NAMES = 'Peaches Biscuit Sunny Mango Pepper Coco Waffles Poppy Tofu Clover Pumpkin Sprout Dot Maple Olive Pickle Bean Honey Juniper Kiwi'.split(' ');
const PIP = .27; // where the clam sits
const KEY = 'mid-aquarium-v2', OLD_KEY = 'mid-aquarium-v1';

const $ = s => document.querySelector(s), cv = $('#tank'), g = cv.getContext('2d'), panel = $('#panel');
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let S, W = 1, H = 1, tool = 'hand', view = null, selected = null, check = null, practice = null;
let pellets = [], bubbles = [], parts = [], drag = null, pointer = null, clock = 0;

/* ---------- state ---------- */
const newFish = (kind, growth = 0) => ({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), kind, name: pick(NAMES), growth, food: .7, rank: 0, rest: 0, tricks: {}, tired: 0, date: 0, look: null, wob: rnd(0, 9), coin: rnd(10, 25), x: rnd(.2, .8), y: rnd(.25, .65), tx: .5, ty: .5, dir: 1, wait: 0 });
const newTank = (theme, fish = [], decor = []) => ({ theme, fish, decor, algae: [], eggs: [], next: 90 });
const fresh = () => ({ coins: 60, xp: 0, level: 1, mute: false, music: true, at: Date.now(), cur: 0, tanks: [newTank('lagoon', [newFish('blandfin', .6), newFish('blandfin', .2)])], box: 10, stage: 0, day: '', streak: 0, quests: [], book: {}, chapter: 0, wardrobe: [], stats: {}, badges: {}, best: {}, plays: { day: '', n: 0 } });
function tidy(d) {
  if (!d.tanks) { const { fish, decor, algae, nextAlgae, ...rest } = d; d = { ...rest, tanks: [{ ...newTank('lagoon', fish, decor), algae: algae || [] }] }; }
  const s = { ...fresh(), ...d };
  for (const t of s.tanks) {
    t.fish = t.fish.filter(f => SPECIES[f.kind]).map(f => ({ ...newFish(f.kind), ...f, tricks: f.tricks || {}, act: undefined }));
    t.decor = t.decor.map(o => ({ y: 0, ...o, kind: OLD_DECOR[o.kind] || o.kind })).filter(o => DECOR[o.kind]);
    t.eggs = (t.eggs || []).filter(e => e.kid && SPECIES[e.kid.kind]);
    if (!THEMES[t.theme]) t.theme = 'lagoon';
  }
  for (const t of s.tanks) { t.algae = t.algae.slice(0, 3); t.next = Math.max(t.next || 0, 60); }
  delete s.helped; delete s.hearts; s.quests = s.quests.filter(q => QUESTS[q.k]); s.cur = clamp(s.cur, 0, s.tanks.length - 1);
  return s;
}
function load() {
  for (const k of [KEY, OLD_KEY]) try { const d = JSON.parse(localStorage.getItem(k)); if (d && (d.tanks || Array.isArray(d.fish))) return tidy(d); } catch (e) { /* unreadable save */ }
  return fresh();
}
function save() { S.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage blocked */ } }

const mine = () => S.tanks[S.cur], T = mine;
const cleanOf = t => clamp(1 - t.algae.reduce((n, a) => n + a.a, 0) / 14, 0, 1);
const joy = t => t.decor.reduce((n, d) => n + DECOR[d.kind].joy, 0);
const mood = (f, t = T()) => clamp(f.food * .6 + cleanOf(t) * .4 + Math.min(joy(t), 40) / 200, 0, 1);
const moodWord = f => { const m = mood(f); return m > .75 ? 'Feeling wonderful' : m > .45 ? 'Doing okay' : f.food < .3 ? 'Hungry and a bit sad' : 'Would love a cleaner tank'; };
// Seconds from full until a fish asks for food: 90 for the cheapest kind, 45 for the most expensive
const hungers = {}, hungerTime = kind => { if (hungers[kind]) return hungers[kind]; const v = k => Math.log(SPECIES[k].sell); return hungers[kind] = Math.round(90 - 45 * clamp((v(kind) - v('blandfin')) / (v('shark') - v('blandfin')), 0, 1)); };
const minSec = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
const skill = f => Object.values(f.tricks).reduce((a, b) => a + b, 0);
const price = f => Math.round(SPECIES[f.kind].sell * (.25 + .75 * f.growth) * (1 + f.rank * .35) * (f.look && PATTERNS[f.look.pat] || 1) * (1 + skill(f) * .04));
const need = () => 40 + S.level * 35, capacity = () => Math.min(24, 6 + S.level * 2), boxMax = () => 30 + S.level * 10;
const kindName = f => (f.look && f.look.pat ? { spots: 'Spotted ', stripes: 'Striped ', stars: 'Starry ' }[f.look.pat] : '') + SPECIES[f.kind].name;

function addXp(n) {
  if (S.keeper) return;
  S.xp += n; let up = false;
  while (S.xp >= need()) { S.xp -= need(); S.level++; S.coins += 15 * S.level; up = true; }
  if (up) levelUp();
}
function levelUp() {
  const news = [...Object.values(SPECIES), ...Object.values(DECOR)].filter(x => x.lvl === S.level).map(x => x.name);
  if (TANKS.some(t => t.lvl === S.level)) news.push('a new tank');
  const p = $('#party'), ok = btn('Hooray!', () => { p.hidden = true; }, 'go');
  p.replaceChildren(el('strong', { textContent: `Level ${S.level}!` }), el('p', { textContent: `You earned ${15 * S.level} coins.` }), el('p', { textContent: news.length ? `Now in the shop: ${news.join(', ')}.` : `Each tank now holds ${capacity()} fish.` }), ok);
  p.hidden = false; ok.focus(); beep([392, 494, 587, 784, 988]);
  for (let i = 0; i < 70; i++) burst('confetti', rnd(0, W), rnd(-H * .4, 0), 1);
}
function addAlgae(t) { if (t.algae.length < 8) t.algae.push({ x: rnd(.06, .88), y: rnd(.16, .82), r: rnd(.05, .09), a: .25, s: Math.random() * 9 }); }
// Fish never die. Hungry fish get sad and stop growing.
function live(dt, away) {
  S.box = Math.min(boxMax(), S.box + dt / 10); S.stage = Math.max(0, S.stage - dt);
  for (const t of S.tanks) {
    for (const f of t.fish) {
      f.food = Math.max(0, f.food - dt * .7 / hungerTime(f.kind)); for (const k of ['rest', 'tired', 'date']) f[k] = Math.max(0, f[k] - dt);
      if (f.food > .15 && f.growth < 1) { f.growth = Math.min(1, f.growth + dt / SPECIES[f.kind].grow * (.4 + .6 * mood(f, t))); if (f.growth === 1 && !away && t === T()) { sparkle(f); say(`${f.name} is all grown up!`); } }
    }
    for (const a of t.algae) a.a = Math.min(1, a.a + dt / 240);
    warmEggs(t, dt, away);
    if ((away || t !== mine()) && t.algae[0]) { t.algae[0].a -= dt / 70; t.algae = t.algae.filter(a => a.a > .02); }
    t.next -= dt; if (t.next <= 0) { if (!away || t.algae.length < 3) addAlgae(t); t.next = rnd(100, 170); }
  }
}

/* ---------- sound, messages, effects ---------- */
let audio;
function note(f, at, len, vol, type = 'triangle') { const o = audio.createOscillator(), v = audio.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(.0001, at); v.gain.exponentialRampToValueAtTime(vol, at + .02); v.gain.exponentialRampToValueAtTime(.0001, at + len); o.connect(v).connect(audio.destination); o.start(at); o.stop(at + len + .02); }
function beep(notes, type) { if (S.mute) return; try { audio = audio || new AudioContext(); notes.forEach((n, i) => note(n, audio.currentTime + i * .08, .2, .07, type)); } catch (e) { /* no audio */ } }
// Gentle music box: plucks notes from a slow four-chord loop.
const CHORDS = [[262, 330, 392, 494], [220, 262, 330, 440], [175, 262, 349, 440], [196, 294, 392, 494]]; let beat = 0;
setInterval(() => {
  if (!S || !S.music || document.hidden || !audio || audio.state !== 'running') return;
  const ch = CHORDS[Math.floor(beat / 8) % 4], now = audio.currentTime;
  if (beat % 8 === 0) note(ch[0] / 2, now, 2.6, .03, 'sine'); if (beat % 2 === 0 || Math.random() < .45) note(pick(ch) * (Math.random() < .5 ? 2 : 1), now, 1.1, .018, 'sine'); beat++;
}, 380);
addEventListener('pointerdown', () => { try { audio = audio || new AudioContext(); audio.resume(); } catch (e) { /* no audio */ } });
let toastTimer;
function say(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 3400); }
function burst(type, x, y, n) { if (calm) return; for (let i = 0; i < n && parts.length < 220; i++) { const a = rnd(0, TAU), v = type === 'confetti' ? 40 : rnd(40, 150); parts.push({ type, x, y, vx: Math.cos(a) * v, vy: type === 'heart' ? rnd(-90, -40) : type === 'confetti' ? rnd(90, 240) : Math.sin(a) * v, t: 0, life: type === 'confetti' ? 5 : rnd(.7, 1.3), r: rnd(6, 11), q: pick(['#ff6f86', '#ffd23e', '#5fd36a', '#37c8d8', '#b79bff']) }); } }
const sparkle = f => { burst('star', f.x * W, f.y * H, 16); burst('heart', f.x * W, f.y * H, 5); };
function earn(n, x = W / 2, y = H / 2) {
  S.coins += n; parts.push({ type: 'text', text: `+${n}`, x, y, vx: 0, vy: -50, t: 0, life: 1.2, r: 26 });
  const r = $('#purse').getBoundingClientRect(), c = cv.getBoundingClientRect();
  if (!calm) for (let i = 0; i < clamp(Math.ceil(n / 4), 1, 12); i++) parts.push({ type: 'fly', x, y, x0: x + rnd(-30, 30), y0: y + rnd(-30, 30), x1: r.left - c.left + 18, y1: r.top - c.top + 18, t: -i * .05, life: .75, r: 11 });
}

/* ---------- drawing ---------- */
const unit = () => clamp(Math.min(W * 1.25, H * 1.5) / 900, .55, 1.6), size = f => Math.max(.26, unit() * (.48 + .36 * f.growth) * (BUILD[f.kind] || 1)), floorY = () => H * .9;
function draw() {
  const u = unit(), t = T(), c = cleanOf(t); budget = 5; drawScene(g, W, H, u, clock, t.theme);
  // A decoration is painted the first time it is seen, one per frame, so a full tank opens without a pause
  let brush = 1; const things = t.decor.filter(d => sprites[d.kind] || brush-- > 0).map(d => ({ y: d.y, f: () => { g.save(); g.translate(d.x * W, floorY() + d.y * H); const big = u * 1.2 * (DECOR[d.kind].big || 1); g.scale(big, big); shape(g, 'rgba(58,31,92,.16)', oval(0, 3, 48, 8)); drawDecor(g, d.kind, clock, d.kind === 'wheel' ? wheelOf(d).a : 0, d.off); const q = THEMES[t.theme].sand, sg = g.createLinearGradient(0, -4, 0, 14); sg.addColorStop(0, q); sg.addColorStop(1, alpha(q, 0)); shape(g, sg, c => { c.moveTo(-78, 14); c.bezierCurveTo(-62, 0, -40, 5, -18, 1); c.bezierCurveTo(6, -3, 34, 6, 50, 1); c.quadraticCurveTo(68, 3, 78, 14); }); g.restore(); } }));
  for (const e of t.eggs) things.push({ y: e.y, f: () => { g.save(); g.translate(e.x * W, floorY() + e.y * H); g.scale(u, u); drawEgg(g, e, clock + e.x * 9); g.restore(); } });
  things.push({ y: .055, f: () => { g.save(); g.translate(W * PIP, floorY() + H * .055); g.scale(u * .735, u * .735); drawClam(g, S.box / boxMax(), clock, pipOpen(), pipCoins); g.restore(); } });
  things.sort((a, b) => a.y - b.y).forEach(x => x.f()); if (THEMES[t.theme].glow) nightfall(g, t, u);
  for (const p of pellets) inked(g, p.q, oval(p.x * W, p.y * H, 6 * u, 5 * u), '#a8501c', 1.6);
  for (const f of t.fish) {
    const s = size(f), m = mood(f, t); g.save(); g.translate(f.x * W, f.y * H + Math.sin(clock * 2 + f.wob) * 5);
    if (selected === f.id) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.setLineDash([3, 11]); g.lineCap = 'round'; g.lineDashOffset = -clock * 20; g.beginPath(); g.ellipse(0, 0, 88 * s, 70 * s, 0, 0, TAU); g.stroke(); g.setLineDash([]); }
    if (f.food < .3) { const y = -72 * s; inked(g, '#fff', oval(0, y, 19 * u, 15 * u), '#3a1f5c', 2.5); for (const [a, b] of [[-6, 2], [5, 4], [0, -5]]) inked(g, '#ffa03c', oval(a * u, y + b * u, 4 * u, 3.4 * u), '#a8501c', 1.2); }
    if (f.act) {
      const q = clamp(f.act.t / 1.3, 0, 1), e = q * q * (3 - 2 * q), d = Math.sign(f.dir || 1);
      if (f.act.kind === 'flip') g.rotate(-e * TAU * d); if (f.act.kind === 'twirl') g.scale(Math.cos(e * TAU * 2), 1);
      if (f.act.kind === 'leap') { g.translate(0, -Math.sin(q * Math.PI) * H * .24); g.rotate((q - .5) * 1.3 * d); }
    }
    g.rotate((f.tilt || 0) * Math.sign(f.dir || 1)); g.scale(s * f.dir, s); drawSwimmer(g, f, clock * (f.fast ? 1.8 : 1) * (.55 + .45 * PACE[f.kind]) + f.wob, m < .45, m > .75 || f.fast || !!f.act, s); g.restore();
  }
  for (const b of bubbles) {
    const x = b.x * W, y = b.y * H, r = b.r * u; if (b.coins) coin(g, x, y, r * .66);
    shape(g, 'rgba(255,255,255,.16)', oval(x, y, r, r)); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; g.stroke(); shape(g, 'rgba(255,255,255,.9)', oval(x - r * .4, y - r * .45, r * .22, r * .14, -.7));
  }
  if (c < 1) { g.fillStyle = `rgba(110,140,50,${(1 - c) * .38})`; g.fillRect(0, 0, W, H); }
  for (const a of t.algae) { g.globalAlpha = .25 + a.a * .6; const R = a.r * H * .55; for (let i = 0; i < 6; i++) shape(g, i % 2 ? '#8ccc3f' : '#64ad34', oval(a.x * W + Math.cos(a.s + i * 1.05) * R * .8, a.y * H + Math.sin(a.s + i * 1.05) * R * .8, R * .8, R * .7)); shape(g, '#b2e35c', oval(a.x * W - R * .4, a.y * H - R * .5, R * .35, R * .22)); g.globalAlpha = 1; }
  { const s = cleanerOf(t); g.save(); g.translate(s.x * W, s.y * H); g.rotate(s.eat ? -.25 * Math.sign(s.dir || 1) : 0); g.scale(u * .62 * s.dir, u * .62); drawCleaner(g, clock, s.eat); g.restore(); }
  if (THEMES[t.theme].glow) drawNight(g, t, u);
  drawGlass(g, W, H);
  drawParts();
  if (tool === 'scrub' && pointer) drawSponge();
}
function drawParts() {
  for (const p of parts) {
    if (p.t < 0) continue; g.globalAlpha = p.type === 'fly' ? 1 : clamp((p.life - p.t) * 2.5, 0, 1);
    if (p.type === 'fly') coin(g, p.x, p.y, p.r); else if (p.type === 'star') inked(g, '#fff27a', star(p.x, p.y, p.r, .4), '#e59a1c', 1.5); else if (p.type === 'heart') inked(g, '#ff6f9c', heart(p.x, p.y, p.r), '#b02a5c', 1.8);
    else if (p.type === 'confetti') { g.save(); g.translate(p.x, p.y); g.rotate(p.t * 4 + p.r); shape(g, p.q, c => c.rect(-p.r / 2, -p.r / 3, p.r, p.r * .66)); g.restore(); }
    else { g.font = `700 ${p.r}px "Trebuchet MS"`; g.textAlign = 'center'; g.strokeStyle = '#3a1f5c'; g.lineWidth = 6; g.lineJoin = 'round'; g.strokeText(p.text, p.x, p.y); g.fillStyle = '#ffe14d'; g.fillText(p.text, p.x, p.y); }
    g.globalAlpha = 1;
  }
}
function drawSponge() {
  { g.save(); g.translate(pointer.x * W, pointer.y * H); inked(g, '#ffe14d', c => c.roundRect(-36, -24, 72, 34, 10), '#3a1f5c', 3); shape(g, '#5fd36a', c => c.roundRect(-34, 0, 68, 11, 5)); for (const [x, y, r] of [[-18, -10, 5], [4, -14, 4], [20, -8, 5]]) shape(g, '#eeb52e', oval(x, y, r, r * .8)); g.restore(); }
}

/* ---------- simulation ---------- */
function step(dt) {
  clock += dt; live(dt); const t = T();
  for (const p of pellets) { p.y = Math.min(.93, p.y + dt * .07); p.age += dt; if (p.age > 40) { p.gone = true; if (Math.random() < .08) addAlgae(t); } }
  for (const f of t.fish) {
    if (f.wob === undefined) f.wob = Math.random() * 9;
    if (f.act && (f.act.t += dt) > 1.3) f.act = undefined;
    if (!arcade && skill(f)) showOff(f, dt);
    let target = null, best = 9; if (f.food < .95) for (const p of pellets) { const d = Math.hypot(p.x - f.x, p.y - f.y); if (!p.gone && d < best) { best = d; target = p; } }
    f.fast = !!target;
    if (target) { f.tx = target.x; f.ty = target.y; f.wait = 0; } else if ((f.wait -= dt) <= 0) { f.tx = rnd(.08, W > 760 ? .8 : .9); f.ty = rnd(.2, .76); f.wait = rnd(4, 9) / Math.max(.6, PACE[f.kind]); }
    const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy); let lean = 0;
    if (d > .01) { const v = Math.min(d, (target ? .1 + .16 * PACE[f.kind] : (.05 + .05 * mood(f, t)) * PACE[f.kind]) * dt); f.x += dx / d * v; f.y += dy / d * v; lean = clamp(dy / d, -1, 1) * .35; if (Math.abs(dx) > .01) f.dir = clamp(f.dir + Math.sign(dx) * dt * 5, -1, 1); }
    else if (Math.abs(f.dir) < 1) f.dir = f.dir < 0 ? -1 : 1;
    f.tilt = (f.tilt || 0) + (lean - (f.tilt || 0)) * Math.min(1, dt * 4);
    if (target && best < .035) { target.gone = true; f.food = Math.min(1, f.food + .22); burst('heart', f.x * W, f.y * H - 30, 2); beep([260, 330], 'sine'); addXp(1); did('feed'); }
    if (f.growth >= .4 && mood(f) > .45 && (f.coin -= dt) <= 0) { f.coin = rnd(16, 30); bubbles.push({ x: f.x, y: f.y, r: 23, coins: coinDrop(f) }); }
  }
  pellets = pellets.filter(p => !p.gone);
  if (Math.random() < dt * 2.2) { const x = pick([.1, PIP, .52, .9]); bubbles.push({ x: x + rnd(-.01, .01), y: .9, r: rnd(3, 11), coins: 0 }); }
  for (const b of bubbles) { b.age = (b.age || 0) + dt; if (b.pull) continue; b.y -= dt * (b.coins ? .035 : .13); if (b.coins) b.y = Math.max(.2, b.y); b.x += Math.sin(clock * 2 + b.r) * dt * .008; }
  turnWheels(dt, t); pipCollect(dt); cleanTank(dt);
  bubbles = bubbles.filter(b => b.y > -.05 && b.age < 60);
  for (const p of parts) { p.t += dt; if (p.type === 'fly') { const q = clamp(p.t / p.life, 0, 1), e = q * q; p.x = p.x0 + (p.x1 - p.x0) * e; p.y = p.y0 + (p.y1 - p.y0) * e - Math.sin(q * Math.PI) * 40; if (q === 1) { const e = $('#purse'); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } } else { p.x += p.vx * dt; p.y += p.vy * dt; if (p.type === 'star') p.vy += 140 * dt; } }
  parts = parts.filter(p => p.t < p.life);
  if (S.coins < SPECIES.blandfin.cost && S.tanks.every(t => !t.fish.length)) { mine().fish.push(newFish('blandfin')); say('A little Button swam in to keep you company!'); }
}

/* ---------- icons and building blocks ---------- */
function el(tag, props = {}, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }
const btn = (text, onclick, cls = '', more = {}) => el('button', { className: `btn ${cls}`, textContent: text, onclick, ...more });
const bar = v => { const b = el('b'); b.style.width = Math.round(v * 100) + '%'; return el('div', { className: 'bar' }, b); };
const L = 'stroke="#3a1f5c" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const ICONS = {
  menu: `<path ${L} stroke-width="5" d="M8 11h24M8 20h24M8 29h24"/>`,
  hand: `<path ${L} fill="#ffe0c2" d="M12 30c-4-4-8-8-6-10s5 1 7 3V8c0-4 5-4 5 0v8c1-3 5-2 5 1 1-2 5-1 5 2 1-2 4-1 4 2v7c0 6-4 9-10 9-5 0-7-3-10-7z"/>`,
  feed: `<path ${L} fill="#ff8a5c" d="M10 14h20l-2 21H12z"/><path ${L} fill="#fff" d="M8 7h24v8H8z"/><path ${L} fill="#ffd23e" d="M15 26c3-5 8-5 10-1l3-3v8l-3-3c-2 4-7 4-10-1z"/>`,
  scrub: `<rect ${L} fill="#ffe14d" x="5" y="14" width="30" height="17" rx="5"/><path d="M7 26h26v2q0 2-3 2H10q-3 0-3-2z" fill="#5fd36a"/><circle ${L} fill="#fff" cx="13" cy="9" r="5"/><circle ${L} fill="#fff" cx="25" cy="8" r="4"/>`,
  today: `<rect ${L} fill="#ff6f86" x="6" y="17" width="28" height="18" rx="3"/><rect ${L} fill="#ff9fae" x="4" y="11" width="32" height="8" rx="3"/><path ${L} fill="#ffd23e" d="M17 11h6v24h-6zM20 11c-9 0-10-8-5-8 3 0 5 4 5 8zm0 0c9 0 10-8 5-8-3 0-5 4-5 8z"/>`,
  fish: `<path ${L} fill="#ffb347" d="M13 20C19 7 34 10 37 20 34 30 19 33 13 20zM13 20L3 11q3 9 0 18z"/><circle cx="29" cy="17" r="2.6" fill="#3a1f5c"/>`,
  decor: `<path ${L} fill="#ff7da8" d="M17 36V26C8 26 6 20 7 12c5 0 5 6 10 8V6c6-3 6 3 6 8 3-1 4-6 9-5 1 9-3 14-9 15v12z"/>`,
  mine: `<path ${L} fill="#ff6f86" d="M20 35C-2 21 8 3 20 13 32 3 42 21 20 35z"/>`,
  tanks: `<rect ${L} fill="#aef4ff" x="4" y="8" width="32" height="26" rx="5"/><path d="M6 27q7-5 14 0t14 0v3q0 2-3 2H9q-3 0-3-2z" fill="#ffd98a"/><path ${L} fill="#ff9f45" d="M15 19c4-6 11-5 13 0-2 5-9 6-13 0zl-5-4v8z"/>`,
  levels: `<path ${L} fill="#7fe08a" d="M4 35L15 14l7 11 5-8 9 18z"/><path ${L} d="M15 14V3"/><path ${L} fill="#ff6f86" d="M15 3l12 4-12 4z"/>`,
  hybrids: `<path ${L} fill="#ff9f45" d="M4 13c5-8 13-7 16 0-3 7-11 8-16 0z"/><path ${L} fill="#7fc8ff" d="M20 13c3-7 11-8 16 0-5 8-13 7-16 0z"/><path ${L} fill="#d59bff" d="M20 38c-9-4-8-16 0-18 8 2 9 14 0 18z"/><path fill="#fff" d="M20 24l1.4 3 3.2.4-2.3 2.2.6 3.2-2.9-1.6-2.9 1.6.6-3.2-2.3-2.2 3.2-.4z"/>`,
  games: `<rect ${L} fill="#7fd8ff" x="3" y="12" width="34" height="20" rx="10"/><path ${L} d="M12 17v10M7 22h10"/><circle ${L} fill="#ff6f86" cx="26" cy="24" r="3"/><circle ${L} fill="#ffd23e" cx="31" cy="19" r="3"/>`,
  badges: `<path ${L} fill="#ff6f86" d="M12 20L8 37l7-4 5 4 5-4 7 4-4-17z"/><circle ${L} fill="#ffd23e" cx="20" cy="15" r="12"/><path fill="#fff" d="M20 7l2.4 5 5.6.6-4 4 1 5.4-5-2.6-5 2.6 1-5.4-4-4 5.6-.6z"/>`,
  help: `<path ${L} fill="none" stroke-width="6" d="M13 14c0-9 15-9 14 0 0 6-7 5-7 12"/><circle cx="20" cy="34" r="3.4" fill="#3a1f5c"/>`,
  music: `<path ${L} fill="#fff" d="M14 28V8l18-3v20"/><ellipse ${L} fill="#fff" cx="10" cy="29" rx="5" ry="4"/><ellipse ${L} fill="#fff" cx="28" cy="26" rx="5" ry="4"/>`,
  sound: `<path ${L} fill="#fff" d="M5 15h7l10-9v28l-10-9H5z"/><path ${L} fill="none" d="M28 14q5 6 0 12M32 9q9 11 0 22"/>`,
};
const icon = (k, label, color, onclick) => { const s = el('span', { innerHTML: `<svg viewBox="0 0 40 40" aria-hidden="true">${ICONS[k]}</svg>` }), b = el('button', { className: 'icon', onclick }, s, label); b.dataset.k = k; s.style.setProperty('--c', color); return b; };
function picture(fn, scale, dy, theme = 'lagoon') {
  const c = el('canvas', { width: 280, height: 200 }), q = c.getContext('2d'), s = THEMES[theme].sky, gr = q.createLinearGradient(0, 0, 0, 200);
  gr.addColorStop(0, s[0]); gr.addColorStop(1, s[1]); q.fillStyle = gr; q.fillRect(0, 0, 280, 200); q.translate(140, dy); q.scale(scale, scale); paintSoon(() => fn(q)); return c;
}
// Menus open at once: pictures are painted for a few milliseconds at a time, and the rest follow while the tank keeps moving
let easel = [], spent = 0, painting = 0;
function paintSoon(job) { if (!easel.length && spent < 8) { const a = performance.now(); job(); spent += performance.now() - a; } else easel.push(job); if (!painting) painting = setTimeout(paintNext, 0); }
function paintNext() { painting = 0; spent = 0; const a = performance.now(); while (easel.length && performance.now() - a < 8) easel.shift()(); if (easel.length) painting = setTimeout(paintNext, 4); }
const fishPic = (kind, look, hat) => picture(q => drawFish(q, kind, 1, { happy: true, look, hat }), hat ? 1.2 : 1.4, hat ? 116 : 100);
const card = (pic, name, note, ...rest) => el('div', { className: 'card' }, pic, el('b', { textContent: name }), el('small', { textContent: note }), ...rest);
const grid = (...k) => el('div', { className: 'grid' }, ...k);

/* ---------- panels ---------- */
const SMALL = ['one', 'tricks', 'practice', 'check', 'piece'];
function show(name, arg) {
  if (name !== 'check') check = null; if (name !== 'practice') practice = null; if (!SMALL.includes(name) && name !== 'pair' && name !== 'dress') selected = null;
  openMenu(false); easel = []; view = name; panel.replaceChildren(); panel.hidden = !name; panel.className = SMALL.includes(name) ? 'small' : ''; if (!name) return; panel.scrollTop = 0;
  const title = t => panel.append(el('h2', { textContent: t }), el('button', { className: 'close', textContent: 'Close', onclick: () => show(null) })), text = t => panel.append(el('p', { textContent: t }));
  const f = mine().fish.find(f => f.id === selected); if (['one', 'tricks', 'pair', 'dress'].includes(name) && !f) return show(null);
  const buyBtn = (o, name, fn) => S.level < o.lvl ? btn(`Level ${o.lvl}`, null, '', { disabled: true, ariaLabel: `${name} unlocks at level ${o.lvl}` }) : btn(o.cost ? `${o.cost} coins` : 'Free', fn, S.coins >= o.cost ? 'go' : '', { ariaLabel: o.cost ? `Buy ${name} for ${o.cost} coins` : `Add ${name} for free` });
  if (name === 'fish') { title('Fish shop'); panel.append(grid(...shopList(SPECIES).map(([k, s]) => card(fishPic(k), s.name, s.note, buyBtn(s, s.name, () => buyFish(k)))), eggCard())); }
  else if (name === 'decor') { title('Decorations'); text('Pretty tanks make happier fish. Drag pieces around with the Hand.'); panel.append(grid(...shopList(DECOR).map(([k, d]) => card(picture(q => drawDecor(q, k, 1), 1.2, 184), d.name, `+${d.joy} happiness${d.tip ? '. ' + d.tip : ''}`, buyBtn(d, d.name, () => buyDecor(k)))))); }
  else if (name === 'mine') { title(`My fish (${mine().fish.length} of ${capacity()})`); if (!mine().fish.length) text('This tank is empty. Pick someone from the fish shop!'); panel.append(grid(...mine().fish.map(f => card(fishPic(f.kind, f.look, f.hat), f.name, `${RANKS[f.rank]} ${kindName(f)}`, btn('Say hi', () => openFish(f), '', { ariaLabel: `Open ${f.name}` }))))); }
  else if (name === 'tanks') {
    title('My tanks');
    panel.append(grid(...TANKS.map((o, i) => { const t = S.tanks[i], th = t ? t.theme : Object.keys(THEMES)[i], pic = el('canvas', { width: 280, height: 200 }); paintSoon(() => drawScene(pic.getContext('2d'), 280, 200, .45, 3, th)); return card(pic, `Tank ${i + 1}`, t ? `${t.fish.length} fish, ${Math.round(cleanOf(t) * 100)}% clean` : 'A whole new home', t ? btn(i === S.cur ? 'You are here' : 'Go', () => goTank(i), 'go', { disabled: i === S.cur, ariaLabel: `Go to tank ${i + 1}` }) : i > S.tanks.length ? btn('Later', null, '', { disabled: true }) : buyBtn(o, `tank ${i + 1}`, () => buyTank(i))); })));
    text('Scenery for this tank:'); panel.append(el('div', { className: 'acts' }, ...Object.entries(THEMES).map(([k, t]) => btn(t.name, () => { mine().theme = k; save(); show('tanks'); }, mine().theme === k ? 'go' : '', { ariaPressed: mine().theme === k }))));
  } else if (name === 'one') {
    title(f.name); panel.append(fishPic(f.kind, f.look, f.hat)); panel.lastChild.style.cssText = 'width:100%;height:130px;object-fit:cover;border-radius:18px'; const top = f.rank === RANKS.length - 1;
    text(`${RANKS[f.rank]} ${kindName(f)}. ${moodWord(f)}.`); if (HATS[f.hat]) text(`${HATS[f.hat].name}: +${HATS[f.hat].more}% coins`); text(`Swimming speed: ${paceWord(f.kind).toLowerCase()}`); text(f.growth >= 1 ? 'Fully grown' : `Growing: ${Math.floor(f.growth * 100)}%`); panel.append(bar(f.growth)); text(`Tummy: ${Math.round(f.food * 100)}% full. A full tummy lasts ${minSec(hungerTime(f.kind))}.`); panel.append(bar(f.food), el('div', { className: 'acts' },
      btn('Tricks', () => show('tricks'), 'go'), btn('Dress up', () => show('dress'), 'go'), btn(f.growth < 1 ? 'Breed: when grown' : f.date > 0 ? `Breed in ${Math.ceil(f.date)}s` : 'Breed', () => show('pair'), '', { disabled: f.growth < 1 || f.date > 0 }),
      btn(top ? 'Superstar!' : f.growth < .5 ? 'Star test: too young' : f.rest > 0 ? `Star test in ${Math.ceil(f.rest)}s` : 'Star test', () => startCheck(f), '', { disabled: top || f.growth < .5 || f.rest > 0 }),
      btn('Rename', () => rename(f)), ...(S.tanks.length > 1 ? [btn('Move tank', () => moveFish(f))] : []), btn(`Sell for ${price(f)}`, () => sell(f))));
  } else if (name === 'piece') {
    const d = arg; title(DECOR[d.kind].name); text(`+${DECOR[d.kind].joy} happiness`); const back = Math.round(DECOR[d.kind].cost / 2);
    panel.append(el('div', { className: 'acts' }, ...(DECOR[d.kind].light ? [btn(d.off ? 'Turn on' : 'Turn off', () => { flick(d); show('piece', d); }, 'go')] : []), btn(back ? `Sell for ${back}` : 'Put away', () => { mine().decor = mine().decor.filter(x => x !== d); if (back) earn(back, d.x * W, floorY() - 40); save(); show(null); })));
  } else if (name === 'tricks') {
    title(`${f.name}'s tricks`); text(f.growth < .4 ? 'Too little to train. Try again at 40% growth.' : f.tired > 0 ? `Resting for ${Math.ceil(f.tired)}s.` : 'Watch the arrows, then repeat them. A trained fish shows off a trick every 30 seconds.');
    for (const [k, label] of Object.entries(TRICKS)) { const lv = f.tricks[k] || 0; panel.append(el('div', { className: 'row' }, el('div', {}, el('b', { textContent: label }), el('small', { textContent: lv === 3 ? 'Mastered!' : `Skill ${lv} of 3` })), ...(lv ? [btn('Do it!', () => perform(f, k), 'go', { ariaLabel: `Do ${label}` })] : []), ...(lv < 3 ? [btn('Train', () => startPractice(f, k), '', { ariaLabel: `Train ${label}`, disabled: f.growth < .4 || f.tired > 0 })] : []))); }
    panel.append(el('div', { className: 'acts' }, btn('Back', () => show('one'))));
  } else if (name === 'practice') {
    const k = practice; title(TRICKS[k.trick]); k.info = el('p', { textContent: 'Watch closely...', role: 'status' });
    k.keys = SIGNALS.map((s, i) => btn(s[1], () => signal(i), '', { ariaLabel: s[2], disabled: true })); panel.append(k.info, el('div', { className: 'signals' }, ...k.keys));
  } else if (name === 'pair') {
    title(`Breed ${f.name}`); const mates = mine().fish.filter(m => m !== f && m.growth >= 1 && m.date <= 0);
    text(mates.length ? 'Choose a partner. The baby blends both parents\' colors, and now and then gets a rare pattern. Two different kinds might even make a hybrid!' : 'You need another grown fish in this tank that isn\'t resting.');
    panel.append(grid(...mates.map(m => card(fishPic(m.kind, m.look, m.hat), m.name, kindName(m), btn(`${pairCost(f, m)} coins`, () => pair(f, m), 'go', { ariaLabel: `Choose ${m.name} for ${pairCost(f, m)} coins` })))), el('div', { className: 'acts' }, btn('Back', () => show('one'))));
  } else if (name === 'today') {
    title('Today'); text(`Day ${S.streak} in a row! Come back tomorrow for ${bonus(S.streak + 1)} coins.`);
    for (const q of S.quests) { const [label, goal, prize] = QUESTS[q.k]; panel.append(el('div', { className: 'row' }, el('div', {}, el('b', { textContent: label }), el('small', { textContent: `${Math.min(q.n, goal)} of ${goal}` }), bar(Math.min(1, q.n / goal))), btn(q.got ? 'Done!' : `+${prize}`, () => { q.got = true; earn(prize); addXp(12); beep([523, 659, 784]); save(); show('today'); }, 'go', { disabled: q.got || q.n < goal, ariaLabel: q.got ? 'Collected' : `Collect ${prize} coins` }))); }
    text(S.stage > 0 ? `The next show can start in ${Math.ceil(S.stage / 60)} min.` : 'Fish that know tricks can put on a show!'); panel.append(btn('Put on a show', putOnShow, 'go', { disabled: S.stage > 0 }));
  } else if (name === 'check') {
    title('Star test'); const zone = el('div', { className: 'zone' }), pin = el('div', { className: 'pin' }), go = btn('Now!', hit, 'go'); check.zoneEl = zone; check.pin = pin; check.info = el('p'); placeZone();
    text('Press Now when the marker is in the green. Three hits wins a new rank.'); panel.append(el('div', { className: 'meter' }, zone, pin), check.info, go); go.focus();
  } else if (EXTRA[name]) EXTRA[name](title, text, f);
  else {
    title('How to play');
    for (const t of ['Your sand starts empty, so build it your way! Open Decorate: the basics are free.', 'Feed: tap the water to sprinkle food. Snacks left on the sand can sometimes grow algae.', 'Pricier fish get hungry sooner, from every 1:30 down to every 0:45.', 'Scrub: rub algae off the glass.', 'Hand: pop coin bubbles, tap a fish to open it, and drag or tap decorations.', 'Lamps and other lights: tap to switch them on or off, or press and hold to sell. They look best in Midnight Glow.', 'Pip the clam fills up with coins. Tap Pip to open the shell and collect them. A coin bobs above when the shell is full.', 'Grown fish sell for more, and so do trained fish, high ranks and rare patterns.', 'Dress up your fish: every outfit makes its wearer drop more coins.', 'Pip collects any coin you leave for 3 seconds, and Scrubby slowly eats algae. You can still do both faster yourself.', 'Pair two different kinds for a chance at a hybrid. The recipes are in Hybrids.', 'Follow the chapters in Levels for bigger prizes.', 'Eggs hatch on the sand. Tap them now and then to keep them warm.', 'Open Games for mini-games, and Badges to see what you can earn.', 'Look in Today for a daily bonus, small jobs and shows.', 'On a phone, everything else is under Menu at the top right.', 'Click anywhere outside a menu to close it. Click a tool again, right-click or press Esc to go back to the Hand.', 'Fish never die here. They only get sad until you feed them.']) text(t);
    let sure = false; panel.append(el('div', { className: 'acts' }, btn('Start over', e => { if (!sure) { sure = true; e.target.textContent = 'Really erase everything?'; return; } S = fresh(); clearTank(); daily(); save(); dockState(); show(null); })));
  }
}

/* ---------- actions ---------- */
function clearTank() { pellets = []; bubbles = []; parts = []; selected = null; }
function pay(n) { if (S.keeper) return true; if (S.coins < n) { say(`You need ${n - S.coins} more coins.`); beep([200, 160]); return false; } S.coins -= n; return true; }
function room() { if (mine().fish.length + mine().eggs.length >= capacity()) { say('This tank is full. Sell a fish, level up or use another tank.'); return false; } return true; }
function buyFish(k) { if (!room() || !pay(SPECIES[k].cost)) return; const f = newFish(k); f.y = .12; mine().fish.push(f); sparkle(f); beep([330, 440, 554]); say(`Welcome home, ${f.name}!`); save(); show(null); addXp(5); }
function buyDecor(k) { if (mine().decor.length >= 14) return say('The sand is full. Tap a piece to sell it.'); if (!pay(DECOR[k].cost)) return; const d = { kind: k, x: rnd(.12, .8), y: rnd(-.035, .05) }; mine().decor.push(d); burst('star', d.x * W, floorY() - 50, 16); beep([330, 440, 554]); say(`${DECOR[k].name} placed. Drag it where you like.`); save(); show(null); if (DECOR[k].cost) addXp(8); }
function buyTank(i) { if (!pay(TANKS[i].cost)) return; S.tanks.push(newTank(Object.keys(THEMES)[i])); goTank(i); burst('star', W / 2, H / 2, 40); say('Your new tank is ready!'); addXp(25); }
function goTank(i) { S.cur = i; clearTank(); save(); show(null); }
function moveFish(f) { const i = (S.cur + 1) % S.tanks.length; if (S.tanks[i].fish.length >= capacity()) return say(`Tank ${i + 1} is full.`); mine().fish = mine().fish.filter(x => x !== f); S.tanks[i].fish.push(f); say(`${f.name} moved to tank ${i + 1}.`); save(); show(null); }
function openFish(f) { selected = f.id; show('one'); }
function sell(f) { const p = price(f); earn(p, f.x * W, f.y * H); mine().fish = mine().fish.filter(x => x !== f); did('sell'); beep([523, 659, 784]); say(`${f.name} found a lovely new home!`); show(null); addXp(Math.round(4 + 14 * f.growth * (1 + f.rank))); save(); }
function rename(f) { const input = el('input', { value: f.name, maxLength: 16, ariaLabel: 'New name' }); view = 'rename'; panel.append(el('form', { className: 'acts', onsubmit: e => { e.preventDefault(); f.name = input.value.trim() || f.name; save(); show('one'); } }, input, btn('Save', null, 'go'))); input.select(); }
function startCheck(f) { check = { f, hits: 0, miss: 0, t: 0, pos: 0 }; show('check'); }
function placeZone() { const k = check; k.w = .28 - k.f.rank * .05 - k.hits * .02; k.z = rnd(.03, .97 - k.w); k.zoneEl.style.left = k.z * 100 + '%'; k.zoneEl.style.width = k.w * 100 + '%'; k.info.textContent = `${k.hits} of 3 hits, ${k.miss} of 2 misses`; }
function hit() {
  const k = check; if (!k) return;
  if (k.pos >= k.z && k.pos <= k.z + k.w) { k.hits++; beep([500 + k.hits * 90]); } else { k.miss++; beep([200]); }
  if (k.hits === 3) { k.f.rank++; k.f.rest = 60; sparkle(k.f); say(`${k.f.name} is now ${RANKS[k.f.rank]}!`); beep([440, 554, 659, 880]); show('one'); addXp(15); save(); }
  else if (k.miss === 2) { k.f.rest = 20; say(`So close! ${k.f.name} will try again soon.`); show('one'); } else placeZone();
}
// Trained fish do a trick on their own every 30 seconds, taking turns through the ones they know. No sound, so a full tank stays calm.
function showOff(f, dt) {
  if (f.trickIn === undefined) f.trickIn = rnd(3, 30); f.trickIn -= dt; if (f.trickIn > 0 || f.act || f.fast) return;
  const known = Object.keys(f.tricks).filter(k => f.tricks[k]); f.turn = ((f.turn || 0) + 1) % known.length; f.trickIn = 30; perform(f, known[f.turn], true);
}
function perform(f, kind, quiet) { f.act = { kind, t: 0 }; if (!quiet) beep([440, 660, 550, 880]); burst('star', f.x * W, f.y * H, 8); if (kind === 'ring') for (let i = 0; i < 16; i++) bubbles.push({ x: f.x + Math.cos(i * TAU / 16) * 80 * unit() / W, y: f.y - .08 + Math.sin(i * TAU / 16) * 80 * unit() / H, r: 8, coins: 0 }); }
function startPractice(f, trick) {
  const seq = Array.from({ length: 3 + (f.tricks[trick] || 0) }, () => Math.floor(Math.random() * 4)), k = practice = { f, trick, seq, at: 0, open: false }; show('practice');
  seq.forEach((n, i) => { setTimeout(() => { if (practice === k) { k.keys[n].classList.add('lit'); beep([330 + n * 90]); } }, 600 + i * 650); setTimeout(() => k.keys[n].classList.remove('lit'), 1030 + i * 650); });
  setTimeout(() => { if (practice === k) { k.open = true; k.keys.forEach(b => { b.disabled = false; }); k.info.textContent = 'Your turn! Same order.'; k.keys[0].focus(); } }, 600 + seq.length * 650);
}
function signal(n) {
  const k = practice; if (!k || !k.open) return; beep([330 + n * 90]);
  if (k.seq[k.at] !== n) { k.f.tired = 15; say(`Oops! ${k.f.name} got mixed up. Try again in a moment.`); return show('tricks'); }
  if (++k.at < k.seq.length) { k.info.textContent = `${k.at} of ${k.seq.length}. Keep going!`; return; }
  k.f.tricks[k.trick] = (k.f.tricks[k.trick] || 0) + 1; k.f.tired = 30; k.f.trickIn = 30; did('train'); perform(k.f, k.trick); sparkle(k.f); say(`${k.f.name} got better at the ${TRICKS[k.trick].toLowerCase()}!`); show('tricks'); addXp(12); save();
}
function putOnShow() {
  const cast = mine().fish.filter(skill); if (!cast.length) return say('Teach a fish in this tank a trick first.');
  let i = 0, total = 0; for (const f of cast) { total += Math.round(skill(f) * 6 * (1 + f.rank * .25)); for (const k in f.tricks) setTimeout(() => { if (mine().fish.includes(f)) perform(f, k); }, 300 + i++ * 500); }
  S.stage = 240; did('show'); show(null); earn(total); say(`What a show! The crowd gave you ${total} coins.`); addXp(10 + cast.length * 3); save();
}
const pairCost = (a, b) => Math.round((SPECIES[a.kind].cost + SPECIES[b.kind].cost) / 3);
function pair(a, b) {
  if (!room() || !pay(pairCost(a, b))) return;
  const la = a.look || SPECIES[a.kind], lb = b.look || SPECIES[b.kind], kid = newFish(pick([a, b]).kind), old = pick([a, b]).look, roll = Math.random();
  const pat = old && old.pat && Math.random() < .5 ? old.pat : roll < .04 ? 'stars' : roll < .12 ? 'stripes' : roll < .24 ? 'spots' : '', col = mix(la.body, lb.body, rnd(.25, .75));
  kid.look = { body: col, fin: mix(la.fin, lb.fin, rnd(.25, .75)), pat, ink: pat === 'stars' ? '#fff27a' : pick(['#fffaf0', dark(col, .45), '#ff6f86']) };
  crossBreed(a, b, kid); kid.x = (a.x + b.x) / 2; kid.y = (a.y + b.y) / 2; a.date = b.date = 180; mine().eggs.push(eggOf(kid)); sparkle(a); sparkle(b); beep([392, 523, 659, 784]); show(null);
  say(`${a.name} and ${b.name} have an egg! Tap it to keep it warm.`); addXp(5); save();
}
function did(k, n = 1) { tally(k, n); for (const q of S.quests) if (q.k === k && !q.got) { const was = q.n, goal = QUESTS[k][1]; q.n += n; if (was < goal && q.n >= goal) say('Daily job done! Collect your coins in Today.'); } dockState(); }
const bonus = n => 10 + Math.min(n, 7) * 10;
function daily() {
  const now = new Date(), today = now.toDateString(); if (S.day === today) return false; now.setDate(now.getDate() - 1);
  S.streak = S.day === now.toDateString() ? S.streak + 1 : 1; S.day = today; S.coins += bonus(S.streak); S.quests = Object.keys(QUESTS).sort(() => Math.random() - .5).slice(0, 3).map(k => ({ k, n: 0, got: false })); say(`Daily bonus: ${bonus(S.streak)} coins!`); return true;
}

/* ---------- input ---------- */
const TOOLS = { hand: ['Hand', '#ffb0bd'], feed: ['Feed', '#ffd23e'], scrub: ['Scrub', '#7fe08a'] };
for (const [k, [label, q]] of Object.entries(TOOLS)) $('#tools').append(icon(k, label, q, () => { show(null); setTool(tool === k ? 'hand' : k); }));
for (const [k, label, q] of [['today', 'Today', '#ffd23e'], ['fish', 'Fish shop', '#7fe3ee'], ['decor', 'Decorate', '#b6f0a0'], ['mine', 'My fish', '#ffc2d2'], ['tanks', 'Tanks', '#c9b5ff'], ['levels', 'Levels', '#a8ecb0'], ['hybrids', 'Hybrids', '#e2b8ff'], ['games', 'Games', '#ff9fae'], ['badges', 'Badges', '#ffe58a'], ['music', 'Music', '#9fc4ff'], ['sound', 'Sound', '#9fc4ff'], ['help', 'Help', '#fff0c8']])
  $('#dock').append(icon(k, label, q, () => { if (k === 'music') S.music = !S.music; else if (k === 'sound') S.mute = !S.mute; else return show(view === k ? null : k); dockState(); save(); }));
// On phones the menu buttons fold away behind this one
const dock = $('#dock'), menuBtn = icon('menu', 'Menu', '#ffd23e', () => { const open = !dock.classList.contains('open'); show(null); openMenu(open); }); menuBtn.id = 'menu'; menuBtn.setAttribute('aria-controls', 'dock'); menuBtn.setAttribute('aria-expanded', 'false'); dock.before(menuBtn);
function openMenu(on) { dock.classList.toggle('open', on); menuBtn.setAttribute('aria-expanded', on); }
function dockState() {
  const at = k => $(`#dock [data-k=${k}]`); for (const [k, on] of [['music', S.music], ['sound', !S.mute]]) { at(k).classList.toggle('off', !on); at(k).ariaLabel = `${k} ${on ? 'on' : 'off'}`; }
  const news = [['today', S.quests.some(q => !q.got && q.n >= QUESTS[q.k][1])], ['levels', chapterDone()]];
  for (const [t, ready] of [...news.map(([k, on]) => [at(k), on]), [menuBtn, news.some(x => x[1])]]) { const dot = t.querySelector('.dot'); if (ready && !dot) t.append(el('i', { className: 'dot' })); else if (!ready && dot) dot.remove(); }
}
function setTool(t) { tool = t; for (const b of $('#tools').children) b.setAttribute('aria-pressed', b.dataset.k === t); cv.style.cursor = t === 'scrub' ? 'none' : t === 'feed' ? 'crosshair' : 'pointer'; }
const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / W, y: (e.clientY - r.top) / H }; };
function scrub(p) {
  const t = T(), hit = t.algae.filter(a => Math.hypot((a.x - p.x) * W, (a.y - p.y) * H) < a.r * H + 34); if (!hit.length) return; for (const a of hit) a.a -= .09; if (Math.random() < .3) bubbles.push({ x: p.x, y: p.y, r: rnd(4, 10), coins: 0 });
  const gone = hit.filter(a => a.a <= .02); if (!gone.length) return; t.algae = t.algae.filter(a => a.a > .02); beep([700, 880, 1100], 'sine'); gone.forEach(a => burst('star', a.x * W, a.y * H, 10));
  earn(gone.length, p.x * W, p.y * H); did('scrub', gone.length); addXp(2 * gone.length);
}
cv.addEventListener('pointerdown', e => {
  if (e.button === 2) return; if (dock.classList.contains('open')) return openMenu(false); if (arcade) { pointer = at(e); if (arcade.kind === 'rush') rushTap(pointer); else arcade.ty = clamp(pointer.y, .1, .87); return; }
  if (view) { const big = panel.className !== 'small'; show(null); if (big) return; }
  const p = pointer = at(e), t = T(), u = unit(); try { cv.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
  if (tool === 'scrub') { drag = { scrub: true }; return scrub(p); }
  if (tool === 'feed') { if (pellets.length < 24) for (let i = 0; i < 4; i++) pellets.push({ x: clamp(p.x + rnd(-.03, .03), .03, .95), y: clamp(p.y + rnd(-.03, .03), .02, .9), age: 0, q: pick(['#ffa03c', '#ff7d5c', '#ffd23e']) }); return; }
  const dist = o => Math.hypot((o.x - p.x) * W, (o.y - p.y) * H), b = bubbles.find(b => b.coins && dist(b) < b.r * u + 12);
  if (b) { bubbles = bubbles.filter(x => x !== b); earn(b.coins, b.x * W, b.y * H); did('pop'); beep([660, 880, 1100]); return addXp(1); }
  const egg = t.eggs.find(e => Math.abs(e.x - p.x) * W < 40 * u && Math.abs(p.y * H - floorY() - e.y * H + 32 * u) < 44 * u); if (egg) return tapEgg(egg);
  const f = t.fish.filter(f => dist(f) < 60 * size(f) + 14).sort((a, b) => dist(a) - dist(b))[0]; if (f) { burst('heart', f.x * W, f.y * H - 20, 4); return openFish(f); }
  const sc = cleanerOf(t); if (dist(sc) < 34 * u) { burst('heart', sc.x * W, sc.y * H - 14, 4); beep([392, 523], 'sine'); return say(sc.eat ? 'Scrubby is busy munching algae!' : 'Scrubby says hello!'); }
  if (Math.abs(p.x - PIP) * W < 44 * u && Math.abs(p.y * H - floorY() - H * .055 + 24 * u) < 38 * u) { const n = Math.floor(S.box); if (n < 5) return say('Pip is still gathering coins. Check back soon!'); pipPaid = PAY; pipCoins = Math.ceil(clamp(n / boxMax(), 0, 1) * 9); S.box -= n; earn(n, W * PIP, floorY()); did('box'); beep([523, 659, 784]); say(`Pip saved ${n} coins for you!`); return save(); }
  const d = [...t.decor].sort((a, b) => b.y - a.y).find(d => Math.abs(d.x - p.x) * W < (d.kind === 'wheel' ? 106 : 62 * (DECOR[d.kind].big || 1)) * u && p.y * H < floorY() + d.y * H + 14 && p.y * H > floorY() + d.y * H - (d.kind === 'wheel' ? 236 : 160 * (DECOR[d.kind].big || 1)) * u); if (d) drag = { d, ox: d.x - p.x, oy: d.y - p.y, from: p, since: performance.now() }; else show(null);
});
cv.addEventListener('pointermove', e => { pointer = at(e); if (arcade) { if (arcade.kind === 'dash') arcade.ty = clamp(pointer.y, .1, .87); return; } if (!drag) return; if (drag.scrub) return scrub(pointer); if (Math.hypot((pointer.x - drag.from.x) * W, (pointer.y - drag.from.y) * H) > 6) drag.moved = true; if (drag.moved) { drag.d.x = clamp(pointer.x + drag.ox, .05, .95); drag.d.y = clamp(pointer.y + drag.oy, -.04, .08); } });
cv.addEventListener('pointerup', () => { const d = drag; drag = null; if (d && d.d) { if (d.moved) save(); else if (d.d.kind === 'wheel' && performance.now() - d.since < 500) spinWheel(d.d); else if (DECOR[d.d.kind].light && performance.now() - d.since < 500) flick(d.d); else show('piece', d.d); } });
cv.addEventListener('pointercancel', () => { drag = null; }); cv.addEventListener('pointerleave', () => { pointer = null; });
cv.addEventListener('contextmenu', e => { e.preventDefault(); if (arcade) return; show(null); setTool('hand'); });
$('#party').addEventListener('click', e => { if (e.target === e.currentTarget) e.currentTarget.hidden = true; });
addEventListener('keydown', e => { if (e.key === 'Escape') { if (arcade) return quitArcade(); if ($('#party').hidden && !view) setTool('hand'); $('#party').hidden = true; show(null); } const n = SIGNALS.findIndex(x => x[0] === e.key); if (practice && n >= 0) { e.preventDefault(); signal(n); } });

/* ---------- the keeper's door ---------- */
const DOOR = { salt: '0dc7cab911173b8a771d6e9fadcffd01', mark: '55b7257958354a20687f0c39a56519644b5a9f3e99235709b997bc32372c3490' }, PLENTY = 999999;
async function fits(word) {
  const hex = h => Uint8Array.from(h.match(/../g), x => parseInt(x, 16)), key = await crypto.subtle.importKey('raw', new TextEncoder().encode(word.trim().toLowerCase()), 'PBKDF2', false, ['deriveBits']);
  const out = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: hex(DOOR.salt), iterations: 400000 }, key, 256); return [...new Uint8Array(out)].map(x => x.toString(16).padStart(2, '0')).join('') === DOOR.mark;
}
function keeper(on) {
  if (on) { S.was = { coins: S.coins, level: S.level, xp: S.xp }; S.keeper = true; S.coins = PLENTY; S.level = 99; S.xp = 0; beep([392, 494, 587, 784, 988]); for (let i = 0; i < 70; i++) burst('confetti', rnd(0, W), rnd(-H * .4, 0), 1); say('Welcome, boss! Everything is unlocked.'); }
  else { Object.assign(S, S.was); delete S.was; S.keeper = false; shown = S.coins; say('Back to normal. Your old coins and level are back.'); } save(); show(null); dockState();
}
EXTRA.door = (title, text) => {
  if (S.keeper) { title('Admin'); text('Coins never run out and everything is unlocked.'); return panel.append(el('div', { className: 'acts' }, btn('Turn admin off', () => keeper(false)))); }
  title('Hello there'); const input = el('input', { type: 'password', autocomplete: 'off', ariaLabel: 'Passcode' }), info = el('p', { role: 'status' }), go = btn('Enter', null, 'go'); input.style.width = '240px';
  panel.append(el('form', { className: 'acts', onsubmit: async e => { e.preventDefault(); if (go.disabled) return; go.disabled = true; info.textContent = 'Checking...'; let ok = false; try { ok = await fits(input.value); } catch (err) { /* needs a secure page */ } if (view !== 'door') return; if (ok) return keeper(true); go.disabled = false; info.textContent = 'Nope.'; input.value = ''; input.focus(); beep([200, 160]); } }, input, go), info); input.focus();
};
{ let taps = []; $('h1 span').addEventListener('click', () => { const now = performance.now(); taps = taps.filter(t => now - t < 3000); taps.push(now); if (taps.length >= 7 && !arcade) { taps = []; show('door'); } }); }

/* ---------- loop ---------- */
function resize() { const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth || 1; H = cv.clientHeight || 1; cv.width = W * r; cv.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); }
let opened = false; new ResizeObserver(() => { resize(); if (opened && !arcade) draw(); }).observe(cv);
let last = performance.now(), slow = 0, shown = 0;
const HUD = ['#coins', '#level', '#clean'].map($), xpBar = $('#xp'), put = (e, v) => { if (e.was !== v) { e.was = v; e.textContent = v; } };
function frame(now) {
  if (opened && now - last < 9) return requestAnimationFrame(frame); // very fast screens: every other frame is plenty
  const dt = Math.min(.1, (now - last) / 1000); last = now; step(dt); if (S.keeper) S.coins = PLENTY; if (arcade) arcadeFrame(dt); else if (opened) draw(); opened = true; // the first frame only shows the buttons, so the page appears at once
  shown += (S.coins - shown) * Math.min(1, dt * 7); if (Math.abs(S.coins - shown) < 1) shown = S.coins; put(HUD[0], S.keeper ? '\u221e' : Math.round(shown)); put(HUD[1], S.keeper ? 'MAX' : S.level); put(HUD[2], Math.round(cleanOf(T()) * 100) + '%'); const xp = (S.xp / need() * 100).toFixed(1) + '%'; if (xpBar.was !== xp) xpBar.style.width = xpBar.was = xp;
  if (check) { check.t += dt * (.75 + check.f.rank * .2 + check.hits * .1); const m = check.t % 2; check.pos = m < 1 ? m : 2 - m; check.pin.style.left = check.pos * 100 + '%'; }
  if ((slow += dt) > 5) { slow = 0; daily(); checkBadges(); dockState(); save(); }
  requestAnimationFrame(frame);
}
setInterval(() => { if ((view === 'one' || view === 'tricks') && !panel.contains(document.activeElement) && !panel.matches(':hover')) show(view); }, 1000);
addEventListener('pagehide', save);

$('#quit').onclick = () => quitArcade();
S = load(); shown = S.coins; const away = clamp((Date.now() - S.at) / 1000, 0, 4 * 3600); if (away > 60) for (let t = 0; t < away; t += 5) live(5, true);
{ const q = $('#coinIcon').getContext('2d'); coin(q, 28, 28, 24); }
let returning = false; try { returning = !!(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY)); } catch (e) { /* storage blocked */ }
const newDay = daily(); setTool('hand'); dockState(); resize(); if (!returning) show('help'); else if (newDay) show('today'); requestAnimationFrame(frame);
