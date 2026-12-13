// CINDER LEDGER — pure game engine: seeded RNG, run/map generation, turn-based
// card combat. No DOM here, so the whole loop can be simulated headlessly in Node.
import { CARDS, ENEMIES, RELICS, POTIONS, EVENTS, REWARD_POOL, cardFx, cardCost } from './data.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hashSeed = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };

export class Rng {
  constructor(seed) { this.f = mulberry32(typeof seed === 'number' ? seed : hashSeed(seed)); }
  next() { return this.f(); }
  int(lo, hi) { return lo + Math.floor(this.f() * (hi - lo + 1)); }
  pick(arr) { return arr[Math.floor(this.f() * arr.length)]; }
  chance(p) { return this.f() < p; }
  shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(this.f() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
  weighted(pairs) { let t = pairs.reduce((s, p) => s + p[1], 0), r = this.f() * t;
    for (const [v, w] of pairs) { if ((r -= w) <= 0) return v; } return pairs[pairs.length - 1][0]; }
}

let uid = 1;
export const mkCard = (id, up = false) => ({ uid: uid++, id, up });

export const FLOORS = 13; // rows 0..11 of rooms + boss row 12

export function genMap(rng) {
  const rows = [];
  for (let r = 0; r < FLOORS - 1; r++) {
    const n = r === 0 ? 3 : rng.int(2, 4);
    const row = [];
    for (let c = 0; c < n; c++) row.push({ id: `${r}-${c}`, row: r, col: c, x: (c + 0.5) / n, type: 'battle', next: [], visited: false });
    rows.push(row);
  }
  rows.push([{ id: 'boss', row: FLOORS - 1, col: 0, x: 0.5, type: 'boss', next: [], visited: false }]);
  // edges: each node links to 1-2 nearest nodes in the next row
  for (let r = 0; r < FLOORS - 1; r++) {
    for (const node of rows[r]) {
      const targets = [...rows[r + 1]].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(targets[0].id);
      if (targets[1] && rng.chance(0.55)) node.next.push(targets[1].id);
    }
    // guarantee every next-row node is reachable
    for (const t of rows[r + 1]) {
      if (!rows[r].some(n => n.next.includes(t.id))) {
        const from = [...rows[r]].sort((a, b) => Math.abs(a.x - t.x) - Math.abs(b.x - t.x))[0];
        from.next.push(t.id);
      }
    }
  }
  // room types: floor 0 all battles, floor 11 (pre-boss) all rest, elites from floor 4
  for (let r = 1; r < FLOORS - 1; r++) for (const node of rows[r]) {
    if (r === FLOORS - 2) { node.type = 'rest'; continue; }
    node.type = rng.weighted([
      ['battle', 46], ['event', 16], ['rest', 12], ['shop', 11],
      ['elite', r >= 4 ? 13 : 0],
    ]);
  }
  // no shop/rest chains too early is fine; ensure at least one shop & elite exist
  const flat = rows.flat();
  if (!flat.some(n => n.type === 'shop')) rng.pick(flat.filter(n => n.row >= 3 && n.row <= 8)).type = 'shop';
  if (!flat.some(n => n.type === 'elite')) rng.pick(flat.filter(n => n.row >= 5 && n.row <= 9)).type = 'elite';
  return rows;
}

export function newRun(seed) {
  const rng = new Rng(seed);
  const deck = [];
  for (let i = 0; i < 4; i++) deck.push(mkCard('verdict'));
  for (let i = 0; i < 4; i++) deck.push(mkCard('brace'));
  deck.push(mkCard('kindle'), mkCard('secondwind'));
  return {
    seed, rng, screen: 'map', floor: -1, currentId: null,
    map: genMap(rng), deck, hp: 80, maxHp: 80, gold: 99,
    relics: [], potions: [null, null, null], featherUsed: false, cracked: 0, dimmed: 0,
    stats: { battles: 0, elites: 0, cardsPlayed: 0, goldEarned: 0, damageDealt: 0 },
    battle: null, reward: null, shop: null, event: null, log: [],
  };
}

export const nodeById = (run, id) => run.map.flat().find(n => n.id === id);
export function reachable(run) {
  if (run.currentId === null) return run.map[0].map(n => n.id);
  return nodeById(run, run.currentId).next;
}
export const hasRelic = (run, id) => run.relics.includes(id);
export function gainGold(run, amt) {
  const total = amt > 0 && hasRelic(run, 'coffer') ? Math.round(amt * 1.3) : amt;
  run.gold = Math.max(0, run.gold + total);
  if (total > 0) run.stats.goldEarned += total;
  return total;
}
export function heal(run, amt) { const before = run.hp; run.hp = Math.min(run.maxHp, run.hp + amt); return run.hp - before; }
export function randomRelic(run) {
  const pool = Object.keys(RELICS).filter(id => !run.relics.includes(id));
  if (!pool.length) return null;
  const id = run.rng.pick(pool);
  run.relics.push(id);
  if (id === 'thickcoat') { run.maxHp += 12; run.hp += 12; }
  return id;
}
export function randomPotion(run) {
  const slot = run.potions.indexOf(null);
  if (slot === -1) return null;
  const id = run.rng.pick(Object.keys(POTIONS));
  run.potions[slot] = id; return id;
}
export function rollCardRewards(run, n = 3, rareBoost = 0) {
  const out = [];
  while (out.length < n) {
    const rarity = run.rng.weighted([['common', 60], ['uncommon', 32], ['rare', 8 + rareBoost]]);
    const pool = REWARD_POOL.filter(id => CARDS[id].rarity === rarity && !out.includes(id));
    if (pool.length) out.push(run.rng.pick(pool));
  }
  return out;
}

// ---------------- combat ----------------
export function spawnEnemy(run, id, floorScale = 0) {
  const d = ENEMIES[id];
  const hp = run.rng.int(d.hp[0], d.hp[1]) + floorScale;
  return { id, name: d.name, shape: d.shape, hue: d.hue, hp, maxHp: hp, block: 0,
    ember: 0, cracked: 0, dimmed: 0, might: 0, moveIdx: run.rng.int(0, d.moves.length - 1),
    intent: null, elite: !!d.elite, boss: !!d.boss, enraged: false };
}
export function pickEncounter(run, node) {
  const r = node.row;
  if (node.type === 'boss') return ['finalauditor'];
  if (node.type === 'elite') return [run.rng.pick(['gildedbailiff', 'cinderwidow', 'tollkeeper'])];
  const tier = r <= 3 ? 1 : r <= 7 ? 2 : 3;
  const pool = Object.keys(ENEMIES).filter(id => ENEMIES[id].tier === tier);
  const lower = Object.keys(ENEMIES).filter(id => ENEMIES[id].tier === tier - 1);
  if (r === 0) return [run.rng.pick(pool)];
  const roll = run.rng.next();
  if (roll < 0.42) return [run.rng.pick(pool)];
  if (roll < 0.82) return [run.rng.pick(pool), run.rng.pick(lower.length ? lower : pool)];
  return [run.rng.pick(lower.length ? lower : pool), run.rng.pick(lower.length ? lower : pool), run.rng.pick(pool)];
}

export function startBattle(run, node) {
  const ids = pickEncounter(run, node);
  const scale = node.type === 'battle' ? Math.floor(node.row * 0.8) : 0;
  const b = {
    nodeType: node.type, row: node.row, turn: 0, energy: 3, maxEnergy: 3,
    drawPile: run.rng.shuffle(run.deck.map(c => ({ ...c }))), hand: [], discard: [], exhaust: [],
    block: hasRelic(run, 'ironboots') ? 8 : 0, might: hasRelic(run, 'emberheart') ? 1 : 0,
    cracked: 0, dimmed: 0, powers: [], firstAttackBonus: hasRelic(run, 'whetgem') ? 6 : 0,
    enemies: ids.map(id => spawnEnemy(run, id, scale)), over: false, won: false, fx: [],
  };
  run.battle = b;
  for (const e of b.enemies) rollIntent(run, e);
  startPlayerTurn(run, true);
  return b;
}
function rollIntent(run, e) {
  const d = ENEMIES[e.id];
  e.intent = d.moves[e.moveIdx % d.moves.length];
  e.moveIdx++;
}
export function intentInfo(e) {
  const m = e.intent; if (!m) return { label: '…', kind: 'none' };
  const atk = amt => Math.max(0, Math.floor((amt + e.might) * (e.dimmed > 0 ? 0.75 : 1)));
  switch (m.kind) {
    case 'attack': return { kind: 'attack', label: m.hits > 1 ? `${atk(m.amt)}×${m.hits}` : `${atk(m.amt)}`, desc: `Attacks for ${atk(m.amt)}${m.hits > 1 ? ` ${m.hits} times` : ''}` };
    case 'attackDebuff': return { kind: 'attack', label: `${atk(m.amt)}`, desc: `Attacks for ${atk(m.amt)} and applies ${m.samt} ${m.status === 'cracked' ? 'Cracked' : 'Dimmed'}` };
    case 'drain': return { kind: 'attack', label: `${atk(m.amt)}`, desc: `Drains ${atk(m.amt)} HP and heals itself` };
    case 'block': return { kind: 'block', label: `${m.amt}`, desc: `Gains ${m.amt} Block` };
    case 'buff': return { kind: 'buff', label: `+${m.might}`, desc: `Gains ${m.might} Might` };
    case 'debuff': return { kind: 'debuff', label: `${m.amt}`, desc: `Applies ${m.amt} ${m.status === 'cracked' ? 'Cracked' : 'Dimmed'} to you` };
    default: return { kind: 'none', label: '…' };
  }
}
function drawCards(run, n) {
  const b = run.battle;
  for (let i = 0; i < n; i++) {
    if (b.hand.length >= 10) return;
    if (!b.drawPile.length) {
      if (!b.discard.length) return;
      b.drawPile = run.rng.shuffle(b.discard); b.discard = [];
      b.fx.push({ kind: 'shuffle' });
    }
    b.hand.push(b.drawPile.pop());
  }
}
function startPlayerTurn(run, first = false) {
  const b = run.battle;
  b.turn++;
  b.block = first ? b.block : 0;
  b.energy = b.maxEnergy + (first && hasRelic(run, 'lantern') ? 1 : 0);
  if (b.powers.includes('ironOath')) b.block += 4;
  if (b.powers.includes('ironOathPlus')) b.block += 7;
  if (b.powers.includes('relentless')) b.might += 1;
  let draw = 5 + (b.powers.includes('secondBell') ? 1 : 0) + (first && hasRelic(run, 'wideledger') ? 1 : 0);
  drawCards(run, draw);
  if (run.cracked > 0) run.cracked--; // player debuffs tick down each turn
  if (run.dimmed > 0) run.dimmed--;
}
function damageEnemy(run, e, raw, source = 'card') {
  const b = run.battle;
  let amt = raw;
  if (e.cracked > 0) amt = Math.floor(amt * 1.5);
  const blocked = Math.min(e.block, amt);
  e.block -= blocked; amt -= blocked;
  e.hp -= amt;
  run.stats.damageDealt += amt;
  b.fx.push({ kind: 'hit', target: e, amt, blocked });
  if (e.boss && !e.enraged && e.hp > 0 && e.hp <= e.maxHp / 2) {
    e.enraged = true; e.might += 2; e.block += 12;
    b.fx.push({ kind: 'enrage', target: e });
  }
  return amt;
}
function damagePlayer(run, raw) {
  const b = run.battle;
  let amt = raw;
  if (run.cracked > 0) amt = Math.floor(amt * 1.5);
  const blocked = Math.min(b.block, amt);
  b.block -= blocked; amt -= blocked;
  run.hp -= amt;
  b.fx.push({ kind: 'playerHit', amt, blocked });
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenixfeather') && !run.featherUsed) {
      run.featherUsed = true; run.hp = 15; b.fx.push({ kind: 'feather' });
    } else { run.hp = 0; b.over = true; b.won = false; }
  }
  return amt;
}
const aliveEnemies = b => b.enemies.filter(e => e.hp > 0);

