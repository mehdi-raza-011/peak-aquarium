'use strict';
/* Outfits, eggs, badges and mini-games. Loaded before game.js, which calls into this file. */

/* ---------- outfits ---------- */
const HATS = {
  bow: { name: 'Polka bow', cost: 60, more: 10 }, daisy: { name: 'Daisy', cost: 60, more: 10 }, party: { name: 'Party cone', cost: 90, more: 15 }, beanie: { name: 'Bobble beanie', cost: 120, more: 20 },
  shades: { name: 'Beach shades', cost: 150, more: 25 }, straw: { name: 'Straw hat', cost: 180, more: 30 }, chef: { name: 'Chef puff', cost: 240, more: 40 }, crown: { name: 'Coral crown', cost: 500, more: 50 },
};
// An outfit adds its share of extra coins to every bubble. Part coins become a chance of a whole one, so cheap fish gain too.
const coinDrop = f => { const n = Math.max(1, Math.round(SPECIES[f.kind].sell * .04 * (1 + f.rank * .5))); return n + (HATS[f.hat] ? Math.floor(n * HATS[f.hat].more / 100 + Math.random()) : 0); };
// Where things sit on each fish: head x, y, tilt, then eye x, y, radius.
const HEADS = { blandfin: [8, -31, .1, 17, -6, 11], shrug: [12, -25, .25, 16, -5, 10], loaf: [4, -38, .05, 14, -9, 13], noodle: [36, -20, .1, 41, -4, 9], kite: [15, -31, .6, 18, -6, 10], lamp: [-4, -34, -.1, 16, -7, 12], horse: [7, -53, .05, 12, -35, 10], jelly: [0, -44, 0, 18, -10, 10], ray: [22, -20, .35, 17, -6, 10], turtle: [36, -26, -.15, 44, -9, 9] };
function drawHat(c, kind, hat, t) {
  const [x, y, a, ex, ey, er] = headOf(kind), ink = '#3a1f5c'; c.save();
  if (hat === 'shades') {
    c.translate(ex, ey); stroke(c, ink, 4, c => { c.moveTo(-er * 2.4, -4); c.lineTo(er * 1.4, -3); });
    for (const X of kind === 'jelly' ? [-26, 0] : [0]) { inked(c, '#ff6f86', c => c.roundRect(X - er * 1.25, -er, er * 2.5, er * 1.95, er * .8), ink, 2.6); shape(c, '#4a2a78', c => c.roundRect(X - er * .95, -er * .72, er * 1.9, er * 1.4, er * .6)); stroke(c, 'rgba(255,255,255,.75)', 2.4, c => { c.moveTo(X - er * .5, er * .3); c.lineTo(X, -er * .4); }); }
    return c.restore();
  }
  c.translate(x, y); c.rotate(a);
  if (hat === 'bow') { inked(c, '#ff6f9c', c => { c.moveTo(0, -4); c.bezierCurveTo(-10, -24, -30, -20, -26, -4); c.bezierCurveTo(-30, 10, -10, 12, 0, -4); c.bezierCurveTo(10, -24, 30, -20, 26, -4); c.bezierCurveTo(30, 10, 10, 12, 0, -4); }, ink); for (const [a, b] of [[-18, -9], [-14, 1], [18, -9], [14, 1]]) shape(c, '#fff', oval(a, b, 2.6, 2.6)); inked(c, '#ff9fbf', oval(0, -4, 6, 7), ink); }
  else if (hat === 'daisy') { for (let i = 0; i < 8; i++) inked(c, '#fff', oval(Math.cos(i * TAU / 8) * 11, -7 + Math.sin(i * TAU / 8) * 11, 7, 4.6, i * TAU / 8), ink, 1.8); inked(c, '#ffd23e', oval(0, -7, 7, 7), ink, 2); }
  else if (hat === 'party') { const p = poly(-17, 3, 0, -46, 17, 3); inked(c, '#37c8d8', p, ink); c.save(); c.beginPath(); p(c); c.clip(); for (let i = 0; i < 4; i++) stroke(c, i % 2 ? '#ffd23e' : '#ff8fae', 6, c => { c.moveTo(-24, -4 - i * 13); c.lineTo(24, -14 - i * 13); }); c.restore(); c.strokeStyle = ink; c.lineWidth = 2.6; c.beginPath(); p(c); c.stroke(); inked(c, '#ffd23e', star(0, -48, 10 + Math.sin(t * 4), .5), ink, 2); }
  else if (hat === 'beanie') { inked(c, '#7a6cf0', c => { c.moveTo(-23, 0); c.bezierCurveTo(-24, -38, 24, -38, 23, 0); c.closePath(); }, ink); for (const X of [-10, 0, 10]) stroke(c, '#a99dff', 2.6, c => { c.moveTo(X, -4); c.lineTo(X * .8, -24); }); inked(c, '#ffe14d', c => c.roundRect(-26, -6, 52, 11, 5), ink); inked(c, '#fff', oval(0, -33, 9, 9), ink); }
  else if (hat === 'straw') { inked(c, '#f2c766', oval(0, 1, 37, 8), ink); inked(c, '#ffdc8a', c => { c.moveTo(-19, 0); c.bezierCurveTo(-19, -32, 19, -32, 19, 0); c.quadraticCurveTo(0, 6, -19, 0); }, ink); stroke(c, '#ff6f86', 6, c => { c.moveTo(-17, -5); c.quadraticCurveTo(0, 1, 17, -5); }); }
  else if (hat === 'chef') { inked(c, '#fff', c => { c.moveTo(-15, -8); c.bezierCurveTo(-36, -14, -26, -42, -11, -34); c.bezierCurveTo(-6, -50, 12, -48, 12, -34); c.bezierCurveTo(28, -40, 34, -14, 15, -8); c.closePath(); }, ink); inked(c, '#eef2ff', c => c.roundRect(-16, -13, 32, 16, 3), ink); }
  else { inked(c, '#ffd23e', c => { c.moveTo(-21, 2); c.lineTo(-25, -24); c.lineTo(-11, -12); c.lineTo(0, -31); c.lineTo(11, -12); c.lineTo(25, -24); c.lineTo(21, 2); c.quadraticCurveTo(0, 7, -21, 2); }, ink); for (const [X, Y, q] of [[-25, -25, '#ff8fae'], [0, -32, '#ff6f86'], [25, -25, '#ff8fae'], [-11, -3, '#37c8d8'], [11, -3, '#37c8d8']]) inked(c, q, oval(X, Y, 4, 4), ink, 1.6); }
  c.restore();
}

