// CINDER LEDGER — all content data: cards, enemies, relics, potions, events.
// Original names/art direction: a debt-collector descends a flooded furnace-city,
// settling accounts owed by the things that live in its ash.

export const CARDS = {
  // ---- starter deck ----
  verdict:    { name:'Iron Verdict', cost:1, type:'attack', rarity:'starter', target:'enemy', glyph:'sword', hue:28,
    fx:{dmg:7}, up:{dmg:10}, text:f=>`Deal ${f.dmg} damage.` },
  brace:      { name:'Braced Ledger', cost:1, type:'skill', rarity:'starter', target:'self', glyph:'shield', hue:200,
    fx:{block:6}, up:{block:9}, text:f=>`Gain ${f.block} Block.` },
  kindle:     { name:'Kindle', cost:1, type:'skill', rarity:'starter', target:'enemy', glyph:'flame', hue:16,
    fx:{ember:3}, up:{ember:5}, text:f=>`Apply ${f.ember} Ember. Ember burns at the start of its turn.` },
  secondwind: { name:'Second Wind', cost:1, type:'skill', rarity:'starter', target:'self', glyph:'spiral', hue:160,
    fx:{draw:2}, up:{draw:3}, text:f=>`Draw ${f.draw} cards.` },

  // ---- common ----
  ashjab:     { name:'Ash Jab', cost:0, type:'attack', rarity:'common', target:'enemy', glyph:'dagger', hue:40,
    fx:{dmg:4}, up:{dmg:6}, text:f=>`Deal ${f.dmg} damage.` },
  twinnotch:  { name:'Twin Notches', cost:1, type:'attack', rarity:'common', target:'enemy', glyph:'daggers', hue:36,
    fx:{dmg:4,hits:2}, up:{dmg:5}, text:f=>`Deal ${f.dmg} damage ${f.hits} times.` },
  heavyseal:  { name:'Heavy Seal', cost:2, type:'attack', rarity:'common', target:'enemy', glyph:'seal', hue:24,
    fx:{dmg:13}, up:{dmg:17}, text:f=>`Deal ${f.dmg} damage.` },
  cleave:     { name:'Sweeping Audit', cost:1, type:'attack', rarity:'common', target:'all', glyph:'arc', hue:32,
    fx:{dmg:5}, up:{dmg:7}, text:f=>`Deal ${f.dmg} damage to ALL enemies.` },
  emberlash:  { name:'Ember Lash', cost:1, type:'attack', rarity:'common', target:'enemy', glyph:'flame', hue:12,
    fx:{dmg:5,ember:2}, up:{dmg:7,ember:3}, text:f=>`Deal ${f.dmg} damage. Apply ${f.ember} Ember.` },
  sunder:     { name:'Sunder the Bell', cost:1, type:'attack', rarity:'common', target:'enemy', glyph:'bell', hue:210,
    fx:{dmg:7,cracked:1}, up:{dmg:9,cracked:2}, text:f=>`Deal ${f.dmg} damage. Apply ${f.cracked} Cracked (takes +50% damage).` },
  riposte:    { name:'Counter-Signature', cost:1, type:'attack', rarity:'common', target:'enemy', glyph:'quill', hue:190,
    fx:{dmg:5,block:5}, up:{dmg:7,block:7}, text:f=>`Gain ${f.block} Block. Deal ${f.dmg} damage.` },
  ironveil:   { name:'Iron Veil', cost:1, type:'skill', rarity:'common', target:'self', glyph:'shield', hue:215,
    fx:{block:8}, up:{block:11}, text:f=>`Gain ${f.block} Block.` },
  bulwark:    { name:'Floodgate Bulwark', cost:2, type:'skill', rarity:'common', target:'self', glyph:'gate', hue:205,
    fx:{block:14}, up:{block:18}, text:f=>`Gain ${f.block} Block.` },
  whetstone:  { name:'Whetstone Oath', cost:1, type:'skill', rarity:'common', target:'self', glyph:'sword', hue:45,
    fx:{might:2}, up:{might:3}, text:f=>`Gain ${f.might} Might. Attacks deal that much more.` },
  smokescreen:{ name:'Soot Screen', cost:1, type:'skill', rarity:'common', target:'all', glyph:'cloud', hue:260,
    fx:{dimmed:2}, up:{dimmed:3}, text:f=>`Apply ${f.dimmed} Dimmed to ALL enemies (attacks -25%).` },
  crackbell:  { name:'Crack the Bell', cost:1, type:'skill', rarity:'common', target:'enemy', glyph:'bell', hue:225,
    fx:{cracked:2}, up:{cracked:3}, text:f=>`Apply ${f.cracked} Cracked.` },
  mend:       { name:'Mend the Coat', cost:1, type:'skill', rarity:'common', target:'self', glyph:'heart', hue:340,
    fx:{heal:6,exhaust:1}, up:{heal:9}, text:f=>`Heal ${f.heal} HP. Exhaust.` },
  sidestep:   { name:'Sidestep', cost:0, type:'skill', rarity:'common', target:'self', glyph:'spiral', hue:170,
    fx:{block:3,draw:1,exhaust:1}, up:{block:5}, text:f=>`Gain ${f.block} Block. Draw ${f.draw}. Exhaust.` },

  // ---- uncommon ----
  skewer:     { name:'Ledger Skewer', cost:1, type:'attack', rarity:'uncommon', target:'enemy', glyph:'dagger', hue:20,
    fx:{dmg:9}, up:{dmg:12}, text:f=>`Deal ${f.dmg} damage.` },
  lungingquill:{ name:'Lunging Quill', cost:1, type:'attack', rarity:'uncommon', target:'enemy', glyph:'quill', hue:175,
    fx:{dmg:8,draw:1}, up:{dmg:11}, text:f=>`Deal ${f.dmg} damage. Draw ${f.draw}.` },
  emberstorm: { name:'Ember Storm', cost:2, type:'attack', rarity:'uncommon', target:'all', glyph:'flame', hue:8,
    fx:{dmg:6,ember:2}, up:{dmg:8,ember:3}, text:f=>`Deal ${f.dmg} damage and apply ${f.ember} Ember to ALL enemies.` },
  drainink:   { name:'Drain the Ink', cost:1, type:'attack', rarity:'uncommon', target:'enemy', glyph:'drop', hue:280,
    fx:{dmg:7,heal:3}, up:{dmg:9,heal:4}, text:f=>`Deal ${f.dmg} damage. Heal ${f.heal} HP.` },
  markcollect:{ name:'Marked for Collection', cost:1, type:'attack', rarity:'uncommon', target:'enemy', glyph:'seal', hue:300,
    fx:{dmg:4,cracked:3}, up:{dmg:6,cracked:4}, text:f=>`Deal ${f.dmg} damage. Apply ${f.cracked} Cracked.` },
  focus:      { name:'Held Breath', cost:0, type:'skill', rarity:'uncommon', target:'self', glyph:'moon', hue:240,
    fx:{energy:1,exhaust:1}, up:{energy:2}, text:f=>`Gain ${f.energy} Energy. Exhaust.` },
  recycle:    { name:'Re-Read the Fine Print', cost:1, type:'skill', rarity:'uncommon', target:'self', glyph:'scroll', hue:150,
    fx:{draw:3,exhaust:1}, up:{draw:4}, text:f=>`Draw ${f.draw} cards. Exhaust.` },
  wardsigil:  { name:'Ward Sigil', cost:1, type:'skill', rarity:'uncommon', target:'self', glyph:'star', hue:230,
    fx:{block:6,might:1}, up:{block:9}, text:f=>`Gain ${f.block} Block and ${f.might} Might.` },
  furnaceheart:{ name:'Furnace Heart', cost:2, type:'power', rarity:'uncommon', target:'self', glyph:'flame', hue:14,
    fx:{power:'emberAmp'}, up:{cost:1}, text:()=>`Power: your Ember burns for +2 and every Ember you apply is +1.` },
  oathiron:   { name:'Oath of Iron', cost:1, type:'power', rarity:'uncommon', target:'self', glyph:'shield', hue:200,
    fx:{power:'ironOath'}, up:{power:'ironOathPlus'}, text:()=>`Power: at the start of your turn, gain 4 Block.` },
  relentless: { name:'Relentless Collector', cost:2, type:'power', rarity:'uncommon', target:'self', glyph:'chain', hue:35,
    fx:{power:'relentless'}, up:{cost:1}, text:()=>`Power: at the start of your turn, gain 1 Might.` },

  // ---- rare ----
  finalaudit: { name:'The Final Audit', cost:3, type:'attack', rarity:'rare', target:'all', glyph:'eye', hue:275,
    fx:{dmg:18}, up:{dmg:24}, text:f=>`Deal ${f.dmg} damage to ALL enemies.` },
  execseal:   { name:"Executioner's Seal", cost:2, type:'attack', rarity:'rare', target:'enemy', glyph:'seal', hue:0,
    fx:{dmg:20,cracked:2}, up:{dmg:26}, text:f=>`Deal ${f.dmg} damage. Apply ${f.cracked} Cracked.` },
  ashfall:    { name:'Ashfall', cost:2, type:'attack', rarity:'rare', target:'all', glyph:'cloud', hue:18,
    fx:{dmg:8,ember:3}, up:{dmg:10,ember:4}, text:f=>`Deal ${f.dmg} damage and apply ${f.ember} Ember to ALL enemies.` },
  phoenix:    { name:'Phoenix Clause', cost:2, type:'skill', rarity:'rare', target:'self', glyph:'heart', hue:330,
    fx:{heal:12,draw:2,exhaust:1}, up:{heal:16,draw:3}, text:f=>`Heal ${f.heal} HP. Draw ${f.draw}. Exhaust.` },
  timeless:   { name:'Timeless Contract', cost:0, type:'skill', rarity:'rare', target:'self', glyph:'key', hue:48,
    fx:{energy:2,draw:2,exhaust:1}, up:{energy:2,draw:3}, text:f=>`Gain ${f.energy} Energy. Draw ${f.draw}. Exhaust.` },
  aegis:      { name:'Aegis of the Vault', cost:2, type:'skill', rarity:'rare', target:'self', glyph:'gate', hue:220,
    fx:{block:18,might:1}, up:{block:24,might:2}, text:f=>`Gain ${f.block} Block and ${f.might} Might.` },
  secondbell: { name:'The Second Bell', cost:2, type:'power', rarity:'rare', target:'self', glyph:'bell', hue:255,
    fx:{power:'secondBell'}, up:{cost:1}, text:()=>`Power: draw 1 extra card each turn.` },
};
export const cardFx = (id, up) => { const c = CARDS[id]; return { ...c.fx, ...(up ? c.up : {}) }; };
export const cardCost = (id, up) => { const c = CARDS[id]; return (up && c.up.cost !== undefined) ? c.up.cost : c.cost; };
export const REWARD_POOL = Object.keys(CARDS).filter(id => CARDS[id].rarity !== 'starter');

