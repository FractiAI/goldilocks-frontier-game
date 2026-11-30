# Goldilocks

Goldilocks is a walking game with no battles about one night: you go to sleep in a town of separate pieces and walk it through nine steps while a patient voice, Vigil, helps it become one coordinated town by morning. You pin a chart together, check a mirror, read a pattern from above, raise a stack of levers, share a market, hold a fair hearing, read four gauges and lead three households across a bridge, and each district takes its color back as you finish its step. It is a game in each of the three views, with no creature, no encounter and nobody to fight, and it is told in English and Spanish.

## Play it

**In a browser, now:** https://docxology.github.io/Frontier_Studio/games/goldilocks/ (the studio's public site, which carries this game beside the studio's own).

This repository's `gh-pages` branch holds the same game pressed for https://fractiai.github.io/goldilocks-frontier-game/, which plays once GitHub Pages is turned on for the repository (Settings, Pages, "Deploy from a branch", branch `gh-pages`, folder `/ (root)`).

| From above | In first person | In the chase view |
|---|---|---|
| ![The Pattern Yard from above: three bays of plan stones and an empty fourth place](docs/pattern-yard-above.png) | ![The Gauge Garden at eye level](docs/gauge-garden-first-person.png) | ![The west bank of the Crossing from behind the walker](docs/footbridge-chase.png) |

## The story it is told after

