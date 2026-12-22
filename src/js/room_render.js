// ========================================================
// 2D ROOM ARCHITECTURE, FURNITURE & LIGHTING
// ========================================================

const MONITOR_FALL_MS = 480;
let monitorFlipStamp = 0;

function drawWiredControllerIcon(ctx, x, y, size, wired = true) {
  const scale = size / 32;
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(7, 10);
  ctx.quadraticCurveTo(10, 6, 16, 7);
  ctx.quadraticCurveTo(22, 6, 25, 10);
  ctx.lineTo(28, 21);
  ctx.quadraticCurveTo(27, 25, 23, 23);
  ctx.lineTo(20, 19);
  ctx.lineTo(12, 19);
  ctx.lineTo(9, 23);
  ctx.quadraticCurveTo(5, 25, 4, 21);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.arc(10, 13.5, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(8.8, 12.7, 2.4, 1.2, 0.4);
  ctx.roundRect(9.4, 12.1, 1.2, 2.4, 0.4);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(21, 12.8, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(23.5, 15.3, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(18.5, 15.3, 1.1, 0, Math.PI * 2);
  ctx.fill();

  if (wired) {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(16, 19);
    ctx.bezierCurveTo(16, 23, 13, 23, 13, 26);
    ctx.lineTo(13, 29);
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(11.5, 28, 3, 2, 0.5);
    ctx.fill();
  }
  ctx.restore();
}

// The main monitor tips forward on its stand and comes to rest face-down across the keyboard
// and mouse, so the room is shown its plain back shell once the panel lies flat.
function getFallenMonitorRestRect() {
  const mm = POS.monitorMain;
  const mat = POS.mousepad;
  const cx = (POS.keyboard.x + POS.mouse.x + POS.mouse.w) / 2;
  const h = Math.min(mm.h * 0.6, mat.h * 1.15);
  return { x: cx - mm.w / 2, y: mat.y + (mat.h - h) / 2, w: mm.w, h };
}

function stepMonitorFlip(now) {
  const dt = monitorFlipStamp ? Math.min(80, now - monitorFlipStamp) : 0;
  monitorFlipStamp = now;
  const rate = (dt / MONITOR_FALL_MS) * (monitorState.isFallen ? 1 : -1);
  monitorState.flip = Math.max(0, Math.min(1, monitorState.flip + rate));
}

// Projected panel quad: foreshortens to nothing at the halfway point of the topple, then the
// back shell grows out onto the desk. `face` tells the renderer which side the room is seeing.
function getMainMonitorRect() {
  const mm = POS.monitorMain;
  if (monitorState.flip <= 0) return { x: mm.x, y: mm.y, w: mm.w, h: mm.h, face: 'front' };

  const angle = Math.pow(monitorState.flip, 0.8) * Math.PI;
  const frontH = Math.max(0, Math.cos(angle)) * mm.h;
  const rest = getFallenMonitorRestRect();
  const backH = Math.max(0, -Math.cos(angle)) * rest.h;

  return frontH >= backH
    ? { x: mm.x, y: mm.y + mm.h - frontH, w: mm.w, h: frontH, face: 'front' }
    : { x: rest.x, y: rest.y, w: rest.w, h: backH, face: 'back' };
}

function drawMonitorBackShell(ctx, r) {
  const dS = LAYOUT.dS;
  ctx.save();

  // Stand neck and foot now stick up in the air
  ctx.fillStyle = '#29344a';
  ctx.fillRect(r.x + r.w / 2 - 6 * dS, r.y - 13 * dS, 12 * dS, 14 * dS);
  ctx.fillStyle = '#1b2434';
  ctx.fillRect(r.x + r.w / 2 - 22 * dS, r.y - 17 * dS, 44 * dS, 4 * dS);

  // Webcam knocked down with the panel, still clipped to the far bezel
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(r.x + 10 * dS, r.y - 8 * dS, 16 * dS, 6 * dS, 1.5 * dS);
  ctx.fill();
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(r.x + 22 * dS, r.y - 5 * dS, 1.3 * dS, 0, Math.PI * 2);
  ctx.fill();

  // Shell shadow spread over the mat
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.roundRect(r.x - 2 * dS, r.y + 3 * dS, r.w + 4 * dS, r.h + 3 * dS, 3 * dS);
  ctx.fill();

  ctx.fillStyle = '#1a2230';
  ctx.beginPath();
  ctx.roundRect(r.x, r.y, r.w, r.h, 3 * dS);
  ctx.fill();
  ctx.strokeStyle = '#3b4658';
  ctx.lineWidth = Math.max(1, dS);
  ctx.stroke();

  // Vent louvres across the outboard thirds
  ctx.strokeStyle = 'rgba(6, 10, 18, 0.85)';
  ctx.lineWidth = Math.max(0.7, dS * 0.55);
  for (let i = 0; i < 4; i++) {
    const inset = (5 + i * 3) * dS;
    ctx.beginPath();
    ctx.moveTo(r.x + inset, r.y + 4 * dS);
    ctx.lineTo(r.x + inset, r.y + r.h - 4 * dS);
    ctx.moveTo(r.x + r.w - inset, r.y + 4 * dS);
    ctx.lineTo(r.x + r.w - inset, r.y + r.h - 4 * dS);
    ctx.stroke();
  }

  // VESA boss with the four stand bolts
  const bossW = Math.min(26 * dS, r.w * 0.4);
  const bossH = Math.min(15 * dS, r.h * 0.55);
  const bossX = r.x + r.w / 2 - bossW / 2;
  const bossY = r.y + r.h / 2 - bossH / 2;
  ctx.fillStyle = '#141b27';
  ctx.beginPath();
  ctx.roundRect(bossX, bossY, bossW, bossH, 2 * dS);
  ctx.fill();
  ctx.strokeStyle = '#2e3a4d';
  ctx.lineWidth = Math.max(0.8, dS * 0.8);
  ctx.stroke();
  ctx.fillStyle = '#0a0f18';
  for (const bx of [bossX + 4 * dS, bossX + bossW - 4 * dS]) {
    for (const by of [bossY + 3.5 * dS, bossY + bossH - 3.5 * dS]) {
      ctx.beginPath();
      ctx.arc(bx, by, 1.4 * dS, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// One cloud as a single union path (flat base + stacked lobes) so it reads as a silhouette
// instead of a pile of circles. Fill it twice for the moonlit top rim.
function cloudUnionPath(ctx, x, y, s) {
  const lobes = [[0, 0, 11], [12, -7, 14], [28, -9, 12], [42, -2, 10], [52, 3, 8]];
  ctx.beginPath();
  for (const [dx, dy, r] of lobes) {
    ctx.moveTo(x + (dx + r) * s, y + dy * s);
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
  }
  ctx.rect(x, y - 2 * s, 52 * s, 9 * s);
}

function draw2DRoom(ctx, now) {
  stepMonitorFlip(now);

  // 0. STREAMER UI BACKDROP (RIGHT OF BEDROOM - NO ROOM HERE)
  const roomRightEdge = ROOM.x + ROOM.w;
  ctx.fillStyle = '#06080e';
  ctx.fillRect(roomRightEdge, 0, canvas.width - roomRightEdge, canvas.height);

  // Vertical right room wall divider
  ctx.fillStyle = '#0b0f19';
  ctx.fillRect(roomRightEdge, ROOM.y, 6, ROOM.h);
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(roomRightEdge, ROOM.y);
  ctx.lineTo(roomRightEdge, ROOM.y + ROOM.h);
  ctx.stroke();

  // A. BACK WALL & BASEBOARD
  const th = (typeof getActiveRoomTheme === 'function') ? getActiveRoomTheme() : null;
  ctx.fillStyle = th ? th.wall : '#181e2b';
  ctx.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.wallHeight);

  // RGB LED Ceiling Strip along top of wall
  const ledHue = (now * 0.08) % 360;
  const ledGrad = ctx.createLinearGradient(ROOM.x, ROOM.y, ROOM.x + ROOM.w, ROOM.y);
  ledGrad.addColorStop(0, `hsla(${ledHue}, 85%, 65%, 0.7)`);
  ledGrad.addColorStop(0.5, `hsla(${(ledHue + 120) % 360}, 85%, 65%, 0.7)`);
  ledGrad.addColorStop(1, `hsla(${(ledHue + 240) % 360}, 85%, 65%, 0.7)`);
  ctx.fillStyle = ledGrad;
  ctx.fillRect(ROOM.x, ROOM.y, ROOM.w, 3.5);

  ctx.fillStyle = th ? th.trimTop : '#0f131a';
  ctx.fillRect(ROOM.x, ROOM.y + ROOM.wallHeight - 10, ROOM.w, 10);
  ctx.fillStyle = th ? th.trim : '#2d1b14';
  ctx.fillRect(ROOM.x, ROOM.y + ROOM.wallHeight - 7, ROOM.w, 5);

  // B. WOOD FLOORING
  const floorY = ROOM.y + ROOM.wallHeight;
  const floorH = ROOM.h - ROOM.wallHeight;
  ctx.fillStyle = th ? th.floor : '#2c1e19';
  ctx.fillRect(ROOM.x, floorY, ROOM.w, floorH);

  // Left room wall vertical baseboard trim
  ctx.fillStyle = th ? th.trim : '#2d1b14';
  ctx.fillRect(ROOM.x, floorY, 5, floorH);

  // Left room wall shadow cast onto floor/bed
  const leftShadow = ctx.createLinearGradient(ROOM.x, 0, ROOM.x + 24, 0);
  leftShadow.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
  leftShadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = leftShadow;
  ctx.fillRect(ROOM.x, floorY, 24, floorH);

  // Floor plank lines
  ctx.strokeStyle = `rgba(0, 0, 0, ${th ? th.plankAlpha : 0.22})`;
  ctx.lineWidth = 1;
  for (let y = floorY + 34; y < ROOM.y + ROOM.h; y += 34) {
    ctx.beginPath(); ctx.moveTo(ROOM.x + 5, y); ctx.lineTo(ROOM.x + ROOM.w, y); ctx.stroke();
  }

  // ----------------------------------------------------
  // ROOM DETAILS: RUGS & FLOOR ACCESSORIES (MAKES ROOM FULLER)
  // ----------------------------------------------------

  // 1. Large Cyber Gaming Area Rug under Desk & Chair
  const rugX = POS.desk.x - 22;
  const rugY = floorY + 18;
  const rugW = Math.min(POS.desk.w + 44, ROOM.x + ROOM.w - rugX - 6);
  const rugH = 155;
  ctx.save();
  ctx.fillStyle = th ? th.rug : '#141d2b';
  ctx.fillRect(rugX, rugY, rugW, rugH);

  // Cyber geometric rug border & accents
  ctx.strokeStyle = th ? th.accent : '#0284c7';
  ctx.lineWidth = 2;
  ctx.strokeRect(rugX + 4, rugY + 4, rugW - 8, rugH - 8);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  // Corner notches
  ctx.moveTo(rugX + 16, rugY + 4); ctx.lineTo(rugX + 4, rugY + 16);
  ctx.moveTo(rugX + rugW - 16, rugY + 4); ctx.lineTo(rugX + rugW - 4, rugY + 16);
  ctx.moveTo(rugX + 16, rugY + rugH - 4); ctx.lineTo(rugX + 4, rugY + rugH - 16);
  ctx.moveTo(rugX + rugW - 16, rugY + rugH - 4); ctx.lineTo(rugX + rugW - 4, rugY + rugH - 16);
  // Center grid
  for (let gx = rugX + 30; gx < rugX + rugW - 20; gx += 45) {
    ctx.moveTo(gx, rugY + 12); ctx.lineTo(gx, rugY + rugH - 12);
  }
  ctx.stroke();
  ctx.restore();

  // 2. Cozy Bedside Runner Rug with Slippers
  const bRugX = POS.bed.x + POS.bed.w + 6;
  const bRugY = POS.bed.y + 20;
  const bRugW = 34;
  const bRugH = 170;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(bRugX + 2, bRugY + 4, bRugW, bRugH);

  // Striped woven bedside mat
  const bRugGrad = ctx.createLinearGradient(bRugX, 0, bRugX + bRugW, 0);
  bRugGrad.addColorStop(0, th ? th.bedBlanket : '#4338ca');
  bRugGrad.addColorStop(0.5, th ? th.bedHem : '#6366f1');
  bRugGrad.addColorStop(1, th ? th.bedThrow : '#3730a3');
  ctx.fillStyle = bRugGrad;
  ctx.fillRect(bRugX, bRugY, bRugW, bRugH);

  // Woven fringe at top and bottom
  ctx.fillStyle = '#e0e7ff';
  for (let fx = bRugX + 2; fx < bRugX + bRugW; fx += 4) {
    ctx.fillRect(fx, bRugY - 3, 2, 3);
    ctx.fillRect(fx, bRugY + bRugH, 2, 3);
  }

  // Pair of cozy house slippers on bedside rug
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.ellipse(bRugX + 11, bRugY + 80, 5.5, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(bRugX + 23, bRugY + 80, 5.5, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe4e6';
  ctx.beginPath();
  ctx.arc(bRugX + 11, bRugY + 76, 4, 0, Math.PI * 2);
  ctx.arc(bRugX + 23, bRugY + 76, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Entrance Door Mat at the below wall (no door panel, indicates room entrance)
  if (POS.doorMat) {
    const dm = POS.doorMat;
    const roomBot = ROOM.y + ROOM.h;
    ctx.save();
    // Bottom wall baseboard strip
    ctx.fillStyle = '#1b110d';
    ctx.fillRect(ROOM.x, roomBot - 4, ROOM.w, 4);

    // Metallic threshold strip directly under the entrance mat at the wall edge
    ctx.fillStyle = '#64748b';
    ctx.fillRect(dm.x - 4, roomBot - 4, dm.w + 8, 4);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(dm.x - 4, roomBot - 4, dm.w + 8, 1.2);

    // Mat drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(dm.x + 2, dm.y + 2, dm.w, dm.h);

    // Coir doormat body + dark rubber trim
    ctx.fillStyle = '#3f2718';
    ctx.fillRect(dm.x, dm.y, dm.w, dm.h);
    ctx.fillStyle = '#a16207';
    ctx.fillRect(dm.x + 3, dm.y + 3, dm.w - 6, dm.h - 6);

    // Woven fiber lines inside doormat
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.35)';
    ctx.lineWidth = 1;
    for (let my = dm.y + 6; my < dm.y + dm.h - 4; my += 3.5) {
      ctx.beginPath();
      ctx.moveTo(dm.x + 5, my);
      ctx.lineTo(dm.x + dm.w - 5, my);
      ctx.stroke();
    }

    // Subtle dark-brown border frame inside trim + inward chevron
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(dm.x + 3, dm.y + 3, dm.w - 6, dm.h - 6);
    const mCx = dm.x + dm.w / 2;
    const mCy = dm.y + dm.h / 2;
    ctx.strokeStyle = 'rgba(254, 243, 199, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(mCx - 7, mCy + 3);
    ctx.lineTo(mCx, mCy - 3);
    ctx.lineTo(mCx + 7, mCy + 3);
    ctx.stroke();
    ctx.restore();
  }

  // ----------------------------------------------------
  // STORM WATER POURING & PUDDLE (FROM OPEN WINDOW TOWARDS MULTIPLUG)
  // "when it rains, it moves more but doesnt cover the monitor, but the water keeps pouring in."
  // "water starts pouring on the floor slowly and gets near the multiplug on the left side of the table"
  // ----------------------------------------------------
  const hasWater = (typeof weatherState !== 'undefined') &&
    (weatherState.rainPuddleProgress > 0 || (weatherState.isPuddleSpreading && windowState.openProgress > 0.3));

  if (hasWater) {
    const prog = weatherState.rainPuddleProgress || 0.05;
    const winBaseX = POS.window.x + POS.window.w * 0.74;
    const sillBottomY = POS.window.y + POS.window.h;
    const floorSplashY = floorY + 8;
    const targetX = POS.surgeOutlet.x + POS.surgeOutlet.w / 2;
    const targetY = POS.surgeOutlet.y + POS.surgeOutlet.h / 2;

    const currentPudX = winBaseX + (targetX - winBaseX) * prog;
    const currentPudY = floorSplashY + (targetY - floorSplashY) * prog;

    ctx.save();

    // 1. Torrential cascading water pouring down the back wall from open window sill
    if (weatherState.isPuddleSpreading && windowState.openProgress > 0.3) {
      // Cascading water stream body
      const streamW = 12;
      const streamGrad = ctx.createLinearGradient(winBaseX - streamW / 2, sillBottomY, winBaseX + streamW / 2, floorSplashY);
      streamGrad.addColorStop(0, 'rgba(186, 230, 253, 0.75)');
      streamGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.65)');
      streamGrad.addColorStop(1, 'rgba(14, 116, 144, 0.85)');

      ctx.fillStyle = streamGrad;
      ctx.beginPath();
      ctx.moveTo(winBaseX - streamW / 2, sillBottomY);
      // Sinusoidal cascading flow along wall
      for (let y = sillBottomY; y <= floorSplashY; y += 8) {
        const flowWiggle = Math.sin(now * 0.02 + y * 0.15) * 2.2;
        ctx.lineTo(winBaseX - streamW / 2 + flowWiggle, y);
      }
      for (let y = floorSplashY; y >= sillBottomY; y -= 8) {
        const flowWiggle = Math.sin(now * 0.02 + y * 0.15 + 1.2) * 2.2;
        ctx.lineTo(winBaseX + streamW / 2 + flowWiggle, y);
      }
      ctx.closePath();
      ctx.fill();

      // Shimmer highlight streaks inside waterfall
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(winBaseX - 2, sillBottomY);
      ctx.lineTo(winBaseX - 2 + Math.sin(now * 0.03) * 2, floorSplashY);
      ctx.stroke();

      // Water overflowing sill lip
      ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
      ctx.fillRect(winBaseX - 10, sillBottomY - 2, 20, 3.5);

      // Violent popping splash particles hitting the floor at stream base
      ctx.fillStyle = '#e0f2fe';
      for (let sp = 0; sp < 7; sp++) {
        const spAngle = (sp / 7) * Math.PI + Math.sin(now * 0.025 + sp) * 0.4;
        const spDist = 6 + (Math.sin(now * 0.03 + sp * 2) + 1) * 6;
        const spx = winBaseX + Math.cos(spAngle) * spDist;
        const spy = floorSplashY - Math.sin(spAngle) * (spDist * 0.7);
        ctx.beginPath();
        ctx.arc(spx, spy, 1.2 + (sp % 2) * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Expanding water puddle spreading across floor towards multiplug
    const pudLen = Math.hypot(currentPudX - winBaseX, currentPudY - floorSplashY);
    const pudAngle = Math.atan2(currentPudY - floorSplashY, currentPudX - winBaseX);

    ctx.save();
    ctx.translate(winBaseX, floorSplashY);
    ctx.rotate(pudAngle);

    // Deep water puddle core with radial falloff
    const rx = Math.max(18, pudLen / 2 + 12);
    const ry = Math.max(8, 9 + prog * 13);
    const pudGrad = ctx.createRadialGradient(pudLen * 0.5, 0, 3, pudLen * 0.5, 0, rx);
    pudGrad.addColorStop(0, 'rgba(56, 189, 248, 0.68)');
    pudGrad.addColorStop(0.65, 'rgba(14, 116, 144, 0.48)');
    pudGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
    ctx.fillStyle = pudGrad;

    ctx.beginPath();
    ctx.ellipse(pudLen / 2, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Concentric ripple rings radiating outward
    const rip = (now * 0.0022) % 1.0;
    ctx.strokeStyle = `rgba(224, 242, 254, ${0.55 * (1.0 - rip)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(pudLen / 2, 0, rx * rip, ry * rip, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Specular puddle surface reflection gleam
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.ellipse(pudLen * 0.35, -ry * 0.25, rx * 0.35, ry * 0.25, -0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();

    // 3. Proximity Prompt when player is near puddle to wipe it dry!
    if (player && !gameState.isGameOver) {
      const segDx = currentPudX - winBaseX;
      const segDy = currentPudY - floorSplashY;
      const segLenSq = segDx * segDx + segDy * segDy;
      const pt = segLenSq > 0.001
        ? Math.max(0, Math.min(1, ((player.x - winBaseX) * segDx + (player.y - floorSplashY) * segDy) / segLenSq))
        : 0;
      const nearPudX = winBaseX + segDx * pt;
      const nearPudY = floorSplashY + segDy * pt;
      const distToPud = Math.hypot(player.x - nearPudX, player.y - nearPudY);
      if (distToPud < 95 * LAYOUT.s && (window.clickHintCount || 0) < 3) {
        ctx.save();
        const pPrompt = '[CLICK] WIPE PUDDLE WITH TOWEL';
        ctx.font = 'bold 8.5px "VT323", monospace';
        const pW = ctx.measureText(pPrompt).width;
        const prX = (winBaseX + currentPudX) * 0.5 - pW / 2;
        const prY = (floorSplashY + currentPudY) * 0.5 - 14;

        ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
        ctx.fillRect(prX - 4, prY - 9, pW + 8, 14);
        ctx.strokeStyle = th ? th.accent : '#38bdf8';
        ctx.lineWidth = 1;
        ctx.strokeRect(prX - 4, prY - 9, pW + 8, 14);

        ctx.fillStyle = '#7dd3fc';
        ctx.fillText(pPrompt, prX, prY + 2);
        ctx.restore();
      }
    }
  }

  // ----------------------------------------------------
  // WALL DETAILS: SHELVES, PLAQUES & POSTERS
  // ----------------------------------------------------

  // 4. Floating Shelf above Bed with Books & Figurines
  const shX = POS.bed.x + 12;
  const shY = ROOM.y + Math.max(58, Math.round(ROOM.wallHeight * 0.25));
  const shW = 108;
  const shH = 6;
  ctx.save();
  // Shelf brackets & plank
  ctx.fillStyle = '#1e1b18';
  ctx.fillRect(shX + 14, shY + shH, 4, 8);
  ctx.fillRect(shX + shW - 18, shY + shH, 4, 8);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(shX, shY, shW, shH);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(shX, shY, shW, 1.5);

  // Stack of manga/books with colorful spines
  const books = [
    { w: 5, h: 18, c: '#3b82f6' }, { w: 6, h: 20, c: '#ef4444' },
    { w: 5, h: 17, c: '#10b981' }, { w: 5, h: 19, c: '#f59e0b' },
    { w: 6, h: 21, c: '#a855f7' }
  ];
  let curBx = shX + 8;
  books.forEach(bk => {
    ctx.fillStyle = bk.c;
    ctx.fillRect(curBx, shY - bk.h, bk.w, bk.h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
    ctx.fillRect(curBx + 1, shY - bk.h + 2, bk.w - 2, 2);
    curBx += bk.w + 1;
  });

  // Mini retro arcade machine figurine on shelf
  const arcX = shX + 54;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(arcX, shY - 18, 12, 18);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(arcX + 2, shY - 14, 8, 6); // screen
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(arcX + 3, shY - 6, 2, 2); // joystick
  ctx.fillStyle = '#eab308';
  ctx.fillRect(arcX + 7, shY - 5, 2, 2); // button

  // Mini potted cactus on shelf
  const potX = shX + 82;
  ctx.fillStyle = '#ea580c'; // terracotta pot
  ctx.fillRect(potX, shY - 7, 10, 7);
  ctx.fillStyle = '#16a34a'; // cactus
  ctx.fillRect(potX + 2, shY - 17, 6, 10);
  ctx.fillRect(potX, shY - 14, 2, 4);
  ctx.fillRect(potX + 8, shY - 13, 2, 4);
  ctx.restore();

  // 5. Framed Streamer 100K Award Plaque (YouTube Silver Play Button)
  const plqX = POS.bed.x + 16;
  const plqY = shY + 34;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(plqX + 2, plqY + 2, 42, 34);

  ctx.fillStyle = '#94a3b8'; // Silver metal frame
  ctx.fillRect(plqX, plqY, 42, 34);
  ctx.fillStyle = '#090d16'; // Velvet backing
  ctx.fillRect(plqX + 2, plqY + 2, 38, 30);

  // Silver play button triangle
  ctx.fillStyle = '#f1f5f9';
  ctx.beginPath();
  ctx.moveTo(plqX + 16, plqY + 10);
  ctx.lineTo(plqX + 28, plqY + 17);
  ctx.lineTo(plqX + 16, plqY + 24);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 5.5px "VT323", monospace';
  ctx.fillText('100K SUBS', plqX + 6, plqY + 29);
  ctx.restore();

  // 6. Framed Speedrun Game Poster ("NEON DASH 2026") - Neatly positioned above bed next to plaque
  const pstX = POS.bed.x + 70;
  const pstY = shY + 28;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(pstX + 2, pstY + 2, 36, 52);

  ctx.fillStyle = '#020617'; // Frame
  ctx.fillRect(pstX, pstY, 36, 52);
  ctx.fillStyle = '#1e1b4b'; // Cyber dark purple poster canvas
  ctx.fillRect(pstX + 2, pstY + 2, 32, 48);

  // Neon wireframe grid & glowing runner ball
  ctx.strokeStyle = '#ec4899';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(pstX + 4, pstY + 36); ctx.lineTo(pstX + 32, pstY + 36);
  ctx.moveTo(pstX + 4, pstY + 44); ctx.lineTo(pstX + 32, pstY + 44);
  ctx.moveTo(pstX + 10, pstY + 28); ctx.lineTo(pstX + 6, pstY + 48);
  ctx.moveTo(pstX + 26, pstY + 28); ctx.lineTo(pstX + 30, pstY + 48);
  ctx.stroke();

  ctx.fillStyle = '#38bdf8';
  ctx.beginPath(); ctx.arc(pstX + 18, pstY + 22, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.font = 'bold 5px "VT323", monospace';
  ctx.fillText('NEON', pstX + 7, pstY + 10);
  ctx.fillText('DASH', pstX + 14, pstY + 16);
  ctx.restore();

  // 7. Small Wall Shelf near Window with Golden Speedrun Trophy
  const tShX = POS.window.x + POS.window.w + 12;
  const tShY = POS.window.y + 18;
  ctx.save();
  ctx.fillStyle = '#451a03';
  ctx.fillRect(tShX, tShY, 56, 5);

  // Golden Speedrun Trophy
  const trX = tShX + 26;
  ctx.fillStyle = '#1e293b'; // Trophy base
  ctx.fillRect(trX - 5, tShY - 4, 10, 4);
  ctx.fillStyle = '#f59e0b'; // Gold cup
  ctx.beginPath();
  ctx.arc(trX, tShY - 12, 5, 0, Math.PI);
  ctx.lineTo(trX, tShY - 4);
  ctx.fill();
  ctx.fillRect(trX - 4, tShY - 14, 8, 3);
  // Trophy star
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(trX - 1, tShY - 11, 2, 2);
  ctx.restore();

  // ----------------------------------------------------
  // C. WINDOW (30% BIGGER: 169x104, DUAL CURTAINS & OPENABLE RIGHT HALF IN WIND)
  // ----------------------------------------------------
  const win = POS.window;
  const halfW = Math.round(win.w / 2);
  const openProg = (typeof windowState !== 'undefined') ? windowState.openProgress : 0;
  ctx.save();

  // Outer Wall Shadow & Molding
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(win.x - 7, win.y - 7, win.w + 14, win.h + 14);
  ctx.fillStyle = '#334155';
  ctx.fillRect(win.x - 5, win.y - 5, win.w + 10, win.h + 10);

  // Bottom Window Sill Lip
  ctx.fillStyle = '#475569';
  ctx.fillRect(win.x - 9, win.y + win.h, win.w + 18, 7);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(win.x - 8, win.y + win.h, win.w + 16, 2);

  // Night Sky & City Backdrop (Clipped to Window Interior)
  ctx.save();
  ctx.beginPath();
  ctx.rect(win.x, win.y, win.w, win.h);
  ctx.clip();

  const skyGrad = ctx.createLinearGradient(win.x, win.y, win.x, win.y + win.h);
  skyGrad.addColorStop(0, '#040713');
  skyGrad.addColorStop(1, '#1e1b4b');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(win.x, win.y, win.w, win.h);

  // Twinkling Night Stars
  const stars = [
    { x: 18, y: 16 }, { x: 42, y: 32 }, { x: 74, y: 14 },
    { x: 96, y: 28 }, { x: 126, y: 18 }, { x: 152, y: 24 }
  ];
  stars.forEach((st, idx) => {
    const twinkle = Math.sin(now * 0.003 + idx * 1.3) > 0.15;
    ctx.fillStyle = twinkle ? '#ffffff' : 'rgba(255, 255, 255, 0.4)';
    ctx.fillRect(win.x + st.x, win.y + st.y, 1.5, 1.5);
  });

  // Crescent Moon in Upper Left Sky
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.arc(win.x + 36, win.y + 26, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#060a1d';
  ctx.beginPath();
  ctx.arc(win.x + 39, win.y + 24, 8, 0, Math.PI * 2);
  ctx.fill();

  // ----------------------------------------------------
  // HEAVY STORM CLOUDS GATHERING behind the buildings (before thunder / rain)
  // "if thunder comes, the sky first gets clouded, then thunder roars..."
  // "if rain comes, the sky first gets clouded then it starts raining..."
  // ----------------------------------------------------
  const cloudCover = (typeof weatherState !== 'undefined') ? (weatherState.cloudCover || 0.0) : 0.0;

  if (cloudCover > 0.02) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(win.x + 1, win.y + 1, win.w - 2, win.h - 2);
    ctx.clip();

    // The whole sky darkens as the bank piles up.
    const haze = ctx.createLinearGradient(win.x, win.y, win.x, win.y + win.h * 0.7);
    haze.addColorStop(0, `rgba(15, 23, 42, ${0.62 * cloudCover})`);
    haze.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = haze;
    ctx.fillRect(win.x, win.y, win.w, win.h * 0.7);

    // Individual silhouettes slide in from both edges and swell to full size over the lead-in.
    for (let c = 0; c < 5; c++) {
      const span = win.w + 96;
      const cloudX = win.x - 52 + ((c * 53 + now * (0.008 + c * 0.0016)) % span);
      const cloudY = win.y + 14 + (c % 3) * 10;
      const scale = (0.42 + 0.58 * cloudCover) * (0.78 + (c % 4) * 0.11);

      cloudUnionPath(ctx, cloudX, cloudY - 2.4 * scale, scale);
      ctx.fillStyle = `rgba(100, 116, 139, ${0.30 * cloudCover})`;
      ctx.fill();

      cloudUnionPath(ctx, cloudX, cloudY, scale);
      ctx.fillStyle = `rgba(11, 17, 30, ${0.95 * cloudCover})`;
      ctx.fill();
    }
    ctx.restore();
  }

  // Cartoon thunder strikes behind the skyscrapers (ONLY when lightning flashes on thunder roar)
  const isThunderFlash = (typeof weatherState !== 'undefined') && (weatherState.lightningFlash > 0.05);

  if (isThunderFlash) {
    ctx.save();
    // Distant sky glow / purple-cyan flash illuminating behind the buildings
    const flashBright = weatherState.lightningFlash;
    ctx.fillStyle = `rgba(168, 85, 247, ${flashBright * 0.45})`;
    ctx.fillRect(win.x, win.y, win.w, win.h);
    ctx.fillStyle = `rgba(56, 189, 248, ${flashBright * 0.35})`;
    ctx.fillRect(win.x, win.y, win.w, win.h * 0.72);

    // Distinct Jagged Cartoon Lightning Bolt striking behind the skyscrapers
    const thTime = now * 0.001;
    const boltSeed = Math.floor(thTime * 2.5);
    const boltGaps = [win.x + 22, win.x + 88, win.x + 138];
    const bX0 = boltGaps[Math.abs(boltSeed) % boltGaps.length];
    const bY0 = win.y + 6;
    const dir = (boltSeed % 2 === 0) ? 1 : -1;

    const z1 = { x: bX0 + dir * 10, y: bY0 + 14 };
    const z2 = { x: z1.x - dir * 14, y: z1.y + 16 };
    const z3 = { x: z2.x + dir * 12, y: z2.y + 18 };
    const z4 = { x: z3.x - dir * 8, y: z3.y + 18 };

    // Glowing outer aura
    ctx.lineJoin = 'miter';
    ctx.lineCap = 'round';
    ctx.strokeStyle = th ? th.accent : '#38bdf8';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(bX0, bY0);
    ctx.lineTo(z1.x, z1.y);
    ctx.lineTo(z2.x, z2.y);
    ctx.lineTo(z3.x, z3.y);
    ctx.lineTo(z4.x, z4.y);
    ctx.stroke();

    // Branch fork splitting off
    ctx.beginPath();
    ctx.moveTo(z2.x, z2.y);
    ctx.lineTo(z2.x + dir * 14, z2.y + 12);
    ctx.lineTo(z2.x + dir * 20, z2.y + 22);
    ctx.stroke();

    // Brilliant white core
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(bX0, bY0);
    ctx.lineTo(z1.x, z1.y);
    ctx.lineTo(z2.x, z2.y);
    ctx.lineTo(z3.x, z3.y);
    ctx.lineTo(z4.x, z4.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(z2.x, z2.y);
    ctx.lineTo(z2.x + dir * 14, z2.y + 12);
    ctx.lineTo(z2.x + dir * 20, z2.y + 22);
    ctx.stroke();
    ctx.restore();
  }

  // Skyline Buildings (169px wide window) - DRAWN IN FRONT OF DISTANT CLOUDS & THUNDERS!
  const buildings = [
    { x: 0, w: 32, h: 64 },
    { x: 34, w: 38, h: 88 },
    { x: 74, w: 30, h: 56 },
    { x: 106, w: 34, h: 76 },
    { x: 142, w: 27, h: 92 }
  ];
  buildings.forEach(b => {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(win.x + b.x, win.y + win.h - b.h, b.w, b.h);
    ctx.fillStyle = '#fde047';
    for (let r = 0; r < 4; r++) {
      const winRowY = win.y + win.h - b.h + 8 + r * 15;
      if (winRowY < win.y + win.h - 4) {
        ctx.fillRect(win.x + b.x + 6, winRowY, 2.5, 3);
        ctx.fillRect(win.x + b.x + 16, winRowY, 2.5, 3);
      }
    }
  });

  // Delivery Drone hovering OUTSIDE in the night sky (behind window glass!)
  if (typeof window.storeManager !== 'undefined' && window.storeManager) {
    window.storeManager.drawDroneOutside(ctx, now);
  }

  // Cool Night Air Breeze (Streamers blowing inward through open right gap)
  if (openProg > 0.05) {
    ctx.save();
    ctx.strokeStyle = `rgba(186, 230, 253, ${0.15 + openProg * 0.28})`;
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 3; i++) {
      const bY = win.y + 24 + i * 26 + Math.sin(now * 0.0035 + i) * 7;
      const bX1 = win.x + halfW + 10;
      const bX2 = win.x + win.w + 14 + Math.sin(now * 0.0045 + i) * 8;
      ctx.beginPath();
      ctx.moveTo(bX1, bY);
      ctx.quadraticCurveTo((bX1 + bX2) / 2, bY - 8, bX2, bY + 12);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ----------------------------------------------------
  // REALISTIC RAIN & WINDOW GLASS CONDENSATION SYSTEM
  // "it should not rain from the start."
  // "if rain comes, the sky first gets clouded then it starts raining and starts pouring inside slowly and within 10 sec the multiplug gets shorted."
  // "if the widnow is closed, then there should be droplets dripping on the window to make it look realish."
  // "if right widnow is open and rain pours, the right side should not show rain dripping animation on glass."
  // ----------------------------------------------------
  const isRaining = (typeof weatherState !== 'undefined') && weatherState.isRaining;

  if (isRaining) {
    ctx.save();
    const dropCount = 42;
    const sinA = 0.40; // Wind slant
    const cosA = 0.9165;

    // 1. Cartoon Slanted Raindrops falling outside in the city night
    for (let r = 0; r < dropCount; r++) {
      const speed = 320 + (r % 7) * 45;
      const dropProgress = ((now * 0.001 * speed + r * 37) % 320);
      const rx = win.x - 20 + ((r * 19) % (win.w + 50)) + dropProgress * sinA * 0.6;
      const ry = win.y - 20 + dropProgress * cosA;

      if (rx >= win.x - 10 && rx <= win.x + win.w + 10 && ry >= win.y && ry <= win.y + win.h) {
        const len = 14 + (r % 5) * 3.5;
        const thick = 2.0 + (r % 3) * 0.7;

        const xTail = rx - sinA * len;
        const yTail = ry - cosA * len;

        const dropGrad = ctx.createLinearGradient(xTail, yTail, rx, ry);
        dropGrad.addColorStop(0, 'rgba(186, 230, 253, 0.05)');
        dropGrad.addColorStop(0.6, 'rgba(125, 211, 252, 0.78)');
        dropGrad.addColorStop(1, 'rgba(224, 242, 254, 0.95)');

        ctx.strokeStyle = dropGrad;
        ctx.lineWidth = thick;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(xTail, yTail);
        ctx.lineTo(rx, ry);
        ctx.stroke();

        // Bright white highlight at tip
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(rx, ry, thick * 0.65, 0, Math.PI * 2);
        ctx.fill();

        // Cartoon bounce splash when droplet hits bottom window sill
        if (ry >= win.y + win.h - 10) {
          const splashPhase = (now * 0.016 + r * 1.3) % 1.0;
          if (splashPhase < 0.45) {
            const sRad = splashPhase * 8.0;
            ctx.strokeStyle = 'rgba(186, 230, 253, 0.88)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(rx, win.y + win.h - 3, sRad, Math.PI, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = '#bae6fd';
            ctx.beginPath();
            ctx.arc(rx - sRad - 1, win.y + win.h - 3 - sRad * 0.6, 1.2, 0, Math.PI * 2);
            ctx.arc(rx + sRad + 1, win.y + win.h - 3 - sRad * 0.6, 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    // 2. Realistic Water Droplets Trickling Down Window Glass:
    // - When window is CLOSED: droplets drip down both left and right panes!
    // - When right window is OPEN: right side has NO glass, so droplets on glass are SKIPPED on right!
    // - Only left glass pane continues showing droplets dripping on glass!
    const glassTrackOffsets = [14, 30, 48, 66, 94, 112, 130, 150];
    const isRightOpen = (openProg > 0.15);

    for (let t = 0; t < glassTrackOffsets.length; t++) {
      const trickleX = win.x + glassTrackOffsets[t];

      // "if right widnow is open and rain pours, the right side should not show rain dripping animation on glass."
      if (isRightOpen && trickleX >= win.x + halfW - 4) {
        continue; // Skip right side because glass has slid away!
      }

      const trackSpeed = 26 + (t % 4) * 11;
      const trackCycle = (win.h - 14);
      const trickleProgress = ((now * 0.00065 * trackSpeed + t * 43) % trackCycle);
      const trickleY = win.y + 7 + trickleProgress;
      const meander = Math.sin(trickleY * 0.14 + t * 2.3) * 2.2;

      // Faint wet slide trail on the glass
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(trickleX, Math.max(win.y + 4, trickleY - 18));
      ctx.quadraticCurveTo(trickleX + meander * 0.5, trickleY - 9, trickleX + meander, trickleY);
      ctx.stroke();

      // Teardrop water bead at head of trickle
      ctx.fillStyle = 'rgba(224, 242, 254, 0.88)';
      ctx.beginPath();
      ctx.arc(trickleX + meander, trickleY, 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Specular white highlight dot on bead
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(trickleX + meander - 0.7, trickleY - 0.7, 0.85, 0, Math.PI * 2);
      ctx.fill();

      // Stationary micro condensation beads scattered on glass
      const microY = win.y + 12 + ((t * 29) % (win.h - 24));
      ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
      ctx.beginPath();
      ctx.arc(trickleX + 4, microY, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.fillRect(trickleX + 3.6, microY - 0.4, 0.7, 0.7);
    }

    // 3. When Right Window is Open: Angled rain pouring inward through open gap into bedroom
    if (isRightOpen) {
      for (let br = 0; br < 10; br++) {
        const bx = win.x + halfW + 10 + (br * 14 + (now * 0.11) % 55) % (win.w - halfW - 12);
        const by = win.y + 10 + ((now * 0.24 + br * 33) % (win.h - 18));
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.78)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(bx - 14, by - 16);
        ctx.lineTo(bx + 5, by + 8);
        ctx.stroke();
      }
    }

    ctx.restore();
  }
  ctx.restore(); // end sky clip

  // Fixed Left Sash (Left half of window)
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ctx.strokeRect(win.x, win.y, halfW, win.h);
  ctx.beginPath();
  ctx.moveTo(win.x, win.y + win.h / 2);
  ctx.lineTo(win.x + halfW, win.y + win.h / 2);
  ctx.stroke();

  // Left Glass Reflection Sheen
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.beginPath();
  ctx.moveTo(win.x + 6, win.y + 4);
  ctx.lineTo(win.x + 36, win.y + 4);
  ctx.lineTo(win.x + 12, win.y + win.h - 6);
  ctx.lineTo(win.x + 4, win.y + win.h - 6);
  ctx.fill();

  // Sliding Right Sash (Slides left behind fixed pane when opened)
  const maxSlide = halfW - 6;
  const currentSlide = maxSlide * openProg;
  const sashX = win.x + halfW - currentSlide;
  const sashW = halfW;

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.strokeRect(sashX, win.y, sashW, win.h);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.fillRect(sashX + 2, win.y + 2, sashW - 4, win.h - 4);

  // Right sash horizontal muntin & sliding handle
  ctx.beginPath();
  ctx.moveTo(sashX, win.y + win.h / 2);
  ctx.lineTo(sashX + sashW, win.y + win.h / 2);
  ctx.stroke();
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(sashX + 4, win.y + win.h / 2 - 7, 3, 14);

  // Outer Window Frame Border
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.strokeRect(win.x, win.y, win.w, win.h);

  // Moonlight Cast on Floor (Intensifies and expands when window is open)
  const moonIntensity = 0.07 + openProg * 0.09;
  const moonGrad = ctx.createLinearGradient(win.x, floorY, win.x + 160, floorY + 130);
  moonGrad.addColorStop(0, `rgba(147, 197, 253, ${moonIntensity})`);
  moonGrad.addColorStop(1, 'rgba(147, 197, 253, 0)');
  ctx.fillStyle = moonGrad;
  ctx.beginPath();
  ctx.moveTo(win.x, floorY);
  ctx.lineTo(win.x + win.w, floorY);
  ctx.lineTo(win.x + win.w + 70 + openProg * 25, floorY + 125);
  ctx.lineTo(win.x + 25, floorY + 125);
  ctx.fill();

  // Brass Curtain Rod & Rings Overhead
  const rodX1 = win.x - 24;
  const rodX2 = win.x + win.w + 24;
  const rodY = win.y - 8;
  ctx.fillStyle = '#ca8a04';
  ctx.fillRect(rodX1, rodY, rodX2 - rodX1, 3.5);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(rodX1, rodY, rodX2 - rodX1, 1);

  // Brass Finials
  ctx.fillStyle = '#eab308';
  ctx.beginPath(); ctx.arc(rodX1 - 2, rodY + 2, 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(rodX2 + 2, rodY + 2, 4.5, 0, Math.PI * 2); ctx.fill();

  // Curtain Rings
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.2;
  for (let rx = win.x - 20; rx <= win.x + 14; rx += 7) {
    ctx.strokeRect(rx, rodY - 1, 4, 5);
  }
  for (let rx = win.x + win.w - 14; rx <= win.x + win.w + 20; rx += 7) {
    ctx.strokeRect(rx, rodY - 1, 4, 5);
  }

  // Left Curtain (Draped on left end with stylish folds & cinch tie-back)
  ctx.save();
  const leftCurtainGrad = ctx.createLinearGradient(win.x - 22, 0, win.x + 16, 0);
  leftCurtainGrad.addColorStop(0, th ? th.curtain : '#1e293b');
  leftCurtainGrad.addColorStop(0.5, th ? th.curtainMid : '#334155');
  leftCurtainGrad.addColorStop(1, th ? th.curtainDark : '#0f172a');
  ctx.fillStyle = leftCurtainGrad;

  ctx.beginPath();
  ctx.moveTo(win.x - 22, win.y - 5);
  ctx.lineTo(win.x + 14, win.y - 5);
  ctx.quadraticCurveTo(win.x + 6, win.y + win.h * 0.58, win.x + 2, win.y + win.h * 0.58);
  ctx.lineTo(win.x + 12, win.y + win.h + 26);
  ctx.lineTo(win.x - 22, win.y + win.h + 26);
  ctx.closePath();
  ctx.fill();

  // Left Curtain Vertical Drapes & Hem Shading
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.6)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(win.x - 12, win.y - 5);
  ctx.quadraticCurveTo(win.x - 10, win.y + win.h * 0.58, win.x - 6, win.y + win.h + 26);
  ctx.moveTo(win.x - 3, win.y - 5);
  ctx.quadraticCurveTo(win.x + 2, win.y + win.h * 0.58, win.x + 3, win.y + win.h + 26);
  ctx.stroke();

  // Left Curtain Gold Cinch Tie-Back
  ctx.fillStyle = '#d97706';
  ctx.fillRect(win.x - 22, win.y + win.h * 0.58 - 3, 26, 6);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(win.x - 22, win.y + win.h * 0.58 - 1, 26, 2);
  ctx.restore();

  // (Note: Right curtain is drawn in drawRightCurtain() after monitors so it physically blows over the screens!)

  // Player Proximity Interaction Prompt (Click right half to Open/Close)
  const winRightX = win.x + win.w * 0.75;
  const sillY = floorY + 25;
  const playerNearWindow = player && !gameState.isSittingAtDesk && Math.hypot(player.x - winRightX, player.y - sillY) < 85 * LAYOUT.s;

  if (playerNearWindow && !gameState.isGameOver && (window.clickHintCount || 0) < 3) {
    const promptText = (typeof windowState !== 'undefined' && windowState.isRightHalfOpen) ? '[CLICK] CLOSE WINDOW' : '[CLICK] OPEN WINDOW';
    ctx.save();
    ctx.font = 'bold 9px "VT323", monospace';
    const tW = ctx.measureText(promptText).width;
    const badgeX = winRightX - tW / 2 - 8;
    const badgeY = win.y + win.h - 18;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(badgeX, badgeY, tW + 16, 18);
    ctx.strokeStyle = th ? th.accent : '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(badgeX, badgeY, tW + 16, 18);

    ctx.fillStyle = '#38bdf8';
    ctx.fillText(promptText, badgeX + 8, badgeY + 12);
    ctx.restore();
  }

  ctx.restore();

  // ----------------------------------------------------
  // AC UNIT ON WALL WITH FLOATING RIBBONS
  // ----------------------------------------------------
  const ac = POS.ac;
  const isAcRunning = (typeof powerState !== 'undefined') && powerState.acOn && powerState.pcOn;
  ctx.save();
  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(ac.x + 3, ac.y + 3, ac.w, ac.h);

  // Modern sleek white/slate AC casing
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(ac.x, ac.y, ac.w, ac.h);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.strokeRect(ac.x, ac.y, ac.w, ac.h);

  // Air intake top vents
  ctx.fillStyle = '#94a3b8';
  for (let vx = ac.x + 8; vx < ac.x + ac.w - 8; vx += 5) {
    ctx.fillRect(vx, ac.y + 3, 2.5, 4);
  }

  // Silver accent trim line
  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(ac.x, ac.y + ac.h - 6, ac.w, 1.5);

  // AC Digital Status Display (Enlarged display screen and bold font for clear visibility)
  const dispW = 34, dispH = 15;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(ac.x + ac.w - dispW - 6, ac.y + 6, dispW, dispH);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 1;
  ctx.strokeRect(ac.x + ac.w - dispW - 6, ac.y + 6, dispW, dispH);

  if (isAcRunning) {
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px "VT323", monospace';
    const modeStr = (typeof powerState !== 'undefined' && powerState.acMode) ? `${powerState.acMode}°` : '25°';
    ctx.fillText(`❄${modeStr}`, ac.x + ac.w - dispW - 3, ac.y + 17);
  } else {
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 11px "VT323", monospace';
    ctx.fillText('---', ac.x + ac.w - dispW + 5, ac.y + 17);
  }

  // AC Lower Air Louver
  ctx.fillStyle = isAcRunning ? '#64748b' : '#94a3b8';
  ctx.fillRect(ac.x + 4, ac.y + ac.h - 4, ac.w - 8, isAcRunning ? 4 : 2.5);

  // 3 Little Ribbons attached to vent:
  // When AC is ON: ribbons flutter and stream horizontally into the room!
  // When AC is OFF: ribbons hang limp straight down!
  const ribbonXOffsets = [18, 44, 70];
  const ribbonColors = ['#38bdf8', '#a7f3d0', '#fbcfe8'];

  ribbonXOffsets.forEach((rxOffset, rIdx) => {
    const rx = ac.x + rxOffset;
    const ry = ac.y + ac.h;
    ctx.strokeStyle = ribbonColors[rIdx];
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(rx, ry);

    if (isAcRunning) {
      // Floating / fluttering ribbons rippling in cold air current
      const ribLen = 22;
      for (let step = 1; step <= 5; step++) {
        const frac = step / 5;
        const wave = Math.sin(now * 0.009 + frac * 4.2 + rIdx * 1.5) * (4 * frac);
        const wave2 = Math.cos(now * 0.006 + frac * 2.8 + rIdx) * (2 * frac);
        const curX = rx - frac * 16 + wave;
        const curY = ry + frac * ribLen + wave2;
        ctx.lineTo(curX, curY);
      }
    } else {
      // Limp vertical droop when AC is off
      ctx.lineTo(rx, ry + 12);
    }
    ctx.stroke();
  });

  // Cool AC mist particles when running
  if (isAcRunning) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.4)';
    for (let m = 0; m < 3; m++) {
      const mistX = ac.x + 8 + ((now * 0.03 + m * 22) % (ac.w - 16));
      const mistY = ac.y + ac.h + 8 + ((now * 0.04 + m * 15) % 35);
      ctx.beginPath();
      ctx.arc(mistX, mistY, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // ----------------------------------------------------
  // DIGITAL WALL TEMPERATURE GAUGE (THERMOSTAT)
  // ----------------------------------------------------
  const tg = POS.tempGauge;
  const tempVal = (typeof temperatureState !== 'undefined') ? temperatureState.current : 24.0;
  ctx.save();
  // Deep wall cast shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(tg.x + 2, tg.y + 2, tg.w, tg.h);

  // Modern digital thermostat bezel with cyan accent
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(tg.x, tg.y, tg.w, tg.h);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(tg.x, tg.y, tg.w, tg.h);

  // LCD Backlit Screen (Enlarged screen)
  ctx.fillStyle = '#030712';
  ctx.fillRect(tg.x + 3, tg.y + 3, tg.w - 6, tg.h - 6);

  // Temperature Text & Color Coding
  // <= 22°C = Cyan, 23-32°C = Green, 33-37°C = Orange, >=38°C = Flashing Red
  let tempCol = '#4ade80';
  let isFlashing = false;
  if (tempVal <= 22.0) {
    tempCol = '#38bdf8';
  } else if (tempVal > 38.0) {
    isFlashing = Math.sin(now * 0.01) > 0;
    tempCol = isFlashing ? '#ef4444' : '#fca5a5';
  } else if (tempVal > 32.0) {
    tempCol = '#fb923c';
  }

  // Large, easy-to-read digital readout
  ctx.fillStyle = tempCol;
  ctx.font = 'bold 13px "VT323", monospace';
  ctx.fillText(`${tempVal.toFixed(1)}°`, tg.x + 5, tg.y + 16);

  ctx.font = 'bold 8px "VT323", monospace';
  ctx.fillStyle = (tempVal > 38.0) ? '#f87171' : (tempVal > 32.0 ? '#f59e0b' : '#38bdf8');
  const tempLabel = (tempVal > 38.0) ? 'HOT!' : (tempVal > 32.0 ? 'WARM' : (tempVal <= 22 ? 'COOL' : 'NORM'));
  ctx.fillText(tempLabel, tg.x + 5, tg.y + 26);
  ctx.restore();

  // ----------------------------------------------------
  // WALL ROOM LIGHT FIXTURE & LIGHT SWITCH
  // ----------------------------------------------------
  const rLt = POS.roomLight;
  const isLightOn = (typeof powerState !== 'undefined') && powerState.lightOn && powerState.pcOn;
  ctx.save();
  // Sconce base
  ctx.fillStyle = '#334155';
  ctx.fillRect(rLt.x + 6, rLt.y, 12, rLt.h);

  // Halogen / LED lamp shade
  ctx.fillStyle = isLightOn ? '#fef08a' : '#64748b';
  ctx.beginPath();
  ctx.moveTo(rLt.x, rLt.y + rLt.h);
  ctx.lineTo(rLt.x + rLt.w, rLt.y + rLt.h);
  ctx.lineTo(rLt.x + rLt.w - 4, rLt.y + 4);
  ctx.lineTo(rLt.x + 4, rLt.y + 4);
  ctx.closePath();
  ctx.fill();

  // Visibly shining glow when ON
  if (isLightOn) {
    const flareGrad = ctx.createRadialGradient(rLt.x + rLt.w / 2, rLt.y + rLt.h, 2, rLt.x + rLt.w / 2, rLt.y + rLt.h + 20, 55);
    flareGrad.addColorStop(0, 'rgba(254, 240, 138, 0.45)');
    flareGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = flareGrad;
    ctx.beginPath();
    ctx.arc(rLt.x + rLt.w / 2, rLt.y + rLt.h + 10, 50, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Wall Light Switch down below
  const lSw = POS.lightSwitch;
  ctx.save();
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(lSw.x + 1, lSw.y + 1, lSw.w, lSw.h);
  ctx.fillStyle = '#e2e8f0'; // white switch plate
  ctx.fillRect(lSw.x, lSw.y, lSw.w, lSw.h);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.strokeRect(lSw.x, lSw.y, lSw.w, lSw.h);

  // Rocker switch lever
  ctx.fillStyle = isLightOn ? '#0284c7' : '#475569';
  if (isLightOn) {
    ctx.fillRect(lSw.x + 3, lSw.y + 3, lSw.w - 6, 6); // toggled up
  } else {
    ctx.fillRect(lSw.x + 3, lSw.y + lSw.h - 9, lSw.w - 6, 6); // toggled down
  }
  ctx.restore();

  // ----------------------------------------------------
  // D. BED BATTLESTATION
  // ----------------------------------------------------
  const b = POS.bed;
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(b.x + 8, b.y + 12, b.w, b.h);

  // Bed wooden frame & headboard
  ctx.fillStyle = '#3e1d13';
  ctx.fillRect(b.x - 3, b.y - 12, b.w + 6, 14);

  // Textured mattress & fitted sheet
  ctx.fillStyle = th ? th.bed : '#312e81';
  ctx.fillRect(b.x, b.y, b.w, b.h);

  // Cozy Duvet Blanket with fold
  ctx.fillStyle = th ? th.bedBlanket : '#4338ca';
  ctx.fillRect(b.x, b.y + 55, b.w, b.h - 55);

  // Duvet turned-over hem
  ctx.fillStyle = th ? th.bedHem : '#6366f1';
  ctx.fillRect(b.x, b.y + 55, b.w, 10);

  // Rumpled throw blanket on bed edge
  ctx.fillStyle = th ? th.bedThrow : '#4f46e5';
  ctx.beginPath();
  ctx.moveTo(b.x + 15, b.y + 90);
  ctx.quadraticCurveTo(b.x + 40, b.y + 80, b.x + 65, b.y + 95);
  ctx.quadraticCurveTo(b.x + 90, b.y + 110, b.x + b.w, b.y + 105);
  ctx.lineTo(b.x + b.w, b.y + b.h - 10);
  ctx.lineTo(b.x + 20, b.y + b.h - 10);
  ctx.closePath();
  ctx.fill();

  // Dual comfortable bed pillows
  const pw = 48, ph = 32;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.fillRect(b.x + 10, b.y + 12, pw, ph);
  ctx.fillRect(b.x + b.w - pw - 10, b.y + 12, pw, ph);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(b.x + 8, b.y + 10, pw, ph);
  ctx.fillRect(b.x + b.w - pw - 12, b.y + 10, pw, ph);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1;
  ctx.strokeRect(b.x + 8, b.y + 10, pw, ph);
  ctx.strokeRect(b.x + b.w - pw - 12, b.y + 10, pw, ph);
  ctx.restore();

  // Cat's Couch / Bed near the bottom of the player's bed
  if (POS.catCouch) {
    const cc = POS.catCouch;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(cc.x + cc.w / 2 + 2, cc.y + cc.h / 2 + 3, cc.w / 2, cc.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer plush bolster
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(cc.x + cc.w / 2, cc.y + cc.h / 2, cc.w / 2, cc.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = th ? th.accent : '#38bdf8';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Soft cozy cushion interior
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.ellipse(cc.x + cc.w / 2, cc.y + cc.h / 2, cc.w / 2 - 5, cc.h / 2 - 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.ellipse(cc.x + cc.w / 2 - 2, cc.y + cc.h / 2 - 2, cc.w / 2 - 8, cc.h / 2 - 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ----------------------------------------------------
  // E. SOLID GAMER DESK & BATTLESTATION ACCESSORIES
  // ----------------------------------------------------
  const dk = POS.desk;
  const monView = getMainMonitorRect();
  ctx.save();

  // Smoothly track room light fade (0.14 when dark/off -> 1.0 when room light + PC power are ON)
  const targetLightLevel = (typeof powerState !== 'undefined' && powerState.lightOn && powerState.pcOn) ? 1.0 : 0.14;
  if (typeof window._roomLightFade !== 'number') window._roomLightFade = targetLightLevel;
  const lightFadeDt = Math.max(0.001, Math.min(0.05, (now - (window._lastLightFadeNow || now)) / 1000));
  window._lastLightFadeNow = now;
  window._roomLightFade += (targetLightLevel - window._roomLightFade) * Math.min(1, 9.0 * lightFadeDt);
  const shadowAmt = window._roomLightFade;

  // Desk Floor Cast Shadow (shifts down-left away from upper-right room light & fades with light)
  const deskShiftX = -11 * shadowAmt;
  const deskDropY = 8 + 14 * shadowAmt;
  const deskFrontY = dk.y + dk.h;

  // Left-side desk cast shadow onto floor/rug
  if (shadowAmt > 0.05) {
    const sideW = Math.abs(deskShiftX) + 6 * shadowAmt;
    const leftShGrad = ctx.createLinearGradient(dk.x, dk.y, dk.x - sideW, dk.y);
    leftShGrad.addColorStop(0, `rgba(0, 0, 0, ${(0.36 * shadowAmt).toFixed(3)})`);
    leftShGrad.addColorStop(0.55, `rgba(0, 0, 0, ${(0.14 * shadowAmt).toFixed(3)})`);
    leftShGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = leftShGrad;
    ctx.beginPath();
    ctx.moveTo(dk.x, dk.y + 10);
    ctx.lineTo(dk.x - sideW, dk.y + 16);
    ctx.lineTo(dk.x - sideW, deskFrontY + deskDropY * 0.55);
    ctx.lineTo(dk.x, deskFrontY);
    ctx.closePath();
    ctx.fill();
  }

  // Front under-desk shadow onto gaming rug (fades softly down and tracks room light)
  const deskFrontGrad = ctx.createLinearGradient(dk.x, deskFrontY - 2, dk.x, deskFrontY + deskDropY);
  deskFrontGrad.addColorStop(0, `rgba(0, 0, 0, ${(0.20 + 0.44 * shadowAmt).toFixed(3)})`);
  deskFrontGrad.addColorStop(0.45, `rgba(0, 0, 0, ${(0.08 + 0.22 * shadowAmt).toFixed(3)})`);
  deskFrontGrad.addColorStop(0.8, `rgba(0, 0, 0, ${(0.02 + 0.07 * shadowAmt).toFixed(3)})`);
  deskFrontGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = deskFrontGrad;
  ctx.beginPath();
  ctx.moveTo(dk.x + deskShiftX * 0.45, deskFrontY - 2);
  ctx.lineTo(dk.x + dk.w, deskFrontY - 2);
  ctx.lineTo(dk.x + dk.w - 3 * shadowAmt, deskFrontY + deskDropY);
  ctx.lineTo(dk.x + deskShiftX * 1.05, deskFrontY + deskDropY);
  ctx.closePath();
  ctx.fill();

  // Desk surface
  ctx.fillStyle = th ? th.desk : '#1e293b';
  ctx.fillRect(dk.x, dk.y, dk.w, dk.h);

  // RGB Front Trim
  const rgbGrad = ctx.createLinearGradient(dk.x, dk.y, dk.x + dk.w, dk.y);
  rgbGrad.addColorStop(0, th ? th.deskTrim0 : '#ec4899');
  rgbGrad.addColorStop(0.5, th ? th.accent : '#06b6d4');
  rgbGrad.addColorStop(1, th ? th.deskTrim1 : '#a855f7');
  ctx.fillStyle = rgbGrad;
  ctx.fillRect(dk.x, dk.y + dk.h - 3, dk.w, 3);

  // Monitor RGB Backlight (continuous vertical gradient fade all around Main Monitor, softer & bright enough at bottom)
  if (typeof storeManager !== 'undefined' && storeManager &&
      typeof storeManager.isMonitorRgbEquipped === 'function' &&
      storeManager.isMonitorRgbEquipped() && powerState.pcOn && !gameState.isGameOver && monView.face === 'front') {
    const mm = POS.monitorMain;
    const hue = (now * 0.04) % 360;
    const hues = [hue, (hue + 110) % 360, (hue + 220) % 360];

    ctx.save();
    ctx.beginPath();
    ctx.rect(ROOM.x, ROOM.y, ROOM.w, dk.y + dk.h - ROOM.y);
    ctx.clip();

    const segW = mm.w / 3;
    const segments = [
      { x: mm.x + 2, w: segW, h: hues[0] },
      { x: mm.x + segW, w: segW, h: hues[1] },
      { x: mm.x + segW * 2, w: segW - 2, h: hues[2] }
    ];
    for (const seg of segments) {
      const grad = ctx.createLinearGradient(seg.x, mm.y, seg.x, mm.y + mm.h);
      grad.addColorStop(0, `hsla(${seg.h}, 100%, 62%, 0.58)`);
      grad.addColorStop(0.55, `hsla(${seg.h}, 100%, 62%, 0.48)`);
      grad.addColorStop(1, `hsla(${seg.h}, 100%, 62%, 0.36)`);
      ctx.shadowColor = `hsla(${seg.h}, 100%, 62%, 0.52)`;
      ctx.shadowBlur = 22;
      ctx.fillStyle = grad;
      ctx.fillRect(seg.x, mm.y + 1, seg.w, mm.h - 2);
      ctx.fillRect(seg.x, mm.y + 1, seg.w, mm.h - 2);
    }

    // Subtle soft rim glow peeking right behind all 4 monitor edges (gradual fade toward bottom)
    const rimGrad = ctx.createLinearGradient(mm.x, mm.y, mm.x, mm.y + mm.h);
    rimGrad.addColorStop(0, `hsla(${(hue + 60) % 360}, 100%, 70%, 0.45)`);
    rimGrad.addColorStop(0.6, `hsla(${(hue + 60) % 360}, 100%, 70%, 0.38)`);
    rimGrad.addColorStop(1, `hsla(${(hue + 60) % 360}, 100%, 70%, 0.30)`);
    ctx.shadowBlur = 12;
    ctx.strokeStyle = rimGrad;
    ctx.shadowColor = `hsla(${(hue + 60) % 360}, 100%, 65%, 0.48)`;
    ctx.lineWidth = 3;
    ctx.strokeRect(mm.x - 0.5, mm.y - 0.5, mm.w + 1, mm.h + 1);
    ctx.restore();
  }

  // Monitor Mount Cast Shadows (only directly under each mount base, slanted slightly down-left from room light)
  const shadowStands = [
    { cx: POS.monitorChat.x + POS.monitorChat.w / 2, topY: POS.monitorChat.y + POS.monitorChat.h, baseHalf: 20 }
  ];
  if (monView.face === 'front') {
    shadowStands.push({
      cx: POS.monitorMain.x + POS.monitorMain.w / 2,
      topY: POS.monitorMain.y + POS.monitorMain.h,
      baseHalf: 25
    });
  }
  const rLtPos = POS.roomLight || { x: dk.x + dk.w, y: ROOM.y + 12, w: 24, h: 18 };
  const lampCx = rLtPos.x + rLtPos.w * 0.5;
  const lampCy = rLtPos.y + rLtPos.h * 0.5;

  for (const st of shadowStands) {
    const baseBotY = st.topY + 12;
    const dxL = st.cx - lampCx;
    const dyL = baseBotY - lampCy;
    const lenL = Math.max(1, Math.hypot(dxL, dyL));
    const shiftX = Math.max(-7, Math.min(-3, (dxL / lenL) * 6.5)) * shadowAmt;
    const dropH = 4 + 7 * shadowAmt;

    ctx.save();
    ctx.beginPath();
    ctx.rect(dk.x, baseBotY - 1, dk.w, dk.h);
    ctx.clip();

    const mountGrad = ctx.createLinearGradient(st.cx, baseBotY - 1, st.cx + shiftX * 0.6, baseBotY + dropH);
    mountGrad.addColorStop(0, `rgba(0, 0, 0, ${(0.12 + 0.52 * shadowAmt).toFixed(3)})`);
    mountGrad.addColorStop(0.5, `rgba(0, 0, 0, ${(0.05 + 0.24 * shadowAmt).toFixed(3)})`);
    mountGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.shadowColor = `rgba(0, 0, 0, ${(0.35 * shadowAmt).toFixed(3)})`;
    ctx.shadowBlur = 2.5;
    ctx.fillStyle = mountGrad;
    ctx.beginPath();
    ctx.moveTo(st.cx - st.baseHalf, baseBotY - 1);
    ctx.lineTo(st.cx + st.baseHalf, baseBotY - 1);
    ctx.lineTo(st.cx + st.baseHalf + shiftX * 0.45, baseBotY + dropH);
    ctx.lineTo(st.cx - st.baseHalf + shiftX, baseBotY + dropH);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  // Monitor Stands
  ctx.fillStyle = '#0f172a';
  if (monView.face === 'front') {
    ctx.fillRect(POS.monitorMain.x + POS.monitorMain.w / 2 - 12, POS.monitorMain.y + POS.monitorMain.h, 24, 10);
    ctx.fillRect(POS.monitorMain.x + POS.monitorMain.w / 2 - 25, POS.monitorMain.y + POS.monitorMain.h + 8, 50, 4);
  }

  ctx.fillRect(POS.monitorChat.x + POS.monitorChat.w / 2 - 10, POS.monitorChat.y + POS.monitorChat.h, 20, 10);
  ctx.fillRect(POS.monitorChat.x + POS.monitorChat.w / 2 - 20, POS.monitorChat.y + POS.monitorChat.h + 8, 40, 4);

  const speakerScale = Math.min(LAYOUT.dS, dk.h / 110);
  const speakerBeat = powerState.pcOn && !gameState.isGameOver
    ? Math.pow((1 + Math.sin(now * Math.PI * 2 / 2400)) / 2, 3) : 0;
  const speakers = [
    { x: dk.x + 2 * LAYOUT.dS, y: dk.y + 20 * speakerScale }
  ];
  for (const speaker of speakers) {
    ctx.save();
    ctx.translate(speaker.x, speaker.y);
    ctx.scale(speakerScale, speakerScale);
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, 12, 26);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, 12, 26);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(6, 6, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(245, 158, 11, ${0.25 + speakerBeat * 0.6})`;
    ctx.beginPath(); ctx.arc(6, 17, 4.5 + speakerBeat, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(6, 17, 3.4 + speakerBeat * 0.9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.arc(6, 17, 1.4 + speakerBeat * 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // WIDE GAMING DESK MAT / MOUSEPAD
  const matX = POS.mousepad ? POS.mousepad.x : dk.x + 105;
  const matY = POS.mousepad ? POS.mousepad.y : dk.y + 60;
  const matW = POS.mousepad ? POS.mousepad.w : 175;
  const matH = POS.mousepad ? POS.mousepad.h : 48;
  ctx.fillStyle = '#0b0f19';
  ctx.fillRect(matX, matY, matW, matH);
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 1;
  ctx.strokeRect(matX, matY, matW, matH);

  // RGB KEYBOARD & MOUSE
  const kX = POS.keyboard ? POS.keyboard.x : matX + 8;
  const kY = POS.keyboard ? POS.keyboard.y : matY + 8;
  const kW = POS.keyboard ? POS.keyboard.w : 60;
  const kH = POS.keyboard ? POS.keyboard.h : 22;

  const kbHue = (now * 0.15) % 360;
  ctx.save();
  ctx.translate(kX, kY);
  ctx.scale(kW / 60, kH / 22);
  ctx.fillStyle = '#111827';
  ctx.strokeStyle = peripherals.keyboardPlugged ? `hsl(${kbHue}, 90%, 55%)` : '#334155';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.roundRect(0, 0, 60, 22, 2);
  ctx.fill();
  ctx.stroke();
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 12; c++) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(2.5 + c * 4.6, 2 + r * 4.5, 3.6, 3.3);
      ctx.fillStyle = peripherals.keyboardPlugged ? `hsla(${(kbHue + c * 12) % 360}, 80%, 70%, 0.55)` : '#64748b';
      ctx.fillRect(3 + c * 4.6, 2.5 + r * 4.5, 2.5, 0.65);
    }
  }
  ctx.fillStyle = '#475569';
  for (const [x, width] of [[2.5, 5], [9, 5], [15.5, 27], [44, 5], [50.5, 7]]) {
    ctx.fillRect(x, 16, width, 3.5);
  }
  ctx.restore();

  // Keyboard cord (Connects to designated USB port, or drops tip on desk if unplugged)
  const kbCord = (peripherals.cords && peripherals.cords.keyboard) ? peripherals.cords.keyboard : { port: 0 };
  const kbTarget = kbCord.port !== null ? peripherals.getPortPos(kbCord.port) : { x: kX + kW + 24, y: kY + 14 };
  const kbCtrl = kbCord.port !== null ? { x: kX + kW + 20, y: kY - 10 } : { x: kX + kW + 10, y: kY + 12 };
  ctx.strokeStyle = kbCord.port !== null ? '#020617' : '#ef4444';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(kX + kW / 2, kY);
  ctx.quadraticCurveTo(kbCtrl.x, kbCtrl.y, kbTarget.x, kbTarget.y);
  ctx.stroke();

  // Mouse & Pad area
  const mX = POS.mouse ? POS.mouse.x : kX + kW + 16;
  const mY = POS.mouse ? POS.mouse.y : kY + 4;
  const mW = POS.mouse ? POS.mouse.w : 12;
  const mH = POS.mouse ? POS.mouse.h : 18;
  const padX = mX - mW * 0.3;
  const padY = mY - mH * 0.2;
  const padW = mW * 1.6;
  const padH = mH * 1.4;

  ctx.strokeStyle = peripherals.mousePlugged ? `hsl(${(kbHue + 90) % 360}, 100%, 60%)` : '#334155';
  ctx.lineWidth = Math.max(0.5, LAYOUT.dS * 0.7);
  ctx.strokeRect(padX, padY, padW, padH);
  ctx.fillStyle = '#090d16';
  ctx.fillRect(padX, padY, padW, padH);

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.ellipse(mX + mW / 2, mY + mH / 2, mW / 2, mH / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.stroke();
  ctx.strokeStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(mX + mW / 2, mY);
  ctx.lineTo(mX + mW / 2, mY + mH * 0.45);
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(mX + mW * 0.43, mY + mH * 0.16, mW * 0.14, mH * 0.2);

  // Mouse cord (Connects to designated USB port, or drops tip on desk if unplugged)
  const mCord = (peripherals.cords && peripherals.cords.mouse) ? peripherals.cords.mouse : { port: 1 };
  const mTarget = mCord.port !== null ? peripherals.getPortPos(mCord.port) : { x: mX + 32, y: mY + 16 };
  const mCtrl = mCord.port !== null ? { x: mX + 30, y: mY - 8 } : { x: mX + 20, y: mY + 12 };
  ctx.strokeStyle = mCord.port !== null ? '#020617' : '#ef4444';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(mX + mW / 2, mY);
  ctx.quadraticCurveTo(mCtrl.x, mCtrl.y, mTarget.x, mTarget.y);
  ctx.stroke();

  // MICROPHONE SCISSOR BOOM ARM & POP FILTER
  const micBaseX = dk.x + 28;
  const micBaseY = dk.y + 42;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(micBaseX, micBaseY);
  ctx.lineTo(micBaseX + 16, micBaseY - 24);
  ctx.lineTo(micBaseX + 44, micBaseY - 14);
  ctx.stroke();

  // Shockmount & studio cardioid mic
  const micHeadX = micBaseX + 46;
  const micHeadY = micBaseY - 14;
  ctx.fillStyle = '#475569';
  ctx.fillRect(micHeadX, micHeadY - 3, 11, 7);
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(micHeadX + 5, micHeadY, 5.5, 0, Math.PI * 2); ctx.stroke();

  // Circular nylon pop filter
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(micHeadX + 14, micHeadY, 6, 0, Math.PI * 2); ctx.stroke();

  // WEBCAM ON TOP OF MONITOR 1 / FALLEN MONITOR GRAPHIC
  if (monView.face === 'front') {
    const camX = monView.x + monView.w / 2 - 8;
    const camY = monView.y - 8;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(camX, camY, 16, 8);
    ctx.fillStyle = '#10b981'; // Green LIVE indicator
    ctx.beginPath(); ctx.arc(camX + 12, camY + 4, 1.8, 0, Math.PI * 2); ctx.fill();
    if (monitorState.flip > 0) {
      // Panel is mid-topple: the screen side is still what the room sees
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(monView.x, monView.y, monView.w, monView.h);
    }
  } else {
    // Monitor 1 lies face-down across the keyboard and mouse: only the back shell shows
    ctx.save();
    ctx.globalAlpha = Math.min(1, monView.h / (getFallenMonitorRestRect().h * 0.45));
    drawMonitorBackShell(ctx, monView);
    ctx.restore();

    const mm = POS.monitorMain;
    if (monitorState.flip === 1) {
      const pulse = Math.sin(now * 0.009) > 0;
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = pulse ? '#ef4444' : '#f59e0b';
      ctx.font = 'bold 8.5px "VT323", monospace';
      ctx.fillText('⚠️ MONITOR OVERTURNED!', mm.x + mm.w / 2, mm.y + 12);
      ctx.fillStyle = '#f8fafc';
      ctx.font = '7.5px "VT323", monospace';
      if ((window.clickHintCount || 0) < 3) ctx.fillText('[CLICK] TAP TO RESTORE', mm.x + mm.w / 2, mm.y + 24);
      ctx.restore();
    }
  }

  // AC REMOTE CONTROL ON DESK SURFACE
  // "the ac remote needs no texts saying to turn on or off."
  ctx.save();
  ctx.translate(POS.acRemote.x, POS.acRemote.y);
  ctx.scale(POS.acRemote.w / 13, POS.acRemote.h / 20);
  const rem = { x: 0, y: 0, w: 13, h: 20 };
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.fillRect(rem.x + 1, rem.y + 1, rem.w, rem.h);
  ctx.fillStyle = '#f1f5f9'; // white remote casing
  ctx.fillRect(rem.x, rem.y, rem.w, rem.h);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1;
  ctx.strokeRect(rem.x, rem.y, rem.w, rem.h);

  // Remote LCD screen showing current mode (16°, 20°, 25°, or -- when off)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(rem.x + 1.5, rem.y + 2, rem.w - 3, 6);
  ctx.save();
  ctx.font = 'bold 4.5px "VT323", monospace';
  if (typeof powerState !== 'undefined' && powerState.acOn) {
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`${powerState.acMode}°`, rem.x + 2, rem.y + 6.5);
  } else {
    ctx.fillStyle = '#475569';
    ctx.fillText('--', rem.x + 3.5, rem.y + 6.5);
  }
  ctx.restore();

  // Power & temperature cycle buttons
  ctx.fillStyle = (typeof powerState !== 'undefined' && powerState.acOn) ? '#38bdf8' : '#ef4444'; // power button
  ctx.fillRect(rem.x + 3, rem.y + 9, 3, 3);
  ctx.fillStyle = '#0284c7'; // cycle buttons
  ctx.fillRect(rem.x + 7, rem.y + 9, 3, 3);
  ctx.fillRect(rem.x + 5, rem.y + 14, 3, 3);
  ctx.restore();

  // SMARTPHONE ON THE DESK: her texts blink on the lock screen (hidden while Sister holds it or player holds it on GF call)
  if (!(typeof sister !== 'undefined' && sister && typeof sister.hasPhone === 'function' && sister.hasPhone()) &&
      !(typeof gf !== 'undefined' && gf && gf.isPlayerOnCall)) {
  ctx.save();
  ctx.translate(POS.phone.x, POS.phone.y);
  ctx.scale(POS.phone.w / 16, POS.phone.h / 34);
  const sph = { x: 0, y: 0, w: 16, h: 34 };
  const phoneState = (typeof gf !== 'undefined' && gf) ? gf.phoneState : 'quiet';
  const lit = phoneState !== 'quiet';
  const blink = 0.5 + 0.5 * Math.sin(now * 0.012);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(sph.x + 1, sph.y + 1.5, sph.w, sph.h);
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(sph.x, sph.y, sph.w, sph.h);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.strokeRect(sph.x + 0.5, sph.y + 0.5, sph.w - 1, sph.h - 1);

  const scr = { x: sph.x + 1.5, y: sph.y + 3, w: sph.w - 3, h: sph.h - 7 };
  ctx.fillStyle = lit ? `rgba(30, 41, 59, ${0.6 + 0.4 * blink})` : '#060a12';
  ctx.fillRect(scr.x, scr.y, scr.w, scr.h);

  if (lit) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(scr.x, scr.y, scr.w, scr.h);
    ctx.clip();

    if (phoneState === 'call' || phoneState === 'smash') {
      ctx.fillStyle = `rgba(239, 68, 68, ${0.35 + 0.55 * blink})`;
      ctx.fillRect(scr.x, scr.y, scr.w, scr.h);
      ctx.fillStyle = '#fef2f2';
      ctx.fillRect(scr.x + scr.w * 0.3, scr.y + scr.h * 0.14, scr.w * 0.4, scr.h * 0.1);
      ctx.beginPath();
      ctx.arc(scr.x + scr.w / 2, scr.y + scr.h * 0.5, scr.w * 0.22, 0, Math.PI * 2);
      ctx.fill();
    } else if (phoneState === 'typing') {
      // The seven-dot typing bubble, dots rippling in as she types
      ctx.fillStyle = `rgba(226, 232, 240, ${0.55 + 0.45 * blink})`;
      ctx.fillRect(scr.x + 1, scr.y + scr.h * 0.34, scr.w - 2, scr.h * 0.3);
      for (let d = 0; d < 7; d++) {
        const on = Math.sin(now * 0.011 - d * 0.7) > 0;
        ctx.fillStyle = on ? '#0f172a' : 'rgba(15, 23, 42, 0.25)';
        ctx.beginPath();
        ctx.arc(scr.x + 2.2 + d * ((scr.w - 4.4) / 6), scr.y + scr.h * 0.49, 0.62, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Message waiting: pink banner plus an unread badge, pulsing like a lock-screen alert
      ctx.fillStyle = `rgba(244, 114, 182, ${0.6 + 0.4 * blink})`;
      ctx.fillRect(scr.x + 1, scr.y + scr.h * 0.2, scr.w - 2, scr.h * 0.16);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(scr.x + 1, scr.y + scr.h * 0.44, scr.w - 2, scr.h * 0.26);
      ctx.beginPath();
      ctx.arc(scr.x + scr.w - 2.4, scr.y + scr.h * 0.22, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = phoneState === 'call' || phoneState === 'smash'
      ? `rgba(239, 68, 68, ${0.5 + 0.5 * blink})`
      : `rgba(244, 114, 182, ${0.35 + 0.45 * blink})`;
    ctx.lineWidth = 1;
    ctx.strokeRect(scr.x - 0.5, scr.y - 0.5, scr.w + 1, scr.h + 1);
  }

  // Home bar and earpiece
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(sph.x + sph.w * 0.34, sph.y + 1.2, sph.w * 0.32, 0.9);
  ctx.fillRect(sph.x + sph.w * 0.3, sph.y + sph.h - 2.4, sph.w * 0.4, 1);
  ctx.restore();
  }

  if (!peripherals.holdingGamepad && !peripherals.isWirelessControllerEquipped()) {
    const gp = POS.gamepad;
    const dS = LAYOUT.dS;
    const controllerPos = peripherals.getWiredControllerPos();
    const controllerX = peripherals.wiredControllerOnTable ? controllerPos.x : gp.x;
    const controllerY = peripherals.wiredControllerOnTable ? controllerPos.y : gp.y;
    drawWiredControllerIcon(ctx, controllerX, controllerY, 26 * dS, false);

    const { start, end, control } = peripherals.getGamepadCord();
    ctx.strokeStyle = peripherals.getActiveControllerPlugged() ? '#020617' : '#ef4444';
    ctx.lineWidth = 1.4 * dS;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.quadraticCurveTo(control.x, control.y, end.x, end.y);
    ctx.stroke();
  }

  if (window.storeManager && window.storeManager.spareControllerAvailable &&
      !peripherals.spareControllerActive) {
    const spare = peripherals.getSpareControllerPos();
    drawWiredControllerIcon(ctx, spare.x, spare.y, 26 * spare.scale);
    ctx.save();
    if (peripherals.wiredControllerSnapped) {
      ctx.fillStyle = '#34d399';
      ctx.font = `bold ${Math.max(6, 7 * spare.scale)}px "VT323", monospace`;
      ctx.textAlign = 'center';
      ctx.fillText('SPARE', spare.x, spare.y + 16 * spare.scale);
    }
    ctx.restore();
  }
  if (window.storeManager && window.storeManager.wirelessControllerEquipped) {
    const store = window.storeManager;
    const dock = peripherals.getWirelessDockPos();
    const scale = dock.scale;
    const dockW = 48 * scale;
    const dockH = 26 * scale;
    const charging = store.wirelessCharging;
    const charged = store.wirelessDocked && !charging;
    const breathe = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.004));
    const flicker = Math.sin(now * 0.045) > 0 ? 1 : 0.18;
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = charging || charged
      ? `hsla(${(now * 0.08) % 360}, 100%, 65%, ${charging ? breathe : flicker})`
      : '#64748b';
    ctx.lineWidth = (charging || charged ? 2 : 1.2) * scale;
    if (charging || charged) {
      ctx.shadowColor = `hsl(${(now * 0.08) % 360}, 100%, 60%)`;
      ctx.shadowBlur = (charging ? 9 * breathe : 12 * flicker) * scale;
    }
    ctx.beginPath();
    ctx.roundRect(dock.x - dockW / 2, dock.y - dockH / 2, dockW, dockH, 4 * scale);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = charging || charged
      ? `hsla(${(now * 0.08 + 120) % 360}, 100%, 65%, ${charging ? breathe : flicker})`
      : 'rgba(148,163,184,0.4)';
    ctx.lineWidth = 1.2 * scale;
    ctx.beginPath();
    ctx.ellipse(dock.x, dock.y, 10 * scale, 5 * scale, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = charging || charged
      ? `hsl(${(now * 0.08 + 240) % 360}, 100%, 65%)`
      : '#64748b';
    ctx.beginPath();
    ctx.arc(dock.x + 17 * scale, dock.y - 7 * scale, 2 * scale, 0, Math.PI * 2);
    ctx.fill();

    if (store.wirelessDocked) {
      drawWiredControllerIcon(ctx, dock.x, dock.y - 1 * scale, 24 * scale, false);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `bold ${Math.max(6, 7 * scale)}px "VT323", monospace`;
      ctx.textAlign = 'center';
      const label = store.wirelessCharging ? 'CHARGING' : 'CHARGED';
      ctx.fillText(label, dock.x, dock.y + dockH / 2 + 9 * scale);
    }
    ctx.restore();
  }
  ctx.restore();

  // ----------------------------------------------------
  // E2. ERGONOMIC GAMING CHAIR
  // ----------------------------------------------------
  const ch = POS.chair;
  const wirelessExpanded = peripherals.isWirelessDeskZoneActive();
  const wirelessZone = wirelessExpanded ? peripherals.getWirelessDeskZone() : null;
  const keyboardFallback = peripherals.wiredControllerSnapped && peripherals.keyboardPlugged;
  const isSpeedrunLive = gameState.isSittingAtDesk &&
    ((peripherals.holdingGamepad && peripherals.isGamepadActive()) || keyboardFallback) &&
    powerState.pcOn && (!monitorState || !monitorState.isFallen);

  ctx.save();
  // Expanded Wireless Controller rug zone boundary (only when wireless mode is active)
  if (wirelessZone) {
    ctx.fillStyle = isSpeedrunLive ? 'rgba(16, 185, 129, 0.08)' : (gameState.isSittingAtDesk ? 'rgba(56, 189, 248, 0.05)' : 'rgba(245, 158, 11, 0.04)');
    ctx.beginPath();
    ctx.rect(wirelessZone.x, wirelessZone.y, wirelessZone.w, wirelessZone.h);
    ctx.fill();

    ctx.lineWidth = isSpeedrunLive ? 2.5 : 1.8;
    ctx.strokeStyle = isSpeedrunLive
      ? '#10b981'
      : (gameState.isSittingAtDesk ? '#38bdf8' : 'rgba(56, 189, 248, 0.45)');
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.rect(wirelessZone.x, wirelessZone.y, wirelessZone.w, wirelessZone.h);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 2. Gaming Chair Model (Wheelbase, Bucket Seat, Bolsters, Headrest)
  // 5-Star Caster Wheelbase Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(ch.x, ch.y + 10, ch.r * 0.95, ch.r * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();

  // 5 Caster wheel legs
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 3.2;
  for (let a = 0; a < 5; a++) {
    const legAngle = (a * Math.PI * 2 / 5) - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(ch.x, ch.y + 6);
    ctx.lineTo(ch.x + Math.cos(legAngle) * (ch.r - 2), ch.y + 6 + Math.sin(legAngle) * (ch.r * 0.65));
    ctx.stroke();
  }

  // Wheels at tips
  ctx.fillStyle = '#020617';
  for (let a = 0; a < 5; a++) {
    const legAngle = (a * Math.PI * 2 / 5) - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(ch.x + Math.cos(legAngle) * (ch.r - 2), ch.y + 6 + Math.sin(legAngle) * (ch.r * 0.65), 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Padded Gaming Bucket Seat Cushion (Black Leather facing North toward Desk)
  const seatW = 34, seatH = 22;
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(ch.x, ch.y - 2, seatW / 2, seatH / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isSpeedrunLive ? '#10b981' : '#0284c7';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Side Racing Bolsters (Left & Right)
  ctx.fillStyle = isSpeedrunLive ? '#065f46' : '#1e293b';
  ctx.fillRect(ch.x - seatW / 2 - 3, ch.y - seatH / 2 - 2, 4, seatH - 2);
  ctx.fillRect(ch.x + seatW / 2 - 1, ch.y - seatH / 2 - 2, 4, seatH - 2);

  // Armrests (Left & Right)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(ch.x - seatW / 2 - 6, ch.y - 8, 4, 14);
  ctx.fillRect(ch.x + seatW / 2 + 2, ch.y - 8, 4, 14);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.strokeRect(ch.x - seatW / 2 - 6, ch.y - 8, 4, 14);
  ctx.strokeRect(ch.x + seatW / 2 + 2, ch.y - 8, 4, 14);

  // Ergonomic High Backrest (South side behind player!)
  ctx.fillStyle = isSpeedrunLive ? '#064e3b' : '#1e1b4b';
  ctx.beginPath();
  ctx.ellipse(ch.x, ch.y + seatH / 2 + 2, 15, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isSpeedrunLive ? '#10b981' : '#0284c7';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Headrest pillow on top of backrest (Southmost point)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(ch.x, ch.y + seatH / 2 + 7, 11, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isSpeedrunLive ? '#34d399' : '#38bdf8';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  // F. SIDEWAY SHOWCASE PC CASE WITH FULL ATX INTERNALS, 9 FAN BAYS, STEEL SHROUD & POWER LED
  const pc = POS.pcCase;
  const sm = (typeof storeManager !== 'undefined' && storeManager) ? storeManager : null;
  const rig = (sm && typeof sm.getPcRigMetrics === 'function') ? sm.getPcRigMetrics() : null;
  const pcBuild = (sm && sm.pcBuild) ? sm.pcBuild : {
    mobo: 'mobo_budget', cooler: 'cooler_stock', ram: 'ram_1x8',
    gpu: 'gpu_none', storage: 'stor_sata', psu: 'psu_450', strip: false
  };
  const isPcPowered = (typeof powerState !== 'undefined') && powerState.pcOn && (!rig || !rig.overloaded);
  const isOverheating = (typeof pcHeatState !== 'undefined') && pcHeatState && pcHeatState.heatLevel > 0;
  const heatLevel = isOverheating ? pcHeatState.heatLevel : 0;
  const overheat = heatLevel > 0.25;

  const drawSideFan = (fx, fy, fw, fh, type, vertical, flipGlow = true) => {
    if (!type) return;
    const isRgb = type === 'rgb';
    const hue = (now * 0.14 + fx + fy) % 360;
    const ledCol = overheat
      ? (Math.sin(now * 0.015) > 0 ? '#ef4444' : '#f97316')
      : (isRgb && isPcPowered ? `hsl(${hue}, 100%, 64%)` : (isRgb ? '#334155' : '#64748b'));

    ctx.fillStyle = '#090d16';
    ctx.fillRect(fx, fy, fw, fh);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 5;
    ctx.strokeRect(fx, fy, fw, fh);

    if (isRgb && isPcPowered) {
      ctx.save();
      ctx.fillStyle = ledCol;
      if (vertical) {
        ctx.fillRect(flipGlow ? fx + 2 : fx + fw - 7, fy + 4, 5, fh - 8);
      } else {
        ctx.fillRect(fx + 4, flipGlow ? fy + fh - 7 : fy + 2, fw - 8, 5);
      }
      if (vertical) {
        const g = flipGlow
          ? ctx.createLinearGradient(fx, fy, fx - 95, fy)
          : ctx.createLinearGradient(fx + fw, fy, fx + fw + 95, fy);
        g.addColorStop(0, `hsla(${hue}, 100%, 60%, 0.22)`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(flipGlow ? fx - 95 : fx + fw, fy - 6, 95, fh + 12);
      } else {
        const g = flipGlow
          ? ctx.createLinearGradient(fx, fy + fh, fx, fy + fh + 90)
          : ctx.createLinearGradient(fx, fy, fx, fy - 90);
        g.addColorStop(0, `hsla(${hue}, 100%, 60%, 0.22)`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(fx - 6, flipGlow ? fy + fh : fy - 90, fw + 12, 90);
      }
      ctx.restore();
    }

    const bladeCount = 3;
    for (let bi = 0; bi < bladeCount; bi++) {
      const phase = isPcPowered ? ((now * (overheat ? 0.022 : 0.013) + bi / bladeCount) % 1) : (bi / bladeCount);
      ctx.fillStyle = isRgb && isPcPowered ? `hsla(${hue}, 95%, 76%, 0.78)` : '#64748b';
      if (vertical) {
        const by = fy + 8 + phase * (fh - 18);
        ctx.fillRect(fx + 4, by, fw - 8, 5);
      } else {
        const bx = fx + 8 + phase * (fw - 18);
        ctx.fillRect(bx, fy + 4, 5, fh - 8);
      }
    }
  };

  ctx.save();
  // Overheating red heat glow aura & heat shimmer
  if (heatLevel > 0) {
    const pulse = 0.5 + 0.5 * Math.sin(now * 0.012);
    ctx.shadowColor = `rgba(239, 68, 68, ${0.4 + heatLevel * 0.5 * pulse})`;
    ctx.shadowBlur = 18 * heatLevel;

    ctx.strokeStyle = `rgba(248, 113, 113, ${heatLevel * 0.7 * pulse})`;
    ctx.lineWidth = 1.2;
    for (let hx = pc.x + 8; hx <= pc.x + pc.w - 8; hx += 9) {
      ctx.beginPath();
      ctx.moveTo(hx, pc.y);
      const wave = Math.sin(now * 0.01 + hx) * 3;
      ctx.lineTo(hx + wave, pc.y - 12 * heatLevel);
      ctx.stroke();
    }
  }

  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(pc.x + 3, pc.y + 4, pc.w, pc.h);

  // Transform virtual 540x408 open-chamber ATX showcase space (no visible PSU box)
  ctx.save();
  ctx.translate(pc.x, pc.y);
  ctx.scale(pc.w / 540, pc.h / 408);

  const chamberX = 16, chamberY = 14, chamberW = 508, chamberH = 380;
  const caseFloorY = chamberY + chamberH;

  // Rubber feet
  ctx.fillStyle = '#111827';
  ctx.fillRect(26, 408, 46, 12);
  ctx.fillRect(468, 408, 46, 12);

  // Main chassis frame
  ctx.fillStyle = heatLevel > 0.4 ? 'rgba(45, 10, 10, 0.96)' : '#0b101b';
  ctx.fillRect(0, 0, 540, 408);
  ctx.strokeStyle = heatLevel > 0.3 ? '#ef4444' : '#334155';
  ctx.lineWidth = heatLevel > 0.3 ? 16 : 12;
  ctx.strokeRect(0, 0, 540, 408);

  // Top magnetic mesh filter lip
  ctx.fillStyle = '#111827';
  ctx.fillRect(38, -5, 454, 6);

  // Interior backdrop (full height, no PSU compartment)
  ctx.fillStyle = heatLevel > 0.4 ? '#1c080a' : '#050810';
  ctx.fillRect(chamberX, chamberY, chamberW, chamberH);

  // Optional Interior RGB LED Strip
  if (pcBuild.strip && isPcPowered) {
    const sHue = (now * 0.08) % 360;
    const gTop = ctx.createLinearGradient(chamberX, chamberY, chamberX, chamberY + 85);
    gTop.addColorStop(0, `hsla(${sHue}, 100%, 62%, 0.25)`);
    gTop.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gTop;
    ctx.fillRect(chamberX, chamberY, chamberW, 85);
    ctx.fillStyle = `hsl(${sHue}, 100%, 70%)`;
    ctx.fillRect(chamberX + 6, chamberY + 2, chamberW - 12, 8);
    ctx.fillRect(chamberX + 6, caseFloorY - 8, chamberW - 12, 7);
  }

  // Motherboard tray cable grommets
  const gromX = chamberX + 414;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(gromX, chamberY + 86, 20, 48);
  ctx.fillRect(gromX, chamberY + 228, 20, 48);

  // Larger Full ATX Motherboard filling the open chamber
  const isBudgetMobo = pcBuild.mobo === 'mobo_budget';
  const isFlagshipMobo = pcBuild.mobo === 'mobo_flagship';
  const mbX = chamberX + 34, mbY = chamberY + 38, mbW = 352, mbH = 308;
  ctx.fillStyle = isBudgetMobo ? '#0b221a' : (isFlagshipMobo ? '#0b0f19' : '#0f172a');
  ctx.fillRect(mbX, mbY, mbW, mbH);
  ctx.strokeStyle = isBudgetMobo ? '#14532d' : (isFlagshipMobo ? '#475569' : '#334155');
  ctx.lineWidth = 8;
  ctx.strokeRect(mbX, mbY, mbW, mbH);

  // PCB Traces
  ctx.strokeStyle = isBudgetMobo ? 'rgba(74, 222, 128, 0.20)' : (isFlagshipMobo ? 'rgba(56, 189, 248, 0.24)' : 'rgba(148, 163, 184, 0.22)');
  ctx.lineWidth = 4;
  for (let t = 0; t < 5; t++) {
    const ty = mbY + 56 + t * 17;
    ctx.beginPath(); ctx.moveTo(mbX + 178, ty); ctx.lineTo(mbX + 222, ty); ctx.stroke();
  }
  for (let t = 0; t < 4; t++) {
    const tx = mbX + 86 + t * 22;
    ctx.beginPath(); ctx.moveTo(tx, mbY + 142); ctx.lineTo(tx, mbY + 198); ctx.stroke();
  }

  // VRM Armor / Heatsinks
  if (isBudgetMobo) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(mbX + 8, mbY + 18, 20, 108);
    ctx.fillStyle = '#475569';
    ctx.fillRect(mbX + 58, mbY + 10, 96, 15);
  } else {
    ctx.fillStyle = isFlagshipMobo ? '#1e293b' : '#334155';
    ctx.fillRect(mbX + 4, mbY + 14, 44, 124);
    ctx.fillRect(mbX + 54, mbY + 6, 146, 26);
    if (isFlagshipMobo && isPcPowered) {
      const mHue = (now * 0.1 + 40) % 360;
      ctx.fillStyle = `hsl(${mHue}, 100%, 65%)`;
      ctx.fillRect(mbX + 16, mbY + 26, 9, 96);
    }
  }

  // CMOS battery & Chipset heatsink
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath(); ctx.arc(mbX + 102, mbY + 262, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = isBudgetMobo ? '#1f2937' : '#1e293b';
  ctx.fillRect(mbX + mbW - 92, mbY + mbH - 80, 76, 66);
  if (!isBudgetMobo && isPcPowered) {
    ctx.fillStyle = isFlagshipMobo ? `hsl(${(now * 0.1) % 360}, 100%, 65%)` : '#0ea5e9';
    ctx.fillRect(mbX + mbW - 80, mbY + mbH - 52, 52, 9);
  }

  // PSU 24-pin cable (styled by PSU tier; PSU remains hidden)
  const isGenericPsu = pcBuild.psu === 'psu_450';
  const isRgbPsu = pcBuild.psu === 'psu_1000';
  const cable24X = mbX + mbW - 14;
  const cable24Y = mbY + 56;
  ctx.lineWidth = isGenericPsu ? 8 : 13;
  ctx.strokeStyle = isGenericPsu ? '#eab308' : (isRgbPsu ? (isPcPowered ? '#7dd3fc' : '#64748b') : '#1e293b');
  ctx.beginPath();
  ctx.moveTo(gromX + 8, chamberY + 108);
  ctx.bezierCurveTo(gromX - 10, chamberY + 108, cable24X + 24, cable24Y + 16, cable24X + 4, cable24Y + 16);
  ctx.stroke();

  // Bigger DRAM Sticks
  const moboCap = rig ? (rig.mobo.ramCap || 2) : 2;
  const ramSticks = rig ? rig.activeSticks : 1;
  const ramBaseX = mbX + 228, ramY = mbY + 38, ramH = 112;
  for (let s = 0; s < 4; s++) {
    if (s >= moboCap) break;
    const sx = ramBaseX + s * 14;
    ctx.fillStyle = '#020617';
    ctx.fillRect(sx, ramY, 8, ramH);
    if (s < ramSticks) {
      if (pcBuild.ram === 'ram_1x8') {
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(sx, ramY + 2, 9, ramH - 4);
      } else if (pcBuild.ram === 'ram_2x16') {
        ctx.fillStyle = '#334155';
        ctx.fillRect(sx, ramY, 9, ramH);
      } else {
        ctx.fillStyle = isPcPowered ? `hsl(${(now * 0.16 + s * 38) % 360}, 100%, 66%)` : '#475569';
        ctx.fillRect(sx, ramY + 2, 9, ramH - 4);
      }
    }
  }

  // Bigger M.2 NVMe Slot
  const nvmeX = mbX + 76, nvmeY = mbY + 166, nvmeW = 114;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(nvmeX, nvmeY + 2, nvmeW, 15);
  if (pcBuild.storage === 'stor_nvme') {
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(nvmeX + 6, nvmeY + 2, nvmeW - 12, 15);
  } else if (pcBuild.storage === 'stor_nvme_rgb') {
    ctx.fillStyle = isPcPowered ? `hsl(${(now * 0.14 + 120) % 360}, 100%, 64%)` : '#475569';
    ctx.fillRect(nvmeX + 4, nvmeY + 1, nvmeW - 8, 17);
  }

  // Bigger Graphics Card (GPU)
  const pcieY = mbY + 200;
  ctx.fillStyle = isBudgetMobo ? '#1e293b' : '#94a3b8';
  ctx.fillRect(mbX + 30, pcieY, 154, 7);
  if (pcBuild.gpu && pcBuild.gpu !== 'gpu_none') {
    const gpuX = mbX + 8, gpuY = pcieY + 2;
    const gpuW = pcBuild.gpu === 'gpu_single' ? 206 : (pcBuild.gpu === 'gpu_dual' ? 314 : 392);
    const gpuH = pcBuild.gpu === 'gpu_flagship' ? 66 : (pcBuild.gpu === 'gpu_dual' ? 52 : 42);
    ctx.fillStyle = '#334155';
    ctx.fillRect(gpuX, gpuY, gpuW, 8);
    ctx.fillStyle = pcBuild.gpu === 'gpu_flagship' ? '#111827' : '#1e293b';
    ctx.fillRect(gpuX, gpuY + 8, gpuW, gpuH - 8);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 6;
    ctx.strokeRect(gpuX, gpuY + 8, gpuW, gpuH - 8);
    if (pcBuild.gpu === 'gpu_dual') {
      ctx.fillStyle = isPcPowered ? (overheat ? '#ef4444' : '#38bdf8') : '#334155';
      ctx.fillRect(gpuX + 34, gpuY + 20, 136, 7);
    } else if (pcBuild.gpu === 'gpu_flagship') {
      const gHue = (now * 0.13 + 200) % 360;
      ctx.fillStyle = isPcPowered ? (overheat ? '#ef4444' : `hsl(${gHue}, 100%, 65%)`) : '#334155';
      ctx.fillRect(gpuX + 24, gpuY + 22, gpuW - 56, 10);
      ctx.fillStyle = '#475569';
      ctx.fillRect(gpuX + gpuW - 22, gpuY + gpuH, 10, caseFloorY - (gpuY + gpuH));
    }
    ctx.strokeStyle = isGenericPsu ? '#eab308' : (isRgbPsu && isPcPowered ? '#7dd3fc' : '#334155');
    ctx.lineWidth = pcBuild.gpu === 'gpu_flagship' ? 11 : 8;
    ctx.beginPath();
    ctx.moveTo(gpuX + gpuW - 34, gpuY + 10);
    ctx.bezierCurveTo(gpuX + gpuW + 20, gpuY + 14, gpuX + gpuW + 24, caseFloorY - 40, gpuX + gpuW - 4, caseFloorY - 6);
    ctx.stroke();
  }

  // Bigger CPU Coolers & AIO Radiator (tubes connect to LEFT radiator end clear of RAM)
  const cpuCx = mbX + 136, cpuCy = mbY + 106;
  const curCooler = (rig && rig.cooler) ? rig.cooler : { kind: 'stock' };
  const radSlots = curCooler.radTopCount || 0;
  if (curCooler.kind === 'stock') {
    ctx.fillStyle = '#475569';
    ctx.beginPath(); ctx.arc(cpuCx, cpuCy, 38, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#090d16';
    ctx.beginPath(); ctx.arc(cpuCx, cpuCy, 31, 0, Math.PI * 2); ctx.fill();
    if (isPcPowered) {
      const ang = now * 0.018;
      ctx.fillStyle = '#94a3b8';
      for (let b = 0; b < 5; b++) {
        const a = ang + b * (Math.PI * 2 / 5);
        ctx.beginPath();
        ctx.arc(cpuCx + Math.cos(a) * 18.5, cpuCy + Math.sin(a) * 18.5, 7.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (curCooler.kind === 'air') {
    const isDual = curCooler.fanCount === 2;
    const fanMode = curCooler.rgb ? 'rgb' : 'non_rgb';
    const cHue = (now * 0.14 + 90) % 360;
    if (!isDual) {
      ctx.fillStyle = '#273244';
      ctx.fillRect(cpuCx - 34, cpuCy - 42, 54, 86);
      ctx.fillStyle = curCooler.rgb && isPcPowered ? `hsl(${cHue}, 100%, 64%)` : '#0f172a';
      ctx.fillRect(cpuCx - 34, cpuCy - 46, 54, 8);
      drawSideFan(cpuCx + 20, cpuCy - 42, 22, 86, fanMode, true, false);
    } else {
      for (const tx of [cpuCx - 44, cpuCx + 2]) {
        ctx.fillStyle = '#273244';
        ctx.fillRect(tx, cpuCy - 42, 32, 86);
        ctx.fillStyle = curCooler.rgb && isPcPowered ? `hsl(${cHue}, 100%, 64%)` : '#0f172a';
        ctx.fillRect(tx, cpuCy - 46, 32, 8);
      }
      drawSideFan(cpuCx - 13, cpuCy - 42, 18, 86, fanMode, true, false);
      drawSideFan(cpuCx + 34, cpuCy - 42, 22, 86, fanMode, true, false);
    }
  } else {
    const radFans = curCooler.fanCount || 2;
    const isRgbAio = !!curCooler.rgb;
    const isLcd = isRgbAio && radFans === 3;
    const fanMode = isRgbAio ? 'rgb' : 'non_rgb';
    const radX = chamberX + 44;
    const radW = radFans * 144 - 8;
    const radY = chamberY + 2;

    ctx.fillStyle = '#111827';
    ctx.fillRect(radX, radY, radW, 18);
    for (let rf = 0; rf < radFans; rf++) {
      drawSideFan(radX + 2 + rf * 144, radY + 18, 134, 20, fanMode, false, true);
    }

    // Left-routed liquid tubes clear of RAM sticks
    const tubeEndX = radX + 18;
    const tubeEndY = radY + 18;
    ctx.lineCap = 'round';
    for (const off of [-6, 6]) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(cpuCx - 24, cpuCy + off);
      ctx.bezierCurveTo(cpuCx - 86, cpuCy + off - 22, tubeEndX - 12, tubeEndY + 62, tubeEndX + off * 1.6, tubeEndY);
      ctx.stroke();

      ctx.strokeStyle = isRgbAio && isPcPowered ? (isLcd ? '#38bdf8' : `hsl(${(now * 0.14) % 360}, 95%, 64%)`) : '#334155';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cpuCx - 24, cpuCy + off);
      ctx.bezierCurveTo(cpuCx - 86, cpuCy + off - 22, tubeEndX - 12, tubeEndY + 62, tubeEndX + off * 1.6, tubeEndY);
      ctx.stroke();
    }

    // Bigger Water Pump Block
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(cpuCx, cpuCy, 36, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = isRgbAio
      ? (isPcPowered ? (overheat ? '#ef4444' : `hsl(${(now * 0.14) % 360}, 100%, 64%)`) : '#334155')
      : '#475569';
    ctx.lineWidth = 8.5;
    ctx.beginPath(); ctx.arc(cpuCx, cpuCy, 30, 0, Math.PI * 2); ctx.stroke();
    if (isLcd) {
      ctx.fillStyle = isPcPowered ? '#38bdf8' : '#475569';
      ctx.beginPath(); ctx.arc(cpuCx, cpuCy, 16, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Case Fans mapped across 9 bays (3 Front, 3 Top, 1 Rear, 2 Bottom Intake)
  const bayMap = (sm && typeof sm.getFanBayMap === 'function')
    ? sm.getFanBayMap()
    : { f0: null, f1: null, f2: null, r0: null, b0: null, b1: null, t0: null, t1: null, t2: null };

  const fX = chamberX + chamberW - 24;
  ['f0', 'f1', 'f2'].forEach((fk, idx) => {
    drawSideFan(fX, chamberY + 14 + idx * 118, 22, 112, bayMap[fk], true, true);
  });
  drawSideFan(chamberX + 4, chamberY + 48, 22, 110, bayMap.r0, true, false);
  ['t0', 't1', 't2'].forEach((tk, idx) => {
    if (idx < radSlots) return;
    drawSideFan(chamberX + 46 + idx * 144, chamberY + 4, 134, 20, bayMap[tk], false, true);
  });
  ['b0', 'b1'].forEach((bk, idx) => {
    drawSideFan(chamberX + 44 + idx * 154, caseFloorY - 22, 136, 20, bayMap[bk], false, false);
  });

  // Animated airflow streaks inside casing when powered and fans/AIO are running
  const activeFanCount = (sm ? sm.equippedFans.length : 0) + radSlots;
  if (isPcPowered && activeFanCount > 0) {
    if (!window._pcAirflowParticles) {
      window._pcAirflowParticles = Array.from({ length: 24 }, (_, idx) => ({
        x: Math.random(),
        y: Math.random(),
        v: 0.22 + Math.random() * 0.26,
        s: 0.85 + Math.random() * 0.65,
        phase: idx * 0.45
      }));
    }
    const flowDt = Math.max(0.001, Math.min(0.05, (now - (window._lastAirflowNow || now)) / 1000));
    window._lastAirflowNow = now;
    const flowBoost = 0.65 + Math.min(6, activeFanCount) * 0.22;
    ctx.fillStyle = overheat ? 'rgba(248, 113, 113, 0.34)' : 'rgba(125, 211, 252, 0.26)';
    for (const ap of window._pcAirflowParticles) {
      ap.x -= ap.v * flowDt * flowBoost;
      if (ap.x < 0.04) ap.x = 0.96;
      const px = chamberX + ap.x * (chamberW - 36);
      const py = chamberY + 42 + ap.y * (caseFloorY - chamberY - 68) + Math.sin(now * 0.005 + ap.phase) * 5;
      ctx.fillRect(px, py, 24 * ap.s, 4.5);
    }
  }

  // Tempered Glass Tint & Specular Streak (full open chamber height)
  ctx.fillStyle = heatLevel > 0.4 ? 'rgba(90, 15, 20, 0.22)' : 'rgba(15, 23, 42, 0.16)';
  ctx.fillRect(chamberX, chamberY, chamberW, chamberH);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.beginPath();
  ctx.moveTo(chamberX + 26, chamberY);
  ctx.lineTo(chamberX + 92, chamberY);
  ctx.lineTo(chamberX, chamberY + 135);
  ctx.lineTo(chamberX, chamberY + 62);
  ctx.closePath();
  ctx.fill();

  ctx.restore(); // end 540x408 case scaling

  // Power Button LED
  ctx.fillStyle = isPcPowered ? '#38bdf8' : '#ef4444';
  ctx.beginPath();
  ctx.arc(POS.powerButton.x, POS.powerButton.y, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // Multi-Port USB slots, with dedicated ports for the spare and active controllers.
  const usbSz = Math.max(4, Math.round(6 * LAYOUT.s));
  for (let p = 0; p < USB_PORT_COUNT; p++) {
    const portPos = peripherals.getPortPos(p);
    const occupant = peripherals.getDeviceInPort(p);
    const isOccupied = occupant !== null;
    let portCol = '#334155';
    if (isOccupied) {
      if (occupant === 'keyboard') portCol = '#38bdf8';
      else if (occupant === 'mouse') portCol = '#a855f7';
      else if (occupant === 'spareGamepad') portCol = peripherals.spareControllerActive ? '#34d399' : '#f59e0b';
      else if (occupant === 'gamepad') portCol = '#10b981';
    }
    ctx.fillStyle = portCol;
    ctx.fillRect(portPos.x - usbSz / 2, portPos.y - usbSz / 2, usbSz, usbSz);
    ctx.strokeStyle = isOccupied ? '#f8fafc' : '#64748b';
    ctx.lineWidth = 0.8;
    ctx.strokeRect(portPos.x - usbSz / 2, portPos.y - usbSz / 2, usbSz, usbSz);
  }
  ctx.restore();

  // G. MULTIPLUG SURGE PROTECTOR ON FLOOR & DETAILED HIGH-VISIBILITY POWER CORDS
  // "make the multiplug actually have monitors and casings line plugged on it... make the wires more visible."
  const so = POS.surgeOutlet;
  ctx.save();

  const isMon1Plugged = (typeof multiplugState === 'undefined') || multiplugState.mainMonitorPlugged;
  const isMon2Plugged = (typeof multiplugState === 'undefined') || multiplugState.streamMonitorPlugged;
  const isPcPlugged = (typeof multiplugState === 'undefined') || multiplugState.pcPowerPlugged;
  const isPoweredNow = (typeof powerState !== 'undefined') && powerState.pcOn && isPcPlugged;

  const sock0Y = so.y + so.h * (14 / 32); // Socket 0: Main Game Monitor (Cyan)
  const sock1Y = so.y + so.h * (20.5 / 32); // Socket 1: Stream / Chat Monitor (Purple)
  const sock2Y = so.y + so.h * (27 / 32); // Socket 2: PC Casing PSU (Dark Slate)

  // ----------------------------------------------------
  // 1. DUAL ELECTRICAL WALL OUTLET & TOP MAINS FEED CABLE
  // "a cord comes out from the top of the plug and goes directly to an outlet in the upper walls lower part."
  // ----------------------------------------------------
  const outletX = so.x + so.w / 2;
  const outletY = floorY - 14; // in the lower part of the upper wall

  // Wall outlet faceplate on lower part of upper wall
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(outletX - 5, outletY - 8, 12, 17); // wall drop shadow
  ctx.fillStyle = '#f8fafc'; // clean white faceplate
  ctx.fillRect(outletX - 6, outletY - 9, 12, 17);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 0.9;
  ctx.strokeRect(outletX - 6, outletY - 9, 12, 17);

  // Top receptacle slots (unoccupied)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(outletX - 3.5, outletY - 6, 1.8, 3.2);
  ctx.fillRect(outletX + 1.7, outletY - 6, 1.8, 3.2);
  ctx.beginPath(); ctx.arc(outletX, outletY - 1.5, 1.0, 0, Math.PI * 2); ctx.fill();

  // Bottom receptacle: inserted wall plug OR empty slots + dangling plug if GF unplugged it
  const isWallPlugged = (typeof multiplugState === 'undefined') || multiplugState.wallPlugged;
  if (isWallPlugged) {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(outletX - 4.5, outletY + 1.5, 9, 5.5);
    ctx.fillStyle = '#334155';
    ctx.fillRect(outletX - 3.5, outletY + 5.5, 7, 2.5);
  } else {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(outletX - 3.5, outletY + 2.0, 1.8, 3.2);
    ctx.fillRect(outletX + 1.7, outletY + 2.0, 1.8, 3.2);
    ctx.beginPath(); ctx.arc(outletX, outletY + 6.5, 1.0, 0, Math.PI * 2); ctx.fill();
  }

  // Heavy duty black power cord coming out from the top of the multiplug to the wall outlet (or dangling)
  const topPlugX = so.x + so.w / 2;
  const topPlugY = so.y;
  const plugEndX = isWallPlugged ? outletX : topPlugX - 10;
  const plugEndY = isWallPlugged ? (outletY + 6) : (topPlugY - 12);

  // Drop shadow
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.moveTo(plugEndX + 1.5, plugEndY + 1);
  ctx.lineTo(topPlugX + 1.5, topPlugY);
  ctx.stroke();

  // Core cable (deep jet black)
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.moveTo(plugEndX, plugEndY);
  ctx.lineTo(topPlugX, topPlugY);
  ctx.stroke();

  // Subtle dark slate highlight sheen
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(plugEndX, plugEndY);
  ctx.lineTo(topPlugX, topPlugY);
  ctx.stroke();

  if (!isWallPlugged) {
    // Dangling 3-prong wall plug head
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(plugEndX - 4.5, plugEndY - 5, 9, 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(plugEndX - 3, plugEndY - 9, 1.5, 4);
    ctx.fillRect(plugEndX + 1.5, plugEndY - 9, 1.5, 4);
  }

  // Heavy duty rubber strain-relief boot at the top of the multiplug
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(topPlugX - 3, topPlugY - 3, 6, 4);

  // ----------------------------------------------------
  // 2. MULTIPLUG TOP FACE: DRAW BELOW THE CORDS AND PLUG HEADS
  // ----------------------------------------------------
  const stripScaleX = so.w / 14;
  const stripScaleY = so.h / 32;
  const socketYs = [sock0Y, sock1Y, sock2Y];
  ctx.save();
  ctx.translate(so.x, so.y);
  ctx.scale(stripScaleX, stripScaleY);

  // Floor contact shadow and durable off-white body
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(2, 2, 14, 32);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 14, 32);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(0, 0, 14, 32);

  // Rocker switch and surge-protection / grounded LEDs
  ctx.fillStyle = isPoweredNow ? '#ef4444' : '#334155';
  ctx.fillRect(3, 3, 8, 4.5);
  ctx.fillStyle = isPoweredNow ? '#10b981' : '#475569';
  ctx.beginPath(); ctx.arc(4.5, 10, 1.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = isPoweredNow ? '#38bdf8' : '#475569';
  ctx.beginPath(); ctx.arc(9.5, 10, 1.2, 0, Math.PI * 2); ctx.fill();

  // Empty receptacles remain visible when their device is unplugged.
  for (const socketY of socketYs) {
    const localY = (socketY - so.y) / stripScaleY;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(3, localY - 1, 3, 2);
    ctx.fillRect(8, localY - 1, 3, 2);
  }
  ctx.restore();

  // ----------------------------------------------------
  // 3. UNDER-DESK CORDS TERMINATING ON THE THREE TOP-FACE SOCKETS
  // ----------------------------------------------------
  const deskLeftX = POS.desk.x;

  // Keep the existing under-desk clamp and cable emergence points.
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(deskLeftX - 3, so.y - 18, 4, 18);
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(deskLeftX - 3, so.y - 18, 4, 18);

  const deviceCords = [
    { plugged: isMon1Plugged, core: '#0f172a', highlight: '#38bdf8', collar: '#0284c7', warning: '#ef4444', looseX: 18 },
    { plugged: isMon2Plugged, core: '#1e293b', highlight: '#c084fc', collar: '#a855f7', warning: '#f59e0b', looseX: 22 },
    { plugged: isPcPlugged, core: '#020617', highlight: '#64748b', collar: '#334155', warning: '#ef4444', looseX: 25 }
  ].map((cord, index) => {
    const headW = index === 2 ? 9.5 : 9;
    const headH = index === 2 ? 5 : 4.5;
    return {
      ...cord,
      headW,
      headH,
      x: cord.plugged ? so.x + so.w / 2 : so.x + (cord.looseX + headW / 2) * stripScaleX,
      y: socketYs[index] + (cord.plugged ? 0 : (7 + index * 2) * stripScaleY),
      startY: so.y - 14 + index * 6,
      width: index === 2 ? 3.6 : 3,
      stripeWidth: index === 2 ? 1.3 : 1.1
    };
  });

  // Draw every cable before the heads, so molded bodies hide their insertions.
  deviceCords.forEach((cord, index) => {
    const endY = cord.y - cord.headH * stripScaleY / 2;
    const entryY = endY - 1.5 * stripScaleY;
    const laneX = cord.plugged ? so.x + so.w + (4 + index * 3) * stripScaleX : cord.x + 8 * stripScaleX;
    const layers = [
      { color: 'rgba(0, 0, 0, 0.42)', width: cord.width + 0.8, offset: 2 },
      { color: cord.core, width: cord.width, offset: 0 },
      { color: cord.highlight, width: cord.stripeWidth, offset: 0 }
    ];
    for (const layer of layers) {
      ctx.save();
      ctx.translate(layer.offset, layer.offset);
      ctx.strokeStyle = layer.color;
      ctx.lineWidth = layer.width;
      ctx.beginPath();
      ctx.moveTo(deskLeftX, cord.startY);
      ctx.bezierCurveTo(deskLeftX - 8 + index, cord.startY + 6, laneX, entryY - 6 * stripScaleY, laneX, entryY);
      // Turn over the face, then approach the head's upper edge vertically.
      ctx.bezierCurveTo(laneX, entryY + stripScaleY, cord.x, entryY, cord.x, endY);
      ctx.stroke();
      ctx.restore();
    }
  });

  for (const cord of deviceCords) {
    ctx.save();
    ctx.translate(cord.x, cord.y);
    ctx.scale(stripScaleX, stripScaleY);

    if (!cord.plugged) {
      // Loose heads sit beside the strip with exposed brass prongs.
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-cord.headW / 2 - 4, -1.5, 4, 1.2);
      ctx.fillRect(-cord.headW / 2 - 4, 0.5, 4, 1.2);
    }

    // Upper-edge strain relief and molded body covering both socket holes.
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-1.3, -cord.headH / 2 - 1, 2.6, 1.6);
    ctx.fillStyle = cord.collar;
    ctx.fillRect(-cord.headW / 2, -cord.headH / 2, cord.headW, cord.headH);
    ctx.strokeStyle = cord.plugged ? '#0f172a' : cord.warning;
    ctx.lineWidth = cord.plugged ? 0.5 : 0.8;
    ctx.strokeRect(-cord.headW / 2, -cord.headH / 2, cord.headW, cord.headH);
    ctx.fillStyle = cord.core;
    ctx.fillRect(-cord.headW / 2 + 1, -cord.headH / 2 + 1, cord.headW - 2, cord.headH - 2);
    ctx.fillStyle = cord.highlight;
    ctx.fillRect(-cord.headW / 2 + 1, -cord.headH / 2 + 0.5, cord.headW - 2, 0.5);
    ctx.restore();
  }

  // Electrical spark discharge if storm puddle reached near multiplug
  if (typeof weatherState !== 'undefined' && weatherState.rainPuddleProgress > 0.70) {
    const sparkPulse = Math.sin(now * 0.035) > 0.15;
    if (sparkPulse) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      for (let sp = 0; sp < 4; sp++) {
        const ang = (sp * Math.PI / 2) + (Math.random() * 0.5);
        ctx.beginPath();
        ctx.moveTo(so.x + so.w / 2, so.y + so.h / 2);
        ctx.lineTo(so.x + so.w / 2 + Math.cos(ang) * 12, so.y + so.h / 2 + Math.sin(ang) * 12);
        ctx.stroke();
      }
    }
  }

  // Interaction prompt when standing near multiplug with an unplugged cord
  const isAnyUnplugged = !isMon1Plugged || !isMon2Plugged || !isPcPlugged;
  const distToPlayer = (typeof player !== 'undefined' && player) ? Math.hypot(player.x - (so.x + 10), player.y - (so.y + 16)) : 999;
  if (isAnyUnplugged && distToPlayer < 85 * LAYOUT.s && !gameState.isGameOver && (window.clickHintCount || 0) < 3) {
    const promptText = '[CLICK] REPLUG CORDS';
    ctx.font = 'bold 8.5px "VT323", monospace';
    const pW = ctx.measureText(promptText).width;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(so.x + 18, so.y + 5, pW + 12, 16);
    ctx.strokeStyle = th ? th.accent : '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(so.x + 18, so.y + 5, pW + 12, 16);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(promptText, so.x + 24, so.y + 16);
  }

  ctx.restore();

  if (peripherals.holdingGamepad &&
      (!peripherals.isWirelessControllerEquipped() || peripherals.spareControllerActive)) {
    const { start, end, control, stretch } = peripherals.getGamepadCord();
    const activeControllerPlugged = peripherals.getActiveControllerPlugged();
    const taut = activeControllerPlugged && stretch > 0.85;
    ctx.save();
    ctx.strokeStyle = !activeControllerPlugged || taut ? '#ef4444' : '#020617';
    ctx.lineWidth = (taut ? 2.2 : 2.0) * LAYOUT.s;
    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.quadraticCurveTo(control.x, control.y, end.x, end.y);
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillRect(end.x - 4 * LAYOUT.s, end.y - 3 * LAYOUT.s, 5 * LAYOUT.s, 6 * LAYOUT.s);
    ctx.restore();
  }

  // ----------------------------------------------------
  // CONTEXTUAL PROXIMITY INTERACTION PROMPTS
  // ----------------------------------------------------
  if (player && !gameState.isGameOver) {
    // 1. Light Switch Proximity Prompt (Walk near right door/switch)
    const distToSwitch = Math.hypot(player.x - POS.lightSwitch.x, player.y - POS.lightSwitch.y);
    if (!gameState.isSittingAtDesk && distToSwitch < 65 * LAYOUT.s) {
      const swPrompt = (typeof powerState !== 'undefined' && powerState.lightOn) ? '[CLICK] LIGHT SWITCH (OFF)' : '[CLICK] LIGHT SWITCH (ON)';
      ctx.save();
      ctx.font = 'bold 8.5px "VT323", monospace';
      const sW = ctx.measureText(swPrompt).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(POS.lightSwitch.x - sW - 10, POS.lightSwitch.y + 2, sW + 12, 14);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1;
      ctx.strokeRect(POS.lightSwitch.x - sW - 10, POS.lightSwitch.y + 2, sW + 12, 14);
      ctx.fillStyle = '#fef08a';
      ctx.fillText(swPrompt, POS.lightSwitch.x - sW - 4, POS.lightSwitch.y + 12);
      ctx.restore();
    }
  }

  // ----------------------------------------------------
  // DYNAMIC ROOM DARKNESS / LIGHTING OVERLAY
  // When light is OFF: room goes almost dark, PC monitors illuminated!
  // When Blackout: pitch black room!
  // ----------------------------------------------------
  const isPowered = (typeof powerState !== 'undefined') && powerState.pcOn;
  const isLit = (typeof powerState !== 'undefined') && powerState.lightOn && isPowered;

  if (!isPowered) {
    // Total Blackout! Unpaid electricity bill
    ctx.save();
    ctx.fillStyle = 'rgba(2, 4, 8, 0.97)';
    ctx.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);

    ctx.fillStyle = '#ef4444';
    ctx.font = '13px "Press Start 2P", "VT323", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('⚡ POWER CUT OFF (UNPAID BILL $0.00)', ROOM.x + ROOM.w / 2, ROOM.y + ROOM.h / 2);
    ctx.textAlign = 'left';
    ctx.restore();
  } else if (!isLit) {
    // Room Light is OFF: room goes almost dark, monitors illuminate nearby desk & player!
    ctx.save();
    // Ambient darkness across room interior only (cut out window opening so outside city/sky stays unchanged)
    ctx.beginPath();
    ctx.rect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
    ctx.rect(win.x + 2, win.y + 2, win.w - 4, win.h - 4);
    ctx.fillStyle = 'rgba(4, 7, 16, 0.88)';
    ctx.fill('evenodd');

    // Punch out glowing light cone from Monitor 1 & Monitor 2 onto desk & chair
    ctx.globalCompositeOperation = 'destination-out';

    // Monitor 1 glow cone
    const m1Glow = ctx.createRadialGradient(
      POS.monitorMain.x + POS.monitorMain.w / 2, POS.monitorMain.y + POS.monitorMain.h / 2, 10,
      POS.monitorMain.x + POS.monitorMain.w / 2, POS.monitorMain.y + 70, 145
    );
    m1Glow.addColorStop(0, 'rgba(0, 0, 0, 0.92)');
    m1Glow.addColorStop(0.6, 'rgba(0, 0, 0, 0.65)');
    m1Glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = m1Glow;
    ctx.beginPath();
    ctx.arc(POS.monitorMain.x + POS.monitorMain.w / 2, POS.monitorMain.y + 70, 145, 0, Math.PI * 2);
    ctx.fill();

    // Monitor 2 glow cone
    const m2Glow = ctx.createRadialGradient(
      POS.monitorChat.x + POS.monitorChat.w / 2, POS.monitorChat.y + POS.monitorChat.h / 2, 8,
      POS.monitorChat.x + POS.monitorChat.w / 2, POS.monitorChat.y + 60, 110
    );
    m2Glow.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
    m2Glow.addColorStop(0.55, 'rgba(0, 0, 0, 0.55)');
    m2Glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = m2Glow;
    ctx.beginPath();
    ctx.arc(POS.monitorChat.x + POS.monitorChat.w / 2, POS.monitorChat.y + 60, 110, 0, Math.PI * 2);
    ctx.fill();

    // Window moonlight soft punch
    const winGlow = ctx.createRadialGradient(
      win.x + win.w / 2, floorY, 15,
      win.x + win.w / 2, floorY + 45, 95
    );
    winGlow.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
    winGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = winGlow;
    ctx.beginPath();
    ctx.arc(win.x + win.w / 2, floorY + 45, 95, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // ----------------------------------------------------
  // LIGHTNING FLASH OVERLAY (THUNDER STORM)
  // ----------------------------------------------------
  if (typeof weatherState !== 'undefined' && weatherState.lightningFlash > 0.01) {
    ctx.save();
    ctx.fillStyle = `rgba(240, 249, 255, ${0.45 * weatherState.lightningFlash})`;
    ctx.fillRect(ROOM.x, ROOM.y, ROOM.w, ROOM.h);
    ctx.restore();
  }
}

// ========================================================
// RIGHT WINDOW CURTAIN (PHYSICAL CURTAIN BILLOWING OVER SCREENS IN WIND)
// "the curtain going over the screen, should go over the screen actually.
// but its behind the screens. the actual curtain that moves slowly with
// the wind should be the one that blows over the screens, not a different
// one masking it."
// ========================================================
function drawRightCurtain(ctx, now) {
  if (typeof POS === 'undefined' || !POS.window) return;
  const win = POS.window;
  const curtainH = win.h + 33;
  const openProg = (typeof windowState !== 'undefined') ? windowState.openProgress : 0;
  const blowAmt = (typeof weatherState !== 'undefined') ? weatherState.curtainBlowAmount : 0;
  const windIntensity = 1.0 + openProg * 2.8 + blowAmt * 4.8;

  ctx.save();

  // Top anchor at brass rings on right side of window
  const topAnchorX = win.x + win.w - 14;
  const topAnchorW = 34;
  const topY = win.y - 5;

  // Segments for smooth spline curve
  const segments = 10;
  const rightCurtainPoints = [];

  // When strong wind blows: curtain reaches across the desk and onto Monitor 1 (speedrun game screen!)
  // User: "strong winds only makes the curtain cover the monitor.
  // when it rains, it moves more but doesnt cover the monitor, but the water keeps pouring in."
  const isRainStorm = (typeof weatherState !== 'undefined') &&
    (weatherState.eventActive === 'HEAVY_RAIN' || weatherState.isPuddleSpreading);

  const maxReachX = POS.monitorMain ? (POS.monitorMain.x + POS.monitorMain.w * 0.48) : (win.x + win.w + 180);
  const baseRestX = win.x + win.w + 4;
  const blowSpan = (maxReachX - baseRestX) * blowAmt; // blowAmt is only > 0 for STRONG_WIND!

  for (let k = 0; k <= segments; k++) {
    const fracY = k / segments;
    // Gentle natural breeze sway, intensified during rain storm in place
    const rainSwayBoost = isRainStorm ? 2.4 : 1.0;
    const sway = (Math.sin(now * 0.0026 + fracY * 3.6) * (5.5 * fracY * windIntensity) +
                  Math.cos(now * 0.0018 + fracY * 2.1) * (3.0 * fracY * windIntensity)) * rainSwayBoost;
    const inwardBreeze = openProg * 10 * fracY;

    // Powerful wind billow stretching horizontally across the monitors (STRONG WIND ONLY)
    const segmentBlow = blowSpan * Math.pow(fracY, 1.25);
    // Updraft lift from strong gust
    const liftY = 22.0 * blowAmt * Math.pow(fracY, 1.35);

    // High-speed flutter harmonics (enhanced during rain in place without extending across monitors)
    const rainFlutter = isRainStorm ? (Math.sin(now * 0.012 + fracY * 5.2) * 8.5 * fracY) : 0;
    const flutter1 = Math.sin(now * 0.013 + fracY * 4.5) * (12.0 * blowAmt * fracY) + rainFlutter;
    const flutter2 = Math.cos(now * 0.009 + fracY * 3.2) * (7.0 * blowAmt * fracY);

    const totalDispX = inwardBreeze + sway + segmentBlow + flutter1;
    const totalDispY = -liftY + flutter2;

    const curY = topY + curtainH * fracY + totalDispY;
    // Wide billowing sheet when wind catches the fabric (never a thin snake/noodle!)
    const billowExpand = blowAmt * (85 * Math.sin(fracY * Math.PI) + 45 * fracY);
    const fabricW = topAnchorW + billowExpand;

    rightCurtainPoints.push({
      xLeft: topAnchorX + totalDispX,
      xRight: topAnchorX + fabricW + totalDispX,
      y: curY,
      fracY: fracY
    });
  }

  // Draw Curtain Fabric Body (Soft, realistic draped cloth gradient matching left curtain)
  const thR = (typeof getActiveRoomTheme === 'function') ? getActiveRoomTheme() : null;
  const bottomPt = rightCurtainPoints[segments];
  const rightCurtainGrad = ctx.createLinearGradient(topAnchorX, topY, bottomPt.xRight, bottomPt.y);
  rightCurtainGrad.addColorStop(0, thR ? thR.curtain : '#1e293b');
  rightCurtainGrad.addColorStop(0.35, thR ? thR.curtainMid : '#334155');
  rightCurtainGrad.addColorStop(0.70, thR ? thR.curtainMid : '#475569');
  rightCurtainGrad.addColorStop(1, thR ? thR.curtain : '#1e293b');
  ctx.fillStyle = rightCurtainGrad;

  ctx.beginPath();
  ctx.moveTo(topAnchorX, topY);
  for (let k = 0; k <= segments; k++) {
    ctx.lineTo(rightCurtainPoints[k].xLeft, rightCurtainPoints[k].y);
  }
  // Bottom hem ruffle
  ctx.lineTo(bottomPt.xRight, bottomPt.y);
  for (let k = segments; k >= 0; k--) {
    ctx.lineTo(rightCurtainPoints[k].xRight, rightCurtainPoints[k].y);
  }
  ctx.closePath();
  ctx.fill();

  // Dynamic fabric pleat highlights flowing along dynamic wind curve
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.72)'; // Highlight fold
  ctx.beginPath();
  for (let k = 0; k <= segments; k++) {
    const pt = rightCurtainPoints[k];
    const fx = pt.xLeft + (pt.xRight - pt.xLeft) * 0.38;
    if (k === 0) ctx.moveTo(fx, pt.y); else ctx.lineTo(fx, pt.y);
  }
  ctx.stroke();

  ctx.lineWidth = 2.0;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)'; // Deep shadow fold
  ctx.beginPath();
  for (let k = 0; k <= segments; k++) {
    const pt = rightCurtainPoints[k];
    const fx = pt.xLeft + (pt.xRight - pt.xLeft) * 0.70;
    if (k === 0) ctx.moveTo(fx, pt.y); else ctx.lineTo(fx, pt.y);
  }
  ctx.stroke();

  // Translucent Billowing Sheen across monitors when blown
  if (blowAmt > 0.08) {
    ctx.save();
    ctx.fillStyle = `rgba(56, 189, 248, ${0.12 * blowAmt})`;
    ctx.beginPath();
    ctx.moveTo(topAnchorX + 10, topY + 20);
    for (let k = 1; k <= segments; k++) {
      ctx.lineTo(rightCurtainPoints[k].xLeft + 8, rightCurtainPoints[k].y);
    }
    for (let k = segments; k >= 1; k--) {
      ctx.lineTo(rightCurtainPoints[k].xRight - 8, rightCurtainPoints[k].y);
    }
    ctx.closePath();
    ctx.fill();

    // High-speed aerodynamic wind streak lines streaming over the curtain and screen
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 3; i++) {
      const sX = topAnchorX + ((i * 38 + now * 0.16) % Math.max(30, (bottomPt.xRight - topAnchorX)));
      const sY = topY + 25 + i * 22 + Math.sin(now * 0.01 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(sX, sY);
      ctx.lineTo(sX + 24, sY + 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Soft moving shadow under hem (on floor when resting, or on desk when blowing)
  if (blowAmt < 0.35) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(bottomPt.xLeft + 18, bottomPt.y + 3, 20, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Cast shadow across desk surface beneath the billowing curtain
    ctx.fillStyle = `rgba(0, 0, 0, ${0.28 * blowAmt})`;
    ctx.beginPath();
    ctx.ellipse(bottomPt.xLeft + 25, POS.desk.y + 40, 35 * blowAmt, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
window.drawRightCurtain = drawRightCurtain;
