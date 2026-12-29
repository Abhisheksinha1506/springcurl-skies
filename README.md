# Springcurl Skies

![Concept art: Pip, a kid with springy hair, leaps between floating islands to catch golden stars before the flag.](docs/concept-art.svg)

A curly-haired kid leaps across floating islands, collecting stars on the way to the flag.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://springcurl-skies.vercel.app

![springcurl-skies Architecture](docs/architecture.svg)

<details>
<summary>Technical Architecture &amp; Audit Flowchart (Mermaid)</summary>

```mermaid
flowchart TB
    subgraph Entry["1. Entry & Interface (JavaScript/HTML)"]
        UI["render.js, fx.js"]
    end
    subgraph Core["2. Audited Code Modules"]
        Logic["curl, cloud, tree, skyArt"]
    end
    subgraph Data["3. State, Assets & Integrations"]
        Store["Local Runtime"]
        Audit["[AUDIT] No CI/CD workflow (.github/workflows)"]
    end
    UI -->|"Invokes / Events"| Logic
    Logic -->|"Reads / Writes"| Store
    Logic -.->|"Audit Finding"| Audit
```

</details>

## Features
- **Side-scrolling platformer** — run, jump with coyote time, land on
  floating platforms across three themed worlds.
- **Stars & score** — golden stars to collect (+50 each), flag finish
  bonus (+300 + star bonus).
- **Two hazard types** — patrolling spike-balls that pace platform edges
  and static spike traps; three lives, knockback + invulnerability frames.
- **3 levels** — Sunny Meadow, Twisty Woods, Starfall Summit — with
  increasing platform complexity and hazard density.
- **Headless sim** — `sim.js` runs under Node; 16 smoke checks cover
  movement, jumping, falls, hazards, stars, goals, campaign win, and
  game over.

## How to play
Open `game/index.html` in any modern browser.

- **← / → or A / D** — run
- **↑ / W / Space** — jump
- **Enter** — start / return to title

Collect stars, avoid the red patrol hazards and brown spike traps, and
reach the golden flag at the end of each world. Three hits ends the run;
clearing all three levels wins the adventure.

## Getting started

```bash
open game/index.html                 # macOS
python3 -m http.server -d game 8000  # or serve statically

node game/tests/smoke.js             # 16 headless checks
```

## Game content
Each level is a hand-tuned platform layout: a ground row, floating
platforms, star placements, patrol paths, and a flag goal. The player has
3 lives; hazards knock back with brief invulnerability; falling off the
world costs a life and respawns. Level clear auto-advances; final level
shows ADVENTURE COMPLETE.

## Project structure

```
game/js/data.js     — 3 level definitions, hazards, player tuning
game/js/sim.js      — pure sim: platform physics, hazards, stars, goals
game/js/render.js   — side-view canvas renderer + HUD
game/js/game.js     — input + loop
game/tests/smoke.js — 16 headless checks
```

## Controls reference
| Input | Action |
|---|---|
| ← / → or A / D | Run left / right |
| ↑ / W / Space | Jump (with coyote-time forgiveness) |
| Enter | Start / return to title |

Physics constants live in `DATA.player`: speed 240 px/s, jump velocity
-560, gravity 1500, coyote window 0.1 s. Patrol hazards move at 70 px/s
and bounce between platform edges; spike traps are static damage zones.
Hearts display lives; score combines stars and level bonuses.

## Roadmap / known issues
Everything gameplay-related is invented — only installer metadata survives. See `docs/KNOWN_ISSUES.md` and `TODO.md`.

## Design notes
Pip's curls are the signature visual, the platformer genre matches "Adventures" better than a point-and-click for a demo this size, and the star/flag/hazard loop is the genre's most proven formula. Coyote time and knockback-invulnerability keep it forgiving for the likely young audience.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
