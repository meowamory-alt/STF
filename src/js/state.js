// ========================================================
// GAME STATE & POSITIONS
// ========================================================

window.DEV_MODE = !!window.DEV_MODE;

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const ROOM = {
  x: 295,
  y: 44,
  w: 960,
  h: 560,
  wallHeight: 145
};

// Layout scale written by resizeGame(): s = furniture scale, dS = desk surface scale.
// Every distance that is compared against room geometry is multiplied by these.
const LAYOUT = { s: 1, dS: 1 };
window.LAYOUT = LAYOUT;

// Player-proximity interaction test: radius given in design-space pixels (1255x600 room).
window.near = function (ax, ay, radius, ent) {
  const who = ent || player;
  if (!who) return false;
  return Math.hypot(who.x - ax, who.y - ay) <= radius * LAYOUT.s;
};

const POS = {
  window: { x: 505, y: 55, w: 169, h: 104 },
  bed: { x: 307, y: 165, w: 135, h: 220 },
  desk: { x: 670, y: 72, w: 350, h: 125 },
  
  // Monitor 1: Main Speedrunner Game
  monitorMain: { x: 785, y: 38, w: 125, h: 72 },
  
  // Monitor 2: Stream Monitor (With Duplicated Projection + Chats)
  monitorChat: { x: 686, y: 38, w: 88, h: 72 },

  pcCase: { x: 976, y: 86, w: 34, h: 74 },
  powerButton: { x: 983, y: 94 },

  usbKeyboard: { x: 976, y: 120 },
  usbMouse: { x: 976, y: 132 },
  gamepad: { x: 702, y: 158, w: 26, h: 16 },

  // Mat, Keyboard and Mouse on Desk
  mousepad: { x: 775, y: 132, w: 175, h: 48 },
  keyboard: { x: 785, y: 140, w: 60, h: 22 },
  mouse: { x: 875, y: 144, w: 12, h: 18 },

  chair: { x: 847, y: 221, r: 26 },
  surgeOutlet: { x: 645, y: 225, w: 14, h: 32 }, // multiplug on floor to left of desk
  door: { x: 1217, y: 155, w: 35, h: 115 },
  doorMat: { x: 200, y: 682, w: 72, h: 24 }, // entrance doormat on bottom wall

  // New Interactive Items (Enlarged AC unit & wall thermostat for easy reading)
  ac: { x: 865, y: 52, w: 92, h: 28 },
  acRemote: { x: 920, y: 145, w: 13, h: 20 }, // close to mousepad
  phone: { x: 902, y: 142, w: 16, h: 34 },    // close to mousepad
  tempGauge: { x: 440, y: 88, w: 50, h: 32 },  // digital thermostat on wall to left of window
  roomLight: { x: 1205, y: 52, w: 24, h: 18 },  // wall sconce on upper right wall
  lightSwitch: { x: 1218, y: 155, w: 10, h: 18 }, // wall toggle switch down below

  // Cat Spots (3 resting/sleeping places)
  catCouch: { x: 335, y: 410, w: 42, h: 30 }, // pet bed near bottom of bed
  catPillow: { x: 335, y: 190 },              // top pillow of bed
  catWindow: { x: 640, y: 140 },              // on right side of window sill
  catStareDesk: { x: 725, y: 154 }            // empty space on desk in front of chat monitor
};
window.ROOM = ROOM;
window.POS = POS;

