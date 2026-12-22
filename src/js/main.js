// ========================================================
// INSTANTIATIONS, CONTROLS & MAIN GAME LOOP
// ========================================================

const innerGame = new InnerSpeedrunGame();
window.innerGame = innerGame;
const hazards = new HazardManager();
const sister = new LilSister();
window.sister = sister;


// ----------------------------------------------------
// FIXED 16:9 LOGICAL RESOLUTION & LAYOUT INITIALIZATION
// The canvas renders at a strict 16:9 (1600x900) coordinate space and
// CSS letterboxes/pillarboxes #game-container in black on uneven windows,
// so shrinking or resizing never shifts furniture, player, or paths.
// ----------------------------------------------------
const LOGICAL_W = 1280;
const LOGICAL_H = 720;
let RENDER_SCALE = 1;
let _layoutInitialized = false;

function updateUIScale() {
  const container = document.getElementById('game-container');
  if (container && container.clientWidth > 0) {
    container.style.setProperty('--ui-scale', String(container.clientWidth / LOGICAL_W));
    const dpr = window.devicePixelRatio || 1;
    const nextScale = Math.max(1, Math.min(3, (container.clientWidth * dpr) / LOGICAL_W));
    if (Math.abs(nextScale - RENDER_SCALE) > 0.01 || canvas.width !== Math.round(LOGICAL_W * nextScale)) {
      RENDER_SCALE = nextScale;
      canvas.width = Math.round(LOGICAL_W * RENDER_SCALE);
      canvas.height = Math.round(LOGICAL_H * RENDER_SCALE);
    }
  }
}

let cachedHudRightBoundary = null;
let hudScoreClickRect = null;
const splitsPanel = document.getElementById('unlimited-splits-panel');
const splitsListEl = document.getElementById('unlimitedSplitsList');
const splitsCloseBtn = document.getElementById('splitsCloseBtn');

function renderUnlimitedSplitsPanel() {
  if (!splitsListEl) return;
  const splits = gameState.unlimitedSplits || [];
  if (splits.length === 0) {
    splitsListEl.innerHTML = '<div class="splits-empty">Reach 5:00 in Unlimited Run to record your first 5-minute split!</div>';
    return;
  }
  splitsListEl.innerHTML = '';
  for (const sp of splits) {
    const row = document.createElement('div');
    row.className = 'split-row';
    const badgeHtml = sp.isPb
      ? '<span class="split-badge pb">🏆 PB!</span>'
      : `<span class="split-badge non-pb" data-prev-pb="Before PB: ${(sp.prevPb || 0).toLocaleString()} pts" title="Before PB: ${(sp.prevPb || 0).toLocaleString()} pts">NOT PB</span>`;
    row.innerHTML = `
      <span class="split-time">${sp.min} min</span>
      <span class="split-score">${sp.score.toLocaleString()} pts</span>
      ${badgeHtml}
    `;
    splitsListEl.appendChild(row);
  }
}

function toggleUnlimitedSplitsPanel(forceClose = false) {
  if (!splitsPanel) return;
  if (forceClose || gameState.runMode !== 'unlimited') {
    splitsPanel.classList.add('hidden');
    return;
  }
  const willOpen = splitsPanel.classList.contains('hidden');
  if (willOpen) {
    renderUnlimitedSplitsPanel();
    splitsPanel.classList.remove('hidden');
  } else {
    splitsPanel.classList.add('hidden');
  }
}
if (splitsCloseBtn) {
  splitsCloseBtn.addEventListener('click', () => toggleUnlimitedSplitsPanel(true));
}

function updateCachedHudRightBoundary() {
  const topControlsEl = document.querySelector('.top-controls');
  const cRect = canvas.getBoundingClientRect();
  cachedHudRightBoundary = (topControlsEl && cRect.width > 0)
    ? (((topControlsEl.getBoundingClientRect().left - cRect.left) * (LOGICAL_W / cRect.width)) - 14)
    : (LOGICAL_W - 310);
}