// move kinds: attack{amt,hits} block{amt} buff{might} debuff{status:'dimmed'|'cracked',amt}
//             attackDebuff{amt,status,samt} drain{amt,heal}
export const ENEMIES = {
  ashhound:  { name:'Ash Hound', hp:[26,32], shape:'hound', hue:24, tier:1,
    moves:[{kind:'attack',amt:7},{kind:'attack',amt:5,hits:2},{kind:'buff',might:2}] },
  sootimp:   { name:'Soot Imp', hp:[20,26], shape:'imp', hue:270, tier:1,
    moves:[{kind:'attack',amt:6},{kind:'debuff',status:'dimmed',amt:1},{kind:'attack',amt:8}] },
  ledgermite:{ name:'Ledger Mite', hp:[22,28], shape:'mite', hue:150, tier:1,
    moves:[{kind:'attack',amt:5,hits:2},{kind:'block',amt:8},{kind:'attack',amt:9}] },
  bellacolyte:{ name:'Bell Acolyte', hp:[32,39], shape:'acolyte', hue:225, tier:2,
    moves:[{kind:'attack',amt:9},{kind:'block',amt:10},{kind:'attackDebuff',amt:7,status:'cracked',samt:1}] },
  rustknight:{ name:'Rust Knight', hp:[39,46], shape:'knight', hue:18, tier:2,
    moves:[{kind:'attack',amt:11},{kind:'block',amt:12},{kind:'attack',amt:7,hits:2}] },
  inkwraith: { name:'Ink Wraith', hp:[30,37], shape:'wraith', hue:285, tier:2,
    moves:[{kind:'drain',amt:8,heal:5},{kind:'debuff',status:'dimmed',amt:2},{kind:'attack',amt:12}] },
  furnacebrute:{ name:'Furnace Brute', hp:[52,61], shape:'brute', hue:10, tier:3,
    moves:[{kind:'attack',amt:14},{kind:'buff',might:2},{kind:'attack',amt:8,hits:2}] },
  mirrorbailiff:{ name:'Mirror Bailiff', hp:[44,51], shape:'knight', hue:195, tier:3,
    moves:[{kind:'block',amt:14},{kind:'attackDebuff',amt:10,status:'cracked',samt:2},{kind:'attack',amt:13}] },
  nailchoir: { name:'Choir of Nails', hp:[41,48], shape:'choir', hue:320, tier:3,
    moves:[{kind:'attack',amt:4,hits:3},{kind:'debuff',status:'dimmed',amt:1},{kind:'attack',amt:15}] },
  // elites
  gildedbailiff:{ name:'The Gilded Bailiff', hp:[84,95], shape:'knight', hue:45, tier:9, elite:true,
    moves:[{kind:'attack',amt:13},{kind:'block',amt:16},{kind:'attackDebuff',amt:10,status:'cracked',samt:2},{kind:'buff',might:2}] },
  cinderwidow:{ name:'Widow of Cinders', hp:[77,88], shape:'wraith', hue:340, tier:9, elite:true,
    moves:[{kind:'attack',amt:6,hits:3},{kind:'drain',amt:11,heal:7},{kind:'debuff',status:'dimmed',amt:2}] },
  tollkeeper:{ name:'The Tollkeeper', hp:[92,103], shape:'brute', hue:160, tier:9, elite:true,
    moves:[{kind:'attack',amt:16},{kind:'block',amt:18},{kind:'attack',amt:9,hits:2},{kind:'buff',might:2}] },
  // boss
  finalauditor:{ name:'THE FINAL AUDITOR', hp:[168,168], shape:'auditor', hue:265, tier:10, boss:true,
    moves:[{kind:'attack',amt:15},{kind:'attackDebuff',amt:11,status:'cracked',samt:2},
           {kind:'block',amt:20},{kind:'attack',amt:8,hits:3},{kind:'buff',might:2},
           {kind:'debuff',status:'dimmed',amt:2}] },
};

