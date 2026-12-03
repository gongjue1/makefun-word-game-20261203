// Blend Lab — game logic: rounds, scoring, timer, hearts.
// No DOM here: this module owns the state, ui.js owns the screen.
// A game is 10 rounds. Each round welds two words into one portmanteau;
// the player types the blend. Points reward speed and streaks; a wrong
// answer or a timeout costs one of three hearts.
import { BLENDS } from './words.js';

export const ROUNDS_PER_GAME = 10;
export const SECONDS_PER_ROUND = 25;
export const MAX_HEARTS = 3;
export const HINT_COST = 15;
// The difficulty curve: rounds 1-4 are warm-up words (25s), 5-7 tricky
// (22s), 8-10 deep-lab words (20s). Longer, rarer words, less time.
export const ROUNDS_PER_TIER = [4, 3, 3];
export const SECONDS_PER_TIER = [25, 22, 20];
export const TIER_NAMES = ['Warm-up', 'Getting tricky', 'Deep Lab'];

export function tierOfRound(round) {
  let left = round;
  for (let t = 0; t < ROUNDS_PER_TIER.length; t++) {
    if (left < ROUNDS_PER_TIER[t]) return t;
    left -= ROUNDS_PER_TIER[t];
  }
  return ROUNDS_PER_TIER.length - 1;
}

export function secondsForRound(round) {
  return SECONDS_PER_TIER[tierOfRound(round)];
}

/** A tiny deterministic shuffle so staged screenshots are reproducible. */
function shuffleIndices(indices, next) {
  const deck = [...indices];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function shuffledDeck(seed) {
  let s = seed >>> 0 || 1;
  const next = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  // Shuffle each tier on its own, then stack them: warm-up first,
  // deep-lab words last, so the game gets harder as it goes.
  const deck = [];
  for (let t = 0; t < ROUNDS_PER_TIER.length; t++) {
    const tierIndices = BLENDS.map((w, i) => (w.tier === t + 1 ? i : -1)).filter((i) => i >= 0);
    deck.push(...shuffleIndices(tierIndices, next).slice(0, ROUNDS_PER_TIER[t]));
  }
  return deck.map((i) => BLENDS[i]);
}

export function freshState(seed) {
  return {
    screen: 'title', // title | play | feedback | end
    deck: shuffledDeck(seed ?? (Date.now() % 2147483647)),
    round: 0, // 0-based index into deck
    score: 0,
    hearts: MAX_HEARTS,
    streak: 0,
    bestStreak: 0,
    correct: 0,
    answered: 0,
    timeLeft: secondsForRound(0),
    guess: '',
    hintsUsed: 0,
    revealed: 0, // letters of the answer the hint has shown
    lastResult: null, // {ok, points, blend, aPart, bPart, timedOut}
    solved: [], // blends answered right, in order
  };
}

export function currentBlend(state) {
  return state.deck[state.round];
}

/** Points for a right answer: 100 base + up to 50 for speed, times a streak multiplier. */
export function pointsFor(state) {
  const speedBonus = Math.round(state.timeLeft * 2);
  const mult = Math.min(2, 1 + 0.1 * state.streak);
  return Math.round((100 + speedBonus) * mult);
}

export function submitGuess(state, rawGuess) {
  const guess = rawGuess.trim().toLowerCase();
  const blend = currentBlend(state);
  const ok = guess === blend.blend;
  state.answered += 1;
  if (ok) {
    const points = pointsFor(state);
    state.score += points;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.correct += 1;
    state.solved.push(blend.blend);
    state.lastResult = { ok: true, points, blend, timedOut: false };
  } else {
    state.hearts -= 1;
    state.streak = 0;
    state.lastResult = { ok: false, points: 0, blend, timedOut: false };
  }
  state.screen = 'feedback';
  return state.lastResult;
}

export function timeOut(state) {
  const blend = currentBlend(state);
  state.answered += 1;
  state.hearts -= 1;
  state.streak = 0;
  state.lastResult = { ok: false, points: 0, blend, timedOut: true };
  state.screen = 'feedback';
  return state.lastResult;
}

/** A hint reveals the next letter of the answer and costs points. */
export function useHint(state) {
  const blend = currentBlend(state);
  if (state.revealed >= blend.blend.length) return null;
  if (state.score < HINT_COST && state.hintsUsed === 0 && state.score === 0) {
    // First hint of the game is free when the player has nothing to spend.
  } else if (state.score < HINT_COST) {
    return null;
  } else {
    state.score -= HINT_COST;
  }
  state.revealed += 1;
  state.hintsUsed += 1;
  return blend.blend.slice(0, state.revealed);
}

/** Move on after feedback: next round, or the end screen when done. */
export function advance(state) {
  state.guess = '';
  state.revealed = 0;
  state.lastResult = null;
  if (state.hearts <= 0 || state.round + 1 >= ROUNDS_PER_GAME) {
    state.screen = 'end';
    return;
  }
  state.round += 1;
  state.timeLeft = secondsForRound(state.round);
  state.screen = 'play';
}

export function startGame(state) {
  const fresh = freshState();
  Object.assign(state, fresh, { screen: 'play' });
}

export function accuracy(state) {
  return state.answered === 0 ? 0 : Math.round((state.correct / state.answered) * 100);
}

/** Grade shown on the end screen. */
export function grade(state) {
  if (state.correct >= 9) return 'Word Smith Supreme';
  if (state.correct >= 7) return 'Master Blender';
  if (state.correct >= 5) return 'Journeyman Welder';
  if (state.correct >= 3) return 'Apprentice Mixer';
  return 'Still Stirring';
}