export function canPlay(run, card) {
  const b = run.battle;
  return b && !b.over && cardCost(card.id, card.up) <= b.energy;
}
// target: enemy object for 'enemy' cards, ignored otherwise. Returns true if played.
export function playCard(run, card, target = null) {
  const b = run.battle; if (!b || b.over) return false;
  const def = CARDS[card.id], fx = cardFx(card.id, card.up), cost = cardCost(card.id, card.up);
  if (cost > b.energy) return false;
  if (def.target === 'enemy' && (!target || target.hp <= 0)) return false;
  b.energy -= cost;
  b.hand = b.hand.filter(c => c.uid !== card.uid);
  run.stats.cardsPlayed++;
  const targets = def.target === 'all' ? aliveEnemies(b) : def.target === 'enemy' ? [target] : [];
  if (fx.dmg) {
    let bonus = b.might;
    if (def.type === 'attack' && b.firstAttackBonus) { bonus += b.firstAttackBonus; b.firstAttackBonus = 0; }
    for (const e of targets) for (let h = 0; h < (fx.hits || 1); h++) {
      let amt = fx.dmg + bonus;
      if (run.dimmed > 0) amt = Math.floor(amt * 0.75);
      damageEnemy(run, e, Math.max(0, amt));
    }
  }
  const emberAmp = b.powers.includes('emberAmp') ? 1 : 0;
  for (const e of targets) {
    if (fx.ember) { e.ember += fx.ember + emberAmp; b.fx.push({ kind: 'status', target: e, label: `Ember ${e.ember}` }); }
    if (fx.cracked) { e.cracked += fx.cracked; b.fx.push({ kind: 'status', target: e, label: `Cracked ${e.cracked}` }); }
    if (fx.dimmed) { e.dimmed += fx.dimmed; b.fx.push({ kind: 'status', target: e, label: `Dimmed ${e.dimmed}` }); }
  }
  if (fx.block) { b.block += fx.block; b.fx.push({ kind: 'blockGain', amt: fx.block }); }
  if (fx.might) { b.might += fx.might; b.fx.push({ kind: 'status', target: 'player', label: `Might ${b.might}` }); }
  if (fx.heal) { const h = heal(run, fx.heal); b.fx.push({ kind: 'heal', amt: h }); }
  if (fx.energy) b.energy += fx.energy;
  if (fx.power) { b.powers.push(fx.power); b.fx.push({ kind: 'power', label: def.name }); }
  if (fx.draw) drawCards(run, fx.draw);
  (fx.exhaust || def.type === 'power' ? b.exhaust : b.discard).push(card);
  checkBattleEnd(run);
  return true;
}
export function usePotion(run, slot) {
  const b = run.battle, id = run.potions[slot];
  if (!id || !b || b.over) return false;
  run.potions[slot] = null;
  if (id === 'heal') b.fx.push({ kind: 'heal', amt: heal(run, 14) });
  if (id === 'energy') b.energy += 2;
  if (id === 'guard') { b.block += 12; b.fx.push({ kind: 'blockGain', amt: 12 }); }
  if (id === 'draw') drawCards(run, 3);
  if (id === 'blast') for (const e of aliveEnemies(b)) damageEnemy(run, e, 12, 'potion');
  checkBattleEnd(run);
  return true;
}
function checkBattleEnd(run) {
  const b = run.battle;
  if (!b.over && aliveEnemies(b).length === 0) { b.over = true; b.won = true; }
}
export function endTurn(run) {
  const b = run.battle; if (!b || b.over) return;
  b.discard.push(...b.hand); b.hand = [];
  for (const e of aliveEnemies(b)) {
    // ember burns first
    if (e.ember > 0) {
      const burn = e.ember + (b.powers.includes('emberAmp') ? 2 : 0);
      e.ember = Math.max(0, e.ember - 1);
      b.fx.push({ kind: 'burn', target: e, amt: burn });
      e.hp -= burn; run.stats.damageDealt += burn;
      if (e.hp <= 0) { checkBattleEnd(run); continue; }
    }
    e.block = 0;
    const m = e.intent;
    const atkAmt = amt => Math.max(0, Math.floor((amt + e.might) * (e.dimmed > 0 ? 0.75 : 1)));
    if (m.kind === 'attack') for (let h = 0; h < (m.hits || 1); h++) { damagePlayer(run, atkAmt(m.amt)); if (b.over) return; }
    else if (m.kind === 'attackDebuff') { damagePlayer(run, atkAmt(m.amt)); if (b.over) return; run[m.status] += m.samt; b.fx.push({ kind: 'status', target: 'player', label: `${m.status === 'cracked' ? 'Cracked' : 'Dimmed'} ${run[m.status]}` }); }
    else if (m.kind === 'drain') { const dealt = damagePlayer(run, atkAmt(m.amt)); e.hp = Math.min(e.maxHp, e.hp + m.heal); if (b.over) return; }
    else if (m.kind === 'block') { e.block += m.amt; b.fx.push({ kind: 'enemyBlock', target: e, amt: m.amt }); }
    else if (m.kind === 'buff') { e.might += m.might; b.fx.push({ kind: 'status', target: e, label: `Might ${e.might}` }); }
    else if (m.kind === 'debuff') { run[m.status] += m.amt; b.fx.push({ kind: 'status', target: 'player', label: `${m.status === 'cracked' ? 'Cracked' : 'Dimmed'} ${run[m.status]}` }); }
    if (e.cracked > 0) e.cracked--;
    if (e.dimmed > 0) e.dimmed--;
    rollIntent(run, e);
  }
  checkBattleEnd(run);
  if (!b.over) startPlayerTurn(run);
}