/* ---------- eggs ---------- */
const HATCH = 90, eggOf = kid => ({ kid, warm: 0, tap: 0, x: rnd(.63, .82), y: rnd(.01, .05), a: kid.look ? kid.look.body : SPECIES[kid.kind].body, b: kid.look ? kid.look.fin : SPECIES[kid.kind].fin });
function drawEgg(c, e, t) {
  const k = e.warm / HATCH, shake = k > .75 ? Math.sin(t * 22) * .09 * Math.max(0, Math.sin(t * 2)) : Math.sin(t * 1.4) * .025, p = c2 => { c2.moveTo(0, 4); c2.bezierCurveTo(-36, 4, -30, -66, 0, -66); c2.bezierCurveTo(30, -66, 36, 4, 0, 4); };
  shape(c, '#c98f5a', oval(0, 2, 40, 11)); for (let i = -4; i <= 4; i++) stroke(c, i % 2 ? '#8dc95a' : '#5fae4e', 5, c => { c.moveTo(i * 5, 6); c.quadraticCurveTo(i * 9, 4, i * 10, -7); });
  c.save(); c.rotate(shake); shape(c, ramp(c, light(e.a, .45), -66, 4), p); c.save(); c.beginPath(); p(c); c.clip();
  stroke(c, e.b, 8, c => { for (let i = -4; i <= 4; i++) c.lineTo(i * 8, -30 + (i % 2 ? -6 : 6)); }); for (const [x, y, r] of [[-10, -50, 4.5], [8, -54, 3.5], [-14, -9, 4.5], [2, -8, 3.5], [15, -12, 4.5]]) shape(c, e.a, oval(x, y, r, r)); shape(c, 'rgba(255,255,255,.6)', oval(-9, -45, 5, 11, .3));
  if (k > .6) stroke(c, '#3a1f5c', 2.4, c => { c.moveTo(6, -66); c.lineTo(1, -55); c.lineTo(9, -48); if (k > .8) { c.lineTo(3, -39); c.lineTo(13, -33); } });
  c.restore(); c.strokeStyle = dark(e.a, .5); c.lineWidth = 2.8; c.beginPath(); p(c); c.stroke(); c.restore();
}
function warmEggs(t, dt, away) {
  const ready = []; for (const e of t.eggs) { e.warm += dt; e.tap = Math.max(0, e.tap - dt); if (e.warm >= HATCH) ready.push(e); } if (!ready.length) return;
  t.eggs = t.eggs.filter(e => !ready.includes(e));
  for (const e of ready) { Object.assign(e.kid, { x: e.x, y: .78, tx: e.x, ty: .5 }); t.fish.push(e.kid); did('hatch'); const found = discover(e.kid); if (!away && t === mine() && !arcade) { sparkle(e.kid); burst('confetti', e.x * W, H * .7, 14); beep([392, 523, 659, 784]); say(found ? `A new hybrid! Meet ${e.kid.name} the ${kindName(e.kid)}. You earned 100 coins.` : `${e.kid.name} hatched! A baby ${kindName(e.kid)}!`); addXp(15); } else if (!away) say(`An egg hatched! Say hello to ${e.kid.name}.`); }
}
function tapEgg(e) { if (e.tap > 0) return say(`This egg is cozy. It will hatch in about ${Math.ceil(HATCH - e.warm)}s.`); e.tap = 3; e.warm += 8; burst('heart', e.x * W, floorY() - 50 * unit(), 5); beep([330, 392], 'sine'); say('You warmed the egg. It will hatch a little sooner!'); }
function eggCard() { return card(picture(q => drawEgg(q, { warm: 0, a: '#b79bff', b: '#ffd23e' }, 0), 1.9, 165), 'Mystery egg', 'Any fish, with a better chance of a rare pattern!', btn('130 coins', buyEgg, S.coins >= 130 ? 'go' : '', { ariaLabel: 'Buy Mystery egg for 130 coins' })); }
function buyEgg() {
  if (!room() || !pay(130)) return; const can = shopList(SPECIES).map(x => x[0]).filter(k => SPECIES[k].lvl <= S.level + 1), kid = newFish(pick(can.slice(-5))), roll = Math.random(), pat = roll < .08 ? 'stars' : roll < .22 ? 'stripes' : roll < .42 ? 'spots' : '', col = pick(['#ff9f45', '#ff6fa8', '#6fe0d0', '#8a5cf0', '#8fd64f', '#4f8dff', '#ffd23e']);
  kid.look = { body: col, fin: pick(['#ffd84d', '#ff8a5c', '#a9f0ff', '#ff9be0', '#b6ec6a']), pat, ink: pat === 'stars' ? '#fff27a' : pick(['#fffaf0', dark(col, .45)]) }; mine().eggs.push(eggOf(kid)); beep([330, 440, 554]); say('Tap the egg with the Hand to keep it warm!'); save(); show(null);
}

