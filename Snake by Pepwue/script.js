// Minijuego Snake - Modular & Optimized Engine with Dev Cheats & Isolated Testing

const canvas = document.getElementById('snakeCanvas');
const ctx = canvas.getContext('2d');

// UI Displays
const scoreDisplay = document.getElementById('score-display');
const highscoreDisplay = document.getElementById('highscore-display');
const targetDisplay = document.getElementById('target-display');

// Level Tracker Elements
const levelDisplay = document.getElementById('level-display');
const headerXpBarFill = document.getElementById('header-xp-bar-fill');
const overlayLevelNum = document.getElementById('overlay-level-num');
const xpText = document.getElementById('xp-text');
const xpBarFill = document.getElementById('xp-bar-fill');

// Overlays & Panels
const startOverlay = document.getElementById('start-overlay');
const customPanel = document.getElementById('custom-settings-panel');
const startBtn = document.getElementById('start-btn');
const diffBtns = document.querySelectorAll('.diff-btn');

// Post-Game Level Summary Overlay Elements
const levelSummaryOverlay = document.getElementById('level-summary-overlay');
const summaryTitle = document.getElementById('summary-title');
const summaryScoreVal = document.getElementById('summary-score-val');
const summaryLevelIcon = document.getElementById('summary-level-icon');
const summaryLevelNum = document.getElementById('summary-level-num');
const summaryXpText = document.getElementById('summary-xp-text');
const summaryXpBarFill = document.getElementById('summary-xp-bar-fill');
const summaryContinueBtn = document.getElementById('summary-continue-btn');

// Dev Password Security Elements
const DEV_PASSWORD = "123";
let devAuthenticated = false;

const devPassModal = document.getElementById('dev-pass-modal');
const devPassInput = document.getElementById('dev-pass-input');
const devPassSubmit = document.getElementById('dev-pass-submit');
const devPassCancel = document.getElementById('dev-pass-cancel');
const devPassError = document.getElementById('dev-pass-error');

// Dev Test Menu Elements
const devTestMenu = document.getElementById('dev-test-menu');
const devBtnStart = document.getElementById('dev-btn-start');
const devBtnCountdown = document.getElementById('dev-btn-countdown');
const devBtnWin = document.getElementById('dev-btn-win');
const devBtnGameover = document.getElementById('dev-btn-gameover');
const devBtnSound = document.getElementById('dev-btn-sound');
const devBtnAddscore = document.getElementById('dev-btn-addscore');
const devBtnSubscore = document.getElementById('dev-btn-subscore');

// Dev Cheats Elements
const devBtnGodmode = document.getElementById('dev-btn-godmode');
const devBtnAddobs = document.getElementById('dev-btn-addobs');
const devBtnCleobs = document.getElementById('dev-btn-cleobs');
const devColorBtns = document.querySelectorAll('.dev-color-btn');
const devSpeedBtns = document.querySelectorAll('.dev-speed-btn');
const devGridBtns = document.querySelectorAll('.dev-grid-btn');

// Dev Level Manipulators
const devBtnLvl10 = document.getElementById('dev-btn-lvl10');
const devBtnLvl20 = document.getElementById('dev-btn-lvl20');
const devBtnLvl30 = document.getElementById('dev-btn-lvl30');
const devBtnLvl100 = document.getElementById('dev-btn-lvl100');
const devBtnResetlvl = document.getElementById('dev-btn-resetlvl');
const devCloseBtn = document.getElementById('dev-close-btn');

// Custom Input Elements
const customGridInput = document.getElementById('custom-grid');
const customSpeedInput = document.getElementById('custom-speed');
const speedValDisplay = document.getElementById('speed-val');
const customPtsInput = document.getElementById('custom-pts');
const customObsFreqInput = document.getElementById('custom-obs-freq');
const customObsCountInput = document.getElementById('custom-obs-count');
const customTargetInput = document.getElementById('custom-target');
const customMaxApplesInput = document.getElementById('custom-max-apples');

// Canvas Dimensions
const CANVAS_SIZE = 500;

