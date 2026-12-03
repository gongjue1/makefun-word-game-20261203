# Blend Lab

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/gongjue1/makefun-word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/gongjue1/makefun-word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Blend Lab** is an original word game for desktop browsers, built for the
make.fun bounty “Build a Word Game People Want to Play”
(u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01, $100 prize pool,
ten paid places).

Every round the lab hands you **two words and a clue**. Weld them into a
single new word — a *portmanteau* — and type it before the timer runs out.
**BREAKFAST** + **LUNCH** → **BRUNCH**. **SMOKE** + **FOG** → **SMOG**.
**HUNGRY** + **ANGRY** → **HANGRY**.

The twist: after every weld the lab shows the **anatomy** — which half of
the new word came from which parent — so each round teaches you a word to
keep. Ten rounds, 25 seconds each, three hearts; fast welds and streaks
multiply your score, hints reveal the next letter for 15 points. Thirty
real portmanteaus are in the lab book, ten per game.

## Play

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. The game is plain static
files under `game/` with no build step and no network request.

- **Type letters** — fill the tiles
- **Backspace** — erase a letter
- **Enter** — weld your answer
- **Hint button** — reveal the next letter (−15 pts)

## Files

- `game/index.html` — page shell and the four screens (title, play, feedback, end)
- `game/css/style.css` — the lab-bench look
- `game/js/words.js` — the 30 portmanteaus, each with its two parents, clue and weld split
- `game/js/game.js` — rounds, scoring, timer, hearts, hints
- `game/js/ui.js` — rendering, keyboard/mouse input, staged screenshot scenes
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