// Weather & Window Storm System
// Storms run CLOUDS -> ACTIVE -> done, and only after an event is done does the next
// countdown start. Rain lasts a fixed 15s and thunder rakes the room for a fixed 5s.
const STORM_CLOUD_LEADIN_SECONDS = 4.0;
const STORM_RAIN_SECONDS = 15.0;
const STORM_THUNDER_SECONDS = 5.0;
const STORM_COOLDOWN_SECONDS = 30.0;
const weatherState = {
  windowOpenTimer: 0.0,
  eventActive: null, // null, 'STRONG_WIND', 'HEAVY_RAIN', 'THUNDER_WIND'
  eventPhase: null,  // null, 'CLOUDS', 'ACTIVE'
  eventTimer: 0.0,   // seconds left in the ACTIVE phase
  eventCycleCount: 0,
  windCooldownTimer: 0.0,
  windSlowdownTimer: 0.0,
  curtainBlowAmount: 0.0,
  rainPuddleProgress: 0.0,
  isPuddleSpreading: false,
  lightningFlash: 0.0,
  thunderBoomTimer: 0.0, // next thunder crack inside the 5s roar
  thunderShake: 0.0,     // 0..1 room rumble used by the renderer
  isRaining: false,  // "it should not rain from the start" - starts false
  cloudCover: 0.0,   // 0.0 (clear sky) to 1.0 (heavy storm clouds)
  cloudTimer: 0.0
};
window.weatherState = weatherState;

// Monitor knock-over state (Cat monitor attack)
const monitorState = {
  isFallen: false,
  // 0 = upright on its stand, 1 = face-down across the keyboard. Eased by the room renderer.
  flip: 0
};
window.monitorState = monitorState;

// Multiplug Surge Outlet Power Lines state (Cat playing with multiplug cords)
const multiplugState = {
  mainMonitorPlugged: true,
  streamMonitorPlugged: true,
  pcPowerPlugged: true,
  wallPlugged: true,
  restoreAll() {
    this.mainMonitorPlugged = true;
    this.streamMonitorPlugged = true;
    this.pcPowerPlugged = true;
    this.wallPlugged = true;
  }
};
window.multiplugState = multiplugState;

// Navigation Mesh Topology (lane waypoints computed dynamically in resizeGame)
const NAV = {
  laneY: 0,        // main floor corridor the cat/sister walk along (below the desk line)
  couchLaneY: 0,   // lower lane used for the pet-bed side of the room
  door: { x: 0, y: 0 },
  aisleDoor: { x: 0, y: 0 },
  aisleDesk: { x: 0, y: 0 },
  deskFront: { x: 0, y: 0 },
  chair: { x: 0, y: 0 },
  casingSide: { x: 0, y: 0 },
  bedSide: { x: 0, y: 0 },
  leftWall: { x: 0, y: 0 },
  multiplug: { x: 0, y: 0 }
};
window.NAV = NAV;

// PC Casing Overheating state (Cat sitting on top of glowing fans)
const pcHeatState = {
  catOnTop: false,
  heatLevel: 0.0, // 0.0 to 1.0 (reaches max in 60s)
  stutterTimer: 0.0
};
window.pcHeatState = pcHeatState;

// Sanity rests at 80%. Answers and sister events can bank it up to the 100% headroom, but every
// point above the baseline bleeds back down, so the speed baseline a runner holds is 80.
const SANITY_BASELINE = 80;

