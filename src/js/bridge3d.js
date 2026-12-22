(function (global) {
  let adapter = null;
  let peeBreakActive = false;
  let savedPeeWorldPos = null;
  const hazardVisuals = new Map();
  const sourcePlayer = {
    x: 0,
    y: 0,
    radius: 30,
    maxCordDist: 235,
    isMoving: false,
    setWalkTarget() {}
  };

  function requireAdapter() {
    if (!adapter) throw new Error('bridge3d must be attached to the 3D scene before use.');
    return adapter;
  }

  function worldToRoom(x, z) {
    return {
      x: ROOM.x + ((x + 5.72) / 9.94) * ROOM.w,
      y: ROOM.y + ((z + 4.12) / 7.04) * ROOM.h
    };
  }

  function roomToWorld(x, y) {
    return {
      x: ((x - ROOM.x) / ROOM.w) * 9.94 - 5.72,
      z: ((y - ROOM.y) / ROOM.h) * 7.04 - 4.12
    };
  }

  function syncSourcePlayer() {
    const { player } = requireAdapter();
    const point = worldToRoom(player.x, player.z);
    sourcePlayer.x = point.x;
    sourcePlayer.y = point.y;
    sourcePlayer.isMoving = !adapter.game.seated;
  }

  function sync3dToSource() {
    const { game } = requireAdapter();
    gameState.isPaused = game.paused || !game.started;
    gameState.isGameOver = game.over;
    gameState.sanity = game.sanity;
    gameState.score = game.score;
    gameState.timePlayed = game.time;
    gameState.setRunMode(game.mode === '5min' ? '5m' : 'unlimited');
    gameState.isSittingAtDesk = isPlayerInDeskZone();
    monitorState.isFallen = game.monFallen;
    multiplugState.mainMonitorPlugged = game.plugs.mainMon;
    multiplugState.streamMonitorPlugged = game.plugs.chatMon;
    multiplugState.pcPowerPlugged = game.plugs.pc;
    pcHeatState.heatLevel = Math.max(0, Math.min(1, game.pcHeat));
    windowState.isRightHalfOpen = game.winOpen;
    powerState.acOn = game.acOn;
    powerState.acMode = game.acMode || 25;
    powerState.pcOn = game.pcOn;
    powerState.lightOn = game.lightOn;
    powerState.totalMoney = game.bal;
    temperatureState.current = game.roomTemp;
    if (global.donationManager) global.donationManager.totalEarned = game.bal;
    syncSourcePlayer();
  }

  function syncSourceTo3d() {
    const { game } = requireAdapter();
    game.sanity = Math.max(0, Math.min(100, gameState.sanity));
    game.score = gameState.score;
    game.lives = global.innerGame ? innerGame.lives : game.lives;
    game.speedPct = global.innerGame ? innerGame.speedRatio * 100 : game.speedPct;
    game.bal = Math.max(0, powerState.totalMoney);
    game.acOn = powerState.acOn;
    game.acMode = powerState.acMode;
    game.lightOn = powerState.lightOn;
    game.pcOn = powerState.pcOn && multiplugState.pcPowerPlugged && multiplugState.wallPlugged;
    game.pcHeat = Math.max(0, Math.min(1, pcHeatState.heatLevel));
    game.monFallen = monitorState.isFallen;
    game.plugs.mainMon = multiplugState.mainMonitorPlugged;
    game.plugs.chatMon = multiplugState.streamMonitorPlugged;
    game.plugs.pc = multiplugState.pcPowerPlugged;
    game.roomTemp = temperatureState.current;
    game.winOpen = windowState.isRightHalfOpen;
    game.winOpenProg = windowState.openProgress;
    game.weather.active = weatherState.eventActive === 'STRONG_WIND' ? 'WIND'
      : weatherState.eventActive === 'HEAVY_RAIN' ? 'RAIN'
      : weatherState.eventActive === 'THUNDER_WIND' ? 'THUNDER' : null;
    game.weather.timer = weatherState.eventTimer || weatherState.cloudTimer || weatherState.windSlowdownTimer;
    game.weather.windAmt = weatherState.curtainBlowAmount;
    game.weather.rainPuddle = weatherState.rainPuddleProgress;
    game.weather.lightning = weatherState.lightningFlash * 18;
    if (global.donationManager) global.donationManager.totalEarned = game.bal;
    if (adapter.syncActorState) adapter.syncActorState();
    if (adapter.syncVisualState) adapter.syncVisualState();
  }

  function setRectPos(key, x0, z0, x1, z1) {
    if (!global.POS || !POS[key]) return;
    const p0 = worldToRoom(x0, z0);
    const p1 = worldToRoom(x1, z1);
    POS[key].x = p0.x;
    POS[key].y = p0.y;
    POS[key].w = Math.max(8, p1.x - p0.x);
    POS[key].h = Math.max(8, p1.y - p0.y);
  }

  function setPointPos(key, x, z) {
    if (!global.POS || !POS[key]) return;
    const pt = worldToRoom(x, z);
    POS[key].x = pt.x;
    POS[key].y = pt.y;
  }

  function setNavigation() {
    if (!global.NAV) return;
    const points = {
      door: [3.55, 1.35],
      aisleDoor: [2.85, 0.25],
      aisleDesk: [1.10, 0.20],
      deskFront: [0.85, -1.45],
      chair: [1.48, -1.22],
      casingSide: [3.05, -1.45],
      bedSide: [-2.85, 0.15],
      bedClear: [-2.85, 0.72],
      leftWall: [-4.95, 0.72],
      multiplug: [-0.88, -3.02],
      windowFront: [-1.24, -3.20]
    };
    for (const [key, [x, z]] of Object.entries(points)) {
      const point = worldToRoom(x, z);
      NAV[key] = point;
    }
    NAV.laneY = worldToRoom(0, 0.15).y;
    NAV.couchLaneY = worldToRoom(-3.28, -1.10).y;

    // Align 2D POS anchors to the actual 3D room layout so cat, sister, and GF navigate accurately in 3D
    setRectPos('window', -3.00, -4.96, -0.30, -4.00);
    setRectPos('bed', -5.50, -3.90, -3.92, -1.10);
    setRectPos('desk', -0.60, -3.83, 3.86, -2.01);
    setRectPos('monitorMain', 0.73, -3.45, 2.31, -3.10);
    setRectPos('monitorChat', -0.82, -3.35, 0.38, -3.00);
    setRectPos('pcCase', 2.54, -2.95, 3.78, -2.23);
    setRectPos('keyboard', 0.17, -2.63, 1.03, -2.29);
    setRectPos('mouse', 1.29, -2.57, 1.43, -2.35);
    setRectPos('phone', 1.57, -2.63, 1.75, -2.29);
    setRectPos('acRemote', 1.87, -2.61, 2.01, -2.31);
    setRectPos('surgeOutlet', -1.02, -3.56, -0.74, -3.00);
    setRectPos('door', 3.55, 0.71, 4.08, 1.99);
    setRectPos('catCouch', -3.68, -1.50, -2.88, -0.70);
    setPointPos('catPillow', -4.71, -3.46);
    setPointPos('catWindow', -1.24, -4.46);
    setPointPos('catStareDesk', -0.18, -2.36);
    setPointPos('chair', 1.48, -1.22);
    if (global.POS && POS.chair) POS.chair.r = 38;
  }

  function syncHazards() {
    if (!global.hazards || !adapter) return;
    const current = new Set(hazards.items);
    for (const [item, visual] of hazardVisuals) {
      if (!current.has(item)) {
        adapter.removeHazard(visual);
        hazardVisuals.delete(item);
      }
    }
    for (const item of hazards.items) {
      let visual = hazardVisuals.get(item);
      if (!visual) {
        visual = adapter.createHazard(item);
        hazardVisuals.set(item, visual);
      }
      const point = roomToWorld(item.x, item.y);
      adapter.moveHazard(visual, point, item.kind);
    }
  }

  function reset() {
    const { game } = requireAdapter();
    if (global.gf && typeof gf.reset === 'function') gf.reset();
    if (global.cat && typeof cat.reset === 'function') {
      cat.reset();
      cat.facing = 1;
    }
    if (global.sister && typeof sister.reset === 'function') {
      sister.reset();
      const sDoor = NAV.door || worldToRoom(3.55, 1.35);
      sister.x = sDoor.x;
      sister.y = sDoor.y;
    }
    if (global.storeManager && typeof storeManager.reset === 'function') storeManager.reset();
    Object.assign(windowState, { isRightHalfOpen: false, openProgress: 0 });
    Object.assign(powerState, {
      acOn: true, acMode: 25, pcOn: true, lightOn: true,
      elapsedElectricSeconds: 0, totalMoney: game.bal
    });
    Object.assign(temperatureState, { current: 25, target: 25, heatDamageTimer: 0 });
    Object.assign(weatherState, {
      windowOpenTimer: 0, eventActive: null, eventPhase: null, eventTimer: 0,
      eventCycleCount: 0, windCooldownTimer: 0, windSlowdownTimer: 0,
      curtainBlowAmount: 0, rainPuddleProgress: 0, isPuddleSpreading: false,
      lightningFlash: 0, thunderBoomTimer: 0, thunderShake: 0,
      isRaining: false, cloudCover: 0, cloudTimer: 0
    });
    monitorState.isFallen = false;
    multiplugState.restoreAll();
    game.pcOn = true;
    game.plugs.mainMon = true;
    game.plugs.chatMon = true;
    game.plugs.pc = true;
    pcHeatState.heatLevel = 0;
    if (global.peripherals) {
      peripherals.holdingGamepad = true;
      peripherals.wiredControllerSnapped = false;
      peripherals.wiredControllerOnTable = false;
      peripherals.wiredPullCount = 0;
      peripherals.wiredPullLatched = false;
      peripherals.spareControllerActive = false;
      peripherals.cords.keyboard.port = 0;
      peripherals.cords.mouse.port = 1;
      peripherals.cords.spareGamepad.port = null;
      peripherals.cords.gamepad.port = 3;
    }
    peeBreakActive = false;
    savedPeeWorldPos = null;
    if (global.hazards) hazards.items.length = 0;
    for (const visual of hazardVisuals.values()) adapter.removeHazard(visual);
    hazardVisuals.clear();
    setNavigation();
    if (adapter.syncActorState) adapter.syncActorState();
    if (adapter.syncStoreState) adapter.syncStoreState();
    sync3dToSource();
    syncSourceTo3d();
  }

  function updateWorld(dt) {
    sync3dToSource();
    updateEnvironment(dt);
    syncSourceTo3d();
  }

  function updateActors(dt) {
    syncSourcePlayer();
    if (global.gf) gf.update(dt);
    if (global.sister) sister.update(dt, gameState);
    if (global.cat) cat.update(dt, sourcePlayer, innerGame, donationManager);
    if (adapter.syncActorState) adapter.syncActorState();
    syncHazards();
    syncSourceTo3d();
  }

  function updateStore(dt) {
    if (!global.storeManager) return;
    if (!peeBreakActive && storeManager.peeTimer > 0) {
      savedPeeWorldPos = {
        x: adapter.player.x,
        z: adapter.player.z,
        yaw: adapter.player.yaw,
        pitch: adapter.player.pitch,
        seated: adapter.game.seated
      };
      adapter.player.x = 3.35;
      adapter.player.z = 1.35;
      adapter.player.y = 0;
      adapter.player.yaw = -Math.PI * 0.5;
      adapter.player.pitch = -0.05;
      adapter.game.seated = false;
      peeBreakActive = true;
    }
    syncSourcePlayer();
    storeManager.update(dt);
    if (global.donationManager) {
      adapter.game.bal = Math.max(0, donationManager.totalEarned);
    }
    const peeing = storeManager.peeTimer > 0;
    if (peeing) {
      adapter.player.x = 3.35;
      adapter.player.z = 1.35;
      adapter.player.y = 0;
      adapter.game.seated = false;
      peeBreakActive = true;
    } else if (peeBreakActive) {
      if (savedPeeWorldPos) {
        adapter.player.x = savedPeeWorldPos.x;
        adapter.player.z = savedPeeWorldPos.z;
        adapter.player.yaw = savedPeeWorldPos.yaw;
        adapter.player.pitch = savedPeeWorldPos.pitch;
        adapter.game.seated = !!savedPeeWorldPos.seated;
      } else {
        const point = roomToWorld(sourcePlayer.x, sourcePlayer.y);
        adapter.player.x = point.x;
        adapter.player.z = point.z;
        adapter.game.seated = Math.abs(point.x - 1.48) <= 0.8 && Math.abs(point.z + 1.45) <= 1.0;
      }
      adapter.player.y = 0;
      savedPeeWorldPos = null;
      peeBreakActive = false;
    }
    syncSourceTo3d();
    syncHazards();
    if (adapter.syncStoreState) adapter.syncStoreState();
  }

  function isControllerActive() {
    return !!(global.peripherals && peripherals.isGamepadActive());
  }

  function isPlayerInDeskZone() {
    if (!adapter) return false;
    const { player, game } = adapter;
    if (global.peripherals && peripherals.isWirelessDeskZoneActive()) {
      return player.x >= -0.75 && player.x <= 4.35 && player.z >= -2.20 && player.z <= -0.35;
    }
    if (game.seated) return true;
    const distToChair = Math.hypot(player.x - 1.48, player.z + 1.22);
    return distToChair <= 1.15;
  }

  function canRunBallRunner() {
    const keyboardFallback = !!(global.peripherals && peripherals.wiredControllerSnapped &&
      peripherals.keyboardPlugged);
    return isPlayerInDeskZone() && (isControllerActive() || keyboardFallback) &&
      adapter.game.pcOn && adapter.game.plugs.mainMon && !adapter.game.monFallen;
  }

  global.player = sourcePlayer;
  if (typeof HazardManager === 'function') global.hazards = new HazardManager();
  setNavigation();
  if (typeof LilSister === 'function') global.sister = new LilSister();
  global.bridge3d = {
    attach(nextAdapter) {
      if (!nextAdapter || !nextAdapter.game || !nextAdapter.player ||
          typeof nextAdapter.createHazard !== 'function' ||
          typeof nextAdapter.moveHazard !== 'function' ||
          typeof nextAdapter.removeHazard !== 'function') {
        throw new TypeError('bridge3d.attach requires game, player, and hazard mesh adapters.');
      }
      adapter = nextAdapter;
      setNavigation();
      sync3dToSource();
      syncSourceTo3d();
    },
    reset,
    sync3dToSource,
    syncSourceTo3d,
    updateWorld,
    updateActors,
    updateStore,
    syncHazards,
    isControllerActive,
    isPlayerInDeskZone,
    canRunBallRunner,
    worldToRoom,
    roomToWorld
  };
})(window);
