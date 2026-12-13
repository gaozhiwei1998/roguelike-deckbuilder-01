# roguelike-deckbuilder-01 — Cinder Ledger

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/gaozhiwei1998/roguelike-deckbuilder-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/gaozhiwei1998/roguelike-deckbuilder-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Cinder Ledger** — an original, complete roguelike deckbuilder that plays offline in a desktop browser from static files. Every debt in the flooded furnace-city comes due, and you are the Collector who settles them.

Descend **13 floors** on a branching map of battles, elites, rest landings, the Moth Market, and strange events, down to **the Final Auditor**. Combat is turn-based card play: a fanned hand, a 3-Energy counter, draw/discard piles, enemy **intent bubbles** you can hover to read, Block, and four statuses (Ember burns, Cracked takes +50%, Dimmed attacks weaker, Might hits harder). Build your deck from **31 original cards** (attacks, skills, powers, upgraded forms), collect **10 relics** and potions, upgrade at rest landings, burn weak pages at the market, and chase seeded runs — same seed, same city.

- Mouse + keyboard (1–9 play/select, E end turn, D deck, Esc close)
- Hand-drawn inline SVG art, no images, no network requests, tiny WebAudio bleeps
- Pure engine (`game/src/engine.js`) separated from UI, so whole runs simulate headlessly in Node

## Play it

```sh
node serve.ts        # then open http://localhost:8080
```

Add `?seed=123` for a seeded run, or `?shot=title|map|battle|reward&seed=1` to stage each screen.

## Hand it in

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts   # copies game/ + screenshots/, writes dossier.json
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