// Presets Configuration
const DIFFICULTIES = {
  easy: { name: 'Fácil', grid: 20, speed: 110, pts: 10, obsFreq: 100, obsCount: 1, target: 1000, maxApples: 3, req: 0 },
  medium: { name: 'Intermedio', grid: 15, speed: 110, pts: 10, obsFreq: 100, obsCount: 1, target: 1000, maxApples: 3, req: 20 },
  hard: { name: 'Difícil', grid: 10, speed: 110, pts: 10, obsFreq: 100, obsCount: 1, target: 1000, maxApples: 3, req: 30 },
  custom: { req: 100 }
};

let currentDiffKey = 'easy';

// Active Game Parameters & Cheat Modifiers
let GRID_SIZE = 20;
let CELL_SIZE = 25;
let STEP_INTERVAL = 110;
let POINTS_PER_APPLE = 10;
let OBSTACLE_FREQ = 100;
let OBSTACLE_COUNT = 1;
let TARGET_SCORE = 1000;
let MAX_APPLES = 3;

let isGodMode = false;
let snakeSkin = 'neon';
let previousStateBeforeDev = null;
let isDevTesting = false;

// Game States
const STATE = {
  START: 'START',
  COUNTDOWN: 'COUNTDOWN',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  GAME_OVER: 'GAME_OVER',
  VICTORY: 'VICTORY',
  LEVEL_SUMMARY: 'LEVEL_SUMMARY'
};

let currentState = STATE.START;

// Total XP and Level System
let totalXP = parseInt(localStorage.getItem('snake_total_xp'), 10) || 0;

function getLevel(xp = totalXP) {
  return Math.floor(xp / 1000);
}

function saveXP() {
  localStorage.setItem('snake_total_xp', totalXP);
}

function updateLevelUI() {
  const level = getLevel();
  const xpInCurrentLevel = totalXP % 1000;
  const progressPercent = (xpInCurrentLevel / 1000) * 100;

  if (levelDisplay) levelDisplay.textContent = level;
  if (overlayLevelNum) overlayLevelNum.textContent = level;
  if (xpText) xpText.textContent = `${xpInCurrentLevel} / 1000 XP`;

  if (headerXpBarFill) headerXpBarFill.style.width = `${progressPercent}%`;
  if (xpBarFill) xpBarFill.style.width = `${progressPercent}%`;
}

const DEFAULT_NAMES = {
  easy: 'Fácil',
  medium: 'Intermedio',
  hard: 'Difícil',
  custom: 'Custom'
};

function updateDifficultyUnlocks() {
  const level = getLevel();

  diffBtns.forEach(btn => {
    const diffKey = btn.dataset.diff;
    const req = DIFFICULTIES[diffKey] ? DIFFICULTIES[diffKey].req : 0;
    const nameEl = btn.querySelector('.diff-name');

    if (level < req) {
      btn.classList.add('locked');
      if (nameEl) nameEl.textContent = `🔒 Niv. ${req}`;
    } else {
      btn.classList.remove('locked');
      if (nameEl) nameEl.textContent = DEFAULT_NAMES[diffKey] || DIFFICULTIES[diffKey].name;
    }
  });
}

// Level Summary Animation Controller with Test Mode Support
let summaryTimer = null;
let summaryStartXP = 0;
let summaryTargetXP = 0;
let summaryCurrentAnimXP = 0;
let summaryEarnedScore = 0;
let summaryRemainingScore = 0;

