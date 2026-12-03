// Blend Lab — rendering, input and the timer loop.
// The game is DOM, not canvas: every letter the player types lands in a
// row of tiles, and every screen (title, play, feedback, end) is a section
// the code shows or hides. `?shot=title|play|end` stages a fixed scene for
// screenshots: the same code path a player walks, frozen mid-game.
import {
  ROUNDS_PER_GAME,
  SECONDS_PER_ROUND,
  MAX_HEARTS,
  HINT_COST,
  freshState,
  currentBlend,
  submitGuess,
  timeOut,
  useHint,
  advance,
  startGame,
  accuracy,
  grade,
} from './game.js';

const $ = (id) => document.getElementById(id);
const state = freshState(20261203);
let timerId = null;

function show(screen) {
  for (const name of ['title', 'play', 'feedback', 'end']) {
    $(`screen-${name}`).classList.toggle('hidden', name !== screen);
  }
}

function heartsRow(hearts) {
  return '♥'.repeat(hearts) + '<span class="lost">' + '♥'.repeat(MAX_HEARTS - hearts) + '</span>';
}

function renderTitle() {
  show('title');
  stopTimer();
}

function renderPlay() {
  const blend = currentBlend(state);
  show('play');
  $('round-label').textContent = `Round ${state.round + 1} of ${ROUNDS_PER_GAME}`;
  $('score').textContent = state.score;
  $('streak').textContent = `🔥 ${state.streak}`;
  $('hearts').innerHTML = heartsRow(state.hearts);
  $('word-a').textContent = blend.a;
  $('def-a').textContent = blend.aDef;
  $('word-b').textContent = blend.b;
  $('def-b').textContent = blend.bDef;
  $('clue').textContent = blend.clue;
  renderGuess();
  renderTimer();
  $('hint-btn').textContent = `💡 Hint (−${HINT_COST} pts)`;
  startTimer();
}

function renderGuess() {
  const blend = currentBlend(state);
  const tiles = $('tiles');
  tiles.innerHTML = '';
  const hint = blend.blend.slice(0, state.revealed);
  const shown = (state.guess || hint).padEnd(blend.blend.length, '·');
  for (let i = 0; i < blend.blend.length; i++) {
    const tile = document.createElement('span');
    tile.className = 'tile';
    if (i < state.revealed) tile.classList.add('hinted');
    tile.textContent = shown[i] === '·' ? '' : shown[i].toUpperCase();
    tiles.appendChild(tile);
  }
  $('guess-count').textContent = `${state.guess.length}/${blend.blend.length} letters`;
}

function renderTimer() {
  const t = Math.max(0, state.timeLeft);
  $('timer-num').textContent = `${Math.ceil(t)}s`;
  $('timer-fill').style.width = `${(t / SECONDS_PER_ROUND) * 100}%`;
  $('timer-fill').classList.toggle('low', t <= 5);
}

function startTimer() {
  stopTimer();
  timerId = window.setInterval(() => {
    state.timeLeft = Math.max(0, state.timeLeft - 0.25);
    renderTimer();
    if (state.timeLeft <= 0) {
      stopTimer();
      timeOut(state);
      renderFeedback();
    }
  }, 250);
}

function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function renderFeedback() {
  const r = state.lastResult;
  show('feedback');
  stopTimer();
  $('fb-title').textContent = r.ok
    ? `✓ Welded! +${r.points} pts`
    : r.timedOut
      ? '⏰ Time ran out!'
      : '✗ Not quite — the weld broke';
  $('fb-title').className = r.ok ? 'fb-good' : 'fb-bad';
  $('fb-blend').innerHTML =
    `<span class="part-a">${r.blend.aPart}</span><span class="part-b">${r.blend.bPart}</span>`;
  $('fb-anatomy').textContent =
    `${r.blend.aPart.toUpperCase()} from “${r.blend.a}” + ${r.blend.bPart.toUpperCase()} from “${r.blend.b}” = ${r.blend.blend.toUpperCase()}`;
  $('fb-clue').textContent = r.blend.clue;
  $('fb-score').textContent = `Score ${state.score} · Round ${state.round + 1} of ${ROUNDS_PER_GAME} · ♥ ${state.hearts}`;
  $('fb-next').textContent =
    state.hearts <= 0 || state.round + 1 >= ROUNDS_PER_GAME ? 'See results →' : 'Next round →';
}

