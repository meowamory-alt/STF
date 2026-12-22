class InnerSpeedrunGame {
  constructor() {
    this.sw = 135;
    this.sh = 80;
    this.groundY = 58;

    this.lives = 5;
    this.maxLives = 5;
    this.invulnerableTimer = 0;
    this.deathDialogue = '';

    this.ballX = 46;
    this.ballY = this.groundY;
    this.ballR = 6;
    this.leftThrow = null;

    this.isJumping = false;
    this.jumpProgress = 0;
    this.jumpHeight = 18;
    // The arc is measured in scrolled world distance, not seconds, so a gust that ends
    // mid-jump cannot stretch it over the next three obstacles or drop it onto one.
    this.jumpSpan = 60;
    this.jumpTravel = 0;
    this.trail = [];
    this.sparkles = [];
    this.sparkleCarry = 0;

    this.cityFarOffset = 0;
    this.cityNearOffset = 0;

    this.obstacles = [
      { x: 140, type: 'spike', w: 8, h: 10 },
      { x: 210, type: 'double_spike', w: 16, h: 10 },
      { x: 290, type: 'block_spike', w: 20, h: 12 }
    ];

    this.screenShake = 0;

    // Speed & Score State (Score is directly determined by game speed: 100/sec at 100% speed)
    this.currentSpeed = 135.0;
    this.speedRatio = 1.0;
    this.currentScoreRate = 100.0;
    this.trailType = 'default';
    this.buffBoost = 0;

    // Percentage-point speed modifiers, one slot per source so a long phone-call penalty
    // is never wiped out by a short donation boost landing on top of it. A slot with a zero
    // timer is held open by its owner (the GF thread, the wet cat) until it is cleared.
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

    // Cat mechanics & thermal stutter
    this.slowTimer = 0; // Shooing cat while staring slows game for 2s
    this.stutterBurst = 0; // Micro-stutter freeze from overheating PC
  }

  reset() {
    this.lives = this.maxLives;
    this.invulnerableTimer = 0;
    this.deathDialogue = '';
    this.ballX = 46;
    this.ballY = this.groundY;
    this.leftThrow = null;
    this.isJumping = false;
    this.jumpProgress = 0;
    this.jumpTravel = 0;
    this.trail = [];
    this.sparkles = [];
    this.sparkleCarry = 0;
    this.obstacles = [
      { x: 140, type: 'spike', w: 8, h: 10 },
      { x: 210, type: 'double_spike', w: 16, h: 10 },
      { x: 290, type: 'block_spike', w: 20, h: 12 }
    ];
    this.screenShake = 0;
    this.currentSpeed = 135.0;
    this.speedRatio = 1.0;
    this.currentScoreRate = 100.0;
    this.trailType = 'default';
    this.buffBoost = 0;
    for (const key in this.speedModifiers) {
      this.speedModifiers[key].pct = 0;
      this.speedModifiers[key].timer = 0;
    }
    this.slowTimer = 0;
    this.stutterBurst = 0;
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

  takeDamage(amount = 1, ignoreGuards = false, gameOverMsg = null) {
    if (gameState.isGameOver) return;
    if (!ignoreGuards) {
      if (this.invulnerableTimer > 0) return;
      // "when curtain covers the screen, sometime the ball falls on obsacle, but it should not, it just gets slowed."
      if (typeof weatherState !== 'undefined' && weatherState && weatherState.windSlowdownTimer > 0) {
        return; // Protected while curtain covers monitor!
      }
    }
    const skipLifeLoss = window.DEV_OPTIONS
      ? !!(window.DEV_OPTIONS.noLifeDeplete || window.DEV_OPTIONS.onlyRoam)
      : !!window.DEV_MODE;
    if (!skipLifeLoss) {
      this.lives -= amount;
    }
    this.invulnerableTimer = 1.5;
    this.screenShake = 1.4;
    sfx.damage();

    if (this.lives <= 0) {
      this.lives = 0;
      this.deathDialogue = TOXIC_GAME_OVER_DIALOGUES[Math.floor(Math.random() * TOXIC_GAME_OVER_DIALOGUES.length)];
      gameState.triggerGameOver(gameOverMsg || "LIVES DEPLETED! Ball ran out of lives hitting obstacles.");
    }
  }

  // Triggered by Cat sitting on keyboard
  triggerPhantomJump() {
    if (this.isJumping) return false;
    this.startArc(40, 15);
    sfx.playBeep(340, 'triangle', 0.08, 0.1);

    // Check if landing or already on obstacle
    for (let obs of this.obstacles) {
      if (this.ballX + this.ballR >= obs.x && this.ballX - this.ballR <= obs.x + obs.w) {
        this.takeDamage();
        return true;
      }
    }
    return false;
  }

  triggerKeyboardInterference() {
    const roll = Math.random();

    if (roll < 0.20) {
      this.applySpeedModifier('keyboardGlitch', -100, 0.18 + Math.random() * 0.42);
      this.screenShake = Math.max(this.screenShake, 0.18);
      return false;
    }

    this.applySpeedModifier(
      'keyboardGlitch',
      -70 + Math.random() * 125,
      0.25 + Math.random() * 0.65
    );
    this.ballX = Math.max(28, Math.min(68, this.ballX + (Math.random() - 0.5) * 34));
    this.startArc(18 + Math.random() * 62, 7 + Math.random() * 28);
    sfx.playBeep(250 + Math.random() * 420, 'triangle', 0.07, 0.08);

    for (const obs of this.obstacles) {
      if (this.ballX + this.ballR >= obs.x && this.ballX - this.ballR <= obs.x + obs.w) {
        this.takeDamage();
        return true;
      }
    }
    return false;
  }

  startArc(span, height) {
    this.isJumping = true;
    this.jumpProgress = 0;
    this.jumpSpan = span;
    this.jumpTravel = 0;
    this.jumpHeight = height;
  }

  update(dt, canRunSpeedrun, sanityMultiplier) {
    // Decaying timers always tick, even on frames where the run is frozen. Otherwise a
    // shoo taken just before the monitor fell over banks the slowdown and hits later.
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 3.5);
    if (this.invulnerableTimer > 0) this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
    if (this.slowTimer > 0) this.slowTimer = Math.max(0, this.slowTimer - dt);
    for (const key in this.speedModifiers) {
      const slot = this.speedModifiers[key];
      if (slot.timer > 0) {
        slot.timer = Math.max(0, slot.timer - dt);
        if (slot.timer === 0) slot.pct = 0;
      }
    }

    // If monitor was knocked flat by cat, speedrun is stopped!
    if (typeof monitorState !== 'undefined' && monitorState && monitorState.isFallen) {
      return;
    }

    if (gameState.isGameOver) return;

    // PC overheating micro-stutter
    if (this.stutterBurst > 0) {
      this.stutterBurst = Math.max(0, this.stutterBurst - dt);
      return; // Stutter pause frame
    }

    // Shooing cat slowdown multiplier (half speed for 2 seconds)
    let speedMult = 1.0;
    if (this.slowTimer > 0) {
      speedMult *= 0.50;
    }

    // Chair accuracy zone penalty (0% at center, -15%, -30%, -45% toward outer edge)
    if (typeof gameState !== 'undefined' && gameState.isSittingAtDesk && typeof gameState.deskAccuracyMult === 'number') {
      speedMult *= gameState.deskAccuracyMult;
    }

    // Weather wind gust slowdown: curtain billows over monitor, making run 80% slower for 5s
    if (typeof weatherState !== 'undefined' && weatherState && weatherState.windSlowdownTimer > 0) {
      speedMult *= 0.20; // 80% slower!
    }

    // Thunder & Wind room shake slowdown: 40% slower for the whole thunder duration
    if (typeof weatherState !== 'undefined' && weatherState && weatherState.eventActive === 'THUNDER_WIND' && weatherState.eventPhase === 'ACTIVE' && weatherState.thunderShake > 0) {
      speedMult *= 0.60; // 40% slower!
    }

    // PC overheating slowdown (up to 40% slower at 100% heat)
    if (typeof pcHeatState !== 'undefined' && pcHeatState && pcHeatState.heatLevel > 0) {
      speedMult *= (1.0 - pcHeatState.heatLevel * 0.40);
    }

    // Temperature speed band, neutral at the default 25°C:
    // - cooling to 16°C is worth +20%
    // - 30°C..32°C runs at 85%
    // - 40°C is down to 50%
    let tempSpeedMult = 1.0;
    if (typeof temperatureState !== 'undefined' && temperatureState) {
      const curT = temperatureState.current;
      if (curT <= 25.0) {
        const cool = Math.max(0, Math.min(9.0, 25.0 - curT));
        tempSpeedMult = 1.0 + (cool / 9.0) * 0.20;
      } else if (curT <= 30.0) {
        tempSpeedMult = 1.0 - ((curT - 25.0) / 5.0) * 0.15;
      } else if (curT <= 32.0) {
        tempSpeedMult = 0.85;
      } else {
        const bake = Math.min(8.0, curT - 32.0);
        tempSpeedMult = 0.85 - (bake / 8.0) * 0.35;
      }
    }
    speedMult *= tempSpeedMult;

    // Game Speed & Score Calculation:
    // One ratio built from every live variable - sanity is the baseline and temperature, PC
    // heat, wind and shooing multiply it. The starting 80 sanity in a 25°C room is exactly
    // 100% speed (135.0). Donation replies and girlfriend texts then add percentage points on
    // top of that total, each from its own modifier slot.
    // The score simply follows the resulting ball speed: 100% speed pays 100 points per second.
    const DEFAULT_BASE_SPEED = 135.0;
    const sanityFactor = (70 + 65 * Math.max(0, Math.min(1.0, sanityMultiplier))) / (70 + 65 * (SANITY_BASELINE / 100));
    const factorRatio = Math.max(0, sanityFactor * speedMult);
    const speedRatio = Math.max(0, factorRatio + this.modifierSpeedPct / 100);
    const currentSpeed = DEFAULT_BASE_SPEED * speedRatio;

    this.currentSpeed = currentSpeed;
    this.speedRatio = speedRatio;
    this.currentScoreRate = canRunSpeedrun ? (100.0 * speedRatio) : 0.0;

    // Determine dominant trail mode:
    // - Flat % speed boosts (chat replies, food/drinks, GF boost) -> gold buff at any sanity, unless dominated by debuffs
    // - Sanity > 80 -> gold buff (even if room temp is up!), unless dominated by non-temp debuffs
    // - Cold room (< 25°C) -> ice buff unless dominated by debuffs
    // - Both cold room + separate gold buff stacked -> 'ice_gold' hybrid trail!
    // - Canceled out or debuff-dominated -> 'default'
    const nonTempSpeedMult = tempSpeedMult > 0 ? (speedMult / tempSpeedMult) : speedMult;
    const nonSanityRatio = speedMult + (this.modifierSpeedPct / 100);
    const sanityNoTempRatio = (sanityFactor * nonTempSpeedMult) + (this.modifierSpeedPct / 100);
    const hasGoldBuff = (this.modifierSpeedPct > 0.5 && nonSanityRatio > 1.005) || (sanityFactor > 1.005 && sanityNoTempRatio > 1.005);
    const hasColdBuff = tempSpeedMult > 1.005 && nonSanityRatio > 1.005;

    let trailType = 'default';
    if (hasGoldBuff && hasColdBuff) {
      trailType = 'ice_gold';
    } else if (hasGoldBuff) {
      trailType = 'gold';
    } else if (hasColdBuff) {
      trailType = 'ice';
    }
    this.trailType = trailType;
    this.buffBoost = trailType !== 'default'
      ? Math.max(0.05, speedRatio - 1.0, nonSanityRatio - 1.0, sanityNoTempRatio - 1.0)
      : 0;

    const scrollDelta = (canRunSpeedrun ? currentSpeed : 10) * dt;
    this.cityFarOffset = (this.cityFarOffset + scrollDelta * 0.2) % 180;
    this.cityNearOffset = (this.cityNearOffset + scrollDelta * 0.5) % 180;

    if (this.leftThrow) {
      // Visually throw the ball in an arc back to its running spot instead of snapping instantly.
      this.leftThrow.progress = Math.min(1.0, this.leftThrow.progress + dt / this.leftThrow.duration);
      const t = this.leftThrow.progress;
      const easeX = 1 - Math.pow(1 - t, 2);
      this.ballX = this.leftThrow.startX + (this.leftThrow.targetX - this.leftThrow.startX) * easeX;
      const baseY = this.leftThrow.startY + (this.groundY - this.leftThrow.startY) * t;
      this.ballY = baseY - 4 * t * (1 - t) * 28;

      if (canRunSpeedrun) {
        gameState.score += this.currentScoreRate * dt;
        for (let obs of this.obstacles) obs.x -= currentSpeed * dt;
      } else {
        for (let obs of this.obstacles) obs.x -= 5.5 * dt;
      }

      if (t >= 1.0) {
        this.ballX = this.leftThrow.targetX;
        this.ballY = this.groundY;
        this.leftThrow = null;
      }
    } else if (canRunSpeedrun) {
      this.ballX = Math.min(50, this.ballX + 22 * dt);

      // Add score directly proportional to game speed (100 pts/sec at 100% speed)
      gameState.score += this.currentScoreRate * dt;

      for (let obs of this.obstacles) {
        obs.x -= currentSpeed * dt;
      }

      if (!this.isJumping) {
        // Jump geometry lives in scrolled world distance, not seconds: the arc is exactly
        // "obstacle width + ball diameter + 40px of margin" long, so the ball always comes down
        // 20px past the rear edge no matter what the speed does mid-air. A gust that lifts or
        // lands halfway through can therefore neither drop the ball onto the obstacle it was
        // clearing nor fling it over the next three.
        for (let obs of this.obstacles) {
          const distToLeadEdge = obs.x - (this.ballX + this.ballR);
          const arcSpan = obs.w + this.ballR * 2 + 40;
          const clusterH = Math.max(22, 18 + (obs.w / 20) * 6);

          // Taking off 20px out puts the arc's peak dead centre over the obstacle at any width.
          if (distToLeadEdge <= 20 && distToLeadEdge >= -obs.w) {
            this.startArc(arcSpan, clusterH + 3);
            break;
          }
        }
      }
    } else {
      this.ballX -= 4.2 * dt;

      for (let obs of this.obstacles) {
        obs.x -= 5.5 * dt;
      }

      if (!this.isJumping) {
        for (let obs of this.obstacles) {
          if (this.ballX + this.ballR > obs.x && this.ballX - this.ballR < obs.x + obs.w) {
            this.takeDamage();
            this.ballX -= 20 * dt;
          }
        }
      }

      if (this.ballX - this.ballR <= 0) {
        this.takeDamage(2, true, "AFK! Ball drifted off and hit the left side of the screen.");
        if (!gameState.isGameOver) {
          this.isJumping = false;
          this.jumpProgress = 0;
          this.leftThrow = {
            startX: Math.max(this.ballR + 1, this.ballX),
            startY: this.ballY,
            targetX: 50,
            progress: 0,
            duration: 0.44
          };
          sfx.playBeep(420, 'triangle', 0.09, 0.14);
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast(
              window.DEV_MODE
                ? '<span style="color:#a855f7;font-weight:bold;">⚠️ BALL HIT LEFT EDGE! (-2 LIVES) [DEV]</span>'
                : `<span style="color:#ef4444;font-weight:bold;">⚠️ BALL HIT LEFT EDGE! -2 LIVES (${this.lives} LEFT)</span>`,
              'toxic'
            );
          }
        }
      }
    }

    if (this.isJumping) {
      // Idle keeps a standing rate so an arc that was still airborne when the run froze (player
      // walked away, monitor fell over) comes down instead of hovering over a crawling world.
      this.jumpTravel += (canRunSpeedrun ? currentSpeed : 30) * dt;
      this.jumpProgress = Math.min(1.0, this.jumpTravel / this.jumpSpan);

      if (canRunSpeedrun && this.ballX < 46) {
        this.ballX += 16 * dt;
      }

      if (this.jumpProgress >= 1.0) {
        this.jumpProgress = 1.0;
        this.isJumping = false;
        this.ballY = this.groundY;
        for (let obs of this.obstacles) {
          if (this.ballX + this.ballR > obs.x && this.ballX - this.ballR < obs.x + obs.w) {
            this.takeDamage();
            break;
          }
        }
      } else {
        const arc = 4 * this.jumpProgress * (1 - this.jumpProgress);
        this.ballY = this.groundY - arc * this.jumpHeight;
      }
    }

    const hasBuffTrail = canRunSpeedrun && this.trailType !== 'default';
    const intensity = hasBuffTrail ? Math.min(1.0, this.buffBoost / 0.40) : 0;
    if (this.isJumping || this.leftThrow || hasBuffTrail) {
      this.trail.push({
        x: this.ballX,
        y: this.ballY,
        r: this.ballR * (hasBuffTrail ? (0.95 + intensity * 0.45) : 0.85),
        alpha: hasBuffTrail ? 0.95 : 0.85
      });
    }

    if (hasBuffTrail) {
      const boost = this.buffBoost;
      const sparkRate = Math.min(90, 14 + boost * 150);
      this.sparkleCarry += sparkRate * dt;
      const count = Math.floor(this.sparkleCarry);
      this.sparkleCarry -= count;
      const iceColors = ['#ffffff', '#e0f2fe', '#bae6fd', '#38bdf8'];
      const goldColors = ['#ffffff', '#fef9c3', '#fde047', '#facc15', '#fb923c'];
      const spreadY = this.ballR * (2.0 + intensity * 1.4);
      for (let s = 0; s < count; s++) {
        const spKind = this.trailType === 'ice_gold'
          ? (Math.random() < 0.5 ? 'ice' : 'gold')
          : this.trailType;
        const palette = spKind === 'ice' ? iceColors : goldColors;
        this.sparkles.push({
          x: this.ballX - 2 + (Math.random() - 0.5) * (this.ballR * 2.4),
          y: this.ballY + (Math.random() - 0.5) * spreadY,
          vx: -currentSpeed * (0.28 + Math.random() * (0.35 + intensity * 0.25)),
          vy: (Math.random() - 0.5) * (24 + intensity * 30),
          size: 1.1 + Math.random() * (1.2 + intensity * 2.0),
          life: 0,
          maxLife: 0.26 + Math.random() * (0.28 + intensity * 0.18),
          rot: Math.random() * Math.PI,
          kind: spKind,
          color: palette[Math.floor(Math.random() * palette.length)]
        });
      }
    } else {
      this.sparkleCarry = 0;
    }

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const sp = this.sparkles[i];
      sp.life += dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      if (sp.life >= sp.maxLife) this.sparkles.splice(i, 1);
    }

    const trailDecay = hasBuffTrail ? (2.6 - intensity * 0.5) : 3.6;
    for (let i = this.trail.length - 1; i >= 0; i--) {
      const p = this.trail[i];
      p.alpha -= dt * trailDecay;
      p.x -= (canRunSpeedrun ? currentSpeed * 0.5 : 10) * dt;
      if (p.alpha <= 0) this.trail.splice(i, 1);
    }

    if (this.obstacles.length > 0 && this.obstacles[0].x < -30) {
      this.obstacles.shift();
      const lastX = this.obstacles[this.obstacles.length - 1]?.x || 120;

      const types = [
        { type: 'spike', w: 8, h: 10 },
        { type: 'double_spike', w: 16, h: 10 },
        { type: 'triple_spike', w: 24, h: 10 },
        { type: 'block', w: 12, h: 12 },
        { type: 'block_spike', w: 20, h: 12 },
        { type: 'double_block', w: 22, h: 12 }
      ];
      const chosen = types[Math.floor(Math.random() * types.length)];

      // Generous obstacle spacing so multiple obstacles never bunch up at slow speeds.
      // Spacing is measured against the nominal speed, not the current one, so a gust that
      // drops the speed to 20% cannot leave a runway shorter than a single full-speed jump arc.
      const spacingSpeed = Math.max(currentSpeed, DEFAULT_BASE_SPEED);
      const minRunway = Math.max(72, spacingSpeed * 0.70 + chosen.w + 35);
      this.obstacles.push({
        x: lastX + minRunway + Math.random() * 45,
        type: chosen.type,
        w: chosen.w,
        h: chosen.h
      });
    }
  }

  // Renders the speedrun onto ANY target context
  renderToContext(tCtx, canRunSpeedrun) {
    const sw = this.sw;
    const sh = this.sh;

    tCtx.save();
    tCtx.clearRect(0, 0, sw, sh);

    let ox = 0, oy = 0;
    if (this.screenShake > 0) {
      ox = (Math.random() - 0.5) * this.screenShake * 6;
      oy = (Math.random() - 0.5) * this.screenShake * 6;
    }
    tCtx.translate(ox, oy);

    // Cyber Night Sky
    tCtx.fillStyle = '#02120b';
    tCtx.fillRect(0, 0, sw, sh);

    // Parallax City Skyline
    tCtx.fillStyle = '#052b1b';
    for (let i = 0; i < 7; i++) {
      const bx = (i * 32 - (this.cityFarOffset % 32));
      const bh = 22 + (i % 3) * 8;
      tCtx.fillRect(bx, this.groundY - bh, 25, bh);
    }

    tCtx.fillStyle = '#0a3d28';
    for (let i = 0; i < 8; i++) {
      const bx = (i * 26 - (this.cityNearOffset % 26));
      const bh = 14 + (i % 4) * 6;
      tCtx.fillRect(bx, this.groundY - bh, 20, bh);

      tCtx.fillStyle = '#34d399';
      if (i % 2 === 0) {
        tCtx.fillRect(bx + 4, this.groundY - bh + 4, 2, 2);
        tCtx.fillRect(bx + 11, this.groundY - bh + 7, 2, 2);
      }
      tCtx.fillStyle = '#0a3d28';
    }

    tCtx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
    tCtx.lineWidth = 1;
    for (let y = 0; y < sh; y += 3) {
      tCtx.beginPath(); tCtx.moveTo(0, y); tCtx.lineTo(sw, y); tCtx.stroke();
    }

    // Ground platform
    tCtx.fillStyle = '#047857';
    tCtx.fillRect(0, this.groundY, sw, sh - this.groundY);
    tCtx.fillStyle = '#10b981';
    tCtx.fillRect(0, this.groundY, sw, 2.5);

    // Obstacles
    for (let obs of this.obstacles) {
      const oxPos = obs.x;
      const oyPos = this.groundY;

      if (oxPos + obs.w > 0 && oxPos < sw) {
        if (obs.type === 'spike') {
          tCtx.fillStyle = '#f59e0b';
          tCtx.beginPath();
          tCtx.moveTo(oxPos, oyPos); tCtx.lineTo(oxPos + 4, oyPos - obs.h); tCtx.lineTo(oxPos + 8, oyPos);
          tCtx.fill();
        } else if (obs.type === 'double_spike') {
          tCtx.fillStyle = '#f59e0b';
          tCtx.beginPath();
          tCtx.moveTo(oxPos, oyPos); tCtx.lineTo(oxPos + 4, oyPos - obs.h); tCtx.lineTo(oxPos + 8, oyPos);
          tCtx.moveTo(oxPos + 8, oyPos); tCtx.lineTo(oxPos + 12, oyPos - obs.h); tCtx.lineTo(oxPos + 16, oyPos);
          tCtx.fill();
        } else if (obs.type === 'triple_spike') {
          tCtx.fillStyle = '#ef4444';
          tCtx.beginPath();
          tCtx.moveTo(oxPos, oyPos); tCtx.lineTo(oxPos + 4, oyPos - obs.h); tCtx.lineTo(oxPos + 8, oyPos);
          tCtx.moveTo(oxPos + 8, oyPos); tCtx.lineTo(oxPos + 12, oyPos - obs.h); tCtx.lineTo(oxPos + 16, oyPos);
          tCtx.moveTo(oxPos + 16, oyPos); tCtx.lineTo(oxPos + 20, oyPos - obs.h); tCtx.lineTo(oxPos + 24, oyPos);
          tCtx.fill();
        } else if (obs.type === 'block') {
          tCtx.fillStyle = '#38bdf8';
          tCtx.fillRect(oxPos, oyPos - obs.h, obs.w, obs.h);
          tCtx.strokeStyle = '#bae6fd'; tCtx.lineWidth = 1;
          tCtx.strokeRect(oxPos, oyPos - obs.h, obs.w, obs.h);
        } else if (obs.type === 'block_spike') {
          tCtx.fillStyle = '#38bdf8';
          tCtx.fillRect(oxPos, oyPos - obs.h, 11, obs.h);
          tCtx.strokeStyle = '#bae6fd'; tCtx.lineWidth = 1;
          tCtx.strokeRect(oxPos, oyPos - obs.h, 11, obs.h);

          tCtx.fillStyle = '#f59e0b';
          tCtx.beginPath();
          tCtx.moveTo(oxPos + 12, oyPos); tCtx.lineTo(oxPos + 16, oyPos - 10); tCtx.lineTo(oxPos + 20, oyPos);
          tCtx.fill();
        } else if (obs.type === 'double_block') {
          tCtx.fillStyle = '#0284c7';
          tCtx.fillRect(oxPos, oyPos - obs.h, obs.w, obs.h);
          tCtx.fillStyle = '#38bdf8';
          tCtx.fillRect(oxPos + 2, oyPos - obs.h + 2, 8, obs.h - 4);
          tCtx.fillRect(oxPos + 12, oyPos - obs.h + 2, 8, obs.h - 4);
        }
      }
    }

    const tType = this.trailType;
    const renderIntensity = tType !== 'default' ? Math.min(1.0, this.buffBoost / 0.40) : 0;

    // Trail (frost mist, molten gold, or icy-golden hybrid when stacked)
    for (let p of this.trail) {
      if (tType === 'ice_gold') {
        tCtx.fillStyle = `rgba(14, 165, 233, ${p.alpha * (0.50 + renderIntensity * 0.32)})`;
        tCtx.beginPath(); tCtx.arc(p.x, p.y, p.r * (1.42 + renderIntensity * 0.38), 0, Math.PI * 2); tCtx.fill();
        tCtx.fillStyle = `rgba(250, 204, 21, ${p.alpha * (0.65 + renderIntensity * 0.25)})`;
        tCtx.beginPath(); tCtx.arc(p.x, p.y, p.r * (0.98 + renderIntensity * 0.20), 0, Math.PI * 2); tCtx.fill();
        tCtx.fillStyle = `rgba(254, 249, 195, ${p.alpha * 0.92})`;
        tCtx.beginPath(); tCtx.arc(p.x, p.y, p.r * 0.52, 0, Math.PI * 2); tCtx.fill();
      } else if (tType === 'gold') {
        tCtx.fillStyle = `rgba(245, 158, 11, ${p.alpha * (0.55 + renderIntensity * 0.35)})`;
        tCtx.beginPath(); tCtx.arc(p.x, p.y, p.r * (1.25 + renderIntensity * 0.35), 0, Math.PI * 2); tCtx.fill();
        tCtx.fillStyle = `rgba(254, 249, 195, ${p.alpha * 0.9})`;
        tCtx.beginPath(); tCtx.arc(p.x, p.y, p.r * 0.65, 0, Math.PI * 2); tCtx.fill();
      } else if (tType === 'ice') {
        tCtx.fillStyle = `rgba(14, 165, 233, ${p.alpha * (0.55 + renderIntensity * 0.35)})`;
        tCtx.beginPath(); tCtx.arc(p.x, p.y, p.r * (1.3 + renderIntensity * 0.35), 0, Math.PI * 2); tCtx.fill();
        tCtx.fillStyle = `rgba(224, 242, 254, ${p.alpha * 0.92})`;
        tCtx.beginPath(); tCtx.arc(p.x, p.y, p.r * 0.65, 0, Math.PI * 2); tCtx.fill();
      } else {
        tCtx.fillStyle = `rgba(239, 68, 68, ${p.alpha * 0.75})`;
        tCtx.beginPath(); tCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2); tCtx.fill();
      }
    }

    // Speed sparkles / frost crystals when buffed
    for (let sp of this.sparkles) {
      const t = Math.max(0, 1 - sp.life / sp.maxLife);
      tCtx.save();
      tCtx.globalAlpha = t;
      tCtx.translate(sp.x, sp.y);
      tCtx.rotate(sp.rot || 0);
      const sz = sp.size * (0.7 + 0.3 * t);
      const spKind = sp.kind || tType;
      if (spKind === 'ice') {
        // 6-point frost crystal / ice shard
        tCtx.strokeStyle = sp.color;
        tCtx.lineWidth = 0.85;
        for (let a = 0; a < 3; a++) {
          const ang = (a * Math.PI) / 3;
          const dx = Math.cos(ang) * sz;
          const dy = Math.sin(ang) * sz;
          tCtx.beginPath();
          tCtx.moveTo(-dx, -dy);
          tCtx.lineTo(dx, dy);
          tCtx.stroke();
        }
        tCtx.fillStyle = '#ffffff';
        tCtx.fillRect(-0.5, -0.5, 1, 1);
      } else {
        // 4-point golden star flare + bright core
        tCtx.fillStyle = sp.color;
        tCtx.fillRect(-sz, -0.45, sz * 2, 0.9);
        tCtx.fillRect(-0.45, -sz, 0.9, sz * 2);
        if (renderIntensity > 0.35) {
          const diag = sz * 0.55;
          tCtx.fillRect(-diag, -diag, diag * 2, 0.55);
        }
        tCtx.fillStyle = '#ffffff';
        tCtx.fillRect(-0.5, -0.5, 1, 1);
      }
      tCtx.restore();
    }

    // Ball
    const bx = this.ballX;
    const by = this.ballY;
    const isFlashing = this.invulnerableTimer > 0 && Math.sin(performance.now() * 0.03) > 0;

    if (!isFlashing && !gameState.isGameOver) {
      if (tType !== 'default') {
        // Frost / Golden / Hybrid speed streaks behind the ball
        const streakLen = 10 + renderIntensity * 16;
        tCtx.lineWidth = 1;
        for (let st = -1; st <= 1; st += 2) {
          if (tType === 'ice_gold') {
            tCtx.strokeStyle = st < 0
              ? `rgba(186, 230, 253, ${0.55 + renderIntensity * 0.35})`
              : `rgba(253, 224, 71, ${0.55 + renderIntensity * 0.35})`;
          } else {
            tCtx.strokeStyle = tType === 'ice'
              ? `rgba(186, 230, 253, ${0.45 + renderIntensity * 0.4})`
              : `rgba(253, 224, 71, ${0.45 + renderIntensity * 0.4})`;
          }
          tCtx.beginPath();
          tCtx.moveTo(bx - this.ballR - 2, by + st * 3.5);
          tCtx.lineTo(bx - this.ballR - streakLen, by + st * 3.5);
          tCtx.stroke();
        }
        // Outer pulsing aura ring
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.015);
        tCtx.fillStyle = tType === 'ice'
          ? `rgba(56, 189, 248, ${0.28 + renderIntensity * 0.25})`
          : `rgba(250, 204, 21, ${0.28 + renderIntensity * 0.25})`;
        if (tType === 'ice_gold') {
          tCtx.fillStyle = `rgba(56, 189, 248, ${0.28 + renderIntensity * 0.25})`;
          tCtx.beginPath(); tCtx.arc(bx, by, this.ballR + 6 + renderIntensity * 3.5 + pulse * 1.5, 0, Math.PI * 2); tCtx.fill();
          tCtx.fillStyle = `rgba(250, 204, 21, ${0.35 + renderIntensity * 0.25})`;
          tCtx.beginPath(); tCtx.arc(bx, by, this.ballR + 4.2 + renderIntensity * 2, 0, Math.PI * 2); tCtx.fill();
        } else {
          tCtx.beginPath(); tCtx.arc(bx, by, this.ballR + 5 + renderIntensity * 3 + pulse * 1.5, 0, Math.PI * 2); tCtx.fill();
        }
      }

      tCtx.fillStyle = tType === 'gold'
        ? 'rgba(254, 240, 138, 0.72)'
        : (tType === 'ice' ? 'rgba(224, 242, 254, 0.78)' : (tType === 'ice_gold' ? 'rgba(254, 249, 195, 0.82)' : 'rgba(239, 68, 68, 0.35)'));
      tCtx.beginPath(); tCtx.arc(bx, by, this.ballR + (tType !== 'default' ? 3.5 : 3), 0, Math.PI * 2); tCtx.fill();

      tCtx.fillStyle = '#ef4444';
      tCtx.beginPath(); tCtx.arc(bx, by, this.ballR, 0, Math.PI * 2); tCtx.fill();

      tCtx.fillStyle = '#fca5a5';
      tCtx.beginPath(); tCtx.arc(bx - 2, by - 2, 2, 0, Math.PI * 2); tCtx.fill();
    }

    // Header
    tCtx.fillStyle = '#10b981';
    tCtx.font = '7px "VT323", monospace';
    tCtx.fillText('BallRunner', 6, 10);

    // 5 Lives Indicators (Arcade HUD)
    for (let i = 0; i < this.maxLives; i++) {
      const lx = sw - 42 + i * 7.5;
      const ly = 9;
      tCtx.fillStyle = i < this.lives ? '#ef4444' : '#334155';
      tCtx.beginPath();
      tCtx.arc(lx, ly, 2.4, 0, Math.PI * 2);
      tCtx.fill();
    }

    // Game Over on monitor
    if (gameState.isGameOver) {
      tCtx.fillStyle = 'rgba(6, 8, 12, 0.95)';
      tCtx.fillRect(0, 0, sw, sh);

      tCtx.fillStyle = '#ef4444';
      tCtx.font = '8.5px "Press Start 2P", "VT323", monospace';
      tCtx.textAlign = 'center';
      tCtx.fillText('GAME OVER', sw / 2, 18);

      tCtx.fillStyle = '#f1f5f9';
      tCtx.font = '6.5px "VT323", monospace';
      const textToDisplay = this.deathDialogue || gameState.gameOverReason || "SKILL.EXE HAS STOPPED WORKING";
      const lines = wrapText(tCtx, `"${textToDisplay}"`, sw - 14);
      lines.forEach((line, idx) => {
        tCtx.fillText(line, sw / 2, 32 + idx * 9);
      });

      tCtx.fillStyle = '#38bdf8';
      tCtx.font = 'bold 7px "VT323", monospace';
      tCtx.fillText('[R] RESTART', sw / 2, sh - 8);
      tCtx.textAlign = 'left';
    }

    tCtx.restore();
  }
}
