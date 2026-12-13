// CINDER LEDGER — UI: title, branching map, card combat, rewards, rest, shop,
// events, deck view, victory/defeat. Renders engine state; all rules live in engine.js.
import { CARDS, RELICS, POTIONS, cardFx, cardCost } from './data.js';
import * as E from './engine.js';
import { glyph, creature, collector, backdrop } from './art.js';

const stage = document.getElementById('stage');
const params = new URLSearchParams(location.search);
let run = null, overlay = null, selectedUid = null, busy = false, toastMsg = null;
let eventResult = null, pickMode = null, soundOn = true, audioCtx = null;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function beep(freq = 440, dur = 0.09, type = 'triangle', vol = 0.05) {
  if (!soundOn) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch { /* sound is optional */ }
}
const sfx = { card: () => beep(620, .08), hit: () => beep(160, .14, 'sawtooth', .06), hurt: () => beep(110, .18, 'sawtooth', .07),
  coin: () => { beep(990, .07); setTimeout(() => beep(1320, .1), 70); }, win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .16), i * 110)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => beep(f, .2), i * 140)) };

function fit() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.transform = `scale(${s})`;
}
addEventListener('resize', fit); fit();

function toast(msg) { toastMsg = msg; render(); setTimeout(() => { if (toastMsg === msg) { toastMsg = null; render(); } }, 2400); }

// ---------- shared pieces ----------
function cardHTML(card, opts = {}) {
  const def = CARDS[card.id], fx = cardFx(card.id, card.up), cost = cardCost(card.id, card.up);
  const playable = opts.playable !== false;
  return `<div class="card rarity-${def.rarity} type-${def.type} ${opts.small ? 'small' : ''} ${playable ? '' : 'unplayable'} ${opts.selected ? 'selected' : ''}"
    ${opts.attrs || ''} ${opts.style ? `style="${opts.style}"` : ''} title="${esc(def.name)}${card.up ? '+' : ''} — ${esc(def.text(fx))}">
    <div class="cost">${cost}</div>
    <div class="cname">${esc(def.name)}${card.up ? ' <span class="plus">+</span>' : ''}</div>
    <div class="cart" style="background:linear-gradient(160deg,hsl(${def.hue} 55% 30%),hsl(${(def.hue + 40) % 360} 60% 14%))">
      ${glyph(def.glyph, opts.small ? 44 : 58, `hsl(${def.hue} 90% 78%)`)}</div>
    <div class="ctype">${def.type} · ${def.rarity}</div>
    <div class="ctext">${esc(def.text(fx))}</div></div>`;
}
function topbar() {
  if (!run) return '';
  const relics = run.relics.map(id => `<div class="relic-chip" title="${esc(RELICS[id].name)} — ${esc(RELICS[id].text)}">${glyph(RELICS[id].glyph, 21, `hsl(${RELICS[id].hue} 85% 72%)`)}</div>`).join('');
  const potions = run.potions.map((id, i) => id
    ? `<div class="potion-chip usable" data-act="potion" data-i="${i}" title="${esc(POTIONS[id].name)} — ${esc(POTIONS[id].text)}">${glyph(POTIONS[id].glyph, 21, `hsl(${POTIONS[id].hue} 90% 72%)`)}</div>`
    : `<div class="potion-chip empty" title="Empty potion slot">${glyph('drop', 18, '#6a6a7a')}</div>`).join('');
  return `<div class="topbar">
    <div class="tb-item tb-hp">${glyph('heart', 22, '#ff8d7a')} ${run.hp}<small>/ ${run.maxHp} HP</small></div>
    <div class="tb-item tb-gold">${glyph('coin', 22, '#ffd76a')} ${run.gold}</div>
    <div class="tb-item tb-floor">${glyph('map', 21, '#a8c8e8')} <small>FLOOR</small> ${Math.max(0, run.floor + 1)}<small>/ 13</small></div>
    <div style="display:flex;gap:7px">${relics}</div>
    <div class="tb-spacer"></div>
    <div style="display:flex;gap:7px">${potions}</div>
    <button class="tb-btn" data-act="deck">Deck (${run.deck.length})</button>
    <button class="tb-btn" data-act="help">How to play</button>
    <button class="tb-btn" data-act="sound" title="Toggle sound">${soundOn ? '♪' : '✕'}</button>
  </div>`;
}

// ---------- screens ----------
function titleScreen() {
  const fan = ['finalaudit', 'emberlash', 'aegis'].map((id, i) =>
    cardHTML({ id, up: i === 1 }, { style: `transform:rotate(${(i - 1) * 11}deg) translateX(${(i - 1) * 122}px);z-index:${i}` })).join('');
  const saved = localStorage.getItem('cinder-ledger-save');
  return `<div class="screen">${backdrop('title')}
    <div class="title-wrap">
      <div class="title-kicker">A roguelike deckbuilder</div>
      <div class="game-title">CINDER<br>LEDGER</div>
      <div class="title-sub">Every debt in the flooded furnace-city comes due.<br>You are the one who collects.</div>
      <div class="title-menu">
        <button class="big-btn" data-act="new-run">BEGIN THE DESCENT</button>
        ${saved ? `<button class="ghost-btn" data-act="continue">CONTINUE RUN</button>` : ''}
        <button class="ghost-btn" data-act="help">HOW TO PLAY</button>
        <div class="seed-row">Seed <input id="seed-input" value="${esc(params.get('seed') || '')}" placeholder="random" maxlength="24">
          <span>same seed, same city</span></div>
      </div>
    </div>
    <div class="title-hero">${collector(248)}</div>
    <div class="title-fan">${fan}</div>
    <div class="title-foot">13 floors · branching map · elites, shops, shrines · one Final Auditor &nbsp;—&nbsp; mouse + keys 1–9, E, D</div>
  </div>`;
}