function resizeGame() {
  cachedHudRightBoundary = null;
  updateUIScale();
  if (_layoutInitialized) return;
  _layoutInitialized = true;

  if (canvas.width === 0 || canvas.height === 0) {
    canvas.width = LOGICAL_W;
    canvas.height = LOGICAL_H;
  }
  const W = LOGICAL_W, H = LOGICAL_H;

  const rightSidebarW = 294;
  ROOM.x = 8;
  ROOM.y = 8;
  // Center room fills full height and all width left of the single Right Sidebar.
  ROOM.w = Math.max(160, W - ROOM.x - rightSidebarW - 8);
  ROOM.h = Math.max(160, H - ROOM.y - 8);
  ROOM.wallHeight = Math.max(96, Math.min(255, Math.round(ROOM.h * 0.36)));

  // Furniture scale: design space is a 900x560 room (desk 350 wide, monitors 125x72).
  const S = Math.max(0.5, Math.min(1.9, Math.min(ROOM.w / 900, ROOM.h / 560)));
  const p = v => Math.round(v * S);
  LAYOUT.s = S;

  const roomRight = ROOM.x + ROOM.w;
  const roomBottom = ROOM.y + ROOM.h;
  const wallY = ROOM.y + ROOM.wallHeight; // wall / floor boundary

  // 1. Door pinned to the right wall
  POS.door.w = Math.max(24, p(35));
  // Flush against the right wall: the frame width used to exceed the inset, which hung
  // the door off the room edge at small scales.
  POS.door.x = Math.max(ROOM.x, roomRight - POS.door.w - Math.max(2, Math.round(3 * S)));
  POS.door.y = wallY;
  POS.door.h = Math.max(60, Math.min(p(115), roomBottom - wallY - 8));

  // 2. Bed along the left wall, leaving room below it for the cat couch
  POS.bed.x = ROOM.x + Math.max(8, p(12));
  POS.bed.w = Math.max(84, p(135));
  POS.bed.y = wallY + Math.max(8, p(14));
  POS.bed.h = Math.max(56, Math.min(p(205), roomBottom - POS.bed.y - Math.max(36, p(60))));
  const bedRight = POS.bed.x + POS.bed.w;

  // 3. Thermostat on the wall, then the window (same window size, extra wall above it)
  const winTopMargin = Math.max(32, Math.round(ROOM.wallHeight * 0.31));
  POS.window.w = Math.max(96, p(169));
  POS.window.h = Math.min(Math.max(58, p(104)), Math.max(48, ROOM.wallHeight - winTopMargin - Math.max(12, p(16))));
  POS.window.y = ROOM.y + winTopMargin;

  POS.tempGauge.w = Math.max(34, p(50));
  POS.tempGauge.h = Math.max(22, p(32));
  POS.tempGauge.x = bedRight + Math.max(6, p(9));
  POS.tempGauge.y = POS.window.y + Math.round(POS.window.h * 0.30);

  POS.window.x = POS.tempGauge.x + POS.tempGauge.w + Math.max(10, p(22));

  // 4. Horizontal budget: bed | gauge | window | desk | door must fit inside the room
  const deskRightLimit = Math.min(POS.door.x - Math.max(10, p(14)), roomRight - Math.max(16, p(54)));
  const deskFullW = Math.max(230, p(350));
  const deskMinW = Math.max(180, p(240));

  const layoutRow = () => POS.window.x + POS.window.w + Math.max(14, p(26));
  let deskX = layoutRow();

  // Extremely narrow viewport: squash the whole left group (bed, thermostat, window and
  // the gaps between them) proportionally until the desk keeps its minimum slot.
  let overflow = deskX + deskMinW - deskRightLimit;
  if (overflow > 0) {
    const leftSpan = Math.max(1, deskX - POS.bed.x);
    const availLeft = Math.max(40, deskRightLimit - POS.bed.x - deskMinW);
    const k = Math.min(1, availLeft / leftSpan);
    if (k < 1) {
      POS.bed.w = Math.max(48, Math.round(POS.bed.w * k));
      POS.tempGauge.w = Math.max(24, Math.round(POS.tempGauge.w * k));
      POS.window.w = Math.max(70, Math.round(POS.window.w * k));
      POS.tempGauge.x = POS.bed.x + POS.bed.w + Math.max(3, Math.round(Math.max(6, p(9)) * k));
      POS.window.x = POS.tempGauge.x + POS.tempGauge.w + Math.max(4, Math.round(Math.max(10, p(22)) * k));
      deskX = layoutRow();
    }
  }

  // Last resort: the desk gives up its minimum width rather than hang past the door/switch
  const deskAvail = deskRightLimit - deskX;
  const deskFloorW = Math.min(deskMinW, Math.max(90, deskAvail));
  POS.desk.x = deskX;
  POS.desk.w = Math.max(deskFloorW, deskAvail);

  // Hard guard: at extreme portrait sizes the bed|gauge|window|desk row overruns the door
  // line. Shrink the desk against its right edge first, so desk-top items stay in the room.
  const deskRight = Math.min(deskRightLimit, roomRight - Math.max(2, p(4)));
  const deskOver = POS.desk.x + POS.desk.w - deskRight;
  if (deskOver > 0) {
    POS.desk.w = Math.max(64, POS.desk.w - deskOver);
    POS.desk.x = deskRight - POS.desk.w;
  }

  // 5. Monitors & peripherals stay compact on the left, while extra desk width/depth feeds the big PC case
  const dS = Math.min(POS.desk.w / 350, 1.07 * S);
  LAYOUT.dS = dS;
  POS.desk.h = Math.max(66, p(156));

  const monH = Math.round(72 * dS);
  const monLift = Math.round(34 * dS);

  POS.monitorChat.x = POS.desk.x + Math.round(10 * dS);
  POS.monitorChat.y = POS.desk.y - monLift;
  POS.monitorChat.w = Math.round(88 * dS);
  POS.monitorChat.h = monH;

  POS.monitorMain.x = POS.desk.x + Math.round(102 * dS);
  POS.monitorMain.y = POS.desk.y - monLift;
  POS.monitorMain.w = Math.round(120 * dS);
  POS.monitorMain.h = monH;

  // 6. AC high on the back wall; the desk surface drops only if the monitors would hit it
  POS.ac.w = Math.max(50, Math.round(92 * dS));
  POS.ac.h = Math.max(16, Math.round(28 * dS));
  POS.ac.x = POS.desk.x + POS.desk.w - POS.ac.w - Math.round(12 * dS);
  POS.ac.y = ROOM.y + Math.max(4, p(6));

  const deskYWall = wallY - Math.max(58, Math.round(98 * S));
  const deskYClearAC = POS.ac.y + POS.ac.h + monLift + Math.max(4, Math.round(8 * dS));
  const deskYFloor = roomBottom - POS.desk.h - Math.max(30, p(70));
  POS.desk.y = Math.min(Math.max(deskYWall, deskYClearAC), Math.max(deskYWall, deskYFloor));
  POS.monitorChat.y = POS.desk.y - monLift;
  POS.monitorMain.y = POS.desk.y - monLift;

  // 7. Extra-large Sideway Showcase PC case on expanded right side of desk (no PSU shroud box)
  POS.pcCase.x = Math.max(POS.desk.x + Math.round(226 * dS), POS.monitorMain.x + POS.monitorMain.w + Math.round(7 * dS));
  POS.pcCase.w = Math.max(76, (POS.desk.x + POS.desk.w - Math.round(5 * dS)) - POS.pcCase.x);
  POS.pcCase.h = Math.max(58, Math.min(Math.round(POS.desk.h * 0.89), Math.round(POS.pcCase.w * (408 / 540))));
  POS.pcCase.y = POS.desk.y + Math.round((POS.desk.h - POS.pcCase.h) * 0.56);
  POS.powerButton.x = POS.pcCase.x + POS.pcCase.w - Math.round(8 * dS);
  POS.powerButton.y = POS.pcCase.y + Math.round(4 * dS);

  // 8. Compact Desk mat (trimmed past AC remote), keyboard, mouse, phone, AC remote & controllers above mat
  POS.mousepad.x = POS.desk.x + 74 * dS;
  POS.mousepad.y = POS.desk.y + POS.desk.h * 0.55;
  POS.mousepad.h = POS.desk.h * 0.38;
  POS.keyboard.x = POS.mousepad.x + 8 * dS;
  POS.keyboard.y = POS.mousepad.y + POS.mousepad.h * 0.16;
  POS.keyboard.w = 60 * dS;
  POS.keyboard.h = POS.mousepad.h * 0.62;
  POS.mouse.x = POS.mousepad.x + 78 * dS;
  POS.mouse.y = POS.mousepad.y + POS.mousepad.h * 0.23;
  POS.mouse.w = 12 * dS;
  POS.mouse.h = POS.mousepad.h * 0.48;

  POS.phone.x = POS.mouse.x + POS.mouse.w + 7 * dS;
  POS.phone.y = POS.mousepad.y + POS.mousepad.h * 0.10;
  POS.phone.w = 16 * dS;
  POS.phone.h = Math.min(34 * dS, POS.mousepad.h * 0.80);

  POS.acRemote.x = POS.phone.x + POS.phone.w + 5 * dS;
  POS.acRemote.y = POS.mousepad.y + POS.mousepad.h * 0.20;
  POS.acRemote.w = 13 * dS;
  POS.acRemote.h = POS.mousepad.h * 0.60;

  POS.mousepad.w = (POS.acRemote.x + POS.acRemote.w + 6 * dS) - POS.mousepad.x;

  const ctrlStripY = (POS.monitorMain.y + POS.monitorMain.h + POS.mousepad.y) / 2;
  POS.gamepad.x = POS.keyboard.x + POS.keyboard.w * 0.45;
  POS.gamepad.y = ctrlStripY;
  POS.gamepad.w = 26 * dS;
  POS.gamepad.h = Math.min(16 * dS, POS.mousepad.h * 0.60);

  // 9. Multiplug surge protector on the floor left of the desk
  POS.surgeOutlet.w = Math.max(10, p(14));
  POS.surgeOutlet.h = Math.max(22, p(32));
  POS.surgeOutlet.x = Math.max(ROOM.x + 10, POS.desk.x - Math.round(24 * dS));
  POS.surgeOutlet.y = wallY + Math.max(14, p(35));

  // 10. Chair directly in front of the main monitor
  POS.chair.x = POS.monitorMain.x + POS.monitorMain.w / 2;
  POS.chair.y = POS.desk.y + POS.desk.h + Math.max(12, p(24));
  POS.chair.r = Math.max(15, p(26));

  // 11. Light sconce + wall switch near the door
  POS.roomLight.x = roomRight - Math.max(14, p(65));
  POS.roomLight.y = ROOM.y + Math.max(4, p(12));
  POS.roomLight.w = Math.max(14, p(24));
  POS.roomLight.h = Math.max(11, p(18));
  POS.lightSwitch.x = roomRight - Math.max(10, p(45));
  POS.lightSwitch.y = wallY - Math.max(14, p(28));
  POS.lightSwitch.w = Math.max(8, p(10));
  POS.lightSwitch.h = Math.max(12, p(18));

  // 12. Cat spots
  POS.catCouch.x = POS.bed.x + Math.max(8, p(18));
  POS.catCouch.y = POS.bed.y + POS.bed.h + Math.max(8, p(16));
  POS.catCouch.w = Math.max(28, p(42));
  POS.catCouch.h = Math.max(20, p(30));
  POS.catPillow.x = POS.bed.x + Math.max(12, p(35));
  POS.catPillow.y = POS.bed.y + Math.max(8, p(24));
  POS.catWindow.x = POS.window.x + POS.window.w - Math.max(14, p(32));
  POS.catWindow.y = POS.window.y + POS.window.h - Math.max(4, p(10));
  POS.catStareDesk.x = POS.desk.x + Math.round(55 * dS);
  POS.catStareDesk.y = POS.desk.y + Math.round(82 * dS);

  // 13. Movement scale
  if (player) {
    player.radius = Math.max(9, p(15));
    player.baseSpeed = 190 * S;
  }

  // ----------------------------------------------------
  // Room navigation mesh (all lanes guaranteed inside the floor area)
  // ----------------------------------------------------
  const laneMinY = wallY + Math.max(18, p(30));
  const laneDeskY = POS.chair.y + POS.chair.r + Math.max(6, p(10));
  const laneY = Math.min(roomBottom - Math.max(12, p(24)), Math.max(laneMinY, laneDeskY));
  const couchLaneY = Math.min(roomBottom - Math.max(10, p(20)),
    Math.max(laneY, POS.catCouch.y + POS.catCouch.h / 2));

  // Entrance doormat flush against the bottom wall (clear of bed/couch and bottom HUD)
  const matW = Math.max(54, p(74));
  const matH = Math.max(18, p(24));
  const matX = Math.min(bedRight + Math.max(18, p(24)), Math.max(bedRight + 6, Math.round(ROOM.x + p(250) - matW)));
  const matY = roomBottom - matH - 4;
  POS.doorMat = { x: matX, y: matY, w: matW, h: matH };
  const matCenterX = matX + matW / 2;

  // Mutate the shared NAV object: `const NAV` lives in the global lexical scope,
  // so reassigning window.NAV would leave every bare `NAV.x` reader on stale values.
  Object.assign(NAV, {
    laneY: laneY,
    couchLaneY: couchLaneY,
    door: { x: matCenterX, y: matY + matH * 0.45 },
    aisleDoor: { x: matCenterX, y: laneY },
    aisleDesk: { x: POS.desk.x + POS.desk.w / 2, y: laneY },
    deskFront: { x: POS.chair.x, y: POS.chair.y + POS.chair.r + Math.max(6, p(20)) },
    chair: { x: POS.chair.x, y: POS.chair.y },
    casingSide: { x: Math.min(roomRight - 10, POS.desk.x + POS.desk.w + Math.max(12, p(30))), y: laneY },
    bedSide: { x: bedRight + Math.max(8, p(20)), y: laneY },
    bedClear: { x: bedRight + Math.max(8, p(20)), y: couchLaneY },
    leftWall: { x: ROOM.x + Math.max(14, p(40)), y: laneY },
    multiplug: { x: POS.surgeOutlet.x + POS.surgeOutlet.w * 1.4, y: POS.surgeOutlet.y + POS.surgeOutlet.h * 0.45 }
  });

  if (typeof cat !== 'undefined' && cat) cat.refreshLayout();
  if (typeof sister !== 'undefined' && sister && typeof sister.refreshLayout === 'function') sister.refreshLayout();
  cachedHudRightBoundary = null;

  if (typeof player !== 'undefined' && player && !player.hasMoved) {
    player.x = POS.chair.x;
    player.y = POS.chair.y;
    gameState.isSittingAtDesk = true;
    gameState.deskAccuracyMult = 1.0;
    gameState.deskAccuracyPenaltyPct = 0;
  }
}
window.addEventListener('resize', resizeGame);
resizeGame();

// ----------------------------------------------------
// FULLSCREEN TOGGLE
// ----------------------------------------------------
const fsBtn = document.getElementById('fsToggleBtn');
const musicMuteBtn = document.getElementById('musicMuteBtn');
const menuMusicMuteBtn = document.getElementById('menuMusicMuteBtn');
const themeButtons = Array.from(document.querySelectorAll('.theme-btn[data-theme]'));

function syncThemeButtons() {
  const curId = (typeof gameState !== 'undefined' && gameState.roomTheme) ? gameState.roomTheme : 'midnight';
  themeButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === curId);
  });
}
themeButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    if (typeof setRoomTheme === 'function') setRoomTheme(btn.dataset.theme);
    syncThemeButtons();
  });
});
syncThemeButtons();

function syncMusicMuteButtons() {
  const muted = !!(typeof sfx !== 'undefined' && sfx && sfx.musicMuted);
  if (musicMuteBtn) {
    musicMuteBtn.textContent = muted ? '🔇 OFF' : '🎵 ON';
    musicMuteBtn.classList.toggle('muted', muted);
  }
  if (menuMusicMuteBtn) {
    menuMusicMuteBtn.textContent = muted ? '🔇 Music: MUTED' : '🎵 Music: ON';
    menuMusicMuteBtn.classList.toggle('muted', muted);
  }
  cachedHudRightBoundary = null;
}
if (musicMuteBtn) {
  musicMuteBtn.addEventListener('click', () => {
    sfx.toggleMusicMute();
    syncMusicMuteButtons();
  });
}
if (menuMusicMuteBtn) {
  menuMusicMuteBtn.addEventListener('click', () => {
    sfx.toggleMusicMute();
    syncMusicMuteButtons();
  });
}
syncMusicMuteButtons();

function toggleFullScreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}
if (fsBtn) fsBtn.addEventListener('click', toggleFullScreen);
document.addEventListener('fullscreenchange', () => {
  if (fsBtn) {
    fsBtn.textContent = document.fullscreenElement ? '⛶ EXIT FS (F)' : '⛶ FS (F)';
  }
  if (navigator.keyboard) {
    if (document.fullscreenElement && typeof navigator.keyboard.lock === 'function') {
      navigator.keyboard.lock(['Escape']).catch(() => {});
    } else if (!document.fullscreenElement && typeof navigator.keyboard.unlock === 'function') {
      navigator.keyboard.unlock();
    }
  }
});

// ----------------------------------------------------
// CANVAS PETTING (SWIPE / LMB DRAG) & CLICK / TAP HANDLER
// ----------------------------------------------------
let isLmbDown = false;
let activePointerId = null;
let didPetThisDrag = false;
let warnedPetTooFar = false;
let lastPetMouseX = 0;
let lastPetMouseY = 0;
let downClientX = 0;
window.clickHintCount = 0;
window.petCatHintShown = false;
let lastGamepadClickAt = 0;
let downClientY = 0;

function getCanvasCoords(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (LOGICAL_W / rect.width),
    y: (e.clientY - rect.top) * (LOGICAL_H / rect.height)
  };
}

canvas.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (activePointerId !== null && e.pointerId !== activePointerId) return;
  activePointerId = e.pointerId;
  isLmbDown = true;
  didPetThisDrag = false;
  warnedPetTooFar = false;
  downClientX = e.clientX;
  downClientY = e.clientY;
  const pt = getCanvasCoords(e);
  lastPetMouseX = pt.x;
  lastPetMouseY = pt.y;
});

canvas.addEventListener('pointermove', e => {
  if (!isLmbDown || (activePointerId !== null && e.pointerId !== activePointerId)) return;
  if (gameState.isPaused || gameState.isGameOver) return;
  const pt = getCanvasCoords(e);
  const moved = Math.hypot(pt.x - lastPetMouseX, pt.y - lastPetMouseY);
  lastPetMouseX = pt.x;
  lastPetMouseY = pt.y;

  if (moved > 1.5 && typeof cat !== 'undefined' && cat && cat.state === 'ON_KEYBOARD') {
    if (Math.hypot(pt.x - cat.x, pt.y - (cat.y + cat.jumpArc)) < 32 * LAYOUT.s) {
      if (near(cat.x, cat.y, 170)) {
        didPetThisDrag = true;
        cat.petOnKeyboard();
      } else if (!warnedPetTooFar) {
        warnedPetTooFar = true;
        didPetThisDrag = true;
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">Walk closer to pet the cat!</span>', 'neutral');
        }
      }
    }
  }
});

function resetPointerState(e) {
  if (activePointerId !== null && e.pointerId !== activePointerId) return;
  isLmbDown = false;
  activePointerId = null;
}

window.addEventListener('pointerup', resetPointerState);
window.addEventListener('pointercancel', resetPointerState);

canvas.addEventListener('click', e => {
  if (didPetThisDrag) {
    didPetThisDrag = false;
    return;
  }
  if (gameState.isPaused || gameState.isGameOver) return;

  const rect = canvas.getBoundingClientRect();
  const mouseX = (e.clientX - rect.left) * (LOGICAL_W / rect.width);
  const mouseY = (e.clientY - rect.top) * (LOGICAL_H / rect.height);
  handleCanvasClickAt(mouseX, mouseY);
});