export const RELICS = {
  emberheart:{ name:'Ember Heart', glyph:'flame', hue:14, text:'Start each battle with 1 Might.' },
  ironboots: { name:'Iron Boots', glyph:'shield', hue:210, text:'Start each battle with 8 Block.' },
  wideledger:{ name:'Wide Ledger', glyph:'scroll', hue:150, text:'Draw 1 extra card on the first turn of each battle.' },
  coffer:    { name:'Drowned Coffer', glyph:'coin', hue:45, text:'Gain 30% more gold.' },
  lantern:   { name:'Second Lantern', glyph:'star', hue:48, text:'Gain 1 Energy on the first turn of each battle.' },
  bandage:   { name:'Sailcloth Bandage', glyph:'heart', hue:340, text:'Heal 4 HP after each battle.' },
  whetgem:   { name:'Whet Gem', glyph:'gem', hue:190, text:'Your first attack each battle deals +6 damage.' },
  thickcoat: { name:'Thick Coat', glyph:'gate', hue:220, text:'+12 Max HP.' },
  haggle:    { name:"Haggler's Tongue", glyph:'quill', hue:170, text:'Shop prices are 25% lower.' },
  phoenixfeather:{ name:'Phoenix Feather', glyph:'spiral', hue:20, text:'The first time you would die, survive at 15 HP instead.' },
};

