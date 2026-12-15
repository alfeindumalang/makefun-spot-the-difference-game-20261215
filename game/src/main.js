// Double Take — game flow: menu, playing, paused, won, lost.
// Two near-identical pictures; click (or move the magnifier and press
// Enter) on either one to mark a difference. Finds score points and build
// a combo, wrong clicks cost five seconds, hints ring one difference in
// amber. Finish all six picture pairs, from the harbour to the rooftops.

import { LEVELS, buildLevel } from './levels.js';
import { drawPicture, PICTURE_W, PICTURE_H } from './render.js';
import { attachPointer, attachKeyboard } from './input.js';
import * as sound from './audio.js';

const WRONG_CLICK_SECONDS = 5;
const FIND_POINTS = 100;
const COMBO_STEP = 25;
const HINT_COST = 50;
const TIME_BONUS_PER_SECOND = 5;

const els = {};
for (const id of [
  'level-name', 'remaining-value', 'found-value', 'score-value', 'time-value',
  'stat-time', 'timebar', 'progress', 'btn-hint', 'hint-count', 'btn-pause',
  'btn-restart', 'btn-sound', 'btn-menu', 'canvas-left', 'canvas-right',
  'flash-left', 'flash-right', 'panel-left', 'panel-right', 'overlay',
  'overlay-title', 'overlay-text', 'overlay-stars', 'level-grid',
  'overlay-buttons', 'overlay-keys', 'toast',
]) {
  els[id] = document.getElementById(id);
}
const ctxLeft = els['canvas-left'].getContext('2d');
const ctxRight = els['canvas-right'].getContext('2d');

const params = new URLSearchParams(location.search);

const game = {
  screen: 'menu',
  levelIndex: 0,
  built: buildLevel(0),
  found: new Map(),
  score: 0,
  scoreAtLevelStart: 0,
  timeLeft: 0,
  timeTotal: 1,
  hintsLeft: 0,
  combo: 0,
  mistakes: 0,
  effects: [],
  cursor: { x: PICTURE_W / 2, y: PICTURE_H / 2, visible: false },
  hintDiff: null,
  hintUntil: 0,
  lastTickSecond: -1,
  stars: loadStars(),
};

function loadStars() {
  try {
    const raw = localStorage.getItem('double-take-stars');
    const parsed = raw ? JSON.parse(raw) : [];
    return LEVELS.map((_, i) => parsed[i] || 0);
  } catch {
    return LEVELS.map(() => 0);
  }
}

function saveStars() {
  try {
    localStorage.setItem('double-take-stars', JSON.stringify(game.stars));
  } catch {
    // Private mode etc.: stars simply do not persist.
  }
}

/* ---------------- HUD and toast ---------------- */