/* ---------- badges ---------- */
const stat = k => S.stats[k] || 0;
const BADGES = {
  feed: ['Snack Captain', 'Serve 100 snacks', 100, 80, () => stat('feed')], scrub: ['Squeaky Clean', 'Clear 25 algae spots', 25, 80, () => stat('scrub')], pop: ['Bubble Boss', 'Pop 60 coin bubbles', 60, 80, () => stat('pop')], sell: ['Friendly Shopkeeper', 'Sell 15 fish', 15, 100, () => stat('sell')],
  hatch: ['Egg Whisperer', 'Hatch 5 eggs', 5, 120, () => stat('hatch')], train: ['Top Trainer', 'Finish 12 trick lessons', 12, 120, () => stat('train')], show: ['Showtime', 'Put on 5 shows', 5, 100, () => stat('show')], cross: ['Matchmaker', 'Pair different kinds 8 times', 8, 150, () => stat('cross')],
  kinds: ['Full House', 'Own 6 kinds of fish at once', 6, 200, () => new Set(S.tanks.flatMap(t => t.fish.map(f => f.kind))).size], hats: ['Dressed to Swim', 'Collect 4 outfits', 4, 100, () => S.wardrobe.length], rush: ['Rush Hero', 'Score 80 in Bubble Rush', 80, 100, () => S.best.rush || 0], level: ['Big Splash', 'Reach level 10', 10, 300, () => S.level],
};
function drawBadge(c, k, won) {
  const q = won ? '#ffd23e' : '#d6cfe0', r = won ? '#ff6f86' : '#bbb2c9', ink = won ? '#3a1f5c' : '#9b90ad'; for (const s of [-1, 1]) inked(c, r, poly(s * 6, 20, s * 32, 14, s * 38, 62, s * 24, 52, s * 13, 64), ink);
  inked(c, q, c => { for (let i = 0; i < 24; i++) { const a = i * TAU / 24, R = i % 2 ? 40 : 46; c.lineTo(Math.cos(a) * R, Math.sin(a) * R - 8); } c.closePath(); }, ink); inked(c, won ? '#fff3b8' : '#ebe6f0', oval(0, -8, 32, 32), ink, 2);
  c.save(); c.translate(0, -8); if (!won) c.globalAlpha = .3;
  if (k === 'feed') for (const [x, y] of [[-10, 6], [9, 8], [0, -9]]) inked(c, '#ffa03c', oval(x, y, 9, 7), ink, 2); else if (k === 'scrub') inked(c, '#7fe08a', c => c.roundRect(-20, -12, 40, 24, 7), ink); else if (k === 'pop') { inked(c, '#bdf4ff', oval(0, 0, 19, 19), ink); shape(c, '#fff', oval(-7, -8, 5, 3.4)); } else if (k === 'sell') coin(c, 0, 0, 19);
  else if (k === 'hatch') { c.translate(0, 22); c.scale(.65, .65); drawEgg(c, { warm: 60, a: '#b79bff', b: '#ff8fae' }, 0); } else if (k === 'train') inked(c, '#b79bff', star(0, 1, 23), ink); else if (k === 'show') { inked(c, '#ff8a5c', poly(-20, -14, 20, -14, 12, 16, -12, 16), ink); inked(c, '#fff', star(0, -1, 9), ink, 1.6); } else if (k === 'cross') inked(c, '#ff6f9c', heart(0, 1, 17), ink);
  else if (k === 'hats') { c.translate(0, 13); c.translate(0, 44); drawHat(c, 'jelly', 'crown', 0); } else if (k === 'rush') inked(c, '#37c8d8', poly(4, -22, -14, 4, -1, 4, -5, 22, 14, -5, 2, -5), ink); else { c.scale(.42, .42); drawFish(c, k === 'level' ? 'ray' : 'blandfin', 1, { happy: true }); }
  c.restore();
}
function tally(k, n = 1) { S.stats[k] = stat(k) + n; checkBadges(); }
function checkBadges() { for (const [k, [name, , goal, prize, val]] of Object.entries(BADGES)) if (!S.badges[k] && val() >= goal) { S.badges[k] = true; S.coins += prize; say(`New badge: ${name}! You earned ${prize} coins.`); beep([523, 659, 784, 1047]); burst('star', W / 2, H * .4, 24); } }