const NODE_META = {
  battle: ['sword', 'Battle', 24], elite: ['skull', 'Elite', 340], rest: ['camp', 'Rest', 32],
  shop: ['shop', 'Shop', 45], event: ['eye', 'Event', 255], boss: ['crown', 'The Auditor', 265],
};
const nodeXY = n => [205 + n.x * 870 + (((n.row * 37 + n.col * 53) % 21) - 10) * 1.7, 714 - n.row * 45.5];
function mapScreen() {
  const reach = new Set(E.reachable(run));
  const edges = run.map.flat().flatMap(n => n.next.map(id => {
    const t = E.nodeById(run, id), [x1, y1] = nodeXY(n), [x2, y2] = nodeXY(t);
    const onPath = n.visited && t.visited;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${onPath ? '#ffd76a' : 'rgba(216,201,164,.34)'}" stroke-width="${onPath ? 4 : 2.5}" stroke-dasharray="${onPath ? '' : '7 7'}"/>`;
  })).join('');
  const nodes = run.map.flat().map(n => {
    const [x, y] = nodeXY(n), [g, label, hue] = NODE_META[n.type];
    const cls = n.visited ? 'visited' : reach.has(n.id) ? 'reachable' : 'dim';
    return `<div class="map-node ${cls} ${n.type === 'boss' ? 'boss' : ''}" style="left:${x}px;top:${y}px"
      ${reach.has(n.id) && !n.visited ? `data-act="node" data-id="${n.id}"` : ''} title="${label} — floor ${n.row + 1}">
      ${glyph(g, n.type === 'boss' ? 38 : 24, n.visited ? '#ffd76a' : `hsl(${hue} 80% 74%)`)}
      ${reach.has(n.id) || n.type === 'boss' ? `<div class="nlabel">${label}</div>` : ''}</div>`;
  }).join('');
  const legend = Object.entries(NODE_META).map(([, [g, label, hue]]) =>
    `<div class="lg">${glyph(g, 19, `hsl(${hue} 80% 74%)`)} ${label}</div>`).join('');
  const counts = {};
  for (const c of run.deck) counts[CARDS[c.id].type] = (counts[CARDS[c.id].type] || 0) + 1;
  return `<div class="screen">${backdrop('map')}${topbar()}
    <div class="panel-title"><h2>THE DESCENT</h2><p>${run.currentId === null ? 'Choose your first room, Collector.' : 'The water rises behind you. Choose the next room.'}</p></div>
    <svg class="map-svg" viewBox="0 0 1280 800">${edges}</svg>${nodes}
    <div class="map-legend"><b>Rooms</b>${legend}</div>
    <div class="map-deck-peek"><b style="color:#ffd76a">YOUR DECK</b><br>${run.deck.length} cards · ${counts.attack || 0} attacks<br>${counts.skill || 0} skills · ${counts.power || 0} powers<br>
      <span style="color:#9a8c6e">seed ${esc(run.seed)}</span></div>
  </div>`;
}