function startLevelSummary(isVictory, isTest = false) {
  isDevTesting = isTest;
  currentState = STATE.LEVEL_SUMMARY;

  if (summaryTitle) {
    summaryTitle.textContent = isVictory ? '¡VICTORIA!' : '¡GAME OVER!';
    summaryTitle.classList.toggle('gameover', !isVictory);
  }

  summaryEarnedScore = isTest ? (isVictory ? TARGET_SCORE : 250) : score;
  summaryStartXP = totalXP;
  summaryTargetXP = isTest ? totalXP : (totalXP + summaryEarnedScore);
  summaryRemainingScore = summaryEarnedScore;
  summaryCurrentAnimXP = summaryStartXP;

  if (levelSummaryOverlay) levelSummaryOverlay.classList.remove('hidden');

  let currentLvl = getLevel(summaryCurrentAnimXP);
  let xpInLvl = summaryCurrentAnimXP % 1000;
  let pct = (xpInLvl / 1000) * 100;

  if (summaryScoreVal) summaryScoreVal.textContent = `+${summaryEarnedScore}`;
  if (summaryLevelNum) summaryLevelNum.textContent = currentLvl;
  if (summaryXpText) summaryXpText.textContent = `${xpInLvl} / 1000 XP`;
  if (summaryXpBarFill) summaryXpBarFill.style.width = `${pct}%`;

  if (summaryTimer) clearInterval(summaryTimer);

  if (summaryEarnedScore <= 0) {
    if (summaryScoreVal) summaryScoreVal.textContent = '+0';
    if (!isDevTesting) {
      totalXP = summaryTargetXP;
      saveXP();
      updateLevelUI();
      updateDifficultyUnlocks();
    }
    return;
  }

  let lastLvl = currentLvl;

  summaryTimer = setInterval(() => {
    const stepTick = Math.max(1, Math.min(summaryRemainingScore, Math.ceil(summaryEarnedScore / 40)));
    summaryRemainingScore -= stepTick;
    if (!isDevTesting) summaryCurrentAnimXP += stepTick;

    const animLvl = getLevel(summaryCurrentAnimXP);
    const animXpInLvl = summaryCurrentAnimXP % 1000;
    const animPct = (animXpInLvl / 1000) * 100;

    if (summaryScoreVal) summaryScoreVal.textContent = `+${Math.max(0, Math.floor(summaryRemainingScore))}`;
    if (summaryLevelNum) summaryLevelNum.textContent = animLvl;
    if (summaryXpText) summaryXpText.textContent = `${animXpInLvl} / 1000 XP`;
    if (summaryXpBarFill) summaryXpBarFill.style.width = `${animPct}%`;

    if (animLvl > lastLvl) {
      lastLvl = animLvl;
      playBeep(880, 0.25);
      if (summaryLevelIcon) {
        summaryLevelIcon.classList.add('levelup');
        setTimeout(() => summaryLevelIcon.classList.remove('levelup'), 600);
      }
    }

    if (summaryRemainingScore <= 0) {
      clearInterval(summaryTimer);
      summaryTimer = null;
      if (summaryScoreVal) summaryScoreVal.textContent = '+0';
      if (!isDevTesting) {
        totalXP = summaryTargetXP;
        saveXP();
        updateLevelUI();
        updateDifficultyUnlocks();
      }
    }
  }, 35);
}

function finishLevelSummary() {
  if (summaryTimer) {
    clearInterval(summaryTimer);
    summaryTimer = null;
  }

  if (!isDevTesting) {
    totalXP = summaryTargetXP;
    saveXP();
    updateLevelUI();
    updateDifficultyUnlocks();
  }

  if (levelSummaryOverlay) levelSummaryOverlay.classList.add('hidden');

  if (isDevTesting) {
    isDevTesting = false;
    if (devTestMenu) devTestMenu.classList.remove('hidden');
    currentState = STATE.PAUSED;
  } else {
    if (startOverlay) startOverlay.classList.remove('hidden');
    currentState = STATE.START;
  }
}

if (summaryContinueBtn) {
  summaryContinueBtn.addEventListener('click', finishLevelSummary);
}

// Game Engine Variables
let snake = [];
let direction = { x: 1, y: 0 };
let nextDirection = { x: 1, y: 0 };
let score = 0;
let highScore = 0;
let apples = [];
let obstacles = [];
let pendingGrowthSegments = 0;

// Loop and Timing
let lastStepTime = 0;
let countdownValue = 3;
let countdownTimer = null;
let particles = [];

