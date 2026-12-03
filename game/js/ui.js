// Blend Lab — rendering, input and the timer loop.
// The game is DOM, not canvas: every letter the player types lands in a
// row of tiles, and every screen (title, play, feedback, end) is a section
// the code shows or hides. `?shot=title|play|end` stages a fixed scene for
// screenshots: the same code path a player walks, frozen mid-game.
import {
  ROUNDS_PER_GAME,
  MAX_HEARTS,
  HINT_COST,
  TIER_NAMES,
  tierOfRound,
  secondsForRound,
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
  const tier = tierOfRound(state.round);
  const badge = $('tier-badge');
  badge.textContent = TIER_NAMES[tier];
  badge.className = `tier t${tier + 1}`;
  $('round-wordlen').textContent = `${blend.blend.length} letters · ${secondsForRound(state.round)}s on the clock`;
  const dots = $('round-dots');
  dots.innerHTML = '';
  for (let i = 0; i < ROUNDS_PER_GAME; i++) {
    const dot = document.createElement('span');
    dot.className = 'dot' + (i < state.round ? ' done' : i === state.round ? ' now' : '');
    dot.textContent = i < state.round ? '✓' : i + 1;
    dots.appendChild(dot);
  }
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
    if (shown[i] !== '·') tile.classList.add('filled');
    tile.textContent = shown[i] === '·' ? '' : shown[i].toUpperCase();
    tiles.appendChild(tile);
  }
  $('guess-count').textContent = `${state.guess.length}/${blend.blend.length} letters`;
}

function renderTimer() {
  const total = secondsForRound(state.round);
  const t = Math.max(0, state.timeLeft);
  $('timer-num').textContent = `${Math.ceil(t)}s`;
  $('timer-fill').style.width = `${(t / total) * 100}%`;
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

// A burst of coloured confetti over the feedback card on a good weld.
function burstConfetti() {
  const box = $('confetti');
  box.innerHTML = '';
  const colours = ['#ffd95e', '#1d6fb8', '#b3541e', '#58a05c', '#e2547a', '#7a5fd0'];
  for (let i = 0; i < 28; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti-piece';
    piece.style.left = `${8 + Math.random() * 84}%`;
    piece.style.background = colours[i % colours.length];
    piece.style.animationDelay = `${Math.random() * 0.25}s`;
    piece.style.transform = `rotate(${Math.floor(Math.random() * 360)}deg)`;
    box.appendChild(piece);
  }
}

function renderFeedback() {
  const r = state.lastResult;
  show('feedback');
  stopTimer();
  const card = document.querySelector('.feedback-card');
  card.classList.remove('shake');
  if (r.ok) {
    burstConfetti();
    $('fb-points').textContent = `+${r.points} pts`;
    $('fb-points').className = 'fb-points good';
  } else {
    $('confetti').innerHTML = '';
    $('fb-points').textContent = r.timedOut ? 'The timer beat you to it' : 'No points this round';
    $('fb-points').className = 'fb-points bad';
    // A visible shake so a wrong weld feels wrong, not silent.
    void card.offsetWidth;
    card.classList.add('shake');
  }
  $('fb-title').textContent = r.ok
    ? '✓ Welded!'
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
    // Round 8, deep in the lab: a long tier-3 word, 8s left on a 20s
    // clock, a 3-streak burning, four letters already typed.
    startGame(state);
    state.deck = freshState(7).deck;
    state.round = 7;
    state.score = 640;
    state.streak = 3;
    state.hearts = 2;
    state.timeLeft = 8;
    state.guess = currentBlend(state).blend.slice(0, 4);
    renderPlay();
    state.timeLeft = 8; // renderPlay restarts the timer; freeze the display
    renderTimer();
    stopTimer();
    return;
  }
  if (shot === 'feedback') {
    // Round 1, just welded: the first word of the seed-7 deck, +150 pts.
    startGame(state);
    state.deck = freshState(7).deck;
    state.round = 0;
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
    state.score = 1480;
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