The game is a retelling, in its own words, of the Frontier Soft Story [Is This the Goldilocks Path to a New World Operating System?](https://fractisi.vercel.app/library/papers/golden-night-goldilocks-path/) by FractiAI Research (credited in CREDITS.md and NOTICE). In that story you sleep in an old, fragmented world, a coordinated intelligence maps its infrastructure overnight, finds the patterns that can be reused and coordinates change down to the machinery, and by morning the same world runs as one abundant system. The "Goldilocks path" is the just-right order of doing it, in nine steps, compared with five other orders that do worse; its motto is *share the world once, exchange the differences, rebuild only what is needed*.

The game keeps the story's hope and its hedging. Vigil says more than once that this is a story and a model, not a prophecy and not a proof, and the last page of the ledger is blank on purpose. The puzzles, places, people and sentences are the game's own; none of the page's sentences is copied.

## How to play it

**In the studio** (Frontier Studio, where it is made): this folder is mounted at `games/goldilocks`. Start it with `node tools/frontier.mjs serve goldilocks` (add `?view=chase` or `?view=firstperson` to start in another view), or open the studio on it with `node tools/frontier.mjs studio goldilocks`.

**On its own**, with no studio: the pressed game (see "Pressing it out") is a plain folder. Serve it from any web server, or open `desktop/game.html` by double click. Published as this repository's pages branch it plays from a link, installs on a phone's home screen and keeps itself for play with no connection.

Walk with W, A, S, D or the arrow keys, interact with F, turn a page of text with Enter or Space, step through the three views with V (or choose one with 1, 2 and 3). Tab or P opens the pause menu, whose Journal says what to do next in each step. Vigil also says where you are, and what the night asks there, the first time you step onto each map. A game waits for a first key or tap, and a gamepad and touch controls work too.

### The night, step by step

The nine steps are the nine tasks. Each is done in one district, and finishing it brings that district back sharper and in color (the reveal): gray and coarse at first, then one hue, then the whole spectrum, then metallic. A gate stands between each district and the next, and opens when the step is done. The districts together cover the story's eleven dimensions.

| Step | District (map) | Dimensions it touches | What you do | Best seen from |
|---|---|---|---|---|
| 1. Reconstruct the shared world | Chart House (Quarter) | knowledge | Find three survey sheets, two in the lane and one in the house, and pin them together on the table. | any |
| 2. Predict how it will behave | Mirror Hall (Works) | intelligence | Read three boards, then strike three plates in the order Vigil does things: listen, share, act. Needs the chart. | any |
| 3. Discover the reusable architecture | Pattern Yard (Works) | materials and ecology, machinery | Three bays of plan stones are one shape, repeated; dig under the heart of the empty fourth place and set the keystone in the socket. | from above |
| 4. Coordinate the whole stack | Switchyard (Works) | energy, digital infrastructure, machinery, transport | Slot the template into the board and raise five levers up a stair, the lowest first; light the lamp at the top. | any |
| 5. Establish prosperity for everyone | Commons Market (Commons) | habitat, culture | Take three share tokens from the stall and give one to each household. | any |
| 6. Activate the separate branch | Hearing Room (Commons) | governance | Bring a reading of harm from the cistern to the notice board, hear both sides at the bench, and have the appeal desk review the finding. The branch stands apart from the market. | any |
| 7. Verify safety, rights, ecology and capacity | Gauge Garden (Commons) | health, materials and ecology | Read four dials on four walls and set each lever to what its needle asks (low wants more, high wants less, just right stays); press the seal. | first person |
| 8. Bring everyone across | Footbridge (Crossing) | transport, habitat | Read the pips on three masts and take the households over the bridge in their order; light the far lamp. | chase |
| 9. Keep improving | Morning Hill (Crossing) | culture, knowledge | Put back every broker's offer, climb the hill, light the lamp, and open the ledger. The morning comes. | any |

### The five brokers

A broker in a bright coat stands in five of the districts and offers one of the five other orders as a shortcut: intelligence first, infrastructure first, economy first, centralized control, slow increments. Taking an offer opens its district to color at once, and then the work it was meant to spare you jams, with a sentence that says why. Speaking to the broker again puts the offer back, and the game can always be finished: the last step waits until every offer is back. The playthroughs take none of them, and `checks.mjs` takes all five and puts them back.

### Three views, on purpose

Each view has a reason to be used at least once, and the game finishes in any single view.

- **From above: the Pattern Yard.** Three rings of plan stones five tiles square lie in a yard, and the fourth place is empty. From above the repetition is plain; on the ground it is a few stripes of stone. The keystone is under the heart of the empty place.
- **In first person: the Gauge Garden.** Four dial walls share one plaster top, so from above they are alike; each is read close to, at eye level, with the needle low, in the middle or high.
- **In the chase view: the Footbridge.** Three masts two tiles tall stand behind a rail three quarters of a tile high, and the sign on the bank lights them, since the sight of the ground cannot reach over the rail. The first-person eye (half a tile up) is stopped by the rail; the chase camera (nine tenths up) sees over it to the pips on each mast, which stand clear above the figure drawn on the player.

## What is here

| Path | Holds |
|---|---|
| `project.json` | The project: one tileset with its atlas, eight items, flags and counters, nine tasks, events, a presentation (its own palette and frame sizes) and rules. Written by the build. |
| `maps/quarter.json`, `works.json`, `commons.json`, `crossing.json` | The four maps: the Quarter (24 by 16, two regions), the Works (36 by 18, three), the Commons (36 by 18, three) and the Crossing (30 by 18, two). Ten regions in all, ten hues. |
| `strings/es.json` | The Spanish table, made by the build from the translation kept beside each English line. |
| `art/goldilocks-tiles.png` | The tile atlas, drawn by code: seventeen tile kinds (with faces for the walls) and ten figures. `art/PROVENANCE.json` records it. |
| `build/` | The game's own build: `build.mjs` writes the project, maps and Spanish from `content.mjs`, `maps.mjs`, `canvas.mjs`, `layout.mjs`, `tileset.mjs`, `presentation.mjs` and `text.mjs`; `draw-tiles.mjs` draws the atlas; `music.mjs` holds the music, a loop of its own for each of the ten regions. |
| `playthrough.mjs` | The plan the scripted player follows to play the whole game. |
| `recordings/` | `playthrough.json`, `playthrough-chase.json` and `playthrough-firstperson.json`: a whole game in each view, each replaying to its digest. |
| `checks.mjs` | What the game promises, checked by `frontier test`: it matches its build and its art, the morning in all three recordings (with Vigil heard on each map), music of its own for every region, no battle feature in use, the Spanish and a hint for every step, the gates, the five shortcuts and their undo, the one order of each puzzle, the door, the palette's contrast and the view details above. |
| `VERSION`, `CHANGELOG.md` | The version, one line, which goes in the index a press writes; and what each version changed. |
| `docs/` | The three pictures above, drawn by `frontier render` at three times their size. |
| `LICENSE`, `NOTICE`, `CREDITS.md` | Apache License 2.0, its notice and the credits, with the source story. |

## Commands

The commands are the studio's, run from the root of a Frontier Studio checkout that has this folder mounted at `games/goldilocks`. Every one takes `--json`.

Check the project:

```
node tools/frontier.mjs validate goldilocks
```

Run every check: project, strings, art records, every recording replayed against its digest, the playthrough plan played again, and `checks.mjs`:

```
node tools/frontier.mjs test goldilocks
```

Play the exported game in a browser:

```
node tools/frontier.mjs serve goldilocks
```

Open the studio on this game:

```
node tools/frontier.mjs studio goldilocks
```

Replay a recording (a file, or a name in `recordings/`):

```
node tools/frontier.mjs play goldilocks playthrough-chase
```

Regenerate the three recordings from the plan (after any change that alters how the game plays):

```
node tools/frontier.mjs playthrough goldilocks
```

Draw a frame to a PNG (`--view` is `topdown`, `chase` or `firstperson`; `--map`, `--x`, `--y` and `--angle` place the player, and `--explore 1` draws everything at full color):

```
node tools/frontier.mjs render goldilocks --view topdown --out goldilocks.png
```

Export a standalone game into `out/goldilocks/`, and package it as a desktop folder in `out/goldilocks-desktop/`:

```
node tools/frontier.mjs export goldilocks
node tools/frontier.mjs package goldilocks
```

Fork it into `games/<new-id>/`:

```
node tools/frontier.mjs new --from goldilocks <new-id>
```

Rebuild the project, maps and Spanish from the build (`--check` says which files differ, `--ascii` prints the maps):

```
node tools/frontier.mjs build goldilocks
```

### Pressing it out

`press` writes everything this repository needs to be played without the studio: the standalone export with its offline worker, manifest and icons laid out to be served from the root of a branch, the desktop folder under `desktop/`, and `press.json`, an index of what was written with the studio commit and this game's version.

```
node tools/frontier.mjs press goldilocks <outDir> --url https://fractiai.github.io/goldilocks-frontier-game/
```

Give it a worktree of this repository's pages branch (or an empty folder) that lies outside the studio checkout, commit what it wrote and push that branch. To release a version, change `VERSION`, tag the commit of the game and press again. The studio's own document, docs/EXPORT.md under "A game in its own repository", has the steps; the address above is where the pages branch of this repository is served once GitHub Pages is on for it. A press is made for one address, so the copy on the studio's site is pressed separately, by the studio's `site --incubated`.

## Working on it

The game is written by the code in `build/`, which imports the studio's sources by relative path, so it is worked on inside a studio checkout with this repository mounted at `games/goldilocks` (a git submodule): change the build, run `node tools/frontier.mjs build goldilocks`, regenerate the recordings with `playthrough`, then run `test`. The studio's own gate counts only the games tracked in the studio's repository, so it does not depend on this one; run `test` here before committing. The build, the checks and the plan need the studio; the pressed game does not.

## License

Apache License 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)). Every name, place, line of text, picture and note of music is original; the story it is told after is credited in [CREDITS.md](CREDITS.md). The tile art is drawn by `build/draw-tiles.mjs` and recorded in `art/PROVENANCE.json`.