// Shared Web Audio Context Singleton
let audioCtx = null;
function getAudioContext() {
  if (!audioCtx) {
    const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
    if (AudioCtxClass) audioCtx = new AudioCtxClass();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Update Game Parameters from Presets or Custom Inputs
function applyGameParameters() {
  if (currentDiffKey === 'custom') {
    GRID_SIZE = Math.max(5, Math.min(50, parseInt(customGridInput.value, 10) || 20));
    STEP_INTERVAL = Math.max(40, Math.min(300, parseInt(customSpeedInput.value, 10) || 110));
    POINTS_PER_APPLE = Math.max(1, parseInt(customPtsInput.value, 10) || 10);
    OBSTACLE_FREQ = Math.max(10, parseInt(customObsFreqInput.value, 10) || 100);
    OBSTACLE_COUNT = Math.max(1, Math.min(5, parseInt(customObsCountInput.value, 10) || 1));
    TARGET_SCORE = Math.max(10, parseInt(customTargetInput.value, 10) || 1000);
    MAX_APPLES = Math.max(1, Math.min(10, parseInt(customMaxApplesInput.value, 10) || 3));
  } else {
    const config = DIFFICULTIES[currentDiffKey];
    GRID_SIZE = config.grid;
    STEP_INTERVAL = config.speed;
    POINTS_PER_APPLE = config.pts;
    OBSTACLE_FREQ = config.obsFreq;
    OBSTACLE_COUNT = config.obsCount;
    TARGET_SCORE = config.target;
    MAX_APPLES = config.maxApples;
  }

  CELL_SIZE = CANVAS_SIZE / GRID_SIZE;
  if (targetDisplay) targetDisplay.textContent = TARGET_SCORE;
}

// Live range slider label
if (customSpeedInput && speedValDisplay) {
  customSpeedInput.addEventListener('input', () => {
    speedValDisplay.textContent = customSpeedInput.value;
  });
}

// High Score Persistence
function loadHighScore() {
  const saved = localStorage.getItem(`snake_highscore_${currentDiffKey}`);
  highScore = saved ? parseInt(saved, 10) : 0;
  if (highscoreDisplay) highscoreDisplay.textContent = highScore;
}

function updateHighScore() {
  if (score > highScore) {
    highScore = score;
    localStorage.setItem(`snake_highscore_${currentDiffKey}`, highScore);
    if (highscoreDisplay) highscoreDisplay.textContent = highScore;
  }
}

// Difficulty Selector Handling
function setDifficulty(diffKey, force = false) {
  const level = getLevel();
  const req = DIFFICULTIES[diffKey] ? DIFFICULTIES[diffKey].req : 0;

  if (!force && level < req) {
    const targetBtn = document.querySelector(`.diff-btn[data-diff="${diffKey}"]`);
    if (targetBtn) {
      targetBtn.classList.remove('shake');
      void targetBtn.offsetWidth;
      targetBtn.classList.add('shake');
      playBeep(200, 0.15);
    }
    return;
  }

  currentDiffKey = diffKey;

  diffBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.diff === diffKey);
  });

  if (customPanel) {
    customPanel.classList.toggle('hidden', diffKey !== 'custom');
  }

  applyGameParameters();
  loadHighScore();
}

diffBtns.forEach(btn => {
  btn.addEventListener('click', () => setDifficulty(btn.dataset.diff));
});

// Grid & Cell Utilities
function isCellOccupied(x, y) {
  return snake.some(s => s.x === x && s.y === y) ||
    apples.some(a => a.x === x && a.y === y) ||
    obstacles.some(o => o.x === x && o.y === y);
}

function getFreeCells() {
  const freeCells = [];
  for (let x = 0; x < GRID_SIZE; x++) {
    for (let y = 0; y < GRID_SIZE; y++) {
      if (!isCellOccupied(x, y)) freeCells.push({ x, y });
    }
  }
  return freeCells;
}

function spawnApple() {
  if (apples.length >= MAX_APPLES) return;
  const freeCells = getFreeCells();
  if (freeCells.length > 0) {
    const idx = Math.floor(Math.random() * freeCells.length);
    apples.push(freeCells[idx]);
  }
}

function spawnSingleObstacle() {
  const freeCells = getFreeCells();
  if (freeCells.length > 0) {
    const idx = Math.floor(Math.random() * freeCells.length);
    obstacles.push(freeCells[idx]);
  }
}

