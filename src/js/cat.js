// ========================================================
// ORANGE CAT ENTITY & MECHANICS
// ========================================================

class OrangeCat {
  constructor() {
    this.state = 'SLEEPING'; // SLEEPING, PATHING, STARING, ON_KEYBOARD, ON_CASING, MONITOR_ATTACK
    this.spotIndex = Math.floor(Math.random() * 3); // 0: Couch, 1: Pillow, 2: Window

    // Coordinates and geometry
    const initSpot = this.getSpotCoords(this.spotIndex);
    this.x = initSpot.x;
    this.y = initSpot.y;

    // Body dimensions (stylized orange loaf) — rescaled by refreshLayout()
    this.bodyW = 15;
    this.bodyH = 10;
    this.headR = 8;
    this.jumpArcH = 36;
    this.angle = 0;
    this.facing = (this.spotIndex === 2) ? -1 : 1; // 1: faces right, -1: faces left

    // Pathing & Jump Wobble Physics
    this.waypoints = [];
    this.wpIndex = 0;
    this.routeSpec = null; // Which generator built the live route, so a resize can rebuild it
    this.pathNextState = 'SLEEPING';
    this.pathOptions = {};
    this.isJumping = false;
    this.jumpStartX = this.x;
    this.jumpStartY = this.y;
    this.jumpTargetX = this.x;
    this.jumpTargetY = this.y;
    this.jumpSpeed = 160;
    this.jumpDuration = 0.5;
    this.jumpTimer = 0;
    this.jumpArc = 0;
    this.wobbleTimer = 0; // Squish-stretch wobble upon landing

    // Animation & Timers
    this.tailTimer = 0;
    this.napTimer = 16.0 + Math.random() * 12.0; // 16-28s until next wake up
    this.stareTimer = 0;
    this.keyTapTimer = 0;
    this.purrTimer = 0;
    this.talkBubble = '';
    this.talkTimer = 0;
    this.casingBoops = 0; // Requires 5 boops on casing
    this.isPanic = false; // Spiky hair terrified panic mode from storm thunder
    this.panicRecoveryTimer = 0;

    // Visual sleep Z particles
    this.zParticles = [];

    // Storm soak: the wet-dog shake on the desk and the water it flings off
    this.isWet = false;
    this.shakeTimer = 0;
    this.shakeDuration = 1.4;
    this.droplets = [];

    // Keyboard petting & bite state
    this.petDuration = 0;
    this.petActiveTimer = 0;
    this.petSanityAcc = 0;
    this.petSoundTimer = 0;

    // Window drone scare & Chad Cat Kick state
    this.windowScareCount = 0;
    this.windowAvoidTimer = 0;
    this.isChad = false;
    this.wearingShades = false;
    this.shadesDrop = 1;
    this.chadKickTimer = 0;
    this.chadKickDur = 1.9;
    this.chadOrigin = null;
    this.chadTarget = null;
    this.chadKicked = false;
    this.chadSmugTimer = 0;
    this.chadSpinAngle = 0;
  }

  reset() {
    this.state = 'SLEEPING';
    this.spotIndex = Math.floor(Math.random() * 3);
    this.angle = 0;
    this.facing = (this.spotIndex === 2) ? -1 : 1;
    this.waypoints = [];
    this.wpIndex = 0;
    this.routeSpec = null;
    this.pathNextState = 'SLEEPING';
    this.pathOptions = {};
    this.isJumping = false;
    this.jumpTimer = 0;
    this.jumpArc = 0;
    this.wobbleTimer = 0;
    this.tailTimer = 0;
    this.napTimer = 16.0 + Math.random() * 12.0;
    this.stareTimer = 0;
    this.keyTapTimer = 0;
    this.purrTimer = 0;
    this.talkBubble = '';
    this.talkTimer = 0;
    this.casingBoops = 0;
    this.isPanic = false;
    this.panicRecoveryTimer = 0;
    this.zParticles = [];
    this.isWet = false;
    this.shakeTimer = 0;
    this.droplets = [];
    this.petDuration = 0;
    this.petActiveTimer = 0;
    this.petSanityAcc = 0;
    this.petSoundTimer = 0;
    this.windowScareCount = 0;
    this.windowAvoidTimer = 0;
    this.isChad = false;
    this.wearingShades = false;
    this.shadesDrop = 1;
    this.chadKickTimer = 0;
    this.chadOrigin = null;
    this.chadTarget = null;
    this.chadKicked = false;
    this.chadSmugTimer = 0;
    this.chadSpinAngle = 0;
    this.refreshLayout();
  }

  // Rain blowing through an open window makes the sill a miserable nap spot, so the cat
  // picks one of the two dry spots until the storm passes.
  isWindowMiserable() {
    if (this.windowAvoidTimer > 0) return true;
    return typeof weatherState !== 'undefined' && weatherState &&
      weatherState.isRaining && windowState.openProgress > 0.35;
  }

  // Storm triggers (thunder panic, rain soak) only land on a cat that is actually parked on
  // the windowsill - passing near it or napping elsewhere keeps it unbothered.
  isOnWindowSill() {
    return this.spotIndex === 2 && this.state === 'SLEEPING';
  }

  // Get coordinates for 1 of the 3 resting spots
  getSpotCoords(idx) {
    if (idx === 0) {
      // 1. In its own cat couch near the bottom of the bed
      return {
        x: (POS.catCouch ? POS.catCouch.x + POS.catCouch.w / 2 : 355),
        y: (POS.catCouch ? POS.catCouch.y + POS.catCouch.h / 2 : 424)
      };
    } else if (idx === 1) {
      // 2. On the pillow of the bed
      return {
        x: (POS.catPillow ? POS.catPillow.x : 335),
        y: (POS.catPillow ? POS.catPillow.y : 190)
      };
    } else {
      // 3. On the right side of the windowsill
      return {
        x: (POS.catWindow ? POS.catWindow.x : 640),
        y: (POS.catWindow ? POS.catWindow.y : 140)
      };
    }
  }

  // Waypoint & Jump Path Runner
  startPath(waypoints, nextState, options = {}) {
    this.state = 'PATHING';
    this.waypoints = waypoints;
    this.wpIndex = 0;
    this.pathNextState = nextState;
    this.pathOptions = options;
    this.initNextWaypoint();
  }

  initNextWaypoint() {
    if (this.wpIndex >= this.waypoints.length) {
      this.state = this.pathNextState;
      this.isJumping = false;
      this.jumpArc = 0;
      if (this.pathOptions.onComplete) {
        this.pathOptions.onComplete();
      }
      return;
    }

    const wp = this.waypoints[this.wpIndex];
    this.isJumping = !!wp.isJump;
    this.jumpStartX = this.x;
    this.jumpStartY = this.y;
    this.jumpTargetX = wp.x;
    this.jumpTargetY = wp.y;
    // Speeds in waypoints are design-space px/s; scale so crossing the room takes the
    // same wall-clock time at every resolution.
    this.jumpSpeed = (wp.speed || (this.isJumping ? 180 : 115)) * LAYOUT.s;

    // Flip to face the side it is going (left = -1, right = 1)
    const dx = this.jumpTargetX - this.jumpStartX;
    if (Math.abs(dx) > 0.5) {
      this.facing = (dx > 0) ? 1 : -1;
    }

    const dist = Math.hypot(this.jumpTargetX - this.jumpStartX, this.jumpTargetY - this.jumpStartY);
    this.jumpDuration = Math.max(0.22, dist / this.jumpSpeed);
    this.jumpTimer = 0;
    this.jumpArc = 0;
    this.angle = Math.atan2(this.jumpTargetY - this.jumpStartY, this.jumpTargetX - this.jumpStartX);
  }

  // Wake up: Floor pathing, 30% chance goes to Multiplug, 70% goes to desk
  wakeUp() {
    // User: "going near the plug is 30% vs going to the desk."
    const roll = Math.random() * 100;
    if (roll < 30) {
      this.goToMultiplug();
    } else {
      this.goToDesk();
    }
  }

  // Walking leg helper: zero-length legs happen when the lanes collapse into each
  // other at small resolutions, and each one would burn a 0.22s minimum hop.
  pushWalk(list, x, y, speed) {
    const last = list.length > 0 ? list[list.length - 1] : { x: this.x, y: this.y };
    if (Math.hypot(x - last.x, y - last.y) < 3) return;
    list.push({ x: x, y: y, isJump: false, speed: speed });
  }