/* ---------- panels ---------- */
let racer = 0;
const gameFish = () => mine().fish[racer % Math.max(1, mine().fish.length)] || newFish('blandfin', 1), paid = () => Math.max(0, 6 - (S.plays.day === S.day ? S.plays.n : 0));
const EXTRA = {
  games(title, text) {
    title('Mini-games'); text(paid() ? `You can win coins in ${paid()} more games today.` : 'You\'ve won all of today\'s game coins. You can still play for a high score!');
    const f = gameFish(), pic = (theme, fn) => { const c = el('canvas', { width: 280, height: 200 }), q = c.getContext('2d'); paintSoon(() => { drawScene(q, 280, 200, .4, 4, theme); fn(q); }); return c; };
    panel.append(el('div', { className: 'grid wide' },
      card(pic('sunset', q => { for (const [x, y, r, k] of [[70, 80, 28, 0], [140, 120, 36, 1], [215, 70, 26, 2], [195, 145, 20, 0]]) rushBubble(q, x, y, r, k); }), 'Bubble Rush', `Pop as many as you can in 30 seconds. Watch out for urchins! Best: ${S.best.rush || 0}`, btn('Play', () => startArcade('rush'), 'go', { ariaLabel: 'Play Bubble Rush' })),
      card(pic('kelp', q => { q.save(); q.translate(90, 100); q.scale(.8, .8); drawFish(q, f.kind, 1, { happy: true, look: f.look, hat: f.hat }); q.restore(); inked(q, '#fff27a', star(175, 75, 15), '#d98a1c', 2); urchin(q, 220, 130, 20, 1); }), 'Current Dash', `Ride the current, grab stars and dodge urchins. Best: ${S.best.dash || 0}`, btn(`Swimmer: ${f.name}`, () => { racer++; show('games'); }), btn('Play', () => startArcade('dash'), 'go', { ariaLabel: 'Play Current Dash' }))));
  },
  badges(title, text) {
    title(`Badges (${Object.keys(S.badges).length} of ${Object.keys(BADGES).length})`); text('Earn a badge and you get coins straight away.');
    panel.append(grid(...Object.entries(BADGES).map(([k, [name, note, goal, prize, val]]) => { const won = S.badges[k], pic = picture(q => drawBadge(q, k, won), 1.35, 90, won ? 'sunset' : 'lagoon'); return card(pic, name, note, won ? el('small', { textContent: 'Earned!' }) : el('small', { textContent: `${Math.min(goal, val())} of ${goal}, wins ${prize} coins` }), bar(won ? 1 : Math.min(1, val() / goal))); })));
    panel.querySelectorAll('.bar').forEach(b => { b.style.width = '100%'; });
  },
  dress(title, text, f) {
    title(`Dress up ${f.name}`); text('Outfits make a fish drop more coins. Buy one once and all your fish can wear it.');
    panel.append(grid(...Object.entries(HATS).map(([k, h]) => { const own = S.wardrobe.includes(k), on = f.hat === k; return card(picture(q => drawFish(q, f.kind, 1, { happy: true, look: f.look, hat: k }), 1.15, 120), h.name, `+${h.more}% coins${on ? ', wearing it now' : own ? ', yours' : ''}`, own ? btn(on ? 'Take off' : 'Wear', () => wear(f, on ? null : k), 'go', { ariaLabel: `${on ? 'Take off' : 'Wear'} ${h.name}` }) : btn(`${h.cost} coins`, () => { if (!pay(h.cost)) return; S.wardrobe.push(k); beep([330, 440, 554]); wear(f, k); checkBadges(); }, S.coins >= h.cost ? 'go' : '', { ariaLabel: `Buy ${h.name} for ${h.cost} coins` })); })), el('div', { className: 'acts' }, btn('Back', () => show('one'))));
  },
};
function wear(f, k) { f.hat = k; if (k) { sparkle(f); say(`${f.name} looks fabulous and drops ${HATS[k].more}% more coins!`); } save(); show('dress'); }