export const POTIONS = {
  heal:  { name:'Ember Tonic', glyph:'heart', hue:340, text:'Heal 14 HP.' },
  energy:{ name:'Bellwater', glyph:'bolt', hue:48, text:'Gain 2 Energy.' },
  blast: { name:'Bottled Ashfall', glyph:'flame', hue:14, text:'Deal 12 damage to ALL enemies.' },
  guard: { name:'Iron Draught', glyph:'shield', hue:210, text:'Gain 12 Block.' },
  draw:  { name:'Ink of Clarity', glyph:'eye', hue:255, text:'Draw 3 cards.' },
};

export const EVENTS = [
  { id:'fountain', title:'The Drowned Fountain', glyph:'drop', hue:200,
    body:'Black water laps at a fountain that should not be underground. Coins glint below — old debts, paid in full, sinking.',
    choices:[
      { label:'Drink deep', sub:'Heal 18 HP', fx:{heal:18} },
      { label:'Fish out the coins', sub:'Gain 65 gold, lose 6 HP', fx:{gold:65,hp:-6} },
      { label:'Walk on', sub:'Nothing happens', fx:{} } ] },
  { id:'shrine', title:'Shrine of the Ninth Bell', glyph:'bell', hue:255,
    body:'Nine small bells hang in the dark. Eight are silent. The ninth rings once, politely, as you approach.',
    choices:[
      { label:'Offer 50 gold', sub:'Gain a random relic', fx:{gold:-50,relic:1}, needGold:50 },
      { label:'Ring it back', sub:'Upgrade a random card', fx:{upgradeRandom:1} },
      { label:'Bow and leave', sub:'Heal 6 HP', fx:{heal:6} } ] },
  { id:'moth', title:'The Moth Broker', glyph:'moth', hue:45,
    body:'A moth the size of a hound wears a waistcoat of receipts. "I buy memories," it says. "Yours smell expensive."',
    choices:[
      { label:'Sell a memory', sub:'Remove a random card, gain 80 gold', fx:{removeRandom:1,gold:80} },
      { label:'Buy a secret', sub:'Lose 8 HP, gain a rare card', fx:{hp:-8,rareCard:1} },
      { label:'Decline', sub:'Nothing happens', fx:{} } ] },
  { id:'forge', title:'A Forge, Still Warm', glyph:'flame', hue:16,
    body:'Someone left in a hurry. The coals remember hands. Your cards feel heavier near the anvil, eager.',
    choices:[
      { label:'Reforge a card', sub:'Upgrade a card of your choice', fx:{upgradePick:1} },
      { label:'Melt down scrap', sub:'Gain 45 gold', fx:{gold:45} },
      { label:'Rest by the coals', sub:'Heal 12 HP', fx:{heal:12} } ] },
  { id:'gambler', title:'The Toll Gambler', glyph:'coin', hue:48,
    body:'A one-eyed tollkeeper shuffles a deck of other people\'s contracts. "Double or drown," he grins.',
    choices:[
      { label:'Bet 40 gold', sub:'50%: gain 90 gold', fx:{gamble:40}, needGold:40 },
      { label:'Watch a round', sub:'Gain a potion', fx:{potion:1} },
      { label:'Leave', sub:'Nothing happens', fx:{} } ] },
  { id:'library', title:'The Sunken Reading Room', glyph:'scroll', hue:150,
    body:'Shelves rise from floodwater. Every book is a ledger. Every ledger has your name in it, in a hand you almost recognize.',
    choices:[
      { label:'Read your page', sub:'Gain a random card, lose 5 HP', fx:{card:1,hp:-5} },
      { label:'Tear out a page', sub:'Remove a card of your choice', fx:{removePick:1} },
      { label:'Close the book', sub:'Heal 8 HP', fx:{heal:8} } ] },
];