const ROOM_THEMES = {
  midnight: {
    id: 'midnight', name: 'Midnight Vibes',
    wall: '#0e1424',
    floor: '#141926', plankAlpha: 0.28, trim: '#1c2438', trimTop: '#0b0f1a',
    rug: '#0b1120', accent: '#22d3ee', accent2: '#a855f7',
    desk: '#162036', deskTrim0: '#22d3ee', deskTrim1: '#a855f7',
    bed: '#1e1b4b', bedBlanket: '#4338ca', bedHem: '#6366f1', bedThrow: '#4f46e5',
    curtain: '#1e293b', curtainMid: '#334155', curtainDark: '#0f172a'
  },
  retro: {
    id: 'retro', name: 'Retro Vibes',
    wall: '#1a1026',
    floor: '#161224', plankAlpha: 0.25, trim: '#2d1b4e', trimTop: '#0e0819',
    rug: '#1d0f33', accent: '#f43f5e', accent2: '#fbbf24',
    desk: '#22183b', deskTrim0: '#f43f5e', deskTrim1: '#fbbf24',
    bed: '#4c1d95', bedBlanket: '#be185d', bedHem: '#f472b6', bedThrow: '#9d174d',
    curtain: '#311042', curtainMid: '#4c1d95', curtainDark: '#1e0b2b'
  },
  spring: {
    id: 'spring', name: 'Spring Vibes',
    wall: '#182924',
    floor: '#232d26', plankAlpha: 0.22, trim: '#2d3d32', trimTop: '#101c16',
    rug: '#1a2e25', accent: '#4ade80', accent2: '#f9a8d4',
    desk: '#1f332c', deskTrim0: '#4ade80', deskTrim1: '#f9a8d4',
    bed: '#14532d', bedBlanket: '#15803d', bedHem: '#86efac', bedThrow: '#166534',
    curtain: '#274739', curtainMid: '#365e4d', curtainDark: '#172e24'
  },
  emerald: {
    id: 'emerald', name: 'Cyber Emerald',
    wall: '#121518',
    floor: '#161a1e', plankAlpha: 0.24, trim: '#1c2228', trimTop: '#0b0d10',
    rug: '#0d1412', accent: '#10b981', accent2: '#38bdf8',
    desk: '#171c22', deskTrim0: '#10b981', deskTrim1: '#38bdf8',
    bed: '#1e293b', bedBlanket: '#047857', bedHem: '#34d399', bedThrow: '#065f46',
    curtain: '#1f2937', curtainMid: '#374151', curtainDark: '#111827'
  },
  espresso: {
    id: 'espresso', name: 'Cozy Espresso',
    wall: '#1a171b',
    floor: '#1f1714', plankAlpha: 0.26, trim: '#2d201a', trimTop: '#120e10',
    rug: '#18141c', accent: '#f59e0b', accent2: '#14b8a6',
    desk: '#231f26', deskTrim0: '#f59e0b', deskTrim1: '#14b8a6',
    bed: '#3f2e3e', bedBlanket: '#9a3412', bedHem: '#fb923c', bedThrow: '#7c2d12',
    curtain: '#292226', curtainMid: '#44383f', curtainDark: '#1a1518'
  },
  classic: {
    id: 'classic', name: 'Classic Original',
    wall: '#181e2b',
    floor: '#2c1e19', plankAlpha: 0.22, trim: '#2d1b14', trimTop: '#0f131a',
    rug: '#141d2b', accent: '#0284c7', accent2: '#ec4899',
    desk: '#1e293b', deskTrim0: '#ec4899', deskTrim1: '#a855f7',
    bed: '#312e81', bedBlanket: '#4338ca', bedHem: '#6366f1', bedThrow: '#4f46e5',
    curtain: '#1e293b', curtainMid: '#334155', curtainDark: '#0f172a'
  }
};
window.ROOM_THEMES = ROOM_THEMES;
const ROOM_THEME_STORAGE_KEY = 'toxic_speedrunner_room_theme';

function getActiveRoomTheme() {
  return ROOM_THEMES[gameState.roomTheme] || ROOM_THEMES.midnight;
}
window.getActiveRoomTheme = getActiveRoomTheme;

function applyRoomThemeToDOM(cfg) {
  if (typeof document === 'undefined' || !document.documentElement || !cfg) return;
  const s = document.documentElement.style;
  s.setProperty('--theme-side-bg', cfg.rug);
  s.setProperty('--theme-side-outer', cfg.trimTop);
  s.setProperty('--theme-card-bg', cfg.wall);
  s.setProperty('--theme-border', cfg.trim);
  s.setProperty('--theme-accent', cfg.accent);
  s.setProperty('--theme-accent2', cfg.accent2);
}
window.applyRoomThemeToDOM = applyRoomThemeToDOM;

function setRoomTheme(themeId) {
  const cfg = ROOM_THEMES[themeId] || ROOM_THEMES.midnight;
  gameState.roomTheme = cfg.id;
  try { localStorage.setItem(ROOM_THEME_STORAGE_KEY, cfg.id); } catch (e) {}
  applyRoomThemeToDOM(cfg);
  return cfg;
}
window.setRoomTheme = setRoomTheme;