function handleCanvasClickAt(mouseX, mouseY) {
  // 0. Click Score / Speed Bar during Unlimited Run to toggle 5-minute split breakdown
  if (gameState.runMode === 'unlimited' && hudScoreClickRect &&
      mouseX >= hudScoreClickRect.x && mouseX <= hudScoreClickRect.x + hudScoreClickRect.w &&
      mouseY >= hudScoreClickRect.y && mouseY <= hudScoreClickRect.y + hudScoreClickRect.h) {
    toggleUnlimitedSplitsPanel();
    return;
  }

  // 1. Click Fallen Monitor to Stand It Upright (Cat Monitor Attack)
  if (typeof monitorState !== 'undefined' && monitorState && monitorState.isFallen) {
    const hits = r => mouseX >= r.x - 10 && mouseX <= r.x + r.w + 10 &&
                      mouseY >= r.y - 10 && mouseY <= r.y + r.h + 14;
    if (hits(POS.monitorMain) || hits(getFallenMonitorRestRect())) {
      if (near(POS.desk.x + POS.desk.w / 2, POS.desk.y + POS.desk.h / 2, 85)) {
        monitorState.isFallen = false;
        window.clickHintCount = (window.clickHintCount || 0) + 1;
        sfx.plug();
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: "Streamer",
            text: "Restored the monitor upright! Speedrun run resumed!",
            color: "#38bdf8"
          });
        }
      } else {
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">Walk closer to the desk to lift the monitor!</span>', 'neutral');
        }
      }
      return;
    }
  }

  // 1.5 Click to Wipe Storm Water Puddle (anywhere along the pouring stream / floor puddle)
  if (typeof weatherState !== 'undefined' && weatherState.rainPuddleProgress > 0) {
    const prog = weatherState.rainPuddleProgress;
    const winBaseX = POS.window.x + POS.window.w * 0.74;
    const floorSplashY = ROOM.y + ROOM.wallHeight + 8;
    const targetX = POS.surgeOutlet.x + POS.surgeOutlet.w / 2;
    const targetY = POS.surgeOutlet.y + POS.surgeOutlet.h / 2;
    const endX = winBaseX + (targetX - winBaseX) * prog;
    const endY = floorSplashY + (targetY - floorSplashY) * prog;

    // Closest point on the floor puddle segment (winBaseX, floorSplashY) -> (endX, endY)
    const segDx = endX - winBaseX;
    const segDy = endY - floorSplashY;
    const segLenSq = segDx * segDx + segDy * segDy;
    const t = segLenSq > 0.001
      ? Math.max(0, Math.min(1, ((mouseX - winBaseX) * segDx + (mouseY - floorSplashY) * segDy) / segLenSq))
      : 0;
    const nearPudX = winBaseX + segDx * t;
    const nearPudY = floorSplashY + segDy * t;
    const pudHitDist = Math.hypot(mouseX - nearPudX, mouseY - nearPudY);

    // Closest point to the player on the same puddle segment
    const pt = segLenSq > 0.001
      ? Math.max(0, Math.min(1, ((player.x - winBaseX) * segDx + (player.y - floorSplashY) * segDy) / segLenSq))
      : 0;
    const playerPudX = winBaseX + segDx * pt;
    const playerPudY = floorSplashY + segDy * pt;

    if (pudHitDist < 46 * LAYOUT.s) {
      if (near(playerPudX, playerPudY, 95) || near(POS.surgeOutlet.x + 10, POS.surgeOutlet.y + 15, 95)) {
        wipeStormWater();
        window.clickHintCount = (window.clickHintCount || 0) + 1;
        return;
      } else {
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">Walk closer to the puddle to wipe it dry!</span>', 'neutral');
        }
        return;
      }
    }
  }

  // 1.7 Click Multiplug / Cords to Replug Disconnected Monitors or PC Power
  if (typeof multiplugState !== 'undefined') {
    const isAnyUnplugged = !multiplugState.mainMonitorPlugged || !multiplugState.streamMonitorPlugged || !multiplugState.pcPowerPlugged;
    if (isAnyUnplugged) {
      const clickDistToOutlet = Math.hypot(mouseX - (POS.surgeOutlet.x + 12), mouseY - (POS.surgeOutlet.y + 16));
      if (clickDistToOutlet < 55 * LAYOUT.s) {
        if (near(POS.surgeOutlet.x + 12, POS.surgeOutlet.y + 16, 85)) {
          let msg = '';
          if (!multiplugState.mainMonitorPlugged) {
            multiplugState.mainMonitorPlugged = true;
            msg = 'Main Monitor power cord replugged!';
          } else if (!multiplugState.streamMonitorPlugged) {
            multiplugState.streamMonitorPlugged = true;
            msg = 'Stream Monitor power cord replugged!';
          } else if (!multiplugState.pcPowerPlugged) {
            multiplugState.pcPowerPlugged = true;
            powerState.pcOn = true;
            msg = 'PC main power cord replugged! System restarting!';
          }
          sfx.plug();
          window.clickHintCount = (window.clickHintCount || 0) + 1;
          if (typeof chatManager !== 'undefined' && chatManager) {
            chatManager.messages.push({
              user: "Streamer",
              text: msg,
              color: "#38bdf8"
            });
          }
          return;
        } else {
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast('<span style="color:#f59e0b;">Walk closer to the multiplug to replug the cord!</span>', 'neutral');
          }
          return;
        }
      }
    }
  }

  // 1.75 Click Dropped Store Delivery Box to Unpack
  if (typeof storeManager !== 'undefined' && storeManager && storeManager.tryClickBox(mouseX, mouseY)) {
    return;
  }

  // 1.8 Click Lil Sister holding box after she stops running
  if (typeof sister !== 'undefined' && sister && typeof sister.tryClick === 'function' && sister.tryClick(mouseX, mouseY)) {
    return;
  }

  // 2. Click on Cat to Shoo It (Staring, on Keyboard, on PC Casing, or Playing with Multiplug)
  if (typeof cat !== 'undefined' && cat && cat.isShooable()) {
    const hitR = (cat.state === 'ON_CASING' ? 32 : 28) * LAYOUT.s;
    if (Math.hypot(mouseX - cat.x, mouseY - (cat.y + cat.jumpArc)) < hitR) {
      const canReachCasing = cat.state === 'ON_CASING' && (
        near(cat.x, POS.desk ? POS.desk.y + POS.desk.h : cat.y, 95) ||
        near(POS.desk ? POS.desk.x + POS.desk.w : cat.x, cat.y, 125) ||
        near(cat.x, cat.y, 185)
      );
      if (canReachCasing || near(cat.x, cat.y, 85)) {
        cat.shoo('click');
      } else {
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">Walk closer to shoo the cat!</span>', 'neutral');
        }
      }
      return;
    }
  }

  // 2a. Click on scattered Lego / toy pile to clean it (or walk over to clean)
  if (typeof hazards !== 'undefined' && hazards && typeof hazards.tryCleanAt === 'function' &&
      hazards.tryCleanAt(player, mouseX, mouseY)) {
    return;
  }

  // 2b. The smartphone: tapping it is the only way her messages reach the screen, and while
  // her thread stays open the run crawls. A phone with nothing to open passes the click on.
  // Checked before the controller because the desk only leaves the phone ~1.5 units of clearance
  // from the gamepad hit ellipse, and that sliver must still reach her thread.
  const phRect = POS.phone;
  const phPad = 3 * LAYOUT.s;
  if (typeof gf !== 'undefined' && gf &&
      mouseX >= phRect.x - phPad && mouseX <= phRect.x + phRect.w + phPad &&
      mouseY >= phRect.y - phPad && mouseY <= phRect.y + phRect.h + phPad) {
    if (gf.openPhone()) return;
  }

  // 2c. Unplugged USB connector heads checked before desk gamepad so a dangling mouse head
  // resting near the dropped gamepad is never occluded by it.
  const nearDesk = (typeof player !== 'undefined' && player && player.isSitting) ||
    near(POS.desk.x + POS.desk.w / 2, POS.desk.y + POS.desk.h / 2, 150);
  if (peripherals.checkSpareControllerHit(mouseX, mouseY)) {
    if (storeManager && storeManager.wirelessControllerEquipped && storeManager.wirelessDocked && storeManager.spareControllerAvailable) {
      peripherals.spareControllerActive = true;
      peripherals.holdingGamepad = true;
      peripherals.cords.spareGamepad.port = null;
      sfx.playBeep(680, 'sine', 0.08);
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#38bdf8;font-weight:bold;">🎮 Spare controller in hand! Click any available USB port to insert its wire.</span>', 'neutral');
      }
      return;
    }
    if (storeManager && storeManager.equipSpareController()) return;
    if (peripherals.wiredControllerSnapped && typeof donationManager !== 'undefined' && donationManager) {
      donationManager.showToast('<span style="color:#f59e0b;">No spare controller available. Order a wired controller from Gamers Accessories.</span>', 'neutral');
    }
    return;
  }

  if (storeManager && storeManager.wirelessControllerEquipped) {
    const dock = peripherals.getWirelessDockPos();
    const dockHit = Math.abs(mouseX - dock.x) <= 23 * dock.scale &&
      Math.abs(mouseY - dock.y) <= 15 * dock.scale;
    if (dockHit && !peripherals.holdingGamepad) {
      if (!near(dock.x, dock.y, 75)) {
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">Walk close to the charging station to collect the controller.</span>', 'neutral');
        }
      } else if (storeManager.wirelessCharging) {
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#38bdf8;">Wireless controller is charging. The dock will flicker when it is ready.</span>', 'neutral');
        }
      } else {
        storeManager.pickUpWirelessController();
      }
      return;
    }
  }

  if (near(mouseX, mouseY, 95)) {
    const headHit = peripherals.checkConnectorHit(mouseX, mouseY);
    if (headHit) {
      peripherals.plugDevice(headHit);
      sfx.plug();
      return;
    }
  }

  const controllerPos = peripherals.getWiredControllerPos();
  const gamepadHit = peripherals.holdingGamepad
    ? Math.abs(mouseX - player.x) <= 13 * LAYOUT.s &&
      mouseY >= player.y - 19 * LAYOUT.s && mouseY <= player.y - 7 * LAYOUT.s
    : ((mouseX - controllerPos.x) / (POS.gamepad.w / 2)) ** 2 +
      ((mouseY - controllerPos.y) / (POS.gamepad.h / 2)) ** 2 <= 1;
  if (gamepadHit) {
    if (peripherals.wiredControllerSnapped && !peripherals.isWirelessControllerEquipped()) return;
    if (peripherals.isWirelessControllerEquipped() && peripherals.holdingGamepad) {
      const dock = peripherals.getWirelessDockPos();
      if (!near(dock.x, dock.y, 75)) {
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">Carry the controller to its charging station before docking it.</span>', 'neutral');
        }
      } else {
        storeManager.dockWirelessController();
      }
    } else if (peripherals.wiredControllerOnTable) {
      if (!near(controllerPos.x, controllerPos.y, 70)) {
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">Walk close to the controller on the desk to pick it up.</span>', 'neutral');
        }
        return;
      }
      peripherals.wiredControllerOnTable = false;
      peripherals.holdingGamepad = true;
      sfx.playBeep(680, 'sine', 0.08);
    } else if (peripherals.holdingGamepad && peripherals.wiredControllerEquipped &&
               !peripherals.isWirelessControllerEquipped()) {
      if (!peripherals.gamepadPlugged && !peripherals.wiredControllerSnapped) {
        const nowMs = performance.now();
        if (nowMs - lastGamepadClickAt < 400) {
          lastGamepadClickAt = 0;
          peripherals.plugDevice('gamepad');
          sfx.plug();
          return;
        }
        lastGamepadClickAt = nowMs;
      }
      peripherals.holdingGamepad = false;
      peripherals.wiredControllerOnTable = true;
      sfx.playBeep(480, 'sine', 0.08);
    } else {
      peripherals.holdingGamepad = !peripherals.holdingGamepad;
      sfx.playBeep(peripherals.holdingGamepad ? 680 : 480, 'sine', 0.08);
    }
    return;
  }

  // 3. USB ports on PC case (clickable even while sitting on the chair)
  {
    const portHit = peripherals.checkPortHit(mouseX, mouseY);
    if (portHit !== null) {
      const occupant = peripherals.getDeviceInPort(portHit);
      if (storeManager && storeManager.wirelessControllerEquipped &&
          storeManager.wirelessDocked && storeManager.spareControllerAvailable &&
          peripherals.spareControllerActive && peripherals.cords.spareGamepad.port === null && !occupant) {
        peripherals.plugDevice('spareGamepad', portHit);
        sfx.plug();
        window.clickHintCount = (window.clickHintCount || 0) + 1;
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#34d399;font-weight:bold;">🎮 Spare controller plugged into USB port!</span>', 'bonus');
        }
        return;
      }
      if (occupant === 'spareGamepad') {
        if (storeManager && storeManager.wirelessControllerEquipped && storeManager.wirelessDocked && storeManager.spareControllerAvailable) {
          peripherals.spareControllerActive = !peripherals.spareControllerActive;
          peripherals.holdingGamepad = peripherals.spareControllerActive;
          sfx.playBeep(peripherals.spareControllerActive ? 680 : 480, 'sine', 0.08);
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast(peripherals.spareControllerActive
              ? '<span style="color:#34d399;font-weight:bold;">🎮 Spare wired controller active while the wireless pad charges.</span>'
              : '<span style="color:#38bdf8;">Spare controller returned to its USB port.</span>', 'neutral');
          }
        } else if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#f59e0b;">The spare controller can be used while the wireless controller is docked.</span>', 'neutral');
        }
        return;
      }
      if (portHit === 3 && storeManager && storeManager.wirelessControllerEquipped && !occupant) {
        storeManager.wirelessControllerEquipped = false;
        storeManager.wiredControllerEquipped = true;
        storeManager.inventory['wireless_controller'] = (storeManager.inventory['wireless_controller'] || 0) + 1;
        peripherals.spareControllerActive = false;
        peripherals.holdingGamepad = true;
        peripherals.plugDevice('gamepad', 3);
        sfx.plug();
        window.clickHintCount = (window.clickHintCount || 0) + 1;
        storeManager.renderSnackBar();
        storeManager.renderStoreItems();
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#34d399;font-weight:bold;">🎮 Switched to default wired controller (USB port 4). Wireless moved to inventory.</span>', 'bonus');
        }
        return;
      }
      if (occupant) {
        peripherals.unplugDevice(occupant);
        sfx.disconnect();
      } else {
        // Plug first unplugged device into this available port
        for (const dev of ['gamepad', 'keyboard', 'mouse', 'spareGamepad']) {
          if ((dev === 'keyboard' || dev === 'mouse') && portHit >= 2) continue;
          if (dev === 'gamepad' && peripherals.wiredControllerSnapped) continue;
          if (dev === 'spareGamepad' && (!storeManager || !storeManager.spareControllerAvailable || !peripherals.spareControllerActive)) continue;
          if (peripherals.cords[dev].port === null) {
            peripherals.plugDevice(dev, portHit);
            sfx.plug();
            window.clickHintCount = (window.clickHintCount || 0) + 1;
            break;
          }
        }
      }
      return;
    }
  }

  // 4. Click Right Half of Window to Open / Close (When Player is Near)
  const win = POS.window;
  const winRightX = win.x + win.w * 0.75;
  const sillY = ROOM.y + ROOM.wallHeight + 25;
  const playerNearWindow = near(winRightX, sillY, 85);

  if (mouseX >= win.x + win.w * 0.45 && mouseX <= win.x + win.w + 20 &&
      mouseY >= win.y - 12 && mouseY <= win.y + win.h + 20) {
    if (playerNearWindow) {
      windowState.isRightHalfOpen = !windowState.isRightHalfOpen;
      window.clickHintCount = (window.clickHintCount || 0) + 1;
      sfx.playBeep(windowState.isRightHalfOpen ? 520 : 360, 'sine', 0.12);
      if (typeof chatManager !== 'undefined' && chatManager) {
        chatManager.messages.push({
          user: "Room",
          text: windowState.isRightHalfOpen ? "Window opened: fresh cool night air rushes in." : "Window slid shut.",
          color: "#38bdf8"
        });
      }
    } else {
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#f59e0b;">Walk closer to the window to open it!</span>', 'neutral');
      }
    }
    return;
  }

  // 5. Click AC Remote on Desk surface (Toggle AC ON/OFF)
  const rem = POS.acRemote;
  if (mouseX >= rem.x - 14 && mouseX <= rem.x + rem.w + 14 &&
      mouseY >= rem.y - 14 && mouseY <= rem.y + rem.h + 14) {
    if (nearDesk) {
      toggleAC();
    } else {
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#f59e0b;">Walk closer to the desk to use the AC remote!</span>', 'neutral');
      }
    }
    return;
  }

  // 6. Click Wall Light Switch (Toggle Room Lights ON/OFF)
  const lSw = POS.lightSwitch;
  if (mouseX >= lSw.x - 14 && mouseX <= lSw.x + lSw.w + 14 &&
      mouseY >= lSw.y - 14 && mouseY <= lSw.y + lSw.h + 14) {
    if (near(lSw.x, lSw.y, 85)) {
      toggleRoomLight();
      window.clickHintCount = (window.clickHintCount || 0) + 1;
    } else {
      if (typeof donationManager !== 'undefined' && donationManager) {
        donationManager.showToast('<span style="color:#f59e0b;">Walk closer to the wall switch to toggle lights!</span>', 'neutral');
      }
    }
    return;
  }
}