/* ---------- mini-games ---------- */
let arcade = null;
const RUSH = [['#ff8fae', 1], ['#7fe08a', 1], ['#7fc8ff', 1], ['#ffe14d', 5]];
function rushBubble(c, x, y, r, k) { if (k === 4) return urchin(c, x, y, r * .8, 1); const q = RUSH[k][0]; inked(c, q + 'bb', oval(x, y, r, r), dark(q, .4), 2.4); if (k === 3) inked(c, '#fff', star(x, y + 1, r * .55), dark(q, .4), 1.8); shape(c, 'rgba(255,255,255,.85)', oval(x - r * .4, y - r * .45, r * .24, r * .15, -.7)); }
function urchin(c, x, y, r, t) { for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + Math.sin(t * 2) * .1; stroke(c, '#3a1f5c', 4, c => { c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5); }); } inked(c, ramp(c, '#8a4fd3', y - r, y + r), oval(x, y, r, r), '#3a1f5c'); for (const s of [-1, 1]) { shape(c, '#fff', oval(x + s * r * .36, y - r * .08, r * .25, r * .28)); shape(c, '#3a1f5c', oval(x + s * r * .32, y - r * .03, r * .13, r * .16)); stroke(c, '#3a1f5c', 2.4, c => { c.moveTo(x + s * r * .14, y - r * .3); c.lineTo(x + s * r * .6, y - r * .48); }); } stroke(c, '#3a1f5c', 2.2, c => c.arc(x, y + r * .55, r * .22, Math.PI + .3, -.3)); }
function startArcade(kind) {
  show(null); parts = []; const f = gameFish(); arcade = { kind, f, t: 0, score: 0, combo: 0, items: [], next: 0, y: .5, ty: .5, lives: 3, safe: 0, wait: 2.4, over: false };
  $('#arcade').hidden = false; document.body.classList.add('playing'); cv.style.cursor = 'pointer'; $('#quit').focus();
}
function quitArcade() { arcade = null; parts = []; $('#arcade').hidden = true; $('#result').hidden = true; document.body.classList.remove('playing'); setTool('hand'); }
function endArcade(won) {
  const a = arcade; a.over = true; const raw = a.kind === 'rush' ? Math.min(60, Math.round(a.score * .5)) : Math.min(70, a.score * 2 + (won ? 15 : 0)), prize = paid() ? raw : 0, record = a.score > (S.best[a.kind] || 0);
  if (record) S.best[a.kind] = a.score; if (S.plays.day !== S.day) S.plays = { day: S.day, n: 0 }; S.plays.n++; S.coins += prize; did('game');
  const again = btn('Play again', () => { $('#result').hidden = true; startArcade(a.kind); }, 'go');
  $('#result').replaceChildren(el('strong', { textContent: a.kind === 'rush' ? 'Time\'s up!' : won ? 'You made it!' : 'Great swim!' }), el('p', { textContent: `Score: ${a.score}${record ? '. New best!' : ''}` }), el('p', { textContent: prize ? `You won ${prize} coins.` : raw ? 'No game coins left today, but nice playing!' : 'Give it another go!' }), el('div', { className: 'acts' }, again, btn('Back to my tank', quitArcade)));
  $('#result').hidden = false; again.focus(); beep([392, 494, 587, 784]); for (let i = 0; i < 40; i++) burst('confetti', rnd(0, W), rnd(-H * .3, 0), 1); addXp(10); save();
}
function rushTap(p) {
  const a = arcade; if (a.over || a.wait > 0) return; const hit = [...a.items].reverse().find(b => Math.hypot(b.x * W - p.x * W, b.y * H - p.y * H) < b.r * unit() + 8); if (!hit) { a.combo = 0; return; }
  a.items = a.items.filter(b => b !== hit); const x = hit.x * W, y = hit.y * H;
  if (hit.k === 4) { a.combo = 0; a.score = Math.max(0, a.score - 5); beep([180, 140]); return floatText('-5', x, y); }
  a.combo++; const n = RUSH[hit.k][1] * (a.combo >= 20 ? 3 : a.combo >= 8 ? 2 : 1); a.score += n; beep([420 + Math.min(a.combo, 20) * 28], 'sine'); burst('star', x, y, 5); floatText(`+${n}`, x, y);
}
const floatText = (text, x, y) => parts.push({ type: 'text', text, x, y, vx: 0, vy: -60, t: 0, life: .7, r: 24 });
function arcadeFrame(dt) {
  const a = arcade, u = unit(), dash = a.kind === 'dash'; drawScene(g, W, H, u, clock, dash ? 'kelp' : 'sunset');
  if (a.wait > 0) a.wait -= dt; else if (!a.over) {
    a.t += dt; a.next -= dt;
    if (!dash) {
      if (a.next <= 0) { a.next = Math.max(.16, .42 - a.t * .009); const q = Math.random(); a.items.push({ x: rnd(.06, .94), y: 1.05, r: rnd(24, 42), k: q < .15 ? 4 : q < .24 ? 3 : Math.floor(rnd(0, 3)), v: rnd(.16, .26) + a.t * .005, w: rnd(0, 9) }); }
      for (const b of a.items) { b.y -= b.v * dt; b.x += Math.sin(clock * 2 + b.w) * dt * .03; } a.items = a.items.filter(b => b.y > -.1); if (a.t >= 30) endArcade(true);
    } else {
      const v = .32 + a.t * .009; if (a.next <= 0) { a.next = Math.max(.36, .8 - a.t * .009); const lane = rnd(.14, .84), foe = Math.random() < .48; if (foe) a.items.push({ x: 1.1, y: lane, foe, r: rnd(20, 32) }); else for (let i = 0; i < 3; i++) a.items.push({ x: 1.1 + i * .07, y: clamp(lane + Math.sin(i) * .05, .12, .86), r: 17 }); }
      if (a.key) a.ty = clamp(a.ty + a.key * dt * .95, .1, .87); a.y += (a.ty - a.y) * Math.min(1, dt * 9); a.safe = Math.max(0, a.safe - dt);
      for (const b of a.items) { b.x -= v * dt; if (Math.hypot((b.x - .2) * W, (b.y - a.y) * H) < (b.r + (b.foe ? 25 : 40)) * u && !b.gone) { if (!b.foe) { b.gone = true; a.score++; beep([660, 880], 'sine'); burst('star', b.x * W, b.y * H, 5); } else if (!a.safe) { a.lives--; a.safe = 1.6; beep([200, 150]); floatText('Ouch!', W * .2, a.y * H - 50); if (!a.lives) { endArcade(false); break; } } } }
      a.items = a.items.filter(b => !b.gone && b.x > -.1); if (!a.over && a.t >= 50) endArcade(true);
    }
  }
  for (const b of a.items) if (!dash) rushBubble(g, b.x * W, b.y * H, b.r * u, b.k); else if (b.foe) urchin(g, b.x * W, b.y * H, b.r * u, clock); else inked(g, '#fff27a', star(b.x * W, b.y * H, b.r * u), '#d98a1c', 2.4);
  if (dash) { for (let i = 0; i < 9; i++) { const x = W - ((clock * 460 + i * 211) % (W + 200)), y = H * (.12 + (i * .37 % 1) * .7); stroke(g, 'rgba(255,255,255,.4)', 3, c => { c.moveTo(x, y); c.lineTo(x + 70 * u, y); }); } g.save(); g.translate(W * .2, a.y * H); g.rotate(clamp((a.ty - a.y) * 3, -.5, .5)); g.scale(u * .85, u * .85); g.globalAlpha = a.safe && Math.sin(clock * 24) > 0 ? .35 : 1; drawFish(g, a.f.kind, clock * 1.8, { happy: !a.safe, sad: !!a.safe, look: a.f.look, hat: a.f.hat }); g.restore(); }
  drawParts();
  if (a.wait > 0) { const n = Math.ceil(a.wait / .8); g.font = `700 ${90 * u}px "Trebuchet MS"`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 16 * u; g.strokeStyle = '#3a1f5c'; g.fillStyle = '#ffd23e'; g.strokeText(n, W / 2, H * .42); g.fillText(n, W / 2, H * .42); g.font = `700 ${Math.max(18, 26 * u)}px "Trebuchet MS"`; g.lineWidth = 8; const s = dash ? 'Move up and down to steer' : 'Pop bubbles, skip the urchins'; g.strokeText(s, W / 2, H * .55); g.fillStyle = '#fff'; g.fillText(s, W / 2, H * .55); }
  $('#score').textContent = `Score ${a.score}${!dash && a.combo >= 8 ? (a.combo >= 20 ? '  x3!' : '  x2!') : ''}`; $('#time').textContent = `${Math.max(0, Math.ceil((dash ? 50 : 30) - a.t))}s${dash ? `, ${a.lives} ${a.lives === 1 ? 'life' : 'lives'}` : ''}`;
}
addEventListener('keydown', e => { if (!arcade || arcade.kind !== 'dash') return; if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { arcade.key = e.key === 'ArrowUp' ? -1 : 1; e.preventDefault(); } });
addEventListener('keyup', e => { if (arcade && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) arcade.key = 0; });