const RUN_MODES = {
  '5m':        { id: '5m',        label: '5 MIN RUN',     limitSec: 300,  pbElId: 'pbLabel5m' },
  'unlimited': { id: 'unlimited', label: 'UNLIMITED RUN', limitSec: null, pbElId: 'pbLabelUnlimited' }
};
window.RUN_MODES = RUN_MODES;

const UNLIMITED_SPLITS_PB_KEY = 'toxic_speedrunner_unlimited_split_pbs';

function loadUnlimitedSplitPBs() {
  try {
    const raw = localStorage.getItem(UNLIMITED_SPLITS_PB_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === 'object') ? parsed : {};
  } catch (e) {
    return {};
  }
}

function saveUnlimitedSplitPBs(pbs) {
  try {
    localStorage.setItem(UNLIMITED_SPLITS_PB_KEY, JSON.stringify(pbs));
  } catch (e) {}
}

const gameState = {
  isPaused: true,
  sanity: SANITY_BASELINE,
  score: 0,
  timePlayed: 0,
  runMode: 'unlimited',
  runTimeLimit: null,
  roomTheme: (() => {
    try {
      const saved = localStorage.getItem('toxic_speedrunner_room_theme');
      return (saved && typeof ROOM_THEMES !== 'undefined' && ROOM_THEMES[saved]) ? saved : 'midnight';
    } catch (e) {
      return 'midnight';
    }
  })(),
  unlimitedSplits: [],
  nextUnlimitedSplitMin: 5,
  isSittingAtDesk: true,
  deskAccuracyMult: 1.0,
  deskAccuracyPenaltyPct: 0,
  isGameOver: false,
  gameOverReason: '',

  resetUnlimitedSplits() {
    this.unlimitedSplits = [];
    this.nextUnlimitedSplitMin = 5;
  },

  recordUnlimitedSplitIfDue() {
    if (this.runMode !== 'unlimited') return false;
    let recorded = false;
    while (this.timePlayed >= this.nextUnlimitedSplitMin * 60) {
      const minMark = this.nextUnlimitedSplitMin;
      const scoreVal = Math.floor(this.score);
      const pbs = loadUnlimitedSplitPBs();
      const key = String(minMark);
      const prevPb = (typeof pbs[key] === 'number') ? pbs[key] : null;
      const isPb = (prevPb === null || scoreVal > prevPb);
      this.unlimitedSplits.push({
        min: minMark,
        score: scoreVal,
        isPb: isPb,
        prevPb: prevPb
      });
      if (isPb) {
        pbs[key] = scoreVal;
        saveUnlimitedSplitPBs(pbs);
      }
      this.nextUnlimitedSplitMin += 5;
      recorded = true;
    }
    return recorded;
  },

  setRunMode(modeId) {
    const cfg = RUN_MODES[modeId] || RUN_MODES.unlimited;
    this.runMode = cfg.id;
    this.runTimeLimit = cfg.limitSec;
  },

  triggerGameOver(reason, isVictory = false, customBadge = null) {
    if (this.isGameOver) return;
    this.isGameOver = true;
    if (!isVictory) this.sanity = 0;
    this.gameOverReason = reason;
    sfx.pauseMusic();
    if (isVictory) {
      sfx.bonus();
    } else {
      sfx.playBeep(90, 'sawtooth', 0.6, 0.25);
    }
    if (typeof chatManager !== 'undefined') {
      chatManager.onGameOver();
    }
    if (typeof donationManager !== 'undefined' && donationManager && donationManager.active) {
      donationManager.close();
    }
    if (window.storeManager) {
      window.storeManager.isOpen = false;
    }
    if (typeof syncRightDockUI === 'function') {
      syncRightDockUI();
    }
    updateGameOverStatsPanel(reason, isVictory, customBadge);
  }
};
window.gameState = gameState;

function getModePbKeys(modeId) {
  const id = RUN_MODES[modeId] ? modeId : 'unlimited';
  return {
    scoreKey: `toxic_speedrunner_pb_score_${id}`,
    timeKey: `toxic_speedrunner_pb_time_${id}`
  };
}

