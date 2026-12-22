// ========================================================
// HAZARDS ON FLOOR
// ========================================================
class HazardManager {
  constructor() {
    this.items = [];
    this.maxPiles = 8;
  }
  add(x, y, kind = 'lego') {
    if (this.items.length >= this.maxPiles) return false;
    this.items.push({ x, y, r: 21, kind });
    return true;
  }
  checkSlow(p) {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    for (let it of this.items) {
      if (Math.hypot(p.x - it.x, p.y - it.y) < p.radius + it.r * s) return 0.5;
    }
    return 1.0;
  }
  tryClean(p) {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    for (let i = this.items.length - 1; i >= 0; i--) {
      if (Math.hypot(p.x - this.items[i].x, p.y - this.items[i].y) < 48 * s) {
        this.items.splice(i, 1);
        sfx.playBeep(520, 'sine', 0.08);
        return true;
      }
    }
    return false;
  }
  tryCleanAt(p, clickX, clickY) {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      if (Math.hypot(clickX - it.x, clickY - it.y) <= Math.max(26 * s, (it.r + 8) * s)) {
        if (p && Math.hypot(p.x - it.x, p.y - it.y) < 48 * s) {
          this.items.splice(i, 1);
          sfx.playBeep(520, 'sine', 0.08);
        } else if (p && typeof p.setWalkTarget === 'function') {
          p.setWalkTarget(it.x, it.y);
          if (typeof donationManager !== 'undefined' && donationManager) {
            donationManager.showToast('<span style="color:#fbbf24;">Walking over to clean the toy pile!</span>', 'neutral');
          }
        }
        return true;
      }
    }
    return false;
  }
  draw(ctx) {
    const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
    for (let it of this.items) {
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.scale(s, s);

      // Subtle hazard area outline + shadow showing wider toy scatter zone
      ctx.fillStyle = 'rgba(244, 63, 94, 0.10)';
      ctx.beginPath();
      ctx.ellipse(0, 1, 21, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();

      if (it.kind === 'car') {
        // Red toy car + wide scattered bricks
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-13, -7, 13, 6);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(-10, -6, 6, 4);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-12, -1, 3, 2);
        ctx.fillRect(-4, -1, 3, 2);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(6, -8, 6, 4);
        ctx.fillRect(-14, 5, 6, 4);
        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(4, 5, 7, 5);
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(-3, 7, 5, 4);
      } else if (it.kind === 'doll') {
        // Little plush doll + wide blocks scatter
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(-6, -1, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath();
        ctx.arc(-6, -7, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-10, -9, 2, 4);
        ctx.fillRect(-4, -9, 2, 4);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(6, -7, 6, 5);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(7, 4, 6, 5);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(-15, 6, 6, 4);
      } else {
        // Wide Lego brick scatter with visible studs
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(-14, -9, 8, 5);
        ctx.fillStyle = '#fda4af';
        ctx.fillRect(-13, -8, 2, 2);
        ctx.fillRect(-9, -8, 2, 2);

        ctx.fillStyle = '#eab308';
        ctx.fillRect(4, -7, 9, 5);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(5, -6, 2, 2);
        ctx.fillRect(9, -6, 2, 2);

        ctx.fillStyle = '#06b6d4';
        ctx.fillRect(-6, 5, 8, 5);
        ctx.fillStyle = '#a5f3fc';
        ctx.fillRect(-5, 6, 2, 2);
        ctx.fillRect(-1, 6, 2, 2);

        ctx.fillStyle = '#22c55e';
        ctx.fillRect(8, 3, 7, 5);
        ctx.fillRect(-16, 2, 6, 4);
      }
      ctx.restore();

      if (typeof player !== 'undefined' && player && !gameState.isGameOver &&
          Math.hypot(player.x - it.x, player.y - it.y) < 48 * s) {
        ctx.save();
        ctx.font = 'bold 8.5px "VT323", monospace';
        const txt = '[E / CLICK] CLEAN';
        const tw = ctx.measureText(txt).width;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(it.x - tw / 2 - 5, it.y - 22 * s, tw + 10, 14);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1;
        ctx.strokeRect(it.x - tw / 2 - 5, it.y - 22 * s, tw + 10, 14);
        ctx.fillStyle = '#fde047';
        ctx.fillText(txt, it.x - tw / 2, it.y - 22 * s + 10);
        ctx.restore();
      }
    }
  }
}