function checkObstacleSpawn() {
  const intervalsPassed = Math.floor(score / OBSTACLE_FREQ);
  const targetObstacles = Math.min(GRID_SIZE * 2, intervalsPassed * OBSTACLE_COUNT);

  while (obstacles.length < targetObstacles) {
    spawnSingleObstacle();
  }
}

// Reset Game Engine
function initGame() {
  applyGameParameters();

  const center = Math.floor(GRID_SIZE / 2);
  snake = [
    { x: center, y: center },
    { x: center - 1, y: center },
    { x: center - 2, y: center }
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  apples = [];
  obstacles = [];
  pendingGrowthSegments = 0;
  particles = [];

  updateScoreUI();
  loadHighScore();
  spawnApple();
}

function updateScoreUI() {
  if (scoreDisplay) scoreDisplay.textContent = score;
}

// Sound Synthesizers
function playTrumpetFanfare() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [
      { freq: 523.25, duration: 0.14, timeOffset: 0.0 },
      { freq: 659.25, duration: 0.14, timeOffset: 0.15 },
      { freq: 783.99, duration: 0.70, timeOffset: 0.30 }
    ];

    notes.forEach(n => {
      const startTime = ctx.currentTime + n.timeOffset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gainNode = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(n.freq, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, startTime);
      filter.Q.setValueAtTime(4, startTime);

      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.35, startTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + n.duration);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + n.duration);
    });
  } catch (err) { }
}

function playSadTrombone() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [
      { startFreq: 311.13, endFreq: 311.13, duration: 0.35, offset: 0.0 },   // Eb4
      { startFreq: 293.66, endFreq: 293.66, duration: 0.35, offset: 0.38 },  // D4
      { startFreq: 277.18, endFreq: 277.18, duration: 0.35, offset: 0.76 },  // Db4
      { startFreq: 261.63, endFreq: 174.61, duration: 1.2, offset: 1.14 }   // C4 -> F3 pitch slide
    ];

    notes.forEach(n => {
      const startTime = ctx.currentTime + n.offset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gainNode = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(n.startFreq, startTime);
      if (n.startFreq !== n.endFreq) {
        osc.frequency.exponentialRampToValueAtTime(n.endFreq, startTime + n.duration);
      }

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1400, startTime);
      filter.frequency.exponentialRampToValueAtTime(350, startTime + n.duration);
      filter.Q.setValueAtTime(3, startTime);

      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.4, startTime + 0.03);
      gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + n.duration);

      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(startTime);
      osc.stop(startTime + n.duration);
    });
  } catch (e) { }
}

function playBeep(freq = 440, duration = 0.08) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) { }
}

// Confetti Particle System
function createConfetti() {
  particles = [];
  const colors = ['#ff0055', '#00ffcc', '#ffcc00', '#ff00ff', '#0099ff', '#ffffff', '#76ff03'];
  for (let i = 0; i < 120; i++) {
    particles.push({
      x: Math.random() * CANVAS_SIZE,
      y: Math.random() * CANVAS_SIZE - CANVAS_SIZE,
      vx: (Math.random() - 0.5) * 4,
      vy: Math.random() * 3 + 2,
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
}

function updateConfetti() {
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    if (p.y > CANVAS_SIZE) {
      p.y = -10;
      p.x = Math.random() * CANVAS_SIZE;
    }
  });
}

function drawConfetti() {
  particles.forEach(p => {
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, p.size, p.size);
  });
}

// Open & Close Dev Panel Functions
function openDevPanel() {
  if (currentState !== STATE.PAUSED) {
    previousStateBeforeDev = currentState;
    if (currentState === STATE.PLAYING || currentState === STATE.COUNTDOWN) {
      currentState = STATE.PAUSED;
      if (countdownTimer) clearInterval(countdownTimer);
    }
  }

  devTestMenu.classList.remove('hidden');
}

function closeDevPanel() {
  devTestMenu.classList.add('hidden');
  devPassModal.classList.add('hidden');

  if (previousStateBeforeDev === STATE.PLAYING) {
    startCountdown();
  } else {
    currentState = previousStateBeforeDev || STATE.START;
  }
  previousStateBeforeDev = null;
}