function refreshMenuBestScores() {
  for (const id of Object.keys(RUN_MODES)) {
    const el = document.getElementById(RUN_MODES[id].pbElId);
    if (!el) continue;
    let val = null;
    try { val = localStorage.getItem(getModePbKeys(id).scoreKey); } catch (e) {}
    el.textContent = val !== null ? `Best: ${(parseInt(val, 10) || 0).toLocaleString()} pts` : 'Best: --';
  }
}
window.refreshMenuBestScores = refreshMenuBestScores;

function exportSaveData() {
  const payload = {
    v: 1,
    pb: {},
    unlimitedSplits: loadUnlimitedSplitPBs()
  };
  for (const id of Object.keys(RUN_MODES)) {
    const { scoreKey, timeKey } = getModePbKeys(id);
    try {
      const s = localStorage.getItem(scoreKey);
      const t = localStorage.getItem(timeKey);
      if (s !== null) {
        payload.pb[id] = { score: Math.max(0, parseInt(s, 10) || 0), time: t || '' };
      }
    } catch (e) {}
  }
  try {
    const vol = localStorage.getItem('toxic_speedrunner_volume');
    if (vol !== null) payload.volume = Number(vol);
    if (gameState.roomTheme) payload.roomTheme = gameState.roomTheme;
  } catch (e) {}
  const json = JSON.stringify(payload);
  const code = 'TS1:' + btoa(unescape(encodeURIComponent(json)));
  return { payload, json, code };
}

function importSaveData(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    return { ok: false, error: 'Paste a save code or choose a save file first.' };
  }
  const trimmed = rawText.trim();
  let parsed = null;
  try {
    const jsonStr = trimmed.startsWith('TS1:')
      ? decodeURIComponent(escape(atob(trimmed.slice(4).trim())))
      : trimmed;
    parsed = JSON.parse(jsonStr);
  } catch (e) {
    return { ok: false, error: 'Invalid save code or corrupted file.' };
  }
  if (!parsed || typeof parsed !== 'object' || (!parsed.pb && !parsed.unlimitedSplits)) {
    return { ok: false, error: 'Save file does not contain recognized score data.' };
  }

  let restoredCount = 0;
  if (parsed.pb && typeof parsed.pb === 'object') {
    for (const id of Object.keys(RUN_MODES)) {
      const entry = parsed.pb[id];
      if (entry && typeof entry.score === 'number' && Number.isFinite(entry.score) && entry.score >= 0) {
        const { scoreKey, timeKey } = getModePbKeys(id);
        try {
          localStorage.setItem(scoreKey, String(Math.floor(entry.score)));
          if (typeof entry.time === 'string') localStorage.setItem(timeKey, entry.time);
          restoredCount++;
        } catch (e) {}
      }
    }
  }
  if (parsed.unlimitedSplits && typeof parsed.unlimitedSplits === 'object') {
    const cleanSplits = {};
    for (const k of Object.keys(parsed.unlimitedSplits)) {
      const val = parsed.unlimitedSplits[k];
      if (/^\d+$/.test(k) && typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        cleanSplits[k] = Math.floor(val);
      }
    }
    saveUnlimitedSplitPBs(cleanSplits);
    restoredCount += Object.keys(cleanSplits).length;
  }
  if (typeof parsed.volume === 'number' && Number.isFinite(parsed.volume)) {
    try {
      const v = Math.max(0, Math.min(1, parsed.volume));
      localStorage.setItem('toxic_speedrunner_volume', String(v));
      if (typeof sfx !== 'undefined' && sfx) sfx.setVolume(v);
    } catch (e) {}
  }
  if (typeof parsed.roomTheme === 'string' && ROOM_THEMES[parsed.roomTheme]) {
    setRoomTheme(parsed.roomTheme);
  }
  refreshMenuBestScores();
  return { ok: true, restoredCount };
}
window.exportSaveData = exportSaveData;
window.importSaveData = importSaveData;