let toastTimer = 0;
function toast(message, kind = '') {
  els.toast.textContent = message;
  els.toast.className = `show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.className = '';
  }, 2100);
}

function formatTime(seconds) {
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function updateHud() {
  const total = game.built.differences.length;
  const foundCount = game.found.size;
  els['level-name'].textContent =
    game.screen === 'menu'
      ? 'Spot the difference'
      : `Level ${game.levelIndex + 1} · ${game.built.level.name}`;
  els['remaining-value'].textContent = String(total - foundCount);
  els['found-value'].textContent = `${foundCount}/${total}`;
  els['score-value'].textContent = String(game.score);
  els['time-value'].textContent = formatTime(game.timeLeft);
  els['hint-count'].textContent = `(${game.hintsLeft})`;
  els['btn-hint'].disabled = game.screen !== 'playing' || game.hintsLeft <= 0;
  const fraction = Math.max(0, Math.min(1, game.timeLeft / game.timeTotal));
  els.timebar.style.width = `${fraction * 100}%`;
  els.timebar.className = game.timeLeft <= 20 ? 'low' : '';
  els['stat-time'].className = `stat${game.screen === 'playing' && game.timeLeft <= 20 ? ' danger' : ''}`;
  els.progress.style.width = `${(foundCount / total) * 100}%`;
}

/* ---------------- overlays ---------------- */

function showOverlay({ title, text, stars = 0, buttons = [], keys = '', grid = false }) {
  els['overlay-title'].textContent = title;
  els['overlay-text'].textContent = text;
  els['overlay-stars'].innerHTML =
    stars > 0
      ? '★'.repeat(stars) + `<span class="off">${'★'.repeat(3 - stars)}</span>`
      : '';
  els['overlay-keys'].textContent = keys;
  const buttonRow = els['overlay-buttons'];
  buttonRow.innerHTML = '';
  for (const { label, primary, onClick } of buttons) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `big-button${primary ? ' primary' : ''}`;
    button.textContent = label;
    button.addEventListener('click', () => {
      sound.playClick();
      onClick();
    });
    buttonRow.appendChild(button);
  }
  const gridEl = els['level-grid'];
  gridEl.innerHTML = '';
  if (grid) {
    LEVELS.forEach((level, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'level-card';
      card.style.background = level.card;
      const earned = game.stars[index];
      card.innerHTML =
        `<span class="lv-num">Level ${index + 1}</span>` +
        `<span class="lv-name">${level.name}</span>` +
        `<span class="lv-meta">${level.differences.length} differences · ${formatTime(level.time)}</span>` +
        `<span class="lv-stars">${'★'.repeat(earned)}${'☆'.repeat(3 - earned)}</span>`;
      card.addEventListener('click', () => {
        sound.playClick();
        startLevel(index);
      });
      gridEl.appendChild(card);
    });
  }
  els.overlay.hidden = false;
}

function hideOverlay() {
  els.overlay.hidden = true;
}

function showMenu() {
  game.screen = 'menu';
  game.built = buildLevel(game.levelIndex);
  game.found = new Map();
  game.effects = [];
  game.hintDiff = null;
  game.cursor.visible = false;
  game.timeLeft = game.built.level.time;
  game.timeTotal = game.built.level.time;
  game.hintsLeft = game.built.level.hints;
  showOverlay({
    title: 'Double Take',
    text: 'Two pictures, a handful of sneaky changes. Click either picture to mark ' +
      'a difference before the clock runs out — wrong clicks cost 5 seconds.',
    grid: true,
    keys: 'Keys: 1–6 pick a level · arrows/WASD + Enter play by keyboard · H hint · R restart · P pause · M mute',
  });
  updateHud();
}

/* ---------------- level flow ---------------- */

function startLevel(index) {
  game.levelIndex = index;
  game.built = buildLevel(index);
  game.found = new Map();
  game.effects = [];
  game.combo = 0;
  game.mistakes = 0;
  game.hintDiff = null;
  game.cursor = { x: PICTURE_W / 2, y: PICTURE_H / 2, visible: false };
  const override = Number(params.get('time'));
  game.timeTotal = override > 0 ? override : game.built.level.time;
  game.timeLeft = game.timeTotal;
  game.hintsLeft = game.built.level.hints;
  game.scoreAtLevelStart = game.score;
  game.lastTickSecond = -1;
  game.screen = 'playing';
  hideOverlay();
  toast(`${game.built.level.name}: find ${game.built.differences.length} differences`, 'good');
  updateHud();
}

function restartLevel() {
  game.score = game.scoreAtLevelStart;
  startLevel(game.levelIndex);
}

function pauseGame() {
  if (game.screen !== 'playing') return;
  game.screen = 'paused';
  showOverlay({
    title: 'Paused',
    text: `${game.built.differences.length - game.found.size} differences still hiding in ${game.built.level.name}.`,
    buttons: [
      { label: 'Keep looking', primary: true, onClick: resumeGame },
      { label: 'Restart level', onClick: restartLevel },
      { label: 'Level menu', onClick: showMenu },
    ],
    keys: 'P or Esc resumes',
  });
  updateHud();
}

function resumeGame() {
  if (game.screen !== 'paused') return;
  game.screen = 'playing';
  hideOverlay();
  updateHud();
}

function starsForWin() {
  const timeFraction = game.timeLeft / game.built.level.time;
  if (game.mistakes <= 1 && timeFraction >= 0.35) return 3;
  if (game.mistakes <= 3 || timeFraction >= 0.18) return 2;
  return 1;
}

function winLevel() {
  game.screen = 'won';
  const bonus = Math.ceil(game.timeLeft) * TIME_BONUS_PER_SECOND;
  game.score += bonus;
  const stars = starsForWin();
  game.stars[game.levelIndex] = Math.max(game.stars[game.levelIndex], stars);
  saveStars();
  sound.playWin();
  const last = game.levelIndex === LEVELS.length - 1;
  showOverlay({
    title: last ? 'Every picture solved!' : 'Picture complete!',
    text: `All ${game.built.differences.length} differences found in ${game.built.level.name} ` +
      `with ${formatTime(game.timeLeft)} to spare. Time bonus +${bonus} · Score ${game.score}.`,
    stars,
    buttons: [
      ...(last
        ? [{ label: 'Play again', primary: true, onClick: () => { game.score = 0; startLevel(0); } }]
        : [{ label: 'Next picture', primary: true, onClick: () => startLevel(game.levelIndex + 1) }]),
      { label: 'Replay level', onClick: restartLevel },
      { label: 'Level menu', onClick: showMenu },
    ],
    keys: last ? 'Enter plays again · Esc for the menu' : 'Enter for the next picture · Esc for the menu',
  });
  updateHud();
}

function loseLevel() {
  game.screen = 'lost';
  game.timeLeft = 0;
  sound.playLose();
  const remaining = game.built.differences.length - game.found.size;
  showOverlay({
    title: 'Out of time!',
    text: `${remaining} difference${remaining === 1 ? '' : 's'} still hiding in ${game.built.level.name} — ` +
      'the amber rings show where they were. One more try?',
    buttons: [
      { label: 'Try again', primary: true, onClick: restartLevel },
      { label: 'Level menu', onClick: showMenu },
    ],
    keys: 'Enter retries · Esc for the menu',
  });
  updateHud();
}

/* ---------------- marking differences ---------------- */

function nearestDifference(x, y, onlyUnfound) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of game.built.differences) {
    if (onlyUnfound && game.found.has(diff.id)) continue;
    const dist = Math.hypot(x - diff.x, y - diff.y);
    if (dist <= diff.r + 6 && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

function flashPanel(side) {
  const wrap = side === 'left' ? els['panel-left'] : els['panel-right'];
  const flash = side === 'left' ? els['flash-left'] : els['flash-right'];
  const canvasWrap = wrap.querySelector('.canvas-wrap');
  canvasWrap.classList.remove('shake');
  void canvasWrap.offsetWidth;
  canvasWrap.classList.add('shake');
  flash.classList.add('on');
  setTimeout(() => flash.classList.remove('on'), 130);
}

function markSpot(x, y, side) {
  if (game.screen !== 'playing') return;
  const now = performance.now();
  const already = nearestDifference(x, y, false);
  if (already && game.found.has(already.id)) {
    toast('Already found that one');
    return;
  }
  const diff = nearestDifference(x, y, true);
  if (diff) {
    game.found.set(diff.id, now);
    game.combo += 1;
    const points = FIND_POINTS + COMBO_STEP * Math.min(game.combo - 1, 8);
    game.score += points;
    if (game.hintDiff && game.hintDiff.id === diff.id) game.hintDiff = null;
    game.effects.push({ kind: 'burst', x: diff.x, y: diff.y, at: now, seed: game.combo });
    game.effects.push({
      kind: 'floater', x: diff.x, y: diff.y, at: now,
      text: `+${points}`, colour: '#7bf1a8',
    });
    sound.playFound(game.combo);
    const remaining = game.built.differences.length - game.found.size;
    toast(
      remaining === 0 ? diff.label : `${diff.label} — ${remaining} to go`,
      'good',
    );
    updateHud();
    if (remaining === 0) {
      // Let the final marker pop before the overlay lands.
      setTimeout(() => {
        if (game.screen === 'celebrating') winLevel();
      }, 650);
      game.screen = 'celebrating';
    }
    return;
  }
  // A miss: time penalty, combo reset, red X where they clicked.
  game.mistakes += 1;
  game.combo = 0;
  game.timeLeft -= WRONG_CLICK_SECONDS;
  game.score = Math.max(game.scoreAtLevelStart, game.score - 25);
  game.effects.push({ kind: 'miss', x, y, at: now });
  game.effects.push({
    kind: 'floater', x, y, at: now,
    text: `-${WRONG_CLICK_SECONDS}s`, colour: '#ff8fa3',
  });
  flashPanel(side);
  sound.playWrong();
  toast(`Not a difference — minus ${WRONG_CLICK_SECONDS} seconds`, 'bad');
  updateHud();
  if (game.timeLeft <= 0) loseLevel();
}

function useHint() {
  if (game.screen !== 'playing' || game.hintsLeft <= 0) return;
  const unfound = game.built.differences.filter((d) => !game.found.has(d.id));
  if (unfound.length === 0) return;
  game.hintsLeft -= 1;
  game.score = Math.max(game.scoreAtLevelStart, game.score - HINT_COST);
  game.hintDiff = unfound[game.hintsLeft % unfound.length];
  game.hintUntil = performance.now() + 2600;
  sound.playHint();
  toast('Look inside the amber ring');
  updateHud();
}

/* ---------------- input wiring ---------------- */

attachPointer(els['canvas-left'], 'left', markSpot, (x, y) => {
  game.cursor.x = x;
  game.cursor.y = y;
});
attachPointer(els['canvas-right'], 'right', markSpot, (x, y) => {
  game.cursor.x = x;
  game.cursor.y = y;
});

function moveCursor(dx, dy, fast) {
  const step = fast ? 42 : 15;
  game.cursor.x = Math.max(8, Math.min(PICTURE_W - 8, game.cursor.x + dx * step));
  game.cursor.y = Math.max(8, Math.min(PICTURE_H - 8, game.cursor.y + dy * step));
  game.cursor.visible = true;
}

attachKeyboard((action, event) => {
  if (action.startsWith('level-')) {
    const index = Number(action.slice(6)) - 1;
    if (game.screen === 'menu' && LEVELS[index]) startLevel(index);
    return;
  }
  switch (game.screen) {
    case 'menu':
      if (action === 'mark') startLevel(0);
      if (action === 'mute') toggleSound();
      break;
    case 'playing':
      if (action === 'up') moveCursor(0, -1, event.shiftKey);
      else if (action === 'down') moveCursor(0, 1, event.shiftKey);
      else if (action === 'left') moveCursor(-1, 0, event.shiftKey);
      else if (action === 'right') moveCursor(1, 0, event.shiftKey);
      else if (action === 'mark') markSpot(game.cursor.x, game.cursor.y, 'right');
      else if (action === 'hint') useHint();
      else if (action === 'restart') restartLevel();
      else if (action === 'pause' || action === 'menu') pauseGame();
      else if (action === 'mute') toggleSound();
      break;
    case 'paused':
      if (action === 'pause' || action === 'menu' || action === 'mark') resumeGame();
      else if (action === 'restart') restartLevel();
      break;
    case 'won':
      if (action === 'mark') {
        if (game.levelIndex === LEVELS.length - 1) {
          game.score = 0;
          startLevel(0);
        } else startLevel(game.levelIndex + 1);
      } else if (action === 'menu') showMenu();
      else if (action === 'restart') restartLevel();
      break;
    case 'lost':
      if (action === 'mark' || action === 'restart') restartLevel();
      else if (action === 'menu') showMenu();
      break;
    default:
      break;
  }
});

function toggleSound() {
  sound.setMuted(!sound.isMuted());
  els['btn-sound'].textContent = sound.isMuted() ? 'Sound: off' : 'Sound: on';
  if (!sound.isMuted()) sound.playClick();
}

els['btn-hint'].addEventListener('click', useHint);
els['btn-pause'].addEventListener('click', () => {
  if (game.screen === 'playing') pauseGame();
  else if (game.screen === 'paused') resumeGame();
});
els['btn-restart'].addEventListener('click', () => {
  if (game.screen !== 'menu') restartLevel();
});
els['btn-sound'].addEventListener('click', toggleSound);
els['btn-menu'].addEventListener('click', showMenu);

/* ---------------- main loop ---------------- */

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;

  if (game.screen === 'playing') {
    game.timeLeft -= dt;
    const second = Math.ceil(game.timeLeft);
    if (game.timeLeft <= 10 && second !== game.lastTickSecond && second > 0) {
      game.lastTickSecond = second;
      sound.playTick();
    }
    if (game.timeLeft <= 0) {
      loseLevel();
    } else {
      updateHud();
    }
  }
  if (game.hintDiff && now > game.hintUntil) game.hintDiff = null;
  game.effects = game.effects.filter((effect) => now - effect.at < 1200);

  const hintDiffs = game.screen === 'lost'
    ? game.built.differences.filter((d) => !game.found.has(d.id))
    : game.hintDiff
      ? [game.hintDiff]
      : [];
  const view = {
    found: game.found,
    effects: game.effects,
    cursor: game.cursor.visible && game.screen === 'playing' ? game.cursor : null,
    hintDiffs,
    now,
  };
  drawPicture(ctxLeft, game.built, game.built.itemsA, view);
  drawPicture(ctxRight, game.built, game.built.itemsB, view);
  requestAnimationFrame(frame);
}

/* ---------------- boot ---------------- */

const startParam = Number(params.get('level'));
if (startParam >= 1 && startParam <= LEVELS.length) {
  startLevel(startParam - 1);
} else {
  showMenu();
}
requestAnimationFrame(frame);

// A small handle for automated play-tests: read state, start a level, mark
// a spot. It changes nothing about normal play.
window.__doubleTake = {
  state: () => ({
    screen: game.screen,
    level: game.levelIndex + 1,
    found: game.found.size,
    total: game.built.differences.length,
    remaining: game.built.differences.length - game.found.size,
    score: game.score,
    timeLeft: Math.round(game.timeLeft * 10) / 10,
    hintsLeft: game.hintsLeft,
    mistakes: game.mistakes,
    differences: game.built.differences.map((d) => ({
      id: d.id, x: d.x, y: d.y, r: d.r, found: game.found.has(d.id),
    })),
  }),
  startLevel,
  markSpot,
};