const enemyX = (i, n) => n === 1 ? 900 : n === 2 ? [745, 1035][i] : [655, 890, 1125][i];
function statusChips(o, isPlayer = false) {
  const chips = [];
  if (o.ember > 0) chips.push(`<span class="status-chip st-ember" title="Burns at the start of its turn, then fades by 1">Ember ${o.ember}</span>`);
  if (o.cracked > 0) chips.push(`<span class="status-chip st-cracked" title="Takes 50% more damage">Cracked ${o.cracked}</span>`);
  if (o.dimmed > 0) chips.push(`<span class="status-chip st-dimmed" title="Attacks deal 25% less">Dimmed ${o.dimmed}</span>`);
  if (o.might > 0) chips.push(`<span class="status-chip st-might" title="Attacks deal this much more">Might ${o.might}</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}
function battleScreen() {
  const b = run.battle;
  const sel = b.hand.find(c => c.uid === selectedUid);
  const targeting = sel && CARDS[sel.id].target === 'enemy';
  const enemies = b.enemies.map((e, i) => {
    const info = E.intentInfo(e), size = e.boss ? 248 : e.elite ? 218 : 192;
    return `<div class="fighter enemy ${e.hp <= 0 ? 'dead' : ''} ${targeting && e.hp > 0 ? 'targetable' : ''}" id="enemy-${i}"
      style="left:${enemyX(i, b.enemies.length) - 135}px;width:270px" ${targeting && e.hp > 0 ? `data-act="target" data-i="${i}"` : ''}>
      ${e.hp > 0 ? `<div class="intent ${info.kind}">${glyph(info.kind === 'attack' ? 'sword' : info.kind === 'block' ? 'shield' : info.kind === 'buff' ? 'bolt' : 'moon', 22)} ${info.label}<div class="idesc">${esc(info.desc)}</div></div>` : ''}
      <div class="fname" style="color:hsl(${e.hue} 80% 82%)">${esc(e.name)}</div>
      <div class="fart">${creature(e.shape, e.hue, size)}</div>
      <div class="hpbar"><div class="fill" style="transform:scaleX(${Math.max(0, e.hp / e.maxHp)})"></div>
        <div class="hptext">${Math.max(0, e.hp)} / ${e.maxHp}</div></div>
      ${e.block > 0 ? `<div class="block-chip">${glyph('shield', 16, '#cfe8ff')} ${e.block}</div>` : ''}
      ${statusChips(e)}</div>`;
  }).join('');
  const n = b.hand.length;
  const hand = b.hand.map((c, i) => {
    const mid = (n - 1) / 2, off = i - mid;
    const t = `translateX(${off * Math.min(122, 780 / Math.max(n, 1))}px) translateY(${Math.abs(off) ** 2 * 6}px) rotate(${off * Math.min(8, 44 / Math.max(n, 1))}deg)`;
    return cardHTML(c, { playable: E.canPlay(run, c) && !busy, selected: c.uid === selectedUid,
      attrs: `data-act="card" data-uid="${c.uid}"`, style: `--t:${t};z-index:${10 + i}` });
  }).join('');
  const powers = b.powers.length ? `<div class="status-row" style="max-width:270px">${b.powers.map(p =>
    `<span class="status-chip st-might">${esc({ emberAmp: 'Furnace Heart', ironOath: 'Oath of Iron', ironOathPlus: 'Oath of Iron+', relentless: 'Relentless', secondBell: 'Second Bell' }[p] || p)}</span>`).join('')}</div>` : '';
  return `<div class="screen">${backdrop('battle')}${topbar()}
    ${targeting ? `<div class="target-banner">Choose a target for ${esc(CARDS[sel.id].name)} — or click it again to cancel</div>` : ''}
    <div class="battle-field">
      <div class="fighter" id="player-fighter" style="left:96px;width:290px">
        <div class="fname" style="color:#ffe2ae">The Collector</div>
        <div class="fart">${collector(222)}</div>
        <div class="hpbar player"><div class="fill" style="transform:scaleX(${Math.max(0, run.hp / run.maxHp)})"></div>
          <div class="hptext">${run.hp} / ${run.maxHp}</div></div>
        ${b.block > 0 ? `<div class="block-chip">${glyph('shield', 16, '#cfe8ff')} ${b.block}</div>` : ''}
        ${statusChips({ might: b.might, cracked: run.cracked, dimmed: run.dimmed })}${powers}
      </div>
      ${enemies}
    </div>
    <div class="battle-log">${run.log.slice(0, 4).map(l => `<div>${esc(l)}</div>`).join('')}</div>
    <div class="energy-orb"><div><div class="enum">${b.energy}<span style="font-size:22px">/${b.maxEnergy}</span></div><div class="elab">ENERGY</div></div></div>
    <div class="pile draw" data-act="pile" data-pile="draw" title="Draw pile"><div><div class="pnum">${b.drawPile.length}</div><div class="plab">Draw</div></div></div>
    <div class="pile discard" data-act="pile" data-pile="discard" title="Discard pile"><div><div class="pnum">${b.discard.length}</div><div class="plab">Discard</div></div></div>
    <button class="end-turn" data-act="end-turn" ${busy ? 'disabled' : ''}>END TURN ▸</button>
    <div class="hand-zone"><div class="hand">${hand}</div></div>
  </div>`;
}

function rewardScreen() {
  const r = run.reward;
  const loot = [
    r.gold ? `<div class="loot-chip gold">${glyph('coin', 26, '#ffd76a')} +${r.gold} gold</div>` : '',
    r.potion ? `<div class="loot-chip">${glyph(POTIONS[r.potion].glyph, 26, `hsl(${POTIONS[r.potion].hue} 90% 72%)`)}<span>${esc(POTIONS[r.potion].name)}<small>${esc(POTIONS[r.potion].text)}</small></span></div>` : '',
    r.relic ? `<div class="loot-chip">${glyph(RELICS[r.relic].glyph, 26, `hsl(${RELICS[r.relic].hue} 85% 72%)`)}<span>${esc(RELICS[r.relic].name)}<small>${esc(RELICS[r.relic].text)}</small></span></div>` : '',
  ].join('');
  return `<div class="screen">${backdrop('reward')}${topbar()}
    <div class="center-panel"><h2>ACCOUNT SETTLED</h2>
      <div class="sub">The ash settles. Choose one card for your ledger — or leave the page blank.</div>
      <div class="reward-loot">${loot}</div>
      <div class="reward-row">${r.cards.map(id => cardHTML({ id, up: false }, { attrs: `data-act="reward-card" data-id="${id}"` })).join('')}</div>
      <button class="ghost-btn" style="margin-top:38px" data-act="reward-skip">SKIP — TAKE NO CARD</button>
    </div></div>`;
}

function restScreen() {
  const healAmt = Math.floor(run.maxHp * 0.3);
  return `<div class="screen">${backdrop('rest')}${topbar()}
    <div class="center-panel">
      <div class="event-art">${glyph('camp', 84, '#ffb14e')}</div>
      <h2>A DRY LANDING</h2>
      <div class="sub">A brazier, a bench, a moment above the waterline. The bells are quiet here.</div>
      <div class="choice-row">
        <button class="choice-card" data-act="rest-heal">${glyph('heart', 46, '#ff8d7a')}<h3>Rest</h3><p>Heal ${healAmt} HP<br>(${run.hp} → ${Math.min(run.maxHp, run.hp + healAmt)})</p></button>
        <button class="choice-card" data-act="rest-upgrade">${glyph('flame', 46, '#ffb14e')}<h3>Reforge</h3><p>Upgrade a card in your deck.<br>Upgraded cards hit harder, guard deeper, cost less.</p></button>
      </div></div></div>`;
}

function shopScreen() {
  const s = run.shop;
  const item = (inner, price, sold, attrs) => `<div class="shop-item">${inner}<br>
    <span class="price-tag ${sold ? 'sold' : run.gold < price ? 'cant' : ''}" ${sold ? '' : attrs}>${sold ? 'SOLD' : `${glyph('coin', 17, '#ffd76a')} ${price}`}</span></div>`;
  return `<div class="screen">${backdrop('shop')}${topbar()}
    <div class="center-panel shop"><h2>THE MOTH MARKET</h2>
      <div class="sub">"No refunds," says the moth. "Only exchanges of fate."</div>
      <div class="shop-grid">
        ${s.cards.map((c, i) => item(cardHTML({ id: c.id, up: false }, { small: true, attrs: c.sold ? '' : `data-act="buy-card" data-i="${i}"` }), c.price, c.sold, `data-act="buy-card" data-i="${i}"`)).join('')}
        <div class="shop-side">
          ${s.relic ? item(`<div class="choice-card" style="width:230px" ${s.relic.sold ? '' : 'data-act="buy-relic"'}>${glyph(RELICS[s.relic.id].glyph, 30, `hsl(${RELICS[s.relic.id].hue} 85% 72%)`)}<h3 style="font-size:19px">${esc(RELICS[s.relic.id].name)}</h3><p>${esc(RELICS[s.relic.id].text)}</p></div>`, s.relic.price, s.relic.sold, 'data-act="buy-relic"') : ''}
          ${item(`<div class="choice-card" style="width:230px" ${s.potion.sold ? '' : 'data-act="buy-potion"'}>${glyph(POTIONS[s.potion.id].glyph, 30, `hsl(${POTIONS[s.potion.id].hue} 90% 72%)`)}<h3 style="font-size:19px">${esc(POTIONS[s.potion.id].name)}</h3><p>${esc(POTIONS[s.potion.id].text)}</p></div>`, s.potion.price, s.potion.sold, 'data-act="buy-potion"')}
          ${item(`<div class="choice-card" style="width:230px" ${s.removed ? '' : 'data-act="buy-remove"'}>${glyph('scroll', 30, '#c9a8ff')}<h3 style="font-size:19px">Burn a Page</h3><p>Remove a card from your deck, forever.</p></div>`, s.removePrice, s.removed, 'data-act="buy-remove"')}
        </div>
      </div>
      <button class="big-btn" style="margin-top:16px;min-width:260px;padding:11px 30px;font-size:19px" data-act="leave-room">LEAVE THE MARKET</button>
    </div></div>`;
}

function eventScreen() {
  const ev = run.event;
  if (eventResult) return `<div class="screen">${backdrop('event')}${topbar()}
    <div class="center-panel"><div class="event-art">${glyph(ev.glyph, 84, `hsl(${ev.hue} 85% 74%)`)}</div>
      <h2>${esc(ev.title)}</h2><div class="sub">${esc(eventResult)}</div>
      <button class="big-btn" data-act="leave-room">WALK ON</button></div></div>`;
  return `<div class="screen">${backdrop('event')}${topbar()}
    <div class="center-panel"><div class="event-art">${glyph(ev.glyph, 84, `hsl(${ev.hue} 85% 74%)`)}</div>
      <h2>${esc(ev.title)}</h2><div class="sub">${esc(ev.body)}</div>
      <div class="choice-row">${ev.choices.map((c, i) =>
        `<button class="choice-card" style="width:280px" data-act="event-choice" data-i="${i}" ${c.needGold && run.gold < c.needGold ? 'disabled' : ''}>
          <h3 style="margin-top:0">${esc(c.label)}</h3><p>${esc(c.sub)}</p></button>`).join('')}
      </div></div></div>`;
}

function endScreen(won) {
  const s = run.stats;
  const stats = [[run.floor + 1, 'Floors descended'], [s.battles + s.elites, 'Accounts settled'], [s.cardsPlayed, 'Cards played'],
    [s.damageDealt, 'Damage dealt'], [run.deck.length, 'Cards in deck']];
  return `<div class="screen">${backdrop(won ? 'win' : 'lose')}
    <div class="end-wrap ${won ? 'win' : 'lose'}">
      <div class="title-kicker">${won ? 'The last page is balanced' : 'The water takes another ledger'}</div>
      <h2>${won ? 'DEBT PAID IN FULL' : 'THE LEDGER CLOSES'}</h2>
      <div class="sub">${won
        ? 'The Final Auditor stamps your page, bows, and dissolves into kind ash. Somewhere above, a dry bell rings for the first time in a hundred years.'
        : `You fall on floor ${run.floor + 1}, lantern still lit. The city keeps your name in pencil — it expects you back.`}</div>
      <div class="stats-row">${stats.map(([n, l]) => `<div class="stat-box"><div class="snum">${n}</div><div class="slab">${l}</div></div>`).join('')}</div>
      <div style="display:flex;gap:16px">
        <button class="big-btn" data-act="new-run">NEW DESCENT</button>
        <button class="ghost-btn" data-act="retry-seed">RETRY SEED ${esc(run.seed)}</button>
        <button class="ghost-btn" data-act="title">TITLE</button>
      </div></div></div>`;
}

function overlayHTML() {
  if (!overlay) return '';
  if (overlay === 'help') return `<div class="overlay"><h2>HOW TO PLAY</h2>
    <div class="sub">Descend 13 floors. Beat the Final Auditor. Build the deck that gets you there.</div>
    <div class="help-cols"><div>
      <h3>The map</h3><p>Each floor offers branching rooms: <b>battles</b>, <b>elites</b> (hard, drop relics), <b>rest</b> landings, the <b>Moth Market</b>, and strange <b>events</b>. The last floor holds the Auditor. You can only move upward.</p>
      <h3>Combat</h3><p>You have <b>3 Energy</b> and draw <b>5 cards</b> each turn. Click a card to play it; attacks ask you to click a target. <b>Block</b> absorbs damage and fades at the start of your turn. The bubble over each enemy is its <b>intent</b> — hover it to read exactly what it will do.</p>
    </div><div>
      <h3>Statuses</h3><p><b>Ember</b> burns its bearer each turn. <b>Cracked</b> takes +50% damage. <b>Dimmed</b> attacks 25% weaker. <b>Might</b> makes every attack hit harder. <b>Powers</b> stay in play for the whole battle.</p>
      <h3>Building</h3><p>After battles, add one of three cards — or skip; a lean deck draws its best cards more often. Upgrade at rest landings, remove weak cards at the market, and keep potions for the turn that would kill you.</p>
      <h3>Keys</h3><p><b>1–9</b> select/play a card · <b>E</b> end turn · <b>D</b> deck · <b>Esc</b> close</p>
    </div></div>
    <button class="big-btn" style="margin-top:30px" data-act="close-overlay">UNDERSTOOD</button></div>`;
  const piles = { deck: run.deck, draw: run.battle?.drawPile || [], discard: run.battle?.discard || [] };
  const list = [...(piles[overlay] || run.deck)];
  const titles = { deck: `YOUR DECK — ${run.deck.length} CARDS`, draw: 'DRAW PILE', discard: 'DISCARD PILE',
    upgrade: 'CHOOSE A CARD TO UPGRADE', remove: 'CHOOSE A CARD TO REMOVE' };
  const sorted = list.sort((a, b) => CARDS[a.id].type.localeCompare(CARDS[b.id].type) || cardCost(a.id, a.up) - cardCost(b.id, b.up));
  const pickable = overlay === 'upgrade' || overlay === 'remove';
  return `<div class="overlay"><h2>${titles[overlay] || titles.deck}</h2>
    <div class="sub">${overlay === 'upgrade' ? 'It will hit harder, guard deeper, or cost less — forever.' :
      overlay === 'remove' ? 'The page burns clean. It will not be missed.' :
      overlay === 'draw' ? 'In no particular order. The city shuffles.' : 'Every contract you carry.'}</div>
    <div class="deck-grid">${sorted.map(c => cardHTML(c, { small: true,
      attrs: pickable && !(overlay === 'upgrade' && c.up) ? `data-act="pick-card" data-uid="${c.uid}"` : '',
      playable: !(overlay === 'upgrade' && c.up) })).join('') || '<p style="color:#b7a888">Empty.</p>'}</div>
    <button class="ghost-btn" data-act="close-overlay">${pickable ? 'CANCEL' : 'CLOSE'}</button></div>`;
}

function render() {
  const screen = !run ? titleScreen()
    : run.screen === 'map' ? mapScreen()
    : run.screen === 'battle' ? battleScreen()
    : run.screen === 'reward' ? rewardScreen()
    : run.screen === 'rest' ? restScreen()
    : run.screen === 'shop' ? shopScreen()
    : run.screen === 'event' ? eventScreen()
    : run.screen === 'win' ? endScreen(true)
    : run.screen === 'lose' ? endScreen(false)
    : titleScreen();
  stage.innerHTML = screen + overlayHTML() + (toastMsg ? `<div class="toast">${esc(toastMsg)}</div>` : '');
}
const log = msg => { run.log.unshift(msg); run.log = run.log.slice(0, 6); };

// ---------- flow ----------
function save() {
  if (!run || run.screen !== 'map') return;
  const { rng, battle, reward, shop, event, ...rest } = run;
  localStorage.setItem('cinder-ledger-save', JSON.stringify({ ...rest, salt: Date.now() }));
}
function startRun(seed) {
  run = E.newRun(seed || String(Math.floor(Math.random() * 900000) + 100000));
  run.screen = 'map'; overlay = null; selectedUid = null; eventResult = null;
  localStorage.removeItem('cinder-ledger-save');
  render();
}
function enterNode(id) {
  const node = E.nodeById(run, id);
  node.visited = true; run.currentId = id; run.floor = node.row; run.cracked = 0; run.dimmed = 0;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    E.startBattle(run, node); run.screen = 'battle'; run.log = [];
    log(node.type === 'boss' ? 'The Final Auditor opens your page.' :
        node.type === 'elite' ? 'Something expensive blocks the way.' : 'The ash stirs. Collect what is owed.');
    beep(196, .2, 'triangle', .06);
  } else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'shop') { E.makeShop(run); run.screen = 'shop'; }
  else if (node.type === 'event') { run.event = E.pickEvent(run); eventResult = null; run.screen = 'event'; }
  render();
}
function afterBattle() {
  const b = run.battle, node = E.nodeById(run, run.currentId);
  if (!b.won) { run.screen = 'lose'; localStorage.removeItem('cinder-ledger-save'); sfx.lose(); render(); return; }
  if (node.type === 'boss') { run.screen = 'win'; run.stats.battles++; localStorage.removeItem('cinder-ledger-save'); sfx.win(); render(); return; }
  if (node.type === 'elite') run.stats.elites++; else run.stats.battles++;
  if (E.hasRelic(run, 'bandage')) E.heal(run, 4);
  const r = E.battleReward(run, node);
  E.gainGold(run, r.gold);
  if (r.potion) { const slot = run.potions.indexOf(null); if (slot >= 0) run.potions[slot] = r.potion; else r.potion = null; }
  run.screen = 'reward'; sfx.coin(); render();
}
function toMap() { run.screen = 'map'; run.battle = null; selectedUid = null; save(); render(); }

function floaters(fxList) {
  const b = run.battle;
  for (const fx of fxList) {
    let x = 241, y = 300, text = null, color = '#ffd76a';
    if (fx.target && fx.target !== 'player') {
      const i = b.enemies.indexOf(fx.target); if (i < 0) continue;
      x = enemyX(i, b.enemies.length); y = 290;
    }
    if (fx.kind === 'hit') { text = fx.amt > 0 ? `-${fx.amt}` : 'BLOCKED'; color = fx.amt > 0 ? '#ff9a7a' : '#a8cdea'; }
    else if (fx.kind === 'burn') { text = `-${fx.amt} EMBER`; color = '#ffb14e'; }
    else if (fx.kind === 'playerHit') { text = fx.amt > 0 ? `-${fx.amt}` : 'BLOCKED'; color = fx.amt > 0 ? '#ff6a52' : '#a8cdea'; x = 241; }
    else if (fx.kind === 'heal' && fx.amt > 0) { text = `+${fx.amt} HP`; color = '#8fe07a'; x = 241; }
    else if (fx.kind === 'blockGain') { text = `+${fx.amt} BLOCK`; color = '#a8cdea'; x = 241; }
    else if (fx.kind === 'enemyBlock') { text = `+${fx.amt} BLOCK`; color = '#a8cdea'; }
    else if (fx.kind === 'status') { text = fx.label; color = '#e8d8ff'; y = 240; if (fx.target === 'player') x = 241; }
    else if (fx.kind === 'enrage') { text = 'ENRAGED'; color = '#ff6a52'; }
    else if (fx.kind === 'feather') { text = 'THE FEATHER BURNS'; color = '#ffb14e'; x = 241; }
    if (!text) continue;
    const el = document.createElement('div');
    el.className = 'floater'; el.textContent = text;
    el.style.left = `${x + (Math.random() * 50 - 25)}px`; el.style.top = `${y}px`; el.style.color = color;
    stage.appendChild(el); setTimeout(() => el.remove(), 1100);
  }
}
function shake(id) { const el = document.getElementById(id); if (el) { el.classList.add('shake'); setTimeout(() => el.classList.remove('shake'), 400); } }

function tryPlayCard(uid, targetIdx = null) {
  const b = run.battle; if (!b || busy || b.over) return;
  const card = b.hand.find(c => c.uid === uid); if (!card) return;
  const def = CARDS[card.id];
  if (!E.canPlay(run, card)) { toast('Not enough Energy.'); beep(140, .12, 'square', .04); return; }
  if (def.target === 'enemy' && targetIdx === null) {
    selectedUid = selectedUid === uid ? null : uid; beep(520, .06); render(); return;
  }
  const target = targetIdx !== null ? b.enemies[targetIdx] : null;
  b.fx = [];
  if (E.playCard(run, card, target)) {
    selectedUid = null; sfx.card();
    if (def.type === 'attack') { sfx.hit(); if (target) shake(`enemy-${targetIdx}`); }
    log(`Played ${def.name}${card.up ? '+' : ''}.`);
    render(); floaters(b.fx);
    if (b.over) { busy = true; setTimeout(() => { busy = false; afterBattle(); }, 950); }
  }
}
function doEndTurn() {
  const b = run.battle; if (!b || busy || b.over) return;
  busy = true; selectedUid = null; render();
  const banner = document.createElement('div');
  banner.className = 'turn-banner'; banner.textContent = 'ENEMY TURN'; stage.appendChild(banner);
  setTimeout(() => {
    b.fx = []; E.endTurn(run);
    render(); floaters(b.fx);
    if (b.fx.some(f => f.kind === 'playerHit' && f.amt > 0)) { shake('player-fighter'); sfx.hurt(); }
    log(`— Turn ${b.turn} —`);
    if (b.over) setTimeout(() => { busy = false; afterBattle(); }, 950);
    else { busy = false; render(); }
  }, 780);
}

// ---------- actions ----------
stage.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act;
  if (act === 'new-run') { const inp = document.getElementById('seed-input'); startRun(inp?.value.trim() || params.get('seed')); }
  else if (act === 'retry-seed') startRun(run.seed);
  else if (act === 'title') { run = null; overlay = null; render(); }
  else if (act === 'continue') {
    try {
      const data = JSON.parse(localStorage.getItem('cinder-ledger-save'));
      const { salt, ...rest } = data;
      run = { ...rest, rng: new E.Rng(`${rest.seed}-${salt}`), battle: null, reward: null, shop: null, event: null, screen: 'map', log: [] };
      render();
    } catch { localStorage.removeItem('cinder-ledger-save'); render(); }
  }
  else if (act === 'help') { overlay = 'help'; render(); }
  else if (act === 'deck') { overlay = 'deck'; render(); }
  else if (act === 'pile') { overlay = el.dataset.pile; render(); }
  else if (act === 'close-overlay') { overlay = null; pickMode = null; render(); }
  else if (act === 'sound') { soundOn = !soundOn; render(); }
  else if (act === 'node') enterNode(el.dataset.id);
  else if (act === 'card') tryPlayCard(Number(el.dataset.uid));
  else if (act === 'target') { if (selectedUid !== null) tryPlayCard(selectedUid, Number(el.dataset.i)); }
  else if (act === 'end-turn') doEndTurn();
  else if (act === 'potion') {
    const i = Number(el.dataset.i), id = run.potions[i]; if (!id) return;
    if (run.screen === 'battle') {
      run.battle.fx = [];
      if (E.usePotion(run, i)) { log(`Drank ${POTIONS[id].name}.`); render(); floaters(run.battle.fx);
        if (run.battle.over) { busy = true; setTimeout(() => { busy = false; afterBattle(); }, 900); } }
    } else if (id === 'heal') { run.potions[i] = null; E.heal(run, 14); toast('Ember Tonic: +14 HP.'); render(); }
    else toast('Save that for a fight.');
  }
  else if (act === 'reward-card') {
    run.deck.push(E.mkCard(el.dataset.id)); sfx.coin();
    toast(`${CARDS[el.dataset.id].name} added to your deck.`); toMap();
  }
  else if (act === 'reward-skip') toMap();
  else if (act === 'rest-heal') { const h = E.heal(run, Math.floor(run.maxHp * 0.3)); toast(`Rested. +${h} HP.`); toMap(); }
  else if (act === 'rest-upgrade') { overlay = 'upgrade'; pickMode = 'rest'; render(); }
  else if (act === 'leave-room') toMap();
  else if (act === 'buy-card') {
    const c = run.shop.cards[Number(el.dataset.i)];
    if (!c.sold && run.gold >= c.price) { run.gold -= c.price; c.sold = true; run.deck.push(E.mkCard(c.id)); sfx.coin(); toast(`${CARDS[c.id].name} added.`); render(); }
    else if (!c.sold) toast('Not enough gold.');
  }
  else if (act === 'buy-relic') {
    const r = run.shop.relic;
    if (r && !r.sold && run.gold >= r.price) {
      run.gold -= r.price; r.sold = true; run.relics.push(r.id);
      if (r.id === 'thickcoat') { run.maxHp += 12; run.hp += 12; }
      sfx.coin(); toast(`${RELICS[r.id].name} acquired.`); render();
    } else if (r && !r.sold) toast('Not enough gold.');
  }
  else if (act === 'buy-potion') {
    const p = run.shop.potion, slot = run.potions.indexOf(null);
    if (!p.sold && slot === -1) toast('Your potion belt is full.');
    else if (!p.sold && run.gold >= p.price) { run.gold -= p.price; p.sold = true; run.potions[slot] = p.id; sfx.coin(); render(); }
    else if (!p.sold) toast('Not enough gold.');
  }
  else if (act === 'buy-remove') {
    if (!run.shop.removed && run.gold >= run.shop.removePrice) { overlay = 'remove'; pickMode = 'shop'; render(); }
    else if (!run.shop.removed) toast('Not enough gold.');
  }
  else if (act === 'pick-card') {
    const card = run.deck.find(c => c.uid === Number(el.dataset.uid)); if (!card) return;
    if (overlay === 'upgrade') { card.up = true; overlay = null; toast(`${CARDS[card.id].name}+ reforged.`); sfx.coin();
      if (pickMode === 'event') { eventResult = `${CARDS[card.id].name} comes off the anvil singing.`; run.screen = 'event'; render(); } else toMap(); }
    else if (overlay === 'remove') {
      run.deck = run.deck.filter(c => c.uid !== card.uid); overlay = null;
      if (pickMode === 'shop') { run.gold -= run.shop.removePrice; run.shop.removed = true; toast(`${CARDS[card.id].name} burned away.`); run.screen = 'shop'; render(); }
      else { eventResult = `The page with ${CARDS[card.id].name} curls, blackens, and is gone.`; run.screen = 'event'; render(); }
    }
    pickMode = null;
  }
  else if (act === 'event-choice') {
    const choice = run.event.choices[Number(el.dataset.i)], fx = choice.fx, notes = [];
    if (fx.gold) { const g = E.gainGold(run, fx.gold); notes.push(g >= 0 ? `+${g} gold` : `${g} gold`); }
    if (fx.heal) notes.push(`+${E.heal(run, fx.heal)} HP`);
    if (fx.hp) { run.hp += fx.hp; notes.push(`${fx.hp} HP`); }
    if (fx.relic) { const id = E.randomRelic(run); if (id) notes.push(`gained ${RELICS[id].name}`); }
    if (fx.potion) { const id = E.randomPotion(run); notes.push(id ? `gained ${POTIONS[id].name}` : 'potion belt full'); }
    if (fx.card) { const id = E.rollCardRewards(run, 1)[0]; run.deck.push(E.mkCard(id)); notes.push(`gained ${CARDS[id].name}`); }
    if (fx.rareCard) { const rares = Object.keys(CARDS).filter(id => CARDS[id].rarity === 'rare');
      const id = run.rng.pick(rares); run.deck.push(E.mkCard(id)); notes.push(`gained ${CARDS[id].name}`); }
    if (fx.upgradeRandom) { const pool = run.deck.filter(c => !c.up);
      if (pool.length) { const c = run.rng.pick(pool); c.up = true; notes.push(`${CARDS[c.id].name} upgraded`); } }
    if (fx.removeRandom && run.deck.length > 5) { const c = run.rng.pick(run.deck);
      run.deck = run.deck.filter(x => x.uid !== c.uid); notes.push(`forgot ${CARDS[c.id].name}`); }
    if (fx.gamble) { E.gainGold(run, -fx.gamble); if (run.rng.chance(0.5)) { E.gainGold(run, 130); notes.push('the tollkeeper pays: +90 gold net'); }
      else notes.push('the tollkeeper smiles. The gold is gone.'); }
    if (run.hp <= 0) { run.hp = 1; notes.push('you crawl away with 1 HP'); }
    if (fx.upgradePick) { overlay = 'upgrade'; pickMode = 'event'; render(); return; }
    if (fx.removePick) { overlay = 'remove'; pickMode = 'event'; render(); return; }
    eventResult = notes.length ? `Done. (${notes.join(' · ')})` : 'You walk on, dry-shod and unrecorded.';
    sfx.coin(); render();
  }
});

addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { overlay = null; selectedUid = null; render(); return; }
  if (!run || overlay) return;
  if (ev.key === 'd' || ev.key === 'D') { overlay = 'deck'; render(); }
  else if ((ev.key === 'e' || ev.key === 'E' || ev.key === ' ') && run.screen === 'battle') { ev.preventDefault(); doEndTurn(); }
  else if (/^[1-9]$/.test(ev.key) && run.screen === 'battle') {
    const card = run.battle.hand[Number(ev.key) - 1];
    if (card) tryPlayCard(card.uid);
  }
});

// ---------- screenshot staging (?shot=title|map|battle|reward&seed=1) ----------
function stageShot(kind, seed) {
  document.body.classList.add('shot');
  if (kind === 'title') { run = null; render(); return; }
  run = E.newRun(seed);
  run.relics = ['emberheart', 'coffer']; run.potions = ['heal', null, 'blast'];
  run.gold = 164; run.hp = 57;
  run.deck.push(E.mkCard('emberlash'), E.mkCard('ironveil', true), E.mkCard('twinnotch'), E.mkCard('whetstone'));
  if (kind === 'map') {
    let node = run.map[0][1];
    for (let i = 0; i < 5; i++) { node.visited = true; run.currentId = node.id; run.floor = node.row;
      node = E.nodeById(run, node.next[Math.min(1, node.next.length - 1)]); }
    run.screen = 'map';
  } else if (kind === 'battle') {
    const node = { id: 'shot', row: 4, type: 'battle', visited: true };
    run.currentId = run.map[4][0].id; run.map[4][0].visited = true; run.floor = 4;
    E.startBattle(run, node);
    const b = run.battle;
    b.enemies = [E.spawnEnemy(run, 'rustknight'), E.spawnEnemy(run, 'sootimp')];
    b.enemies[0].hp = 31; b.enemies[0].ember = 3; b.enemies[0].cracked = 2; b.enemies[0].block = 6;
    b.enemies[1].hp = 19; b.enemies[1].dimmed = 1;
    b.enemies[0].intent = { kind: 'attack', amt: 11 }; b.enemies[1].intent = { kind: 'attack', amt: 6 };
    b.block = 9; b.might = 1; b.energy = 3;
    b.hand = ['emberlash', 'sunder', 'ironveil', 'twinnotch', 'whetstone'].map(id => E.mkCard(id));
    run.log = ['Played Kindle. The Rust Knight smoulders.', '— Turn 3 —', 'Soot Imp dims your lantern-light.'];
    run.screen = 'battle';
  } else if (kind === 'reward') {
    run.floor = 6; run.relics.push('lantern');
    run.reward = { gold: 64, cards: ['emberstorm', 'relentless', 'finalaudit'], potion: 'blast', relic: 'lantern', taken: {} };
    run.screen = 'reward';
  } else if (kind === 'shop') { run.floor = 5; E.makeShop(run); run.screen = 'shop';
  } else if (kind === 'rest') { run.floor = 8; run.screen = 'rest';
  } else if (kind === 'event') { run.floor = 3; run.event = E.pickEvent(run); run.screen = 'event';
  } else if (kind === 'deck') { run.floor = 4; run.screen = 'map'; overlay = 'deck';
  } else if (kind === 'help') { run.floor = 4; run.screen = 'map'; overlay = 'help';
  } else if (kind === 'win' || kind === 'lose') {
    run.floor = kind === 'win' ? 12 : 7;
    run.stats = { battles: 9, elites: 2, cardsPlayed: 87, damageDealt: 642, goldEarned: 410 };
    run.screen = kind;
  }
  render();
}
const shot = params.get('shot');
if (shot) stageShot(shot, params.get('seed') || '1');
else render();