// ---------------- room outcomes ----------------
export function battleReward(run, node) {
  const gold = node.type === 'elite' ? run.rng.int(55, 80) : node.type === 'boss' ? 0 : run.rng.int(18, 34);
  const reward = { gold, cards: rollCardRewards(run, 3, node.type === 'elite' ? 14 : 0),
    potion: run.rng.chance(0.4) ? run.rng.pick(Object.keys(POTIONS)) : null,
    relic: node.type === 'elite' ? randomRelic(run) : null, taken: {} };
  run.reward = reward;
  return reward;
}
export function makeShop(run) {
  const discount = hasRelic(run, 'haggle') ? 0.75 : 1;
  const price = base => Math.round(base * discount);
  const cards = rollCardRewards(run, 4, 6).map(id => ({ id, price: price({ common: 55, uncommon: 85, rare: 150 }[CARDS[id].rarity] + run.rng.int(-8, 12)), sold: false }));
  const relicPool = Object.keys(RELICS).filter(id => !run.relics.includes(id));
  const shop = { cards,
    relic: relicPool.length ? { id: run.rng.pick(relicPool), price: price(165), sold: false } : null,
    potion: { id: run.rng.pick(Object.keys(POTIONS)), price: price(48), sold: false },
    removePrice: price(75), removed: false };
  run.shop = shop;
  return shop;
}
export const pickEvent = run => run.rng.pick(EVENTS);