function updateGameOverStatsPanel(reason, isVictory = false, customBadge = null) {
  const panel = document.getElementById('gameover-stats-panel');
  if (!panel) return;

  const modeCfg = RUN_MODES[gameState.runMode] || RUN_MODES.unlimited;
  const badgeEl = document.getElementById('goBadgeText');
  if (badgeEl) {
    if (customBadge) {
      badgeEl.innerHTML = customBadge;
      badgeEl.style.color = '#fb7185';
    } else {
      badgeEl.innerHTML = isVictory ? `&#127937; ${modeCfg.label} COMPLETE!` : `&#128128; RUN TERMINATED (${modeCfg.label})`;
      badgeEl.style.color = isVictory ? '#34d399' : '';
    }
  }

  const totalSec = gameState.timePlayed;
  const mins = Math.floor(totalSec / 60);
  const secs = (totalSec % 60).toFixed(1);
  const timeStr = `${mins.toString().padStart(2, '0')}:${secs.padStart(4, '0')}`;

  const currentScore = Math.floor(gameState.score);
  const totalDonations = (typeof donationManager !== 'undefined' && donationManager) ? `$${donationManager.totalRaised.toFixed(2)}` : '$0.00';
  const donorCount = (typeof donationManager !== 'undefined' && donationManager) ? donationManager.history.length : 0;

  const reasonEl = document.getElementById('goReasonText');
  if (reasonEl) reasonEl.textContent = reason || 'Mental Sanity Depleted';

  const timeEl = document.getElementById('goTimeVal');
  if (timeEl) timeEl.textContent = timeStr;

  const scoreEl = document.getElementById('goScoreVal');
  if (scoreEl) scoreEl.textContent = currentScore.toLocaleString();

  const donationsEl = document.getElementById('goDonationsVal');
  if (donationsEl) donationsEl.textContent = `${totalDonations} (${donorCount})`;

  const pbTitleEl = document.getElementById('goPbTitle');
  if (pbTitleEl) pbTitleEl.innerHTML = `&#127942; ${modeCfg.label} BEST`;

  // Separate Personal Best Persistence per Run Mode
  const { scoreKey, timeKey } = getModePbKeys(gameState.runMode);
  let storedPb = null;
  try {
    storedPb = localStorage.getItem(scoreKey);
  } catch(e) {}

  const pbBanner = document.getElementById('goPbBanner');
  const pbScoreEl = document.getElementById('goPbScoreVal');
  const pbSubEl = document.getElementById('goPbSubText');

  if (storedPb === null) {
    try {
      localStorage.setItem(scoreKey, currentScore.toString());
      localStorage.setItem(timeKey, timeStr);
    } catch(e) {}
    if (pbBanner) { pbBanner.style.display = 'block'; pbBanner.innerHTML = '&#128081; FIRST RUN PB RECORDED!'; }
    if (pbScoreEl) pbScoreEl.textContent = `${currentScore.toLocaleString()} pts`;
    if (pbSubEl) pbSubEl.textContent = `Time: ${timeStr} | First ${modeCfg.label.toLowerCase()} benchmark!`;
  } else {
    const pbInt = parseInt(storedPb, 10) || 0;
    if (currentScore > pbInt) {
      try {
        localStorage.setItem(scoreKey, currentScore.toString());
        localStorage.setItem(timeKey, timeStr);
      } catch(e) {}
      if (pbBanner) { pbBanner.style.display = 'block'; pbBanner.innerHTML = `&#128081; NEW PERSONAL BEST! (+${(currentScore - pbInt).toLocaleString()} pts)`; }
      if (pbScoreEl) pbScoreEl.textContent = `${currentScore.toLocaleString()} pts`;
      if (pbSubEl) pbSubEl.textContent = `Previous PB: ${pbInt.toLocaleString()} pts beaten!`;
    } else {
      if (pbBanner) { pbBanner.style.display = 'none'; }
      if (pbScoreEl) pbScoreEl.textContent = `${pbInt.toLocaleString()} pts`;
      const diff = pbInt - currentScore;
      let pbTime = '';
      try { pbTime = localStorage.getItem(timeKey) || ''; } catch(e) {}
      if (pbSubEl) pbSubEl.textContent = `PB is ${diff.toLocaleString()} pts ahead (${pbTime})`;
    }
  }

  refreshMenuBestScores();
  panel.classList.remove('hidden');
}