// Key Input Handler (Movement & Password Protected Dev Menu)
window.addEventListener('keydown', (e) => {
  if (e.key === 'Alt') {
    e.preventDefault();
    if (!devTestMenu.classList.contains('hidden') || !devPassModal.classList.contains('hidden')) {
      closeDevPanel();
    } else {
      openDevPanel();
    }
    return;
  }

  if (currentState !== STATE.PLAYING && currentState !== STATE.COUNTDOWN) return;

  const key = e.key.toLowerCase();
  if ((key === 'arrowup' || key === 'w') && direction.y !== 1) nextDirection = { x: 0, y: -1 };
  else if ((key === 'arrowdown' || key === 's') && direction.y !== -1) nextDirection = { x: 0, y: 1 };
  else if ((key === 'arrowleft' || key === 'a') && direction.x !== 1) nextDirection = { x: -1, y: 0 };
  else if ((key === 'arrowright' || key === 'd') && direction.x !== -1) nextDirection = { x: 1, y: 0 };
});

// DEV MENU & CHEATS HANDLERS
if (devTestMenu) {
  // Screens & States
  devBtnStart.addEventListener('click', () => {
    previousStateBeforeDev = null;
    devTestMenu.classList.add('hidden');
    startOverlay.classList.remove('hidden');
    currentState = STATE.START;
  });

  devBtnCountdown.addEventListener('click', () => {
    previousStateBeforeDev = null;
    devTestMenu.classList.add('hidden');
    startOverlay.classList.add('hidden');
    startCountdown(true); // true = dev test mode!
  });

  devBtnWin.addEventListener('click', () => {
    previousStateBeforeDev = null;
    devTestMenu.classList.add('hidden');
    startOverlay.classList.add('hidden');
    createConfetti();
    playTrumpetFanfare();
    startLevelSummary(true, true); // true = dev test mode!
  });

  devBtnGameover.addEventListener('click', () => {
    previousStateBeforeDev = null;
    devTestMenu.classList.add('hidden');
    startOverlay.classList.add('hidden');
    playSadTrombone();
    startLevelSummary(false, true); // true = dev test mode!
  });

  // Sound & Score
  devBtnSound.addEventListener('click', playTrumpetFanfare);

  devBtnAddscore.addEventListener('click', () => {
    score += 100;
    updateScoreUI();
    updateHighScore();
    checkObstacleSpawn();
  });

  if (devBtnSubscore) {
    devBtnSubscore.addEventListener('click', () => {
      score = Math.max(0, score - 100);
      updateScoreUI();
      const targetObstacles = Math.min(GRID_SIZE * 2, Math.floor(score / OBSTACLE_FREQ) * OBSTACLE_COUNT);
      while (obstacles.length > targetObstacles) obstacles.pop();
    });
  }

  // CHEATS & MODS
  if (devBtnGodmode) {
    devBtnGodmode.addEventListener('click', () => {
      isGodMode = !isGodMode;
      devBtnGodmode.textContent = isGodMode ? 'God Mode: ON' : 'God Mode: OFF';
      devBtnGodmode.classList.toggle('success', isGodMode);
      devBtnGodmode.classList.toggle('highlight', !isGodMode);
    });
  }

  if (devBtnAddobs) {
    devBtnAddobs.addEventListener('click', () => {
      spawnSingleObstacle();
    });
  }

  if (devBtnCleobs) {
    devBtnCleobs.addEventListener('click', () => {
      obstacles = [];
    });
  }

  // Snake Skins
  devColorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      devColorBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      snakeSkin = btn.dataset.skin;
    });
  });

  // Live Speed Controls
  devSpeedBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      devSpeedBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      STEP_INTERVAL = parseInt(btn.dataset.speed, 10);
    });
  });

  // Live Grid Controls
  devGridBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      devGridBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      GRID_SIZE = parseInt(btn.dataset.grid, 10);
      CELL_SIZE = CANVAS_SIZE / GRID_SIZE;

      // Adjust existing snake & obstacle positions if out of bounds
      snake.forEach(seg => {
        seg.x = Math.min(seg.x, GRID_SIZE - 1);
        seg.y = Math.min(seg.y, GRID_SIZE - 1);
      });
      obstacles = obstacles.filter(obs => obs.x < GRID_SIZE && obs.y < GRID_SIZE);
      apples = apples.filter(a => a.x < GRID_SIZE && a.y < GRID_SIZE);
      if (apples.length === 0) spawnApple();
    });
  });

  // Dev Level Manipulation Actions
  if (devBtnLvl10) devBtnLvl10.addEventListener('click', () => { totalXP = 0; saveXP(); updateLevelUI(); updateDifficultyUnlocks(); });
  if (devBtnLvl20) devBtnLvl20.addEventListener('click', () => { totalXP = 20000; saveXP(); updateLevelUI(); updateDifficultyUnlocks(); });
  if (devBtnLvl30) devBtnLvl30.addEventListener('click', () => { totalXP = 30000; saveXP(); updateLevelUI(); updateDifficultyUnlocks(); });
  if (devBtnLvl100) devBtnLvl100.addEventListener('click', () => { totalXP = 100000; saveXP(); updateLevelUI(); updateDifficultyUnlocks(); });
  if (devBtnResetlvl) devBtnResetlvl.addEventListener('click', () => { totalXP = 0; saveXP(); updateLevelUI(); updateDifficultyUnlocks(); });

  if (devCloseBtn) devCloseBtn.addEventListener('click', closeDevPanel);
}