// ----------------------------------------------------
// KEYBOARD CONTROLS & HOTKEYS
// ----------------------------------------------------
const keys = {};
const startMenu = document.getElementById('start-menu');
const menuMainView = document.getElementById('menu-main-view');
const tutorialView = document.getElementById('tutorial-view');
const resumeRunBtn = document.getElementById('resumeRunBtn');
const modeButtons = Array.from(document.querySelectorAll('.mode-btn[data-mode]'));
const gameContainer = document.getElementById('game-container');
const masterVolume = document.getElementById('masterVolume');
const masterVolumeValue = document.getElementById('masterVolumeValue');
let hasStartedRun = false;

masterVolume.value = Math.round(sfx.volume * 100);
masterVolumeValue.textContent = `${masterVolume.value}%`;
masterVolume.addEventListener('input', () => {
  sfx.setVolume(Number(masterVolume.value) / 100);
  masterVolumeValue.textContent = `${masterVolume.value}%`;
  if (donationManager.currentUtterance) {
    donationManager.currentUtterance.volume = sfx.volume;
  }
});

function showStartMenu() {
  syncMusicMuteButtons();
  syncThemeButtons();
  toggleUnlimitedSplitsPanel(true);
  gameState.isPaused = true;
  for (const key of Object.keys(keys)) delete keys[key];
  gameContainer.inert = true;
  menuMainView.hidden = false;
  tutorialView.hidden = true;
  startMenu.setAttribute('aria-labelledby', 'menuTitle');
  document.getElementById('menuExitNotice').hidden = true;
  if (typeof refreshMenuBestScores === 'function') refreshMenuBestScores();
  const canResume = hasStartedRun && !gameState.isGameOver;
  document.getElementById('menuStatus').textContent = gameState.isGameOver ? 'RUN ENDED' : hasStartedRun ? 'RUN PAUSED' : 'CHOOSE YOUR RUN';
  if (resumeRunBtn) resumeRunBtn.hidden = !canResume;
  if (!startMenu.open) startMenu.showModal();
  if (canResume && resumeRunBtn) resumeRunBtn.focus();
  else if (modeButtons[0]) modeButtons[0].focus();
  sfx.pauseMusic();
  if (sfx.ctx) sfx.ctx.suspend().catch(() => {});
  donationManager.pauseSpeech();
}

function startOrResumeRun() {
  if (gameState.isGameOver) {
    if (typeof window.restartRun === 'function') window.restartRun();
    else window.location.reload();
    return;
  }
  const isFreshRun = !hasStartedRun;
  hasStartedRun = true;
  gameContainer.classList.remove('pre-start');
  for (const key of Object.keys(keys)) delete keys[key];
  gameState.isPaused = false;
  gameContainer.inert = false;
  startMenu.close();
  lastTime = performance.now();
  sfx.init();
  if (sfx.ctx) sfx.ctx.resume().catch(() => {});
  if (isFreshRun) sfx.startMusic(); else sfx.resumeMusic();
  donationManager.resumeSpeech();
  canvas.focus();
}

function startRunWithMode(modeId) {
  if (typeof gameState.setRunMode === 'function') {
    gameState.setRunMode(modeId);
  }
  if (!hasStartedRun) {
    startOrResumeRun();
    return;
  }
  if (sfx.ctx) sfx.ctx.resume().catch(() => {});
  if (typeof window.restartRun === 'function') {
    window.restartRun();
  } else {
    startOrResumeRun();
  }
}

if (resumeRunBtn) resumeRunBtn.addEventListener('click', startOrResumeRun);
modeButtons.forEach(btn => {
  btn.addEventListener('click', () => startRunWithMode(btn.dataset.mode));
});
document.getElementById('menuToggleBtn').addEventListener('click', showStartMenu);
document.getElementById('tutorialBtn').addEventListener('click', () => {
  menuMainView.hidden = true;
  tutorialView.hidden = false;
  startMenu.setAttribute('aria-labelledby', 'tutorialTitle');
  startMenu.scrollTop = 0;
  document.getElementById('tutorialTitle').focus();
});
document.getElementById('tutorialBackBtn').addEventListener('click', showStartMenu);
const exportSaveBtn = document.getElementById('exportSaveBtn');
const importSaveBtn = document.getElementById('importSaveBtn');
const saveTransferPanel = document.getElementById('saveTransferPanel');
const saveCodeInput = document.getElementById('saveCodeInput');
const applySaveCodeBtn = document.getElementById('applySaveCodeBtn');
const loadSaveFileBtn = document.getElementById('loadSaveFileBtn');
const downloadSaveFileBtn = document.getElementById('downloadSaveFileBtn');
const importSaveFile = document.getElementById('importSaveFile');
const saveTransferStatus = document.getElementById('saveTransferStatus');

function setSaveStatus(msg, isError = false) {
  if (!saveTransferStatus) return;
  saveTransferStatus.textContent = msg;
  saveTransferStatus.classList.toggle('err', isError);
}

function downloadSaveJson(jsonText) {
  try {
    const blob = new Blob([jsonText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'toxic_speedrunner_save.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch (e) {
    return false;
  }
}

if (exportSaveBtn) {
  exportSaveBtn.addEventListener('click', () => {
    const { json, code } = exportSaveData();
    if (saveTransferPanel) saveTransferPanel.hidden = false;
    if (saveCodeInput) {
      saveCodeInput.value = code;
      saveCodeInput.focus();
      saveCodeInput.select();
    }
    downloadSaveJson(json);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code)
        .then(() => setSaveStatus('Save downloaded & code copied to clipboard!'))
        .catch(() => setSaveStatus('Save downloaded! Copy the code above to keep a backup.'));
    } else {
      setSaveStatus('Save downloaded! Copy the code above to keep a backup.');
    }
  });
}

if (importSaveBtn) {
  importSaveBtn.addEventListener('click', () => {
    if (!saveTransferPanel) return;
    saveTransferPanel.hidden = false;
    if (saveCodeInput) {
      saveCodeInput.value = '';
      saveCodeInput.focus();
    }
    setSaveStatus('Paste a save code or choose your .json save file.');
  });
}

if (downloadSaveFileBtn) {
  downloadSaveFileBtn.addEventListener('click', () => {
    const { json, code } = exportSaveData();
    if (saveCodeInput) saveCodeInput.value = code;
    downloadSaveJson(json);
    setSaveStatus('Downloaded toxic_speedrunner_save.json!');
  });
}

if (applySaveCodeBtn) {
  applySaveCodeBtn.addEventListener('click', () => {
    const res = importSaveData(saveCodeInput ? saveCodeInput.value : '');
    if (res.ok) {
      if (masterVolume) {
        masterVolume.value = Math.round(sfx.volume * 100);
        if (masterVolumeValue) masterVolumeValue.textContent = `${masterVolume.value}%`;
      }
      setSaveStatus('Save imported! Your PBs and splits are restored.');
    } else {
      setSaveStatus(res.error, true);
    }
  });
}

if (loadSaveFileBtn && importSaveFile) {
  loadSaveFileBtn.addEventListener('click', () => importSaveFile.click());
  importSaveFile.addEventListener('change', () => {
    const file = importSaveFile.files && importSaveFile.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      if (saveCodeInput) saveCodeInput.value = text;
      const res = importSaveData(text);
      if (res.ok) {
        if (masterVolume) {
          masterVolume.value = Math.round(sfx.volume * 100);
          if (masterVolumeValue) masterVolumeValue.textContent = `${masterVolume.value}%`;
        }
        setSaveStatus(`Imported save from ${file.name}!`);
      } else {
        setSaveStatus(res.error, true);
      }
      importSaveFile.value = '';
    };
    reader.readAsText(file);
  });
}
document.getElementById('exitGameBtn').addEventListener('click', () => {
  document.getElementById('menuExitNotice').hidden = false;
  window.close();
});
startMenu.addEventListener('cancel', e => {
  e.preventDefault();
  if (!tutorialView.hidden) showStartMenu();
  else if (hasStartedRun && !gameState.isGameOver) startOrResumeRun();
});

let isSplashActive = true;