window.addEventListener('DOMContentLoaded', () => {
  if (typeof applyRoomThemeToDOM === 'function' && typeof getActiveRoomTheme === 'function') {
    applyRoomThemeToDOM(getActiveRoomTheme());
  }
  const goRestartBtn = document.getElementById('goRestartBtn');
  if (goRestartBtn) {
    goRestartBtn.addEventListener('click', () => {
      if (typeof window.restartRun === 'function') window.restartRun();
      else window.location.reload();
    });
  }

  // Pre-warm Speech Synthesis and cache voices without locking the speech queue
  if ('speechSynthesis' in window) {
    window._cachedTTSVoices = [];
    const refreshVoices = () => {
      try {
        const v = window.speechSynthesis.getVoices();
        if (v && v.length > 0) window._cachedTTSVoices = v;
      } catch (e) {}
    };
    refreshVoices();
    try {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
    } catch (e) {}

    const unlockAudioAndTTS = () => {
      if (gameState.isPaused) return;
      try {
        if ('speechSynthesis' in window) {
          window.speechSynthesis.resume();
          refreshVoices();
          // If there was an active donation waiting for user activation to speak, trigger it!
          if (typeof donationManager !== 'undefined' && donationManager && donationManager.pendingFirstTTS) {
            const p = donationManager.pendingFirstTTS;
            donationManager.pendingFirstTTS = null;
            donationManager.speakTTS(p.text, p.onDone, p.startCharIndex || 0);
          }
        }
      } catch (e) {}
      ['click', 'keydown', 'mousedown', 'pointerdown', 'touchstart'].forEach(evt => {
        window.removeEventListener(evt, unlockAudioAndTTS);
      });
    };
    ['click', 'keydown', 'mousedown', 'pointerdown', 'touchstart'].forEach(evt => {
      window.addEventListener(evt, unlockAudioAndTTS, { once: true, passive: true });
    });
  }
});

// Central Right-Side Dock Coordinator: guarantees no two right-side panels
// (Store, SuperChat Donation Alert, Stream Chat Dock, GF Panel) ever overlap.
window.syncRightDockUI = function syncRightDockUI() {
  const storeEl = document.getElementById('store-panel');
  const chatEl = document.getElementById('virtual-chat-dock');
  const donEl = document.getElementById('donation-alert');
  const gfEl = document.getElementById('gf-panel');

  const storeOpen = !!(window.storeManager && window.storeManager.isOpen && !gameState.isGameOver);
  const donActive = !!(window.donationManager && window.donationManager.active && !gameState.isGameOver);
  const gfActive = !!(window.gf && !gameState.isGameOver &&
    (window.gf.isOpen || window.gf.mode === 'call' || window.gf.mode === 'smash'));

  if (storeOpen) {
    if (storeEl) storeEl.classList.remove('hidden');
    if (chatEl) chatEl.classList.add('hidden');
    if (donEl) donEl.classList.add('hidden');
    if (gfEl) gfEl.classList.add('hidden');
    return;
  }

  if (storeEl) storeEl.classList.add('hidden');
  if (gfActive) {
    if (gfEl) gfEl.classList.remove('hidden');
    if (chatEl) chatEl.classList.add('hidden');
    if (donEl) donEl.classList.add('hidden');
    return;
  }

  if (gfEl) gfEl.classList.add('hidden');
  if (donActive) {
    if (donEl) donEl.classList.remove('hidden');
    if (chatEl) chatEl.classList.add('hidden');
  } else {
    if (donEl) donEl.classList.add('hidden');
    if (chatEl) chatEl.classList.remove('hidden');
  }
};