// Countdown Control
function startCountdown(isTest = false) {
  currentState = STATE.COUNTDOWN;
  countdownValue = 3;
  playBeep(523.25, 0.1);

  if (countdownTimer) clearInterval(countdownTimer);
  countdownTimer = setInterval(() => {
    countdownValue--;
    if (countdownValue > 0) {
      playBeep(523.25, 0.1);
    } else if (countdownValue === 0) {
      playBeep(783.99, 0.2);
    } else {
      clearInterval(countdownTimer);
      if (isTest) {
        if (devTestMenu) devTestMenu.classList.remove('hidden');
        currentState = STATE.PAUSED;
      } else {
        currentState = STATE.PLAYING;
      }
    }
  }, 900);
}

// Button & Canvas Click Listeners
startBtn.addEventListener('click', () => {
  startOverlay.classList.add('hidden');
  initGame();
  startCountdown(false);
});

canvas.addEventListener('click', (e) => {
  if (e.button !== 0) return;
  if (currentState === STATE.GAME_OVER || currentState === STATE.VICTORY) {
    startLevelSummary(currentState === STATE.VICTORY, false);
  } else if (currentState === STATE.LEVEL_SUMMARY) {
    finishLevelSummary();
  }
});

// Step Logic with God Mode support
function step() {
  direction = nextDirection;
  const head = snake[0];
  const newHead = { x: head.x + direction.x, y: head.y + direction.y };

  if (isGodMode) {
    // Screen Wrap around boundaries in God Mode
    if (newHead.x < 0) newHead.x = GRID_SIZE - 1;
    else if (newHead.x >= GRID_SIZE) newHead.x = 0;
    if (newHead.y < 0) newHead.y = GRID_SIZE - 1;
    else if (newHead.y >= GRID_SIZE) newHead.y = 0;
  } else {
    // Standard Collision Checks
    if (newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE ||
      obstacles.some(obs => obs.x === newHead.x && obs.y === newHead.y)) {
      currentState = STATE.GAME_OVER;
      playSadTrombone();
      return;
    }
  }

  const appleIndex = apples.findIndex(a => a.x === newHead.x && a.y === newHead.y);
  const willGrow = (appleIndex !== -1) || (pendingGrowthSegments > 0);

  if (!isGodMode) {
    const bodyToCheck = willGrow ? snake : snake.slice(0, -1);
    if (bodyToCheck.some(seg => seg.x === newHead.x && seg.y === newHead.y)) {
      currentState = STATE.GAME_OVER;
      playSadTrombone();
      return;
    }
  }

  snake.unshift(newHead);

  if (appleIndex !== -1) {
    apples.splice(appleIndex, 1);
    score += POINTS_PER_APPLE;
    updateScoreUI();
    updateHighScore();

    pendingGrowthSegments += 1;
    spawnApple();
    checkObstacleSpawn();

    if (score >= TARGET_SCORE) {
      currentState = STATE.VICTORY;
      createConfetti();
      playTrumpetFanfare();
      return;
    }
  }

  if (pendingGrowthSegments > 0) {
    pendingGrowthSegments--;
  } else {
    snake.pop();
  }
}