function renderEnd() {
  show('end');
  stopTimer();
  $('end-grade').textContent = grade(state);
  $('end-score').textContent = state.score;
  $('end-stats').textContent =
    `${state.correct} of ${state.answered} blends welded · best streak ${state.bestStreak} · accuracy ${accuracy(state)}%`;
  const list = $('end-solved');
  list.innerHTML = '';
  for (const word of state.solved) {
    const chip = document.createElement('span');
    chip.className = 'chip';
    chip.textContent = word.toUpperCase();
    list.appendChild(chip);
  }
  if (state.solved.length === 0) list.textContent = 'No blends welded this time — the lab awaits your return.';
}

function submit() {
  if (state.screen !== 'play') return;
  const blend = currentBlend(state);
  if (state.guess.length !== blend.blend.length) {
    $('guess-count').textContent = `Type all ${blend.blend.length} letters first!`;
    return;
  }
  stopTimer();
  submitGuess(state, state.guess);
  renderFeedback();
}

function bind() {
  $('start-btn').addEventListener('click', () => {
    startGame(state);
    renderPlay();
  });
  $('again-btn').addEventListener('click', () => {
    startGame(state);
    renderPlay();
  });
  $('submit-btn').addEventListener('click', submit);
  $('fb-next').addEventListener('click', () => {
    advance(state);
    if (state.screen === 'play') renderPlay();
    else renderEnd();
  });
  $('hint-btn').addEventListener('click', () => {
    if (state.screen !== 'play') return;
    const shown = useHint(state);
    if (shown === null) {
      $('guess-count').textContent = `Need ${HINT_COST} pts for a hint!`;
      return;
    }
    $('guess-count').textContent = `Hint: it starts with “${shown.toUpperCase()}”`;
    renderGuess();
    renderPlayHeads();
  });
  document.addEventListener('keydown', (e) => {
    if (state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      startGame(state);
      renderPlay();
      return;
    }
    if (state.screen === 'feedback' && e.key === 'Enter') {
      $('fb-next').click();
      return;
    }
    if (state.screen === 'end' && e.key === 'Enter') {
      startGame(state);
      renderPlay();
      return;
    }
    if (state.screen !== 'play') return;
    if (e.key === 'Enter') {
      submit();
    } else if (e.key === 'Backspace') {
      state.guess = state.guess.slice(0, -1);
      renderGuess();
    } else if (/^[a-zA-Z]$/.test(e.key)) {
      const blend = currentBlend(state);
      if (state.guess.length < blend.blend.length) {
        state.guess += e.key.toLowerCase();
        renderGuess();
      }
    }
  });
}

function renderPlayHeads() {
  $('score').textContent = state.score;
}

// ---- staged scenes for screenshots (?shot=...) ----
function stageShot(shot) {
  if (shot === 'play') {
    // Round 3, mid-guess: the first three letters typed, timer at 14s.
    startGame(state);
    state.deck = freshState(7).deck;
    state.round = 2;
    state.score = 320;
    state.streak = 2;
    state.hearts = 3;
    state.timeLeft = 14;
    state.guess = currentBlend(state).blend.slice(0, 3);
    renderPlay();
    state.timeLeft = 14; // renderPlay restarts the timer; freeze the display
    renderTimer();
    stopTimer();
    return;
  }
  if (shot === 'feedback') {
    // Round 1, just welded: BREAKFAST + LUNCH = BRUNCH, +150 pts.
    startGame(state);
    state.deck = freshState(7).deck;
    state.round = 0;
    // Find the brunch round in this deck and stage it as round 1.
    const brunchAt = state.deck.findIndex((w) => w.blend === 'brunch');
    if (brunchAt > 0) {
      const [brunch] = state.deck.splice(brunchAt, 1);
      state.deck.unshift(brunch);
    }
    state.score = 150;
    state.streak = 1;
    state.hearts = 3;
    state.lastResult = { ok: true, points: 150, blend: currentBlend(state), timedOut: false };
    state.screen = 'feedback';
    renderFeedback();
    return;
  }
  if (shot === 'end') {
    startGame(state);
    state.screen = 'end';
    state.score = 1240;
    state.correct = 8;
    state.answered = 10;
    state.bestStreak = 5;
    state.streak = 3;
    state.solved = ['brunch', 'smog', 'motel', 'spork', 'webinar', 'hangry', 'glamping', 'podcast'];
    renderEnd();
    return;
  }
  renderTitle(); // shot=title, or no shot: the how-to-play screen
}

bind();
window.__blendlab = { state, submit, useHint, advance };
stageShot(new URLSearchParams(window.location.search).get('shot') || 'title');