// ========================================================
// PLAYER CONTROLLER
// ========================================================
player = {
  x: POS.chair.x,
  y: POS.chair.y,
  hasMoved: false,
  radius: 15,
  baseSpeed: 190,
  steamParticles: [],
  maxCordDist: 190,
  toyOuchCooldown: 0,
  toyOuchTimer: 0,
  toyJoltTimer: 0,
  toyOuchShielded: false,
  moveWaypoints: [],
  moveStallTimer: 0,

  setWalkTarget(tx, ty) {
    if (typeof ROOM === 'undefined' || typeof LAYOUT === 'undefined') return;
    if (typeof storeManager !== 'undefined' && storeManager && storeManager.peeTimer > 0) return;
    const s = LAYOUT.s || 1;
    const clampedX = Math.max(ROOM.x + 20, Math.min(ROOM.x + ROOM.w - 20, tx));
    const clampedY = Math.max(ROOM.y + ROOM.wallHeight + 6, Math.min(ROOM.y + ROOM.h - 20, ty));
    const laneY = (typeof NAV !== 'undefined' && NAV.laneY) ? NAV.laneY : clampedY;

    const wps = [];
    const crossesHighZone = (this.y < laneY - 14 * s || clampedY < laneY - 14 * s) &&
      Math.abs(clampedX - this.x) > 45 * s;
    if (crossesHighZone) {
      if (this.y < laneY - 10 * s) wps.push({ x: this.x, y: laneY });
      wps.push({ x: clampedX, y: laneY });
    }
    wps.push({ x: clampedX, y: clampedY });
    this.moveWaypoints = wps;
    this.moveStallTimer = 0;
  },

  update(dt, keys, hazards) {
    if (this.toyOuchCooldown > 0) this.toyOuchCooldown = Math.max(0, this.toyOuchCooldown - dt);
    if (this.toyOuchTimer > 0) this.toyOuchTimer = Math.max(0, this.toyOuchTimer - dt);
    if (this.toyJoltTimer > 0) this.toyJoltTimer = Math.max(0, this.toyJoltTimer - dt);

    if (typeof storeManager !== 'undefined' && storeManager && storeManager.peeTimer > 0) {
      gameState.isSittingAtDesk = false;
      gameState.deskAccuracyMult = 0;
      gameState.deskAccuracyPenaltyPct = 0;
      this.moveWaypoints = [];
      return;
    }
    let dx = 0, dy = 0;
    if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
    if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

    const prevX = this.x;
    const prevY = this.y;
    const slow = hazards.checkSlow(this);
    let isMoving = false;
    let usingTapWalk = false;

    let intendedStep = 0;
    if (dx !== 0 || dy !== 0) {
      this.moveWaypoints = [];
      this.moveStallTimer = 0;
      this.hasMoved = true;
      isMoving = true;
      const len = Math.hypot(dx, dy);
      intendedStep = (this.baseSpeed * slow) * dt;
      this.x += (dx / len) * intendedStep;
      this.y += (dy / len) * intendedStep;
    } else if (this.moveWaypoints && this.moveWaypoints.length > 0) {
      usingTapWalk = true;
      const wp = this.moveWaypoints[0];
      const wdx = wp.x - this.x;
      const wdy = wp.y - this.y;
      const dist = Math.hypot(wdx, wdy);
      intendedStep = (this.baseSpeed * slow) * dt;
      if (dist <= Math.max(5, intendedStep)) {
        this.x = wp.x;
        this.y = wp.y;
        this.moveWaypoints.shift();
        this.moveStallTimer = 0;
      } else {
        this.hasMoved = true;
        isMoving = true;
        this.x += (wdx / dist) * intendedStep;
        this.y += (wdy / dist) * intendedStep;
      }
    }

    if (isMoving && slow < 1.0 && this.toyOuchCooldown <= 0) {
      this.toyOuchCooldown = 1.4;
      this.toyOuchTimer = 0.85;
      this.toyJoltTimer = 0.22;
      if (typeof sfx !== 'undefined' && typeof sfx.legoStep === 'function') sfx.legoStep();
      if (typeof innerGame !== 'undefined' && innerGame) {
        innerGame.screenShake = Math.max(innerGame.screenShake, 0.45);
      }
      const shielded = typeof storeManager !== 'undefined' && storeManager && storeManager.sanityShieldTimer > 0;
      this.toyOuchShielded = !!shielded;
      if (!shielded && typeof gameState !== 'undefined' && !gameState.isGameOver) {
        gameState.sanity = Math.max(0, gameState.sanity - 1);
        if (gameState.sanity <= 0) {
          gameState.triggerGameOver('Stepped on too many Legos! Sanity reached 0%.');
        }
      }
    }

    this.x = Math.max(ROOM.x + 20, Math.min(ROOM.x + ROOM.w - 20, this.x));
    this.y = Math.max(ROOM.y + ROOM.wallHeight - 15, Math.min(ROOM.y + ROOM.h - 20, this.y));

    resolveSolidBoxCollision(this, POS.desk);
    resolveSolidBoxCollision(this, POS.bed);
    if (window.storeManager && window.storeManager.droppedBoxes.length > 0) {
      const s = (typeof LAYOUT !== 'undefined') ? LAYOUT.s : 1;
      const bw = 24 * s, bh = 18 * s;
      for (const box of window.storeManager.droppedBoxes) {
        resolveSolidBoxCollision(this, { x: box.x - bw / 2, y: box.y - bh / 2, w: bw, h: bh });
      }
    }

    if (usingTapWalk && isMoving && intendedStep > 0) {
      if (Math.hypot(this.x - prevX, this.y - prevY) < intendedStep * 0.25) {
        this.moveStallTimer += dt;
        if (this.moveStallTimer >= 0.25) {
          this.moveWaypoints = [];
          this.moveStallTimer = 0;
        }
      } else {
        this.moveStallTimer = 0;
      }
    }

    const distToChair = Math.hypot(this.x - POS.chair.x, this.y - POS.chair.y);
    const wirelessExpanded = peripherals.isWirelessDeskZoneActive();
    if (wirelessExpanded) {
      const zone = peripherals.getWirelessDeskZone();
      const inWireless = this.x >= zone.x && this.x <= zone.x + zone.w &&
        this.y >= zone.y && this.y <= zone.y + zone.h;
      gameState.isSittingAtDesk = inWireless;
      gameState.deskAccuracyPenaltyPct = 0;
      gameState.deskAccuracyMult = inWireless ? 1.0 : 0;
    } else {
      const r1 = POS.chair.r * 0.54; // Red: 100% speed (0% penalty)
      const r2 = POS.chair.r * 0.84; // Yellow: -15% penalty
      const r3 = POS.chair.r * 1.14; // Blue: -30% penalty
      const r4 = POS.chair.r * 1.42; // Green: -45% penalty
      if (distToChair <= r1) {
        gameState.isSittingAtDesk = true;
        gameState.deskAccuracyPenaltyPct = 0;
        gameState.deskAccuracyMult = 1.0;
      } else if (distToChair <= r2) {
        gameState.isSittingAtDesk = true;
        gameState.deskAccuracyPenaltyPct = 15;
        gameState.deskAccuracyMult = 0.85;
      } else if (distToChair <= r3) {
        gameState.isSittingAtDesk = true;
        gameState.deskAccuracyPenaltyPct = 30;
        gameState.deskAccuracyMult = 0.70;
      } else if (distToChair <= r4) {
        gameState.isSittingAtDesk = true;
        gameState.deskAccuracyPenaltyPct = 45;
        gameState.deskAccuracyMult = 0.55;
      } else {
        gameState.isSittingAtDesk = false;
        gameState.deskAccuracyPenaltyPct = 0;
        gameState.deskAccuracyMult = 0;
      }
    }

    if (peripherals.holdingGamepad && peripherals.gamepadPlugged && !peripherals.spareControllerActive &&
        window.storeManager && window.storeManager.wiredControllerEquipped &&
        !peripherals.wiredControllerSnapped && !peripherals.isWirelessControllerEquipped()) {
      if (peripherals.getGamepadCord().stretch > 1) {
        peripherals.recordWiredPull();
      }
    }

    if (gameState.isGameOver || gameState.sanity <= 0) {
      if (Math.random() < 0.65) {
        this.steamParticles.push({
          x: this.x + (Math.random() - 0.5) * 14,
          y: this.y - this.radius + 2,
          vx: (Math.random() - 0.5) * 16,
          vy: -30 - Math.random() * 25,
          r: 3 + Math.random() * 2.5,
          alpha: 0.85
        });
      }
    }

    // Heat sweat droplets when room temp is high
    if (typeof temperatureState !== 'undefined' && temperatureState.current > 32.0 && !gameState.isGameOver) {
      if (Math.random() < (temperatureState.current > 38 ? 0.40 : 0.18)) {
        this.steamParticles.push({
          x: this.x + (Math.random() - 0.5) * 14,
          y: this.y - this.radius + 2,
          vx: (Math.random() - 0.5) * 14,
          vy: 15 + Math.random() * 20,
          r: 1.8 + Math.random() * 0.8,
          alpha: 0.9,
          isSweat: true
        });
      }
    }

    for (let i = this.steamParticles.length - 1; i >= 0; i--) {
      const p = this.steamParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 7;
      p.alpha -= dt * 0.9;
      if (p.alpha <= 0) this.steamParticles.splice(i, 1);
    }
  },

  draw(ctx) {
    ctx.save();

    if (this.moveWaypoints && this.moveWaypoints.length > 0 && !gameState.isGameOver) {
      const goal = this.moveWaypoints[this.moveWaypoints.length - 1];
      const pulse = 0.45 + 0.35 * Math.sin(performance.now() * 0.012);
      ctx.save();
      ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(goal.x, goal.y, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 1. Soft contact shadow on floor
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 6, this.radius + 2, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Gamer Shoulders / Torso facing UP towards desk
    const hoodieColor = (gameState.sanity <= 0) ? '#991b1b' : (gameState.isSittingAtDesk ? '#0284c7' : '#475569');
    ctx.fillStyle = hoodieColor;
    ctx.beginPath();
    ctx.ellipse(this.x, this.y + 6, this.radius + 2, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Gamer Head
    const headColor = (gameState.sanity <= 0) ? '#f43f5e' : (gameState.isSittingAtDesk ? '#38bdf8' : '#818cf8');
    ctx.fillStyle = headColor;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius - 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // 4. Gaming Headset (Over-ear with Microphone facing UP)
    // Left & Right ear cushions
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(this.x - this.radius - 4, this.y - 6, 5, 11);
    ctx.fillRect(this.x + this.radius - 1, this.y - 6, 5, 11);

    // Earcup outer dark rims
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(this.x - this.radius - 5, this.y - 5, 2, 9);
    ctx.fillRect(this.x + this.radius + 3, this.y - 5, 2, 9);

    // Headband across crown of head
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(this.x, this.y + 1, this.radius - 2, Math.PI, 0, false);
    ctx.stroke();

    // Microphone boom curving UP towards mouth
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(this.x - this.radius - 2, this.y - 1);
    ctx.quadraticCurveTo(this.x - this.radius - 5, this.y - 11, this.x - 5, this.y - 10);
    ctx.stroke();

    // Mic foam tip (cyan glowing tip)
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(this.x - 6, this.y - 11, 3, 3);

    // Phone held to ear while GF call is active
    if (typeof gf !== 'undefined' && gf && gf.isPlayerOnCall) {
      const s = LAYOUT.s;
      const handColor = gameState.sanity <= 0 ? '#fca5a5' : '#fed7aa';
      ctx.save();
      ctx.translate(this.x + this.radius + 3 * s, this.y - 2 * s);
      ctx.rotate(-0.22);
      // Hand gripping mobile against right ear
      ctx.fillStyle = handColor;
      ctx.beginPath();
      ctx.arc(0.5 * s, 2 * s, 3.2 * s, 0, Math.PI * 2);
      ctx.fill();
      // Mobile phone body
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-3 * s, -7 * s, 6 * s, 13 * s);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1;
      ctx.strokeRect(-3 * s, -7 * s, 6 * s, 13 * s);
      // Glowing call screen
      const callPulse = 0.55 + 0.45 * Math.sin(performance.now() * 0.015);
      ctx.fillStyle = `rgba(52, 211, 153, ${callPulse})`;
      ctx.fillRect(-1.8 * s, -5.2 * s, 3.6 * s, 9.2 * s);
      // Sound/voice ripples coming from phone at ear
      ctx.strokeStyle = `rgba(244, 114, 182, ${0.45 + 0.45 * callPulse})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(3.5 * s, -2 * s, 4 * s, -0.7, 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(4.5 * s, -2 * s, 6.8 * s, -0.65, 0.65);
      ctx.stroke();
      ctx.restore();
    }

    if (peripherals.holdingGamepad) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.scale(LAYOUT.s, LAYOUT.s);
      const gX = 0;
      const gY = -14;

      const handColor = gameState.sanity <= 0 ? '#fca5a5' : '#fed7aa';
      ctx.fillStyle = handColor;
      ctx.beginPath();
      ctx.arc(gX - 10, gY + 3, 3.2, 0, Math.PI * 2);
      ctx.arc(gX + 10, gY + 3, 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gX - 9, gY - 4, 18, 8);

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(gX - 8, gY + 2, 4.5, 0, Math.PI * 2);
      ctx.arc(gX + 8, gY + 2, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#334155';
      ctx.fillRect(gX - 7, gY - 5, 14, 2);

      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(gX - 6, gY - 2, 3, 3);

      ctx.fillStyle = '#ef4444';
      ctx.fillRect(gX + 3, gY - 2, 2.5, 2.5);
      ctx.fillStyle = '#10b981';
      ctx.fillRect(gX + 6, gY - 1, 2.5, 2.5);

      ctx.fillStyle = peripherals.gamepadPlugged ? '#38bdf8' : '#ef4444';
      ctx.fillRect(gX - 2, gY - 3, 4, 1.5);

      if (peripherals.isWirelessControllerEquipped()) {
        ctx.fillStyle = '#10b981';
        ctx.font = 'bold 8px "VT323", monospace';
        ctx.fillText('WIRELESS', -20, 26);
      } else if (!peripherals.gamepadPlugged) {
        ctx.fillStyle = '#ef4444';
        ctx.font = 'bold 8px "VT323", monospace';
        ctx.fillText('UNPLUGGED', -24, 26);
      }
      ctx.restore();
    }

    // 5. Steam puffs or Heat sweat drops
    for (let p of this.steamParticles) {
      ctx.fillStyle = p.isSweat ? `rgba(125, 211, 252, ${p.alpha * 0.95})` : `rgba(241, 245, 249, ${p.alpha * 0.75})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Floating "OW!" popup when stepping on Legos/toys
    if (this.toyOuchTimer > 0) {
      const alpha = Math.min(1, this.toyOuchTimer / 0.35);
      const lift = (0.85 - this.toyOuchTimer) * 26;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = 'bold 11px "VT323", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      const label = this.toyOuchShielded ? 'OW! 🧱' : 'OW! -1 🧠';
      ctx.fillText(label, this.x + 1, this.y - this.radius - 10 - lift);
      ctx.fillStyle = this.toyOuchShielded ? '#fde047' : '#f87171';
      ctx.fillText(label, this.x, this.y - this.radius - 11 - lift);
      ctx.restore();
    }

    ctx.restore();
  }
};