  // Go to Multiplug surge protector on floor: plays & taps cords for 10 sec
  goToMultiplug() {
    this.routeSpec = { gen: 'goToMultiplug', args: [] };
    const lane = NAV.laneY;
    const multiX = NAV.multiplug.x;
    const multiY = NAV.multiplug.y;
    const waypoints = [];

    if (this.spotIndex === 2) {
      // From windowsill: jump straight down onto the floor approach spot, then walk to multiplug
      const winApproach = (typeof NAV !== 'undefined' && NAV.windowFront) ? NAV.windowFront : null;
      const floorWinX = winApproach ? winApproach.x : (POS.catWindow ? POS.catWindow.x : POS.window.x + POS.window.w - 32);
      const floorWinY = winApproach ? winApproach.y : lane;
      waypoints.push({ x: floorWinX, y: floorWinY, isJump: true, speed: 200 });
      this.pushWalk(waypoints, multiX, multiY, 120);
    } else if (this.spotIndex === 1) {
      // From bed pillow: jump down past the bed edge so the route never crosses the bed
      waypoints.push({ x: NAV.bedSide.x, y: NAV.bedSide.y, isJump: true, speed: 190 });
      this.pushWalk(waypoints, multiX, multiY, 120);
    } else {
      const tol = Math.max(4, Math.round(8 * LAYOUT.s));
      if (this.y > lane + tol) {
        // From couch under the bed: slide out, then follow the lane right
        this.pushWalk(waypoints, NAV.bedClear.x, NAV.bedClear.y, 125);
      }
      this.pushWalk(waypoints, NAV.bedSide.x, lane, 125);
      this.pushWalk(waypoints, multiX, multiY, 120);
    }

    this.talkBubble = 'Ooh wires! 🐾';
    this.talkTimer = 2.0;
    this.startPath(waypoints, 'PLAYING_MULTIPLUG', {
      onComplete: () => {
        this.multiplugPlayTimer = 10.0; // User: "it plays for 10 sec"
        this.pawTapTimer = 0.0;
        this.facing = -1; // Face toward multiplug on left
        this.talkBubble = '🐾 *bat bat*';
        this.talkTimer = 2.5;
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: "Cat",
            text: "🐾 Cat curled up by the multiplug and started batting the cords! Shoo it (E / Click)!",
            color: "#f59e0b"
          });
        }
      }
    });
  }

  // Go to Desk: Floor pathing, jump up to empty desk space, stare at screen (no monitor overlap)
  goToDesk() {
    this.routeSpec = { gen: 'goToDesk', args: [] };
    const lane = NAV.laneY;
    // The cat hops up (and drops back down) on the desk edge line, never past it
    const deskEdgeX = POS.catStareDesk ? POS.catStareDesk.x : POS.desk.x + 55;
    const stareX = deskEdgeX;
    const stareY = POS.catStareDesk ? POS.catStareDesk.y : POS.desk.y + 82;

    const waypoints = [];

    if (this.spotIndex === 2) {
      // Waking up from windowsill: jump DOWN to the floor in front of the window, then walk to the lane
      const winApproach = (typeof NAV !== 'undefined' && NAV.windowFront) ? NAV.windowFront : null;
      const floorWinX = winApproach ? winApproach.x : (POS.catWindow ? POS.catWindow.x : POS.window.x + POS.window.w - 32);
      const floorWinY = winApproach ? winApproach.y : lane;
      waypoints.push({ x: floorWinX, y: floorWinY, isJump: true, speed: 200 });
      if (winApproach) this.pushWalk(waypoints, floorWinX, lane, 130);
    } else if (this.spotIndex === 1) {
      // Waking up from bed pillow: jump DOWN clear of the bed's far edge
      waypoints.push({ x: NAV.bedSide.x, y: NAV.bedSide.y, isJump: true, speed: 190 });
    } else {
      const tol = Math.max(4, Math.round(8 * LAYOUT.s));
      if (this.y > lane + tol) {
        // Waking up from pet couch under bed: leave the under-bed corridor first
        this.pushWalk(waypoints, NAV.bedClear.x, NAV.bedClear.y, 125);
      } else {
        this.pushWalk(waypoints, NAV.bedSide.x, lane, 125);
      }
    }

    // Walk the lane up to the front of the desk, then jump UP onto the empty desk space
    this.pushWalk(waypoints, deskEdgeX, lane, 125);
    waypoints.push({ x: stareX, y: stareY, isJump: true, speed: 190 });

    this.talkBubble = 'Meow?';
    this.talkTimer = 1.8;
    this.startPath(waypoints, 'STARING', {
      onComplete: () => {
        this.stareTimer = 4.5; // Stares at screen for 4.5 seconds
        this.angle = -Math.PI / 2; // Facing upward towards monitors
        this.talkBubble = '👀 *stares*';
        this.talkTimer = 2.5;
      }
    });
  }

  // Return to one of the 3 sleeping spots via floor navigation
  returnToSleep(spotIdx = null, speedMult = 1.0, sleepDuration = null) {
    this.petDuration = 0;
    this.petActiveTimer = 0;
    this.petSanityAcc = 0;
    this.petSoundTimer = 0;
    const prevSpot = this.spotIndex;
    if (spotIdx === null) {
      const drySpots = this.isWindowMiserable() ? [0, 1] : [0, 1, 2];
      this.spotIndex = drySpots[Math.floor(Math.random() * drySpots.length)];
    } else {
      this.spotIndex = spotIdx;
    }
    this.routeSpec = { gen: 'returnToSleep', args: [this.spotIndex, speedMult, sleepDuration] };

    const lane = NAV.laneY;
    const deskEdgeX = POS.catStareDesk ? POS.catStareDesk.x : POS.desk.x + 55;
    const dest = this.getSpotCoords(this.spotIndex);
    const waypoints = [];

    // The couch sits below the bed in its own corridor in 2D, or beside the bed's bottom-right in 3D.
    const tol = Math.max(4, Math.round(8 * LAYOUT.s));
    const inCorridor = this.y > lane + tol;
    const upOnFurniture = this.y < lane - tol;
    const winApproach = (typeof NAV !== 'undefined' && NAV.windowFront) ? NAV.windowFront : null;
    const winRightX = POS.window ? POS.window.x + POS.window.w : deskEdgeX - 10;
    const bedRightX = POS.bed ? POS.bed.x + POS.bed.w : NAV.bedSide.x - 10;
    const onDeskZone = upOnFurniture && this.x >= (POS.desk ? POS.desk.x - tol : deskEdgeX - tol);
    const onWindowZone = upOnFurniture && !onDeskZone && this.x > bedRightX && this.x <= winRightX + tol &&
      (prevSpot === 2 || (POS.window && this.y <= POS.window.y + POS.window.h + tol));
    const onBedZone = upOnFurniture && !onDeskZone && !onWindowZone && this.x <= bedRightX + tol;

    if (inCorridor && this.spotIndex !== 0) {
      this.pushWalk(waypoints, NAV.bedClear.x, NAV.bedClear.y, 130 * speedMult);
      this.pushWalk(waypoints, NAV.bedSide.x, lane, 130 * speedMult);
    } else if (onWindowZone) {
      const floorWinX = winApproach ? winApproach.x : (POS.catWindow ? POS.catWindow.x : POS.window.x + POS.window.w - 32);
      const floorWinY = winApproach ? winApproach.y : lane;
      waypoints.push({ x: floorWinX, y: floorWinY, isJump: true, speed: 195 * speedMult });
      if (winApproach) this.pushWalk(waypoints, floorWinX, lane, 130 * speedMult);
    } else if (onBedZone) {
      waypoints.push({ x: NAV.bedSide.x, y: NAV.bedSide.y, isJump: true, speed: 190 * speedMult });
    } else if (onDeskZone) {
      waypoints.push({ x: deskEdgeX, y: lane, isJump: true, speed: 190 * speedMult });
    } else if (upOnFurniture && this.spotIndex !== 0) {
      this.pushWalk(waypoints, NAV.bedSide.x, lane, 130 * speedMult);
    }

    if (this.spotIndex === 2) {
      // Walk onto the floor right in front of the bay window, then jump onto the window mat to sleep
      const floorWinX = winApproach ? winApproach.x : (POS.catWindow ? POS.catWindow.x : POS.window.x + POS.window.w - 32);
      const floorWinY = winApproach ? winApproach.y : lane;
      this.pushWalk(waypoints, floorWinX, lane, 130 * speedMult);
      if (winApproach) this.pushWalk(waypoints, floorWinX, floorWinY, 130 * speedMult);
      waypoints.push({ x: dest.x, y: dest.y, isJump: true, speed: 195 * speedMult });
    } else if (this.spotIndex === 1) {
      // Bed pillow: pass the bed edge on the lane, then hop onto the pillow
      this.pushWalk(waypoints, NAV.bedSide.x, lane, 130 * speedMult);
      waypoints.push({ x: dest.x, y: dest.y, isJump: true, speed: 190 * speedMult });
    } else {
      if (dest.y > lane + tol) {
        // 2D pet couch in under-bed corridor
        if (!inCorridor) this.pushWalk(waypoints, NAV.bedClear.x, NAV.bedClear.y, 130 * speedMult);
        this.pushWalk(waypoints, dest.x, dest.y, 125 * speedMult);
      } else {
        // 3D pet bed near right side of bed's bottom
        this.pushWalk(waypoints, NAV.bedSide.x, lane, 130 * speedMult);
        this.pushWalk(waypoints, dest.x, dest.y, 125 * speedMult);
      }
    }

    this.startPath(waypoints, 'SLEEPING', {
      onComplete: () => {
        // User: Specific nap cooldown timers per action/boop
        this.napTimer = (sleepDuration !== null) ? sleepDuration : 20.0;
        this.angle = 0;
        this.talkBubble = '';
        this.facing = (this.spotIndex === 2) ? -1 : 1;
      }
    });
  }

  // Hop straight onto the keyboard from the desk stare spot
  goToKeyboard() {
    this.routeSpec = { gen: 'goToKeyboard', args: [] };
    const kbX = POS.keyboard ? POS.keyboard.x + POS.keyboard.w / 2 : POS.desk.x + 140;
    const kbY = POS.keyboard ? POS.keyboard.y + POS.keyboard.h / 2 : POS.desk.y + 75;
    this.startPath([{ x: kbX, y: kbY, isJump: true, speed: 170 }], 'ON_KEYBOARD', {
      onComplete: () => {
        this.keyTapTimer = 1.0;
        this.petDuration = 0;
        this.petActiveTimer = 0;
        this.petSanityAcc = 0;
        this.petSoundTimer = 0;
        this.talkBubble = 'Keyboard is warm! ⌨️';
        this.talkTimer = 2.5;
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: "Cat",
            text: peripherals.keyboardPlugged ? "Cat sat on keyboard! Random jumps triggered!" : "Cat sat on keyboard! Answer window reduced by 70%!",
            color: "#f59e0b"
          });
        }
      }
    });
  }

  // Sit on top of the sideway PC casing, resting squarely over the top exhaust roof
  goToCasing() {
    this.routeSpec = { gen: 'goToCasing', args: [] };
    const pcX = POS.pcCase ? POS.pcCase.x + POS.pcCase.w * 0.48 : POS.desk.x + POS.desk.w - 35;
    const pcY = POS.pcCase ? POS.pcCase.y - Math.max(4, Math.round(this.bodyH * 0.72)) : POS.desk.y + 2;
    this.startPath([{ x: pcX, y: pcY, isJump: true, speed: 180 }], 'ON_CASING', {
      onComplete: () => {
        this.casingBoops = 0; // Fresh 5 boops required to shoo!
        this.talkBubble = 'Purr... fans warm! 🔥';
        this.talkTimer = 2.5;
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: "Cat",
            text: "Cat blocked PC top exhaust fans! Temperature rising!",
            color: "#ef4444"
          });
        }
      }
    });
  }

  // Monitor attack: leap onto the main monitor, knock it flat, then bolt to bed
  goMonitorAttack() {
    this.routeSpec = { gen: 'goMonitorAttack', args: [] };
    const monX = POS.monitorMain.x + POS.monitorMain.w / 2;
    const monY = POS.monitorMain.y - Math.max(4, Math.round(8 * LAYOUT.s));
    this.startPath([{ x: monX, y: monY, isJump: true, speed: 220 }], 'PATHING', {
      onComplete: () => {
        monitorState.isFallen = true;
        if (typeof sfx !== 'undefined') sfx.thud();
        if (typeof donationManager !== 'undefined' && donationManager) {
          donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">⚠️ Monitor overturned! Click monitor to lift it up!</span>', 'toxic');
        }
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: "Cat",
            text: "CRASH! Cat leaped on monitor and knocked it flat! TAP MONITOR TO RESTORE!",
            color: "#ef4444"
          });
        }
        this.talkBubble = 'ZOOM! 💥';
        this.talkTimer = 1.6;
        // Immediately runs away to sleeping place (sleeps for 45 seconds)
        this.returnToSleep(null, 1.7, 45.0);
      }
    });
  }

  // Only perched states can be reached and shooed. Mid-route the cat is either on the
  // desk edge or above the monitor, so it is not shooable there.
  isShooable() {
    if (typeof gameState !== 'undefined' && gameState.isGameOver) return false;
    if (this.isPanic || this.state === 'PATHING') return false;
    return this.state === 'STARING' || this.state === 'ON_KEYBOARD' ||
      this.state === 'ON_CASING' || this.state === 'PLAYING_MULTIPLUG' ||
      (this.state === 'SLEEPING' && this.spotIndex === 2);
  }

  // Re-derive every live number after resizeGame() moved the room. Waypoints, jump
  // targets and body size are all stored in absolute pixels, so they go stale on resize.
  refreshLayout() {
    const s = LAYOUT.s;
    this.bodyW = Math.max(9, Math.round(15 * s));
    this.bodyH = Math.max(6, Math.round(10 * s));
    this.headR = Math.max(5, Math.round(8 * s));
    this.jumpArcH = Math.max(14, Math.round(36 * s));

    if (typeof NAV === 'undefined' || !NAV.laneY) return;

    if (this.state === 'PATHING') {
      if (this.routeSpec && typeof this[this.routeSpec.gen] === 'function') {
        this[this.routeSpec.gen].apply(this, this.routeSpec.args);
      }
      return;
    }

    // Resting states sit on a fixed anchor: snap onto the resized furniture.
    let anchor = null;
    if (this.state === 'SLEEPING') {
      anchor = this.getSpotCoords(this.spotIndex);
    } else if (this.state === 'STARING' || this.state === 'SHAKING') {
      anchor = POS.catStareDesk;
    } else if (this.state === 'ON_KEYBOARD' && POS.keyboard) {
      anchor = { x: POS.keyboard.x + POS.keyboard.w / 2, y: POS.keyboard.y + POS.keyboard.h / 2 };
    } else if (this.state === 'ON_CASING' && POS.pcCase) {
      anchor = { x: POS.pcCase.x + POS.pcCase.w * 0.48, y: POS.pcCase.y - Math.max(4, Math.round(this.bodyH * 0.72)) };
    } else if (this.state === 'PLAYING_MULTIPLUG') {
      anchor = { x: NAV.multiplug.x, y: NAV.multiplug.y };
    }

    if (anchor) {
      this.x = anchor.x;
      this.y = anchor.y;
      this.jumpStartX = anchor.x;
      this.jumpStartY = anchor.y;
      this.jumpTargetX = anchor.x;
      this.jumpTargetY = anchor.y;
      this.isJumping = false;
      this.jumpArc = 0;
    }
  }

  // Shoo the cat (from player proximity E / SPACE or mouse click)
  shoo(source = 'player') {
    if (this.state === 'SLEEPING' && this.spotIndex === 2) {
      if (typeof sfx !== 'undefined') sfx.catMeow();
      this.talkBubble = 'Mrow! 🐾';
      this.talkTimer = 1.5;
      this.wobbleTimer = 0.55;
      this.returnToSleep(Math.random() < 0.5 ? 0 : 1, 1.3, 20.0);
      return true;
    }

    if (this.state === 'STARING') {
      // Requirement: Shooing while staring makes the game slower for 2 sec (less score)
      if (typeof innerGame !== 'undefined' && innerGame) {
        innerGame.slowTimer = 2.0; // Slows game for 2 seconds!
      }
      if (typeof sfx !== 'undefined') sfx.catMeow();

      if (typeof chatManager !== 'undefined' && chatManager) {
        chatManager.messages.push({
          user: "Cat",
          text: "Shooed while staring! Ball slowed down for 2 sec (reduced score)!",
          color: "#f97316"
        });
      }
      this.talkBubble = 'Hiss! 💨';
      this.talkTimer = 1.6;
      this.wobbleTimer = 0.55;
      // User: "if booped before it gets bored or does anything, it comes back faster again" -> 9 seconds!
      this.returnToSleep(null, 1.4, 9.0);
      return true;
    }

    if (this.state === 'ON_CASING') {
      // Requirement: When cat sits on casing, it does NOT go away until booped 5 times!
      // Also when booped, the cat wobbles so player knows it got booped!
      this.casingBoops = (this.casingBoops || 0) + 1;
      this.wobbleTimer = 0.55; // SQUASH & STRETCH WOBBLE ON EVERY BOOP!
      if (typeof sfx !== 'undefined') sfx.catMeow();

      if (this.casingBoops < 5) {
        this.talkBubble = `*boop!* (${this.casingBoops}/5)`;
        this.talkTimer = 1.2;
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: "Cat",
            text: `Booped cat on casing (${this.casingBoops}/5)! Needs ${5 - this.casingBoops} more boops to leave!`,
            color: "#f59e0b"
          });
        }
        return true;
      } else {
        this.talkBubble = 'HISSS! 🐾';
        this.talkTimer = 1.6;
        this.casingBoops = 0;
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: "Cat",
            text: "Booped 5 times! Cat hopped off casing and went back to bed!",
            color: "#34d399"
          });
        }
        // User: "after sitting on casing, its 50 sec"
        this.returnToSleep(null, 1.4, 50.0);
        return true;
      }
    }

    if (this.state === 'ON_KEYBOARD') {
      if (typeof sfx !== 'undefined') sfx.catMeow();
      this.talkBubble = 'Mrow! 🐾';
      this.talkTimer = 1.5;
      this.wobbleTimer = 0.55;
      // User: "getting on keyboard, after booped it gets back after 35 sec"
      this.returnToSleep(null, 1.4, 35.0);
      return true;
    }

    if (this.state === 'PLAYING_MULTIPLUG') {
      if (typeof sfx !== 'undefined') sfx.catMeow();
      this.talkBubble = 'Mrow! 😾';
      this.talkTimer = 1.6;
      this.wobbleTimer = 0.55;
      if (typeof chatManager !== 'undefined' && chatManager) {
        chatManager.messages.push({
          user: "Cat",
          text: "Shooed cat away from multiplug! Cords safe!",
          color: "#34d399"
        });
      }
      this.returnToSleep(null, 1.4, 20.0);
      return true;
    }

    return false;
  }

  // Called while holding LMB and swiping across the cat when it is sitting on the keyboard
  petOnKeyboard() {
    if (this.state !== 'ON_KEYBOARD') return false;
    this.petActiveTimer = 0.28;
    if (this.petSoundTimer <= 0) {
      if (typeof sfx !== 'undefined') sfx.catPurr();
      this.petSoundTimer = 0.55;
    }
    const secs = Math.min(5, Math.floor(this.petDuration) + 1);
    this.talkBubble = `Purrr~ 💕 (${secs}/5s)`;
    this.talkTimer = 0.45;
    return true;
  }

  // Non-monitor panic sprint around the room (70% chance when scared by drone)
  panicAroundRoom(replay = false) {
    if (this.isPanic && !replay) return;
    this.routeSpec = { gen: 'panicAroundRoom', args: [true] };
    this.isPanic = true;
    this.talkBubble = '🛸💨 EEEEEK! 🙀';
    this.talkTimer = 3.0;
    this.wobbleTimer = 0.65;
    if (typeof sfx !== 'undefined') sfx.catMeow();

    const lane = NAV.laneY;
    const bedX = POS.catPillow ? POS.catPillow.x : POS.bed.x + 35;
    const bedY = POS.catPillow ? POS.catPillow.y : POS.bed.y + 24;
    const way = [
      { x: NAV.bedSide.x, y: lane, isJump: true, speed: 360 },
      { x: NAV.aisleDesk.x, y: lane, isJump: false, speed: 360 },
      { x: NAV.aisleDoor.x, y: lane, isJump: false, speed: 360 },
      { x: NAV.bedSide.x, y: lane, isJump: false, speed: 360 },
      { x: bedX, y: bedY, isJump: true, speed: 360 }
    ];

    this.startPath(way, 'SLEEPING', {
      onComplete: () => {
        this.spotIndex = 1; // Pillow
        this.isPanic = false;
        this.napTimer = 26.0;
        this.talkBubble = 'Hiding... 😿';
        this.talkTimer = 2.0;
        if (typeof chatManager !== 'undefined' && chatManager) {
          chatManager.messages.push({
            user: 'Cat',
            text: '🛸🙀 Drone scared the cat off the window! Zoomies around the room!',
            color: '#f59e0b'
          });
        }
      }
    });
  }

  // Slowly puts on sunglasses while the drone approaches the window
  startChadPrep() {
    if (this.state !== 'SLEEPING' || this.spotIndex !== 2) return false;
    this.state = 'CHAD_PREP';
    this.isChad = true;
    this.wearingShades = true;
    this.shadesDrop = 0;
    this.facing = 1;
    this.angle = 0;
    this.isPanic = false;
    this.talkBubble = '😎 ...';
    this.talkTimer = 2.0;
    return true;
  }

  // Chad Cat slo-mo leap: jumps to drone height looking at camera, kicks drone, lands back on sill
  chadKickDrone(droneX, droneY) {
    this.state = 'CHAD_KICK';
    this.isChad = true;
    this.wearingShades = true;
    this.shadesDrop = 1;
    this.isPanic = false;
    this.facing = 1; // Looking at the camera
    this.chadKickTimer = 0;
    this.chadKickDur = 1.9;
    this.chadKicked = false;
    const winSpot = this.getSpotCoords(2);
    this.chadOrigin = { x: winSpot.x, y: winSpot.y };
    this.chadTarget = { x: droneX, y: droneY };
    this.talkBubble = '😎 WATCH THIS';
    this.talkTimer = 1.4;
    if (typeof sfx !== 'undefined') sfx.catMeow();
  }

  // Called when a delivery drone arrives at the window
  onDroneApproach(isWindowOpen, droneX, droneY, forceKick = false) {
    if (this.state === 'CHAD_PREP') {
      if (isWindowOpen) {
        this.chadKickDrone(droneX, droneY);
        return 'KICKED';
      }
      this.wearingShades = false;
      this.shadesDrop = 1;
      this.returnToSleep(Math.random() < 0.5 ? 0 : 1, 1.3, 18.0);
      return 'HISSED';
    }
    if (this.state !== 'SLEEPING' || this.spotIndex !== 2) return null;

    if (!isWindowOpen) {
      if (typeof sfx !== 'undefined') sfx.catMeow();
      this.talkBubble = 'Hiss! 😾';
      this.talkTimer = 1.8;
      this.wobbleTimer = 0.45;
      this.returnToSleep(Math.random() < 0.5 ? 0 : 1, 1.3, 18.0);
      return 'HISSED';
    }

    if (forceKick || this.isChad || this.windowScareCount >= 5) {
      this.isChad = true;
      if (forceKick || Math.random() < 0.40) {
        this.chadKickDrone(droneX, droneY);
        return 'KICKED';
      }
      return 'SLEPT';
    }

    this.windowScareCount += 1;
    this.windowAvoidTimer = 60.0; // Avoids the window after being scared by the drone
    if (this.windowScareCount >= 5) {
      this.isChad = true;
    }

    if (Math.random() < 0.30) {
      this.panicFromThunder();
    } else {
      this.panicAroundRoom();
    }
    return 'SCARED';
  }

  // Thunder storm panic: terrified sprint with spiky hair across keyboard, mouse, monitor crash, and bed
  panicFromThunder(replay = false) {
    if (this.isPanic && !replay) return;
    this.routeSpec = { gen: 'panicFromThunder', args: [true] };
    this.isPanic = true;
    this.talkBubble = '⚡💥 EEEEEK! 🙀';
    this.talkTimer = 3.5;
    this.wobbleTimer = 0.65;
    if (typeof sfx !== 'undefined') sfx.catMeow();

    const keybX = POS.keyboard ? POS.keyboard.x + 10 : POS.desk.x + 40;
    const keybY = POS.keyboard ? POS.keyboard.y + 6 : POS.desk.y + 70;
    const mouseX = POS.mouse ? POS.mouse.x + 4 : POS.desk.x + 110;
    const mouseY = POS.mouse ? POS.mouse.y + 4 : POS.desk.y + 70;
    const monX = POS.monitorMain ? POS.monitorMain.x + POS.monitorMain.w / 2 : POS.desk.x + 60;
    const monY = POS.monitorMain ? POS.monitorMain.y - Math.max(4, Math.round(8 * LAYOUT.s)) : POS.desk.y - 30;
    const lane = NAV.laneY;
    const deskEdgeX = POS.catStareDesk ? POS.catStareDesk.x : POS.desk.x + 55;
    const bedX = POS.catPillow ? POS.catPillow.x : POS.bed.x + 35;
    const bedY = POS.catPillow ? POS.catPillow.y : POS.bed.y + 24;

    const panicWaypoints = [
      // 1. Jump onto keyboard in panic (causes phantom jump!)
      { x: keybX, y: keybY, isJump: true, speed: 380 },
      // 2. Trample over mouse
      { x: mouseX, y: mouseY, isJump: false, speed: 380 },
      // 3. Jump and slam into main monitor! (Overturns monitor!)
      { x: monX, y: monY, isJump: true, speed: 380 },
      // 4. Drop onto the floor lane in front of the desk edge
      { x: deskEdgeX, y: lane, isJump: true, speed: 380 },
      // 5. Sprint along the lane until past the bed, then jump onto the pillow to hide
      { x: NAV.bedSide.x, y: lane, isJump: false, speed: 380 },
      { x: bedX, y: bedY, isJump: true, speed: 380 }
    ];

    this.startPath(panicWaypoints, 'SLEEPING', {
      onWaypointComplete: (idx) => {
        if (gameState.isGameOver) return;
        if (idx === 0) {
          // Ran across keyboard: phantom jump!
          if (typeof innerGame !== 'undefined' && innerGame && peripherals.keyboardPlugged) {
            innerGame.triggerPhantomJump();
          }
        } else if (idx === 2) {
          // Crashed into monitor: knock monitor flat onto desk!
          monitorState.isFallen = true;
          if (typeof sfx !== 'undefined') sfx.thud();
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">⚠️ Monitor overturned! Click monitor to lift it up!</span>', 'toxic');
          }
          if (typeof chatManager !== 'undefined' && chatManager) {
            chatManager.messages.push({
              user: "Cat",
              text: "⚡ CRASH! Thunder terrified the cat! It ran over keyboard & knocked the monitor flat!",
              color: "#ef4444"
            });
          }
        }
      },
      onComplete: () => {
        this.state = 'SLEEPING';
        this.spotIndex = 1; // Pillow
        this.napTimer = 25.0;
        this.wobbleTimer = 0.65;
        this.talkBubble = 'shivering... 😿';
        this.talkTimer = 3.0;
        this.panicRecoveryTimer = 5.0;
      }
    });
  }

  // Storm rain soaks the cat on the sill: it bolts onto the desk and shakes itself dry.
  getWetFromRain() {
    if (this.isWet || this.isPanic) return;
    this.routeSpec = { gen: 'getWetFromRain', args: [] };
    this.isWet = true;
    this.talkBubble = '🌧️ MRAOW!';
    this.talkTimer = 2.2;
    this.wobbleTimer = 0.55;
    if (typeof sfx !== 'undefined') sfx.catMeow();
    if (typeof chatManager !== 'undefined' && chatManager) {
      chatManager.messages.push({
        user: "Cat",
        text: "🌧️ Rain soaked Ginger on the sill! It bolted to the desk to shake itself dry!",
        color: "#38bdf8"
      });
    }

    const lane = NAV.laneY;
    const winApproach = (typeof NAV !== 'undefined' && NAV.windowFront) ? NAV.windowFront : null;
    const floorWinX = winApproach ? winApproach.x : (POS.catWindow ? POS.catWindow.x : POS.window.x + POS.window.w - 32);
    const floorWinY = winApproach ? winApproach.y : lane;
    const deskEdgeX = POS.catStareDesk ? POS.catStareDesk.x : POS.desk.x + 55;
    const deskY = POS.catStareDesk ? POS.catStareDesk.y : POS.desk.y + 82;

    const wetWaypoints = [
      { x: floorWinX, y: floorWinY, isJump: true, speed: 235 }
    ];
    if (winApproach) wetWaypoints.push({ x: floorWinX, y: lane, isJump: false, speed: 155 });
    wetWaypoints.push(
      { x: deskEdgeX, y: lane, isJump: false, speed: 155 },
      { x: deskEdgeX, y: deskY, isJump: true, speed: 215 }
    );

    this.startPath(wetWaypoints, 'SHAKING', {
      onComplete: () => {
        this.shakeTimer = this.shakeDuration;
        this.angle = 0;
        this.talkBubble = '💦 *shake shake*';
        this.talkTimer = this.shakeDuration + 0.6;
      }
    });
  }

  update(dt, player, innerGame, donationManager) {
    if (window.DEV_OPTIONS && (window.DEV_OPTIONS.stopCat || window.DEV_OPTIONS.onlyRoam)) {
      this.tailTimer += dt;
      return;
    }
    if (this.windowAvoidTimer > 0) {
      this.windowAvoidTimer = Math.max(0, this.windowAvoidTimer - dt);
    }

    // Droplets across the keyboard are a distraction: -30% speed for the entire shake. Derived
    // from the live state every frame, so it can never stick if a route change moves the cat on.
    if (innerGame && innerGame.applySpeedModifier) {
      const shaking = this.state === 'SHAKING' && !gameState.isGameOver;
      innerGame.applySpeedModifier('catShake', shaking ? -30 : 0, 0);
    }

    if (this.panicRecoveryTimer > 0) {
      this.panicRecoveryTimer = Math.max(0, this.panicRecoveryTimer - dt);
      if (this.panicRecoveryTimer === 0) this.isPanic = false;
    }
    if (gameState.isGameOver) {
      // Frozen run: keep the idle animation breathing, but park the cat on the ground
      // instead of leaving it hanging mid-leap and stop every behaviour timer.
      this.tailTimer += dt;
      if (this.wobbleTimer > 0) this.wobbleTimer = Math.max(0, this.wobbleTimer - dt);
      if (this.talkTimer > 0) {
        this.talkTimer -= dt;
        if (this.talkTimer <= 0) this.talkBubble = '';
      }
      this.isJumping = false;
      this.jumpArc = 0;
      this.updateZParticles(dt);
      this.updateDroplets(dt);
      return;
    }

    this.tailTimer += dt;
    if (this.talkTimer > 0) {
      this.talkTimer -= dt;
      if (this.talkTimer <= 0) this.talkBubble = '';
    }

    // Decay squash-and-stretch wobble timer
    if (this.wobbleTimer > 0) {
      this.wobbleTimer = Math.max(0, this.wobbleTimer - dt);
    }

    switch (this.state) {
      case 'SLEEPING': {
        this.napTimer -= dt;
        // Spawn gentle Zzz particles
        if (Math.random() < dt * 1.5) {
          this.zParticles.push({
            x: this.x + (Math.random() * 10 - 5),
            y: this.y - 6,
            vy: -14,
            alpha: 1.0,
            size: 9 + Math.random() * 4
          });
        }
        if (this.napTimer <= 0) {
          this.wakeUp();
        }
        break;
      }

      case 'PATHING': {
        this.jumpTimer += dt;
        const p = Math.min(1.0, this.jumpTimer / this.jumpDuration);

        // Position interpolation
        this.x = this.jumpStartX + (this.jumpTargetX - this.jumpStartX) * p;
        this.y = this.jumpStartY + (this.jumpTargetY - this.jumpStartY) * p;

        if (this.isJumping) {
          // Parabolic jump arc: rises in mid-air and falls back down
          this.jumpArc = -Math.sin(p * Math.PI) * this.jumpArcH;
        } else {
          this.jumpArc = 0;
        }

        if (p >= 1.0) {
          this.x = this.jumpTargetX;
          this.y = this.jumpTargetY;
          this.jumpArc = 0;

          // Trigger wobble animation upon landing from a jump!
          if (this.isJumping) {
            this.wobbleTimer = 0.55;
          }

          if (this.pathOptions && this.pathOptions.onWaypointComplete) {
            this.pathOptions.onWaypointComplete(this.wpIndex);
          }

          this.wpIndex++;
          this.initNextWaypoint();
        }
        break;
      }

      case 'SHAKING': {
        // Wet-dog shake on the desk: fling droplets, then settle into a normal desk stare.
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        if (Math.random() < dt * 26) {
          this.droplets.push({
            x: this.x + (Math.random() * 12 - 6),
            y: this.y - this.bodyH - Math.random() * 4,
            vx: (Math.random() * 2 - 1) * 46 * LAYOUT.s,
            vy: -(30 + Math.random() * 45) * LAYOUT.s,
            alpha: 1.0,
            r: Math.max(1, Math.round(1.6 * LAYOUT.s))
          });
        }
        if (this.shakeTimer <= 0) {
          this.isWet = false;
          this.state = 'STARING';
          this.stareTimer = 4.5;
          this.angle = -Math.PI / 2;
          this.talkBubble = '💧👀 *stares*';
          this.talkTimer = 2.5;
        }
        break;
      }

      case 'STARING': {
        // "come jump on the desk, stare at the screen. this has no consequences."
        this.stareTimer -= dt;
        if (this.stareTimer <= 0) {
          // Probabilities after staring:
          // 60% go back to sleeping
          // 20% go directly on keyboard
          // 10% sit on casing
          // 5% monitor attack
          // 5% go back to sleeping
          const roll = Math.random() * 100;
          if (roll < 60) {
            // 60%: Return to sleeping (User: "after getting bored, it gets back after 20 sec")
            this.talkBubble = 'Bored. 💤';
            this.talkTimer = 1.8;
            this.returnToSleep(null, 1.0, 20.0);
          } else if (roll < 80) {
            // 20%: Jump directly onto Keyboard!
            this.goToKeyboard();
          } else if (roll < 90) {
            // 10%: Sit on top of PC Casing above 3 glowing fans!
            this.goToCasing();
          } else if (roll < 95) {
            // 5%: Monitor Attack! Jumps on monitor, knocks it flat, then immediately runs away
            // User: "after flipping the monitor, its 45 min" (45 seconds)
            this.goMonitorAttack();
          } else {
            // Remaining 5%: Return to sleeping (20s)
            this.returnToSleep(null, 1.0, 20.0);
          }
        }
        break;
      }

      case 'ON_KEYBOARD': {
        // Petting while sitting on keyboard: purrs & gives +2 sanity/sec up to 5s,
        // over-petting past 5s causes a bite (-5 sanity, -20% speed for 10s).
        if (this.petActiveTimer > 0) {
          this.petActiveTimer = Math.max(0, this.petActiveTimer - dt);
          this.petSoundTimer = Math.max(0, this.petSoundTimer - dt);
          this.petDuration += dt;
          this.petSanityAcc += dt;

          while (this.petSanityAcc >= 1.0 && this.petDuration <= 5.05) {
            this.petSanityAcc -= 1.0;
            gameState.sanity = Math.min(100, gameState.sanity + 2);
            if (typeof donationManager !== 'undefined' && donationManager) {
              donationManager.showToast('<span style="color:#34d399;font-weight:bold;">Purr~ +2 SANITY</span>', 'bonus');
            }
          }

          if (this.petDuration > 5.0) {
            this.petActiveTimer = 0;
            this.petDuration = 0;
            this.petSanityAcc = 0;
            gameState.sanity = Math.max(0, gameState.sanity - 5);
            if (typeof innerGame !== 'undefined' && innerGame) {
              innerGame.applySpeedModifier('catBite', -20, 10);
            }
            if (typeof sfx !== 'undefined') {
              sfx.damage();
              sfx.catMeow();
            }
            this.talkBubble = 'CHOMP! 😾💥';
            this.talkTimer = 2.0;
            this.wobbleTimer = 0.6;
            if (typeof donationManager !== 'undefined' && donationManager) {
              donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">CAT BIT YOU! -5 SANITY | -20% SPEED 10s</span>', 'toxic');
            }
            if (typeof chatManager !== 'undefined' && chatManager) {
              chatManager.messages.push({
                user: "Cat",
                text: "Over-petted Ginger! Bite! -5 Sanity & -20% Speed for 10s!",
                color: "#ef4444"
              });
            }
            if (gameState.sanity <= 0) {
              gameState.triggerGameOver("Cat bit you after over-petting (-5 Sanity)");
            } else {
              this.returnToSleep(null, 1.4, 35.0);
            }
            break;
          }
        } else if (this.petDuration > 0) {
          this.petDuration = 0;
          this.petSanityAcc = 0;
          this.petSoundTimer = 0;
          if (typeof sfx !== 'undefined') sfx.catPurr();
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast('<span style="color:#34d399;font-weight:bold;">😻 Ginger is happy and wandered off to nap!</span>', 'bonus');
          }
          if (typeof chatManager !== 'undefined' && chatManager) {
            chatManager.messages.push({
              user: 'Cat',
              text: '😻 Purr~ Ginger got petted and went away happy!',
              color: '#34d399'
            });
          }
          this.talkBubble = 'Happy purr~ 💕😺';
          this.talkTimer = 2.4;
          this.returnToSleep(null, 1.0, 25.0);
          break;
        } else if (peripherals.keyboardPlugged) {
          this.keyTapTimer -= dt;
          if (this.keyTapTimer <= 0) {
            const keyboardFallbackActive = peripherals.wiredControllerSnapped && peripherals.keyboardPlugged;
            this.keyTapTimer = keyboardFallbackActive
              ? 0.28 + Math.random() * 0.82
              : 1.2 + Math.random() * 1.4;
            if (typeof innerGame !== 'undefined' && innerGame && !monitorState.isFallen) {
              const landedObstacle = keyboardFallbackActive
                ? innerGame.triggerKeyboardInterference()
                : innerGame.triggerPhantomJump();
              if (landedObstacle) {
                // Ball landed on obstacle: - life! (take sanity penalty)
                gameState.sanity = Math.max(0, gameState.sanity - 15);
                if (typeof sfx !== 'undefined') sfx.damage();
                if (gameState.sanity <= 0) {
                  gameState.triggerGameOver("Cat jumped your ball directly onto an obstacle (-Life)");
                }
              }
            }
          }
        } else {
          // Keyboard unplugged: No phantom jumps!
          // Shortens donation answer time by 70%
          if (typeof donationManager !== 'undefined' && donationManager && donationManager.active) {
            const maxReduced = donationManager.maxDuration * 0.30;
            if (donationManager.timer > maxReduced) {
              donationManager.timer = maxReduced;
            }
          }
        }

        // Cat occasionally purrs or shifts on keyboard (paused while being petted)
        if (this.petActiveTimer <= 0) {
          this.purrTimer += dt;
          if (this.purrTimer > 15.0) {
            this.shoo();
            this.purrTimer = 0;
          }
        }
        break;
      }

      case 'CHAD_PREP': {
        // Slowly slide sunglasses down onto eyes while drone flies in
        this.shadesDrop = Math.min(1, this.shadesDrop + dt * 0.72);
        this.facing = 1;
        break;
      }

      case 'CHAD_KICK': {
        this.chadKickTimer += dt;
        const t = Math.min(1, this.chadKickTimer / this.chadKickDur);
        const orig = this.chadOrigin || this.getSpotCoords(2);
        const targ = this.chadTarget || { x: orig.x, y: orig.y - 30 };

        // Full 360° slo-mo tornado spin during the jump & karate kick
        if (t >= 0.08 && t <= 0.56) {
          this.chadSpinAngle = ((t - 0.08) / 0.48) * Math.PI * 2;
        } else {
          this.chadSpinAngle = 0;
        }

        if (t < 0.48) {
          // Slo-mo rise up to drone height while looking at camera
          const up = Math.sin((t / 0.48) * (Math.PI / 2));
          this.x = orig.x + (targ.x - orig.x) * up;
          this.y = orig.y + (targ.y - orig.y) * up;
          this.isJumping = true;
        } else {
          if (!this.chadKicked) {
            this.chadKicked = true;
            if (typeof sfx !== 'undefined') {
              sfx.thud();
              sfx.catMeow();
            }
            this.wobbleTimer = 0.65;
            this.talkBubble = 'HI-YAH! 😎💥';
            this.talkTimer = 2.0;
            if (typeof window.storeManager !== 'undefined' && window.storeManager) {
              window.storeManager.onDroneKickedByCat();
            }
          }
          // Slo-mo descent back down to window sitting position
          const dn = (t - 0.48) / 0.52;
          const ease = dn < 0.5 ? 2 * dn * dn : 1 - Math.pow(-2 * dn + 2, 2) / 2;
          this.x = targ.x + (orig.x - targ.x) * ease;
          this.y = targ.y + (orig.y - targ.y) * ease;
          this.isJumping = dn < 0.92;
        }

        if (t >= 1) {
          this.x = orig.x;
          this.y = orig.y;
          this.isJumping = false;
          this.state = 'CHAD_SMUG';
          this.chadSmugTimer = 2.4;
          this.facing = 1;
          this.talkBubble = 'Deal with it. 😎';
          this.talkTimer = 2.4;
        }
        break;
      }

      case 'CHAD_SMUG': {
        this.chadSmugTimer -= dt;
        this.facing = 1;
        if (this.chadSmugTimer <= 0) {
          this.wearingShades = false;
          this.shadesDrop = 1;
          this.returnToSleep(Math.random() < 0.5 ? 0 : 1, 1.0, 20.0);
        }
        break;
      }

      case 'ON_CASING': {
        // "cat sits on top of the casing, abve the 3 glowing fan. making the pc hotter slowly within 1 min. making the pc red and heat glowing. making the game stutter, slowing the game down."
        pcHeatState.catOnTop = true;
        const heatMult = (typeof storeManager !== 'undefined' && storeManager && typeof storeManager.getPcHeatRateMult === 'function')
          ? storeManager.getPcHeatRateMult()
          : 1.0;
        pcHeatState.heatLevel = Math.min(1.0, pcHeatState.heatLevel + (dt / 60.0) * heatMult);

        // When hot, causes periodic micro-stutters and slowdown
        if (pcHeatState.heatLevel > 0.40 && !pcHeatState._overheatWarned) {
          pcHeatState._overheatWarned = true;
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">🔥 PC OVERHEATING! Shoo the cat off your casing!</span>', 'toxic');
          }
        }
        if (pcHeatState.heatLevel > 0.25) {
          pcHeatState.stutterTimer += dt;
          if (pcHeatState.stutterTimer > 1.8) {
            pcHeatState.stutterTimer = 0;
            if (typeof innerGame !== 'undefined' && innerGame) {
              innerGame.stutterBurst = 0.35; // 0.35s lag spike
            }
          }
        }

        // Requirement: Cat stays on casing until booped 5 times! (Does NOT leave automatically)
        break;
      }

      case 'PLAYING_MULTIPLUG': {
        // User: "the cat now does another thing, it comes near the multi, lies down and keeps tapping it... it plays for 10 sec"
        this.multiplugPlayTimer -= dt;
        this.pawTapTimer = (this.pawTapTimer || 0) + dt * 6.5;

        // Occasional playful purrs/bubbles
        if (Math.random() < dt * 0.35) {
          const lines = ['🐾 *tap tap*', '🐾 *swats cord*', '🐾 *tugging plug*', 'Purr... 🐾'];
          this.talkBubble = lines[Math.floor(Math.random() * lines.length)];
          this.talkTimer = 1.6;
        }

        if (this.multiplugPlayTimer <= 0) {
          // 10s expired without being shooed!
          // User: "unplugging the main monitor is 10% chance, 30% is for stream monitor. and 1 % is the main power of the pc, shutting it down. the rest of the % is it plays a bit but does nothing."
          const roll = Math.random() * 100;
          if (roll < 10) {
            // 10% Chance: Unplugs Main Monitor!
            if (typeof multiplugState !== 'undefined') {
              multiplugState.mainMonitorPlugged = false;
            }
            if (typeof sfx !== 'undefined') sfx.disconnect();
            if (typeof donationManager !== 'undefined' && donationManager) {
              donationManager.showToast('<span style="color:#ef4444;font-weight:bold;">🔌 Main monitor unplugged! Click multiplug to replug!</span>', 'toxic');
            }
            this.talkBubble = 'Oops! 😹';
            this.talkTimer = 2.5;
            if (typeof chatManager !== 'undefined' && chatManager) {
              chatManager.messages.push({
                user: "Cat",
                text: "🐾 Cat batted the main monitor plug loose from the multiplug! Screen blacked out!",
                color: "#ef4444"
              });
            }
          } else if (roll < 40) {
            // 30% Chance: Unplugs Stream Monitor! (10 to 40)
            if (typeof multiplugState !== 'undefined') {
              multiplugState.streamMonitorPlugged = false;
            }
            if (typeof sfx !== 'undefined') sfx.disconnect();
            if (typeof donationManager !== 'undefined' && donationManager) {
              donationManager.showToast('<span style="color:#f59e0b;font-weight:bold;">🔌 Stream monitor unplugged! Click multiplug to replug!</span>', 'neutral');
            }
            this.talkBubble = 'Hehe cords! 🐾';
            this.talkTimer = 2.5;
            if (typeof chatManager !== 'undefined' && chatManager) {
              chatManager.messages.push({
                user: "Cat",
                text: "🐾 Cat yanked the stream chat monitor plug from the multiplug!",
                color: "#f59e0b"
              });
            }
          } else if (roll < 40.05) {
            // 0.05% Chance: Unplugs PC power (room power stays on, instant Game Over!)
            if (typeof multiplugState !== 'undefined') {
              multiplugState.pcPowerPlugged = false;
            }
            if (typeof powerState !== 'undefined') {
              powerState.pcOn = false;
            }
            if (typeof sfx !== 'undefined') sfx.thud();
            this.talkBubble = 'Uh oh... 🙀';
            this.talkTimer = 3.0;
            if (typeof chatManager !== 'undefined' && chatManager) {
              chatManager.messages.push({
                user: "Cat",
                text: "⚡ The cat cut off your PC power!",
                color: "#ef4444"
              });
            }
            gameState.triggerGameOver("The cat cut off your PC power!");
          } else {
            // Remaining 59.95% Chance: Plays for 10s but does nothing!
            this.talkBubble = 'Bored now. 💤';
            this.talkTimer = 2.0;
            if (typeof chatManager !== 'undefined' && chatManager) {
              chatManager.messages.push({
                user: "Cat",
                text: "🐾 Cat finished swatting the cords and wandered off peacefully.",
                color: "#94a3b8"
              });
            }
          }

          // Return to sleep
          this.returnToSleep(null, 1.0, 20.0);
        }
        break;
      }
    }

    // Cool down PC if cat is not on casing
    if (this.state !== 'ON_CASING') {
      pcHeatState.catOnTop = false;
      if (pcHeatState.heatLevel > 0) {
        const coolMult = (typeof storeManager !== 'undefined' && storeManager && typeof storeManager.getPcCoolRateMult === 'function')
          ? storeManager.getPcCoolRateMult()
          : 1.0;
        pcHeatState.heatLevel = Math.max(0, pcHeatState.heatLevel - (dt / 25.0) * coolMult); // Cools in ~25s (faster with upgrades)
        if (pcHeatState.heatLevel <= 0.25) pcHeatState._overheatWarned = false;
      }
    }

    this.updateZParticles(dt);
    this.updateDroplets(dt);
  }

  updateZParticles(dt) {
    for (let i = this.zParticles.length - 1; i >= 0; i--) {
      const p = this.zParticles[i];
      p.y += p.vy * dt;
      p.alpha -= dt * 0.45;
      if (p.alpha <= 0) {
        this.zParticles.splice(i, 1);
      }
    }
  }

  updateDroplets(dt) {
    for (let i = this.droplets.length - 1; i >= 0; i--) {
      const d = this.droplets[i];
      d.vy += 230 * dt * LAYOUT.s;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.alpha -= dt * 1.3;
      if (d.alpha <= 0) this.droplets.splice(i, 1);
    }
  }

  draw(ctx) {
    ctx.save();

    // 1. Draw floating Zzz sleep particles
    if (this.zParticles.length > 0) {
      ctx.fillStyle = '#67e8f9';
      for (const p of this.zParticles) {
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.font = `bold ${Math.round(p.size)}px "VT323", monospace`;
        ctx.fillText('z', p.x, p.y);
      }
      ctx.globalAlpha = 1.0;
    }

    // 1b. Storm water flung off the shake
    if (this.droplets.length > 0) {
      ctx.fillStyle = '#7dd3fc';
      for (const d of this.droplets) {
        ctx.globalAlpha = Math.max(0, d.alpha);
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1.0;
    }

    // 2. Position and orient the cat (including jump arc)
    const drawY = this.jumpArc ? this.y + this.jumpArc : this.y;
    ctx.translate(this.x, drawY);

    // Wet-dog shake: sway the whole body, easing out over the last quarter second
    if (this.shakeTimer > 0) {
      const swing = Math.min(1, this.shakeTimer / 0.35);
      ctx.rotate(Math.sin((this.shakeDuration - this.shakeTimer) * 34) * 0.17 * swing);
    } else if (this.state === 'CHAD_KICK' && this.chadSpinAngle) {
      ctx.rotate(this.chadSpinAngle);
    }

    // Squash and stretch wobble animation on landing or mid-air jump
    if (this.wobbleTimer > 0) {
      const wRatio = this.wobbleTimer / 0.55;
      const wave = Math.sin((0.55 - this.wobbleTimer) * 26) * wRatio;
      const scaleX = 1 + wave * 0.38;
      const scaleY = 1 - wave * 0.38;
      ctx.scale(scaleX, scaleY);
    } else if (this.isJumping) {
      ctx.scale(1.12, 0.88);
    }

    // Horizontal flip based on moving direction (User: "also the cat should flip to face the side its going, if going left, it should flip to left")
    ctx.save();
    const dirScale = (this.facing === -1) ? -1 : 1;
    ctx.scale(dirScale, 1);

    const isSleeping = (this.state === 'SLEEPING');

    // Tail: Wiggling animated tail
    const tailSwing = Math.sin(this.tailTimer * (isSleeping ? 1.6 : 3.8)) * 0.45;
    ctx.save();
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-this.bodyW * 0.7, 0);
    ctx.quadraticCurveTo(-this.bodyW * 1.3, -8 + tailSwing * 8, -this.bodyW * 1.5 - (tailSwing * 5), -14 + tailSwing * 10);
    ctx.stroke();

    // Darker tabby tail tip
    ctx.strokeStyle = '#c2410c';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-this.bodyW * 1.35, -11 + tailSwing * 9);
    ctx.lineTo(-this.bodyW * 1.5 - (tailSwing * 5), -14 + tailSwing * 10);
    ctx.stroke();
    ctx.restore();

    // Head position relative to body
    const headX = this.bodyW * 0.65;
    const headY = -3;

    // Body: Oval shaped orange tabby body (no feet as requested)
    ctx.fillStyle = '#f97316'; // Vibrant orange
    ctx.beginPath();
    ctx.ellipse(0, 0, this.bodyW, this.bodyH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c2410c';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Spiky Hair in Panic Mode (Thunder Storm fear!)
    if (this.isPanic) {
      ctx.fillStyle = '#ea580c';
      ctx.beginPath();
      // Jagged zig-zag spikes bristling up along spine
      for (let sx = -this.bodyW + 2; sx <= this.bodyW - 3; sx += 3.5) {
        ctx.lineTo(sx - 1.5, -this.bodyH + 1);
        ctx.lineTo(sx, -this.bodyH - 8 - (Math.abs(sx) % 3) * 2);
        ctx.lineTo(sx + 1.5, -this.bodyH + 1);
      }
      ctx.closePath();
      ctx.fill();

      // Head hair spikes sticking straight up
      ctx.beginPath();
      ctx.moveTo(headX - 3, headY - 8);
      ctx.lineTo(headX - 1.5, headY - 17);
      ctx.lineTo(headX, headY - 9);
      ctx.lineTo(headX + 1.5, headY - 18);
      ctx.lineTo(headX + 3, headY - 8);
      ctx.closePath();
      ctx.fill();
    }

    // Tabby body stripes
    ctx.fillStyle = '#ea580c';
    [-4, 2, 8].forEach(sx => {
      ctx.beginPath();
      ctx.ellipse(sx, -3, 2, 4.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Head: Round head
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.arc(headX, headY, this.headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c2410c';
    ctx.stroke();

    // Pointy Triangular Ears
    // Left ear
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(headX - 6, headY - 5);
    ctx.lineTo(headX - 4, headY - 14);
    ctx.lineTo(headX, headY - 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbcfe8'; // Pink inner ear
    ctx.beginPath();
    ctx.moveTo(headX - 5, headY - 6);
    ctx.lineTo(headX - 4, headY - 12);
    ctx.lineTo(headX - 1, headY - 7);
    ctx.closePath();
    ctx.fill();

    // Right ear
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(headX + 1, headY - 7);
    ctx.lineTo(headX + 5, headY - 14);
    ctx.lineTo(headX + 7, headY - 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fbcfe8';
    ctx.beginPath();
    ctx.moveTo(headX + 2, headY - 7);
    ctx.lineTo(headX + 5, headY - 12);
    ctx.lineTo(headX + 6, headY - 6);
    ctx.closePath();
    ctx.fill();

    // Eyes: Sleeping vs Awake vs Panic
    if (this.isPanic) {
      // Terrified wide cartoon shock eyes with tiny pinpoint pupils
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(headX - 2.8, headY - 1, 3.2, 0, Math.PI * 2);
      ctx.arc(headX + 2.8, headY - 1, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      ctx.fillStyle = '#0f172a'; // Tiny pinpoint terror pupils
      ctx.beginPath();
      ctx.arc(headX - 2.8, headY - 1, 0.9, 0, Math.PI * 2);
      ctx.arc(headX + 2.8, headY - 1, 0.9, 0, Math.PI * 2);
      ctx.fill();
    } else if (isSleeping) {
      // Cute sleeping crescent eyes ^ ^
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(headX - 2.5, headY - 1, 2, Math.PI, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(headX + 2.5, headY - 1, 2, Math.PI, 0);
      ctx.stroke();
    } else {
      // Alert golden-green eyes with slit pupils
      ctx.fillStyle = '#a3e635'; // Lime green
      ctx.beginPath();
      ctx.arc(headX - 2.5, headY - 1, 2.2, 0, Math.PI * 2);
      ctx.arc(headX + 2.5, headY - 1, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0f172a'; // Vertical cat pupil
      ctx.fillRect(headX - 3.2, headY - 2.5, 1.2, 3.2);
      ctx.fillRect(headX + 1.8, headY - 2.5, 1.2, 3.2);
    }

    // Chad Cat bigger cool black sunglasses (slowly slides down in CHAD_PREP!)
    if (this.wearingShades) {
      const dropY = (1 - (this.shadesDrop !== undefined ? this.shadesDrop : 1)) * 20;
      const sy = headY - 4.2 - dropY;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(headX - 8.4, sy, 7.2, 4.9);
      ctx.fillRect(headX + 1.2, sy, 7.2, 4.9);
      ctx.fillRect(headX - 1.4, sy + 1.1, 2.8, 1.6);
      // Crisp white shine glint on both large lenses
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.8;
      ctx.fillRect(headX - 7.3, sy + 0.9, 2.4, 1.2);
      ctx.fillRect(headX + 2.3, sy + 0.9, 2.4, 1.2);
      ctx.globalAlpha = 1.0;

      // Smug smirk on CHAD_SMUG
      if (this.state === 'CHAD_SMUG') {
        ctx.strokeStyle = '#7c2d12';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(headX + 2.0, headY + 3.2, 2.3, 0.15, Math.PI * 0.78);
        ctx.stroke();
      }
    }

    // Full 360° Karate Pose during slo-mo CHAD_KICK (extended kick leg + karate chop & guard hands + spin motion arc)
    if (this.state === 'CHAD_KICK') {
      // Motion trail arc around the 360° spin
      if (this.chadSpinAngle > 0.1) {
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.arc(0, -4, 20, this.chadSpinAngle - 1.2, this.chadSpinAngle);
        ctx.stroke();
      }

      // 1. Extended Karate High-Kick Leg
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(headX + 11.5, -3.5, 6.8, 3.2, -0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c2410c';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.arc(headX + 15.2, -5.2, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // 2. Karate Strike / Chop Hand (front right paw thrust forward)
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(headX + 9.0, headY + 4.0, 4.6, 2.3, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c2410c';
      ctx.stroke();

      // 3. Karate Guard Hand (front left paw raised near face/chest)
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(headX - 8.5, headY - 1.5, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c2410c';
      ctx.stroke();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.arc(headX - 8.5, headY - 1.5, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Front paw raised to adjust sunglasses with smug look during CHAD_SMUG
    if (this.state === 'CHAD_SMUG') {
      const pawX = headX + 8.6;
      const pawY = headY - 0.6 + Math.sin((this.tailTimer || 0) * 4) * 0.6;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(pawX, pawY, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c2410c';
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.arc(pawX - 0.3, pawY + 0.4, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cute pink nose & whiskers
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.arc(headX, headY + 2.2, 1.3, 0, Math.PI * 2);
    ctx.fill();

    // Whiskers
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(headX - 2, headY + 2); ctx.lineTo(headX - 10, headY + 1);
    ctx.moveTo(headX - 2, headY + 3); ctx.lineTo(headX - 9, headY + 4.5);
    ctx.moveTo(headX + 2, headY + 2); ctx.lineTo(headX + 10, headY + 1);
    ctx.moveTo(headX + 2, headY + 3); ctx.lineTo(headX + 9, headY + 4.5);
    ctx.stroke();

    // Render Paws when playing with Multiplug ("give it paws when playing(just paws not whole hands)")
    if (this.state === 'PLAYING_MULTIPLUG') {
      const tapCycle1 = Math.sin((this.pawTapTimer || 0) * 4.5);
      const tapCycle2 = Math.cos((this.pawTapTimer || 0) * 4.5);

      // Paw 1 (front reaching paw)
      const paw1X = headX + 7 + Math.max(0, tapCycle1) * 8;
      const paw1Y = headY + 7 - Math.abs(tapCycle1) * 3;

      ctx.fillStyle = '#f97316'; // Orange furry paw
      ctx.beginPath();
      ctx.arc(paw1X, paw1Y, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c2410c';
      ctx.lineWidth = 1.0;
      ctx.stroke();

      // Soft pink toe bean pads
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.arc(paw1X, paw1Y + 0.4, 1.4, 0, Math.PI * 2); // main pad
      ctx.arc(paw1X + 1.8, paw1Y - 1.2, 0.8, 0, Math.PI * 2); // toe 1
      ctx.arc(paw1X + 2.2, paw1Y + 0.8, 0.8, 0, Math.PI * 2); // toe 2
      ctx.fill();

      // Paw 2 (alternating playful paw)
      const paw2X = headX + 4 + Math.max(0, tapCycle2) * 6;
      const paw2Y = headY + 11 - Math.abs(tapCycle2) * 3;

      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(paw2X, paw2Y, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c2410c';
      ctx.lineWidth = 1.0;
      ctx.stroke();

      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.arc(paw2X, paw2Y + 0.4, 1.3, 0, Math.PI * 2);
      ctx.arc(paw2X + 1.8, paw2Y - 1.0, 0.7, 0, Math.PI * 2);
      ctx.arc(paw2X + 2.0, paw2Y + 0.8, 0.7, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore(); // Restore un-mirrored orientation so text bubble is never flipped backwards!

    // 3. Speech / thought bubble
    if (this.talkBubble) {
      const bubbleHeadX = (this.facing === -1) ? -headX : headX;
      ctx.font = 'bold 13.5px "VT323", monospace';
      const tw = ctx.measureText(this.talkBubble).width + 12;
      let bx = bubbleHeadX - tw / 2;
      if (typeof ROOM !== 'undefined') {
        const minBx = ROOM.x + 4 - this.x;
        const maxBx = ROOM.x + ROOM.w - tw - 4 - this.x;
        bx = Math.max(minBx, Math.min(maxBx, bx));
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fillRect(bx, headY - 32, tw, 18);
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx, headY - 32, tw, 18);

      ctx.fillStyle = '#fef08a';
      ctx.fillText(this.talkBubble, bx + 6, headY - 19);
    }

    ctx.restore();
  }
}

const cat = new OrangeCat();
window.cat = cat;