window.addEventListener('keydown', e => {
  if (isSplashActive) {
    e.preventDefault();
    return;
  }
  if (e.code === 'Escape') {
    e.preventDefault();
    if (e.repeat) return;
    if (!gameState.isPaused || !tutorialView.hidden) {
      showStartMenu();
    } else if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else if (hasStartedRun && !gameState.isGameOver) {
      startOrResumeRun();
    }
    return;
  }
  if (e.code === 'KeyF') {
    if (e.target && (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT')) return;
    toggleFullScreen();
    return;
  }
  if (e.code === 'KeyM' && !gameState.isPaused) {
    sfx.toggleMusicMute();
    syncMusicMuteButtons();
    return;
  }
  if (gameState.isPaused) return;
  keys[e.code] = true;

  // Store Hotkey [B] & Inventory Hotkey [I]
  if (e.code === 'KeyB' && !gameState.isPaused && !gameState.isGameOver) {
    if (typeof storeManager !== 'undefined' && storeManager) storeManager.toggle();
    return;
  }
  if (e.code === 'KeyI' && !gameState.isPaused && !gameState.isGameOver) {
    if (typeof storeManager !== 'undefined' && storeManager) storeManager.toggleInventory();
    return;
  }

  if (gameState.isGameOver && e.code === 'KeyR') {
    if (typeof window.restartRun === 'function') window.restartRun();
    else window.location.reload();
  }
});

// In-place restart so fullscreen state is preserved across restarts
window.restartRun = function restartRun() {
  window.clickHintCount = 0;
  window.petCatHintShown = false;
  for (const key of Object.keys(keys)) delete keys[key];

  gameState.isPaused = false;
  gameState.sanity = SANITY_BASELINE;
  gameState.score = 0;
  gameState.timePlayed = 0;
  gameState.isSittingAtDesk = true;
  gameState.deskAccuracyMult = 1.0;
  gameState.deskAccuracyPenaltyPct = 0;
  gameState.isGameOver = false;
  gameState.gameOverReason = '';
  if (typeof gameState.resetUnlimitedSplits === 'function') gameState.resetUnlimitedSplits();
  toggleUnlimitedSplitsPanel(true);

  const goPanel = document.getElementById('gameover-stats-panel');
  if (goPanel) goPanel.classList.add('hidden');
  if (startMenu && startMenu.open) startMenu.close();
  if (gameContainer) gameContainer.inert = false;

  if (typeof windowState !== 'undefined') {
    windowState.isRightHalfOpen = false;
    windowState.openProgress = 0;
  }
  if (typeof powerState !== 'undefined') {
    powerState.acOn = true;
    powerState.acMode = 25;
    powerState.pcOn = true;
    powerState.lightOn = true;
    powerState.elapsedElectricSeconds = 0;
    powerState.totalMoney = window.DEV_MODE ? 99999 : 2.00;
  }
  if (typeof temperatureState !== 'undefined') {
    temperatureState.current = 25.0;
    temperatureState.target = 25.0;
    temperatureState.heatDamageTimer = 0;
    temperatureState.sweatParticles = [];
  }
  if (typeof weatherState !== 'undefined') {
    weatherState.windowOpenTimer = 0;
    weatherState.eventActive = null;
    weatherState.eventPhase = null;
    weatherState.eventTimer = 0;
    weatherState.eventCycleCount = 0;
    weatherState.windCooldownTimer = 0;
    weatherState.windSlowdownTimer = 0;
    weatherState.curtainBlowAmount = 0;
    weatherState.rainPuddleProgress = 0;
    weatherState.isPuddleSpreading = false;
    weatherState.lightningFlash = 0;
    weatherState.thunderBoomTimer = 0;
    weatherState.thunderShake = 0;
    weatherState.isRaining = false;
    weatherState.cloudCover = 0;
    weatherState.cloudTimer = 0;
  }
  if (typeof monitorState !== 'undefined') {
    monitorState.isFallen = false;
    monitorState.flip = 0;
  }
  if (typeof multiplugState !== 'undefined') multiplugState.restoreAll();
  if (typeof pcHeatState !== 'undefined') {
    pcHeatState.catOnTop = false;
    pcHeatState.heatLevel = 0;
    pcHeatState.stutterTimer = 0;
    pcHeatState._overheatWarned = false;
  }
  if (typeof peripherals !== 'undefined') {
    peripherals.keyboardPlugged = true;
    peripherals.mousePlugged = true;
    peripherals.gamepadPlugged = true;
    peripherals.holdingGamepad = true;
  }
  if (typeof hazards !== 'undefined') hazards.items = [];
  if (typeof player !== 'undefined' && player) {
    player.x = POS.chair.x;
    player.y = POS.chair.y;
    player.hasMoved = false;
    player.steamParticles = [];
    player.toyOuchCooldown = 0;
    player.toyOuchTimer = 0;
    player.toyJoltTimer = 0;
    player.moveWaypoints = [];
    player.moveStallTimer = 0;
  }
  if (typeof cat !== 'undefined' && cat) cat.reset();
  if (typeof sister !== 'undefined' && sister) sister.reset();
  if (typeof innerGame !== 'undefined' && innerGame) innerGame.reset();
  if (typeof donationManager !== 'undefined' && donationManager) donationManager.reset();
  if (typeof gf !== 'undefined' && gf) gf.reset();
  if (typeof storeManager !== 'undefined' && storeManager) storeManager.reset();
  document.querySelectorAll('.pickup-popup').forEach(el => el.remove());
  if (typeof chatManager !== 'undefined' && chatManager) {
    if (typeof chatManager.clearGameOverTimers === 'function') chatManager.clearGameOverTimers();
    chatManager.hasTriggeredGameOverSpam = false;
    chatManager.viewers = 100;
    chatManager.messages = [];
    if (chatManager.domFeed) chatManager.domFeed.innerHTML = '';
    if (typeof chatManager.updateViewerUI === 'function') chatManager.updateViewerUI();
  }
  if (typeof syncRightDockUI === 'function') syncRightDockUI();

  hasStartedRun = true;
  lastTime = performance.now();
  sfx.init();
  if (sfx.ctx) sfx.ctx.resume().catch(() => {});
  sfx.startMusic();
  canvas.focus();
};
window.addEventListener('keyup', e => keys[e.code] = false);

// ----------------------------------------------------
// MAIN GAME LOOP (ARMORED TRY/CATCH/FINALLY SAFETY NET)
// ----------------------------------------------------
function checkCanRunSpeedrun() {
  // Only the gamepad has to be connected to run; a keyboard or mouse unplugged at the back
  // of the desk still lets the ball run (an unplugged keyboard just halves the reply window).
  const gamepadConnected = (typeof peripherals !== 'undefined') &&
    ((peripherals.holdingGamepad && peripherals.isGamepadActive()) ||
      (peripherals.wiredControllerSnapped && peripherals.keyboardPlugged));
  const isMainMonPlugged = (typeof multiplugState === 'undefined') || multiplugState.mainMonitorPlugged;
  const isMonitorOk = ((typeof monitorState === 'undefined') || !monitorState.isFallen) && isMainMonPlugged;
  const isSitting = (typeof gameState !== 'undefined') && gameState.isSittingAtDesk;
  const pcOn = (typeof powerState !== 'undefined') && powerState.pcOn;
  return !!(!gameState.isPaused && isSitting && gamepadConnected && pcOn && isMonitorOk);
}

Object.defineProperty(window, 'canRunSpeedrun', {
  get() { return checkCanRunSpeedrun(); },
  configurable: true
});

let lastTime = performance.now();

// Per-phase fault counters. A fault in one subsystem must not silently freeze the other.
const frameFaults = { updates: 0, renders: 0, message: '', lastAt: 0 };

function reportFrameFault(phase, err) {
  if (phase === 'update') frameFaults.updates++; else frameFaults.renders++;
  frameFaults.message = `${phase.toUpperCase()} fault: ${(err && err.message) ? err.message : String(err)}`;
  frameFaults.lastAt = performance.now();
  console.error(`[Engine ${phase} fault #${phase === 'update' ? frameFaults.updates : frameFaults.renders}]`, err);
}

// A subsystem that leaves the 2D context in a bad state (unbalanced save/restore, clip,
// dash, alpha, shadow) must not poison the next frame.
function resetCanvasState() {
  ctx.restore();
  ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.shadowBlur = 0;
  ctx.shadowColor = 'transparent';
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.setLineDash([]);
  ctx.filter = 'none';
}

function drawFrameFaultBanner() {
  const age = performance.now() - frameFaults.lastAt;
  if (age > 6000) return;
  const barH = 24;
  const barY = LOGICAL_H - barH - 30;
  try {
    ctx.save();
    ctx.globalAlpha = age > 4800 ? (6000 - age) / 1200 : 1;
    ctx.fillStyle = 'rgba(127, 29, 29, 0.95)';
    ctx.fillRect(0, barY, LOGICAL_W, barH);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, barY + 0.5, LOGICAL_W - 1, barH - 1);
    ctx.fillStyle = '#fecaca';
    ctx.font = 'bold 11px "VT323", monospace';
    const label = `⚠ ${frameFaults.message} (updates ${frameFaults.updates} / renders ${frameFaults.renders})`;
    ctx.fillText(label.slice(0, 140), 10, barY + 16);
    ctx.restore();
  } catch (e) {}
}

let isMainMonPlugged = true;
let isStreamMonPlugged = true;
let isMonitorOk = true;
let canRunSpeedrunNow = false;

function updateFrame(dt) {
  if (gameState.isPaused) return;
  if (!gameState.isGameOver) {
    gameState.timePlayed += dt;
    if (typeof gameState.recordUnlimitedSplitIfDue === 'function' && gameState.recordUnlimitedSplitIfDue()) {
      if (splitsPanel && !splitsPanel.classList.contains('hidden')) renderUnlimitedSplitsPanel();
    }
    if (gameState.runTimeLimit !== null && gameState.timePlayed >= gameState.runTimeLimit) {
      gameState.timePlayed = gameState.runTimeLimit;
      const modeLabel = (typeof RUN_MODES !== 'undefined' && RUN_MODES[gameState.runMode])
        ? RUN_MODES[gameState.runMode].label
        : 'TIMED RUN';
      gameState.triggerGameOver(`${modeLabel} COMPLETE! Time's up — final score locked.`, true);
      return;
    }
  }

  isMainMonPlugged = (typeof multiplugState === 'undefined') || multiplugState.mainMonitorPlugged;
  isStreamMonPlugged = (typeof multiplugState === 'undefined') || multiplugState.streamMonitorPlugged;
  isMonitorOk = ((typeof monitorState === 'undefined') || !monitorState.isFallen) && isMainMonPlugged;
  canRunSpeedrunNow = checkCanRunSpeedrun();

  // Update environmental thermal physics & real-time electric billing
  updateEnvironment(dt);

  player.update(dt, keys, hazards);
  sister.update(dt, gameState, innerGame, hazards);
  if (typeof cat !== 'undefined' && cat) {
    cat.update(dt, player, innerGame, donationManager);
  }
  innerGame.update(dt, canRunSpeedrunNow, gameState.sanity / 100);
  chatManager.update(dt);
  donationManager.update(dt);
  gf.update(dt);
  if (typeof storeManager !== 'undefined' && storeManager) {
    storeManager.update(dt);
  }
}

function renderFrame(now) {
    // 1. Render gameplay to offscreen projection canvas
    innerGame.renderToContext(gameScreenCtx, canRunSpeedrunNow);

    // 2. Clear Main Screen at native 4K/DPR transform
    const activeTheme = (typeof getActiveRoomTheme === 'function') ? getActiveRoomTheme() : null;
    ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
    // Match theme backdrop around the room so rumble edges blend into the active theme.
    ctx.fillStyle = activeTheme ? activeTheme.trimTop : '#06080e';
    ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

    // 3. Everything below lives in room space and shakes together while thunder rakes the sky, stepping on a Lego, or Sister shakes the desk.
    ctx.save();
    const rumble = (typeof weatherState !== 'undefined') ? (weatherState.thunderShake || 0) : 0;
    const toyJolt = (typeof player !== 'undefined' && player && player.toyJoltTimer > 0) ? (player.toyJoltTimer / 0.22) * 0.48 : 0;
    const sisJolt = (typeof sister !== 'undefined' && sister && sister.deskShakeJolt > 0) ? sister.deskShakeJolt : 0;
    const shakeAmp = rumble + toyJolt + sisJolt;
    if (shakeAmp > 0.01) {
      const amp = 4.6 * shakeAmp;
      ctx.translate(Math.sin(now * 0.081) * amp, Math.cos(now * 0.113) * amp * 0.7);
    }

    // Draw Room Architecture, Furniture, Wall Decorations & Lighting
    draw2DRoom(ctx, now);

    // 4. Draw Monitor 1 (Main Game Screen) & Monitor 2 (Chat/Stream)
    // The main panel rides its topple animation, so the screen only exists while it faces the room.
    const monView = getMainMonitorRect();
    if (powerState.pcOn) {
      if (monView.face === 'front') {
        if (isMonitorOk && isMainMonPlugged) {
          ctx.drawImage(gameScreenCanvas, monView.x, monView.y, monView.w, monView.h);
        } else {
          // Main Monitor dark while it has no power
          ctx.fillStyle = '#060a12';
          ctx.fillRect(monView.x, monView.y, monView.w, monView.h);
          if (!isMainMonPlugged) {
            ctx.fillStyle = '#ef4444';
            ctx.font = 'bold 8.5px "VT323", monospace';
            ctx.fillText('NO POWER', monView.x + monView.w / 2 - 22, monView.y + monView.h / 2);
          }
        }
      }

      if (isStreamMonPlugged) {
        chatManager.draw(ctx, POS.monitorChat.x, POS.monitorChat.y, POS.monitorChat.w, POS.monitorChat.h, gameScreenCanvas);
      } else {
        // Stream Monitor dark/off when unplugged
        ctx.fillStyle = '#060a12';
        ctx.fillRect(POS.monitorChat.x, POS.monitorChat.y, POS.monitorChat.w, POS.monitorChat.h);
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 8.5px "VT323", monospace';
        ctx.fillText('NO POWER', POS.monitorChat.x + POS.monitorChat.w / 2 - 22, POS.monitorChat.y + POS.monitorChat.h / 2);
      }
    } else {
      // Dead dark monitors on power outage
      ctx.fillStyle = '#060a12';
      if (monView.face === 'front') {
        ctx.fillRect(monView.x, monView.y, monView.w, monView.h);
      }
      ctx.fillRect(POS.monitorChat.x, POS.monitorChat.y, POS.monitorChat.w, POS.monitorChat.h);
    }

    // 4b. Draw Right Window Curtain (ON TOP OF MONITORS!)
    // The actual curtain that moves slowly with the wind billows over the screens!
    if (typeof drawRightCurtain === 'function') {
      drawRightCurtain(ctx, now);
    }

    // 5. Draw Interactive Entities & Hazards
    hazards.draw(ctx);
    if (typeof storeManager !== 'undefined' && storeManager) {
      storeManager.drawBoxes(ctx, now);
    }
    if (typeof cat !== 'undefined' && cat) {
      cat.draw(ctx);
    }
    sister.draw(ctx);
    if (typeof gf !== 'undefined' && gf && typeof gf.draw === 'function') {
      gf.draw(ctx);
    }
    player.draw(ctx);

    // End of the shaking room space; the HUD and everything after stay pinned to the frame.
    ctx.restore();

    // ========================================================
    // SIDEBAR BACKGROUNDS (FULL HEIGHT, ROOM-THEMED)
    // ========================================================
    const sideTop = activeTheme ? activeTheme.trimTop : '#0b0f1a';
    const sideMid = activeTheme ? activeTheme.rug : '#0f172a';
    const sideBorder = activeTheme ? activeTheme.trim : '#334155';
    const sideAccent = activeTheme ? activeTheme.accent : '#38bdf8';

    const drawSidebarPanel = (sx, sw, borderSide) => {
      const grad = ctx.createLinearGradient(sx, 0, sx, LOGICAL_H);
      grad.addColorStop(0, sideTop);
      grad.addColorStop(0.5, sideMid);
      grad.addColorStop(1, sideTop);
      ctx.fillStyle = grad;
      ctx.fillRect(sx, 0, sw, LOGICAL_H);

      const bx = (borderSide === 'right') ? (sx + sw - 1.5) : sx;
      ctx.fillStyle = sideBorder;
      ctx.fillRect(bx, 0, 1.5, LOGICAL_H);

      ctx.save();
      ctx.globalAlpha = 0.25;
      ctx.fillStyle = sideAccent;
      ctx.fillRect((borderSide === 'right') ? (bx - 1) : (bx + 1.5), 0, 1, LOGICAL_H);
      ctx.restore();
    };

    const RIGHT_SIDE_X = LOGICAL_W - 294;
    const RIGHT_SIDE_W = LOGICAL_W - RIGHT_SIDE_X;
    drawSidebarPanel(RIGHT_SIDE_X, RIGHT_SIDE_W, 'left');

    // ========================================================
    // RIGHT SIDEBAR TOP HUD: TIME, BALANCE (MOST RIGHT), SANITY, SCORE & JDM TACHOMETER
    // Fixed coordinates so changing digits NEVER push or jiggle neighbors.
    // ========================================================
    const rPadX = RIGHT_SIDE_X + 8; // 994
    const rInnerW = RIGHT_SIDE_W - 16; // 278

    // Row 1 (y = 8..36): Time on Left, Balance on MOST RIGHT
    const timeBoxW = 132;
    const balBoxX = rPadX + timeBoxW + 6;
    const balBoxW = rPadX + rInnerW - balBoxX; // right-anchored flush to 1272

    const isTimed = gameState.runTimeLimit !== null;
    const displaySec = isTimed ? Math.max(0, gameState.runTimeLimit - gameState.timePlayed) : gameState.timePlayed;
    const mins = Math.floor(displaySec / 60);
    const secs = (displaySec % 60).toFixed(1);
    const timePrefix = isTimed ? '⏳' : '⏱';
    const timeStr = `${timePrefix} ${mins.toString().padStart(2, '0')}:${secs.padStart(4, '0')}`;

    ctx.fillStyle = 'rgba(6, 10, 18, 0.72)';
    ctx.fillRect(rPadX, 8, timeBoxW, 28);
    ctx.strokeStyle = sideBorder;
    ctx.strokeRect(rPadX, 8, timeBoxW, 28);
    ctx.font = 'bold 15px "VT323", monospace';
    ctx.fillStyle = (isTimed && displaySec <= 30) ? '#f59e0b' : sideAccent;
    ctx.fillText(timeStr, rPadX + 7, 26);

    const isDevMode = !!window.DEV_MODE;
    const walletBal = (typeof donationManager !== 'undefined' && donationManager) ? donationManager.totalEarned : 0;
    const balStr = isDevMode ? '💵 ∞ [DEV]' : `💵 $${walletBal.toFixed(2)}`;
    ctx.fillStyle = 'rgba(6, 10, 18, 0.72)';
    ctx.fillRect(balBoxX, 8, balBoxW, 28);
    ctx.strokeStyle = isDevMode ? '#a855f7' : sideBorder;
    ctx.strokeRect(balBoxX, 8, balBoxW, 28);
    ctx.fillStyle = isDevMode ? '#e879f9' : (walletBal < 1 ? '#ef4444' : '#4ade80');
    ctx.textAlign = 'right';
    ctx.fillText(balStr, balBoxX + balBoxW - 7, 26);
    ctx.textAlign = 'left';

    // Row 2 Left Stack (x = 994, w = 142): Sanity Meter + Score Box
    const colLW = 142;
    const sanY = 42, sanH = 54;
    const sanPct = Math.max(0, Math.min(1, gameState.sanity / 100));
    const hasSanShield = (typeof storeManager !== 'undefined' && storeManager && storeManager.sanityShieldTimer > 0);
    ctx.fillStyle = 'rgba(6, 10, 18, 0.72)';
    ctx.fillRect(rPadX, sanY, colLW, sanH);
    ctx.strokeStyle = sideBorder;
    ctx.strokeRect(rPadX, sanY, colLW, sanH);

    ctx.font = 'bold 13px "VT323", monospace';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`SANITY: ${Math.floor(gameState.sanity)}%${hasSanShield ? ' 🛡️' : ''}`, rPadX + 7, sanY + 20);
    const sanBarW = colLW - 14;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(rPadX + 7, sanY + 30, sanBarW, 12);
    ctx.fillStyle = hasSanShield ? '#a78bfa' : (sanPct > 0.5 ? '#10b981' : (sanPct > 0.25 ? '#f59e0b' : '#ef4444'));
    ctx.fillRect(rPadX + 7, sanY + 30, sanBarW * sanPct, 12);

    // Score Box (y = 102..196, fixed box; digits center-pulse inside without moving neighbors)
    const scrY = 102, scrH = 94;
    const scoreTrailType = (canRunSpeedrunNow && typeof innerGame !== 'undefined' && innerGame.trailType) ? innerGame.trailType : 'default';
    const speedRatio = (typeof innerGame !== 'undefined' && innerGame) ? innerGame.speedRatio : 1.0;
    const scoreRate = (canRunSpeedrunNow && typeof innerGame !== 'undefined') ? innerGame.currentScoreRate : 0;

    ctx.fillStyle = 'rgba(6, 10, 18, 0.72)';
    ctx.fillRect(rPadX, scrY, colLW, scrH);
    ctx.strokeStyle = sideBorder;
    ctx.strokeRect(rPadX, scrY, colLW, scrH);

    ctx.font = 'bold 13px "VT323", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('SCORE', rPadX + 7, scrY + 18);
    if (gameState.runMode === 'unlimited') {
      ctx.font = '11px "VT323", monospace';
      ctx.fillStyle = sideAccent;
      ctx.textAlign = 'right';
      ctx.fillText('SPLITS', rPadX + colLW - 7, scrY + 18);
      ctx.textAlign = 'left';
    }

    const scoreValStr = `${Math.floor(gameState.score)}`;
    ctx.save();
    ctx.font = 'bold 22px "VT323", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const scoreCx = rPadX + colLW * 0.5;
    const scoreCy = scrY + 49;
    if (scoreTrailType !== 'default') {
      const boost = Math.min(1.0, innerGame.buffBoost || 0.1);
      const pulseFreq = 0.008 + boost * 0.008;
      const pulseScale = 1.0 + (0.5 + 0.5 * Math.sin(now * pulseFreq)) * (0.10 + boost * 0.10);
      ctx.translate(scoreCx, scoreCy);
      ctx.scale(pulseScale, pulseScale);
      ctx.fillStyle = scoreTrailType === 'ice' ? '#7dd3fc' : '#fde047';
      ctx.shadowColor = (scoreTrailType === 'ice' || scoreTrailType === 'ice_gold')
        ? 'rgba(56, 189, 248, 0.85)'
        : 'rgba(250, 204, 21, 0.75)';
      ctx.shadowBlur = 8;
      ctx.fillText(scoreValStr, 0, 0);
    } else {
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(scoreValStr, scoreCx, scoreCy);
    }
    ctx.restore();

    ctx.font = 'bold 13px "VT323", monospace';
    ctx.fillStyle = (!canRunSpeedrunNow || speedRatio < 0.70) ? '#ef4444' : (speedRatio > 1.005 ? '#4ade80' : '#cbd5e1');
    ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(scoreRate)}/S (${Math.round(speedRatio * 100)}%)`, scoreCx, scrY + 82);
    ctx.textAlign = 'left';

    // Row 2 Most Right: JDM Analog Car Tachometer (x = 1144..1272, y = 42..196)
    const tachBoxX = rPadX + colLW + 6;
    const tachBoxW = rPadX + rInnerW - tachBoxX; // 128
    const tachY = 42, tachH = 154;
    ctx.fillStyle = 'rgba(6, 10, 18, 0.72)';
    ctx.fillRect(tachBoxX, tachY, tachBoxW, tachH);
    ctx.strokeStyle = sideBorder;
    ctx.strokeRect(tachBoxX, tachY, tachBoxW, tachH);

    // Smoothly damp needle toward live score rate (0..180 scale, keeps sweeping past 180 like JDM cars)
    if (typeof window._tachNeedleRate !== 'number') window._tachNeedleRate = scoreRate;
    const tachDt = Math.max(0.001, Math.min(0.05, (now - (window._lastTachNow || now)) / 1000));
    window._lastTachNow = now;
    window._tachNeedleRate += (scoreRate - window._tachNeedleRate) * Math.min(1, 14 * tachDt);

    const tCx = tachBoxX + tachBoxW * 0.5;
    const tCy = tachY + 77;
    const tR = 55;
    const dispRate = Math.max(0, window._tachNeedleRate);
    const startRad = Math.PI * 0.75; // 135 deg (0)
    const degPerUnit = 1.5; // 270 deg across 0..180
    const radPerUnit = (degPerUnit * Math.PI) / 180;

    // Gauge dial face
    ctx.save();
    ctx.beginPath();
    ctx.arc(tCx, tCy, tR, 0, Math.PI * 2);
    ctx.fillStyle = '#070b14';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = dispRate > 180 ? '#ef4444' : sideBorder;
    ctx.stroke();

    // Colored RPM/Speed zone arcs
    const arcR = tR - 4.5;
    ctx.lineWidth = 3.5;
    // 0..80 low zone
    ctx.beginPath();
    ctx.arc(tCx, tCy, arcR, startRad, startRad + 80 * radPerUnit);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.stroke();
    // 80..160 boost zone (themed accent)
    ctx.beginPath();
    ctx.arc(tCx, tCy, arcR, startRad + 80 * radPerUnit, startRad + 160 * radPerUnit);
    ctx.strokeStyle = sideAccent;
    ctx.stroke();
    // 160..180 JDM redline zone
    ctx.beginPath();
    ctx.arc(tCx, tCy, arcR, startRad + 160 * radPerUnit, startRad + 180 * radPerUnit);
    ctx.strokeStyle = '#ef4444';
    ctx.stroke();
    // Past 180 JDM over-rev arc (180..220)
    ctx.beginPath();
    ctx.arc(tCx, tCy, arcR, startRad + 180 * radPerUnit, startRad + 220 * radPerUnit);
    ctx.strokeStyle = dispRate > 180 ? '#fde047' : 'rgba(239, 68, 68, 0.38)';
    ctx.stroke();

    // Ticks every 10, major numbered labels every 20 (0, 20, 40 ... 180)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let v = 0; v <= 220; v += 10) {
      const ang = startRad + v * radPerUnit;
      const isMajor = (v % 20 === 0);
      const isScaleMark = (v <= 180);
      const rOuter = tR - 3;
      const rInner = isMajor ? (tR - 10) : (tR - 7);
      ctx.beginPath();
      ctx.moveTo(tCx + Math.cos(ang) * rInner, tCy + Math.sin(ang) * rInner);
      ctx.lineTo(tCx + Math.cos(ang) * rOuter, tCy + Math.sin(ang) * rOuter);
      ctx.lineWidth = isMajor ? 1.6 : 1;
      ctx.strokeStyle = v >= 160 ? '#ef4444' : (isMajor ? '#e2e8f0' : '#64748b');
      ctx.stroke();

      if (isMajor && isScaleMark) {
        const rTxt = tR - 19;
        ctx.font = 'bold 9.5px "VT323", monospace';
        ctx.fillStyle = v >= 160 ? '#fca5a5' : (v === 100 ? sideAccent : '#cbd5e1');
        ctx.fillText(String(v), tCx + Math.cos(ang) * rTxt, tCy + Math.sin(ang) * rTxt);
      }
    }

    // Bottom digital LCD readout inside dial
    ctx.font = 'bold 16px "VT323", monospace';
    ctx.fillStyle = dispRate > 180 ? '#fde047' : (!canRunSpeedrunNow || speedRatio < 0.70 ? '#ef4444' : '#f8fafc');
    ctx.fillText(String(Math.round(scoreRate)), tCx, tCy + 28);
    ctx.font = 'bold 10.5px "VT323", monospace';
    ctx.fillStyle = dispRate > 180 ? '#ef4444' : '#94a3b8';
    ctx.fillText(dispRate > 180 ? 'OVER 180!' : 'SPEED', tCx, tCy + 40);

    // Sweeping Needle (continues past 180 up to ~228 like JDM 180 km/h clusters)
    const needleVal = Math.min(228, dispRate);
    const needleAng = startRad + needleVal * radPerUnit;
    const tailAng = needleAng + Math.PI;
    ctx.beginPath();
    ctx.moveTo(tCx + Math.cos(tailAng) * 9, tCy + Math.sin(tailAng) * 9);
    ctx.lineTo(tCx + Math.cos(needleAng) * (tR - 9), tCy + Math.sin(needleAng) * (tR - 9));
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.strokeStyle = dispRate > 180 ? '#fde047' : (scoreTrailType === 'ice' ? '#38bdf8' : (scoreTrailType === 'gold' ? '#facc15' : '#ef4444'));
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = dispRate > 150 ? 8 : 3;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Metallic center hub cap
    ctx.beginPath();
    ctx.arc(tCx, tCy, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#334155';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#94a3b8';
    ctx.stroke();
    ctx.restore();

    // Header label above gauge
    ctx.font = 'bold 11px "VT323", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText('TACHOMETER', tCx, tachY + 11);
    ctx.textAlign = 'left';

    hudScoreClickRect = { x: rPadX, y: 42, w: rInnerW, h: 154 };

    // ========================================================
    // BOTTOM-RIGHT SIDEBAR CARD: CLIMATE & POWER (compact bar)
    // (Belly/Hydration rings, Quick Slots, and Control Buttons sit below in DOM)
    // ========================================================
    const botCardY = 528;
    const botCardH = 44;
    const climW = rInnerW;
    const curT = temperatureState.current;
    let tColor = '#4ade80';
    if (curT <= 22) tColor = '#38bdf8';
    else if (curT > 38) tColor = '#ef4444';
    else if (curT > 32) tColor = '#fb923c';

    const burnPerMin = (powerState.ratePerSec() * 60).toFixed(2);
    const acBadge = powerState.acOn ? `AC ${powerState.acMode}°` : 'AC OFF';
    ctx.fillStyle = 'rgba(6, 10, 18, 0.72)';
    ctx.fillRect(rPadX, botCardY, climW, botCardH);
    ctx.strokeStyle = sideBorder;
    ctx.strokeRect(rPadX, botCardY, climW, botCardH);
    ctx.fillStyle = tColor;
    ctx.fillRect(rPadX, botCardY, 3, botCardH);

    ctx.font = 'bold 11px "VT323", monospace';
    ctx.fillStyle = sideAccent;
    ctx.fillText('CLIMATE & PWR', rPadX + 10, botCardY + 13);

    ctx.font = 'bold 17px "VT323", monospace';
    ctx.fillStyle = tColor;
    ctx.fillText(`🌡 ${curT.toFixed(1)}°C`, rPadX + 10, botCardY + 34);

    ctx.font = 'bold 14px "VT323", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(`❄ ${acBadge}`, rPadX + climW * 0.52, botCardY + 34);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`⚡ $${burnPerMin}/M`, rPadX + climW - 10, botCardY + 34);
    ctx.textAlign = 'left';

    if (typeof cat !== 'undefined' && cat && cat.state === 'ON_KEYBOARD' &&
        !window.petCatHintShown && typeof donationManager !== 'undefined' && donationManager) {
      window.petCatHintShown = true;
      donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">🐱 Keep swiping mouse over the cat to pet it!</span>', 'neutral');
    }
}

function loop(now) {
  const dt = Math.max(0, Math.min(0.05, (now - lastTime) / 1000));
  lastTime = now;
  if (gameState.isPaused) {
    requestAnimationFrame(loop);
    return;
  }

  // Update and render are fault-isolated: a throw in one subsystem must not
  // silently stop the other, and never leave the canvas mid-draw.
  try {
    updateFrame(dt);
  } catch (updateErr) {
    reportFrameFault('update', updateErr);
  }

  try {
    resetCanvasState();
    renderFrame(now);
  } catch (renderErr) {
    resetCanvasState();
    reportFrameFault('render', renderErr);
    drawFrameFaultBanner();
  }

  requestAnimationFrame(loop);
}

(function prewarmCanvasGlyphs() {
  try {
    const c = document.createElement('canvas');
    c.width = 24;
    c.height = 24;
    const g = c.getContext('2d');
    if (g) {
      g.font = 'bold 12px "VT323", monospace';
      g.fillText('👀🍫😋🎵😡📱❄🔥⏳⏱', 0, 14);
      g.font = 'bold 12px "VT323", monospace';
      g.fillText('♪♫🎮🔋', 0, 14);
    }
  } catch (e) {}
})();

const splashEl = document.getElementById('studio-splash');
if (splashEl) {
  gameState.isPaused = true;
  gameContainer.inert = true;
  setTimeout(() => {
    isSplashActive = false;
    splashEl.remove();
    showStartMenu();
  }, 2500);
} else {
  isSplashActive = false;
  showStartMenu();
}
requestAnimationFrame(loop);