// Rendering System
function render() {
  // Clear Background
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

  // Draw Combined Grid Lines
  ctx.strokeStyle = '#111622';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= GRID_SIZE; i++) {
    const pos = i * CELL_SIZE;
    ctx.moveTo(pos, 0); ctx.lineTo(pos, CANVAS_SIZE);
    ctx.moveTo(0, pos); ctx.lineTo(CANVAS_SIZE, pos);
  }
  ctx.stroke();

  // Draw Obstacles
  ctx.fillStyle = '#ff3344';
  obstacles.forEach(obs => {
    ctx.fillRect(obs.x * CELL_SIZE + 1, obs.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
  });

  // Draw Apples
  ctx.fillStyle = '#00ff66';
  apples.forEach(apple => {
    ctx.fillRect(apple.x * CELL_SIZE + 2, apple.y * CELL_SIZE + 2, CELL_SIZE - 4, CELL_SIZE - 4);
  });

  // Draw Snake with Custom Skins
  snake.forEach((segment, index) => {
    if (snakeSkin === 'cyan') {
      ctx.fillStyle = (index === 0) ? '#00ffff' : '#00aacc';
    } else if (snakeSkin === 'pink') {
      ctx.fillStyle = (index === 0) ? '#ff00aa' : '#aa0077';
    } else if (snakeSkin === 'gold') {
      ctx.fillStyle = (index === 0) ? '#ffcc00' : '#cc9900';
    } else if (snakeSkin === 'rainbow') {
      const hue = (index * 25 + Date.now() / 15) % 360;
      ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
    } else { // default 'neon'
      ctx.fillStyle = (index === 0) ? '#00ffaa' : '#00aa77';
    }
    ctx.fillRect(segment.x * CELL_SIZE + 1, segment.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
  });

  // Render Overlays
  if (currentState === STATE.COUNTDOWN) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.fillStyle = countdownValue === 0 ? '#00ffaa' : '#ffcc00';
    ctx.font = 'bold 72px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = countdownValue === 0 ? 'rgba(0, 255, 170, 0.8)' : 'rgba(255, 204, 0, 0.8)';
    ctx.shadowBlur = 25;
    ctx.fillText(countdownValue > 0 ? countdownValue : '¡YA!', CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 25);
    ctx.shadowBlur = 0;
  } else if (currentState === STATE.GAME_OVER) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.fillStyle = '#ff3366';
    ctx.font = 'bold 42px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Game Over', CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 15);

    ctx.fillStyle = '#cccccc';
    ctx.font = '18px "Outfit", sans-serif';
    ctx.fillText('Hacer click para ver resumen', CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 35);
  } else if (currentState === STATE.VICTORY) {
    updateConfetti();
    drawConfetti();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.fillStyle = '#00ffaa';
    ctx.font = 'bold 38px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('End, you Win', CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 15);

    ctx.fillStyle = '#ffffff';
    ctx.font = '18px "Outfit", sans-serif';
    ctx.fillText('Hacer click para ver resumen', CANVAS_SIZE / 2, CANVAS_SIZE / 2 + 35);
  }
}

// Main Frame Loop
function gameLoop(timestamp) {
  if (currentState === STATE.PLAYING && timestamp - lastStepTime >= STEP_INTERVAL) {
    step();
    lastStepTime = timestamp;
  }
  render();
  requestAnimationFrame(gameLoop);
}

// Boot sequence
updateLevelUI();
updateDifficultyUnlocks();
setDifficulty('easy', true);
requestAnimationFrame(gameLoop);
