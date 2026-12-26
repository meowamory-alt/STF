// ========================================================
// INNER SPEEDRUN GAME: "BALL CLIMB: MIDNIGHT ARC"
// ========================================================
function createBallClimbEngine(host) {      const SFX = {
        ctx: null,
        get muted() { return !!(typeof window !== 'undefined' && window.sfx && (window.sfx.musicMuted || window.sfx.volume <= 0.01)); },
        chargeOsc: null,
        chargeGain: null,
        init() {
          try {
            if (!this.ctx) {
              const AC = window.AudioContext || window.webkitAudioContext;
              if (AC) this.ctx = new AC();
            }
            if (this.ctx && this.ctx.state === 'suspended' && false) {
              this.ctx.resume().catch(() => {});
            }
          } catch (_) {}
        },
        startCharge() {
          if (this.muted) return;
          try {
            this.init();
            if (!this.ctx) return;
            this.stopCharge();
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(160, this.ctx.currentTime);
            g.gain.setValueAtTime(0.045, this.ctx.currentTime);
            osc.connect(g);
            g.connect(this.ctx.destination);
            osc.start();
            this.chargeOsc = osc;
            this.chargeGain = g;
          } catch (_) {}
        },
        updateCharge(pct) {
          if (this.muted || !this.chargeOsc || !this.ctx) return;
          try {
            const p = Number.isFinite(pct) ? Math.max(0, Math.min(1, pct)) : 0;
            this.chargeOsc.frequency.setTargetAtTime(160 + p * 440, this.ctx.currentTime, 0.02);
          } catch (_) {}
        },
        stopCharge() {
          try { if (this.chargeOsc) { this.chargeOsc.stop(); this.chargeOsc.disconnect(); } } catch (_) {}
          try { if (this.chargeGain) this.chargeGain.disconnect(); } catch (_) {}
          this.chargeOsc = null;
          this.chargeGain = null;
        },
        tone(type, f1, f2, dur, vol, delay = 0) {
          if (this.muted) return;
          try {
            this.init();
            if (!this.ctx) return;
            const now = this.ctx.currentTime + delay;
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(f1, now);
            osc.frequency.exponentialRampToValueAtTime(Math.max(24, f2), now + dur);
            g.gain.setValueAtTime(vol, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + dur);
            osc.connect(g);
            g.connect(this.ctx.destination);
            osc.start(now);
            osc.stop(now + dur + 0.015);
          } catch (_) {}
        },
        noise(dur, freq, vol) {
          if (this.muted) return;
          try {
            this.init();
            if (!this.ctx) return;
            const now = this.ctx.currentTime;
            const bufSize = Math.floor(this.ctx.sampleRate * dur);
            const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
            const data = buf.getChannelData(0);
            for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
            const src = this.ctx.createBufferSource();
            src.buffer = buf;
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.value = freq;
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(vol, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
            src.connect(filter);
            filter.connect(gain);
            gain.connect(this.ctx.destination);
            src.start(now);
          } catch (_) {}
        },
        launch(pct) {
          this.stopCharge();
          this.tone('sine', 210 + pct * 130, 520 + pct * 260, 0.13, 0.13);
          this.noise(0.09, 1200 + pct * 900, 0.07);
        },
        land(mult = 1) {
          const base = 180 + Math.min(5, mult - 1) * 32;
          this.tone('triangle', base, base * 0.45, 0.08, 0.14);
        },
        bonk() {
          this.tone('sawtooth', 260, 125, 0.10, 0.11);
          this.tone('square', 440, 220, 0.08, 0.07);
        },
        perfect() {
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            this.tone('triangle', f, f * 1.02, 0.19, 0.10, i * 0.045);
          });
        },
        bank() {
          this.tone('sine', 720, 1280, 0.12, 0.12);
          this.tone('triangle', 1080, 1620, 0.14, 0.08, 0.04);
        },
        boing() {
          this.tone('sine', 210, 520, 0.16, 0.10);
          this.tone('triangle', 480, 320, 0.10, 0.06, 0.06);
        },
        creak() {
          this.tone('sawtooth', 95, 78, 0.14, 0.032);
        },
        skid() {
          this.noise(0.06, 1800, 0.025);
        },
        shatter() {
          [1550, 2250, 3100].forEach((f, i) => {
            this.tone('sawtooth', f, f * 0.36, 0.15, 0.06, i * 0.02);
          });
          this.noise(0.14, 3400, 0.08);
        },
        tick() {
          this.tone('square', 920, 780, 0.04, 0.05);
        },
        lifeLost() {
          this.tone('sawtooth', 210, 44, 0.36, 0.20);
          this.tone('square', 140, 38, 0.30, 0.12, 0.04);
        },
        click() {
          this.tone('sine', 520, 660, 0.04, 0.06);
        }
      };

      // =========================================================================
      // 2. VIRTUAL MONITOR CONTEXT & SAFE DOM SHIM (Embedded inside Toxic Speedrunner)
      const _mkEl = () => ({
        textContent: '',
        innerHTML: '',
        classList: { add() {}, remove() {}, toggle() {}, contains() { return true; } },
        style: {}
      });
      const appShell = _mkEl();
      const viewportWrap = _mkEl();
      const canvas = { width: 960, height: 558 };
      let ctx = (typeof gameScreenCtx !== 'undefined' && gameScreenCtx) ? gameScreenCtx : null;
      const perkHud = _mkEl();
      const hudHearts = _mkEl();
      const hudScore = _mkEl();
      const hudPot = _mkEl();
      const hudMult = _mkEl();
      const hudAlt = _mkEl();
      const btnNextBoss = _mkEl();
      const bossHud = _mkEl();
      const bossNameEl = _mkEl();
      const bossPhaseEl = _mkEl();
      const bossHpTxt = _mkEl();
      const bossHpFill = _mkEl();
      const overlayCatQa = _mkEl();
      const catSpeechBubble = _mkEl();
      const playerQaChoices = _mkEl();
      const btnCatYes = _mkEl();
      const btnCatNo = _mkEl();
      const btnMute = _mkEl();
      const btnPauseTop = _mkEl();
      const overlayStart = _mkEl();
      const overlayPause = _mkEl();
      const overlaySector = _mkEl();
      const overlaySavepoint = _mkEl();
      const overlayGameover = _mkEl();
      const graceLbl = _mkEl();
      const graceVal = _mkEl();
      const graceFill = _mkEl();
      const sectorTitle = _mkEl();
      const sectorSub = _mkEl();
      const sectorPot = _mkEl();
      const sectorMult = _mkEl();
      const goScore = _mkEl();
      const goHeight = _mkEl();
      const goMult = _mkEl();
      const goBest = _mkEl();
      const btnStart = _mkEl();
      const btnResume = _mkEl();
      const btnBank = _mkEl();
      const btnDouble = _mkEl();
      const btnRestoreSave = _mkEl();
      const btnDeclineSave = _mkEl();
      const btnRetry = _mkEl();
      const btnAimLeft = _mkEl();
      const btnAimRight = _mkEl();
      const btnCharge = _mkEl();
      const chargeFillBg = _mkEl();
      const chargeBtnTxt = _mkEl();
      const _noLifeDeplete = () => !!(typeof window !== 'undefined' && window.DEV_OPTIONS && window.DEV_OPTIONS.noLifeDeplete);
      // 3. PHYSICS CONSTANTS (Decoupled Flight Gravity vs. Gentle Slope Drift)
      // =========================================================================
      const BEST_KEY = 'ball_climb_midnight_arc_v2_best';
      const WORLD_W = 500;
      const WALL_T = 16;
      const PLAY_L = WALL_T;
      const PLAY_R = WORLD_W - WALL_T;
      const BALL_R = 11;

      // Decoupled flight gravity calibrated for crisp arcs
      const GRAVITY = 780;
      const MIN_LAUNCH_SPD = 300;
      const MAX_LAUNCH_SPD = 650;
      const CHARGE_TIME = 0.88;
      const MAX_ANGLE_DEG = 75;
      const ANGLE_SPEED_DEG = 108;
      const SUBSTEPS = 6;
      const MAX_LIVES = 5;
      const ARENA_HEIGHT = 368;
      const ENTRANCE_GAP_W = 88;
      const BOSS_SCHEDULE = [
        { idx: 0, kind: 'phantom',  name: 'THE PHANTOM',   altM: 1000, floorY: -25000,  ceilY: -25368,  accent: '#38bdf8' },
        { idx: 1, kind: 'iron_orb', name: 'THE IRON ORB',  altM: 2000, floorY: -50000,  ceilY: -50368,  accent: '#f43f5e' },
        { idx: 2, kind: 'cat',      name: 'THE STRAY CAT', altM: 3000, floorY: -75000,  ceilY: -75368,  accent: '#fbbf24' },
        { idx: 3, kind: 'splitter', name: 'THE SPLITTER',  altM: 4000, floorY: -100000, ceilY: -100368, accent: '#c084fc' }
      ];
      const SECTOR_STEP_PX = 1200;

      // Slow, controllable slope & seesaw constants
      const SLOPE_DRIFT_ACCEL = 205;           // 30% faster tangential acceleration on tilted platforms
      const WIND_INTERVAL_M = 250;
      const WIND_SPAN_M = 40;
      const WIND_ACCEL = GRAVITY * 0.15;       // ~15% resistance or boost in wind zones
      const WIND_DIRS = [
        { dx: 1, dy: 0, arrow: '→' },
        { dx: -1, dy: 0, arrow: '←' },
        { dx: 0, dy: 1, arrow: '↓' },
        { dx: 0, dy: -1, arrow: '↑' },
        { dx: Math.SQRT1_2, dy: -Math.SQRT1_2, arrow: '↗' },
        { dx: -Math.SQRT1_2, dy: -Math.SQRT1_2, arrow: '↖' },
        { dx: Math.SQRT1_2, dy: Math.SQRT1_2, arrow: '↘' },
        { dx: -Math.SQRT1_2, dy: Math.SQRT1_2, arrow: '↙' }
      ];
      const SLOPE_DAMPING = 1.65;              // Math.exp(-1.65 * dt)
      const MAX_SLOPE_RAD = 13 * Math.PI / 180;
      const MIN_SLOPE_RAD = 7 * Math.PI / 180;
      const MAX_SEESAW_RAD = 12 * Math.PI / 180;
      const SEESAW_DEADZONE = 0.22;            // ±22% center balance zone
      const SEESAW_MAX_TILT_SPD = 0.22;        // rad/s (~12.5°/sec)

      // True independent multi-touch state
      const input = {
        keyLeft: false,
        keyRight: false,
        keyCharge: false,
        btnLeftPtr: null,
        btnRightPtr: null,
        canvasSwipePtr: null,
        canvasLastX: 0,
        chargeBtnPtr: null
      };

      const state = {
        mode: 'START', // START, PLAYING, PAUSED, SECTOR_CLEAR, SAVE_PROMPT, GAMEOVER
        cw: 640,
        ch: 480,
        dpr: 1,
        time: 0,
        camY: -135,
        shake: 0,
        hitstop: 0,
        bossArenas: [],
        activeBossIdx: -1,
        bossType: null,
        boss: null,
        bossSpikes: [],
        phantomTrail: [],
        arenaCleared: true,
        bossClearBannerTimer: 0,
        testBossCursor: 0,
        recoveryFlash: 0,
        leftWallGlow: 0,
        rightWallGlow: 0,

        bankedScore: 0,
        unbankedPot: 0,
        bestScore: parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0,
        bestAltM: 0,
        flowMult: 1.0,
        peakMult: 1.0,
        lives: MAX_LIVES,
        peakHeightM: 0,
        highestYReached: 0,
        nextSectorY: -SECTOR_STEP_PX,
        sectorCount: 0,
        lastSavePlatId: null,
        saveRestoreOffered: false,
        nextWindSaveZone: 1,
        nextHealthPlatIdx: 35,

        voidActive: false,
        voidY: 165,
        voidGraceTimer: 0,

        pauseElapsed: 0,
        pauseDecayAcc: 0,
        pauseChatAcc: 0,

        // Ambient night scene pools
        stars: [],
        shootingStar: null,
        nextShootingStar: 11,
        cityLayers: [],
        birds: [],
        nextBirdTimer: 6,
        planes: [],
        nextPlaneTimer: 13,
        fireflies: [],

        ball: {
          x: WORLD_W / 2,
          y: -BALL_R,
          vx: 0,
          vy: 0,
          localX: 0,
          tangentVel: 0,
          gripTimer: 0,
          spinAngle: 0,
          onPlatform: null,
          ignorePlatId: -1,
          ignorePlatTimer: 0,
          aimDeg: 0,
          isCharging: false,
          charge: 0,
          overchargeHold: 0,
          chargeCancelled: false,
          coatedLanding: false,
          campTimer: 0,
          campRoastAcc: 0,
          bouncedWallInAir: false,
          lastPlatformId: 1,
          launchPlatId: 1,
          invulnTimer: 0,
          dodgeIframeTimer: 0,
          lastLaunchCharge: 0,
          lastLaunchAimLocked: false,
          squashX: 1,
          squashY: 1,
          skidTickTimer: 0,
          creakTickTimer: 0,
          coyoteTimer: 0,
          coyotePlatId: -1,
          stuckTimer: 0,
          stallX: 0,
          stallY: 0,
          lastTapDir: 0,
          lastTapTime: 0,
          trail: []
        },

        platforms: [],
        perks: [],
        windZones: {},
        activePerks: {
          rocket: 0,     // 1-charge next-jump boost (stored cleanly, no auto midair jump)
          midair: 0,     // seconds of midair steering
          feather: 0,    // seconds of controllable airborne thrust (5s per pickup, stackable up to 15s)
          grip: 0,       // seconds of zero slope/seesaw slide
          frost: 0,      // seconds of frozen crumbling ledges
          surge: 0,      // seconds of 2x score & 2x bank Flow bonus
          stickyCoat: 0, // coated landings (zero slide on any platform)
          arcSight: 0    // full-arc trajectory preview jumps (includes wind & wall bounces)
        },
        nextPlatId: 1,
        highestPlatformY: 0,
        lastSide: 0,
        particles: [],
        popups: []
      };

      // =========================================================================
      // 4. LIVING NIGHT SKY, MOON, 3-LAYER CITY, BIRDS & PLANES
      // =========================================================================
      function initNightScene() {
        // ~140 Twinkling Stars
        state.stars = [];
        const starColors = ['#ffffff', '#bae6fd', '#fde68a', '#e0e7ff'];
        for (let i = 0; i < 140; i++) {
          state.stars.push({
            rx: Math.random(),
            ry: Math.random(),
            r: 0.7 + Math.random() * 1.7,
            phase: Math.random() * Math.PI * 2,
            speed: 1.1 + Math.random() * 2.4,
            color: starColors[i % starColors.length]
          });
        }

        // Ambient shaft fireflies / glowing dust specks
        state.fireflies = [];
        for (let i = 0; i < 24; i++) {
          state.fireflies.push({
            x: PLAY_L + Math.random() * (PLAY_R - PLAY_L),
            yOffset: Math.random() * 680,
            phase: Math.random() * Math.PI * 2,
            r: 1.2 + Math.random() * 1.4
          });
        }

        // 4 Ultra-Distant Atmospheric Night City Skyline Layers (vast high-altitude scale)
        state.cityLayers = [0, 1, 2, 3].map(layerIdx => {
          const buildings = [];
          let x = -40;
          while (x < 1600) {
            // Very small widths & heights create a massive sense of distance
            const w = layerIdx === 0 ? (26 + Math.random() * 48) :
                      layerIdx === 1 ? (11 + Math.random() * 19) :
                      layerIdx === 2 ? (14 + Math.random() * 24) :
                                       (18 + Math.random() * 32);
            const h = layerIdx === 0 ? (22 + Math.random() * 38) :
                      layerIdx === 1 ? (24 + Math.random() * 54) :
                      layerIdx === 2 ? (18 + Math.random() * 44) :
                                       (12 + Math.random() * 28);
            const roofRoll = Math.random();
            // 0 = flat, 1 = stepped crown, 2 = angled/slanted modern glass top, 3 = twin/tapered peak
            const roofType = layerIdx === 0 ? 0 : (roofRoll < 0.35 ? 1 : (roofRoll < 0.58 ? 2 : (roofRoll < 0.72 ? 3 : 0)));
            const spire = layerIdx >= 1 && Math.random() < (layerIdx === 1 ? 0.30 : (layerIdx === 2 ? 0.24 : 0.14));
            const spireH = 8 + Math.random() * (layerIdx === 1 ? 18 : 14);
            const beacon = spire && Math.random() < 0.75;
            const neonCap = layerIdx >= 1 && Math.random() < 0.20;
            const neonColor = Math.random() < 0.5 ? 'cyan' : (Math.random() < 0.75 ? 'amber' : 'violet');

            // Tiny micro-window specks for authentic faraway scale
            const windows = [];
            if (layerIdx >= 1) {
              const stepY = layerIdx === 1 ? 4.2 : (layerIdx === 2 ? 4.6 : 5.0);
              const stepX = layerIdx === 1 ? 3.4 : (layerIdx === 2 ? 3.8 : 4.2);
              const winRows = Math.max(1, Math.floor((h - 6) / stepY));
              const winCols = Math.max(1, Math.floor((w - 4) / stepX));
              const density = layerIdx === 1 ? 0.24 : (layerIdx === 2 ? 0.34 : 0.28);
              for (let r = 0; r < winRows; r++) {
                const bandBias = Math.random() < 0.25 ? 1.7 : 1.0; // occasional lit office floor bands
                for (let c = 0; c < winCols; c++) {
                  if (Math.random() < density * bandBias) {
                    windows.push({
                      rx: 2 + c * stepX,
                      ry: 4 + r * stepY,
                      rw: layerIdx === 1 ? 1.4 : 1.8,
                      rh: layerIdx === 1 ? 1.6 : 2.1,
                      tint: Math.random() < 0.62 ? 'warm' : (Math.random() < 0.85 ? 'cool' : 'rose'),
                      twinkle: Math.random() < 0.18,
                      phase: Math.random() * Math.PI * 2
                    });
                  }
                }
              }
            }
            buildings.push({ x, w, h, roofType, spire, spireH, beacon, beaconPhase: Math.random() * 6.28, neonCap, neonColor, windows });
            x += w + (layerIdx === 0 ? -10 : (Math.random() * 4 - 1));
          }
          return buildings;
        });

        // Distant highway light bokeh dots along the bottom horizon
        state.cityBokeh = [];
        for (let i = 0; i < 65; i++) {
          state.cityBokeh.push({
            rx: Math.random(),
            ry: Math.random() * 14,
            r: 0.9 + Math.random() * 1.9,
            speed: (Math.random() < 0.5 ? 1 : -1) * (0.002 + Math.random() * 0.004),
            warm: Math.random() < 0.68,
            phase: Math.random() * Math.PI * 2
          });
        }
      }

      function spawnBirdFlock() {
        const dir = Math.random() < 0.5 ? 1 : -1;
        const startX = dir > 0 ? -60 : state.cw + 60;
        const baseY = state.ch * (0.14 + Math.random() * 0.34);
        const count = 3 + Math.floor(Math.random() * 4);
        const spd = (36 + Math.random() * 24) * dir;
        for (let i = 0; i < count; i++) {
          const row = Math.ceil(i / 2);
          const side = i % 2 === 0 ? 1 : -1;
          state.birds.push({
            x: startX - dir * row * 16 + (Math.random() - 0.5) * 6,
            y: baseY + side * row * 10 + (Math.random() - 0.5) * 5,
            vx: spd,
            vy: (Math.random() - 0.5) * 4,
            wingPhase: Math.random() * Math.PI * 2,
            wingSpeed: 7 + Math.random() * 2.5,
            size: 4.5 + Math.random() * 2
          });
        }
      }

      function spawnPlane() {
        const dir = Math.random() < 0.5 ? 1 : -1;
        state.planes.push({
          x: dir > 0 ? -40 : state.cw + 40,
          y: state.ch * (0.08 + Math.random() * 0.22),
          vx: (24 + Math.random() * 14) * dir,
          vy: (Math.random() - 0.5) * 2.2,
          dir,
          trail: [],
          blinkPhase: Math.random() * 6
        });
      }

      // =========================================================================
      // 6. BOUNDED PLATFORM GENERATOR (7 Architectural Types, NO floor numbers)
      // =========================================================================
      const PERK_DEFS = {
        rocket:     { icon: '🚀', label: 'ROCKET',      color: '#fb923c', glow: 'rgba(251,146,60,0.55)',  dur: 0 },
        midair:     { icon: '🧭', label: 'AIR CTRL',    color: '#38bdf8', glow: 'rgba(56,189,248,0.55)',  dur: 8 },
        feather:    { icon: '🪶', label: 'FEATHER',     color: '#a7f3d0', glow: 'rgba(52,211,153,0.55)',  dur: 5 },
        grip:       { icon: '🧲', label: 'GRIP',        color: '#fbbf24', glow: 'rgba(251,191,36,0.55)',  dur: 9 },
        frost:      { icon: '❄️', label: 'FROST',       color: '#67e8f9', glow: 'rgba(103,232,249,0.55)', dur: 10 },
        surge:      { icon: '⚡', label: '2× SURGE',    color: '#e879f9', glow: 'rgba(232,121,249,0.55)', dur: 10 },
        stickyCoat: { icon: '🟣', label: 'STICKY COAT', color: '#c084fc', glow: 'rgba(192,132,252,0.55)', dur: 0 },
        arcSight:   { icon: '🔭', label: 'ARC SIGHT',   color: '#38bdf8', glow: 'rgba(56,189,248,0.55)',  dur: 0 },
        heart:      { icon: '♥',  label: '+1 LIFE',     color: '#f43f5e', glow: 'rgba(244,63,94,0.55)',   dur: 0 }
      };

      function syncPerkHud() {
        if (!perkHud) return;
        const ap = state.activePerks;
        if (!ap) return;
        let html = '';
        if (ap.rocket > 0) {
          const d = PERK_DEFS.rocket;
          html += `<div class="perk-pill" style="border-color:${d.color};color:${d.color}">${d.icon} ${d.label} ×${ap.rocket}</div>`;
        }
        if (ap.stickyCoat > 0) {
          const d = PERK_DEFS.stickyCoat;
          html += `<div class="perk-pill" style="border-color:${d.color};color:${d.color}">${d.icon} ${d.label} ×${ap.stickyCoat}</div>`;
        }
        if (ap.arcSight > 0) {
          const d = PERK_DEFS.arcSight;
          html += `<div class="perk-pill" style="border-color:${d.color};color:${d.color}">${d.icon} ${d.label} ×${ap.arcSight}</div>`;
        }
        if (ap.feather > 0) {
          const d = PERK_DEFS.feather;
          html += `<div class="perk-pill" style="border-color:${d.color};color:${d.color}">${d.icon} ${d.label} ${ap.feather.toFixed(1)}s</div>`;
        }
        ['midair', 'grip', 'frost', 'surge'].forEach(k => {
          if (ap[k] > 0) {
            const d = PERK_DEFS[k];
            html += `<div class="perk-pill" style="border-color:${d.color};color:${d.color}">${d.icon} ${d.label} ${ap[k].toFixed(1)}s</div>`;
          }
        });
        perkHud.innerHTML = html;
      }

      function maybeSpawnPerkForPlatform(pl, genIdx) {
        if (!pl || pl.type === 'rooftop' || genIdx < 2) return;
        // ~24-36% spawn rate, context-aware so perks appear where they matter most
        const chance = (pl.type === 'slope' || pl.type === 'seesaw' || pl.type === 'glass') ? 0.36 : 0.24;
        if (Math.random() > chance) return;

        let pick;
        const r = Math.random();
        if ((pl.type === 'slope' || pl.type === 'seesaw') && r < 0.42) {
          pick = 'grip';
        } else if (pl.type === 'glass' && r < 0.12) {
          pick = 'frost';
        } else {
          // Frost is intentionally rare compared to other perks
          const pool = [
            'rocket', 'rocket', 'rocket',
            'midair', 'midair', 'midair',
            'feather', 'feather', 'feather',
            'grip', 'grip',
            'surge', 'surge', 'surge',
            'stickyCoat', 'stickyCoat', 'stickyCoat',
            'arcSight', 'arcSight', 'arcSight',
            'frost'
          ];
          pick = pool[Math.floor(Math.random() * pool.length)];
        }

        const isPower = (pick === 'rocket' || pick === 'midair' || pick === 'surge');
        const offsetX = isPower ? (Math.random() < 0.5 ? -1 : 1) * (18 + Math.random() * 26) : (Math.random() - 0.5) * 24;
        const px = clamp(pl.cx + offsetX, PLAY_L + 28, PLAY_R - 28);
        const py = pl.cy - (isPower ? (46 + Math.random() * 22) : (32 + Math.random() * 12));

        state.perks.push({
          id: state.nextPlatId * 100 + Math.floor(Math.random() * 99),
          type: pick,
          x: px,
          y: py,
          baseY: py,
          r: 13,
          phase: Math.random() * Math.PI * 2,
          collected: false
        });
      }

      function createPlatform(opts) {
        const angle = Number.isFinite(opts.angle) ? opts.angle : 0;
        const hasTimeout = !opts.isWindSave && (opts.type === 'standard' || opts.type === 'glass');
        return {
          id: state.nextPlatId++,
          cx: opts.cx,
          cy: opts.cy,
          baseCx: opts.cx,
          prevCx: opts.cx,
          w: opts.w,
          h: opts.type === 'rooftop' ? 24 : 16,
          hw: opts.w / 2,
          hh: opts.type === 'rooftop' ? 12 : 8,
          angle,
          baseAngle: angle,
          type: opts.type, // rooftop, standard, slope, moving, seesaw, glass, sticky
          moveRange: opts.moveRange || 0,
          moveSpeed: opts.moveSpeed || 0,
          movePhase: opts.movePhase || 0,
          maxSeesawRad: opts.maxSeesawRad || MAX_SEESAW_RAD,
          seesawTiltSpd: opts.seesawTiltSpd || SEESAW_MAX_TILT_SPD,
          hasTimeout,
          maxHold: 5.0,
          holdTimer: 5.0,
          lastTickSec: 2,
          crumbleDropTimer: 0.15,
          crumbleFreeze: 0,
          crackSeed: Math.random() * 1000,
          visited: false,
          isSavePoint: !!opts.isSavePoint,
          isWindSave: !!opts.isWindSave,
          touched: false,
          collapsed: !!opts.collapsed,
          respawnTimer: 0,
          isBossFloor: !!opts.isBossFloor,
          isBossGate: !!opts.isBossGate,
          isBossApproach: !!opts.isBossApproach,
          bossIdx: opts.bossIdx !== undefined ? opts.bossIdx : -1
        };
      }

      function initPlatforms() {
        state.platforms = [];
        state.perks = [];
        state.nextPlatId = 1;
        state.highestPlatformY = 0;
        state.lastSide = 0;
        state.nextWindSaveZone = 1;
        state.bossArenas = BOSS_SCHEDULE.map(def => ({
          ...def,
          built: false,
          sealed: false,
          defeated: false,
          approachPlats: [],
          leftFloorPlat: null,
          rightFloorPlat: null,
          gatePlat: null,
          interiorPlats: [],
          exitPlat: null
        }));

        // Starter Rooftop Terrace (permanent)
        state.platforms.push(createPlatform({
          cx: WORLD_W / 2,
          cy: 12,
          w: PLAY_R - PLAY_L,
          type: 'rooftop'
        }));

        generatePlatformsBounded(-2200);
      }

      function buildBossArena(ar) {
        if (!ar || ar.built) return;
        ar.built = true;
        const floorY = ar.floorY;
        const ceilY = ar.ceilY;

        // 5 well-positioned guaranteed approach platforms leading smoothly into the small center entrance
        const approachSpecs = [
          { dy: 350, cx: 165, w: 126, isSavePoint: true },  // 5th below (Next Boss spawn)
          { dy: 280, cx: 338, w: 120, isSavePoint: false }, // 4th below
          { dy: 210, cx: 160, w: 120, isSavePoint: false }, // 3rd below
          { dy: 142, cx: 336, w: 120, isSavePoint: false }, // 2nd below
          { dy: 76,  cx: WORLD_W / 2, w: 136, isSavePoint: false } // 1st below (directly lined up for center gap)
        ];
        ar.approachPlats = [];
        for (let i = 0; i < approachSpecs.length; i++) {
          const sp = approachSpecs[i];
          const pl = createPlatform({
            cx: sp.cx,
            cy: floorY + sp.dy,
            w: sp.w,
            type: 'standard',
            angle: 0,
            isSavePoint: sp.isSavePoint,
            isWindSave: true, // permanent (no 5s crumble) so approach is clean & fair
            isBossApproach: true,
            bossIdx: ar.idx
          });
          pl.hasTimeout = false;
          state.platforms.push(pl);
          ar.approachPlats.push(pl);
        }

        // Split permanent boss floor leaving a small center entrance gap (ENTRANCE_GAP_W)
        const halfGap = ENTRANCE_GAP_W / 2;
        const leftEnd = WORLD_W / 2 - halfGap;
        const rightStart = WORLD_W / 2 + halfGap;
        const leftW = leftEnd - PLAY_L;
        const rightW = PLAY_R - rightStart;

        const leftFloor = createPlatform({
          cx: PLAY_L + leftW / 2,
          cy: floorY + 12,
          w: leftW,
          type: 'rooftop',
          isBossFloor: true,
          bossIdx: ar.idx
        });
        const rightFloor = createPlatform({
          cx: rightStart + rightW / 2,
          cy: floorY + 12,
          w: rightW,
          type: 'rooftop',
          isBossFloor: true,
          bossIdx: ar.idx
        });
        // Gate slab sits inside the small entrance gap, initially open (collapsed: true), seals shut on entry
        const gatePlat = createPlatform({
          cx: WORLD_W / 2,
          cy: floorY + 12,
          w: ENTRANCE_GAP_W + 4,
          type: 'rooftop',
          isBossFloor: true,
          isBossGate: true,
          bossIdx: ar.idx,
          collapsed: true
        });
        gatePlat.hasTimeout = false;
        state.platforms.push(leftFloor, rightFloor, gatePlat);
        ar.leftFloorPlat = leftFloor;
        ar.rightFloorPlat = rightFloor;
        ar.gatePlat = gatePlat;

        // Boss-specific interior arena platforms (parameterized by floorY)
        ar.interiorPlats = [];
        if (ar.kind === 'phantom') {
          const pCover = createPlatform({
            cx: WORLD_W / 2,
            cy: floorY - 96,
            w: 116,
            type: 'moving',
            moveRange: 172,
            moveSpeed: 0.72,
            movePhase: 0,
            bossIdx: ar.idx
          });
          pCover.hasTimeout = false;
          state.platforms.push(pCover);
          ar.interiorPlats.push(pCover);
        } else {
          const wallGap = BALL_R * 2 + 10;
          const tiers = ar.kind === 'splitter' ? [-110, -220] : [-84, -152, -220, -286];
          for (let t = 0; t < tiers.length; t++) {
            const cy = floorY + tiers[t] + (Math.random() - 0.5) * 16;
            const w = Math.round(96 + Math.random() * 28);
            const minX = PLAY_L + w / 2 + wallGap;
            const maxX = PLAY_R - w / 2 - wallGap;
            let cx = t % 2 === 0
              ? clamp(PLAY_L + 115 + Math.random() * 50, minX, maxX)
              : clamp(PLAY_R - 115 - Math.random() * 50, minX, maxX);

            let type = 'standard';
            let angle = 0;
            let moveRange = 0;
            let moveSpeed = 0;
            let maxSeesawRad = MAX_SEESAW_RAD;
            let seesawTiltSpd = SEESAW_MAX_TILT_SPD;
            const r = Math.random();
            if (r < 3 / 20) {
              type = 'slope';
              const deg = 4 + Math.random() * 14;
              angle = (Math.random() < 0.5 ? -1 : 1) * (deg * Math.PI / 180);
            } else if (r < 5 / 20) {
              type = 'moving';
              const maxAllowed = Math.max(20, (PLAY_R - PLAY_L - w - wallGap * 2) * 0.28);
              moveRange = Math.min(maxAllowed, 28 + Math.random() * 44);
              cx = clamp(cx, PLAY_L + w / 2 + moveRange + wallGap, PLAY_R - w / 2 - moveRange - wallGap);
              moveSpeed = 0.65 + Math.random() * 0.95;
            } else if (r < 7 / 20) {
              type = 'seesaw';
              maxSeesawRad = (9 + Math.random() * 8) * Math.PI / 180;
              seesawTiltSpd = 0.16 + Math.random() * 0.16;
            } else if (r < 11 / 20) {
              type = 'glass';
            } else if (r < 13 / 20) {
              type = 'sticky';
            }
            const pl = createPlatform({
              cx, cy, w, type, angle,
              moveRange, moveSpeed, movePhase: Math.random() * Math.PI * 2,
              maxSeesawRad, seesawTiltSpd,
              bossIdx: ar.idx
            });
            state.platforms.push(pl);
            ar.interiorPlats.push(pl);
          }
        }

        // Guaranteed exit platform right above the ceiling so climbing continues smoothly after boss defeat
        const exitPlat = createPlatform({
          cx: WORLD_W / 2,
          cy: ceilY - 64,
          w: 132,
          type: 'standard',
          isWindSave: true,
          bossIdx: ar.idx
        });
        exitPlat.hasTimeout = false;
        state.platforms.push(exitPlat);
        ar.exitPlat = exitPlat;

        state.highestPlatformY = Math.min(state.highestPlatformY, ceilY - 64);
      }

      function generatePlatformsBounded(targetY) {
        const BASE_W = 145;
        for (let iter = 0; iter < 64 && state.highestPlatformY > targetY; iter++) {
          // Check if we're approaching an unbuilt boss arena
          const nextArena = state.bossArenas.find(a => !a.built);
          if (nextArena && state.highestPlatformY <= nextArena.floorY + 435) {
            buildBossArena(nextArena);
            continue;
          }
          const approxM = Math.max(0, Math.round(-state.highestPlatformY / 25));
          let widthRatio;
          if (approxM < 2000) {
            widthRatio = Math.max(0.50, 1.0 - Math.floor(approxM / 200) * 0.05);
          } else if (approxM < 7000) {
            widthRatio = 0.50;
          } else {
            widthRatio = 0.40;
          }

          // More platforms as width shrinks (+15% / +20% / +30%), reduced 30% across the board
          const densityMult = widthRatio <= 0.40 ? 1.30 : (widthRatio <= 0.50 ? 1.20 : (widthRatio <= 0.60 ? 1.15 : 1.0));
          const stepY = (74 + Math.random() * 34) / (densityMult * 0.70);
          const nextY = state.highestPlatformY - stepY;
          if (nextArena && nextY <= nextArena.floorY + 415) {
            buildBossArena(nextArena);
            continue;
          }
          const heightM = Math.max(0, Math.round(-nextY / 25));

          // Re-evaluate exact width at nextY altitude
          if (heightM < 2000) {
            widthRatio = Math.max(0.50, 1.0 - Math.floor(heightM / 200) * 0.05);
          } else if (heightM < 7000) {
            widthRatio = 0.50;
          } else {
            widthRatio = 0.40;
          }
          const w = Math.round(BASE_W * widthRatio);

          const wallGap = BALL_R * 2 + 10;
          const minX = PLAY_L + w / 2 + wallGap;
          const maxX = PLAY_R - w / 2 - wallGap;

          // Scatter platforms across full width without lining up in vertical columns
          const recent = state.platforms.slice(-4);
          let bestCx = (minX + maxX) * 0.5;
          let bestScore = -Infinity;
          for (let c = 0; c < 14; c++) {
            const cand = minX + Math.random() * Math.max(1, maxX - minX);
            let score = Math.random() * 18;
            for (let k = 0; k < recent.length; k++) {
              const rp = recent[recent.length - 1 - k];
              if (rp.type === 'rooftop') continue;
              const dx = Math.abs(cand - rp.cx);
              if (k === 0) {
                const minSep = Math.max(70, w * 0.75);
                score += dx < minSep ? (dx - minSep) * 3.0 : Math.min(dx, 180) * 0.55;
              } else if (k === 1) {
                const minSep2 = Math.max(55, w * 0.55);
                score += dx < minSep2 ? (dx - minSep2) * 1.8 : Math.min(dx, 140) * 0.25;
              } else {
                score += dx < 45 ? (dx - 45) * 0.9 : 0;
              }
            }
            if (score > bestScore) {
              bestScore = score;
              bestCx = cand;
            }
          }
          let cx = Math.max(minX, Math.min(maxX, bestCx));

          let type = 'standard';
          let angle = 0;
          let moveRange = 0;
          let moveSpeed = 0;
          let maxSeesawRad = MAX_SEESAW_RAD;
          let seesawTiltSpd = SEESAW_MAX_TILT_SPD;
          const genIdx = state.nextPlatId - 1; // 1-based index of generated platforms (excluding starter rooftop)
          while (state.nextWindSaveZone <= 16 && state.nextWindSaveZone % 4 === 0) state.nextWindSaveZone++;
          const isWindSave = heightM >= state.nextWindSaveZone * WIND_INTERVAL_M - 12;
          const isWallAnchor = !isWindSave && (genIdx > 0 && genIdx % 10 === 0);
          const isSavePoint = isWindSave || (genIdx > 0 && genIdx % 20 === 0);
          let platW = w;

          if (isWindSave) {
            state.nextWindSaveZone++;
            type = 'standard';
            angle = 0;
            platW = Math.max(w, 112);
            cx = clamp(cx, PLAY_L + platW / 2 + wallGap, PLAY_R - platW / 2 - wallGap);
          } else if (isWallAnchor) {
            // Every 10th platform: flat (no slope/seesaw/moving) and flush directly against a random wall (50/50)
            const wallLeft = Math.random() < 0.5;
            cx = wallLeft ? (PLAY_L + w / 2) : (PLAY_R - w / 2);
            const wt = Math.random();
            type = wt < 0.55 ? 'standard' : (wt < 0.80 ? 'glass' : 'sticky');
            angle = 0;
          } else if (heightM >= 3) {
            // Exact spawn distribution out of 20:
            // 3/20 angled (slope), 2/20 moving, 2/20 seesaw, 4/20 glass, 2/20 sticky, 7/20 standard
            const r = Math.random();
            if (r < 3 / 20) {
              type = 'slope';
              // Wide randomized angle between 4° and 21°, random left or right tilt
              const deg = 4 + Math.random() * 17;
              angle = (Math.random() < 0.5 ? -1 : 1) * (deg * Math.PI / 180);
            } else if (r < 5 / 20) {
              type = 'moving';
              const maxAllowed = Math.max(20, (PLAY_R - PLAY_L - w - wallGap * 2) * 0.28);
              moveRange = Math.min(maxAllowed, 30 + Math.random() * 54);
              cx = Math.max(PLAY_L + w / 2 + moveRange + wallGap, Math.min(PLAY_R - w / 2 - moveRange - wallGap, cx));
              moveSpeed = 0.65 + Math.random() * 1.15;
            } else if (r < 7 / 20) {
              type = 'seesaw';
              maxSeesawRad = (9 + Math.random() * 10) * Math.PI / 180;
              seesawTiltSpd = 0.16 + Math.random() * 0.20;
            } else if (r < 11 / 20) {
              type = 'glass';
            } else if (r < 13 / 20) {
              type = 'sticky';
            }
          }

          const prevGenerated = state.platforms[state.platforms.length - 1];
          if (type === 'sticky' && prevGenerated && prevGenerated.type === 'sticky') {
            type = 'standard';
          }

          const newPl = createPlatform({
            cx, cy: nextY, w: platW, type, angle,
            moveRange, moveSpeed, movePhase: Math.random() * Math.PI * 2,
            maxSeesawRad, seesawTiltSpd, isSavePoint, isWindSave
          });
          state.platforms.push(newPl);
          if (genIdx >= state.nextHealthPlatIdx) {
            state.perks.push({
              id: genIdx * 1000 + 777,
              type: 'heart',
              x: clamp(newPl.cx, PLAY_L + 28, PLAY_R - 28),
              y: newPl.cy - 34,
              baseY: newPl.cy - 34,
              r: 13,
              phase: Math.random() * Math.PI * 2,
              collected: false
            });
            state.nextHealthPlatIdx = genIdx + 35 + Math.floor(Math.random() * 6);
          } else {
            maybeSpawnPerkForPlatform(newPl, genIdx);
          }
          state.highestPlatformY = nextY;
        }
      }

      // =========================================================================
      // 7. HELPERS: CLAMP, VFX, SCORING, INPUT CLEANUP
      // =========================================================================
      function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
      }

      function getWindZone(zoneIdx) {
        if (!state.windZones[zoneIdx]) {
          state.windZones[zoneIdx] = WIND_DIRS[Math.floor(Math.random() * WIND_DIRS.length)];
          _emitBallTrigger('wind');
        }
        return state.windZones[zoneIdx];
      }

      function getActiveWindAtY(y) {
        if (state.activeBossIdx >= 0) return null;
        const hM = -y / 25;
        if (hM < WIND_INTERVAL_M) return null;
        const zoneIdx = Math.floor(hM / WIND_INTERVAL_M);
        if (zoneIdx <= 16 && zoneIdx % 4 === 0) return null; // keep 1km–4km boss arenas wind-free
        const inZoneM = hM - zoneIdx * WIND_INTERVAL_M;
        if (inZoneM < 0 || inZoneM > WIND_SPAN_M) return null;
        return getWindZone(zoneIdx);
      }

      function spawnCrumbleShards(pl, count = 2, burst = false) {
        if (!state.crumbleShards) state.crumbleShards = [];
        const isGlass = pl.type === 'glass';
        const palette = isGlass
          ? ['rgba(165,243,252,0.92)', 'rgba(56,189,248,0.88)', 'rgba(224,242,254,0.95)']
          : ['#475569', '#334155', '#64748b', '#1e293b'];
        const c = Math.cos(pl.angle || 0), si = Math.sin(pl.angle || 0);
        for (let i = 0; i < count; i++) {
          const lx = (Math.random() - 0.5) * (pl.w - 10);
          const ly = burst ? (Math.random() - 0.5) * pl.h : pl.hh - 1;
          const sx = pl.cx + lx * c - ly * si;
          const sy = pl.cy + lx * si + ly * c;
          state.crumbleShards.push({
            x: sx, y: sy,
            vx: burst ? (lx * 1.4 + (Math.random() - 0.5) * 90) : (Math.random() - 0.5) * 34,
            vy: burst ? (-45 - Math.random() * 85) : (18 + Math.random() * 36),
            w: burst ? (6 + Math.random() * 10) : (3 + Math.random() * 5),
            h: burst ? (5 + Math.random() * 7) : (3 + Math.random() * 4),
            rot: Math.random() * Math.PI * 2,
            vrot: (Math.random() - 0.5) * (burst ? 9.5 : 6.0),
            color: palette[Math.floor(Math.random() * palette.length)],
            stroke: isGlass ? 'rgba(224,242,254,0.9)' : 'rgba(15,23,42,0.8)',
            life: burst ? (0.75 + Math.random() * 0.55) : (0.45 + Math.random() * 0.35),
            maxLife: burst ? 1.3 : 0.8
          });
        }
        if (state.crumbleShards.length > 140) state.crumbleShards.splice(0, state.crumbleShards.length - 140);
      }

      function spawnParticles(x, y, color, count = 10, speed = 150) {
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = speed * (0.3 + Math.random() * 0.8);
          state.particles.push({
            x, y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 35,
            life: 0.22 + Math.random() * 0.26,
            maxLife: 0.48,
            size: 2 + Math.random() * 2.8,
            color
          });
        }
        if (state.particles.length > 160) state.particles.splice(0, state.particles.length - 160);
      }

      function spawnPopup(x, y, text, color = '#ffffff', size = 14) {
        if (!Number.isFinite(x) || !Number.isFinite(y)) return;
        state.popups.push({ x, y, text, color, size, vy: -46, life: 0.95, maxLife: 0.95 });
      }

      function addPot(base) {
        const mult = (state.activePerks && state.activePerks.surge > 0 ? 2.0 : 1.0);
        const gained = Math.round(base * state.flowMult * mult);
        state.unbankedPot += gained;
        const total = state.bankedScore + state.unbankedPot;
        if (total > state.bestScore) {
          state.bestScore = total;
          try { localStorage.setItem(BEST_KEY, String(state.bestScore)); } catch (_) {}
        }
        return gained;
      }

      function _emitBallTrigger(tag) {
        if (typeof window !== 'undefined' && window.donationManager && typeof window.donationManager.queueBallClimbTrigger === 'function') {
          window.donationManager.queueBallClimbTrigger(tag);
        }
      }

      function bumpFlow(delta) {
        state.flowMult = clamp(+(state.flowMult + delta).toFixed(2), 1.0, 6.0);
        if (state.flowMult > state.peakMult) state.peakMult = state.flowMult;
        if (state.flowMult >= 2.5) _emitBallTrigger('highFlow');
        else if (-state.ball.y / 25 >= 500) _emitBallTrigger('climb');
      }

      function isChargingHeld() {
        return input.keyCharge || input.chargeBtnPtr !== null;
      }

      function clearAllInputs() {
        input.keyLeft = false;
        input.keyRight = false;
        input.keyCharge = false;
        input.btnLeftPtr = null;
        input.btnRightPtr = null;
        input.canvasSwipePtr = null;
        input.chargeBtnPtr = null;
        btnAimLeft.classList.remove('pressed');
        btnAimRight.classList.remove('pressed');
        btnCharge.classList.remove('pressed');
        chargeFillBg.style.height = '0%';
        chargeBtnTxt.textContent = '⚡ HOLD TO CHARGE';
        if (state.ball.isCharging && state.mode === 'PLAYING' && (state.ball.onPlatform || state.ball.coyoteTimer > 0 || state.ball.stuckTimer >= 0.40)) {
          launchBall();
        } else {
          state.ball.isCharging = false;
          state.ball.charge = 0;
          SFX.stopCharge();
        }
      }


      // =========================================================================
      // 7B. BOSS ARENAS (1km PHANTOM -> 2km IRON ORB -> 3km CAT -> 4km SPLITTER)
      // =========================================================================
      function getActiveArena() {
        return state.activeBossIdx >= 0 ? state.bossArenas[state.activeBossIdx] : null;
      }

      function enterBossArena(idx) {
        const ar = state.bossArenas[idx];
        if (!ar || ar.sealed || ar.defeated) return;
        ar.sealed = true;
        if (ar.gatePlat) {
          ar.gatePlat.collapsed = false;
          ar.gatePlat.touched = false;
        }
        state.activeBossIdx = idx;
        state.bossType = ar.kind;
        state.arenaCleared = false;
        state.bossClearBannerTimer = 0;
        state.bossSpikes = [];
        state.phantomTrail = [];
        bossHud.classList.remove('hidden');

        SFX.bonk();
        SFX.bank();
        state.shake = Math.max(state.shake, 10);
        spawnParticles(WORLD_W / 2, ar.floorY, ar.accent, 24, 210);
        spawnPopup(WORLD_W / 2, ar.floorY - 46, `🔒 ${ar.name} — ENTRANCE SEALED!`, ar.accent, 15);

        if (ar.kind === 'phantom') spawnPhantom(ar);
        else if (ar.kind === 'iron_orb') spawnIronOrb(ar);
        else if (ar.kind === 'cat') spawnCatBoss(ar);
        else if (ar.kind === 'splitter') spawnSplitterBoss(ar);
      }

      function completeBossArena(ar, bonusPts, label, burstColor1, burstColor2) {
        if (!ar) return;
        ar.defeated = true;
        state.arenaCleared = true;
        state.boss = null;
        state.bossSpikes = [];
        state.activeBossIdx = -1;
        state.bossType = null;
        overlayCatQa.classList.add('hidden');
        SFX.perfect();
        state.shake = 16;
        const bonus = addPot(bonusPts);
        state.bankedScore += state.unbankedPot;
        state.unbankedPot = 0;
        if (state.lives < MAX_LIVES) state.lives++;
        updateHUD();
        const py = ar.kind === 'cat' ? state.ball.y : (ar.floorY - 190);
        spawnParticles(WORLD_W / 2, py, burstColor1, 36, 280);
        spawnParticles(WORLD_W / 2, py, burstColor2, 26, 240);
        spawnPopup(WORLD_W / 2, py - 24, `${label} (+${bonus})`, '#34d399', 17);
        state.bossClearBannerTimer = 2.6;
        syncBossHud();
      }

      function ensureTowerUpTo(targetY) {
        let safety = 0;
        while (state.highestPlatformY > targetY && safety < 260) {
          generatePlatformsBounded(targetY);
          safety++;
        }
      }

      function goNearNextBoss() {
        SFX.init();
        SFX.click();
        clearAllInputs();
        overlayStart.classList.add('hidden');
        overlayPause.classList.add('hidden');
        overlaySector.classList.add('hidden');
        overlaySavepoint.classList.add('hidden');
        overlayGameover.classList.add('hidden');
        overlayCatQa.classList.add('hidden');

        // Pick next boss cleanly: if currently fighting or near one, advance cursor; otherwise pick next undefeated
        let idx;
        if (state.activeBossIdx >= 0) {
          idx = (state.activeBossIdx + 1) % BOSS_SCHEDULE.length;
        } else {
          idx = state.testBossCursor % BOSS_SCHEDULE.length;
        }
        state.testBossCursor = (idx + 1) % BOSS_SCHEDULE.length;

        const targetDef = BOSS_SCHEDULE[idx];
        // Build tower up past the target arena cleanly (skipping intermediate random clutter if jumping far)
        if (state.highestPlatformY > targetDef.floorY + 600) {
          state.highestPlatformY = targetDef.floorY + 520;
        }
        // Build any prior arenas' flags cleanly? Only build the target arena directly if far ahead
        const ar = state.bossArenas[idx];
        if (!ar.built) {
          buildBossArena(ar);
        }
        // Reset target arena so user can test approach -> entrance jump -> seal -> fight!
        ar.sealed = false;
        ar.defeated = false;
        if (ar.gatePlat) {
          ar.gatePlat.collapsed = true;
          ar.gatePlat.touched = false;
        }
        ar.approachPlats.forEach(p => { p.collapsed = false; p.touched = false; p.holdTimer = p.maxHold; });
        ar.interiorPlats.forEach(p => { p.collapsed = false; p.touched = false; p.holdTimer = p.maxHold; p.angle = p.baseAngle; });

        // Clear any currently active boss
        state.activeBossIdx = -1;
        state.bossType = null;
        state.boss = null;
        state.bossSpikes = [];
        state.phantomTrail = [];
        state.arenaCleared = true;
        state.bossClearBannerTimer = 0;
        bossHud.classList.add('hidden');

        // Ensure platforms exist above exit too
        ensureTowerUpTo(ar.ceilY - 600);

        // Spawn ball on the 5th platform beneath the boss entrance
        const spawnPlat = ar.approachPlats[0];
        const b = state.ball;
        b.x = spawnPlat.cx;
        b.y = spawnPlat.cy - spawnPlat.hh - BALL_R;
        b.vx = 0;
        b.vy = 0;
        b.localX = 0;
        b.tangentVel = 0;
        b.gripTimer = 0.2;
        b.onPlatform = spawnPlat;
        b.ignorePlatId = -1;
        b.ignorePlatTimer = 0;
        b.aimDeg = 0;
        b.isCharging = false;
        b.charge = 0;
        b.overchargeHold = 0;
        b.chargeCancelled = false;
        b.coyoteTimer = 0;
        b.stuckTimer = 0;
        b.invulnTimer = 0.8;
        b.dodgeIframeTimer = 0;
        b.lastPlatformId = spawnPlat.id;
        b.launchPlatId = spawnPlat.id;
        b.trail = [];

        if (state.lives <= 0) state.lives = MAX_LIVES;
        state.lastSavePlatId = spawnPlat.id;
        state.saveRestoreOffered = false;
        state.camY = b.y - state.ch * 0.14;
        state.mode = 'PLAYING';
        updateHUD();
        spawnParticles(b.x, b.y, ar.accent, 18, 170);
        spawnPopup(b.x, b.y - 34, `🎯 ${ar.name} (${ar.altM}m) — 5 PLATFORMS BELOW`, ar.accent, 13);
      }

      function hurtPlayerFromBoss(b, pushX, pushY, label = 'SPIKED! -1 ♥') {
        if (b.invulnTimer > 0 || state.mode !== 'PLAYING') return;
        _emitBallTrigger('boss');
        SFX.lifeLost();
        b.invulnTimer = 1.2;
        if (!_noLifeDeplete()) state.lives--;
        state.shake = 10;
        state.recoveryFlash = 0.44;
        b.vx = pushX;
        b.vy = pushY;
        b.onPlatform = null;
        b.coyoteTimer = 0;
        b.isCharging = false;
        b.charge = 0;
        b.overchargeHold = 0;
        b.chargeCancelled = false;
        chargeFillBg.style.height = '0%';
        chargeBtnTxt.textContent = '⚡ HOLD TO CHARGE';
        SFX.stopCharge();
        spawnParticles(b.x, b.y, '#f43f5e', 18, 190);
        spawnPopup(b.x, b.y - 24, label, '#f43f5e', 15);
        updateHUD();
        if (!_noLifeDeplete() && state.lives <= 0) {
          state.mode = 'GAMEOVER';
          overlayCatQa.classList.add('hidden');
          const finalTotal = state.bankedScore + state.unbankedPot;
          if (finalTotal > state.bestScore) {
            state.bestScore = finalTotal;
            try { localStorage.setItem(BEST_KEY, String(state.bestScore)); } catch (_) {}
          }
          goScore.textContent = finalTotal.toLocaleString();
          goHeight.textContent = `${state.peakHeightM}m`;
          goMult.textContent = `${state.peakMult.toFixed(1)}x`;
          goBest.textContent = state.bestScore.toLocaleString();
          overlayGameover.classList.remove('hidden');
        }
      }

      // ---- BOSS 1 (1,000m): THE PHANTOM ----
      const PHANTOM_LASER_ANGLES = [
        Math.PI * 0.5 - 0.62,
        Math.PI * 0.5 - 0.31,
        Math.PI * 0.5,
        Math.PI * 0.5 + 0.31,
        Math.PI * 0.5 + 0.62
      ];

      function spawnPhantom(ar) {
        state.boss = {
          kind: 'phantom',
          x: WORLD_W / 2,
          y: ar.floorY - 212,
          baseY: ar.floorY - 212,
          vx: 0,
          vy: 0,
          r: 30,
          hp: 10,
          maxHp: 10,
          driftPhase: 0,
          aimLockTimer: 0,
          dodgeCooldown: 0,
          dodgeTimer: 0,
          dodgeTargetX: WORLD_W / 2,
          laserCooldown: 4.2,
          laserState: 'idle',
          laserTimer: 0,
          laserX: WORLD_W / 2,
          laserEndY: ar.floorY,
          laserBeams: [],
          hitFlash: 0,
          hitGraceTimer: 0,
          rot: 0,
          eyeAngle: Math.PI * 0.5
        };
        syncBossHud();
      }

      function doesAimPathHitBoss(b, be, ar) {
        if (!b.onPlatform && b.coyoteTimer <= 0) return false;
        const rad = (b.aimDeg - 90) * (Math.PI / 180);
        const pct = b.isCharging ? Math.max(0.12, b.charge) : 0.72;
        const boostMult = (state.activePerks && state.activePerks.rocket > 0) ? 1.38 : 1.0;
        const spd = (MIN_LAUNCH_SPD + pct * (MAX_LAUNCH_SPD - MIN_LAUNCH_SPD)) * boostMult;
        let px = b.x, py = b.y;
        let vx = Math.cos(rad) * spd;
        let vy = Math.sin(rad) * spd;
        const simDt = 0.016;
        const hitR = be.r + BALL_R + 18;
        for (let s = 0; s < 52; s++) {
          vy = Math.min(760, vy + GRAVITY * simDt);
          px += vx * simDt;
          py += vy * simDt;
          if (px - BALL_R < PLAY_L) { px = PLAY_L + BALL_R; vx = Math.abs(vx) * 0.72; }
          else if (px + BALL_R > PLAY_R) { px = PLAY_R - BALL_R; vx = -Math.abs(vx) * 0.72; }
          if (py - BALL_R < ar.ceilY) { py = ar.ceilY + BALL_R; vy = Math.abs(vy) * 0.55; }
          if (Math.hypot(px - be.x, py - be.y) <= hitR) return true;
          if (py > ar.floorY) break;
        }
        return false;
      }

      function triggerPhantomDodge(be, reasonText, canHeal = false) {
        let healed = false;
        if (canHeal && be.hitGraceTimer <= 0 && be.hp < be.maxHp) {
          be.hp = Math.min(be.maxHp, be.hp + 1);
          healed = true;
        }
        const pad = be.r + 22;
        let targetX;
        if (be.x < WORLD_W * 0.5) {
          targetX = WORLD_W * 0.58 + Math.random() * (PLAY_R - pad - WORLD_W * 0.58);
        } else {
          targetX = PLAY_L + pad + Math.random() * (WORLD_W * 0.42 - (PLAY_L + pad));
        }
        be.dodgeTargetX = clamp(targetX, PLAY_L + pad, PLAY_R - pad);
        be.dodgeTimer = 0.24;
        be.dodgeCooldown = 0.55;
        be.aimLockTimer = 0;
        SFX.tone('sine', 680, 260, 0.14, 0.09);
        SFX.noise(0.10, 2200, 0.06);
        spawnParticles(be.x, be.y, healed ? '#34d399' : '#7dd3fc', 14, 160);
        if (reasonText) {
          const label = healed ? `${reasonText} +1 HP` : reasonText;
          spawnPopup(be.x, be.y - be.r - 14, label, healed ? '#34d399' : '#7dd3fc', 13);
        }
      }

      function computePhantomLaserBeams(be, ar) {
        const beams = [];
        for (let k = 0; k < PHANTOM_LASER_ANGLES.length; k++) {
          const ang = PHANTOM_LASER_ANGLES[k];
          const dx = Math.cos(ang);
          const dy = Math.sin(ang);
          const ox = be.x + dx * (be.r - 2);
          const oy = be.y + dy * (be.r - 2);
          let bestT = (ar.floorY - oy) / dy;
          let hitPlatform = false;

          if (dx < -1e-4) {
            const tw = (PLAY_L - ox) / dx;
            if (tw > 0 && tw < bestT) bestT = tw;
          } else if (dx > 1e-4) {
            const tw = (PLAY_R - ox) / dx;
            if (tw > 0 && tw < bestT) bestT = tw;
          }

          for (let i = 0; i < ar.interiorPlats.length; i++) {
            const pl = ar.interiorPlats[i];
            if (pl.collapsed) continue;
            const topY = pl.cy - pl.hh;
            if (topY <= oy) continue;
            const tp = (topY - oy) / dy;
            if (tp > 0 && tp < bestT) {
              const hx = ox + dx * tp;
              if (hx >= pl.cx - pl.hw - 4 && hx <= pl.cx + pl.hw + 4) {
                bestT = tp;
                hitPlatform = true;
              }
            }
          }

          beams.push({ ox, oy, ex: ox + dx * bestT, ey: oy + dy * bestT, hitPlatform });
        }
        return beams;
      }

      function updatePhantom(dt, ar) {
        const b = state.ball;
        b.invulnTimer = Math.max(0, b.invulnTimer - dt);
        for (let i = state.phantomTrail.length - 1; i >= 0; i--) {
          state.phantomTrail[i].life -= dt;
          if (state.phantomTrail[i].life <= 0) state.phantomTrail.splice(i, 1);
        }
        const be = state.boss;
        if (!be) return;

        be.hitFlash = Math.max(0, be.hitFlash - dt);
        be.hitGraceTimer = Math.max(0, be.hitGraceTimer - dt);
        be.dodgeCooldown = Math.max(0, be.dodgeCooldown - dt);
        be.rot += dt * 1.1;

        const targetEye = Math.atan2(b.y - be.y, b.x - be.x);
        let eyeDiff = ((targetEye - be.eyeAngle) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
        be.eyeAngle += eyeDiff * Math.min(1, dt * 7);

        if (be.laserState === 'idle') {
          be.laserCooldown -= dt;
          if (be.laserCooldown <= 0 && be.dodgeTimer <= 0) {
            be.laserState = 'pulsate';
            be.laserTimer = 1.25;
            be.laserX = be.x;
            SFX.tone('sine', 220, 620, 0.35, 0.08);
          }
        } else if (be.laserState === 'pulsate') {
          be.laserTimer -= dt;
          if (be.laserTimer > 0.52) {
            const desiredX = clamp(b.x, PLAY_L + be.r + 16, PLAY_R - be.r - 16);
            be.x += (desiredX - be.x) * Math.min(1, dt * 2.4);
          }
          be.laserX = be.x;
          be.laserBeams = computePhantomLaserBeams(be, ar);
          if (be.laserTimer <= 0) {
            be.laserState = 'firing';
            be.laserTimer = 0.90;
            SFX.tone('sawtooth', 520, 180, 0.25, 0.12);
            SFX.noise(0.22, 1600, 0.08);
            state.shake = Math.max(state.shake, 7);
          }
        } else if (be.laserState === 'firing') {
          be.laserTimer -= dt;
          be.laserX = be.x;
          be.laserBeams = computePhantomLaserBeams(be, ar);

          const beamHalfW = 8.5;
          for (let k = 0; k < be.laserBeams.length; k++) {
            const bm = be.laserBeams[k];
            if (bm.hitPlatform && Math.random() < 0.45) {
              spawnParticles(bm.ex, bm.ey, '#fde047', 1, 100);
            }
            const segX = bm.ex - bm.ox;
            const segY = bm.ey - bm.oy;
            const segLenSq = segX * segX + segY * segY || 1;
            const u = clamp(((b.x - bm.ox) * segX + (b.y - bm.oy) * segY) / segLenSq, 0, 1);
            const cx = bm.ox + segX * u;
            const cy = bm.oy + segY * u;
            if (Math.hypot(b.x - cx, b.y - cy) < beamHalfW + BALL_R - 2) {
              const pushDir = b.x >= cx ? 1 : -1;
              hurtPlayerFromBoss(b, pushDir * 190, -180, 'LASER HIT! -1 ♥');
              break;
            }
          }

          if (be.laserTimer <= 0) {
            be.laserState = 'idle';
            be.laserBeams = [];
            be.laserCooldown = 4.0 + Math.random() * 1.4;
          }
        }

        if (b.onPlatform || b.coyoteTimer > 0) {
          if (doesAimPathHitBoss(b, be, ar)) {
            be.aimLockTimer += dt;
          } else {
            be.aimLockTimer = Math.max(0, be.aimLockTimer - dt * 5.0);
          }
        }

        if (be.dodgeTimer > 0) {
          be.dodgeTimer -= dt;
          state.phantomTrail.push({ x: be.x, y: be.y, r: be.r, life: 0.22, maxLife: 0.22 });
          be.x += (be.dodgeTargetX - be.x) * Math.min(1, dt * 19);
        } else if (be.laserState === 'idle') {
          be.driftPhase += dt * 0.95;
          const hoverX = WORLD_W / 2 + Math.sin(be.driftPhase) * 145;
          be.x += (hoverX - be.x) * Math.min(1, dt * 1.5);
          be.y = be.baseY + Math.sin(be.driftPhase * 1.8) * 12;

          if (be.dodgeCooldown <= 0 && !b.onPlatform && b.coyoteTimer <= 0 && be.hitGraceTimer <= 0) {
            const dxA = be.x - b.x;
            const dyA = be.y - b.y;
            const dA = Math.hypot(dxA, dyA) || 1;
            const closingSpd = (b.vx * dxA + b.vy * dyA) / dA;
            if (dA < 135 && closingSpd > 80) {
              if (b.lastLaunchAimLocked) {
                triggerPhantomDodge(be, 'DODGED!', true);
              } else if (b.lastLaunchCharge < 0.96) {
                triggerPhantomDodge(be, 'NEED FULL CHARGE!', true);
              }
            }
          }
        } else {
          be.y = be.baseY + Math.sin(state.time * 2.5) * 6;
        }

        const dx = b.x - be.x;
        const dy = b.y - be.y;
        const dist = Math.hypot(dx, dy);
        if (dist < be.r + BALL_R && be.dodgeTimer <= 0) {
          if (!b.onPlatform && be.hitGraceTimer <= 0 && be.dodgeCooldown <= 0 && be.laserState !== 'firing' && (b.lastLaunchAimLocked || b.lastLaunchCharge < 0.96)) {
            triggerPhantomDodge(be, b.lastLaunchAimLocked ? 'DODGED!' : 'NEED FULL CHARGE!', true);
          } else {
            const nx = dist > 1e-4 ? dx / dist : 0;
            const ny = dist > 1e-4 ? dy / dist : 1;
            const pen = (be.r + BALL_R + 1.5) - dist;
            b.x = clamp(b.x + nx * pen, PLAY_L + BALL_R, PLAY_R - BALL_R);
            b.y = Math.min(ar.floorY - BALL_R, b.y + ny * pen);

            const isLaserCounter = (be.laserState === 'firing');
            if (!b.onPlatform && be.hitGraceTimer <= 0 && b.lastLaunchCharge >= 0.96 && (!b.lastLaunchAimLocked || isLaserCounter)) {
              const isBankCrit = !!b.bouncedWallInAir;
              const dmg = isLaserCounter ? 2 : (isBankCrit ? 2 : 1);
              be.hp = Math.max(0, be.hp - dmg);
              be.hitFlash = 0.30;
              be.hitGraceTimer = 2.0;
              be.laserState = 'idle';
              be.laserBeams = [];
              be.laserCooldown = 3.2;
              state.hitstop = 0.06;
              state.shake = Math.max(state.shake, (isLaserCounter || isBankCrit) ? 13 : 9);

              const awayDir = Math.abs(nx) > 0.18 ? Math.sign(nx) : (b.x < WORLD_W * 0.5 ? 1 : -1);
              b.vx = awayDir * 240;
              b.vy = Math.min(-240, ny * 260);
              b.bouncedWallInAir = false;
              b.onPlatform = null;
              b.coyoteTimer = 0;

              if (isLaserCounter) {
                SFX.bank(); SFX.perfect();
                const pts = addPot(500);
                spawnPopup(be.x, be.y - be.r - 18, `LASER COUNTER -2! (+${pts})`, '#f43f5e', 16);
                spawnParticles(b.x, b.y, '#f43f5e', 26, 250);
              } else if (isBankCrit) {
                SFX.bank(); SFX.perfect();
                const pts = addPot(450);
                spawnPopup(be.x, be.y - be.r - 18, `FULL CRIT -2! (+${pts})`, '#38bdf8', 16);
                spawnParticles(b.x, b.y, '#38bdf8', 24, 240);
              } else {
                SFX.perfect();
                const pts = addPot(250);
                spawnPopup(be.x, be.y - be.r - 18, `DIRECT HIT! -1 (+${pts})`, '#fbbf24', 15);
                spawnParticles(b.x, b.y, '#fbbf24', 18, 200);
              }

              if (be.hp > 0) {
                triggerPhantomDodge(be, null, false);
              } else {
                completeBossArena(ar, 1200, 'THE PHANTOM DEFEATED!', '#38bdf8', '#c084fc');
                return;
              }
            } else {
              const vn = b.vx * nx + b.vy * ny;
              if (vn < 0) {
                b.vx -= 1.5 * vn * nx;
                b.vy -= 1.5 * vn * ny;
              }
            }
          }
        }
        syncBossHud();
      }

      function drawPhantomArena(ar) {
        if (!ar.defeated) {
          ctx.save();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.moveTo(PLAY_L, ar.ceilY);
          ctx.lineTo(PLAY_R, ar.ceilY);
          ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.restore();
        }
        for (let i = 0; i < state.phantomTrail.length; i++) {
          const tr = state.phantomTrail[i];
          const a = (tr.life / tr.maxLife) * 0.42;
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(tr.x, tr.y, tr.r * 0.92, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        const be = state.boss;
        if (!be || be.kind !== 'phantom') return;

        if (be.laserState === 'pulsate' && be.laserBeams && be.laserBeams.length) {
          const blink = 0.35 + 0.55 * Math.abs(Math.sin(state.time * 24));
          ctx.save();
          ctx.strokeStyle = be.laserTimer < 0.52 ? `rgba(244,63,94,${blink})` : `rgba(251,191,36,${blink})`;
          ctx.lineWidth = be.laserTimer < 0.52 ? 2.8 : 1.9;
          ctx.setLineDash([8, 6]);
          for (let k = 0; k < be.laserBeams.length; k++) {
            const bm = be.laserBeams[k];
            ctx.beginPath(); ctx.moveTo(bm.ox, bm.oy); ctx.lineTo(bm.ex, bm.ey); ctx.stroke();
          }
          ctx.setLineDash([]);
          ctx.restore();
        } else if (be.laserState === 'firing' && be.laserBeams && be.laserBeams.length) {
          ctx.save();
          ctx.lineCap = 'round';
          for (let k = 0; k < be.laserBeams.length; k++) {
            const bm = be.laserBeams[k];
            ctx.strokeStyle = 'rgba(244, 63, 94, 0.34)'; ctx.lineWidth = 22;
            ctx.beginPath(); ctx.moveTo(bm.ox, bm.oy); ctx.lineTo(bm.ex, bm.ey); ctx.stroke();
            ctx.strokeStyle = 'rgba(251, 113, 133, 0.80)'; ctx.lineWidth = 11;
            ctx.beginPath(); ctx.moveTo(bm.ox, bm.oy); ctx.lineTo(bm.ex, bm.ey); ctx.stroke();
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4.5;
            ctx.beginPath(); ctx.moveTo(bm.ox, bm.oy); ctx.lineTo(bm.ex, bm.ey); ctx.stroke();
            ctx.fillStyle = '#fef08a'; ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 14;
            ctx.beginPath(); ctx.arc(bm.ex, bm.ey, 8 + Math.sin(state.time * 40 + k) * 2.5, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
          }
          ctx.restore();
        }

        ctx.save();
        ctx.translate(be.x, be.y);
        let pulseScale = 1.0;
        if (be.laserState === 'pulsate') {
          const p = Math.sin((1.25 - be.laserTimer) * 24);
          pulseScale = 1.0 + p * 0.14;
          ctx.strokeStyle = `rgba(251,191,36,${0.4 + 0.5 * Math.abs(p)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, 0, be.r + 14 + p * 6, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.scale(pulseScale, pulseScale);

        ctx.save();
        ctx.rotate(be.rot);
        ctx.strokeStyle = be.laserState === 'firing' ? '#f43f5e' : 'rgba(125,211,252,0.72)';
        ctx.lineWidth = 2.4;
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * Math.PI * 2;
          ctx.beginPath(); ctx.arc(0, 0, be.r + 7, a - 0.35, a + 0.35); ctx.stroke();
        }
        ctx.restore();

        const isFlash = be.hitFlash > 0;
        const isLaser = be.laserState === 'pulsate' || be.laserState === 'firing';
        let c0 = '#e0f2fe', c1 = '#0284c7', c2 = '#1e1b4b', rim = '#38bdf8';
        if (isLaser) { c0 = '#fef08a'; c1 = '#e11d48'; c2 = '#4c0519'; rim = '#fb7185'; }
        if (isFlash) { c0 = '#ffffff'; c1 = '#fef08a'; c2 = '#38bdf8'; rim = '#ffffff'; }

        ctx.shadowColor = rim; ctx.shadowBlur = 18;
        const g = ctx.createRadialGradient(-be.r * 0.3, -be.r * 0.3, 3, 0, 0, be.r);
        g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, be.r, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = rim; ctx.stroke();
        ctx.shadowBlur = 0;

        if (be.hitGraceTimer > 0) {
          const ga = 0.35 + 0.35 * Math.abs(Math.sin(state.time * 18));
          ctx.strokeStyle = `rgba(226, 232, 240, ${ga})`;
          ctx.lineWidth = 3; ctx.setLineDash([6, 5]);
          ctx.beginPath(); ctx.arc(0, 0, be.r + 12, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        }

        const ex = Math.cos(be.eyeAngle) * (be.r * 0.32);
        const ey = Math.sin(be.eyeAngle) * (be.r * 0.32);
        ctx.fillStyle = '#020617';
        ctx.beginPath(); ctx.arc(ex, ey, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = isLaser ? '#fbbf24' : '#38bdf8';
        ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(ex + Math.cos(be.eyeAngle) * 2, ey + Math.sin(be.eyeAngle) * 2, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();
      }

      // ---- BOSS 2 (2,000m): THE IRON ORB ----
      function spawnIronOrb(ar) {
        state.boss = {
          kind: 'iron_orb',
          x: WORLD_W / 2,
          y: ar.floorY - 225,
          vx: 0,
          vy: 0,
          r: 34,
          hp: 5,
          maxHp: 5,
          phase: 'spiky',
          phaseTimer: 5.0,
          phaseDuration: 5.0,
          stayInPlace: false,
          spikeExt: 1.0,
          spikeGrace: 0,
          volleyCooldown: 2.4,
          pulsateTimer: 0,
          hitFlash: 0,
          rot: 0,
          eyeAngle: Math.PI * 0.5
        };
        syncBossHud();
      }

      function fireSpikeVolley(be, b) {
        const count = be.hp <= 2 ? 10 : 7;
        const aimToPlayer = Math.atan2(b.y - be.y, b.x - be.x);
        const speed = (255 + (be.maxHp - be.hp) * 14) * 0.70;
        for (let i = 0; i < count; i++) {
          const ang = aimToPlayer + (i / count) * Math.PI * 2;
          state.bossSpikes.push({
            x: be.x + Math.cos(ang) * (be.r + 6),
            y: be.y + Math.sin(ang) * (be.r + 6),
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            ang,
            r: 5.5
          });
        }
        SFX.bonk();
        state.shake = Math.max(state.shake, 6);
        spawnParticles(be.x, be.y, '#fbbf24', 14, 160);
      }

      function updateIronOrb(dt, ar) {
        const b = state.ball;
        b.invulnTimer = Math.max(0, b.invulnTimer - dt);

        for (let i = state.bossSpikes.length - 1; i >= 0; i--) {
          const sp = state.bossSpikes[i];
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          if (sp.x < PLAY_L || sp.x > PLAY_R || sp.y > ar.floorY + 6 || sp.y < ar.ceilY) {
            spawnParticles(sp.x, sp.y, '#fb7185', 4, 80);
            state.bossSpikes.splice(i, 1);
            continue;
          }
          if (Math.hypot(b.x - sp.x, b.y - sp.y) < BALL_R + sp.r) {
            const spd = Math.hypot(sp.vx, sp.vy) || 1;
            state.bossSpikes.splice(i, 1);
            hurtPlayerFromBoss(b, (sp.vx / spd) * 180, -210, 'SPIKE HIT! -1 ♥');
          }
        }

        const be = state.boss;
        if (!be) return;

        be.hitFlash = Math.max(0, be.hitFlash - dt);
        be.spikeGrace = Math.max(0, be.spikeGrace - dt);

        const targetEye = Math.atan2(b.y - be.y, b.x - be.x);
        let eyeDiff = ((targetEye - be.eyeAngle) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
        be.eyeAngle += eyeDiff * Math.min(1, dt * 8);

        be.phaseTimer -= dt;
        if (be.phase === 'spiky') {
          be.spikeExt += (1 - be.spikeExt) * Math.min(1, dt * 11);
          be.rot += dt * (be.pulsateTimer > 0 ? 4.2 : 1.7);

          if (be.pulsateTimer > 0) {
            be.pulsateTimer -= dt;
            if (be.pulsateTimer <= 0) {
              fireSpikeVolley(be, b);
              be.phase = 'vulnerable';
              be.phaseTimer = 3.0;
              be.phaseDuration = 3.0;
              be.stayInPlace = false;
              spawnPopup(be.x, be.y - be.r - 16, 'OPEN! 3.0s', '#34d399', 14);
            }
          } else if (be.phaseTimer > 0.9) {
            be.volleyCooldown -= dt;
            if (be.volleyCooldown <= 0) {
              be.pulsateTimer = 0.85;
              SFX.tone('sine', 240, 560, 0.28, 0.08);
            }
          }

          if (be.phase === 'spiky' && be.phaseTimer <= 0) {
            be.phase = 'vulnerable';
            be.phaseTimer = 3.5;
            be.phaseDuration = 3.5;
            be.stayInPlace = false;
            be.pulsateTimer = 0;
            SFX.tone('triangle', 460, 260, 0.18, 0.09);
            spawnPopup(be.x, be.y - be.r - 16, 'SPIKES DOWN! STRIKE!', '#34d399', 14);
          }
        } else {
          be.spikeExt += (0 - be.spikeExt) * Math.min(1, dt * 11);
          be.rot += dt * 0.7;
          if (be.phaseTimer <= 0) {
            be.phase = 'spiky';
            be.phaseTimer = 5.0;
            be.phaseDuration = 5.0;
            be.stayInPlace = false;
            be.volleyCooldown = 2.0 + Math.random() * 1.4;
            SFX.bonk();
            spawnPopup(be.x, be.y - be.r - 16, 'SPIKES OUT!', '#f43f5e', 14);
          }
        }

        const enrage = (be.maxHp - be.hp) * 10;
        const bossG = GRAVITY * 0.42;
        const maxHoriz = be.phase === 'spiky' ? (135 + enrage) : (90 + enrage * 0.25);

        if (be.pulsateTimer > 0) {
          be.vx *= Math.exp(-4.5 * dt);
          be.vy *= Math.exp(-4.5 * dt);
        } else {
          be.vy += bossG * dt;
          const steer = be.phase === 'spiky' ? 26 : 12;
          be.vx += Math.sign(b.x - be.x) * steer * dt;
          be.vx = clamp(be.vx, -maxHoriz, maxHoriz);
        }

        be.x += be.vx * dt;
        be.y += be.vy * dt;

        const pad = be.r + 4;
        if (be.x < PLAY_L + pad) {
          be.x = PLAY_L + pad;
          be.vx = Math.max(65, Math.abs(be.vx) * 0.82);
        } else if (be.x > PLAY_R - pad) {
          be.x = PLAY_R - pad;
          be.vx = -Math.max(65, Math.abs(be.vx) * 0.82);
        }
        if (be.y > ar.floorY - pad) {
          be.y = ar.floorY - pad;
          const targetRise = clamp((ar.floorY - b.y) + 45, 130, 275);
          const bounceVy = Math.sqrt(2 * bossG * targetRise);
          be.vy = -clamp(bounceVy, 255, be.phase === 'spiky' ? 385 : 320);
          const desiredVx = clamp((b.x - be.x) * 0.62, -maxHoriz, maxHoriz);
          be.vx = be.vx * 0.50 + desiredVx * 0.50;
          spawnParticles(be.x, ar.floorY, '#64748b', 6, 95);
        } else if (be.y < ar.ceilY + pad) {
          be.y = ar.ceilY + pad;
          be.vy = Math.abs(be.vy) * 0.70;
        }

        const dx = b.x - be.x;
        const dy = b.y - be.y;
        const dist = Math.hypot(dx, dy);
        const effBossR = be.r + be.spikeExt * 8;

        if (dist < effBossR + BALL_R) {
          const nx = dist > 1e-4 ? dx / dist : 0;
          const ny = dist > 1e-4 ? dy / dist : -1;
          const pen = (effBossR + BALL_R + 1.5) - dist;
          if (ny > 0 && b.y + ny * pen > ar.floorY - BALL_R) {
            const roomDown = Math.max(0, (ar.floorY - BALL_R) - b.y);
            b.y = ar.floorY - BALL_R;
            be.y -= (pen - roomDown);
            be.vy = Math.min(be.vy, -240);
            b.x = clamp(b.x + nx * pen, PLAY_L + BALL_R, PLAY_R - BALL_R);
          } else {
            b.x = clamp(b.x + nx * pen, PLAY_L + BALL_R, PLAY_R - BALL_R);
            b.y = Math.min(ar.floorY - BALL_R, b.y + ny * pen);
          }

          if (be.phase === 'spiky') {
            if (be.spikeGrace <= 0) {
              hurtPlayerFromBoss(b, nx * 240, Math.min(-180, ny * 260), 'SPIKED! -1 ♥');
            } else {
              b.vx = nx * 210;
              b.vy = Math.min(-260, ny * 240);
            }
          } else if (be.hitFlash <= 0) {
            const playerSpeed = Math.hypot(b.vx, b.vy);
            const bossSpeed = Math.hypot(be.vx, be.vy);
            const isBankCrit = !!b.bouncedWallInAir;
            const playerMomentum = playerSpeed * (isBankCrit ? 1.25 : 1.0);

            if (!b.onPlatform && playerMomentum > bossSpeed && playerSpeed > 130) {
              const dmg = isBankCrit ? 2 : 1;
              be.hp = Math.max(0, be.hp - dmg);
              be.hitFlash = 0.28;
              state.hitstop = 0.06;
              state.shake = Math.max(state.shake, isBankCrit ? 13 : 9);

              let awayDir = Math.abs(nx) > 0.18 ? Math.sign(nx) : (b.x < WORLD_W * 0.5 ? 1 : -1);
              if (awayDir < 0 && b.x < PLAY_L + 58) awayDir = 1;
              if (awayDir > 0 && b.x > PLAY_R - 58) awayDir = -1;

              be.vx = -awayDir * Math.max(155, Math.min(260, playerSpeed * 0.45));
              be.vy = Math.max(85, -ny * 190);
              b.vx = awayDir * Math.max(245, Math.min(340, Math.abs(nx) * 320 + 120));
              b.vy = Math.min(-355, ny * 300 - 150);
              b.bouncedWallInAir = false;
              b.onPlatform = null;
              b.coyoteTimer = 0;
              b.squashX = 1.28;
              b.squashY = 0.76;

              if (isBankCrit) {
                SFX.bank(); SFX.perfect();
                const pts = addPot(400);
                spawnPopup(be.x, be.y - be.r - 18, `BANK CRIT -2! (+${pts})`, '#38bdf8', 16);
                spawnParticles(b.x, b.y, '#38bdf8', 24, 240);
              } else {
                SFX.perfect();
                const pts = addPot(200);
                spawnPopup(be.x, be.y - be.r - 18, `CRUSHED! -1 (+${pts})`, '#fbbf24', 15);
                spawnParticles(b.x, b.y, '#fbbf24', 18, 200);
              }

              if (be.hp > 0) {
                be.phase = 'spiky';
                be.phaseTimer = 5.0;
                be.phaseDuration = 5.0;
                be.stayInPlace = false;
                be.spikeGrace = 0.95;
                be.volleyCooldown = 2.0 + Math.random() * 1.4;
                be.r = Math.max(25, 34 - (be.maxHp - be.hp) * 2);
              } else {
                completeBossArena(ar, 1000, 'IRON ORB DEFEATED!', '#fb7185', '#fbbf24');
                return;
              }
            } else {
              SFX.bonk();
              state.shake = Math.max(state.shake, 5);
              b.vx = nx * Math.max(190, bossSpeed * 1.15);
              b.vy = Math.min(-160, ny * 220);
              b.onPlatform = null;
              spawnParticles(b.x, b.y, '#94a3b8', 10, 140);
              spawnPopup(b.x, b.y - 22, 'NEED MORE SPEED!', '#cbd5e1', 12);
            }
          }
        }
        syncBossHud();
      }

      function drawIronOrbArena(ar) {
        if (!ar.defeated) {
          ctx.save();
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 14;
          ctx.beginPath(); ctx.moveTo(PLAY_L, ar.ceilY); ctx.lineTo(PLAY_R, ar.ceilY); ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.restore();
        }
        for (let i = 0; i < state.bossSpikes.length; i++) {
          const sp = state.bossSpikes[i];
          ctx.save();
          ctx.translate(sp.x, sp.y);
          ctx.rotate(sp.ang);
          ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 10;
          ctx.fillStyle = '#fb7185'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-7, -4.5); ctx.lineTo(-4, 0); ctx.lineTo(-7, 4.5); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        }
        const be = state.boss;
        if (!be || be.kind !== 'iron_orb') return;

        ctx.save();
        ctx.translate(be.x, be.y);
        let pulseScale = 1.0;
        if (be.pulsateTimer > 0) {
          const p = Math.sin((0.95 - be.pulsateTimer) * 26);
          pulseScale = 1.0 + p * 0.13;
          ctx.strokeStyle = `rgba(251, 191, 36, ${0.45 + 0.45 * Math.abs(p)})`;
          ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, 0, be.r + 16 + p * 6, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.scale(pulseScale, pulseScale);

        const maxPhaseTime = be.phaseDuration || (be.phase === 'spiky' ? 5.0 : 2.0);
        const pct = clamp(be.phaseTimer / maxPhaseTime, 0, 1);
        ctx.strokeStyle = be.phase === 'spiky' ? 'rgba(244,63,94,0.42)' : 'rgba(52,211,153,0.78)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 0, be.r + 13, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2); ctx.stroke();

        if (be.spikeExt > 0.04) {
          const spikes = 24;
          const tipLen = 11 * be.spikeExt;
          ctx.fillStyle = be.pulsateTimer > 0 ? '#fbbf24' : '#f43f5e';
          ctx.strokeStyle = '#fecdd3'; ctx.lineWidth = 0.9;
          for (let s = 0; s < spikes; s++) {
            const a = be.rot + (s / spikes) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * (be.r + tipLen), Math.sin(a) * (be.r + tipLen));
            ctx.lineTo(Math.cos(a - 0.10) * (be.r - 2), Math.sin(a - 0.10) * (be.r - 2));
            ctx.lineTo(Math.cos(a + 0.10) * (be.r - 2), Math.sin(a + 0.10) * (be.r - 2));
            ctx.closePath(); ctx.fill(); ctx.stroke();
          }
        }

        const isFlash = be.hitFlash > 0;
        const isSpiky = be.phase === 'spiky';
        let c0 = '#a7f3d0', c1 = '#0d9488', c2 = '#042f2e', rim = '#34d399';
        if (isSpiky) { c0 = '#64748b'; c1 = '#334155'; c2 = '#0f172a'; rim = '#f43f5e'; }
        if (be.pulsateTimer > 0) { c0 = '#fef08a'; c1 = '#ea580c'; c2 = '#431407'; rim = '#fbbf24'; }
        if (isFlash) { c0 = '#ffffff'; c1 = '#fef08a'; c2 = '#f97316'; rim = '#ffffff'; }

        ctx.shadowColor = rim; ctx.shadowBlur = isSpiky ? 14 : 20;
        const g = ctx.createRadialGradient(-be.r * 0.3, -be.r * 0.3, 3, 0, 0, be.r);
        g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, be.r, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2.6; ctx.strokeStyle = rim; ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, 0, be.r * 0.66, 0, Math.PI * 2); ctx.stroke();

        const ex = Math.cos(be.eyeAngle) * (be.r * 0.34);
        const ey = Math.sin(be.eyeAngle) * (be.r * 0.34);
        ctx.fillStyle = '#020617';
        ctx.beginPath(); ctx.arc(ex, ey, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = be.pulsateTimer > 0 ? '#fde047' : (isSpiky ? '#f43f5e' : '#34d399');
        ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(ex + Math.cos(be.eyeAngle) * 2, ey + Math.sin(be.eyeAngle) * 2, 4.2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.restore();
      }

      // ---- BOSS 3 (3,000m): THE STRAY CAT ----
      function spawnCatBoss(ar) {
        state.boss = {
          kind: 'cat',
          phase: 'sitting',
          x: 375,
          y: ar.floorY - 28,
          vx: 0,
          vy: 0,
          r: 28,
          hp: 5,
          maxHp: 5,
          facing: -1,
          tailPhase: 0,
          blinkTimer: 2.2,
          hitFlash: 0,
          hitGraceTimer: 0,
          chaseStartM: ar.altM,
          chaseGoalM: ar.altM + 200,
          chasePlatId: -1,
          chaseTimer: 3.0,
          chaseWaitDur: 3.0,
          chaseCurrentPlatId: ar.rightFloorPlat ? ar.rightFloorPlat.id : -1,
          chaseWaitTimer: 0,
          chaseLeapTimer: 0,
          chaseLeapDur: 0.28,
          chaseStartX: 375,
          chaseStartY: ar.floorY - 28,
          chaseTargetX: 375,
          chaseTargetY: ar.floorY - 28,
          chasePendingBounce: false,
          atkState: 'leap',
          atkTimer: 0.55,
          leapStartX: 375,
          leapStartY: ar.floorY - 28,
          leapTargetX: WORLD_W / 2,
          leapTargetY: ar.floorY - 225,
          aimX: WORLD_W / 2,
          aimY: ar.floorY - 11,
          pounceVx: 0,
          pounceVy: 0,
          dodgeSuccessThisPounce: false,
          dizzyAngle: 0
        };
        syncBossHud();
      }

      function syncCatQaPositions() {
        const be = state.boss;
        const b = state.ball;
        if (!be || be.kind !== 'cat' || be.phase !== 'qa') return;
        const scale = Math.min(state.cw / WORLD_W, 1.32);
        const offsetX = (state.cw - WORLD_W * scale) / 2;
        const toX = (wx) => offsetX + wx * scale;
        const toY = (wy) => state.ch * 0.62 + (wy - state.camY) * scale;

        const catX = clamp(toX(be.x), 112, Math.max(112, state.cw - 112));
        const catY = Math.max(76, toY(be.y - be.r - 18));
        catSpeechBubble.style.left = `${catX}px`;
        catSpeechBubble.style.top = `${catY}px`;

        const plX = clamp(toX(b.x), 88, Math.max(88, state.cw - 88));
        const plY = Math.max(96, toY(b.y - BALL_R - 18));
        playerQaChoices.style.left = `${plX}px`;
        playerQaChoices.style.top = `${plY}px`;
      }

      function startCatChaseMode() {
        const be = state.boss;
        const b = state.ball;
        const ar = getActiveArena();
        if (!be || be.kind !== 'cat' || !ar) return;
        overlayCatQa.classList.add('hidden');
        clearAllInputs();
        state.mode = 'PLAYING';
        be.phase = 'chase';
        be.chasePlatId = b.onPlatform ? b.onPlatform.id : -1;
        be.chaseTimer = 3.0;
        be.chaseWaitDur = 3.0;
        be.chaseWaitTimer = 0;
        be.chaseCurrentPlatId = ar.rightFloorPlat ? ar.rightFloorPlat.id : -1;
        be.chaseLeapTimer = 0;
        be.chasePendingBounce = false;
        generatePlatformsBounded(b.y - 1600);
        SFX.perfect();
        spawnPopup(be.x, be.y - 44, "LET'S PLAY! CLIMB 200m!", '#34d399', 15);
        syncBossHud();
      }

      function startCatAggressiveMode() {
        const be = state.boss;
        const b = state.ball;
        const ar = getActiveArena();
        if (!be || be.kind !== 'cat' || !ar) return;
        overlayCatQa.classList.add('hidden');
        clearAllInputs();
        state.mode = 'PLAYING';
        be.phase = 'aggressive';
        be.hp = 5;
        be.maxHp = 5;
        be.hitGraceTimer = 0;
        be.atkState = 'leap';
        be.atkTimer = 0.52;
        be.leapStartX = be.x;
        be.leapStartY = be.y;
        be.leapTargetX = clamp(b.x < WORLD_W * 0.5 ? 360 : 140, PLAY_L + 60, PLAY_R - 60);
        be.leapTargetY = ar.floorY - 225;
        be.dodgeSuccessThisPounce = false;
        SFX.tone('sawtooth', 320, 140, 0.28, 0.12);
        state.shake = Math.max(state.shake, 7);
        spawnPopup(be.x, be.y - 44, 'PATH BLOCKED! TIME YOUR DODGE!', '#f43f5e', 15);
        syncBossHud();
      }

      function updateCatBoss(dt, ar) {
        const b = state.ball;
        b.invulnTimer = Math.max(0, b.invulnTimer - dt);
        b.dodgeIframeTimer = Math.max(0, b.dodgeIframeTimer - dt);
        for (let i = state.phantomTrail.length - 1; i >= 0; i--) {
          state.phantomTrail[i].life -= dt;
          if (state.phantomTrail[i].life <= 0) state.phantomTrail.splice(i, 1);
        }
        const be = state.boss;
        if (!be) return;

        be.hitFlash = Math.max(0, be.hitFlash - dt);
        be.hitGraceTimer = Math.max(0, be.hitGraceTimer - dt);
        be.tailPhase += dt * (be.phase === 'aggressive' ? 7.5 : 3.2);
        be.blinkTimer -= dt;
        if (be.blinkTimer <= -0.14) be.blinkTimer = 2.0 + Math.random() * 2.5;
        if (Math.abs(b.x - be.x) > 8) be.facing = b.x >= be.x ? 1 : -1;

        if (be.phase === 'sitting') {
          be.y = ar.floorY - be.r;
          if (b.y < ar.floorY - 125) {
            startCatChaseMode();
            return;
          }
          const dist = Math.hypot(b.x - be.x, b.y - be.y);
          if (dist < be.r + BALL_R + 2) {
            const nx = dist > 1e-4 ? (b.x - be.x) / dist : -1;
            b.x = clamp(be.x + nx * (be.r + BALL_R + 3), PLAY_L + BALL_R, PLAY_R - BALL_R);
            b.vx = nx * 90;
            b.tangentVel = 0;
          }
          if (dist < 135) {
            be.phase = 'qa';
            overlayCatQa.classList.remove('hidden');
            syncCatQaPositions();
            SFX.tone('sine', 440, 620, 0.18, 0.08);
          }
          syncBossHud();
          return;
        }

        if (be.phase === 'qa') {
          be.y = ar.floorY - be.r;
          if (b.y < ar.floorY - 125) {
            startCatChaseMode();
            return;
          }
          const dist = Math.hypot(b.x - be.x, b.y - be.y);
          if (dist < be.r + BALL_R + 2) {
            const nx = dist > 1e-4 ? (b.x - be.x) / dist : -1;
            b.x = clamp(be.x + nx * (be.r + BALL_R + 3), PLAY_L + BALL_R, PLAY_R - BALL_R);
            b.vx = nx * 90;
            b.tangentVel = 0;
          }
          syncCatQaPositions();
          syncBossHud();
          return;
        }

        if (be.phase === 'chase') {
          const curM = Math.max(0, Math.round(-b.y / 25));
          if (curM >= be.chaseGoalM) {
            completeBossArena(ar, 1000, '200m CHASE CLEAR!', '#34d399', '#fbbf24');
            return;
          }

          if (be.chaseLeapTimer > 0) {
            be.chaseLeapTimer = Math.max(0, be.chaseLeapTimer - dt);
            const t = 1 - (be.chaseLeapTimer / be.chaseLeapDur);
            be.x = be.chaseStartX + (be.chaseTargetX - be.chaseStartX) * t;
            const linY = be.chaseStartY + (be.chaseTargetY - be.chaseStartY) * t;
            const arcH = Math.min(120, 48 + Math.abs(be.chaseTargetY - be.chaseStartY) * 0.22);
            be.y = linY - Math.sin(t * Math.PI) * arcH;
            state.phantomTrail.push({ x: be.x, y: be.y, r: be.r * 0.85, life: 0.16, maxLife: 0.16, color: '#fbbf24' });

            const catchDist = Math.hypot(b.x - be.x, b.y - be.y);
            if (!be.chasePendingBounce && catchDist < be.r + BALL_R + 14) {
              be.chasePendingBounce = true;
              const pushDir = Math.abs(b.x - be.x) > 4 ? Math.sign(b.x - be.x) : (b.x < WORLD_W * 0.5 ? 1 : -1);
              b.onPlatform = null;
              b.coyoteTimer = 0;
              b.vx = pushDir * 285;
              b.vy = -255;
              b.isCharging = false;
              b.charge = 0;
              SFX.stopCharge();
              SFX.boing();
              state.shake = Math.max(state.shake, 6);
              spawnParticles(b.x, b.y, '#fbbf24', 18, 200);
              spawnPopup(b.x, b.y - 26, 'TAG! BOUNCED!', '#fbbf24', 15);
            }

            if (be.chaseLeapTimer <= 0) {
              const isFar = Math.abs(be.y - b.y) > 340;
              be.chaseWaitDur = isFar ? 1.5 : 3.0;
              be.chaseTimer = be.chaseWaitDur;
              be.chasePendingBounce = false;
            }
          } else {
            const curPl = state.platforms.find(p => p.id === be.chaseCurrentPlatId && !p.collapsed);
            if (curPl && curPl.type === 'moving') {
              be.x = clamp(curPl.cx, PLAY_L + be.r + 4, PLAY_R - be.r - 4);
              be.y = curPl.cy - curPl.hh - be.r;
            }
            if (Math.abs(be.y - b.y) > 340) {
              be.chaseWaitDur = 1.5;
              be.chaseTimer = Math.min(be.chaseTimer, 1.5);
            }
            be.chaseTimer = Math.max(0, be.chaseTimer - dt);
            if (be.chaseTimer <= 0) {
              const activePlats = state.platforms
                .filter(p => !p.collapsed && p.cy <= ar.floorY + 24 && p.cy >= -(be.chaseGoalM + 10) * 25)
                .sort((a, c) => c.cy - a.cy);
              let catIdx = activePlats.findIndex(p => p.id === be.chaseCurrentPlatId);
              if (catIdx < 0) {
                let bestD = Infinity;
                for (let i = 0; i < activePlats.length; i++) {
                  const d = Math.abs((activePlats[i].cy - activePlats[i].hh - be.r) - be.y);
                  if (d < bestD) { bestD = d; catIdx = i; }
                }
              }
              let playerIdx = b.onPlatform ? activePlats.findIndex(p => p.id === b.onPlatform.id) : -1;
              if (playerIdx < 0) {
                let bestD = Infinity;
                for (let i = 0; i < activePlats.length; i++) {
                  const d = Math.abs(activePlats[i].cy - (b.y + BALL_R));
                  if (d < bestD) { bestD = d; playerIdx = i; }
                }
              }
              let nextIdx = catIdx;
              if (playerIdx > catIdx) nextIdx = Math.min(activePlats.length - 1, catIdx + 1);
              else if (playerIdx < catIdx) nextIdx = Math.max(0, catIdx - 1);

              const nextPl = activePlats[nextIdx] || ar.rightFloorPlat;
              be.chaseCurrentPlatId = nextPl.id;
              be.chaseStartX = be.x;
              be.chaseStartY = be.y;
              const onSameTarget = (b.onPlatform && b.onPlatform.id === nextPl.id);
              const targetX = onSameTarget
                ? clamp(b.x, nextPl.cx - nextPl.hw + 8, nextPl.cx + nextPl.hw - 8)
                : nextPl.cx;
              be.chaseTargetX = clamp(targetX, PLAY_L + be.r + 6, PLAY_R - be.r - 6);
              be.chaseTargetY = nextPl.cy - nextPl.hh - be.r;
              be.chaseLeapDur = 0.34;
              be.chaseLeapTimer = 0.34;
              be.chasePendingBounce = false;
              SFX.tone('triangle', 520, 880, 0.16, 0.09);
            }
          }
          syncBossHud();
          return;
        }

        if (be.phase === 'aggressive') {
          if (be.atkState === 'leap') {
            be.atkTimer -= dt;
            const t = clamp(1 - be.atkTimer / 0.52, 0, 1);
            const ease = 1 - Math.pow(1 - t, 2);
            be.x = be.leapStartX + (be.leapTargetX - be.leapStartX) * ease;
            be.y = be.leapStartY + (be.leapTargetY - be.leapStartY) * ease - Math.sin(t * Math.PI) * 36;
            if (be.atkTimer <= 0) {
              be.atkState = 'suspend';
              be.atkTimer = 1.05;
              be.aimX = b.x;
              be.aimY = b.y;
              SFX.tone('sine', 280, 680, 0.28, 0.08);
            }
          } else if (be.atkState === 'suspend') {
            be.atkTimer -= dt;
            if (be.atkTimer > 0.30) {
              be.aimX += (b.x - be.aimX) * Math.min(1, dt * 8);
              be.aimY += (b.y - be.aimY) * Math.min(1, dt * 8);
            }
            if (be.atkTimer <= 0) {
              be.atkState = 'pounce';
              be.atkTimer = 0.68;
              be.dodgeSuccessThisPounce = false;
              const adx = be.aimX - be.x;
              const ady = be.aimY - be.y;
              const alen = Math.hypot(adx, ady) || 1;
              const spd = 880;
              be.pounceVx = (adx / alen) * spd;
              be.pounceVy = (ady / alen) * spd;
              SFX.tone('sawtooth', 740, 220, 0.22, 0.12);
              SFX.noise(0.14, 2400, 0.08);
              state.shake = Math.max(state.shake, 5);
            }
          } else if (be.atkState === 'pounce') {
            be.atkTimer -= dt;
            be.x += be.pounceVx * dt;
            be.y += be.pounceVy * dt;
            state.phantomTrail.push({ x: be.x, y: be.y, r: be.r * 0.94, life: 0.18, maxLife: 0.18, color: '#f43f5e' });

            const dist = Math.hypot(b.x - be.x, b.y - be.y);
            if (!be.dodgeSuccessThisPounce && b.dodgeIframeTimer > 0 && dist < be.r + BALL_R + 58) {
              be.dodgeSuccessThisPounce = true;
              b.invulnTimer = Math.max(b.invulnTimer, 0.65);
              state.hitstop = 0.06;
              state.shake = Math.max(state.shake, 6);
              SFX.perfect(); SFX.bank();
              spawnParticles(b.x, b.y, '#38bdf8', 20, 210);
              spawnPopup(b.x, b.y - 30, 'PERFECT DODGE!', '#38bdf8', 16);
              be.atkTimer = Math.max(be.atkTimer, 0.55);
            } else if (!be.dodgeSuccessThisPounce && dist < be.r + BALL_R && b.invulnTimer <= 0) {
              const pushDir = b.x >= be.x ? 1 : -1;
              hurtPlayerFromBoss(b, pushDir * 240, -210, 'CLAW POUNCE! -1 ♥');
              be.atkState = 'recover';
              be.atkTimer = 0.65;
              be.vx = -be.pounceVx * 0.15;
              be.vy = -120;
            }

            if (be.atkState === 'pounce') {
              let hitBound = false;
              let reboundVx = 0;
              if (be.x - be.r < PLAY_L) { be.x = PLAY_L + be.r; hitBound = true; reboundVx = 140; }
              else if (be.x + be.r > PLAY_R) { be.x = PLAY_R - be.r; hitBound = true; reboundVx = -140; }
              if (be.y + be.r > ar.floorY) { be.y = ar.floorY - be.r; hitBound = true; }
              else if (be.y - be.r < ar.ceilY) { be.y = ar.ceilY + be.r; hitBound = true; }
              if (hitBound || be.atkTimer <= 0) {
                if (be.dodgeSuccessThisPounce) {
                  SFX.tone('triangle', 180, 75, 0.22, 0.14);
                  spawnParticles(be.x, be.y, '#34d399', 22, 200);
                  spawnPopup(be.x, be.y - be.r - 16, 'CRASHED! 4.0s WINDOW!', '#34d399', 15);
                  state.shake = Math.max(state.shake, 10);
                  be.atkState = 'vulnerable';
                  be.atkTimer = 4.0;
                  be.vx = reboundVx || (-Math.sign(be.pounceVx || 1) * 90);
                  be.vy = -110;
                } else {
                  spawnParticles(be.x, be.y, '#fb7185', 14, 160);
                  state.shake = Math.max(state.shake, 5);
                  be.atkState = 'recover';
                  be.atkTimer = 0.50;
                  be.vx = 0;
                  be.vy = 0;
                }
              }
            }
          } else if (be.atkState === 'recover') {
            be.atkTimer -= dt;
            if (be.y < ar.floorY - be.r) {
              be.vy = Math.min(500, be.vy + GRAVITY * 0.7 * dt);
              be.y = Math.min(ar.floorY - be.r, be.y + be.vy * dt);
            }
            be.x = clamp(be.x + be.vx * dt, PLAY_L + be.r, PLAY_R - be.r);
            be.vx *= Math.pow(0.08, dt);
            if (be.atkTimer <= 0) {
              be.atkState = 'leap';
              be.atkTimer = 0.52;
              be.leapStartX = be.x;
              be.leapStartY = be.y;
              const pad = be.r + 32;
              be.leapTargetX = clamp(be.x < WORLD_W * 0.5 ? (WORLD_W * 0.58 + Math.random() * 140) : (PLAY_L + pad + Math.random() * 140), PLAY_L + pad, PLAY_R - pad);
              be.leapTargetY = ar.floorY - 215 - Math.random() * 45;
            }
          } else if (be.atkState === 'vulnerable') {
            be.atkTimer -= dt;
            be.dizzyAngle += dt * 6.5;
            if (be.y < ar.floorY - be.r) {
              be.vy = Math.min(520, be.vy + GRAVITY * 0.75 * dt);
              be.y = Math.min(ar.floorY - be.r, be.y + be.vy * dt);
            } else {
              be.y = ar.floorY - be.r;
              be.vy = 0;
            }
            be.x = clamp(be.x + be.vx * dt, PLAY_L + be.r, PLAY_R - be.r);
            be.vx *= Math.pow(0.04, dt);

            const dx = b.x - be.x;
            const dy = b.y - be.y;
            const dist = Math.hypot(dx, dy);
            if (dist < be.r + BALL_R) {
              const nx = dist > 1e-4 ? dx / dist : 0;
              const ny = dist > 1e-4 ? dy / dist : -1;
              const pen = (be.r + BALL_R + 1.5) - dist;
              b.x = clamp(b.x + nx * pen, PLAY_L + BALL_R, PLAY_R - BALL_R);
              b.y = Math.min(ar.floorY - BALL_R, b.y + ny * pen);

              if (!b.onPlatform && be.hitGraceTimer <= 0) {
                const isBankCrit = !!b.bouncedWallInAir;
                const dmg = isBankCrit ? 2 : 1;
                be.hp = Math.max(0, be.hp - dmg);
                be.hitFlash = 0.28;
                be.hitGraceTimer = 0.70;
                state.hitstop = 0.06;
                state.shake = Math.max(state.shake, isBankCrit ? 13 : 9);

                const awayDir = Math.abs(nx) > 0.18 ? Math.sign(nx) : (b.x < WORLD_W * 0.5 ? 1 : -1);
                b.vx = awayDir * 250;
                b.vy = -260;
                b.bouncedWallInAir = false;
                b.onPlatform = null;
                b.coyoteTimer = 0;

                if (isBankCrit) {
                  SFX.bank(); SFX.perfect();
                  const pts = addPot(450);
                  spawnPopup(be.x, be.y - be.r - 18, `WALL CRIT -2! (+${pts})`, '#38bdf8', 16);
                  spawnParticles(b.x, b.y, '#38bdf8', 24, 240);
                } else {
                  SFX.perfect();
                  const pts = addPot(250);
                  spawnPopup(be.x, be.y - be.r - 18, `COUNTER HIT! -1 (+${pts})`, '#34d399', 15);
                  spawnParticles(b.x, b.y, '#34d399', 18, 200);
                }

                if (be.hp <= 0) {
                  completeBossArena(ar, 1200, 'THE STRAY CAT DEFEATED!', '#fbbf24', '#f43f5e');
                  return;
                }
              } else {
                const vn = b.vx * nx + b.vy * ny;
                if (vn < 0) {
                  b.vx -= 1.5 * vn * nx;
                  b.vy -= 1.5 * vn * ny;
                }
              }
            }

            if (be.atkTimer <= 0) {
              be.atkState = 'leap';
              be.atkTimer = 0.52;
              be.leapStartX = be.x;
              be.leapStartY = be.y;
              be.leapTargetX = clamp(WORLD_W - be.x, PLAY_L + 60, PLAY_R - 60);
              be.leapTargetY = ar.floorY - 225;
            }
          }
        }
        syncBossHud();
      }

      function drawCatBossArena(ar) {
        const be = state.boss;
        if (be && be.kind === 'cat' && be.phase === 'aggressive' && !ar.defeated) {
          ctx.save();
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 14;
          ctx.beginPath(); ctx.moveTo(PLAY_L, ar.ceilY); ctx.lineTo(PLAY_R, ar.ceilY); ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.restore();
        }
        if (be && be.kind === 'cat' && be.phase === 'chase') {
          const finishY = -be.chaseGoalM * 25;
          ctx.save();
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 4;
          ctx.setLineDash([12, 8]);
          ctx.shadowColor = '#34d399';
          ctx.shadowBlur = 14;
          ctx.beginPath(); ctx.moveTo(PLAY_L, finishY); ctx.lineTo(PLAY_R, finishY); ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = '900 13px "JetBrains Mono", monospace';
          ctx.fillStyle = '#34d399';
          ctx.textAlign = 'center';
          ctx.fillText(`🏁 ${be.chaseGoalM}m FINISH LINE 🏁`, WORLD_W / 2, finishY - 10);
          ctx.restore();
        }

        for (let i = 0; i < state.phantomTrail.length; i++) {
          const tr = state.phantomTrail[i];
          const a = (tr.life / tr.maxLife) * 0.42;
          ctx.save();
          ctx.globalAlpha = a;
          ctx.fillStyle = tr.color || '#fbbf24';
          ctx.beginPath(); ctx.arc(tr.x, tr.y, tr.r * 0.92, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        if (!be || be.kind !== 'cat') return;

        if (be.phase === 'aggressive' && be.atkState === 'suspend') {
          const locked = be.atkTimer <= 0.30;
          const blink = 0.45 + 0.5 * Math.abs(Math.sin(state.time * (locked ? 32 : 16)));
          ctx.save();
          ctx.strokeStyle = locked ? `rgba(244,63,94,${blink})` : `rgba(251,191,36,${blink})`;
          ctx.lineWidth = locked ? 3.2 : 2;
          ctx.setLineDash([10, 6]);
          ctx.beginPath(); ctx.moveTo(be.x, be.y); ctx.lineTo(be.aimX, be.aimY); ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath(); ctx.arc(be.aimX, be.aimY, locked ? 14 : 18, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.translate(be.x, be.y);
        const isAggro = be.phase === 'aggressive';
        const isVuln = isAggro && be.atkState === 'vulnerable';
        const isSusp = isAggro && be.atkState === 'suspend';
        const isPounce = isAggro && be.atkState === 'pounce';
        const isFlash = be.hitFlash > 0;

        if (be.phase === 'chase' && be.chaseLeapTimer <= 0) {
          const frac = clamp(be.chaseTimer / (be.chaseWaitDur || 3.0), 0, 1);
          ctx.strokeStyle = frac < 0.33 ? '#f43f5e' : '#fbbf24';
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(0, 0, be.r + 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * frac); ctx.stroke();
        }

        ctx.save();
        const tailDir = -be.facing;
        const wag = Math.sin(be.tailPhase) * 12;
        ctx.strokeStyle = isAggro ? (isVuln ? '#ea580c' : '#dc2626') : '#ea580c';
        ctx.lineWidth = 6.5; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tailDir * (be.r * 0.75), be.r * 0.32);
        ctx.quadraticCurveTo(tailDir * (be.r + 16), be.r * 0.1 + wag * 0.5, tailDir * (be.r + 18), -be.r * 0.55 + wag);
        ctx.stroke();
        ctx.fillStyle = '#ffedd5';
        ctx.beginPath(); ctx.arc(tailDir * (be.r + 18), -be.r * 0.55 + wag, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        if (isSusp) {
          ctx.translate((Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 3.5);
          ctx.scale(1.08, 0.92);
        }

        let c0 = '#fed7aa', c1 = '#ea580c', c2 = '#9a3412', rim = '#fb923c';
        if (isAggro && !isVuln) { c0 = '#fdba74'; c1 = '#dc2626'; c2 = '#7f1d1d'; rim = '#f87171'; }
        if (isVuln) { c0 = '#a7f3d0'; c1 = '#10b981'; c2 = '#064e3b'; rim = '#34d399'; }
        if (isFlash) { c0 = '#ffffff'; c1 = '#fef08a'; c2 = '#fb923c'; rim = '#ffffff'; }

        for (const side of [-1, 1]) {
          ctx.fillStyle = c1; ctx.strokeStyle = rim; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(side * (be.r * 0.22), -be.r * 0.85);
          ctx.lineTo(side * (be.r * 0.82), -be.r * 1.38);
          ctx.lineTo(side * (be.r * 0.88), -be.r * 0.42);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = isAggro && !isVuln ? '#fda4af' : '#fbcfe8';
          ctx.beginPath();
          ctx.moveTo(side * (be.r * 0.36), -be.r * 0.82);
          ctx.lineTo(side * (be.r * 0.72), -be.r * 1.18);
          ctx.lineTo(side * (be.r * 0.76), -be.r * 0.56);
          ctx.closePath(); ctx.fill();
        }

        ctx.shadowColor = rim; ctx.shadowBlur = isPounce ? 22 : 14;
        const g = ctx.createRadialGradient(-be.r * 0.3, -be.r * 0.3, 3, 0, 0, be.r);
        g.addColorStop(0, c0); g.addColorStop(0.6, c1); g.addColorStop(1, c2);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, be.r, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = 2.4; ctx.strokeStyle = rim; ctx.stroke();
        ctx.shadowBlur = 0;

        const fx = be.facing * 4;
        const blinking = be.blinkTimer < 0 && !isAggro;
        for (const es of [-1, 1]) {
          const ex = fx + es * 9, ey = -4;
          if (isVuln) {
            ctx.strokeStyle = '#020617'; ctx.lineWidth = 2.4;
            ctx.beginPath();
            ctx.moveTo(ex - 3.5, ey - 3.5); ctx.lineTo(ex + 3.5, ey + 3.5);
            ctx.moveTo(ex + 3.5, ey - 3.5); ctx.lineTo(ex - 3.5, ey + 3.5);
            ctx.stroke();
          } else if (blinking) {
            ctx.strokeStyle = '#020617'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(ex - 4, ey); ctx.lineTo(ex + 4, ey); ctx.stroke();
          } else {
            ctx.fillStyle = isAggro ? '#fef08a' : '#fef9c3';
            ctx.beginPath(); ctx.ellipse(ex, ey, 4.6, 5.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = isAggro ? '#991b1b' : '#020617';
            ctx.beginPath(); ctx.ellipse(ex + be.facing * 1.2, ey, isAggro ? 1.5 : 2.1, 4.0, 0, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.strokeStyle = isVuln ? 'rgba(6, 78, 59, 0.45)' : 'rgba(124, 45, 18, 0.65)';
        ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fx, -be.r + 5); ctx.lineTo(fx, -be.r + 12);
        ctx.moveTo(fx - 5.5, -be.r + 6.5); ctx.lineTo(fx - 4, -be.r + 12.5);
        ctx.moveTo(fx + 5.5, -be.r + 6.5); ctx.lineTo(fx + 4, -be.r + 12.5);
        ctx.stroke();

        ctx.fillStyle = '#fda4af';
        ctx.beginPath(); ctx.moveTo(fx - 3, 2.5); ctx.lineTo(fx + 3, 2.5); ctx.lineTo(fx, 6); ctx.closePath(); ctx.fill();

        ctx.strokeStyle = '#431407'; ctx.lineWidth = 1.9; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(fx - 3.6, 8.0, 3.6, 0.08 * Math.PI, 0.92 * Math.PI); ctx.stroke();
        ctx.beginPath(); ctx.arc(fx + 3.6, 8.0, 3.6, 0.08 * Math.PI, 0.92 * Math.PI); ctx.stroke();

        ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.3;
        for (const ws of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(fx + ws * 10, 4); ctx.lineTo(fx + ws * 22, 2);
          ctx.moveTo(fx + ws * 10, 7); ctx.lineTo(fx + ws * 21, 9);
          ctx.stroke();
        }
        if (be.phase === 'sitting') {
          ctx.font = '800 11px "JetBrains Mono", monospace';
          ctx.fillStyle = '#fde68a'; ctx.textAlign = 'center';
          ctx.fillText('APPROACH ME...', 0, -be.r - 22);
        }
        if (isVuln) {
          for (let s = 0; s < 3; s++) {
            const a = be.dizzyAngle + (s / 3) * Math.PI * 2;
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.arc(Math.cos(a) * (be.r + 8), -be.r - 12 + Math.sin(a) * 5, 3.2, 0, Math.PI * 2); ctx.fill();
          }
        }
        ctx.restore();
      }

      // ---- BOSS 4 (4,000m): THE SPLITTER ----
      function splitterRadius(mass) {
        return Math.round(8 + Math.sqrt(Math.max(1, mass)) * 10.5);
      }

      function createSplitterOrb(x, y, vx, vy, mass, mergeCd = 0.8) {
        return {
          x, y, vx, vy,
          mass,
          r: splitterRadius(mass),
          mergeCooldown: mergeCd,
          hitGrace: 0.25,
          squash: 0,
          wobblePhase: Math.random() * Math.PI * 2
        };
      }

      function spawnSplitterBoss(ar) {
        state.boss = {
          kind: 'splitter',
          maxMass: 12,
          orbs: [
            createSplitterOrb(WORLD_W / 2, ar.floorY - 230, (Math.random() < 0.5 ? -1 : 1) * 105, -60, 12, 0.5)
          ]
        };
        syncBossHud();
      }

      function updateSplitterBoss(dt, ar) {
        const b = state.ball;
        b.invulnTimer = Math.max(0, b.invulnTimer - dt);
        const be = state.boss;
        if (!be) return;

        const orbs = be.orbs;
        const orbGrav = GRAVITY * 0.34;

        for (let i = 0; i < orbs.length; i++) {
          const o = orbs[i];
          o.mergeCooldown = Math.max(0, o.mergeCooldown - dt);
          o.hitGrace = Math.max(0, o.hitGrace - dt);
          o.squash = Math.max(0, o.squash - dt * 3.5);
          o.wobblePhase += dt * (2.6 + (11 - o.mass) * 0.25);

          o.vy = Math.min(460, o.vy + orbGrav * dt);
          o.x += o.vx * dt;
          o.y += o.vy * dt;

          if (Math.abs(o.vx) < 48) o.vx = (o.vx >= 0 ? 1 : -1) * 65;

          if (o.x - o.r < PLAY_L) {
            o.x = PLAY_L + o.r; o.vx = Math.abs(o.vx) * 0.96; o.squash = 0.22;
          } else if (o.x + o.r > PLAY_R) {
            o.x = PLAY_R - o.r; o.vx = -Math.abs(o.vx) * 0.96; o.squash = 0.22;
          }
          if (o.y - o.r < ar.ceilY) {
            o.y = ar.ceilY + o.r; o.vy = Math.abs(o.vy) * 0.78; o.squash = 0.20;
          }
          if (o.y + o.r > ar.floorY) {
            o.y = ar.floorY - o.r;
            const bounceSpd = 275 + (12 - o.mass) * 11 + Math.random() * 20;
            o.vy = -Math.max(bounceSpd, Math.abs(o.vy) * 0.90);
            o.squash = 0.32;
            SFX.tone('sine', 155 + (12 - o.mass) * 22, 110 + (12 - o.mass) * 16, 0.05, 0.03);
          }
        }

        for (let i = 0; i < orbs.length; i++) {
          let merged = false;
          for (let j = i + 1; j < orbs.length; j++) {
            const o1 = orbs[i], o2 = orbs[j];
            const dx = o2.x - o1.x, dy = o2.y - o1.y;
            const dist = Math.hypot(dx, dy);
            if (dist < o1.r + o2.r - 2) {
              if (o1.mergeCooldown <= 0 && o2.mergeCooldown <= 0) {
                const newMass = Math.min(be.maxMass, o1.mass + o2.mass);
                const total = o1.mass + o2.mass;
                const mx = (o1.x * o1.mass + o2.x * o2.mass) / total;
                const newR = splitterRadius(newMass);
                const my = Math.min(ar.floorY - newR, (o1.y * o1.mass + o2.y * o2.mass) / total);
                const mvx = (o1.vx * o1.mass + o2.vx * o2.mass) / total;
                const mvy = Math.min(-180, (o1.vy * o1.mass + o2.vy * o2.mass) / total);
                const combined = createSplitterOrb(
                  clamp(mx, PLAY_L + newR, PLAY_R - newR),
                  clamp(my, ar.ceilY + newR, ar.floorY - newR),
                  mvx, mvy, newMass, 0.75
                );
                combined.squash = 0.38;
                orbs.splice(j, 1);
                orbs[i] = combined;
                SFX.tone('triangle', 220, 340, 0.14, 0.07);
                spawnParticles(combined.x, combined.y, newMass >= 2 ? '#f43f5e' : '#c084fc', 14, 150);
                spawnPopup(combined.x, combined.y - combined.r - 10, `MERGED (${newMass})!`, newMass >= 2 ? '#f43f5e' : '#e879f9', 13);
                merged = true;
                break;
              } else {
                const nx = dist > 1e-4 ? dx / dist : 1;
                const ny = dist > 1e-4 ? dy / dist : 0;
                const pen = (o1.r + o2.r - dist) * 0.52;
                o1.x -= nx * pen; o1.y -= ny * pen;
                o2.x += nx * pen; o2.y += ny * pen;
              }
            }
          }
          if (merged) i--;
        }

        const playerSpd = b.onPlatform ? Math.abs(b.tangentVel) : Math.hypot(b.vx, b.vy);
        for (let i = orbs.length - 1; i >= 0; i--) {
          const o = orbs[i];
          const dx = b.x - o.x, dy = b.y - o.y;
          const dist = Math.hypot(dx, dy);
          if (dist >= o.r + BALL_R) continue;

          const nx = dist > 1e-4 ? dx / dist : 0;
          const ny = dist > 1e-4 ? dy / dist : -1;
          const pen = (o.r + BALL_R + 1.5) - dist;
          b.x = clamp(b.x + nx * pen, PLAY_L + BALL_R, PLAY_R - BALL_R);
          b.y = Math.min(ar.floorY - BALL_R, b.y + ny * pen);

          if (o.hitGrace > 0) {
            b.vx = nx * 180;
            b.vy = Math.min(-180, ny * 180);
            continue;
          }

          const orbSpd = Math.hypot(o.vx, o.vy);
          const isBigDanger = o.mass >= 2;
          const playerFaster = !b.onPlatform && playerSpd > orbSpd;

          if (!playerFaster) {
            const pushDir = Math.abs(nx) > 0.15 ? Math.sign(nx) : (b.x < WORLD_W * 0.5 ? 1 : -1);
            if (isBigDanger) {
              hurtPlayerFromBoss(b, pushDir * 240, -210, 'CRUSHED! -1 ♥');
            } else {
              b.vx = pushDir * 175;
              b.vy = Math.min(-165, ny * 175);
              b.onPlatform = null;
              b.coyoteTimer = 0;
              SFX.boing();
            }
            o.vx = -pushDir * Math.max(120, Math.abs(o.vx));
            o.vy = Math.min(-180, -Math.abs(o.vy) * 0.85);
            o.hitGrace = 0.30;
          } else {
            const awayDir = Math.abs(nx) > 0.15 ? Math.sign(nx) : (b.x < WORLD_W * 0.5 ? 1 : -1);
            b.vx = awayDir * 225;
            b.vy = Math.min(-230, ny * 240);
            b.bouncedWallInAir = false;
            b.onPlatform = null;
            b.coyoteTimer = 0;
            b.invulnTimer = Math.max(b.invulnTimer, 0.32);
            state.hitstop = 0.045;
            state.shake = Math.max(state.shake, o.mass === 1 ? 8 : 6);

            if (o.mass <= 1) {
              orbs.splice(i, 1);
              SFX.perfect();
              const pts = addPot(180);
              spawnParticles(o.x, o.y, '#34d399', 22, 220);
              spawnPopup(o.x, o.y - 18, `POP! (+${pts})`, '#34d399', 15);
            } else {
              const m1 = Math.ceil(o.mass / 2);
              const m2 = Math.floor(o.mass / 2);
              const sep = Math.max(18, splitterRadius(m1) * 0.7);
              const leftOrb = createSplitterOrb(
                clamp(o.x - sep, PLAY_L + splitterRadius(m1), PLAY_R - splitterRadius(m1)),
                o.y, -135 - Math.random() * 45, -245 - Math.random() * 40, m1, 1.85
              );
              const rightOrb = createSplitterOrb(
                clamp(o.x + sep, PLAY_L + splitterRadius(m2), PLAY_R - splitterRadius(m2)),
                o.y, 135 + Math.random() * 45, -245 - Math.random() * 40, m2, 1.85
              );
              leftOrb.squash = 0.35;
              rightOrb.squash = 0.35;
              orbs.splice(i, 1, leftOrb, rightOrb);
              SFX.bank();
              const pts = addPot(100);
              spawnParticles(o.x, o.y, isBigDanger ? '#f43f5e' : '#38bdf8', 18, 200);
              spawnPopup(o.x, o.y - o.r - 12, `SPLIT ${m1} + ${m2}! (+${pts})`, '#fbbf24', 14);
            }
            break;
          }
        }

        if (orbs.length === 0) {
          completeBossArena(ar, 1200, 'THE SPLITTER DEFEATED!', '#c084fc', '#34d399');
          return;
        }
        syncBossHud();
      }

      function drawSplitterArena(ar) {
        if (!ar.defeated) {
          ctx.save();
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#c084fc';
          ctx.shadowBlur = 14;
          ctx.beginPath(); ctx.moveTo(PLAY_L, ar.ceilY); ctx.lineTo(PLAY_R, ar.ceilY); ctx.stroke();
          ctx.shadowBlur = 0;
          ctx.restore();
        }
        const be = state.boss;
        if (!be || be.kind !== 'splitter') return;

        for (let i = 0; i < be.orbs.length; i++) {
          const o = be.orbs[i];
          const isDanger = o.mass >= 2;
          const isFinal = o.mass === 1;

          ctx.save();
          ctx.translate(o.x, o.y);
          const wob = Math.sin(o.wobblePhase) * 0.05;
          ctx.scale(1 + o.squash + wob, 1 - o.squash * 0.8 - wob);

          if (isDanger) {
            const p = 0.45 + 0.35 * Math.sin(state.time * 10 + i);
            ctx.strokeStyle = `rgba(244, 63, 94, ${p})`;
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, o.r + 6, 0, Math.PI * 2); ctx.stroke();
          }

          let c0 = '#e0f2fe', c1 = '#38bdf8', c2 = '#1e3a8a', rim = '#7dd3fc';
          if (isDanger) { c0 = '#fecdd3'; c1 = '#e11d48'; c2 = '#4c0519'; rim = '#fb7185'; }
          else if (isFinal) { c0 = '#d1fae5'; c1 = '#10b981'; c2 = '#064e3b'; rim = '#6ee7b7'; }
          else { c0 = '#f3e8ff'; c1 = '#a855f7'; c2 = '#3b0764'; rim = '#d8b4fe'; }

          ctx.shadowColor = rim; ctx.shadowBlur = isDanger ? 18 : 12;
          const g = ctx.createRadialGradient(-o.r * 0.3, -o.r * 0.3, 3, 0, 0, o.r);
          g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2);
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(0, 0, o.r, 0, Math.PI * 2); ctx.fill();
          ctx.lineWidth = 2.4; ctx.strokeStyle = rim; ctx.stroke();
          ctx.shadowBlur = 0;

          ctx.fillStyle = 'rgba(255,255,255,0.38)';
          ctx.beginPath(); ctx.ellipse(-o.r * 0.32, -o.r * 0.32, o.r * 0.24, o.r * 0.14, -Math.PI / 4, 0, Math.PI * 2); ctx.fill();

          ctx.font = `900 ${Math.max(11, Math.round(o.r * 0.56))}px "JetBrains Mono", monospace`;
          ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(`${o.mass}`, 0, 1);
          ctx.restore();
        }
      }

      function drawBossArenaGates(viewTopY, viewBotY) {
        for (let i = 0; i < state.bossArenas.length; i++) {
          const ar = state.bossArenas[i];
          if (!ar.built) continue;
          if (ar.floorY < viewTopY - 420 || ar.ceilY > viewBotY + 120) continue;

          const gapL = WORLD_W / 2 - ENTRANCE_GAP_W / 2;
          const gapR = WORLD_W / 2 + ENTRANCE_GAP_W / 2;

          ctx.save();
          if (!ar.sealed && !ar.defeated) {
            // Glowing entrance beacon & chevrons below the small opening
            const pulse = 0.55 + 0.45 * Math.sin(state.time * 5);
            ctx.strokeStyle = ar.accent;
            ctx.globalAlpha = 0.45 + pulse * 0.45;
            ctx.lineWidth = 2.5;
            ctx.setLineDash([6, 5]);
            ctx.beginPath();
            ctx.moveTo(gapL, ar.floorY + 24);
            ctx.lineTo(gapL, ar.floorY - 12);
            ctx.moveTo(gapR, ar.floorY + 24);
            ctx.lineTo(gapR, ar.floorY - 12);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.globalAlpha = 0.85;
            ctx.font = '800 11px "JetBrains Mono", monospace';
            ctx.fillStyle = ar.accent;
            ctx.textAlign = 'center';
            ctx.fillText(`▲ ${ar.name} • ${ar.altM}m ▲`, WORLD_W / 2, ar.floorY - 18 - pulse * 4);
          } else if (ar.sealed && !ar.defeated) {
            // Sealed laser lock seam across the closed entrance
            ctx.strokeStyle = ar.accent;
            ctx.lineWidth = 3;
            ctx.shadowColor = ar.accent;
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(gapL - 4, ar.floorY + 2);
            ctx.lineTo(gapR + 4, ar.floorY + 2);
            ctx.stroke();
            ctx.shadowBlur = 0;
          }
          ctx.restore();
        }
      }

      function syncBossHud() {
        const be = state.boss;
        if (!be) {
          bossHpFill.style.width = '0%';
          bossPhaseEl.textContent = 'DEFEATED!';
          bossPhaseEl.style.color = '#34d399';
          bossHpTxt.textContent = 'CLEAR';
          return;
        }
        if (be.kind === 'splitter') {
          const totalMass = be.orbs.reduce((s, o) => s + o.mass, 0);
          const killable = be.orbs.filter(o => o.mass === 1).length;
          const dangerCnt = be.orbs.filter(o => o.mass >= 2).length;
          bossNameEl.textContent = 'THE SPLITTER';
          bossHpTxt.textContent = `${totalMass} / ${be.maxMass}`;
          bossHpFill.style.width = `${Math.max(0, (totalMass / be.maxMass) * 100)}%`;
          if (killable > 0) {
            bossPhaseEl.textContent = `${be.orbs.length} ORBS (${killable} POPPABLE!)`;
            bossPhaseEl.style.color = '#34d399';
          } else if (dangerCnt > 0) {
            bossPhaseEl.textContent = `${be.orbs.length} ORB${be.orbs.length > 1 ? 'S' : ''} — BIG DANGER!`;
            bossPhaseEl.style.color = '#f43f5e';
          } else {
            bossPhaseEl.textContent = `${be.orbs.length} ORBS — KEEP SPLITTING!`;
            bossPhaseEl.style.color = '#d8b4fe';
          }
          return;
        }
        if (be.kind === 'cat') {
          bossNameEl.textContent = 'THE STRAY CAT';
          if (be.phase === 'sitting' || be.phase === 'qa') {
            bossHpTxt.textContent = 'WAITING';
            bossHpFill.style.width = '100%';
            bossPhaseEl.textContent = 'APPROACH TO TALK';
            bossPhaseEl.style.color = '#fbbf24';
          } else if (be.phase === 'chase') {
            const curM = Math.max(0, Math.round(-state.ball.y / 25));
            const remM = Math.max(0, be.chaseGoalM - curM);
            bossHpTxt.textContent = `${remM}m LEFT`;
            bossHpFill.style.width = `${Math.max(0, (remM / 200) * 100)}%`;
            bossPhaseEl.textContent = be.chaseLeapTimer > 0 ? 'CHASING!' : `JUMP IN ${be.chaseTimer.toFixed(1)}s`;
            bossPhaseEl.style.color = be.chaseTimer < 1.0 ? '#f43f5e' : '#34d399';
          } else if (be.phase === 'aggressive') {
            bossHpTxt.textContent = `${be.hp} / ${be.maxHp}`;
            bossHpFill.style.width = `${Math.max(0, (be.hp / be.maxHp) * 100)}%`;
            if (be.atkState === 'vulnerable') {
              bossPhaseEl.textContent = `HIT WINDOW ${be.atkTimer.toFixed(1)}s`;
              bossPhaseEl.style.color = '#34d399';
            } else if (be.atkState === 'suspend') {
              bossPhaseEl.textContent = 'READY TO DODGE!';
              bossPhaseEl.style.color = '#fbbf24';
            } else if (be.atkState === 'pounce') {
              bossPhaseEl.textContent = 'JUMP TO DODGE!';
              bossPhaseEl.style.color = '#f43f5e';
            } else {
              bossPhaseEl.textContent = 'AGGRESSIVE';
              bossPhaseEl.style.color = '#fb7185';
            }
          }
          return;
        }
        if (be.kind === 'phantom') {
          bossNameEl.textContent = 'THE PHANTOM';
          bossHpTxt.textContent = `${be.hp} / ${be.maxHp}`;
          bossHpFill.style.width = `${Math.max(0, (be.hp / be.maxHp) * 100)}%`;
          if (be.laserState === 'pulsate') {
            bossPhaseEl.textContent = 'TAKE COVER!';
            bossPhaseEl.style.color = '#fbbf24';
          } else if (be.laserState === 'firing') {
            bossPhaseEl.textContent = 'LASER!';
            bossPhaseEl.style.color = '#f43f5e';
          } else if (be.hitGraceTimer > 0) {
            bossPhaseEl.textContent = `IMMUNE ${be.hitGraceTimer.toFixed(1)}s`;
            bossPhaseEl.style.color = '#cbd5e1';
          } else {
            bossPhaseEl.textContent = 'FULL CHARGE FLICK';
            bossPhaseEl.style.color = '#38bdf8';
          }
          return;
        }
        bossNameEl.textContent = 'THE IRON ORB';
        bossHpTxt.textContent = `${be.hp} / ${be.maxHp}`;
        bossHpFill.style.width = `${Math.max(0, (be.hp / be.maxHp) * 100)}%`;
        if (be.pulsateTimer > 0) {
          bossPhaseEl.textContent = 'PULSATING!';
          bossPhaseEl.style.color = '#fbbf24';
        } else if (be.phase === 'spiky') {
          bossPhaseEl.textContent = `SPIKES ${be.phaseTimer.toFixed(1)}s`;
          bossPhaseEl.style.color = '#f43f5e';
        } else {
          bossPhaseEl.textContent = `OPEN! ${be.phaseTimer.toFixed(1)}s`;
          bossPhaseEl.style.color = '#34d399';
        }
      }

      // =========================================================================
      // 8. RESET, PAUSE & ANTI-FREEZE LAUNCH
      // =========================================================================
      function resetRun(startPlaying = true) {
        SFX.stopCharge();
        clearAllInputs();

        state.bankedScore = 0;
        state.unbankedPot = 0;
        state.flowMult = 1.0;
        state.peakMult = 1.0;
        state.lives = MAX_LIVES;
        state.peakHeightM = 0;
        state.highestYReached = 0;
        state.nextSectorY = -SECTOR_STEP_PX;
        state.sectorCount = 0;
        state.lastSavePlatId = null;
        state.saveRestoreOffered = false;
        state.nextHealthPlatIdx = 35 + Math.floor(Math.random() * 6);
        state.voidActive = false;
        state.voidY = 165;
        state.voidGraceTimer = 0;
        state.shake = 0;
        state.hitstop = 0;
        state.recoveryFlash = 0;
        state.activeBossIdx = -1;
        state.bossType = null;
        state.boss = null;
        state.bossSpikes = [];
        state.phantomTrail = [];
        state.arenaCleared = true;
        state.bossClearBannerTimer = 0;
        state.testBossCursor = 0;
        bossHud.classList.add('hidden');
        overlayCatQa.classList.add('hidden');
        state.particles = [];
        state.crumbleShards = [];
        state.popups = [];
        state.windZones = {};
        state.activePerks = { rocket: 0, midair: 0, feather: 0, grip: 0, frost: 0, surge: 0, stickyCoat: 0, arcSight: 0 };
        syncPerkHud();

        initPlatforms();
        const startPlat = state.platforms[0];
        const b = state.ball;
        b.x = WORLD_W / 2;
        b.y = startPlat.cy - startPlat.hh - BALL_R;
        b.vx = 0;
        b.vy = 0;
        b.localX = 0;
        b.tangentVel = 0;
        b.gripTimer = 0;
        b.spinAngle = 0;
        b.onPlatform = startPlat;
        b.ignorePlatId = -1;
        b.ignorePlatTimer = 0;
        b.aimDeg = 0;
        b.isCharging = false;
        b.charge = 0;
        b.overchargeHold = 0;
        b.chargeCancelled = false;
        b.coatedLanding = false;
        b.campTimer = 0;
        b.campRoastAcc = 0;
        b.bouncedWallInAir = false;
        b.lastPlatformId = startPlat.id;
        b.launchPlatId = startPlat.id;
        b.squashX = 1;
        b.squashY = 1;
        b.coyoteTimer = 0;
        b.coyotePlatId = -1;
        b.stuckTimer = 0;
        b.stallX = b.x;
        b.stallY = b.y;
        b.invulnTimer = 0;
        b.dodgeIframeTimer = 0;
        b.lastLaunchCharge = 0;
        b.lastLaunchAimLocked = false;
        b.trail = [];

        state.camY = -135;

        overlayPause.classList.add('hidden');
        overlaySector.classList.add('hidden');
        overlaySavepoint.classList.add('hidden');
        overlayGameover.classList.add('hidden');
        if (startPlaying) {
          state.mode = 'PLAYING';
          overlayStart.classList.add('hidden');
        } else {
          state.mode = 'START';
          overlayStart.classList.remove('hidden');
        }
        updateHUD();
      }

      function togglePause() {
        if (state.mode === 'PLAYING') {
          SFX.click();
          SFX.stopCharge();
          input.keyCharge = false;
          input.chargeBtnPtr = null;
          btnCharge.classList.remove('pressed');
          chargeFillBg.style.height = '0%';
          state.ball.isCharging = false;
          state.ball.charge = 0;
          state.mode = 'PAUSED';
          state.pauseElapsed = 0;
          state.pauseDecayAcc = 0;
          state.pauseChatAcc = 0;
          graceFill.style.width = '100%';
          graceFill.classList.remove('expired');
          graceLbl.textContent = 'FREE PAUSE GRACE';
          graceLbl.style.color = '#34d399';
          graceVal.textContent = '6.0s';
          overlayPause.classList.remove('hidden');
        } else if (state.mode === 'PAUSED') {
          SFX.click();
          state.mode = 'PLAYING';
          overlayPause.classList.add('hidden');
        }
      }

      function launchBall() {
        const b = state.ball;
        if ((!b.onPlatform && b.coyoteTimer <= 0 && b.stuckTimer < 0.40) || !b.isCharging) return;

        // ANTI-FREEZE: read platform id & surface normal BEFORE clearing onPlatform
        const pl = b.onPlatform;
        const launchedId = pl ? pl.id : (b.coyoteTimer > 0 ? b.coyotePlatId : -1);
        const plAngle = (pl && Number.isFinite(pl.angle)) ? pl.angle : 0;
        const upX = pl ? Math.sin(plAngle) : 0;
        const upY = pl ? -Math.cos(plAngle) : -1;

        const pct = Number.isFinite(b.charge) ? clamp(b.charge, 0.08, 1.0) : 0.25;
        b.lastLaunchCharge = pct;
        if (state.boss && state.boss.kind === 'phantom') {
          b.lastLaunchAimLocked = state.boss.aimLockTimer > 0.15;
          state.boss.aimLockTimer = 0;
        } else {
          b.lastLaunchAimLocked = false;
        }
        if (state.boss && state.boss.kind === 'cat' && state.boss.phase === 'aggressive') {
          b.dodgeIframeTimer = 0.28;
        }
        const hasRocket = state.activePerks && state.activePerks.rocket > 0;
        const spd = (MIN_LAUNCH_SPD + pct * (MAX_LAUNCH_SPD - MIN_LAUNCH_SPD)) * (hasRocket ? 1.38 : 1.0);
        if (hasRocket) {
          state.activePerks.rocket = Math.max(0, state.activePerks.rocket - 1);
          syncPerkHud();
          spawnPopup(b.x, b.y - 26, '🚀 BOOST!', '#fb923c', 15);
          spawnParticles(b.x, b.y + BALL_R, '#fb923c', 20, 220);
        }
        if (state.activePerks && state.activePerks.arcSight > 0) {
          state.activePerks.arcSight = Math.max(0, state.activePerks.arcSight - 1);
          syncPerkHud();
        }
        b.coatedLanding = false;
        const rad = (b.aimDeg - 90) * (Math.PI / 180);

        b.launchPlatId = launchedId;
        b.onPlatform = null;
        b.ignorePlatId = launchedId;
        b.ignorePlatTimer = launchedId > 0 ? 0.09 : 0;
        b.coyoteTimer = 0;
        b.coyotePlatId = -1;
        b.stuckTimer = 0;

        b.x += upX * 2.5;
        b.y += upY * 2.5;
        b.vx = Math.cos(rad) * spd;
        b.vy = Math.sin(rad) * spd;
        b.tangentVel = 0;
        b.gripTimer = 0;
        b.isCharging = false;
        b.charge = 0;
        b.overchargeHold = 0;
        b.campTimer = 0;
        b.bouncedWallInAir = false;
        b.squashX = 0.78;
        b.squashY = 1.26;
        state.voidActive = false;

        chargeFillBg.style.height = '0%';
        chargeBtnTxt.textContent = '⚡ HOLD TO CHARGE';

        SFX.launch(pct);
        spawnParticles(b.x, b.y + BALL_R, '#fde68a', 9, 130);
      }

      // =========================================================================
      // 9. SOLID CIRCLE-VS-OBB COLLISION (Slow, Weighted Landing Damping)
      // =========================================================================
      function resolveBallVsOBB(b, pl) {
        if (!pl || pl.collapsed) return false;
        if (b.ignorePlatTimer > 0 && pl.id === b.ignorePlatId) return false;

        const angle = Number.isFinite(pl.angle) ? pl.angle : 0;
        const dx = b.x - pl.cx;
        const dy = b.y - pl.cy;
        const cos = Math.cos(-angle);
        const sin = Math.sin(-angle);

        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;

        const clx = clamp(lx, -pl.hw, pl.hw);
        const cly = clamp(ly, -pl.hh, pl.hh);

        const dlx = lx - clx;
        const dly = ly - cly;
        const distSq = dlx * dlx + dly * dly;
        if (distSq >= BALL_R * BALL_R) return false;

        let nx, ny, pen, nly;
        const dist = Math.sqrt(distSq);
        const wcos = Math.cos(angle);
        const wsin = Math.sin(angle);
        if (dist < 1e-5) {
          const penX = pl.hw - Math.abs(lx);
          const penY = pl.hh - Math.abs(ly);
          let nlx = 0;
          if (b.vy > 0 && Math.abs(lx) <= pl.hw && ly < pl.hh * 0.6) {
            nlx = 0;
            nly = -1;
            pen = (ly + pl.hh) + BALL_R;
          } else if (penX < penY) {
            nlx = lx >= 0 ? 1 : -1;
            nly = 0;
            pen = penX + BALL_R;
          } else {
            nlx = 0;
            nly = ly >= 0 ? 1 : -1;
            pen = penY + BALL_R;
          }
          nx = nlx * wcos - nly * wsin;
          ny = nlx * wsin + nly * wcos;
        } else {
          const nlx = dlx / dist;
          nly = dly / dist;
          pen = BALL_R - dist;
          nx = nlx * wcos - nly * wsin;
          ny = nlx * wsin + nly * wcos;
        }

        if (!Number.isFinite(nx) || !Number.isFinite(ny) || !Number.isFinite(pen)) return false;

        b.x += nx * pen;
        b.y += ny * pen;

        const vn = b.vx * nx + b.vy * ny;
        if (vn >= 0) return true;

        const stickyEdgeCatch = pl.type === 'sticky' && Math.abs(lx) <= pl.hw + BALL_R * 0.55 && nly < -0.50;
        if ((Math.abs(lx) <= pl.hw && nly < -0.58) || stickyEdgeCatch) {
          // TOP SURFACE LANDING
          const wasAir = !b.onPlatform;
          // Project incoming world velocity onto platform tangent axis
          const tx = Math.cos(angle);
          const ty = Math.sin(angle);
          const vt = b.vx * tx + b.vy * ty;

          b.onPlatform = pl;
          pl.touched = true;
          if (pl.isSavePoint && (state.lastSavePlatId === null || pl.id > state.lastSavePlatId)) {
            state.lastSavePlatId = pl.id;
            state.saveRestoreOffered = false;
            if (pl.isWindSave) {
              spawnPopup(b.x, b.y - 30, 'SAVE AREA CHECKPOINT', '#34d399', 14);
              spawnParticles(b.x, b.y + BALL_R, '#34d399', 14, 150);
            }
          }
          if (state.lastSavePlatId !== null) {
            const sp = state.platforms.find(p => p.id === state.lastSavePlatId);
            if (sp && pl.cy <= sp.cy) state.saveRestoreOffered = false;
          }
          b.localX = clamp(lx, -pl.hw, pl.hw);
          b.squashX = 1.26;
          b.squashY = 0.78;
          b.vx = 0;
          b.vy = 0;

          if (wasAir) {
            const isDifferentPlat = pl.id !== b.lastPlatformId && pl.type !== 'rooftop';
            const isFirstVisit = isDifferentPlat && !pl.visited;
            const fromPlatId = b.launchPlatId > 0 ? b.launchPlatId : b.lastPlatformId;
            const isSkipJump = isDifferentPlat && fromPlatId > 0 && (pl.id - fromPlatId) >= 2;
            const skipMult = isSkipJump ? 2 : 1;
            const isPerfect = pl.type !== 'rooftop' && Math.abs(lx) <= pl.hw * 0.30;
            const impactFactor = clamp(Math.hypot(b.vx, b.vy) / 300, 0.35, 2.0);
            const slopeKick = Math.sin(angle) * impactFactor * 95;
            const rawSlide = vt * 0.68 + slopeKick;

            const useStickyCoat = pl.type !== 'sticky' && pl.type !== 'rooftop' && state.activePerks && state.activePerks.stickyCoat > 0;
            if (useStickyCoat) {
              state.activePerks.stickyCoat = Math.max(0, state.activePerks.stickyCoat - 1);
              b.coatedLanding = true;
              syncPerkHud();
            } else {
              b.coatedLanding = false;
            }
            if (pl.type === 'sticky' || useStickyCoat) {
              b.tangentVel = 0;
              b.gripTimer = 0;
              SFX.land(state.flowMult);
              spawnParticles(b.x, b.y + BALL_R, '#c084fc', 12, 125);
              if (useStickyCoat && isPerfect && isDifferentPlat) {
                bumpFlow(0.5);
                if (isFirstVisit) {
                  const pts = addPot(160 * skipMult);
                  spawnPopup(b.x, b.y - 26, isSkipJump ? `SKIP 2× PERFECT +0.5x (+${pts})` : `PERFECT +0.5x (+${pts})`, '#fbbf24', 15);
                } else {
                  spawnPopup(b.x, b.y - 26, `PERFECT +0.5x`, '#fbbf24', 15);
                }
              }
            } else if (isPerfect) {
              // PERFECT LANDING: Rewarding bonus + noticeable controlled slide based on speed & angle
              b.tangentVel = clamp(rawSlide * 0.65, -95, 95);
              b.gripTimer = 0.08;
              if (pl.hasTimeout) pl.holdTimer = pl.maxHold;
              SFX.perfect();
              if (isDifferentPlat) {
                bumpFlow(0.5);
                if (isFirstVisit) {
                  const pts = addPot(160 * skipMult);
                  spawnPopup(b.x, b.y - 26, isSkipJump ? `SKIP 2× PERFECT +0.5x (+${pts})` : `PERFECT +0.5x (+${pts})`, '#fbbf24', 15);
                } else {
                  spawnPopup(b.x, b.y - 26, `PERFECT +0.5x`, '#fbbf24', 15);
                }
                spawnParticles(b.x, b.y + BALL_R, '#fbbf24', 18, 200);
              }
            } else if (pl.type === 'slope' || pl.type === 'seesaw') {
              // Stronger natural landing slide scaled by incoming speed & tilt angle
              b.tangentVel = clamp(rawSlide * 1.0, -165, 165);
              b.gripTimer = 0;
              SFX.land(state.flowMult);
              spawnParticles(b.x, b.y + BALL_R, '#fde68a', 8, 95);
            } else {
              // Flat / moving / glass / rooftop: clear momentum glide proportional to landing speed
              b.tangentVel = clamp(vt * 0.62, -145, 145);
              b.gripTimer = 0;
              SFX.land(state.flowMult);
              spawnParticles(b.x, b.y + BALL_R, '#bae6fd', 7, 90);
            }

            if (b.bouncedWallInAir && isDifferentPlat) {
              const bankFlow = (state.activePerks && state.activePerks.surge > 0) ? 2.0 : 1.0;
              bumpFlow(bankFlow);
              SFX.bank();
              spawnParticles(b.x, b.y, '#38bdf8', 20, 220);
              if (isFirstVisit) {
                const pts = addPot(250 * skipMult);
                spawnPopup(b.x, b.y - 44, isSkipJump ? `SKIP 2× BANK SHOT +${bankFlow.toFixed(1)}x (+${pts})` : `BANK SHOT +${bankFlow.toFixed(1)}x (+${pts})`, '#38bdf8', 16);
              } else {
                spawnPopup(b.x, b.y - 44, `BANK SHOT +${bankFlow.toFixed(1)}x`, '#38bdf8', 16);
              }
            } else if (isDifferentPlat) {
              bumpFlow(0.15);
              if (isFirstVisit) {
                const pts = addPot(55 * skipMult);
                if (isSkipJump && !isPerfect) {
                  spawnPopup(b.x, b.y - 26, `SKIP 2× (+${pts})`, '#34d399', 15);
                }
              }
            }

            if (pl.type !== 'rooftop') pl.visited = true;
            b.bouncedWallInAir = false;
            b.lastPlatformId = pl.id;
            b.campTimer = 0;
          }
        } else {
          // SOLID UNDERSIDE / SIDE / EDGE DEFLECTION (Cannot pass through!)
          // Damped deflection on top corners & magnetic pads so fast falls don't trampoline-bounce
          const isTopCorner = nly < -0.35;
          const rest = pl.type === 'sticky'
            ? 0.10
            : (isTopCorner ? 0.14 : (Math.abs(vn) > 65 ? 0.58 : 0.15));
          b.vx -= (1 + rest) * vn * nx;
          b.vy -= (1 + rest) * vn * ny;
          if (Math.abs(vn) > 70) {
            SFX.bonk();
            state.shake = Math.max(state.shake, 7);
            spawnParticles(b.x - nx * BALL_R, b.y - ny * BALL_R, '#fb7185', 11, 165);
            if (nly > 0.58) spawnPopup(b.x, b.y + 18, 'BONK!', '#fb7185', 14);
          }
        }
        return true;
      }

      // =========================================================================
      // 10. MAIN UPDATE LOOP
      // =========================================================================
      function update(dt) {
        state.time += dt;
        updateLivingSky(dt);

        if (state.mode === 'PAUSED') {
          state.pauseElapsed += dt;
          const rem = Math.max(0, 6.0 - state.pauseElapsed);
          graceVal.textContent = rem > 0 ? `${rem.toFixed(1)}s` : 'DECAYING!';
          graceFill.style.width = `${(rem / 6.0) * 100}%`;
          if (rem <= 0) {
            graceFill.classList.add('expired');
            graceLbl.textContent = 'CHAT IMPATIENT!';
            graceLbl.style.color = '#f43f5e';
            state.pauseDecayAcc += dt;
            if (state.pauseDecayAcc >= 1.6 && state.flowMult > 1.0) {
              state.pauseDecayAcc = 0;
              bumpFlow(-0.25);
              updateHUD();
            }
          }
          return;
        }

        if (state.mode !== 'PLAYING') return;
        if (state.hitstop > 0) {
          state.hitstop = Math.max(0, state.hitstop - dt);
          return;
        }

        state.shake = Math.max(0, state.shake - dt * 36);
        state.recoveryFlash = Math.max(0, state.recoveryFlash - dt * 1.8);
        state.leftWallGlow = Math.max(0, state.leftWallGlow - dt * 2.5);
        state.rightWallGlow = Math.max(0, state.rightWallGlow - dt * 2.5);
        state.voidGraceTimer = Math.max(0, state.voidGraceTimer - dt);

        const b = state.ball;
        b.ignorePlatTimer = Math.max(0, b.ignorePlatTimer - dt);
        b.gripTimer = Math.max(0, b.gripTimer - dt);
        if (b.onPlatform) {
          b.coyoteTimer = 0;
          b.coyotePlatId = -1;
        } else if (b.coyoteTimer > 0) {
          b.coyoteTimer = Math.max(0, b.coyoteTimer - dt);
          if (b.vy > 140) b.coyoteTimer = 0;
        }
        b.squashX += (1 - b.squashX) * Math.min(1, dt * 12);
        b.squashY += (1 - b.squashY) * Math.min(1, dt * 12);

        // 1. Update Platforms (Moving, Slow Viscous Seesaw, 5.0s Timeouts)
        for (let i = 0; i < state.platforms.length; i++) {
          const pl = state.platforms[i];
          pl.prevCx = pl.cx;

          if (pl.type === 'moving' && !pl.collapsed) {
            pl.cx = pl.baseCx + Math.sin(state.time * pl.moveSpeed + pl.movePhase) * pl.moveRange;
          }

          if (pl.type === 'seesaw') {
            if (b.onPlatform === pl) {
              const u = clamp(b.localX / Math.max(1, pl.hw), -1, 1);
              let targetAngle = 0;
              if (Math.abs(u) >= SEESAW_DEADZONE) {
                targetAngle = Math.sign(u) * ((Math.abs(u) - SEESAW_DEADZONE) / (1 - SEESAW_DEADZONE)) * pl.maxSeesawRad;
              }
              // Viscous heavy damping + randomized per-seesaw tilt speed
              const rawDelta = (targetAngle - pl.angle) * Math.min(1, dt * 2.2);
              const maxStep = pl.seesawTiltSpd * dt;
              const step = clamp(rawDelta, -maxStep, maxStep);
              pl.angle += step;
              if (Math.abs(step) > 0.0012 && b.creakTickTimer <= 0) {
                b.creakTickTimer = 0.55;
                SFX.creak();
              }
            } else {
              // Smoothly self-level back to 0° when unoccupied
              pl.angle *= Math.exp(-1.8 * dt);
              if (Math.abs(pl.angle) < 0.001) pl.angle = 0;
            }
          }

          if (pl.collapsed && !pl.isBossGate) {
            pl.respawnTimer -= dt;
            if (pl.respawnTimer <= 0) {
              pl.collapsed = false;
              pl.touched = false;
              pl.holdTimer = pl.maxHold;
              pl.crumbleFreeze = 0;
              pl.lastTickSec = 2;
            }
          } else if (pl.touched && pl.hasTimeout) {
            if (b.onPlatform === pl) {
              if (state.activePerks && state.activePerks.frost > 0) {
                // Frost Touch keeps crumbling platforms solid
              } else if (pl.crumbleFreeze > 0) {
                pl.crumbleFreeze = Math.max(0, pl.crumbleFreeze - dt);
              } else {
                pl.holdTimer -= dt;
                const dmg = 1 - Math.max(0, pl.holdTimer / pl.maxHold);
                pl.crumbleDropTimer = (pl.crumbleDropTimer || 0) - dt;
                if (pl.crumbleDropTimer <= 0 && pl.holdTimer > 0) {
                  pl.crumbleDropTimer = Math.max(0.06, 0.34 - dmg * 0.27);
                  spawnCrumbleShards(pl, dmg > 0.65 ? 2 : 1, false);
                }
                if (pl.holdTimer > 0 && pl.holdTimer <= 1.5 && Math.ceil(pl.holdTimer * 2) < pl.lastTickSec + 2) {
                  pl.lastTickSec = Math.floor(pl.holdTimer * 2) - 1;
                  SFX.tick();
                }
              }
            } else {
              // Start healing immediately upon leaving; completely healed by 5 seconds
              pl.holdTimer = Math.min(pl.maxHold, pl.holdTimer + (pl.maxHold / 5.0) * dt);
              if (pl.holdTimer > 1.5) pl.lastTickSec = 2;
              if (pl.holdTimer >= pl.maxHold) {
                pl.holdTimer = pl.maxHold;
                pl.touched = false;
                pl.crumbleFreeze = 0;
                pl.lastTickSec = 2;
              }
            }
            if (pl.touched && pl.holdTimer <= 0) {
              pl.collapsed = true;
              _emitBallTrigger('fragile');
              pl.crumbleFreeze = 0;
              pl.respawnTimer = pl.type === 'glass' ? 4.0 : 3.5;
              spawnCrumbleShards(pl, pl.type === 'glass' ? 14 : 11, true);
              if (b.onPlatform === pl) {
                b.onPlatform = null;
                b.isCharging = false;
                b.charge = 0;
                chargeFillBg.style.height = '0%';
                chargeBtnTxt.textContent = '⚡ HOLD TO CHARGE';
                SFX.stopCharge();
              }
              if (pl.type === 'glass') {
                SFX.shatter();
                state.shake = Math.max(state.shake, 6);
                spawnParticles(pl.cx, pl.cy, '#67e8f9', 18, 200);
              } else {
                SFX.bonk();
                spawnParticles(pl.cx, pl.cy, '#fbbf24', 12, 150);
              }
            }
          }
        }

        b.creakTickTimer = Math.max(0, b.creakTickTimer - dt);
        b.skidTickTimer = Math.max(0, b.skidTickTimer - dt);

        // 3. Continuous Aim & Charge (Independent multi-touch; preserved during brief edge coyote window or stall)
        const canControl = !!b.onPlatform || b.coyoteTimer > 0 || b.stuckTimer >= 0.40;
        const aimDir = ((input.keyRight || input.btnRightPtr !== null) ? 1 : 0) -
                       ((input.keyLeft || input.btnLeftPtr !== null) ? 1 : 0);
        if (aimDir !== 0 && canControl) {
          b.aimDeg = clamp(b.aimDeg + aimDir * ANGLE_SPEED_DEG * dt, -MAX_ANGLE_DEG, MAX_ANGLE_DEG);
        }

        if (canControl) {
          if (isChargingHeld()) {
            if (!b.chargeCancelled) {
              if (!b.isCharging) {
                b.isCharging = true;
                b.charge = 0;
                b.overchargeHold = 0;
                SFX.startCharge();
              }
              if (b.charge < 1.0) {
                b.charge = Math.min(1.0, b.charge + (dt / CHARGE_TIME));
                SFX.updateCharge(b.charge);
              } else {
                b.overchargeHold += dt;
                if (b.overchargeHold >= 3.0) {
                  b.isCharging = false;
                  b.charge = 0;
                  b.overchargeHold = 0;
                  b.chargeCancelled = true;
                  chargeFillBg.style.height = '0%';
                  chargeBtnTxt.textContent = '⚡ HOLD TO CHARGE';
                  SFX.stopCharge();
                }
              }
              if (b.isCharging) {
                chargeFillBg.style.height = `${Math.round(b.charge * 100)}%`;
                chargeBtnTxt.textContent = b.overchargeHold > 0
                  ? `⚡ 100% • CANCEL ${(Math.max(0, 3.0 - b.overchargeHold)).toFixed(1)}s`
                  : `⚡ ${Math.round(b.charge * 100)}%`;
              }
            }
          } else {
            b.chargeCancelled = false;
            if (b.isCharging) {
              launchBall();
            } else {
              chargeFillBg.style.height = '0%';
              chargeBtnTxt.textContent = '⚡ HOLD TO CHARGE';
            }
          }

          // Flow Multiplier bleed if stalling on permanent/sticky platform > 2.0s
          if (b.onPlatform && (b.onPlatform.type === 'sticky' || b.onPlatform.type === 'rooftop')) {
            b.campTimer += dt;
            if (b.campTimer > 2.0 && state.flowMult > 1.0) {
              b.campRoastAcc += dt;
              if (b.campRoastAcc >= 1.35) {
                b.campRoastAcc = 0;
                bumpFlow(-0.25);
              }
            }
          }
        } else if (b.isCharging) {
          b.isCharging = false;
          b.charge = 0;
          b.overchargeHold = 0;
          chargeFillBg.style.height = '0%';
          chargeBtnTxt.textContent = '⚡ HOLD TO CHARGE';
          SFX.stopCharge();
        }

        // 4. Decoupled Grounded Drift vs. Sub-Stepped Solid Flight Physics
        if (b.onPlatform) {
          const pl = b.onPlatform;
          const angle = Number.isFinite(pl.angle) ? pl.angle : 0;

          if (b.coatedLanding) {
            b.tangentVel = 0;
          } else if ((state.activePerks && state.activePerks.grip > 0) && (pl.type === 'slope' || pl.type === 'seesaw')) {
            // Grip Boots: zero downhill slide on angled & seesaw platforms
            b.tangentVel *= Math.exp(-12 * dt);
            if (Math.abs(b.tangentVel) < 0.8) b.tangentVel = 0;
          } else if (pl.type === 'slope' || pl.type === 'seesaw') {
            const gripFactor = b.gripTimer > 0 ? 0.35 : 1.0;
            const chargeFactor = b.isCharging ? 0.82 : 1.0;
            const driftAccel = SLOPE_DRIFT_ACCEL * Math.sin(angle) * gripFactor * chargeFactor;

            b.tangentVel += driftAccel * dt;
            b.tangentVel *= Math.exp(-SLOPE_DAMPING * dt);

            const capBase = pl.type === 'seesaw'
              ? 68
              : Math.min(105, 22 + Math.abs(Math.sin(angle)) * 240);
            const maxDrift = capBase * 1.3;
            // Allow landing momentum to carry briefly past maxDrift before damping smoothly back
            if (Math.abs(b.tangentVel) > maxDrift) {
              b.tangentVel *= Math.exp(-3.0 * dt);
            }

            // Subtle skid dust puff & whisper when actively drifting
            if (Math.abs(b.tangentVel) > 6 && b.skidTickTimer <= 0) {
              b.skidTickTimer = 0.22;
              spawnParticles(b.x, b.y + BALL_R - 1, '#fde68a', 1, 30);
              SFX.skid();
            }
          } else if (pl.type === 'sticky') {
            b.tangentVel = 0;
          } else {
            // Flat / Moving / Glass / Rooftop: noticeable smooth landing slide before settling
            b.tangentVel *= Math.exp(-3.4 * dt);
            if (Math.abs(b.tangentVel) < 0.8) b.tangentVel = 0;
          }

          b.localX += b.tangentVel * dt;
          b.spinAngle += (b.tangentVel * dt) / BALL_R;

          // Keep ball solidly blocked on the wall side of any wall-flush platform
          const flushLeft = (pl.cx - pl.hw) <= PLAY_L + 1.5;
          const flushRight = (pl.cx + pl.hw) >= PLAY_R - 1.5;
          if (flushLeft && b.localX < -pl.hw + BALL_R) {
            b.localX = -pl.hw + BALL_R;
            b.tangentVel = Math.abs(b.tangentVel) * 0.25;
          } else if (flushRight && b.localX > pl.hw - BALL_R) {
            b.localX = pl.hw - BALL_R;
            b.tangentVel = -Math.abs(b.tangentVel) * 0.25;
          }

          const wcos = Math.cos(angle);
          const wsin = Math.sin(angle);
          const ly = -(pl.hh + BALL_R);
          b.x = pl.cx + b.localX * wcos - ly * wsin;
          b.y = pl.cy + b.localX * wsin + ly * wcos;

          if (Math.abs(b.localX) > pl.hw) {
            // Roll cleanly off the edge into free fall with brief coyote grace so near-fall jumps don't cancel
            const platVx = (pl.cx - pl.prevCx) / dt;
            b.vx = b.tangentVel * wcos + platVx;
            b.vy = b.tangentVel * wsin;
            b.onPlatform = null;
            b.tangentVel = 0;
            b.coyoteTimer = 0.14;
            b.coyotePlatId = pl.id;
          }
        } else {
          // FREE FLIGHT: 6 sub-steps with strict solid OBB collision
          const subDt = dt / SUBSTEPS;
          for (let s = 0; s < SUBSTEPS; s++) {
            // Midair Control perk: steer left/right while airborne
            if (state.activePerks && state.activePerks.midair > 0) {
              const airDir = ((input.keyRight || input.btnRightPtr !== null) ? 1 : 0) -
                             ((input.keyLeft || input.btnLeftPtr !== null) ? 1 : 0);
              if (airDir !== 0) b.vx = clamp(b.vx + airDir * 420 * subDt, -340, 340);
            }
            // Feather Fall thrust: hold Charge while airborne to thrust (only drains while held)
            if (b.coyoteTimer <= 0 && b.stuckTimer < 0.40 && isChargingHeld() && state.activePerks && state.activePerks.feather > 0) {
              state.activePerks.feather = Math.max(0, state.activePerks.feather - subDt);
              b.vy = Math.max(-220, b.vy - GRAVITY * 1.45 * subDt);
              const thrustDir = ((input.keyRight || input.btnRightPtr !== null) ? 1 : 0) -
                                ((input.keyLeft || input.btnLeftPtr !== null) ? 1 : 0);
              if (thrustDir !== 0) b.vx = clamp(b.vx + thrustDir * 240 * subDt, -280, 280);
              if (s === 0) {
                spawnParticles(b.x, b.y + BALL_R, '#a7f3d0', 1, 75);
                syncPerkHud();
                chargeFillBg.style.height = `${Math.round((state.activePerks.feather / 15) * 100)}%`;
                chargeBtnTxt.textContent = `🪶 THRUST ${state.activePerks.feather.toFixed(1)}s`;
              }
            } else if (s === 0 && b.coyoteTimer <= 0 && b.stuckTimer < 0.40) {
              if (state.activePerks && state.activePerks.feather > 0) {
                chargeFillBg.style.height = '0%';
                chargeBtnTxt.textContent = `🪶 HOLD FOR THRUST`;
              } else {
                chargeFillBg.style.height = '0%';
                chargeBtnTxt.textContent = '⚡ HOLD TO CHARGE';
              }
            }
            const wind = getActiveWindAtY(b.y);
            if (wind) {
              b.vx += wind.dx * WIND_ACCEL * subDt;
              b.vy += wind.dy * WIND_ACCEL * subDt;
            }
            b.vy = Math.min(760, b.vy + GRAVITY * subDt);
            b.x += b.vx * subDt;
            b.y += b.vy * subDt;
            b.spinAngle += (b.vx * subDt) / (BALL_R * 1.4);

            const activeAr = getActiveArena();
            if (activeAr && activeAr.sealed && !activeAr.defeated) {
              const ceilBlocked = !(activeAr.kind === 'cat' && (!state.boss || state.boss.phase !== 'aggressive'));
              if (ceilBlocked && b.y - BALL_R < activeAr.ceilY) {
                b.y = activeAr.ceilY + BALL_R;
                if (b.vy < 0) b.vy = Math.abs(b.vy) * 0.55;
              }
            }
            if (b.x - BALL_R < PLAY_L) {
              b.x = PLAY_L + BALL_R;
              b.vx = Math.abs(b.vx) * 0.72;
              b.bouncedWallInAir = true;
              state.leftWallGlow = 1.0;
              _emitBallTrigger('wallBounce');
              SFX.bank();
              spawnParticles(PLAY_L, b.y, '#38bdf8', 9, 140);
            } else if (b.x + BALL_R > PLAY_R) {
              b.x = PLAY_R - BALL_R;
              b.vx = -Math.abs(b.vx) * 0.72;
              b.bouncedWallInAir = true;
              state.rightWallGlow = 1.0;
              _emitBallTrigger('wallBounce');
              SFX.bank();
              spawnParticles(PLAY_R, b.y, '#38bdf8', 9, 140);
            }

            for (let i = 0; i < state.platforms.length; i++) {
              const pl = state.platforms[i];
              if (Math.abs(pl.cy - b.y) > 120) continue;
              if (resolveBallVsOBB(b, pl)) break;
            }
            if (!b.onPlatform && activeAr && activeAr.sealed && !activeAr.defeated && b.y > activeAr.floorY - BALL_R) {
              const floorPl = activeAr.gatePlat || activeAr.leftFloorPlat;
              if (floorPl) {
                b.y = activeAr.floorY - BALL_R;
                b.vy = 0;
                b.onPlatform = floorPl;
                b.localX = clamp(b.x - floorPl.cx, -floorPl.hw, floorPl.hw);
                b.tangentVel = clamp(b.vx * 0.62, -145, 145);
                b.vx = 0;
                b.bouncedWallInAir = false;
              }
            }
            if (b.onPlatform) break;
          }
        }

        // Track wedged/stalled state (catches zero-momentum stalls & corner micro-bounces)
        if (b.onPlatform) {
          b.stuckTimer = 0;
          b.stallX = b.x;
          b.stallY = b.y;
        } else {
          if (Math.hypot(b.x - b.stallX, b.y - b.stallY) < 6) {
            b.stuckTimer += dt;
          } else {
            b.stuckTimer = 0;
            b.stallX = b.x;
            b.stallY = b.y;
          }
        }

        // Guard against NaN / Infinity
        if (!Number.isFinite(b.x) || !Number.isFinite(b.y) || !Number.isFinite(b.vx) || !Number.isFinite(b.vy)) {
          b.x = WORLD_W / 2;
          b.y = state.camY;
          b.vx = 0;
          b.vy = 0;
          b.onPlatform = null;
        }

        // 5. Height, Sector Cash-Out & Bounded Platform Generation
        const curM = Math.max(0, Math.round(-b.y / 25));
        if (curM > state.peakHeightM) {
          addPot((curM - state.peakHeightM) * 12);
          state.peakHeightM = curM;
        }
        if (b.y < state.highestYReached) {
          state.highestYReached = b.y;
        }
        if (state.highestPlatformY > b.y - 1300) {
          generatePlatformsBounded(b.y - 2100);
        }

        b.trail.unshift({ x: b.x, y: b.y });
        if (b.trail.length > 15) b.trail.pop();

        // 6. Rising red void removed — falling naturally drops you until you catch a lower ledge or rooftop.

        // 6B. Boss Arena Entrance Seal & Boss AI Update
        if (state.bossClearBannerTimer > 0) {
          state.bossClearBannerTimer -= dt;
          if (state.bossClearBannerTimer <= 0 && state.activeBossIdx === -1) {
            bossHud.classList.add('hidden');
          }
        }
        if (state.activeBossIdx === -1) {
          for (let i = 0; i < state.bossArenas.length; i++) {
            const ar = state.bossArenas[i];
            if (ar.built && !ar.sealed && !ar.defeated) {
              if (b.y + BALL_R <= ar.floorY - 10 && b.y >= ar.ceilY + 12) {
                enterBossArena(ar.idx);
                break;
              }
            }
          }
        } else {
          const ar = getActiveArena();
          if (ar) {
            if (ar.kind === 'phantom') updatePhantom(dt, ar);
            else if (ar.kind === 'iron_orb') updateIronOrb(dt, ar);
            else if (ar.kind === 'cat') updateCatBoss(dt, ar);
            else if (ar.kind === 'splitter') updateSplitterBoss(dt, ar);
          }
        }

        // 7. Smooth Vertical Camera (locks cleanly onto sealed boss arena except Cat chase climb)
        const camAr = getActiveArena();
        const inArenaCam = camAr && camAr.sealed && !camAr.defeated &&
          !(camAr.kind === 'cat' && state.boss && state.boss.phase === 'chase');
        const targetCamY = inArenaCam ? (camAr.floorY - 165) : (b.y - state.ch * 0.14);
        state.camY += (targetCamY - state.camY) * Math.min(1, dt * 6.5);

        // 8. VFX Update
        // Active perk timers + pickup collision
        if (state.activePerks) {
          let perkDirty = false;
          ['midair', 'grip', 'frost', 'surge'].forEach(k => {
            if (state.activePerks[k] > 0) {
              state.activePerks[k] = Math.max(0, state.activePerks[k] - dt);
              perkDirty = true;
            }
          });
          if (perkDirty) syncPerkHud();
        }
        if (state.perks && state.perks.length) {
          for (let i = 0; i < state.perks.length; i++) {
            const pk = state.perks[i];
            if (pk.collected) continue;
            pk.y = pk.baseY + Math.sin(state.time * 3.2 + pk.phase) * 5;
            if (Math.hypot(b.x - pk.x, b.y - pk.y) <= BALL_R + pk.r + 5) {
              pk.collected = true;
              const def = PERK_DEFS[pk.type];
              if (pk.type === 'heart') {
                if (state.lives < MAX_LIVES) {
                  state.lives++;
                  spawnPopup(pk.x, pk.y - 18, '+1 ♥', def.color, 15);
                } else {
                  spawnPopup(pk.x, pk.y - 18, 'MAX ♥', def.color, 14);
                }
                updateHUD();
              } else if (pk.type === 'rocket') {
                // Always store as next-jump charge (never auto-jump midair)
                state.activePerks.rocket = Math.min(2, state.activePerks.rocket + 1);
                spawnPopup(pk.x, pk.y - 18, '🚀 ROCKET READY!', def.color, 14);
              } else if (pk.type === 'feather') {
                // 5s of controllable thrust, stackable up to 15s
                state.activePerks.feather = Math.min(15, state.activePerks.feather + 5);
                spawnPopup(pk.x, pk.y - 18, `🪶 +5s THRUST (${state.activePerks.feather.toFixed(0)}s)`, def.color, 14);
              } else if (pk.type === 'stickyCoat') {
                state.activePerks.stickyCoat = Math.min(6, state.activePerks.stickyCoat + 3);
                spawnPopup(pk.x, pk.y - 18, `🟣 STICKY COAT ×${state.activePerks.stickyCoat}`, def.color, 14);
              } else if (pk.type === 'arcSight') {
                state.activePerks.arcSight = Math.min(6, state.activePerks.arcSight + 3);
                spawnPopup(pk.x, pk.y - 18, `🔭 FULL ARC ×${state.activePerks.arcSight}`, def.color, 14);
              } else {
                state.activePerks[pk.type] = Math.max(state.activePerks[pk.type], def.dur);
                spawnPopup(pk.x, pk.y - 18, `${def.icon} ${def.label} (${def.dur}s)`, def.color, 14);
              }
              spawnParticles(pk.x, pk.y, def.color, 16, 185);
              SFX.perfect();
              syncPerkHud();
            }
          }
        }
        // Save Point restore prompt if fallen below latest checkpoint
        if (
          state.activeBossIdx === -1 &&
          !b.onPlatform &&
          b.vy > 0 &&
          state.lastSavePlatId !== null &&
          !state.saveRestoreOffered &&
          state.lives > 1
        ) {
          const savePlat = state.platforms.find(pl => pl.id === state.lastSavePlatId);
          if (savePlat && b.y > savePlat.cy + 145) {
            state.saveRestoreOffered = true;
            openSavePointPrompt();
          }
        }
        if (state.crumbleShards) {
          for (let i = state.crumbleShards.length - 1; i >= 0; i--) {
            const sh = state.crumbleShards[i];
            sh.x += sh.vx * dt;
            sh.y += sh.vy * dt;
            sh.vy += 420 * dt;
            sh.rot += sh.vrot * dt;
            sh.life -= dt;
            if (sh.life <= 0) state.crumbleShards.splice(i, 1);
          }
        }
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const pt = state.particles[i];
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += 320 * dt;
          pt.life -= dt;
          if (pt.life <= 0) state.particles.splice(i, 1);
        }
        for (let i = state.popups.length - 1; i >= 0; i--) {
          const pop = state.popups[i];
          pop.y += pop.vy * dt;
          pop.life -= dt;
          if (pop.life <= 0) state.popups.splice(i, 1);
        }

        updateHUD();
      }

      function openSectorChoice() {
        SFX.perfect();
        SFX.stopCharge();
        clearAllInputs();
        state.ball.isCharging = false;
        state.ball.charge = 0;
        state.ball.overchargeHold = 0;
        state.sectorCount++;
        state.nextSectorY -= SECTOR_STEP_PX;
        state.mode = 'SECTOR_CLEAR';
        sectorTitle.textContent = `SECTOR ${state.sectorCount} REACHED!`;
        sectorSub.innerHTML = `Bank your <b style="color:#fbbf24;">${state.unbankedPot.toLocaleString()}</b> pot safely (+1 ♥ if below 5) or Double Down for +1.0x Flow!`;
        sectorPot.textContent = state.unbankedPot.toLocaleString();
        sectorMult.textContent = `${state.flowMult.toFixed(1)}x`;
        overlaySector.classList.remove('hidden');
      }

      function openSavePointPrompt() {
        SFX.stopCharge();
        clearAllInputs();
        state.ball.isCharging = false;
        state.ball.charge = 0;
        state.ball.overchargeHold = 0;
        state.mode = 'SAVE_PROMPT';
        overlaySavepoint.classList.remove('hidden');
        _emitBallTrigger('fall');
      }

      function handleLifeLost() {
        const prevFlow = state.flowMult;
        SFX.lifeLost();
        SFX.stopCharge();
        if (!_noLifeDeplete()) state.lives--;
        state.unbankedPot = Math.floor(state.unbankedPot * 0.5);
        state.flowMult = 1.0;
        _emitBallTrigger(prevFlow >= 1.5 ? 'flowReset' : 'lifeLost');
        state.shake = 14;
        state.recoveryFlash = 0.45;

        if (!_noLifeDeplete() && state.lives <= 0) {
          state.mode = 'GAMEOVER';
          const finalTotal = state.bankedScore + state.unbankedPot;
          if (finalTotal > state.bestScore) {
            state.bestScore = finalTotal;
            try { localStorage.setItem(BEST_KEY, String(state.bestScore)); } catch (_) {}
          }
          goScore.textContent = finalTotal.toLocaleString();
          goHeight.textContent = `${state.peakHeightM}m`;
          goMult.textContent = `${state.peakMult.toFixed(1)}x`;
          goBest.textContent = state.bestScore.toLocaleString();
          overlayGameover.classList.remove('hidden');
          updateHUD();
          return;
        }

        let safePlat = null;
        for (let i = 0; i < state.platforms.length; i++) {
          const pl = state.platforms[i];
          if (pl.cy < state.voidY - 110) {
            if (!safePlat || pl.cy > safePlat.cy) safePlat = pl;
          }
        }
        if (!safePlat) safePlat = state.platforms[state.platforms.length - 1];

        safePlat.collapsed = false;
        safePlat.touched = false;
        safePlat.holdTimer = safePlat.maxHold;
        safePlat.angle = safePlat.baseAngle;

        const b = state.ball;
        b.localX = 0;
        b.tangentVel = 0;
        b.gripTimer = 0.5;
        b.x = safePlat.cx;
        b.y = safePlat.cy - safePlat.hh - BALL_R;
        b.vx = 0;
        b.vy = 0;
        b.onPlatform = safePlat;
        b.isCharging = false;
        b.charge = 0;
        b.overchargeHold = 0;
        b.ignorePlatId = -1;
        b.ignorePlatTimer = 0;
        b.bouncedWallInAir = false;
        b.campTimer = 0;
        b.trail = [];
        chargeFillBg.style.height = '0%';
        chargeBtnTxt.textContent = '⚡ HOLD TO CHARGE';

        state.voidY = safePlat.cy + 270;
        state.voidGraceTimer = 1.6;

        spawnPopup(b.x, b.y - 30, `VOID HIT! ${state.lives} ♥ LEFT`, '#fb7185', 16);
        updateHUD();
      }

      function updateLivingSky(dt) {
        state.nextShootingStar -= dt;
        if (state.nextShootingStar <= 0 && !state.shootingStar) {
          state.nextShootingStar = 11 + Math.random() * 9;
          state.shootingStar = {
            x: state.cw * (0.2 + Math.random() * 0.65),
            y: state.ch * (0.05 + Math.random() * 0.22),
            vx: -250 - Math.random() * 140,
            vy: 85 + Math.random() * 70,
            life: 0.75,
            maxLife: 0.75
          };
        }
        if (state.shootingStar) {
          state.shootingStar.x += state.shootingStar.vx * dt;
          state.shootingStar.y += state.shootingStar.vy * dt;
          state.shootingStar.life -= dt;
          if (state.shootingStar.life <= 0) state.shootingStar = null;
        }

        state.nextBirdTimer -= dt;
        if (state.nextBirdTimer <= 0) {
          state.nextBirdTimer = 7 + Math.random() * 7;
          spawnBirdFlock();
        }
        for (let i = state.birds.length - 1; i >= 0; i--) {
          const bd = state.birds[i];
          bd.x += bd.vx * dt;
          bd.y += bd.vy * dt;
          bd.wingPhase += bd.wingSpeed * dt;
          if (bd.x < -120 || bd.x > state.cw + 120) state.birds.splice(i, 1);
        }

        state.nextPlaneTimer -= dt;
        if (state.nextPlaneTimer <= 0) {
          state.nextPlaneTimer = 14 + Math.random() * 10;
          spawnPlane();
        }
        for (let i = state.planes.length - 1; i >= 0; i--) {
          const pl = state.planes[i];
          pl.x += pl.vx * dt;
          pl.y += pl.vy * dt;
          pl.blinkPhase += dt * 4.5;
          pl.trail.unshift({ x: pl.x, y: pl.y });
          if (pl.trail.length > 85) pl.trail.pop();
          if (pl.x < -180 || pl.x > state.cw + 180) state.planes.splice(i, 1);
        }
      }

      // =========================================================================
      // 11. RENDERER (Midnight Sky, City, 7 Platform Styles, Drift Indicators)
      // =========================================================================
      function draw() {
        const cw = state.cw;
        const ch = state.ch;
        const b = state.ball;
        if (!Number.isFinite(b.x) || !Number.isFinite(b.y) || !Number.isFinite(state.camY)) return;

        ctx.save();
        ctx.clearRect(0, 0, cw, ch);

        // Deep Midnight-to-Cosmos Sky Gradient
        const altRatio = Math.min(1, state.peakHeightM / 120);
        const skyGrad = ctx.createLinearGradient(0, 0, 0, ch);
        skyGrad.addColorStop(0, altRatio > 0.5 ? '#02040d' : '#050816');
        skyGrad.addColorStop(0.55, altRatio > 0.65 ? '#060c1f' : '#0d1633');
        skyGrad.addColorStop(1, altRatio > 0.75 ? '#0c132c' : '#1a1f44');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, cw, ch);

        // Twinkling Stars + Shooting Star
        state.stars.forEach(st => {
          const sx = st.rx * cw;
          const sy = ((st.ry * ch - state.camY * 0.03) % ch + ch) % ch;
          const tw = 0.45 + 0.55 * Math.sin(state.time * st.speed + st.phase);
          ctx.globalAlpha = tw * (0.65 + altRatio * 0.35);
          ctx.fillStyle = st.color;
          ctx.beginPath();
          ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.globalAlpha = 1;

        if (state.shootingStar) {
          const ss = state.shootingStar;
          const a = Math.max(0, ss.life / ss.maxLife);
          const grad = ctx.createLinearGradient(ss.x, ss.y, ss.x - ss.vx * 0.14, ss.y - ss.vy * 0.14);
          grad.addColorStop(0, `rgba(255,255,255,${a})`);
          grad.addColorStop(1, 'rgba(186,230,253,0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(ss.x, ss.y);
          ctx.lineTo(ss.x - ss.vx * 0.14, ss.y - ss.vy * 0.14);
          ctx.stroke();
        }

        // Cratered Moon with Soft Radial Halo
        const moonX = cw * 0.18;
        const moonY = ch * 0.17 - state.camY * 0.012;
        const moonR = Math.min(34, cw * 0.065);
        const halo = ctx.createRadialGradient(moonX, moonY, moonR * 0.7, moonX, moonY, moonR * 4.2);
        halo.addColorStop(0, 'rgba(224,242,254,0.34)');
        halo.addColorStop(0.4, 'rgba(125,211,252,0.11)');
        halo.addColorStop(1, 'rgba(5,8,22,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR * 4.2, 0, Math.PI * 2);
        ctx.fill();

        const moonDisc = ctx.createRadialGradient(moonX - moonR * 0.3, moonY - moonR * 0.3, 2, moonX, moonY, moonR);
        moonDisc.addColorStop(0, '#ffffff');
        moonDisc.addColorStop(0.75, '#e2e8f0');
        moonDisc.addColorStop(1, '#cbd5e1');
        ctx.fillStyle = moonDisc;
        ctx.beginPath();
        ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(148,163,184,0.28)';
        [[-0.28, -0.15, 0.22], [0.22, 0.18, 0.16], [-0.08, 0.34, 0.12]].forEach(([ox, oy, rr]) => {
          ctx.beginPath();
          ctx.arc(moonX + ox * moonR, moonY + oy * moonR, rr * moonR, 0, Math.PI * 2);
          ctx.fill();
        });

        // High-Altitude Planes with Dual Contrails
        state.planes.forEach(pl => {
          if (pl.trail.length > 2) {
            for (let i = 0; i < pl.trail.length - 1; i++) {
              const a = (1 - i / pl.trail.length) * 0.32;
              ctx.strokeStyle = `rgba(226,232,240,${a})`;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(pl.trail[i].x, pl.trail[i].y - 2);
              ctx.lineTo(pl.trail[i + 1].x, pl.trail[i + 1].y - 2);
              ctx.moveTo(pl.trail[i].x, pl.trail[i].y + 2);
              ctx.lineTo(pl.trail[i + 1].x, pl.trail[i + 1].y + 2);
              ctx.stroke();
            }
          }
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(pl.x - 4, pl.y - 1.5, 8, 3);
          const blink = Math.sin(pl.blinkPhase) > 0.2;
          ctx.fillStyle = blink ? '#f43f5e' : '#ffffff';
          ctx.beginPath();
          ctx.arc(pl.x + pl.dir * 3, pl.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        });

        // Gliding Bird Flocks
        ctx.strokeStyle = 'rgba(15,23,42,0.85)';
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        state.birds.forEach(bd => {
          const flap = Math.sin(bd.wingPhase) * bd.size * 0.65;
          ctx.beginPath();
          ctx.moveTo(bd.x - bd.size, bd.y - flap);
          ctx.quadraticCurveTo(bd.x - bd.size * 0.4, bd.y - bd.size * 0.4, bd.x, bd.y);
          ctx.quadraticCurveTo(bd.x + bd.size * 0.4, bd.y - bd.size * 0.4, bd.x + bd.size, bd.y - flap);
          ctx.stroke();
        });

        // 3-Layer Parallax Night City
        drawNightCity(cw, ch);

        // World Transform
        const scale = Math.min(cw / WORLD_W, 1.32);
        const offsetX = (cw - WORLD_W * scale) / 2;
        const sx = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 1.5 : 0;
        const sy = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 1.5 : 0;

        ctx.translate(offsetX + sx, ch * 0.62 - state.camY * scale + sy);
        ctx.scale(scale, scale);

        const viewTopY = state.camY - (ch * 0.72) / scale;
        const viewBotY = state.camY + (ch * 0.48) / scale;

        // Ambient firefly specks in shaft
        state.fireflies.forEach(ff => {
          const fy = viewTopY + ((ff.yOffset - state.camY * 0.15) % 680 + 680) % 680;
          const alpha = 0.18 + 0.25 * Math.sin(state.time * 1.8 + ff.phase);
          ctx.fillStyle = `rgba(253,224,71,${alpha})`;
          ctx.beginPath();
          ctx.arc(ff.x + Math.sin(state.time * 0.8 + ff.phase) * 12, fy, ff.r, 0, Math.PI * 2);
          ctx.fill();
        });

        // Translucent Shaft Walls & Glowing Bumpers
        ctx.fillStyle = 'rgba(8,13,28,0.62)';
        ctx.fillRect(0, viewTopY - 40, WALL_T, viewBotY - viewTopY + 80);
        ctx.fillRect(PLAY_R, viewTopY - 40, WALL_T, viewBotY - viewTopY + 80);

        ctx.strokeStyle = `rgba(56,189,248,${0.28 + state.leftWallGlow * 0.7})`;
        ctx.lineWidth = 2 + state.leftWallGlow * 2;
        ctx.beginPath();
        ctx.moveTo(PLAY_L, viewTopY - 40);
        ctx.lineTo(PLAY_L, viewBotY + 40);
        ctx.stroke();

        ctx.strokeStyle = `rgba(56,189,248,${0.28 + state.rightWallGlow * 0.7})`;
        ctx.lineWidth = 2 + state.rightWallGlow * 2;
        ctx.beginPath();
        ctx.moveTo(PLAY_R, viewTopY - 40);
        ctx.lineTo(PLAY_R, viewBotY + 40);
        ctx.stroke();

        // Wind Zones (every 250m, 40m tall)
        drawWindZones(viewTopY, viewBotY);

        // Platforms
        for (let i = 0; i < state.platforms.length; i++) {
          const pl = state.platforms[i];
          if (pl.cy < viewTopY - 60 || pl.cy > viewBotY + 60) continue;
          drawPlatform(pl);
        }

        // Boss Arena Entrance Beacons, Sealed Gates & Active Boss
        drawBossArenaGates(viewTopY, viewBotY);
        const drawAr = getActiveArena();
        if (drawAr) {
          if (drawAr.kind === 'phantom') drawPhantomArena(drawAr);
          else if (drawAr.kind === 'iron_orb') drawIronOrbArena(drawAr);
          else if (drawAr.kind === 'cat') drawCatBossArena(drawAr);
          else if (drawAr.kind === 'splitter') drawSplitterArena(drawAr);
        }

        // Consumable Floating Perk Orbs
        if (state.perks) {
          for (let i = 0; i < state.perks.length; i++) {
            const pk = state.perks[i];
            if (pk.collected || pk.y < viewTopY - 60 || pk.y > viewBotY + 60) continue;
            const def = PERK_DEFS[pk.type];
            ctx.save();
            ctx.translate(pk.x, pk.y);
            if (pk.type === 'heart') {
              const pulse = 1 + Math.sin(state.time * 4.5 + pk.phase) * 0.08;
              ctx.scale(pulse, pulse);
              ctx.shadowColor = '#f43f5e';
              ctx.shadowBlur = 14;
              const hg = ctx.createRadialGradient(-3, -4, 1.5, 0, 0, 13);
              hg.addColorStop(0, '#fda4af');
              hg.addColorStop(0.45, '#f43f5e');
              hg.addColorStop(1, '#be123c');
              ctx.fillStyle = hg;
              ctx.strokeStyle = '#fecdd3';
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.moveTo(0, 10);
              ctx.bezierCurveTo(-13, 2, -14, -10, -6.5, -11);
              ctx.bezierCurveTo(-2.5, -11.5, 0, -8, 0, -5.5);
              ctx.bezierCurveTo(0, -8, 2.5, -11.5, 6.5, -11);
              ctx.bezierCurveTo(14, -10, 13, 2, 0, 10);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.shadowBlur = 0;
              // Gloss highlight
              ctx.fillStyle = 'rgba(255,255,255,0.55)';
              ctx.beginPath();
              ctx.ellipse(-4.5, -6, 2.4, 1.3, -0.5, 0, Math.PI * 2);
              ctx.fill();
            } else {
              // Rotating halo ring
              ctx.save();
              ctx.rotate(state.time * 2.2 + pk.phase);
              ctx.strokeStyle = def.color;
              ctx.globalAlpha = 0.72;
              ctx.lineWidth = 1.6;
              ctx.setLineDash([5, 4]);
              ctx.beginPath();
              ctx.arc(0, 0, pk.r + 4, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
              // Soft glowing core orb
              ctx.fillStyle = 'rgba(8, 13, 28, 0.88)';
              ctx.strokeStyle = def.color;
              ctx.lineWidth = 2;
              ctx.shadowColor = def.color;
              ctx.shadowBlur = 12;
              ctx.beginPath();
              ctx.arc(0, 0, pk.r, 0, Math.PI * 2);
              ctx.fill();
              ctx.stroke();
              ctx.shadowBlur = 0;
              // Icon
              ctx.font = '13px system-ui, "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(def.icon, 0, 1);
            }
            ctx.restore();
          }
        }

        // Partial Trajectory Aim Preview
        if ((b.onPlatform || b.coyoteTimer > 0 || b.stuckTimer >= 0.40) && state.mode === 'PLAYING') {
          drawAimPreview(b);
        }

        // Speed/Flow Trail
        if (b.trail.length > 1) {
          for (let i = 0; i < b.trail.length - 1; i++) {
            const alpha = (1 - i / b.trail.length) * 0.45;
            ctx.strokeStyle = state.flowMult >= 3.0 ? `rgba(251,191,36,${alpha})` : `rgba(244,63,94,${alpha})`;
            ctx.lineWidth = BALL_R * 1.25 * (1 - i / b.trail.length);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(b.trail[i].x, b.trail[i].y);
            ctx.lineTo(b.trail[i + 1].x, b.trail[i + 1].y);
            ctx.stroke();
          }
        }

        // Red/Amber Speedrunner Ball with Rotating Inner Seam
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.scale(b.squashX, b.squashY);
        ctx.shadowColor = state.flowMult >= 3.0 ? '#fbbf24' : '#f43f5e';
        ctx.shadowBlur = 16;
        const orbGrad = ctx.createRadialGradient(-3.5, -3.5, 1.5, 0, 0, BALL_R);
        orbGrad.addColorStop(0, '#fef08a');
        orbGrad.addColorStop(0.4, '#f97316');
        orbGrad.addColorStop(1, '#be123c');
        ctx.fillStyle = orbGrad;
        ctx.beginPath();
        ctx.arc(0, 0, BALL_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Rotating inner stripe so rolling & drift are visibly readable
        ctx.rotate(b.spinAngle);
        ctx.strokeStyle = 'rgba(255,255,255,0.68)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-BALL_R * 0.72, 0);
        ctx.lineTo(BALL_R * 0.72, 0);
        ctx.stroke();
        ctx.restore();

        // Soft Drift Direction Arrow under Ball when actively drifting on slope/seesaw
        if (b.onPlatform && (b.onPlatform.type === 'slope' || b.onPlatform.type === 'seesaw') && Math.abs(b.tangentVel) > 4) {
          const dir = Math.sign(b.tangentVel);
          ctx.save();
          ctx.strokeStyle = 'rgba(253,224,71,0.85)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y + BALL_R + 5);
          ctx.lineTo(b.x + dir * 16, b.y + BALL_R + 5);
          ctx.lineTo(b.x + dir * 11, b.y + BALL_R + 1.5);
          ctx.stroke();
          ctx.restore();
        }

        // Rising red void removed

        // Particles & Popups
        if (state.crumbleShards) {
          state.crumbleShards.forEach(sh => {
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, sh.life / Math.min(0.45, sh.maxLife)));
            ctx.translate(sh.x, sh.y);
            ctx.rotate(sh.rot);
            ctx.fillStyle = sh.color;
            ctx.strokeStyle = sh.stroke;
            ctx.lineWidth = 0.8;
            ctx.fillRect(-sh.w / 2, -sh.h / 2, sh.w, sh.h);
            ctx.strokeRect(-sh.w / 2, -sh.h / 2, sh.w, sh.h);
            ctx.restore();
          });
        }
        state.particles.forEach(pt => {
          ctx.save();
          ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
          ctx.fillStyle = pt.color;
          ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
          ctx.restore();
        });

        state.popups.forEach(pop => {
          ctx.save();
          ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
          ctx.font = `800 ${pop.size}px Inter, sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = pop.color;
          ctx.shadowColor = '#000';
          ctx.shadowBlur = 6;
          ctx.fillText(pop.text, pop.x, pop.y);
          ctx.restore();
        });

        ctx.restore();

        if (state.recoveryFlash > 0) {
          ctx.fillStyle = `rgba(244,63,94,${state.recoveryFlash})`;
          ctx.fillRect(0, 0, cw, ch);
        }
      }

      function drawNightCity(cw, ch) {
        // Warm golden-indigo atmospheric light pollution glow low on the horizon
        const horizonGlow = ctx.createLinearGradient(0, ch * 0.62, 0, ch);
        horizonGlow.addColorStop(0, 'rgba(15,23,56,0)');
        horizonGlow.addColorStop(0.50, 'rgba(55,48,107,0.16)');
        horizonGlow.addColorStop(0.78, 'rgba(217,119,6,0.11)');
        horizonGlow.addColorStop(1, 'rgba(56,189,248,0.16)');
        ctx.fillStyle = horizonGlow;
        ctx.fillRect(0, ch * 0.62, cw, ch * 0.38);

        // Very slow parallax creates an enormous sense of distance & high altitude
        const parallax = [0.004, 0.009, 0.016, 0.025];
        const fills = [
          'rgba(18, 25, 58, 0.72)',  // Layer 0: far hazy mountain/ridge blocks
          'rgba(13, 19, 44, 0.88)',  // Layer 1: ultra-distant downtown spires
          'rgba(9, 14, 34, 0.94)',   // Layer 2: mid-distant sleek towers
          'rgba(6, 9, 23, 0.98)'     // Layer 3: low distant waterfront blocks
        ];
        const rimColors = [
          'rgba(148, 163, 228, 0.06)',
          'rgba(129, 140, 248, 0.14)',
          'rgba(56, 189, 248, 0.16)',
          'rgba(251, 191, 36, 0.12)'
        ];

        // Keep city tucked low along the distant horizon line
        const baseOffsets = [10, 6, 3, 0];

        state.cityLayers.forEach((buildings, idx) => {
          const baseY = ch - baseOffsets[idx] - Math.min(26, Math.max(-24, state.camY * parallax[idx]));
          if (baseY > ch + 120) return;

          // Subtle misty atmospheric haze sheet separating each depth layer
          if (idx >= 1) {
            const mist = ctx.createLinearGradient(0, baseY - 82, 0, baseY + 12);
            mist.addColorStop(0, 'rgba(20,28,64,0)');
            mist.addColorStop(1, idx === 1 ? 'rgba(46,42,96,0.22)' : (idx === 2 ? 'rgba(24,33,70,0.18)' : 'rgba(12,18,40,0.16)'));
            ctx.fillStyle = mist;
            ctx.fillRect(0, baseY - 82, cw, 94);
          }

          buildings.forEach(b => {
            if (b.x > cw + 24 || b.x + b.w < -24) return;
            const topY = baseY - b.h;
            ctx.fillStyle = fills[idx];

            // Varied architectural silhouettes for a realistic faraway skyline
            if (b.roofType === 1) {
              // Stepped crown skyscraper
              ctx.fillRect(b.x, topY + 6, b.w, b.h + 44);
              ctx.fillRect(b.x + b.w * 0.16, topY + 2, b.w * 0.68, 6);
              ctx.fillRect(b.x + b.w * 0.30, topY - 3, b.w * 0.40, 6);
            } else if (b.roofType === 2) {
              // Angled modern glass tower
              ctx.beginPath();
              ctx.moveTo(b.x, baseY + 44);
              ctx.lineTo(b.x, topY + 7);
              ctx.lineTo(b.x + b.w, topY - 2);
              ctx.lineTo(b.x + b.w, baseY + 44);
              ctx.closePath();
              ctx.fill();
            } else if (b.roofType === 3) {
              // Tapered peak tower
              ctx.beginPath();
              ctx.moveTo(b.x, baseY + 44);
              ctx.lineTo(b.x, topY + 8);
              ctx.lineTo(b.x + b.w * 0.5, topY - 5);
              ctx.lineTo(b.x + b.w, topY + 8);
              ctx.lineTo(b.x + b.w, baseY + 44);
              ctx.closePath();
              ctx.fill();
            } else {
              ctx.fillRect(b.x, topY, b.w, b.h + 44);
            }

            // Faint moonlight rim highlight along top edge
            ctx.fillStyle = rimColors[idx];
            ctx.fillRect(b.x, topY + (b.roofType === 1 ? 6 : (b.roofType >= 2 ? 8 : 0)), b.w, 1);

            // Subtle distant neon rooftop accent bar
            if (b.neonCap) {
              const capCol = b.neonColor === 'cyan' ? 'rgba(56,189,248,0.58)'
                           : (b.neonColor === 'amber' ? 'rgba(251,191,36,0.56)' : 'rgba(192,132,252,0.52)');
              ctx.fillStyle = capCol;
              const capY = topY + (b.roofType === 1 ? 5 : 1);
              ctx.fillRect(b.x + 2, capY, Math.max(4, b.w - 4), 1.4);
            }

            // Fine needle spire & blinking aviation beacon
            if (b.spire) {
              ctx.fillStyle = fills[idx];
              const sx = b.x + b.w * 0.5;
              const sy = topY - (b.roofType === 3 ? 5 : 0);
              ctx.fillRect(sx - 0.5, sy - b.spireH, 1, b.spireH);
              if (b.beacon) {
                const pulse = 0.28 + 0.72 * Math.max(0, Math.sin(state.time * 2.5 + b.beaconPhase));
                ctx.fillStyle = `rgba(244,63,94,${pulse * 0.9})`;
                ctx.beginPath();
                ctx.arc(sx, sy - b.spireH, 1.35, 0, Math.PI * 2);
                ctx.fill();
              }
            }

            // Micro-speck twinkling windows
            if (b.windows.length > 0) {
              const layerFade = idx === 1 ? 0.42 : (idx === 2 ? 0.58 : 0.68);
              for (let i = 0; i < b.windows.length; i++) {
                const win = b.windows[i];
                const a = win.twinkle ? (0.35 + 0.65 * Math.sin(state.time * 1.8 + win.phase)) : 0.78;
                ctx.fillStyle = win.tint === 'warm'
                  ? `rgba(253,224,71,${a * layerFade})`
                  : (win.tint === 'cool'
                    ? `rgba(125,211,252,${a * layerFade * 0.85})`
                    : `rgba(251,113,133,${a * layerFade * 0.65})`);
                ctx.fillRect(b.x + win.rx, topY + win.ry + (b.roofType === 2 ? 6 : 0), win.rw, win.rh);
              }
            }
          });
        });

        // Ultra-distant drifting street/highway bokeh specks along the very bottom horizon
        if (state.cityBokeh) {
          for (let i = 0; i < state.cityBokeh.length; i++) {
            const k = state.cityBokeh[i];
            const bx = (((k.rx + state.time * k.speed) % 1) + 1) % 1 * cw;
            const by = ch - 3 - k.ry;
            const tw = 0.42 + 0.58 * Math.sin(state.time * 2.2 + k.phase);
            ctx.fillStyle = k.warm
              ? `rgba(253,224,71,${0.30 * tw})`
              : `rgba(125,211,252,${0.26 * tw})`;
            ctx.beginPath();
            ctx.arc(bx, by, k.r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      function drawWindZones(viewTopY, viewBotY) {
        const minM = Math.max(WIND_INTERVAL_M, -viewBotY / 25);
        const maxM = Math.max(0, -viewTopY / 25);
        if (maxM < WIND_INTERVAL_M) return;

        const startIdx = Math.max(1, Math.floor(minM / WIND_INTERVAL_M));
        const endIdx = Math.floor(maxM / WIND_INTERVAL_M);
        const bandW = PLAY_R - PLAY_L;
        const bandH = WIND_SPAN_M * 25;

        for (let z = startIdx; z <= endIdx; z++) {
          if (z <= 16 && z % 4 === 0) continue; // boss arena altitudes
          const yBot = -(z * WIND_INTERVAL_M) * 25;
          const yTop = yBot - bandH;
          if (yBot < viewTopY - 40 || yTop > viewBotY + 40) continue;
          const wind = getWindZone(z);

          ctx.save();
          ctx.beginPath();
          ctx.rect(PLAY_L, yTop, bandW, bandH);
          ctx.clip();

          // Soft atmospheric wind band tint
          const bg = ctx.createLinearGradient(PLAY_L, yTop, PLAY_L, yBot);
          bg.addColorStop(0, 'rgba(56,189,248,0.03)');
          bg.addColorStop(0.5, 'rgba(56,189,248,0.11)');
          bg.addColorStop(1, 'rgba(56,189,248,0.03)');
          ctx.fillStyle = bg;
          ctx.fillRect(PLAY_L, yTop, bandW, bandH);

          // Animated wind streaks flowing in exact wind direction
          const spd = 190;
          ctx.strokeStyle = 'rgba(186,230,253,0.34)';
          ctx.lineWidth = 1.6;
          ctx.lineCap = 'round';
          for (let i = 0; i < 28; i++) {
            const seedX = ((Math.sin(z * 19.1 + i * 7.3) * 0.5 + 0.5) * bandW);
            const seedY = ((Math.cos(z * 11.7 + i * 13.9) * 0.5 + 0.5) * bandH);
            const sx = PLAY_L + (((seedX + state.time * spd * wind.dx) % bandW) + bandW) % bandW;
            const sy = yTop + (((seedY + state.time * spd * wind.dy) % bandH) + bandH) % bandH;
            const len = 24 + (i % 4) * 8;
            ctx.beginPath();
            ctx.moveTo(sx - wind.dx * len * 0.5, sy - wind.dy * len * 0.5);
            ctx.lineTo(sx + wind.dx * len * 0.5, sy + wind.dy * len * 0.5);
            ctx.stroke();
          }

          // Decorative circling wind eddies/swirls (visual only)
          for (let e = 0; e < 5; e++) {
            const ex0 = ((Math.sin(z * 31.7 + e * 14.3) * 0.5 + 0.5) * (bandW - 60)) + 30;
            const ey0 = ((Math.cos(z * 23.1 + e * 19.7) * 0.5 + 0.5) * (bandH - 80)) + 40;
            const ex = PLAY_L + (((ex0 + state.time * 42 * wind.dx) % bandW) + bandW) % bandW;
            const ey = yTop + (((ey0 + state.time * 42 * wind.dy) % bandH) + bandH) % bandH;
            const baseR = 11 + (e % 3) * 5;
            const spinDir = (e % 2 === 0) ? 1 : -1;
            const rot = state.time * 2.6 * spinDir + e * 1.4;
            ctx.save();
            ctx.translate(ex, ey);
            ctx.rotate(rot);
            ctx.strokeStyle = 'rgba(186,230,253,0.28)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            for (let a = 0; a <= Math.PI * 2.7; a += 0.25) {
              const r = baseR * (0.35 + 0.65 * (a / (Math.PI * 2.7)));
              const px = Math.cos(a * spinDir) * r;
              const py = Math.sin(a * spinDir) * r;
              if (a === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
        }
      }

      function drawPlatform(pl) {
        if (pl.isBossGate && pl.collapsed) return;
        if (pl.type === 'moving') {
          ctx.save();
          ctx.strokeStyle = 'rgba(52,211,153,0.34)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(pl.baseCx - pl.moveRange, pl.cy);
          ctx.lineTo(pl.baseCx + pl.moveRange, pl.cy);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        const dmgProg = (pl.touched && pl.hasTimeout && !pl.collapsed)
          ? Math.max(0, Math.min(1, 1 - pl.holdTimer / pl.maxHold)) : 0;
        const isActivelyCrumbling = dmgProg > 0 && state.ball.onPlatform === pl && !(pl.crumbleFreeze > 0);
        const vibAmp = (isActivelyCrumbling && dmgProg > 0.25) ? (dmgProg - 0.25) * 4.4 : 0;
        const vibX = vibAmp > 0 ? (Math.random() - 0.5) * vibAmp : 0;
        const vibY = (isActivelyCrumbling && dmgProg > 0.45) ? (Math.random() - 0.5) * vibAmp * 0.7 : 0;
        const sagY = dmgProg * dmgProg * 3.8;
        ctx.translate(pl.cx + vibX, pl.cy + vibY + sagY);
        ctx.rotate(Number.isFinite(pl.angle) ? pl.angle : 0);

        if (pl.collapsed) {
          ctx.strokeStyle = 'rgba(148,163,184,0.22)';
          ctx.setLineDash([4, 4]);
          ctx.strokeRect(-pl.hw, -pl.hh, pl.w, pl.h);
          ctx.restore();
          return;
        }

        ctx.shadowColor = 'rgba(0,0,0,0.65)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;

        ctx.beginPath();
        ctx.rect(-pl.hw, -pl.hh, pl.w, pl.h);

        if (pl.type === 'rooftop') {
          const g = ctx.createLinearGradient(0, -pl.hh, 0, pl.hh);
          g.addColorStop(0, '#334155');
          g.addColorStop(1, '#0f172a');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        } else if (pl.type === 'glass') {
          const g = ctx.createLinearGradient(-pl.hw, -pl.hh, pl.hw, pl.hh);
          g.addColorStop(0, 'rgba(165,243,252,0.44)');
          g.addColorStop(0.5, 'rgba(56,189,248,0.22)');
          g.addColorStop(1, 'rgba(14,116,144,0.38)');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#67e8f9';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          if (pl.touched) {
            const dmg = 1 - Math.max(0, pl.holdTimer / pl.maxHold);
            ctx.strokeStyle = 'rgba(224,242,254,0.88)';
            ctx.lineWidth = 1.2;
            const branches = Math.ceil(dmg * 4);
            for (let k = 0; k < branches; k++) {
              const bx = -pl.hw * 0.55 + k * (pl.w * 0.34);
              ctx.beginPath();
              ctx.moveTo(bx, -pl.hh);
              ctx.lineTo(bx + 5, 0);
              ctx.lineTo(bx - 4, pl.hh);
              ctx.stroke();
            }
          }
        } else if (pl.type === 'slope') {
          const g = ctx.createLinearGradient(0, -pl.hh, 0, pl.hh);
          g.addColorStop(0, '#92400e');
          g.addColorStop(1, '#451a03');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          const dir = pl.angle >= 0 ? 1 : -1;
          const shift = ((state.time * 24) % 18) * dir;
          ctx.strokeStyle = 'rgba(253,224,71,0.75)';
          ctx.lineWidth = 1.6;
          for (let cx = -pl.hw + 18; cx < pl.hw - 18; cx += 22) {
            const ax = cx + shift * 0.45;
            ctx.beginPath();
            ctx.moveTo(ax - 3 * dir, -3);
            ctx.lineTo(ax + 3 * dir, 0);
            ctx.lineTo(ax - 3 * dir, 3);
            ctx.stroke();
          }
        } else if (pl.type === 'moving') {
          const g = ctx.createLinearGradient(0, -pl.hh, 0, pl.hh);
          g.addColorStop(0, '#065f46');
          g.addColorStop(1, '#022c22');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          const plume = 5 + Math.sin(state.time * 24) * 2.5;
          ctx.fillStyle = 'rgba(56,189,248,0.68)';
          [-pl.hw * 0.55, pl.hw * 0.55].forEach(tx => {
            ctx.beginPath();
            ctx.moveTo(tx - 4, pl.hh);
            ctx.lineTo(tx + 4, pl.hh);
            ctx.lineTo(tx, pl.hh + plume);
            ctx.closePath();
            ctx.fill();
          });
        } else if (pl.type === 'seesaw') {
          const isBalanced = state.ball.onPlatform === pl &&
            Math.abs(state.ball.localX / Math.max(1, pl.hw)) < SEESAW_DEADZONE;
          const g = ctx.createLinearGradient(0, -pl.hh, 0, pl.hh);
          g.addColorStop(0, '#475569');
          g.addColorStop(1, '#1e293b');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = isBalanced ? '#34d399' : '#fbbf24';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Emerald / Amber pivot halo & deadzone marker
          ctx.fillStyle = isBalanced ? '#34d399' : '#fbbf24';
          ctx.shadowColor = isBalanced ? '#34d399' : '#fbbf24';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, pl.hh + 2, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;


        } else if (pl.type === 'sticky') {
          const g = ctx.createLinearGradient(0, -pl.hh, 0, pl.hh);
          g.addColorStop(0, '#7e22ce');
          g.addColorStop(1, '#3b0764');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#e879f9';
          ctx.lineWidth = 1.6;
          ctx.stroke();
          const pulse = (state.time * 1.4) % 1;
          ctx.strokeStyle = `rgba(232,121,249,${(1 - pulse) * 0.55})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(0, -pl.hh - 2 - pulse * 9, 14 + pulse * 5, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        } else if (pl.isWindSave) {
          const g = ctx.createLinearGradient(0, -pl.hh, 0, pl.hh);
          g.addColorStop(0, '#047857');
          g.addColorStop(1, '#064e3b');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.font = '800 8px ui-monospace, monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#6ee7b7';
          ctx.fillText('SAVE AREA', 0, pl.hh + 12);
        } else {
          const g = ctx.createLinearGradient(0, -pl.hh, 0, pl.hh);
          g.addColorStop(0, '#334155');
          g.addColorStop(1, '#1e293b');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Real Crumble Fractures & Chipped Edge Notches (replaces flat countdown bar)
        if (pl.touched && pl.hasTimeout && !pl.collapsed) {
          const dmg = Math.max(0, Math.min(1, 1 - pl.holdTimer / pl.maxHold));
          const isGlass = pl.type === 'glass';
          const crackCount = Math.min(7, 1 + Math.floor(dmg * 7));
          const seed = pl.crackSeed || 1;
          ctx.save();
          // Progressive jagged fracture cracks radiating from top & bottom
          ctx.strokeStyle = isGlass
            ? `rgba(224,242,254,${0.55 + dmg * 0.42})`
            : (dmg > 0.68 ? `rgba(244,63,94,${0.55 + dmg * 0.4})` : `rgba(15,23,42,${0.65 + dmg * 0.3})`);
          ctx.lineWidth = isGlass ? (1.0 + dmg * 0.8) : (1.2 + dmg * 1.1);
          for (let k = 0; k < crackCount; k++) {
            const h1 = Math.sin(seed + k * 12.73) * 0.5 + 0.5;
            const h2 = Math.cos(seed + k * 7.19);
            const startX = -pl.hw + 10 + h1 * Math.max(8, pl.w - 20);
            const fromTop = (k % 2 === 0);
            const sy = fromTop ? -pl.hh : pl.hh;
            const depth = pl.h * (0.38 + dmg * 0.62);
            const dir = fromTop ? 1 : -1;
            ctx.beginPath();
            ctx.moveTo(startX, sy);
            ctx.lineTo(startX + h2 * 6, sy + dir * depth * 0.48);
            ctx.lineTo(startX - h2 * 5, sy + dir * depth);
            if (dmg > 0.55) {
              ctx.moveTo(startX + h2 * 6, sy + dir * depth * 0.48);
              ctx.lineTo(startX + h2 * 12, sy + dir * depth * 0.72);
            }
            ctx.stroke();
          }
          // Missing chipped corner/edge chunks as structural integrity fails
          if (dmg > 0.32) {
            const notches = Math.min(5, Math.floor((dmg - 0.25) * 7));
            ctx.fillStyle = '#050816';
            for (let n = 0; n < notches; n++) {
              const nh = Math.sin(seed * 1.7 + n * 19.3) * 0.5 + 0.5;
              const nx = -pl.hw + 6 + nh * Math.max(6, pl.w - 16);
              const ny = (n % 2 === 0) ? pl.hh - 4 : -pl.hh;
              const nw = 5 + dmg * 5;
              ctx.beginPath();
              ctx.moveTo(nx, ny);
              ctx.lineTo(nx + nw, ny);
              ctx.lineTo(nx + nw * 0.5, ny + ((n % 2 === 0) ? 5 : -1) + (n % 2 === 0 ? 0 : 5));
              ctx.closePath();
              ctx.fill();
            }
          }
          if (pl.crumbleFreeze > 0 && state.ball.onPlatform === pl) {
            ctx.strokeStyle = 'rgba(103,232,249,0.88)';
            ctx.lineWidth = 2.2;
            ctx.shadowColor = '#38bdf8';
            ctx.shadowBlur = 10;
            ctx.strokeRect(-pl.hw + 1, -pl.hh + 1, pl.w - 2, pl.h - 2);
            ctx.shadowBlur = 0;
          }
          ctx.restore();
        }

        ctx.restore();
      }

      function drawAimPreview(b) {
        const rad = (b.aimDeg - 90) * (Math.PI / 180);
        const pct = b.isCharging ? Math.max(0.12, b.charge) : 0.45;
        const boostMult = (state.activePerks && state.activePerks.rocket > 0) ? 1.38 : 1.0;
        const spd = (MIN_LAUNCH_SPD + pct * (MAX_LAUNCH_SPD - MIN_LAUNCH_SPD)) * boostMult;
        const vx0 = Math.cos(rad) * spd;
        const vy0 = Math.sin(rad) * spd;

        ctx.save();
        ctx.strokeStyle = 'rgba(125,211,252,0.35)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(b.x, b.y, BALL_R + 7, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = b.isCharging ? (b.charge > 0.85 ? '#fbbf24' : '#38bdf8') : '#e0f2fe';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(b.x + Math.cos(rad) * 32, b.y + Math.sin(rad) * 32);
        ctx.stroke();

        if (state.activePerks && state.activePerks.arcSight > 0) {
          // Full-Arc Sight: simulate full ballistic path including wall bounces & wind
          let px = b.x;
          let py = b.y;
          let svx = vx0;
          let svy = vy0;
          const simDt = 0.012;
          const totalSteps = 135;
          ctx.fillStyle = b.isCharging ? '#fbbf24' : '#38bdf8';
          for (let s = 1; s <= totalSteps; s++) {
            const wZone = getActiveWindAtY(py);
            if (wZone) {
              svx += wZone.dx * WIND_ACCEL * simDt;
              svy += wZone.dy * WIND_ACCEL * simDt;
            }
            svy = Math.min(760, svy + GRAVITY * simDt);
            px += svx * simDt;
            py += svy * simDt;
            if (px - BALL_R < PLAY_L) {
              px = PLAY_L + BALL_R;
              svx = Math.abs(svx) * 0.72;
            } else if (px + BALL_R > PLAY_R) {
              px = PLAY_R - BALL_R;
              svx = -Math.abs(svx) * 0.72;
            }
            if (s % 4 === 0) {
              ctx.globalAlpha = Math.max(0.22, (1 - s / (totalSteps + 25)) * (b.isCharging ? 0.95 : 0.72));
              ctx.beginPath();
              ctx.arc(px, py, b.isCharging ? 2.9 : 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
            if (py > b.y + 220 && svy > 0) break;
          }
        } else {
          // Exact flight gravity preview (35%)
          const airApprox = Math.max(0.5, (-2 * vy0) / GRAVITY);
          const previewRatio = 0.35;
          const previewTime = airApprox * previewRatio;
          const dots = 7;

          ctx.fillStyle = b.isCharging ? '#fbbf24' : '#38bdf8';
          for (let i = 1; i <= dots; i++) {
            const t = (previewTime / dots) * i;
            const px = b.x + vx0 * t;
            const py = b.y + vy0 * t + 0.5 * GRAVITY * t * t;
            ctx.globalAlpha = (1 - i / (dots + 2)) * (b.isCharging ? 0.95 : 0.6);
            ctx.beginPath();
            ctx.arc(px, py, b.isCharging ? 3.1 : 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // =========================================================================
      // 12. HUD SYNC & TRUE MULTI-TOUCH + DESKTOP INPUTS
      // =========================================================================
      function updateHUD() {
        let h = '';
        for (let i = 0; i < MAX_LIVES; i++) {
          h += `<span class="${i < state.lives ? 'heart-on' : 'heart-off'}">♥</span>`;
        }
        hudHearts.innerHTML = h;
        hudScore.textContent = state.bankedScore.toLocaleString();
        hudPot.textContent = state.unbankedPot.toLocaleString();
        hudMult.textContent = `${state.flowMult.toFixed(1)}x`;
        hudAlt.textContent = `${state.peakHeightM}m`;
      }

      // =====================================================================
      // 13. TOXIC SPEEDRUNNER AUTO-CLIMB AI & HOST ADAPTER
      // =====================================================================
      let aiTargetDeg = 0;
      let aiTargetCharge = 0.52;
      let aiWaitTimer = 0.16;
      let aiLastPlatId = -999;

      function pickAutoTarget() {
        const b = state.ball;
        const bossActive = state.activeBossIdx >= 0 && state.boss && !state.arenaCleared;
        if (bossActive && state.boss) {
          const tx = Math.max(PLAY_L + 36, Math.min(PLAY_R - 36, state.boss.x || (WORLD_W / 2)));
          const ty = (state.boss.y || (b.y - 120));
          const dx = tx - b.x;
          const dy = Math.max(45, b.y - ty);
          const angRad = Math.atan2(dx, dy);
          aiTargetDeg = clamp((angRad * 180) / Math.PI, -52, 52);
          aiTargetCharge = clamp(0.42 + (dy / 340) * 0.45, 0.35, 0.92);
          return;
        }
        // Find best reachable platform above the ball
        let best = null;
        let bestScore = -1e9;
        for (let i = 0; i < state.platforms.length; i++) {
          const pl = state.platforms[i];
          if (pl.collapsed || pl === b.onPlatform) continue;
          const dy = b.y - pl.cy;
          if (dy < 26 || dy > 215) continue;
          const dx = pl.cx - b.x;
          if (Math.abs(dx) > 250) continue;
          let sc = dy * 1.15 - Math.abs(dx) * 0.45 + pl.hw * 0.4;
          if (pl.type === 'save') sc += 65;
          if (pl.type === 'sticky') sc += 25;
          if (pl.isBossGate) sc += 120;
          if (pl.hasHealthPickup && state.lives < MAX_LIVES) sc += 90;
          if (pl.id === aiLastPlatId) sc -= 80;
          if (sc > bestScore) {
            bestScore = sc;
            best = pl;
          }
        }
        if (best) {
          const dx = best.cx - b.x;
          const dy = Math.max(30, b.y - best.cy);
          // Solve approximate launch angle & charge for crisp arc
          const rawDeg = (Math.atan2(dx, dy * 1.15) * 180) / Math.PI;
          aiTargetDeg = clamp(rawDeg, -54, 54);
          const dist = Math.hypot(dx, dy);
          const neededSpd = Math.sqrt(Math.max(110000, dist * GRAVITY * 1.72));
          aiTargetCharge = clamp((neededSpd - MIN_LAUNCH_SPD) / (MAX_LAUNCH_SPD - MIN_LAUNCH_SPD), 0.24, 0.92);
        } else {
          aiTargetDeg = (b.x > WORLD_W * 0.5) ? -24 : 24;
          aiTargetCharge = 0.65;
        }
      }

      function autoClimbStep(dt) {
        if (state.mode === 'START') {
          state.mode = 'PLAYING';
        }
        if (state.mode === 'SECTOR_CLEAR') {
          if (state.lives < MAX_LIVES) {
            state.bankedScore += state.unbankedPot;
            state.unbankedPot = 0;
            state.lives++;
          } else {
            bumpFlow(1.0);
          }
          state.mode = 'PLAYING';
          return;
        }
        if (state.mode === 'SAVE_PROMPT') {
          const savePlat = state.platforms.find(pl => pl.id === state.lastSavePlatId);
          if (savePlat && (state.lives > 1 || _noLifeDeplete())) {
            if (!_noLifeDeplete()) state.lives--;
            const b = state.ball;
            b.x = savePlat.cx;
            b.y = savePlat.cy - savePlat.hh - BALL_R;
            b.vx = 0; b.vy = 0;
            b.onPlatform = savePlat;
            b.isCharging = false; b.charge = 0;
          }
          state.mode = 'PLAYING';
          return;
        }
        if (state.activeBossIdx >= 0 && state.bossType === 'cat' && state.boss && state.boss.phase === 'QA') {
          if (typeof startCatChaseMode === 'function') startCatChaseMode();
        }
        if (state.mode !== 'PLAYING') return;

        const b = state.ball;
        const canCtrl = !!b.onPlatform || b.coyoteTimer > 0 || b.stuckTimer >= 0.40;
        if (!canCtrl) {
          input.keyLeft = false;
          input.keyRight = false;
          input.keyCharge = false;
          aiWaitTimer = 0.14;
          return;
        }

        if (b.onPlatform && b.onPlatform.id !== aiLastPlatId && !b.isCharging) {
          aiLastPlatId = b.onPlatform.id;
          pickAutoTarget();
          aiWaitTimer = 0.12;
        }

        if (aiWaitTimer > 0) {
          aiWaitTimer -= dt;
          input.keyLeft = false;
          input.keyRight = false;
          input.keyCharge = false;
          return;
        }

        const diff = aiTargetDeg - b.aimDeg;
        if (Math.abs(diff) > 3.5) {
          input.keyLeft = diff < 0;
          input.keyRight = diff > 0;
        } else {
          input.keyLeft = false;
          input.keyRight = false;
          b.aimDeg = aiTargetDeg;
        }

        if (!b.isCharging && Math.abs(diff) <= 14) {
          b.isCharging = true;
          b.charge = 0;
          input.keyCharge = true;
        } else if (b.isCharging) {
          if (b.charge >= aiTargetCharge) {
            input.keyCharge = false;
            launchBall();
            aiWaitTimer = 0.16;
          }
        }
      }

      function drawMonitorHud(targetCtx, isActive) {
        const cw = state.cw, ch = state.ch;
        const worldScale = Math.min(cw / WORLD_W, 1.32);
        const leftShaftEdge = Math.floor((cw - WORLD_W * worldScale) / 2 + WALL_T * worldScale) - 6;
        targetCtx.save();
        targetCtx.shadowColor = 'rgba(0, 0, 0, 0.9)';
        targetCtx.shadowBlur = 4;
        targetCtx.shadowOffsetY = 1;

        // Top-left: 5 Big Hearts (3 + 2 rows, no bg box, strictly left of shaft)
        const lx = 10, ly = 26;
        const maxLeftW = Math.max(80, leftShaftEdge - lx);
        const heartStep = Math.min(38, Math.floor((maxLeftW - 26) / 2));
        targetCtx.font = 'bold 36px sans-serif';
        targetCtx.textBaseline = 'middle';
        targetCtx.textAlign = 'left';
        for (let i = 0; i < MAX_LIVES; i++) {
          const row = Math.floor(i / 3);
          const col = i % 3;
          targetCtx.fillStyle = i < state.lives ? '#f43f5e' : '#334155';
          targetCtx.fillText('♥', lx + col * heartStep, ly + row * 34);
        }

        // Left below hearts: Bigger FLOW text (no bg box, strictly left of shaft)
        const fy = ly + 74;
        targetCtx.font = 'bold 28px monospace';
        targetCtx.fillStyle = '#34d399';
        targetCtx.fillText('FLOW ' + state.flowMult.toFixed(1) + 'x', lx, fy, maxLeftW);

        // Below FLOW: Top height reached in meters (score, never drops when falling)
        const curAlt = Math.max(0, Math.floor(-state.ball.y / 25));
        if (curAlt > (state.bestAltM || 0)) state.bestAltM = curAlt;
        const ay = fy + 34;
        targetCtx.font = 'bold 25px monospace';
        targetCtx.fillStyle = '#e2e8f0';
        targetCtx.fillText((state.bestAltM || 0) + 'm', lx, ay, maxLeftW);

        // Top-right: Big Score number only (no bg box, no "SCORE" text)
        const curScore = Math.max(0, Math.floor((state.bankedScore || 0) + (state.unbankedPot || 0)));
        targetCtx.font = 'bold 42px monospace';
        targetCtx.fillStyle = '#f8fafc';
        targetCtx.textAlign = 'right';
        targetCtx.fillText(String(curScore), cw - 18, 32);
        targetCtx.textAlign = 'left';
        targetCtx.shadowBlur = 0;
        targetCtx.shadowOffsetY = 0;

        // Boss bar if active
        if (state.activeBossIdx >= 0 && state.boss && !state.arenaCleared) {
          const ar = BOSS_SCHEDULE[state.activeBossIdx];
          const maxHp = state.boss.maxHp || 10;
          const hp = Math.max(0, state.boss.hp || 0);
          const bw = 340, bx = (cw - bw) / 2, by = 12;
          targetCtx.fillStyle = 'rgba(8, 13, 28, 0.88)';
          targetCtx.fillRect(bx, by, bw, 28);
          targetCtx.strokeStyle = 'rgba(244, 63, 94, 0.7)';
          targetCtx.strokeRect(bx, by, bw, 28);
          targetCtx.fillStyle = '#fda4af';
          targetCtx.font = 'bold 12px monospace';
          targetCtx.fillText(ar ? ar.name : 'BOSS', bx + 8, by + 11);
          targetCtx.textAlign = 'right';
          targetCtx.fillStyle = '#fbbf24';
          targetCtx.fillText(hp + ' / ' + maxHp, bx + bw - 8, by + 11);
          targetCtx.textAlign = 'left';
          targetCtx.fillStyle = '#1e293b';
          targetCtx.fillRect(bx + 8, by + 17, bw - 16, 6);
          targetCtx.fillStyle = '#f43f5e';
          targetCtx.fillRect(bx + 8, by + 17, (bw - 16) * (hp / maxHp), 6);
        }

        if (isActive && !host.isPlayLocked && state.mode !== 'GAMEOVER') {
          targetCtx.fillStyle = 'rgba(8, 13, 28, 0.86)';
          targetCtx.strokeStyle = '#38bdf8';
          targetCtx.lineWidth = 2;
          targetCtx.fillRect(cw / 2 - 210, ch - 54, 420, 38);
          targetCtx.strokeRect(cw / 2 - 210, ch - 54, 420, 38);
          targetCtx.fillStyle = '#e0f2fe';
          targetCtx.font = 'bold 15px monospace';
          targetCtx.textAlign = 'center';
          targetCtx.fillText('PRESS [E] TO PLAY (A/D AIM • SPACE JUMP)', cw / 2, ch - 31);
          targetCtx.textAlign = 'left';
        } else if (isActive && state.mode === 'SECTOR_CLEAR') {
          targetCtx.fillStyle = 'rgba(8, 13, 28, 0.92)';
          targetCtx.strokeStyle = '#34d399';
          targetCtx.lineWidth = 2;
          targetCtx.fillRect(cw / 2 - 235, ch / 2 - 58, 470, 116);
          targetCtx.strokeRect(cw / 2 - 235, ch / 2 - 58, 470, 116);
          targetCtx.textAlign = 'center';
          targetCtx.fillStyle = '#34d399';
          targetCtx.font = 'bold 20px monospace';
          targetCtx.fillText('SECTOR REACHED! POT: ' + Math.floor(state.unbankedPot), cw / 2, ch / 2 - 22);
          targetCtx.fillStyle = '#f8fafc';
          targetCtx.font = 'bold 15px monospace';
          targetCtx.fillText('[A] BANK SCORE (+1 ♥)   |   [D] DOUBLE DOWN (+1.0x)', cw / 2, ch / 2 + 18);
          targetCtx.textAlign = 'left';
        } else if (isActive && state.mode === 'SAVE_PROMPT') {
          targetCtx.fillStyle = 'rgba(8, 13, 28, 0.92)';
          targetCtx.strokeStyle = '#f43f5e';
          targetCtx.lineWidth = 2;
          targetCtx.fillRect(cw / 2 - 225, ch / 2 - 52, 450, 104);
          targetCtx.strokeRect(cw / 2 - 225, ch / 2 - 52, 450, 104);
          targetCtx.textAlign = 'center';
          targetCtx.fillStyle = '#fb7185';
          targetCtx.font = 'bold 19px monospace';
          targetCtx.fillText('CHECKPOINT FALL!', cw / 2, ch / 2 - 18);
          targetCtx.fillStyle = '#f8fafc';
          targetCtx.font = 'bold 15px monospace';
          targetCtx.fillText('[SPACE] RESTORE (-1 ♥)   |   [S] KEEP FALLING', cw / 2, ch / 2 + 18);
          targetCtx.textAlign = 'left';
        } else if (isActive && state.activeBossIdx >= 0 && state.bossType === 'cat' && state.boss && state.boss.phase === 'QA') {
          targetCtx.fillStyle = 'rgba(8, 13, 28, 0.92)';
          targetCtx.strokeStyle = '#fbbf24';
          targetCtx.lineWidth = 2;
          targetCtx.fillRect(cw / 2 - 225, ch / 2 - 52, 450, 104);
          targetCtx.strokeRect(cw / 2 - 225, ch / 2 - 52, 450, 104);
          targetCtx.textAlign = 'center';
          targetCtx.fillStyle = '#fde68a';
          targetCtx.font = 'bold 17px monospace';
          targetCtx.fillText('"U wanna play?" — THE STRAY CAT', cw / 2, ch / 2 - 18);
          targetCtx.fillStyle = '#f8fafc';
          targetCtx.font = 'bold 15px monospace';
          targetCtx.fillText('[A] YES (CHASE)   |   [D] NO (FIGHT)', cw / 2, ch / 2 + 18);
          targetCtx.textAlign = 'left';
        }
        targetCtx.restore();
      }

      // Initialize sky & tower cleanly
      state.cw = 960;
      state.ch = 558;
      initNightScene();
      resetRun(false);
      state.mode = 'PLAYING';
      pickAutoTarget();

      return {
        get lives() { return state.lives; },
        set lives(v) { state.lives = Math.max(0, Math.min(MAX_LIVES, v)); },
        get maxLives() { return MAX_LIVES; },
        get mode() { return state.mode; },
        get totalScore() { return Math.max(0, Math.floor((state.bankedScore || 0) + (state.unbankedPot || 0))); },
        reset() {
          state.bestAltM = 0;
          resetRun(false);
          state.mode = 'PLAYING';
          aiLastPlatId = -999;
          aiWaitTimer = 0.12;
          pickAutoTarget();
        },
        step(dt, isActive) {
          if (_noLifeDeplete() && state.lives < MAX_LIVES) {
            state.lives = MAX_LIVES;
          }
          if (state.mode === 'START' || state.mode === 'PAUSED') state.mode = 'PLAYING';
          update(dt);
          if (_noLifeDeplete()) {
            state.lives = MAX_LIVES;
            if (state.mode === 'GAMEOVER') state.mode = 'PLAYING';
          }
        },
        goNearNextBoss() {
          goNearNextBoss();
          return {
            bossCursor: state.testBossCursor,
            lives: state.lives
          };
        },
        setPlayInput(code, isDown) {
          const b = state.ball;
          if (state.mode === 'SECTOR_CLEAR') {
            if (isDown) {
              if (code === 'KeyA' || code === 'ArrowLeft') {
                SFX.perfect();
                state.bankedScore += state.unbankedPot;
                state.unbankedPot = 0;
                if (state.lives < MAX_LIVES) state.lives++;
                state.mode = 'PLAYING';
                _emitBallTrigger('bank');
              } else if (code === 'KeyD' || code === 'ArrowRight') {
                SFX.bank();
                bumpFlow(1.0);
                state.mode = 'PLAYING';
                _emitBallTrigger('doubledown');
              }
            }
            return;
          }
          if (state.mode === 'SAVE_PROMPT') {
            if (isDown) {
              if (code === 'Space') {
                const savePlat = state.platforms.find(pl => pl.id === state.lastSavePlatId);
                if (savePlat && (state.lives > 1 || _noLifeDeplete())) {
                  if (!_noLifeDeplete()) state.lives--;
                  b.x = savePlat.cx;
                  b.y = savePlat.cy - savePlat.hh - BALL_R;
                  b.vx = 0; b.vy = 0;
                  b.onPlatform = savePlat;
                  b.isCharging = false; b.charge = 0;
                }
                state.mode = 'PLAYING';
              } else if (code === 'KeyS' || code === 'ArrowDown') {
                state.mode = 'PLAYING';
              }
            }
            return;
          }
          if (state.activeBossIdx >= 0 && state.bossType === 'cat' && state.boss && state.boss.phase === 'QA') {
            if (isDown) {
              if (code === 'KeyA' || code === 'ArrowLeft') startCatChaseMode();
              else if (code === 'KeyD' || code === 'ArrowRight') startCatAggressiveMode();
            }
            return;
          }
          if (code === 'KeyA' || code === 'ArrowLeft') {
            input.keyLeft = !!isDown;
          } else if (code === 'KeyD' || code === 'ArrowRight') {
            input.keyRight = !!isDown;
          } else if (code === 'Space') {
            if (isDown) {
              if (!input.keyCharge && state.mode === 'PLAYING' && (b.onPlatform || b.coyoteTimer > 0 || b.stuckTimer >= 0.40)) {
                b.isCharging = true;
                b.charge = 0;
                b.overchargeHold = 0;
                b.chargeCancelled = false;
                SFX.startCharge();
              }
              input.keyCharge = true;
            } else {
              if (input.keyCharge && b.isCharging) {
                launchBall();
              }
              input.keyCharge = false;
            }
          }
        },
        clearPlayInputs() {
          input.keyLeft = false;
          input.keyRight = false;
          input.keyCharge = false;
          if (state.ball) {
            state.ball.isCharging = false;
            state.ball.charge = 0;
            state.ball.overchargeHold = 0;
          }
          SFX.stopCharge();
        },
        triggerMisfire(strong = false) {
          const b = state.ball;
          if (!b || state.mode !== 'PLAYING') return false;
          if (b.onPlatform || b.coyoteTimer > 0) {
            b.aimDeg = clamp(b.aimDeg + (Math.random() - 0.5) * (strong ? 95 : 65), -68, 68);
            b.charge = strong ? (0.35 + Math.random() * 0.55) : 0.48;
            b.isCharging = true;
            launchBall();
            aiWaitTimer = 0.25;
          } else {
            b.vx += (Math.random() - 0.5) * (strong ? 180 : 110);
          }
          return false;
        },
        render(targetCtx, isActive) {
          ctx = targetCtx;
          state.cw = targetCtx.canvas.width || 960;
          state.ch = targetCtx.canvas.height || 558;
          draw();
          drawMonitorHud(targetCtx, isActive);
        }
      };
}

class InnerSpeedrunGame {
  constructor() {
    this.sw = 960;
    this.sh = 558;
    this.maxLives = 5;
    this.lives = 5;
    this.deathDialogue = '';

    this.currentSpeed = 135.0;
    this.speedRatio = 1.0;
    this.currentScoreRate = 100.0;
    this.trailType = 'default';
    this.buffBoost = 0;
    this.screenShake = 0;
    this.slowTimer = 0;
    this.stutterBurst = 0;
    this.isPlayLocked = false;

    this.speedModifiers = {
      donation: { pct: 0, timer: 0 },
      gfText: { pct: 0, timer: 0 },
      gfCall: { pct: 0, timer: 0 },
      gfOpen: { pct: 0, timer: 0 },
      catShake: { pct: 0, timer: 0 },
      catBite: { pct: 0, timer: 0 },
      sisterSing: { pct: 0, timer: 0 },
      sisterDraw: { pct: 0, timer: 0 },
      storeDrink: { pct: 0, timer: 0 },
      storeFood: { pct: 0, timer: 0 },
      keyboardFallback: { pct: 0, timer: 0 },
      keyboardGlitch: { pct: 0, timer: 0 },
      hunger: { pct: 0, timer: 0 },
      hydration: { pct: 0, timer: 0 },
      caseFans: { pct: 0, timer: 0 },
      monitorRgb: { pct: 0, timer: 0 }
    };

    this.engine = createBallClimbEngine(this);
    this.lives = this.engine.lives;
  }

  reset() {
    this.deathDialogue = '';
    this.screenShake = 0;
    this.currentSpeed = 135.0;
    this.speedRatio = 1.0;
    this.currentScoreRate = 100.0;
    this.trailType = 'default';
    this.buffBoost = 0;
    this.slowTimer = 0;
    this.stutterBurst = 0;
    this.isPlayLocked = false;
    for (const key in this.speedModifiers) {
      this.speedModifiers[key].pct = 0;
      this.speedModifiers[key].timer = 0;
    }
    this.engine.reset();
    this.lives = this.engine.lives;
  }

  applySpeedModifier(source, pct, durationSec) {
    let slot = this.speedModifiers[source];
    if (!slot) {
      slot = { pct: 0, timer: 0 };
      this.speedModifiers[source] = slot;
    }
    slot.pct = pct;
    slot.timer = durationSec;
  }

  get modifierSpeedPct() {
    let pct = 0;
    for (const key in this.speedModifiers) pct += this.speedModifiers[key].pct;
    return pct;
  }

  triggerPhantomJump() {
    return this.engine.triggerMisfire(false);
  }

  triggerKeyboardInterference() {
    return this.engine.triggerMisfire(true);
  }

  setPlayInput(code, isDown) {
    if (this.engine && typeof this.engine.setPlayInput === 'function') {
      this.engine.setPlayInput(code, isDown);
    }
  }

  clearPlayInputs() {
    if (this.engine && typeof this.engine.clearPlayInputs === 'function') {
      this.engine.clearPlayInputs();
    }
  }

  goToNextBoss() {
    if (this.engine && typeof this.engine.goNearNextBoss === 'function') {
      const res = this.engine.goNearNextBoss();
      this.lives = this.engine.lives;
      return res;
    }
    return null;
  }

  update(dt, isActive, sanityRatio = 0.8) {
    if (gameState.isGameOver) return;

    for (const key in this.speedModifiers) {
      const slot = this.speedModifiers[key];
      if (slot.timer > 0) {
        slot.timer -= dt;
        if (slot.timer <= 0) {
          slot.timer = 0;
          slot.pct = 0;
        }
      }
    }

    if (this.slowTimer > 0) this.slowTimer = Math.max(0, this.slowTimer - dt);
    if (this.stutterBurst > 0) this.stutterBurst = Math.max(0, this.stutterBurst - dt);
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 1.8);

    // Removed old time-based speedrunner point system & sanity score boost;
    // score now comes directly from Ball Climb: Midnight Arc (bankedScore + unbankedPot).
    let simMult = 1.0;
    if (this.slowTimer > 0) simMult *= 0.50;
    if (this.stutterBurst > 0) simMult *= 0.20;

    this.speedRatio = 1.0;
    this.currentSpeed = 135.0;
    this.currentScoreRate = 0;
    this.trailType = 'default';
    this.buffBoost = 0;

    const noLoss = !!(window.DEV_OPTIONS && window.DEV_OPTIONS.noLifeDeplete);
    this.engine.step(dt * simMult, isActive);
    if (noLoss) {
      this.engine.lives = this.maxLives;
    }
    this.lives = this.engine.lives;

    gameState.score = this.engine.totalScore;

    if (!noLoss && this.engine.mode === 'GAMEOVER') {
      if (typeof TOXIC_GAME_OVER_DIALOGUES !== 'undefined' && TOXIC_GAME_OVER_DIALOGUES.length > 0) {
        this.deathDialogue = TOXIC_GAME_OVER_DIALOGUES[Math.floor(Math.random() * TOXIC_GAME_OVER_DIALOGUES.length)];
      }
      if (!(window.DEV_OPTIONS && window.DEV_OPTIONS.noGameOver)) {
        gameState.triggerGameOver('Ball Climb: Midnight Arc — All 5 lives lost!');
      } else {
        this.engine.reset();
        this.lives = this.engine.lives;
      }
    }
  }

  renderToContext(ctx, isActive) {
    if (!ctx) return;
    this.engine.render(ctx, isActive);
  }
}
window.InnerSpeedrunGame = InnerSpeedrunGame;